// Motor de reconocimiento: carga TinyASR (WebAssembly) y mueve audio y JSON entre la página y la librería.
// Adaptado de la demo oficial, https://github.com/dkaraush/tinyasr (Apache-2.0).
let x, memory, ctl, runTask, helpers = 0;
let vad, para, session = 0;
const models = {};
const BEAM_LIVE = 1, BEAM_FILE = 4;
const SPIN = 2000;

const bytes = () => new Uint8Array(memory.buffer);
const now = () => performance.now() / 1000;

function readString(p) {
  if (!p) return null;
  const m = bytes(); let end = p;
  while (m[end]) end++;
  return new TextDecoder().decode(m.slice(p, end));
}
function put(data) {
  const p = x.tinyasr_alloc(data.length);
  bytes().set(data, p);
  return [p, data.length];
}
const free = ([p, n]) => x.tinyasr_dealloc(p, n);
function withPcm(pcm, fn) {
  const size = pcm.length * 4, p = x.tinyasr_alloc(size);
  new Float32Array(memory.buffer, p, pcm.length).set(pcm);
  try { return fn(p); } finally { x.tinyasr_dealloc(p, size); }
}
// Llama a fn(err, tamaño) y convierte el mensaje de la librería en una excepción si devuelve 0.
function checked(fn) {
  const err = x.tinyasr_alloc(512);
  bytes()[err] = 0;
  const r = fn(err, 512), text = readString(err);
  x.tinyasr_dealloc(err, 512);
  if (!r) throw new Error(text || "engineFailed");
  return r;
}

// Reparte cada paso entre los hilos auxiliares y este.
function parallel_for(n, task, ctx) {
  ctl[1] = n; ctl[4] = task; ctl[5] = ctx;
  Atomics.store(ctl, 2, 0); Atomics.store(ctl, 3, 0);
  Atomics.add(ctl, 0, 1); Atomics.notify(ctl, 0);
  for (let i; (i = Atomics.add(ctl, 2, 1)) < n;) runTask(task, ctx, i);
  for (let k = 0, done; (done = Atomics.load(ctl, 3)) < helpers; k++) if (k > SPIN) Atomics.wait(ctl, 3, done, 1);
}

// La versión "relaxed" es más rápida; si el procesador no la admite se usa la normal.
async function fetchWasm(name) {
  for (const file of [`engine/${name}-relaxed.wasm`, `engine/${name}.wasm`]) {
    const r = await fetch(file);
    if (!r.ok) continue;
    const b = await r.arrayBuffer();
    if (WebAssembly.validate(b)) return WebAssembly.compile(b);
  }
  throw new Error("noSimd");
}

async function startThreaded(threads) {
  const workers = [];
  let timer;
  try {
    memory = new WebAssembly.Memory({ initial: 1024, maximum: 16384, shared: true });
    ctl = new Int32Array(new SharedArrayBuffer(64)); // paso, n, siguiente, terminados, tarea, ctx
    const mod = await fetchWasm("tinyasr-mt");
    x = (await WebAssembly.instantiate(mod, { env: { memory, now, parallel_for } })).exports;
    runTask = x.tinyasr_web_task;
    const STACK = 1 << 20;
    await new Promise((resolve, reject) => {
      let up = 0;
      timer = setTimeout(() => reject(new Error("los hilos no arrancan")), 10000);
      for (let k = 1; k < threads; k++) {
        const w = new Worker("helper.js");
        workers.push(w);
        w.onerror = reject;
        w.onmessage = () => { if (++up === threads - 1) resolve(); };
        w.postMessage({ mod, memory, ctl, spin: SPIN, top: x.tinyasr_alloc(STACK) + STACK, tls: x.tinyasr_alloc(x.__tls_size.value) });
      }
    });
    helpers = workers.length;
    return true;
  } catch (err) {
    workers.forEach(w => w.terminate());
    console.warn("Se usará un solo hilo:", err);
    return false;
  } finally { clearTimeout(timer); }
}

async function init(m) {
  vad = new Uint8Array(m.vad);
  para = new Uint8Array(m.para);
  if (!(m.threads > 1 && self.crossOriginIsolated && await startThreaded(m.threads))) {
    x = (await WebAssembly.instantiate(await fetchWasm("tinyasr"), { env: { now } })).exports;
    memory = x.memory;
  }
  postMessage({ type: "ready", threads: helpers + 1 });
}

function loadModel(m) {
  const a = put(new Uint8Array(m.buf)), v = put(vad), p = put(para);
  try {
    const model = checked((err, n) => x.tinyasr_load(...a, ...v, err, n));
    checked((err, n) => x.tinyasr_set_para(model, ...p, err, n));
    if (helpers) x.tinyasr_set_parallel_for(model, x.tinyasr_web_parallel_for(), 0, helpers + 1);
    models[m.file] = model;
  } finally { free(a); free(v); free(p); }
  postMessage({ type: "loaded", file: m.file });
}

function withLang(lang, fn) {
  const l = put(new TextEncoder().encode(lang + "\0"));
  try { return checked((err, n) => fn(l[0], err, n)); } finally { free(l); }
}
const sendEvents = json => postMessage({ type: "events", events: JSON.parse(json) });

function transcribe(m) {
  const t = performance.now(), total = m.pcm.length / 16000;
  const f = withLang(m.lang, (l, err, n) => x.tinyasr_file_new(models[m.file], l, BEAM_FILE, err, n));
  try {
    const drain = () => {
      for (let r; (r = x.tinyasr_file_next(f));) {
        postMessage({ type: "events", events: [{ type: "commit", words: JSON.parse(readString(r)) }] });
        postMessage({ type: "progress", done: Math.min(1, x.tinyasr_file_position(f) / total) });
      }
    };
    for (let i = 0; i < m.pcm.length; i += 80000) {
      const part = m.pcm.subarray(i, i + 80000);
      withPcm(part, p => x.tinyasr_file_push(f, p, part.length));
      drain();
    }
    x.tinyasr_file_finish(f);
    drain();
  } finally { x.tinyasr_file_free(f); }
  postMessage({ type: "filedone", audio: total, took: (performance.now() - t) / 1000 });
}

const handlers = {
  init,
  model: loadModel,
  file: transcribe,
  start(m) {
    session = withLang(m.lang, (l, err, n) => x.tinyasr_session_new(models[m.file], l, x.tinyasr_clock(), BEAM_LIVE, 0, err, n));
  },
  audio(m) {
    if (session) sendEvents(withPcm(m.pcm, p => readString(x.tinyasr_session_push(session, p, m.pcm.length))));
  },
  stop() {
    if (session) {
      sendEvents(readString(x.tinyasr_session_finish(session)));
      x.tinyasr_session_free(session);
      session = 0;
    }
    postMessage({ type: "stopped" });
  },
};
onmessage = async ({ data }) => {
  try { await handlers[data.type](data); }
  catch (err) { console.error(err); postMessage({ type: "error", during: data.type, text: err?.message || String(err) }); }
};
