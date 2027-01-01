import { app, BrowserWindow, clipboard, desktopCapturer, ipcMain, Menu, net, protocol, screen, session, shell } from "electron";
import { readFileSync, writeFileSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as taskbar from "./taskbar.js";
import { say, UI_NAMES } from "./public/texts.js";

const ROOT = fileURLToPath(new URL("./public", import.meta.url));
const ORIGIN = "app://local";
const webPreferences = {
  preload: fileURLToPath(new URL("./preload.cjs", import.meta.url)),
  backgroundThrottling: false, // sigue transcribiendo minimizada
  autoplayPolicy: "no-user-gesture-required",
};
let main = null, mini = null, bar = null, menuOwner = null, watcher = null, quitting = false, lastState = null, barTheme = "dark";

// ---- ajustes ----
const settingsFile = () => join(app.getPath("userData"), "ajustes.json");
const settings = { docked: false, onTop: false, barWidth: 480, miniBounds: null, ui: null };
function loadSettings() {
  try { Object.assign(settings, JSON.parse(readFileSync(settingsFile(), "utf8"))); } catch { /* primera vez */ }
  if (!Object.hasOwn(UI_NAMES, settings.ui)) settings.ui = app.getLocale().startsWith("es") ? "es" : "en"; // el de Windows
}
function change(values) {
  Object.assign(settings, values);
  try { writeFileSync(settingsFile(), JSON.stringify(settings)); } catch (err) { console.error("No se han guardado los ajustes:", err); }
  sendSettings();
}
const sendSettings = error => send(main, "settings", { docked: settings.docked, onTop: settings.onTop, ui: settings.ui, error });
const t = key => say(settings.ui, key);
function setUi(ui) { change({ ui }); sendState(bar); sendState(mini); }

// ---- protocolo propio: sirve public/ sin abrir ningún puerto ----
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
async function serve(request) {
  const file = normalize(join(ROOT, decodeURIComponent(new URL(request.url).pathname)));
  if (!file.startsWith(ROOT + sep)) return new Response(null, { status: 404 });
  const r = await net.fetch(pathToFileURL(file).href).catch(() => null);
  if (!r) return new Response(null, { status: 404 });
  const headers = new Headers(r.headers);
  // Necesarias para que WebAssembly pueda usar varios hilos.
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Embedder-Policy", "require-corp");
  return new Response(r.body, { status: r.status, headers });
}

const alive = win => !!win && !win.isDestroyed();
function send(win, ...args) { if (alive(win)) win.webContents.send(...args); }
function newWindow(page, options) {
  const win = new BrowserWindow({ show: false, webPreferences, ...options });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", e => e.preventDefault());
  win.loadURL(`${ORIGIN}/${page}?ui=${settings.ui}`);
  return win;
}
function sendState(win) { if (lastState) send(win, "state", { ...lastState, barTheme, ui: settings.ui }); }

// ---- ventana principal ----
function createMain() {
  main = newWindow("index.html", { width: 940, height: 620, minWidth: 800, minHeight: 480, alwaysOnTop: settings.onTop });
  main.once("ready-to-show", () => main.show());
  main.webContents.on("did-finish-load", () => sendSettings());
  // Minimizar pasa al modo mini, salvo que el texto ya se vea en la barra.
  main.on("minimize", () => { if (!settings.docked) showMini(); });
  main.on("restore", hideMini);
  main.on("close", e => {
    if (quitting || !settings.docked) return;
    e.preventDefault(); // acoplada, cerrar la ventana la deja trabajando en la barra
    main.hide();
  });
  main.on("closed", () => app.quit());
}
function openMain() {
  hideMini();
  if (main.isMinimized()) main.restore();
  main.show();
  main.focus();
}

// ---- modo mini ----
function miniBounds() {
  const saved = settings.miniBounds;
  if (saved) {
    const a = screen.getDisplayMatching(saved).workArea;
    if (saved.x < a.x + a.width - 60 && saved.x + saved.width > a.x + 60 && saved.y >= a.y && saved.y < a.y + a.height - 60) return saved;
  }
  const a = screen.getPrimaryDisplay().workArea, width = 560, height = 200;
  return { width, height, x: a.x + Math.round((a.width - width) / 2), y: a.y + a.height - height - 24 };
}
function showMini() {
  if (!alive(mini)) {
    mini = newWindow("mini.html", {
      ...miniBounds(), minWidth: 400, minHeight: 130, frame: false, transparent: true, hasShadow: false,
      maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true,
    });
    mini.setAlwaysOnTop(true, "screen-saver"); // también sobre un vídeo a pantalla completa
    mini.once("ready-to-show", () => mini.showInactive());
    mini.webContents.on("did-finish-load", () => sendState(mini));
    const save = () => change({ miniBounds: mini.getBounds() });
    mini.on("moved", save);
    mini.on("resized", save);
    mini.on("closed", () => { mini = null; });
  } else mini.showInactive();
}
function hideMini() { if (alive(mini)) mini.hide(); }

// ---- barra de tareas ----
async function createBar() {
  // Nace más grande de lo que será: una vez dentro de la barra, Chromium deja encogerla pero no siempre crecer.
  const win = bar = newWindow("bar.html", {
    width: 1000, height: 120, frame: false, transparent: true, hasShadow: false,
    resizable: false, focusable: false, skipTaskbar: true,
  });
  win.on("closed", () => { if (bar === win) bar = null; });
  await new Promise(resolve => win.webContents.once("did-finish-load", resolve));
  if (!alive(win)) return false;
  if (!taskbar.attach(win)) { win.destroy(); return false; }
  placeBar();
  win.showInactive();
  placeBar();
  sendState(win);
  return true;
}
function placeBar() {
  const { scaleFactor } = screen.getPrimaryDisplay();
  taskbar.place(bar, settings.barWidth, 180, scaleFactor);
  const theme = taskbar.isLight() ? "light" : "dark";
  if (theme !== barTheme) { barTheme = theme; sendState(bar); }
}
let creating = false;
async function watchBar() {
  if (creating) return;
  if (alive(bar) && taskbar.isAttached(bar)) return placeBar();
  // Explorer se ha reiniciado, o aún no estaba listo
  creating = true;
  if (alive(bar)) bar.destroy();
  try { return await createBar(); } finally { creating = false; }
}
async function dock() {
  if (!await watchBar() && !alive(bar)) {
    change({ docked: false });
    sendSettings("dockFailed");
    return;
  }
  change({ docked: true });
  watcher ??= setInterval(watchBar, 700);
}
function undock() {
  clearInterval(watcher);
  watcher = null;
  if (alive(bar)) { bar.destroy(); taskbar.release(); }
  change({ docked: false });
  if (!main.isVisible()) openMain();
}
function barMenu() {
  const s = lastState ?? {}, radio = (label, checked, click, enabled = true) => ({ label, type: "radio", checked, click, enabled });
  const command = (name, value) => () => send(main, "command", name, value), idle = !s.live && !s.busy;
  const menu = Menu.buildFromTemplate([
    radio(t("mic"), s.source === "mic", command("source", "mic"), idle),
    radio(t("pc"), s.source === "pc", command("source", "pc"), idle),
    { type: "separator" },
    radio(t("menuEs"), s.lang === "es", command("lang", "es"), idle),
    radio(t("menuEn"), s.lang === "en", command("lang", "en"), idle),
    { type: "separator" },
    { label: t("copyText"), enabled: !!s.text, click: command("copy") },
    { label: t("width"), submenu: [["narrow", 340], ["normal", 480], ["wide", 640]].map(([key, w]) =>
      radio(t(key), settings.barWidth === w, () => { change({ barWidth: w }); if (alive(bar)) placeBar(); })) },
    { type: "separator" },
    { label: t("appLang"), submenu: Object.entries(UI_NAMES).map(([ui, name]) => radio(name, settings.ui === ui, () => setUi(ui))) },
    { type: "separator" },
    { label: t("openWindow"), click: openMain },
    { label: t("miniMode"), click: showMini },
    { label: t("undock"), click: undock },
    { label: t("quit"), click: () => app.quit() },
  ]);
  // La barra no puede tener el foco, y sin él el menú no se cerraría al pulsar fuera: lo tiene una ventana oculta.
  if (!alive(menuOwner)) menuOwner = new BrowserWindow({ show: false, width: 1, height: 1, frame: false, skipTaskbar: true });
  taskbar.toForeground(menuOwner);
  menu.popup({ window: menuOwner });
}

// ---- mensajes entre ventanas ----
ipcMain.on("state", (_, state) => { lastState = state; sendState(bar); sendState(mini); });
const commands = {
  open: openMain,
  mini() { main.minimize(); showMini(); },
  "mini-close": hideMini,
  "bar-menu": barMenu,
  dock: on => on ? dock() : undock(),
  // Como si fuera un clic en la ventana principal: Chromium lo exige para capturar el sonido.
  ui: setUi,
  licenses: () => shell.openPath(app.isPackaged ? join(process.resourcesPath, "licencias") : fileURLToPath(new URL("./licenses", import.meta.url))),
  repo: () => shell.openExternal("https://github.com/Danyfg/Easy-Transcriptor"),
  toggle: () => main.webContents.executeJavaScript("toggleCapture()", true),
  "copy-text": text => clipboard.writeText(text),
  "on-top"(on) { main.setAlwaysOnTop(on); change({ onTop: on }); },
};
ipcMain.on("command", (_, name, value) => Object.hasOwn(commands, name) ? commands[name](value) : send(main, "command", name, value));

// ---- arranque ----
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", openMain);
  app.on("before-quit", () => { quitting = true; clearInterval(watcher); });
  app.on("will-quit", () => { if (settings.docked) taskbar.release(); });
  app.whenReady().then(() => {
    loadSettings();
    Menu.setApplicationMenu(null);
    protocol.handle("app", serve);
    const allowed = ["media", "display-capture"];
    session.defaultSession.setPermissionRequestHandler((_, permission, done) => done(allowed.includes(permission)));
    // «Sonido del PC»: lo que suena por los altavoces. Chromium exige pedir también la pantalla; la página la descarta.
    session.defaultSession.setDisplayMediaRequestHandler(async (_, done) => {
      try {
        const [source] = await desktopCapturer.getSources({ types: ["screen"], thumbnailSize: { width: 0, height: 0 } });
        done({ video: source, audio: "loopback" });
      } catch { done({}); }
    });
    createMain();
    if (settings.docked) dock();
  });
}
