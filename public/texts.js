// Textos de la aplicación en cada idioma. Los usan las tres ventanas y el proceso principal (main.js).
export const UI_NAMES = { es: "Español", en: "English" };

export const TEXTS = {
  es: {
    // ventana principal
    sourceLegend: "Origen del audio", mic: "Micrófono", pc: "Sonido del PC", openFile: "Abrir archivo",
    audioLang: "Idioma del audio", audioEs: "Español", audioEn: "Inglés",
    hintMic: "Transcribe lo que dices.",
    hintPc: "Transcribe lo que suena en el equipo: YouTube, una llamada, una clase… Si suenan varias cosas a la vez, se mezclan.",
    record: "Grabar", listen: "Escuchar", stopAt: time => `Detener ${time}`,
    title: "Transcripción", copy: "Copiar", saveText: "Guardar texto", subtitles: "Subtítulos",
    empty: "Elige de dónde viene el audio y pulsa el botón. También puedes soltar aquí un audio o un vídeo.",
    dock: "Acoplar a la barra de tareas", onTop: "Siempre encima", miniMode: "Modo mini", appLang: "Idioma de la aplicación", tutorial: "Tutorial (F1)", back: "Volver",
    // avisos
    starting: "Preparando el motor…", ready: "Listo.", loadingEs: "Cargando el modelo de español…", loadingEn: "Cargando el modelo de inglés…",
    openingAudio: "Abriendo el audio…", listeningMic: "Escuchando el micrófono…", listeningPc: "Escuchando el sonido del PC…",
    reviewing: "Repasando la grabación…", reading: file => `Leyendo ${file}…`, transcribing: "Transcribiendo…",
    fileDone: "Transcripción terminada. Pulsa una palabra para oírla.", fileSilent: "No se ha detectado voz en el archivo.",
    recordingDone: "Grabación terminada. Pulsa una palabra para oírla.", recordingSilent: "No se ha detectado voz en la grabación.",
    metrics: (audio, took, speed) => `${audio} s de audio en ${took} s: ${speed}× tiempo real`, copied: "Texto copiado.",
    fileNameMic: "grabacion", fileNamePc: "sonido-del-pc",
    // errores
    error: text => `Error: ${text}`, startError: text => `Error al arrancar: ${text}`,
    engineStopped: text => `El motor se ha detenido: ${text || "error desconocido"}. Cierra y vuelve a abrir la aplicación.`,
    engineFailed: "TinyASR devolvió un error", noSimd: "Este equipo no puede ejecutar el motor (hace falta WebAssembly SIMD)",
    downloadFailed: (file, code) => `no se pudo cargar ${file} (${code})`, unreadable: file => `no se puede leer el audio de ${file}`,
    noSound: "Windows no ha dado acceso al sonido.", micDenied: "Windows no permite usar el micrófono. Revísalo en Configuración > Privacidad > Micrófono.",
    micMissing: "No hay ningún micrófono conectado.", micFailed: text => `No se puede usar el micrófono: ${text}`,
    pcFailed: text => `No se puede capturar el sonido del PC: ${text}`,
    dockFailed: "No se ha podido acoplar. La barra de tareas tiene que estar en horizontal.",
    // barra de tareas y modo mini
    listening: "Escuchando…", idleMicEs: "Micrófono, en español", idleMicEn: "Micrófono, en inglés",
    idlePcEs: "Sonido del PC, en español", idlePcEn: "Sonido del PC, en inglés",
    start: "Iniciar", stop: "Detener", openWindow: "Abrir ventana", switchSource: "Cambiar entre micrófono y sonido del PC",
    switchLang: "Cambiar el idioma del audio", copyText: "Copiar texto", expand: "Volver a la ventana completa", hide: "Ocultar",
    menuEs: "Audio en español", menuEn: "Audio en inglés", width: "Ancho", narrow: "Estrecho", normal: "Normal", wide: "Ancho",
    undock: "Quitar de la barra", quit: "Salir",
  },
  en: {
    sourceLegend: "Audio source", mic: "Microphone", pc: "PC sound", openFile: "Audio file",
    audioLang: "Audio language", audioEs: "Spanish", audioEn: "English",
    hintMic: "Transcribes what you say.",
    hintPc: "Transcribes whatever your computer is playing: YouTube, a call, a class… If several things play at once, they get mixed.",
    record: "Record", listen: "Listen", stopAt: time => `Stop ${time}`,
    title: "Transcript", copy: "Copy", saveText: "Save text", subtitles: "Subtitles",
    empty: "Choose where the audio comes from and press the button. You can also drop an audio or video file here.",
    dock: "Dock to the taskbar", onTop: "Always on top", miniMode: "Mini mode", appLang: "App language", tutorial: "Tutorial (F1)", back: "Back",
    starting: "Starting the engine…", ready: "Ready.", loadingEs: "Loading the Spanish model…", loadingEn: "Loading the English model…",
    openingAudio: "Opening the audio…", listeningMic: "Listening to the microphone…", listeningPc: "Listening to the PC sound…",
    reviewing: "Reviewing the recording…", reading: file => `Reading ${file}…`, transcribing: "Transcribing…",
    fileDone: "Transcript finished. Click a word to hear it.", fileSilent: "No speech found in the file.",
    recordingDone: "Recording finished. Click a word to hear it.", recordingSilent: "No speech found in the recording.",
    metrics: (audio, took, speed) => `${audio} s of audio in ${took} s: ${speed}× real time`, copied: "Text copied.",
    fileNameMic: "recording", fileNamePc: "pc-sound",
    error: text => `Error: ${text}`, startError: text => `Could not start: ${text}`,
    engineStopped: text => `The engine has stopped: ${text || "unknown error"}. Close the app and open it again.`,
    engineFailed: "TinyASR returned an error", noSimd: "This computer can't run the engine (it needs WebAssembly SIMD)",
    downloadFailed: (file, code) => `could not load ${file} (${code})`, unreadable: file => `could not read the audio in ${file}`,
    noSound: "Windows didn't give access to the sound.", micDenied: "Windows doesn't allow using the microphone. Check Settings > Privacy > Microphone.",
    micMissing: "No microphone is connected.", micFailed: text => `Can't use the microphone: ${text}`,
    pcFailed: text => `Can't capture the PC sound: ${text}`,
    dockFailed: "Could not dock. The taskbar has to be horizontal.",
    listening: "Listening…", idleMicEs: "Microphone, in Spanish", idleMicEn: "Microphone, in English",
    idlePcEs: "PC sound, in Spanish", idlePcEn: "PC sound, in English",
    start: "Start", stop: "Stop", openWindow: "Open window", switchSource: "Switch between microphone and PC sound",
    switchLang: "Change the audio language", copyText: "Copy text", expand: "Back to the full window", hide: "Hide",
    menuEs: "Audio in Spanish", menuEn: "Audio in English", width: "Width", narrow: "Narrow", normal: "Normal", wide: "Wide",
    undock: "Remove from the taskbar", quit: "Quit",
  },
};

// Un mensaje es una clave o [clave, ...datos]; los datos también pueden ser mensajes. Lo que no sea una clave se deja igual.
export function say(ui, message) {
  const [key, ...data] = Array.isArray(message) ? message : [message];
  const text = Object.hasOwn(TEXTS[ui], key) ? TEXTS[ui][key] : key;
  return typeof text === "function" ? text(...data.map(d => say(ui, d))) : text;
}

// Rellena los textos fijos de una página: data-t (contenido), data-title (ayuda al pasar el ratón) y data-label (lectores de pantalla).
export function paint(ui) {
  document.documentElement.lang = ui;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = say(ui, el.dataset.t);
  for (const el of document.querySelectorAll("[data-title]")) el.title = say(ui, el.dataset.title);
  for (const el of document.querySelectorAll("[data-label]")) el.ariaLabel = say(ui, el.dataset.label);
}
export const firstUi = () => new URLSearchParams(location.search).get("ui") ?? "es";
