// Lo que cuenta el tutorial. **Así** va en negrita y [[M]] se dibuja como una tecla.
// Cada tema: { icon, name, note (pie del dibujo), lessons: [{ title, scene, steps, keys, actions }] }. scene es un dibujo de guide.js.
// Los dos idiomas llevan los mismos temas, pasos y botones, en el mismo orden.
export const GUIDE = {
  es: [
    { icon: "start", name: "Primeros pasos", note: "Lo que suena se convierte en texto.", lessons: [
      { title: "Haz tu primera transcripción", scene: "pc", steps: [
        "Elige de dónde viene el audio: **Micrófono** ([[M]]) o **Sonido del PC** ([[P]]).",
        "Elige el **Idioma del audio**: ES o EN. Tiene que ser el que se habla, porque la aplicación no traduce.",
        "Pulsa **Escuchar** (con el micrófono pone **Grabar**). El texto va saliendo mientras suena.",
        "Pulsa **Detener** al terminar. La aplicación repasa la grabación y corrige el texto.",
      ] },
      { title: "Conoce la ventana", scene: "text", steps: [
        "A la izquierda está todo lo del audio: de dónde viene, en qué idioma y el botón de empezar.",
        "A la derecha sale el texto. Arriba, los botones para copiarlo o guardarlo.",
        "Abajo están los ajustes: la barra de tareas, **Siempre encima**, el modo mini, el idioma de la aplicación y esta ayuda.",
      ] },
    ] },
    { icon: "pc", name: "Vídeos y sonido del PC", note: "YouTube, una clase o una llamada.", lessons: [
      { title: "Transcribe un vídeo", scene: "pc", steps: [
        "Elige **Sonido del PC** y el idioma en que se habla.",
        "Pulsa **Escuchar** y pon el vídeo en el navegador o en cualquier programa.",
        "Sigue a lo tuyo: transcribe aunque la ventana esté minimizada.",
      ] },
      { title: "Para que salga mejor", scene: "pc", steps: [
        "Deja sonando una sola cosa. Si hay música o varias personas a la vez, las voces se mezclan.",
        "Si te equivocas de idioma, el texto sale sin sentido: detén, cambia entre ES y EN y vuelve a empezar.",
        "Los nombres propios y las frases muy cortas son lo que más falla. Repasa el texto antes de usarlo.",
      ] },
      { title: "Llamadas y clases en línea", scene: "pc", steps: [
        "**Sonido del PC** recoge a los demás, pero no tu voz.",
        "Avisa a las otras personas antes de transcribirlas. En algunos países es obligatorio.",
      ] },
    ] },
    { icon: "mic", name: "Micrófono", note: "Habla y se escribe solo.", lessons: [
      { title: "Dicta con tu voz", scene: "mic", steps: [
        "Elige **Micrófono** ([[M]]) y pulsa **Grabar**.",
        "Habla con naturalidad. La barra que hay sobre el botón se mueve si te está oyendo.",
        "Las comas, los puntos y las mayúsculas se ponen solos.",
      ] },
      { title: "Si no te oye", scene: "mic", steps: [
        "Comprueba en Windows cuál es el micrófono predeterminado: la aplicación usa ese.",
        "Mira si Windows deja usarlo: **Configuración > Privacidad > Micrófono**.",
      ] },
    ] },
    { icon: "file", name: "Archivos", note: "Un audio o un vídeo que ya tengas.", lessons: [
      { title: "Transcribe un archivo", scene: "file", steps: [
        "Elige antes el **Idioma del audio**.",
        "Pulsa **Abrir archivo** ([[A]]) o suelta el audio o el vídeo sobre la ventana.",
        "Espera un poco. Va más rápido que escucharlo entero.",
      ], actions: [["Abrir un archivo", "file"]] },
    ] },
    { icon: "text", name: "El texto", note: "Cópialo, guárdalo o vuelve a oírlo.", lessons: [
      { title: "Copia o guarda", scene: "text", steps: [
        "**Copiar** lleva todo el texto al portapapeles.",
        "**Guardar texto** crea un archivo .txt.",
        "Guárdalo antes de empezar otra transcripción: la nueva borra la anterior.",
      ] },
      { title: "Vuelve a oír una palabra", scene: "text", steps: [
        "Cuando termine, haz clic en cualquier palabra y sonará desde ahí.",
        "La palabra que suena se marca en amarillo.",
      ] },
      { title: "Haz subtítulos", scene: "subs", steps: [
        "Transcribe el vídeo con **Abrir archivo**.",
        "Pulsa **Subtítulos**. Se guarda un archivo .srt con los tiempos.",
        "Ábrelo con tu reproductor o súbelo junto al vídeo.",
      ] },
    ] },
    { icon: "bar", name: "Barra de tareas", note: "El texto, junto al reloj.", lessons: [
      { title: "Acopla la aplicación", scene: "bar", steps: [
        "Enciende **Acoplar a la barra de tareas**, abajo en la ventana.",
        "El botón amarillo empieza y detiene. Un clic en el texto abre la ventana.",
        "Con el clic derecho cambias el origen, el idioma y el ancho, o copias el texto.",
        "Mientras está acoplada, cerrar la ventana no la detiene. Para salir, clic derecho y **Salir**.",
      ], actions: [["Acoplar ahora", "dock"]] },
    ] },
    { icon: "mini", name: "Modo mini", note: "Solo el texto, encima de todo.", lessons: [
      { title: "Lleva el texto donde quieras", scene: "mini", steps: [
        "Pulsa **Modo mini** o minimiza la ventana.",
        "Arrástralo para moverlo y tira de los bordes para cambiar su tamaño. Recuerda dónde lo dejaste.",
        "Desde el mando cambias el origen y el idioma, copias el texto y vuelves a la ventana completa.",
      ], actions: [["Abrir el modo mini", "mini"]] },
    ] },
    { icon: "keys", name: "Atajos", note: "Con la ventana abierta.", lessons: [
      { title: "Teclas", scene: "text", steps: [], keys: [
        ["Micrófono", "M"], ["Sonido del PC", "P"], ["Abrir archivo", "A"], ["Este tutorial", "F1"], ["Cerrar el tutorial", "Esc"],
      ] },
    ] },
    { icon: "about", name: "Privacidad y licencias", note: "Todo se queda en tu equipo.", lessons: [
      { title: "Tu audio no sale de aquí", scene: "mic", steps: [
        "La transcripción se hace en tu ordenador, sin cuentas y sin internet.",
        "La grabación se borra al empezar otra o al cerrar la aplicación. Solo queda lo que tú guardes.",
      ] },
      { title: "Con qué está hecha", scene: "text", steps: [
        "El reconocimiento de voz es de **TinyASR**, de dkaraush (Apache 2.0). Sus modelos se entrenaron sobre todo con **YODAS v3**, de ESPnet (CC BY 3.0).",
        "**Silero VAD** (MIT) detecta cuándo hay voz. **Electron** y **koffi** (MIT) hacen funcionar la ventana y la barra.",
        "Easy-Transcriptor es software libre, con licencia **GPL 3.0** o posterior, y se ofrece sin garantía.",
      ], actions: [["Ver las licencias", "licenses"], ["Código en GitHub", "repo"]] },
    ] },
  ],
  en: [
    { icon: "start", name: "Getting started", note: "Whatever is playing becomes text.", lessons: [
      { title: "Make your first transcript", scene: "pc", steps: [
        "Choose where the audio comes from: **Microphone** ([[M]]) or **PC sound** ([[P]]).",
        "Choose the **Audio language**: ES or EN. It has to be the one being spoken, because the app doesn't translate.",
        "Press **Listen** (with the microphone it says **Record**). The text appears as the audio plays.",
        "Press **Stop** when you're done. The app reviews the recording and corrects the text.",
      ] },
      { title: "Know the window", scene: "text", steps: [
        "On the left is everything about the audio: where it comes from, its language and the start button.",
        "The text appears on the right. The buttons to copy or save it are at the top.",
        "The settings are at the bottom: the taskbar, **Always on top**, mini mode, the app language and this help.",
      ] },
    ] },
    { icon: "pc", name: "Videos and PC sound", note: "YouTube, a class or a call.", lessons: [
      { title: "Transcribe a video", scene: "pc", steps: [
        "Choose **PC sound** and the language being spoken.",
        "Press **Listen** and play the video in your browser or any other program.",
        "Carry on with your work: it keeps transcribing even when the window is minimized.",
      ] },
      { title: "Get better results", scene: "pc", steps: [
        "Play only one thing. With music or several people talking at once, voices get mixed.",
        "If you pick the wrong language, the text makes no sense: stop, switch between ES and EN and start again.",
        "Names and very short sentences fail the most. Check the text before you use it.",
      ] },
      { title: "Calls and online classes", scene: "pc", steps: [
        "**PC sound** picks up the others, but not your own voice.",
        "Tell people before you transcribe them. In some countries it's required.",
      ] },
    ] },
    { icon: "mic", name: "Microphone", note: "Speak and it writes itself.", lessons: [
      { title: "Dictate with your voice", scene: "mic", steps: [
        "Choose **Microphone** ([[M]]) and press **Record**.",
        "Speak naturally. The bar above the button moves when it can hear you.",
        "Commas, full stops and capital letters are added for you.",
      ] },
      { title: "If it can't hear you", scene: "mic", steps: [
        "Check which microphone is the default one in Windows: the app uses that one.",
        "See if Windows allows it: **Settings > Privacy > Microphone**.",
      ] },
    ] },
    { icon: "file", name: "Files", note: "An audio or video you already have.", lessons: [
      { title: "Transcribe a file", scene: "file", steps: [
        "Choose the **Audio language** first.",
        "Press **Audio file** ([[A]]) or drop the audio or video onto the window.",
        "Wait a moment. It's faster than listening to all of it.",
      ], actions: [["Open a file", "file"]] },
    ] },
    { icon: "text", name: "The text", note: "Copy it, save it or hear it again.", lessons: [
      { title: "Copy or save", scene: "text", steps: [
        "**Copy** puts all the text on the clipboard.",
        "**Save text** creates a .txt file.",
        "Save it before you start another transcript: the new one replaces it.",
      ] },
      { title: "Hear a word again", scene: "text", steps: [
        "When it's finished, click any word and it plays from there.",
        "The word being played is highlighted in yellow.",
      ] },
      { title: "Make subtitles", scene: "subs", steps: [
        "Transcribe the video with **Audio file**.",
        "Press **Subtitles**. It saves an .srt file with the timings.",
        "Open it in your player or upload it along with the video.",
      ] },
    ] },
    { icon: "bar", name: "Taskbar", note: "The text, next to the clock.", lessons: [
      { title: "Dock the app", scene: "bar", steps: [
        "Turn on **Dock to the taskbar**, at the bottom of the window.",
        "The yellow button starts and stops. Clicking the text opens the window.",
        "Right-click to change the source, the language and the width, or to copy the text.",
        "While it's docked, closing the window doesn't stop it. To exit, right-click and choose **Quit**.",
      ], actions: [["Dock now", "dock"]] },
    ] },
    { icon: "mini", name: "Mini mode", note: "Just the text, on top of everything.", lessons: [
      { title: "Put the text wherever you like", scene: "mini", steps: [
        "Press **Mini mode** or minimize the window.",
        "Drag it to move it and pull the edges to resize it. It remembers where you left it.",
        "Use its controls to change the source and the language, copy the text and go back to the full window.",
      ], actions: [["Open mini mode", "mini"]] },
    ] },
    { icon: "keys", name: "Shortcuts", note: "With the window open.", lessons: [
      { title: "Keys", scene: "text", steps: [], keys: [
        ["Microphone", "M"], ["PC sound", "P"], ["Audio file", "A"], ["This tutorial", "F1"], ["Close the tutorial", "Esc"],
      ] },
    ] },
    { icon: "about", name: "Privacy and licenses", note: "Everything stays on your computer.", lessons: [
      { title: "Your audio doesn't leave this computer", scene: "mic", steps: [
        "The transcript is made on your computer, with no accounts and no internet.",
        "The recording is deleted when you start another one or close the app. Only what you save is kept.",
      ] },
      { title: "What it's made with", scene: "text", steps: [
        "Speech recognition is by **TinyASR**, from dkaraush (Apache 2.0). Its models were trained mainly on **YODAS v3**, from ESPnet (CC BY 3.0).",
        "**Silero VAD** (MIT) detects when someone is speaking. **Electron** and **koffi** (MIT) run the window and the taskbar.",
        "Easy-Transcriptor is free software, licensed under the **GPL 3.0** or later, and comes with no warranty.",
      ], actions: [["See the licenses", "licenses"], ["Code on GitHub", "repo"]] },
    ] },
  ],
};
