// Incrusta una ventana en la barra de tareas, entre los iconos y el reloj.
// - Windows 10: la zona de iconos (MSTaskSwWClass) se estrecha para dejarle sitio, y Explorer la ensancha al quitarla.
// - Windows 11: los iconos no se pueden estrechar, así que se usa el hueco libre más ancho, a un lado u otro de ellos.
import { Worker } from "node:worker_threads";
import koffi from "koffi";

const user32 = koffi.load("user32.dll");
const RECT = koffi.struct("RECT", { left: "int", top: "int", right: "int", bottom: "int" });
const FindWindowExW = user32.func("intptr FindWindowExW(intptr parent, intptr after, str16 cls, str16 name)");
const SetParent = user32.func("intptr SetParent(intptr child, intptr parent)");
const GetAncestor = user32.func("intptr GetAncestor(intptr hwnd, uint flags)");
const GetWindowLongPtrW = user32.func("intptr GetWindowLongPtrW(intptr hwnd, int index)");
const SetWindowLongPtrW = user32.func("intptr SetWindowLongPtrW(intptr hwnd, int index, intptr value)");
const SetWindowPos = user32.func("bool SetWindowPos(intptr hwnd, intptr after, int x, int y, int w, int h, uint flags)");
const GetWindowRect = user32.func("bool GetWindowRect(intptr hwnd, _Out_ RECT *rect)");

const SetForegroundWindow = user32.func("bool SetForegroundWindow(intptr hwnd)");
const RegGetValueW = koffi.load("advapi32.dll").func(
  "long RegGetValueW(intptr key, str16 path, str16 name, uint flags, void *type, _Out_ uint *data, _Inout_ uint *size)");

const GWL_STYLE = -16, GWL_EXSTYLE = -20, GA_PARENT = 1;
const WS_CHILD = 0x40000000n, WS_POPUP = 0x80000000n;
const WS_EX_LAYERED = 0x80000n, WS_EX_TOOLWINDOW = 0x80n, WS_EX_NOACTIVATE = 0x8000000n;
const SWP_NOZORDER = 0x4, SWP_NOACTIVATE = 0x10;

const handleOf = win => win.getNativeWindowHandle().readBigInt64LE();
const rectOf = hwnd => { const r = {}; GetWindowRect(hwnd, r); return r; };
const find = (parent, cls) => parent && FindWindowExW(parent, 0, cls, null);
const styleOf = (hwnd, index) => BigInt.asUintN(32, BigInt(GetWindowLongPtrW(hwnd, index)));

// parent: la ventana de Explorer donde se mete la nuestra. icons: solo en Windows 10.
function findTaskbar() {
  const tray = FindWindowExW(0, 0, "Shell_TrayWnd", null);
  if (!tray) return null;
  const r = rectOf(tray);
  if (r.right - r.left < r.bottom - r.top) return null; // solo barras horizontales
  if (find(tray, "Windows.UI.Composition.DesktopWindowContentBridge")) return { parent: tray, tray };
  const band = find(tray, "ReBarWindow32"), icons = find(band, "MSTaskSwWClass");
  return icons ? { parent: band, tray, icons } : null;
}

export function attach(win) {
  const bar = findTaskbar();
  if (!bar) return false;
  const hwnd = handleOf(win);
  if (bar.icons) SetWindowLongPtrW(hwnd, GWL_STYLE, (styleOf(hwnd, GWL_STYLE) & ~WS_POPUP) | WS_CHILD);
  else {
    SetWindowLongPtrW(hwnd, GWL_EXSTYLE, styleOf(hwnd, GWL_EXSTYLE) | WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE);
    watchIcons();
  }
  SetParent(hwnd, bar.parent);
  return isAttached(win);
}

export function isAttached(win) {
  const bar = findTaskbar();
  return !!bar && BigInt(GetAncestor(handleOf(win), GA_PARENT)) === BigInt(bar.parent);
}

// Coloca la ventana. Explorer mueve los iconos cuando quiere, así que se llama periódicamente.
export function place(win, dipWidth, dipMinWidth, scale) {
  const bar = findTaskbar();
  if (!bar) return;
  const area = rectOf(bar.parent), own = rectOf(handleOf(win));
  let left, w = Math.round(dipWidth * scale);
  if (bar.icons) {
    const icons = rectOf(bar.icons);
    w = Math.min(w, Math.round((area.right - icons.left) * 0.6));
    left = area.right - w;
    if (icons.right !== left) move(bar.icons, icons.left, area, left - icons.left);
  } else {
    const clock = find(bar.tray, "TrayNotifyWnd");
    ({ left, width: w } = freeSpace(area, clock ? rectOf(clock).left : area.right, icons11, w, Math.round(dipMinWidth * scale)));
  }
  const near = (a, b) => Math.abs(a - b) <= 2; // setBounds redondea
  if (near(own.left, left) && near(own.right, left + w) && near(own.top, area.top) && near(own.bottom, area.bottom)) return;
  if (bar.icons) return move(handleOf(win), left, area, w);
  // Sin ser WS_CHILD, la página solo se entera del tamaño nuevo si lo cambia Electron. Las coordenadas son las de la barra.
  const dip = px => Math.round(px / scale);
  win.setBounds({ x: dip(left - area.left), y: 0, width: dip(w), height: dip(area.bottom - area.top) });
}
function move(hwnd, left, area, width) {
  SetWindowPos(hwnd, 0, left - area.left, 0, width, area.bottom - area.top, SWP_NOZORDER | SWP_NOACTIVATE);
}

// Windows 11: el hueco más ancho entre el borde izquierdo, los iconos y el reloj, sin pisar los widgets del tiempo.
export function freeSpace(area, clockLeft, icons, width, minWidth) {
  let start = area.left, end = clockLeft > area.left ? clockLeft : area.right;
  if (!icons) return { left: end - width, width }; // aún no se sabe dónde están
  const { widgets } = icons;
  if (widgets && widgets.left < icons.left) start = widgets.right;
  else if (widgets && widgets.left >= icons.right) end = Math.min(end, widgets.left);
  const before = icons.left - start, after = end - icons.right;
  const w = Math.max(minWidth, Math.min(width, Math.max(before, after)));
  return { left: before > after ? start : end - w, width: w };
}
let iconWatcher = null, icons11 = null;
function watchIcons() {
  if (iconWatcher) return;
  iconWatcher = new Worker(new URL("./taskbar-icons.js", import.meta.url));
  iconWatcher.on("message", found => { icons11 = found ?? icons11; });
  iconWatcher.on("error", err => console.error("No se puede saber dónde están los iconos:", err));
}

export function release() {
  iconWatcher?.terminate();
  iconWatcher = icons11 = null;
  const bar = findTaskbar();
  if (!bar?.icons) return; // en Windows 11 no se ha tocado nada
  const area = rectOf(bar.parent), icons = rectOf(bar.icons);
  move(bar.icons, icons.left, area, area.right - icons.left);
}

export const toForeground = win => SetForegroundWindow(handleOf(win));

// La barra tiene su propio tema, distinto del de las aplicaciones.
export function isLight() {
  const value = [0], size = [4], HKEY_CURRENT_USER = -2147483647, RRF_RT_REG_DWORD = 0x10;
  const r = RegGetValueW(HKEY_CURRENT_USER, "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
    "SystemUsesLightTheme", RRF_RT_REG_DWORD, null, value, size);
  return r === 0 && value[0] === 1;
}
