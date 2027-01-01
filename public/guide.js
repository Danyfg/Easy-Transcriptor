// Tutorial dentro de la ventana principal. Los textos están en guide-texts.js.
import { GUIDE } from "./guide-texts.js";

const $ = id => document.getElementById(id);
const svg = body => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICONS = {
  start: svg('<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8zM19 3v4M17 5h4"/>'),
  pc: svg('<path d="M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  file: svg('<path d="M6 3h8l4 4v14H6zM14 3v4h4M10 17v-5l4 1"/>'),
  text: svg('<path d="M5 6h14M5 11h14M5 16h9"/>'),
  bar: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15h18M12 17.500h6"/>'),
  mini: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M11 13h7v4h-7z"/>'),
  keys: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>'),
  about: svg('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"/>'),
};

// Un escritorio en miniatura. Cada pieza se enseña en las escenas que nombra data-in.
const wave = '<i class="wave"><b></b><b></b><b></b><b></b><b></b></i>', lines = '<i class="lines"><b></b><b></b><b></b></i>';
const DESK = `
  <div class="d-video" data-in="pc bar mini subs"><i class="play-icon"></i><u data-in="subs"></u></div>
  <div class="d-mic" data-in="mic">${ICONS.mic}</div>
  <div class="d-file" data-in="file">${ICONS.file}</div>
  <div class="d-wave" data-in="pc mic file">${wave}</div>
  <div class="d-window" data-in="pc mic file text">${lines}</div>
  <div class="d-mini" data-in="mini">${lines}<em></em></div>
  <div class="d-task"><span></span><span></span><span></span><div data-in="bar"><em></em><b></b></div></div>`;

const rich = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[\[(.+?)\]\]/g, "<kbd>$1</kbd>");

let ui = "es", topic = 0, act = () => {};

function showScene(name) {
  for (const el of $("desk").querySelectorAll("[data-in]")) el.hidden = !el.dataset.in.split(" ").includes(name);
  $("desk").dataset.scene = name;
}
function showTopic(index) {
  topic = index;
  const { name, note, lessons } = GUIDE[ui][index];
  [...$("topics").children].forEach((b, i) => i === index ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  $("guideTitle").textContent = name;
  $("deskNote").textContent = note;
  $("lessons").innerHTML = lessons.map(({ title, steps, keys = [], actions = [] }, i) => `
    <details name="lesson"${i ? "" : " open"}>
      <summary>${rich(title)}${svg('<path d="m6 9 6 6 6-6"/>')}</summary>
      ${steps.length ? `<ol>${steps.map(s => `<li><span>${rich(s)}</span></li>`).join("")}</ol>` : ""}
      ${keys.length ? `<table>${keys.map(([what, key]) => `<tr><td>${what}</td><td><kbd>${key}</kbd></td></tr>`).join("")}</table>` : ""}
      ${actions.length ? `<p>${actions.map(([text, order]) => `<button data-order="${order}">${text}</button>`).join("")}</p>` : ""}
    </details>`).join("");
  $("lessons").scrollTop = 0;
  [...$("lessons").children].forEach((d, i) => { d.ontoggle = () => { if (d.open) showScene(lessons[i].scene); }; });
  showScene(lessons[0].scene);
}

export const guideOpen = () => !$("guide").hidden;
export function toggleGuide(open = !guideOpen()) {
  if (open === guideOpen()) return;
  $("guide").hidden = !open;
  document.body.dataset.guide = open ? "1" : "";
  $("help").setAttribute("aria-expanded", open);
  (open ? $("topics").children[topic] : $("help")).focus({ focusVisible: false });
}
// Escribe el tutorial en el idioma de la aplicación, sin cambiar de tema.
export function paintGuide(language) {
  ui = language;
  $("topics").innerHTML = GUIDE[ui].map(t => `<button>${ICONS[t.icon]}<span>${t.name}</span></button>`).join("");
  showTopic(topic);
}
// onAction recibe la orden de los botones de las lecciones.
export function setupGuide(onAction) {
  act = onAction;
  $("desk").innerHTML = DESK;
  $("help").onclick = () => toggleGuide();
  $("guideBack").onclick = () => toggleGuide(false);
  $("topics").onclick = e => { const b = e.target.closest("button"); if (b) showTopic([...$("topics").children].indexOf(b)); };
  $("lessons").onclick = e => { const order = e.target.closest("[data-order]")?.dataset.order; if (order) act(order); };
}
