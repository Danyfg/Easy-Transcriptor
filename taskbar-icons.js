// Solo Windows 11. Hilo aparte que mira dónde están los iconos de la barra de tareas y avisa cuando cambian.
// Allí la barra es una sola superficie XAML, así que la única forma de saberlo es la API de accesibilidad.
import { parentPort } from "node:worker_threads";
import koffi from "koffi";

const ole32 = koffi.load("ole32.dll"), oleaut32 = koffi.load("oleaut32.dll"), user32 = koffi.load("user32.dll");
koffi.struct("ICON_RECT", { left: "int", top: "int", right: "int", bottom: "int" });
const CoInitializeEx = ole32.func("int CoInitializeEx(void *reserved, uint mode)");
const CoCreateInstance = ole32.func("int CoCreateInstance(void *clsid, void *outer, uint context, void *iid, _Out_ void **object)");
const SysFreeString = oleaut32.func("void SysFreeString(void *text)");
const FindWindowExW = user32.func("intptr FindWindowExW(intptr parent, intptr after, str16 cls, str16 name)");

const guid = text => {
  const [a, b, c, d, e] = text.split("-"), out = Buffer.alloc(16);
  out.writeUInt32LE(parseInt(a, 16), 0);
  out.writeUInt16LE(parseInt(b, 16), 4);
  out.writeUInt16LE(parseInt(c, 16), 6);
  Buffer.from(d + e, "hex").copy(out, 8);
  return out;
};
// Método COM: su posición en la tabla de la interfaz y los tipos de sus parámetros.
let methods = 0;
const method = (index, ...types) => {
  const proto = koffi.proto(`int __stdcall Com${++methods}(${["void *", ...types].join(", ")})`);
  return (self, ...args) => {
    const fn = koffi.decode(koffi.decode(self, "void *"), index * 8, "void *");
    const hr = koffi.call(fn, proto, self, ...args);
    if (hr < 0) throw new Error(`COM ${index}: 0x${(hr >>> 0).toString(16)}`);
  };
};
const OUT = "_Out_ void **";
const release = method(2);
const elementFromHandle = method(6, "intptr", OUT), createCacheRequest = method(20, OUT), createTrueCondition = method(21, OUT);
const addProperty = method(3, "int");
const findAllBuildCache = method(8, "int", "void *", "void *", OUT);
const arrayLength = method(3, "_Out_ int *"), arrayGet = method(4, "int", OUT);
const cachedId = method(61, OUT), cachedClass = method(62, OUT);
const cachedRect = method(75, "_Out_ ICON_RECT *");

const get = (fn, ...args) => { const out = [null]; fn(...args, out); return out[0]; };
const text = (fn, element) => {
  const p = get(fn, element);
  if (!p) return "";
  try { return koffi.decode(p, "char16_t", -1); } finally { SysFreeString(p); }
};

const COINIT_MULTITHREADED = 0, CLSCTX_INPROC_SERVER = 1, DESCENDANTS = 4;
CoInitializeEx(null, COINIT_MULTITHREADED);
const created = [null];
const hr = CoCreateInstance(guid("ff48dba4-60ef-4201-aa87-54103eef594e"), null, CLSCTX_INPROC_SERVER, guid("30cbe57d-d9d0-452a-ab13-7ac5ac4825ee"), created);
if (hr < 0) throw new Error("No se ha podido usar UI Automation");
const automation = created[0], everything = get(createTrueCondition, automation), cache = get(createCacheRequest, automation);
for (const property of [30001, 30011, 30012]) addProperty(cache, property); // posición, identificador y clase

// Cada elemento de una ventana: { id, cls, left, right }
export function elementsOf(hwnd) {
  const root = get(elementFromHandle, automation, hwnd);
  try {
    const all = get(findAllBuildCache, root, DESCENDANTS, everything, cache);
    try {
      return Array.from({ length: get(arrayLength, all) }, (_, i) => {
        const element = get(arrayGet, all, i);
        try {
          const rect = {};
          cachedRect(element, rect);
          return { id: text(cachedId, element), cls: text(cachedClass, element), left: rect.left, right: rect.right };
        } finally { release(element); }
      });
    } finally { release(all); }
  } finally { release(root); }
}

const ICON_IDS = ["StartButton", "SearchButton", "SearchBoxTextBlock", "TaskViewButton"];
function scan() {
  const tray = FindWindowExW(0, 0, "Shell_TrayWnd", null);
  for (let bridge = 0; tray && (bridge = FindWindowExW(tray, bridge, "Windows.UI.Composition.DesktopWindowContentBridge", null));) {
    const found = elementsOf(bridge).filter(e => e.right > e.left);
    const icons = found.filter(e => ICON_IDS.includes(e.id) || e.cls === "Taskbar.TaskListButtonAutomationPeer");
    if (!icons.length) continue;
    const widgets = found.find(e => e.id === "WidgetsButton");
    return {
      left: Math.min(...icons.map(e => e.left)), right: Math.max(...icons.map(e => e.right)),
      widgets: widgets && { left: widgets.left, right: widgets.right },
    };
  }
  return null;
}

if (parentPort) {
  let last;
  const tick = () => {
    let found = null;
    try { found = scan(); } catch { /* Explorer reiniciándose: se reintenta */ }
    const json = JSON.stringify(found);
    if (json !== last) { last = json; parentPort.postMessage(found); }
  };
  tick();
  setInterval(tick, 1000);
}
