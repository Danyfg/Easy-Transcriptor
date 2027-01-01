import { guideOpen, paintGuide, setupGuide, toggleGuide } from "./guide.js";
import { firstUi, paint, say } from "./texts.js";

const $ = id => document.getElementById(id);

const LANGS = {
  es: { loading: "loadingEs", file: "en-es-it-pt.tzf.gz", size: 32201841 },
  en: { loading: "loadingEn", file: "en-ru-uk.tzf.gz", size: 33400935 },
};

const worker = new Worker("worker.js");
const loaded = {};          // archivo -> promesa de modelo cargado
let waiting = null;         // {resolve, reject} del modelo que se está cargando
let live = null;            // captura en marcha: {close}
let recorded = [], words = [], fileName = "";
let samples = 0, level = 0; // de la captura en marcha
let busy = false, failure = "", flash = "";
let ui = firstUi(), statusMessage = "", metrics = null; // idioma de la aplicación y lo que hay que volver a escribir si cambia

const t = message => say(ui, message);
const radio = name => document.querySelector(`[name=${name}]:checked`).value;
const source = () => radio("source"), lang = () => radio("lang");
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const number = (n, d = 1) => n.toLocaleString(ui, { maximumFractionDigits: d });
function status(message, progress) {
  statusMessage = message;
  $("status").textContent = t(message);
  $("bar").hidden = progress === undefined;
  if (progress !== undefined) $("bar").value = progress;
  if (busy) publish();
}
// Ajusta botones y opciones a lo que esté pasando, y avisa a la barra y al modo mini.
function render() {
  const working = busy || !!live;
  $("rec").disabled = busy;
  $("sources").disabled = $("langs").disabled = $("pick").disabled = working;
  $("recIcon").className = live ? "stop-icon" : "play-icon";
  $("recText").textContent = t(live ? ["stopAt", clock(samples / 16000)] : source() === "mic" ? "record" : "listen");
  $("hint").textContent = t(source() === "mic" ? "hintMic" : "hintPc");
  $("level").style.setProperty("--level", level);
  document.body.dataset.live = live ? "1" : "";
  $("empty").hidden = !!(words.length || $("open").textContent || $("tail").textContent);
  for (const id of ["copy", "txt", "srt"]) $(id).disabled = !words.length;
  publish();
}
// Solo el final del texto; el principio avanza por bloques para que las líneas no bailen con cada palabra.
function publish() {
  const from = Math.max(0, Math.floor(words.length / 150) - 1) * 150;
  app.publish({
    live: !!live, busy, level, source: source(), lang: lang(),
    time: samples ? clock(samples / 16000) : "",
    text: joinWords(words.slice(from)) + $("open").textContent, tail: $("tail").textContent,
    notice: t(flash || failure || (busy && !words.length ? statusMessage : "")),
  });
}
function setBusy(value) { busy = value; render(); }
const isBusy = () => busy || !!live;
function fail(message) {
  closeCapture();
  failure = message;
  status(message);
  setBusy(false);
}

// Error cuyo texto depende del idioma. reason() saca el mensaje de cualquier error.
const problem = (...message) => Object.assign(new Error(message.join(" ")), { said: message });
const reason = err => err.said ?? err.message;

// ---- modelos ----
async function download(url, size, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw problem("downloadFailed", url.split("/").pop(), r.status);
  const parts = [], reader = r.body.getReader();
  let got = 0;
  for (let c; !(c = await reader.read()).done;) { parts.push(c.value); got += c.value.length; onProgress?.(got / size); }
  return new Blob(parts);
}
const gunzip = blob => new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();

function ensureModel(lang) {
  return loaded[lang] ??= loadModel(LANGS[lang]).catch(err => { delete loaded[lang]; throw err; });
}
async function loadModel({ loading, file, size }) {
  status(loading, 0);
  const buf = await gunzip(await download("models/" + file, size, p => status(loading, p)));
  await new Promise((resolve, reject) => {
    waiting = { resolve, reject };
    worker.postMessage({ type: "model", file, buf }, [buf]);
  });
}
// Deja cargado el idioma elegido para que empezar a transcribir sea inmediato.
async function prepare() {
  failure = "";
  setBusy(true);
  try {
    await ensureModel(lang());
    status("ready");
    setBusy(false);
  } catch (err) { fail(["error", reason(err)]); }
}

// ---- texto ----
const isBreak = w => /^\n+$/.test(w.text);
const joinWords = ws => ws.map((w, i) => (i && !w.join && !isBreak(w) && !isBreak(ws[i - 1]) ? " " : "") + w.text).join("");

function commit(list) {
  const nodes = document.createDocumentFragment();
  for (const w of list) {
    const prev = words.at(-1);
    if (prev && !w.join && !isBreak(w) && !isBreak(prev)) nodes.append(" ");
    if (isBreak(w)) nodes.append(w.text);
    else {
      const s = document.createElement("span");
      s.textContent = w.text;
      s.dataset.t = w.start;
      nodes.append(s);
    }
    words.push(w);
  }
  $("final").append(nodes);
}
function clearText() {
  words = [];
  $("final").textContent = $("open").textContent = $("tail").textContent = "";
  metrics = null;
  showMetrics();
  $("player").hidden = true;
  $("player").removeAttribute("src");
  samples = 0;
}
function showMetrics() {
  $("metrics").textContent = metrics ? t(["metrics", number(metrics.audio), number(metrics.took, 2), number(metrics.audio / metrics.took)]) : "";
}
function onEvents(events) {
  for (const e of events) {
    if (e.type === "replace") { words = []; $("final").textContent = ""; }
    if (e.type === "commit" || e.type === "replace") {
      commit(e.words);
      $("open").textContent = $("tail").textContent = "";
    } else if (e.type === "partial") {
      $("open").textContent = (words.length && e.open.length ? " " : "") + joinWords(e.open);
      $("tail").textContent = ((words.length || e.open.length) && e.tail.length ? " " : "") + joinWords(e.tail);
    }
  }
  render();
  if (live) $("text").scrollTop = $("text").scrollHeight;
}

// ---- mensajes del motor ----
worker.onerror = e => fail(["engineStopped", e.message || ""]);
worker.onmessage = ({ data: m }) => {
  if (m.type === "ready") {
    prepare();
  } else if (m.type === "loaded") waiting.resolve();
  else if (m.type === "events") onEvents(m.events);
  else if (m.type === "progress") status("transcribing", m.done);
  else if (m.type === "filedone") {
    status(words.length ? "fileDone" : "fileSilent");
    metrics = m;
    showMetrics();
    samples = m.audio * 16000;
    setBusy(false);
  } else if (m.type === "stopped") {
    status(words.length ? "recordingDone" : "recordingSilent");
    setPlayer(wav(recorded));
    setBusy(false);
  } else if (m.type === "error") {
    if (m.during === "model") waiting.reject(new Error(m.text));
    else fail(["error", m.text]);
  }
};

// ---- captura en directo: micrófono o sonido del PC ----
const RAW = { echoCancellation: false, noiseSuppression: false };

async function openStream(kind) {
  if (kind === "mic") return navigator.mediaDevices.getUserMedia({ audio: { ...RAW, autoGainControl: true } });
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { ...RAW, autoGainControl: false } });
  stream.getVideoTracks().forEach(t => t.stop()); // solo interesa el sonido
  if (!stream.getAudioTracks().length) throw problem("noSound");
  return stream;
}
function captureError(err, kind) {
  if (kind === "mic" && err.name === "NotAllowedError") return "micDenied";
  if (kind === "mic" && err.name === "NotFoundError") return "micMissing";
  return [kind === "mic" ? "micFailed" : "pcFailed", reason(err)];
}
// Entrega trozos de audio a 16 kHz en onPcm y devuelve {close}.
async function openCapture(kind, onPcm, onEnd) {
  const stream = await openStream(kind), ctx = new AudioContext();
  const close = () => { stream.getTracks().forEach(t => t.stop()); ctx.close(); };
  try {
    await ctx.audioWorklet.addModule("capture.js");
    await ctx.resume();
    const node = new AudioWorkletNode(ctx, "capture", { channelCount: 1, channelCountMode: "explicit" });
    node.port.onmessage = ({ data }) => onPcm(data);
    const source = ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));
    source.connect(node);
    stream.getAudioTracks()[0].onended = onEnd; // dispositivo desconectado
    return { close, source };
  } catch (err) { close(); throw err; }
}
async function startCapture() {
  const kind = source(), code = lang();
  failure = "";
  setBusy(true);
  try {
    await ensureModel(code);
    status("openingAudio");
    $("player").pause();
    let capture;
    const onPcm = pcm => {
      if (!live || live !== capture) return;
      recorded.push(pcm.slice());
      samples += pcm.length;
      level = Math.min(1, pcm.reduce((a, v) => Math.max(a, Math.abs(v)), 0) * 1.6);
      worker.postMessage({ type: "audio", pcm }, [pcm.buffer]);
    };
    capture = await openCapture(kind, onPcm, () => { if (live && live === capture) stopCapture(); });
    clearText();
    recorded = [];
    fileName = t(kind === "mic" ? "fileNameMic" : "fileNamePc");
    worker.postMessage({ type: "start", file: LANGS[code].file, lang: code });
    live = capture;
    live.timer = setInterval(render, 100);
    status(kind === "mic" ? "listeningMic" : "listeningPc");
    setBusy(false);
  } catch (err) { fail(captureError(err, kind)); }
}
function closeCapture() {
  if (!live) return;
  clearInterval(live.timer);
  live.close();
  live = null;
  level = 0;
}
function stopCapture() {
  closeCapture();
  status("reviewing");
  setBusy(true);
  worker.postMessage({ type: "stop" });
}
// La ventana principal la llama también por orden de la barra y del modo mini.
globalThis.toggleCapture = () => { if (!busy) live ? stopCapture() : startCapture(); };
function wav(chunks) {
  const n = chunks.reduce((a, c) => a + c.length, 0), v = new DataView(new ArrayBuffer(44 + 2 * n));
  const text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); v.setUint32(4, 36 + 2 * n, true); text(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, "data"); v.setUint32(40, 2 * n, true);
  let at = 44;
  for (const c of chunks) for (const s of c) { v.setInt16(at, Math.max(-1, Math.min(1, s)) * 32767, true); at += 2; }
  return new Blob([v], { type: "audio/wav" });
}

// ---- archivos ----
async function decode(file) {
  const ctx = new OfflineAudioContext(1, 1, 16000); // decodeAudioData ya remuestrea a 16 kHz
  const audio = await ctx.decodeAudioData(await file.arrayBuffer());
  const pcm = audio.getChannelData(0).slice();
  for (let c = 1; c < audio.numberOfChannels; c++) { const d = audio.getChannelData(c); for (let i = 0; i < pcm.length; i++) pcm[i] += d[i]; }
  if (audio.numberOfChannels > 1) for (let i = 0; i < pcm.length; i++) pcm[i] /= audio.numberOfChannels;
  return pcm;
}
async function openFile(file) {
  if (!file || isBusy()) return;
  toggleGuide(false);
  failure = "";
  setBusy(true);
  try {
    const code = lang();
    status(["reading", file.name]);
    const pcm = await decode(file).catch(() => { throw problem("unreadable", file.name); });
    await ensureModel(code);
    clearText();
    fileName = file.name.replace(/\.[^.]+$/, "");
    setPlayer(file);
    status("transcribing", 0);
    worker.postMessage({ type: "file", file: LANGS[code].file, lang: code, pcm }, [pcm.buffer]);
  } catch (err) { fail(["error", reason(err)]); }
}

// ---- reproducción y exportación ----
let playerUrl;
function setPlayer(blob) {
  if (playerUrl) URL.revokeObjectURL(playerUrl);
  $("player").src = playerUrl = URL.createObjectURL(blob);
  $("player").hidden = false;
}
$("final").onclick = e => {
  if (e.target.dataset.t === undefined || $("player").hidden) return;
  $("player").currentTime = +e.target.dataset.t;
  $("player").play();
};
$("player").ontimeupdate = () => {
  const t = $("player").currentTime;
  let current = null;
  for (const s of $("final").children) { if (+s.dataset.t > t) break; current = s; }
  $("final").querySelector(".now")?.classList.remove("now");
  current?.classList.add("now");
};
function srt() {
  const time = s => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",");
  const cues = [];
  let cue = [];
  const flush = () => { if (cue.length) cues.push(cue); cue = []; };
  for (const w of words) {
    if (isBreak(w)) { flush(); continue; }
    if (cue.length && (joinWords([...cue, w]).length > 80 || w.end - cue[0].start > 6)) flush();
    cue.push(w);
    if (/[.!?…]$/.test(w.text)) flush();
  }
  flush();
  return cues.map((c, i) => `${i + 1}\n${time(c[0].start)} --> ${time(c.at(-1).end)}\n${joinWords(c)}\n`).join("\n");
}
function save(text, ext) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = `${fileName}.${ext}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("txt").onclick = () => save(joinWords(words), "txt");
$("srt").onclick = () => save(srt(), "srt");
$("copy").onclick = () => {
  app.command("copy-text", joinWords(words));
  status("copied");
  flash = "copied";
  publish();
  setTimeout(() => { flash = ""; publish(); }, 1200);
};

$("rec").onclick = toggleCapture;
$("pick").onclick = () => $("file").click();
function choose(name, value) {
  const option = document.querySelector(`[name=${name}][value="${value}"]`);
  if (!option || isBusy() || option.checked) return;
  option.checked = true;
  option.dispatchEvent(new Event("change", { bubbles: true }));
}
$("sources").onchange = () => { localStorage.source = source(); failure = ""; render(); };
$("langs").onchange = () => { localStorage.lang = lang(); prepare(); };
$("dock").onchange = e => app.command("dock", e.target.checked);
$("onTop").onchange = e => app.command("on-top", e.target.checked);
$("ui").onchange = e => app.command("ui", e.target.value);
$("mini").onclick = () => app.command("mini");
app.onCommand((name, value) => {
  if (name === "source" || name === "lang") choose(name, value);
  else if (name === "copy") $("copy").click();
});
function setUi(value) {
  ui = $("ui").value = value;
  paint(ui);
  paintGuide(ui);
  $("status").textContent = t(statusMessage);
  showMetrics();
  render();
}
app.onSettings(s => {
  if (s.ui !== ui) setUi(s.ui);
  $("dock").checked = s.docked;
  $("onTop").checked = s.onTop;
  if (s.error) status(s.error);
});
addEventListener("keydown", e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === "f1") toggleGuide();
  else if (key === "escape") toggleGuide(false);
  if (guideOpen()) return;
  if (key === "m") choose("source", "mic");
  else if (key === "p") choose("source", "pc");
  else if (key === "a" && !isBusy()) $("file").click();
});
$("file").onchange = e => { openFile(e.target.files[0]); e.target.value = ""; };
addEventListener("dragover", e => { e.preventDefault(); document.body.dataset.drag = isBusy() ? "" : "1"; });
addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.dataset.drag = ""; });
addEventListener("drop", e => { e.preventDefault(); document.body.dataset.drag = ""; openFile(e.dataTransfer.files[0]); });

// ---- arranque ----
for (const [name, first] of [["source", "pc"], ["lang", ui]]) {
  (document.querySelector(`[name=${name}][value="${localStorage[name]}"]`) ?? document.querySelector(`[name=${name}][value=${first}]`)).checked = true;
}
setupGuide(order => {
  if (order === "file") { if (!isBusy()) $("file").click(); }
  else if (order === "dock") { if (!$("dock").checked) $("dock").click(); }
  else app.command(order); // mini, licenses, repo
});
busy = true;
statusMessage = "starting";
setUi(ui);
Promise.all(["silero_vad.onnx.gz", "tinypar.tpar.gz"].map(f => download("models/" + f).then(gunzip)))
  .then(([vad, para]) => worker.postMessage({ type: "init", vad, para, threads: Math.min(4, navigator.hardwareConcurrency || 1) }, [vad, para]))
  .catch(err => fail(["startError", reason(err)]));
