// Genera el tráiler fotograma a fotograma con las ventanas reales de public/.
// Uso:  npx electron design/trailer/render.mjs <es|en> <1920|1350> <salida.mp4>       vídeo entero
//       npx electron design/trailer/render.mjs <es|en> <1920|1350> <carpeta> 0.5 3 …  solo esos segundos, en PNG
// Necesita Python con PyAV y numpy. La música se crea antes con audio.py.
import { app, BrowserWindow } from "electron";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [lang, height, target, ...times] = process.argv.slice(2), FPS = 60;
app.setPath("userData", mkdtempSync(join(tmpdir(), "trailer-")));
app.commandLine.appendSwitch("force-device-scale-factor", "1");
const here = fileURLToPath(new URL(".", import.meta.url)), root = join(here, "../..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };

// Las páginas de la aplicación, con los mandos en manos del tráiler.
const THEME = '<script>document.documentElement.style.colorScheme = new URLSearchParams(location.search).get("theme");</script>';
const STUB = "<script>window.app = { command() {}, onState: f => { window.push = f; } };</script>";
const DRIVER = `<script type="module">
import { firstUi, paint, say } from "./texts.js";
const $ = id => document.getElementById(id), ui = firstUi();
paint(ui); $("ui").value = ui;
document.querySelector("[value=pc]").checked = document.querySelector("#langs [value=" + ui + "]").checked = true;
$("hint").textContent = say(ui, "hintPc");
window.drive = s => {
  $("recIcon").className = s.live ? "stop-icon" : "play-icon";
  $("recText").textContent = say(ui, s.live ? ["stopAt", s.time] : "listen");
  $("level").style.setProperty("--level", s.level);
  document.body.dataset.live = s.live ? "1" : "";
  $("empty").hidden = !!(s.text || s.tail);
  $("final").textContent = s.text; $("tail").textContent = s.tail;
  for (const id of ["copy", "txt", "srt"]) $(id).disabled = !s.text;
  $("status").textContent = say(ui, s.live ? "listeningPc" : "ready");
};
</script>`;
function page(path) {
  let html = readFileSync(join(root, "public", path), "utf8").replace("<head>", "<head>" + THEME);
  return path === "index.html" ? html.replace('<script src="app.js" type="module"></script>', DRIVER) : html.replace("</head>", STUB + "</head>");
}
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://x").pathname;
  try {
    const body = path === "/" ? readFileSync(join(here, "trailer.html")) : path === "/icon.png" ? readFileSync(join(root, "icon.png"))
      : path.endsWith(".html") ? page(path.slice(5)) : readFileSync(join(root, "public", path.slice(5)));
    response.writeHead(200, { "Content-Type": TYPES[extname(path) || ".html"] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
async function main() {
  if (!server.listening) await new Promise(r => server.once("listening", r));

  const win = new BrowserWindow({ show: false, frame: false, width: 1080, height: +height, useContentSize: true, enableLargerThanScreen: true, webPreferences: { offscreen: true } });
  win.setContentSize(1080, +height);
  win.webContents.setFrameRate(60);
  const run = code => win.webContents.executeJavaScript(code);
  let painted = () => {};
  win.webContents.on("paint", (event, dirty, image) => painted(image));
  await win.loadURL(`http://127.0.0.1:${server.address().port}/?lang=${lang}&h=${height}`);
  while (!await run("window.ready === true")) await new Promise(r => setTimeout(r, 100));

  // Una marca de 4 × 4 en la esquina lleva el número del fotograma: así nunca se cuela uno anterior.
  await run('{ const m = document.createElement("i"); m.id = "mark"; m.style.cssText = "position:fixed; left:0; top:0; width:4px; height:4px; z-index:99"; document.body.append(m); } 0');
  let number = 0;
  async function shot(t) {
    const n = ++number, blue = n & 255, green = n >> 8;
    const image = new Promise((resolve, reject) => {
      const again = setInterval(() => win.webContents.invalidate(), 250), end = setTimeout(() => reject(new Error(`El segundo ${t} no se pinta`)), 15000);
      painted = image => {
        const { width } = image.getSize(), pixels = image.toBitmap(); // BGRA
        if (pixels[0] !== blue || pixels[1] !== green || pixels[2] !== 77) return;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) pixels.copy(pixels, (y * width + x) * 4, (y * width + 8) * 4, (y * width + 9) * 4);
        clearInterval(again); clearTimeout(end);
        painted = () => {};
        resolve({ image, pixels });
      };
    });
    await run(`seek(${t}); mark.style.background = "rgb(77 ${green} ${blue})"; 0`);
    return image;
  }
  try {
    if (times.length) {
      mkdirSync(target, { recursive: true });
      for (const t of times) writeFileSync(join(target, `${t}.png`), (await shot(+t)).image.toPNG());
    } else {
      const encoder = spawn("python", [join(here, "encode.py"), target, height, FPS], { stdio: ["pipe", "inherit", "inherit"] });
      const total = Math.round(await run("duration") * FPS), start = Date.now();
      for (let i = 0; i < total; i++) {
        const { pixels } = await shot(i / FPS);
        if (!encoder.stdin.write(pixels)) await new Promise(r => encoder.stdin.once("drain", r));
        if (i % 120 === 119) console.log(`${i + 1} de ${total}, ${Math.round((Date.now() - start) / 1000)} s`);
      }
      encoder.stdin.end();
      await new Promise(r => encoder.once("exit", r));
    }
  } catch (err) { console.error(err); process.exitCode = 1; }
  server.close();
  app.exit(process.exitCode ?? 0);
}
app.whenReady().then(main).catch(err => { console.error(err); app.exit(1); });
