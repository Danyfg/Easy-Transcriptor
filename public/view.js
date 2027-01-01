// Vista reducida (barra de tareas y modo mini): pinta el estado de la ventana principal y le manda órdenes.
import { firstUi, paint, say } from "./texts.js";

const $ = id => document.getElementById(id);
const ICONS = {
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span data-t="mic"></span>',
  pc: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg><span data-t="pc"></span>',
};
const IDLE = { mic: { es: "idleMicEs", en: "idleMicEn" }, pc: { es: "idlePcEs", en: "idlePcEn" } };
let state = {}, ui = firstUi();
paint(ui);

function set(el, key, value) { if (el && el[key] !== value) el[key] = value; }
app.onState(s => {
  const t = key => say(s.ui, key);
  if ($("source") && s.source !== state.source) { $("source").innerHTML = ICONS[s.source]; ui = null; }
  if (s.ui !== ui) paint(ui = s.ui);
  state = s;
  document.documentElement.dataset.theme = s.barTheme;
  // Trabajando o con un error se enseña el aviso; si no, el texto; y si no hay, qué va a escuchar.
  const info = s.notice || (s.text || s.tail ? "" : s.live ? t("listening") : t(IDLE[s.source][s.lang]));
  set($("text"), "textContent", info || s.text);
  set($("text"), "className", info ? "info" : "");
  set($("tail"), "textContent", info ? "" : s.tail);
  set($("toggle").firstElementChild, "className", s.live ? "stop-icon" : "play-icon");
  set($("toggle"), "title", t(s.live ? "stop" : "start"));
  set($("toggle"), "disabled", s.busy);
  set($("time"), "textContent", s.time);
  $("level")?.style.setProperty("--level", s.live ? s.level : 0);
  if ($("source")) {
    set($("lang"), "textContent", s.lang.toUpperCase());
    $("source").disabled = $("lang").disabled = s.live || s.busy;
    $("copy").disabled = !s.text;
  }
});

const on = (id, fn) => $(id)?.addEventListener("click", fn);
on("toggle", () => app.command("toggle"));
on("open", () => app.command("open"));
on("mini-close", () => app.command("mini-close"));
on("copy", () => app.command("copy"));
on("source", () => app.command("source", state.source === "mic" ? "pc" : "mic"));
on("lang", () => app.command("lang", state.lang === "es" ? "en" : "es"));
if ($("level")) addEventListener("contextmenu", e => { e.preventDefault(); app.command("bar-menu"); });
