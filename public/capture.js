// Audio capturado a su frecuencia nativa, remuestreado a 16 kHz y enviado en trozos de 40 ms.
// Adaptado de la demo oficial, https://github.com/dkaraush/tinyasr (Apache-2.0).
registerProcessor("capture", class extends AudioWorkletProcessor {
  ratio = sampleRate / 16000; pos = 0; lastIn = 0; lastSmooth = 0; out = [];
  process([[input]]) {
    if (!input) return true;
    const n = input.length, smooth = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const prev = j ? input[j - 1] : this.lastIn, next = j + 1 < n ? input[j + 1] : input[j];
      smooth[j] = this.ratio >= 2 ? (prev + input[j] + next) / 3 : input[j];
    }
    let t = this.pos;
    for (; t < n - 1; t += this.ratio) {
      const k = Math.floor(t), a = k < 0 ? this.lastSmooth : smooth[k];
      this.out.push(a + (smooth[k + 1] - a) * (t - k));
    }
    this.pos = t - n; this.lastIn = input[n - 1]; this.lastSmooth = smooth[n - 1];
    if (this.out.length >= 640) {
      const chunk = Float32Array.from(this.out);
      this.out = [];
      this.port.postMessage(chunk, [chunk.buffer]);
    }
    return true;
  }
});
