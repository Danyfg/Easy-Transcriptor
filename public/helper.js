// Hilo auxiliar: el mismo módulo sobre la memoria compartida, con su propia pila.
// Adaptado de la demo oficial, https://github.com/dkaraush/tinyasr (Apache-2.0).
onmessage = async ({ data: w }) => {
  const env = { memory: w.memory, now: () => performance.now() / 1000, parallel_for() { throw new Error("paso paralelo anidado"); } };
  const x = (await WebAssembly.instantiate(w.mod, { env })).exports;
  x.__stack_pointer.value = w.top;
  x.__wasm_init_tls(w.tls);
  const ctl = w.ctl;
  let seen = 0;
  postMessage("up");
  for (;;) {
    for (let k = 0; Atomics.load(ctl, 0) === seen; k++) if (k > w.spin) Atomics.wait(ctl, 0, seen);
    seen = Atomics.load(ctl, 0);
    const n = ctl[1], task = ctl[4], ctx = ctl[5];
    for (let i; (i = Atomics.add(ctl, 2, 1)) < n;) x.tinyasr_web_task(task, ctx, i);
    Atomics.add(ctl, 3, 1); Atomics.notify(ctl, 3);
  }
};
