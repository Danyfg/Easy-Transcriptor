# Componentes de terceros · Third-party components

Easy-Transcriptor incluye estos componentes, cada uno con su licencia. Los textos completos están en [`licenses/`](licenses) y, en la aplicación instalada, en `resources\licencias`.<br>
Easy-Transcriptor includes these components, each under its own license. The full texts are in [`licenses/`](licenses) and, in the installed app, in `resources\licencias`.

| Componente · Component | Para qué · What for | Licencia · License |
| --- | --- | --- |
| [TinyASR](https://github.com/dkaraush/tinyasr), de · by dkaraush | Motor de reconocimiento de voz · Speech recognition engine | [Apache-2.0](licenses/TinyASR.txt) |
| [Modelos de TinyASR · TinyASR models](https://huggingface.co/TelegramMessenger/TinyASR) (`en-es-it-pt`, `en-ru-uk`, `tinypar`) | Español, inglés y separación en párrafos · Spanish, English and paragraph splitting | [Apache-2.0](licenses/TinyASR.txt) |
| [Silero VAD](https://github.com/snakers4/silero-vad), © Silero Team | Detectar cuándo hay voz · Voice detection | [MIT](licenses/Silero-VAD.txt) |
| [Electron](https://www.electronjs.org/) | Ventanas de la aplicación · App windows | MIT (`LICENSE.electron.txt`) |
| [Chromium](https://www.chromium.org/), [Node.js](https://nodejs.org/), [FFmpeg](https://ffmpeg.org/) y otros · and others | Vienen dentro de Electron · Shipped inside Electron | BSD, MIT, LGPL-2.1… (`LICENSES.chromium.html`) |
| [koffi](https://koffi.dev/), © Niels Martignène | Hablar con Windows para la barra de tareas · Talking to Windows for the taskbar | [MIT](licenses/koffi.txt) |

`LICENSE.electron.txt` y `LICENSES.chromium.html` están en la carpeta donde se instala la aplicación.<br>
`LICENSE.electron.txt` and `LICENSES.chromium.html` are in the folder where the app is installed.

## TinyASR

- El motor (`public/engine/*.wasm`) y los modelos (`public/models/`) se distribuyen sin cambios. Proceden de la versión [`388ffb2`](https://github.com/dkaraush/tinyasr/tree/388ffb2eb7d3ba39d9c6b39272f2d6a47b1dc454).
- `public/worker.js`, `public/helper.js` y `public/capture.js` están adaptados de su demostración web. Los cambios son de Easy-Transcriptor.
- Según sus autores, los modelos se entrenaron sobre todo con [YODAS v3](https://huggingface.co/datasets/espnet/yodas3), de ESPnet ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), una colección de audio de YouTube con licencia Creative Commons. La ficha de YODAS v3 detalla la atribución de cada fuente.

---

- The engine (`public/engine/*.wasm`) and the models (`public/models/`) are distributed unchanged. They come from version [`388ffb2`](https://github.com/dkaraush/tinyasr/tree/388ffb2eb7d3ba39d9c6b39272f2d6a47b1dc454).
- `public/worker.js`, `public/helper.js` and `public/capture.js` are adapted from its web demo. The changes are by Easy-Transcriptor.
- According to its authors, the models were trained primarily on [YODAS v3](https://huggingface.co/datasets/espnet/yodas3), from ESPnet ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), a corpus of Creative Commons-licensed YouTube audio. See the YODAS v3 card for per-source attribution.

Easy-Transcriptor no está relacionado con los autores de TinyASR ni cuenta con su respaldo.<br>
Easy-Transcriptor is not affiliated with or endorsed by the authors of TinyASR.

## Agradecimientos · Acknowledgements

La forma de incrustarse en la barra de tareas se aprendió de [TrafficMonitor](https://github.com/zhongyang219/TrafficMonitor) y, para Windows 11, de [SPlayer](https://github.com/imsyy/SPlayer). No se incluye código suyo.<br>
How to embed a window in the taskbar was learned from [TrafficMonitor](https://github.com/zhongyang219/TrafficMonitor) and, for Windows 11, from [SPlayer](https://github.com/imsyy/SPlayer). None of their code is included.

Para compilar se usan [electron-builder](https://www.electron.build/) (MIT) y [NSIS](https://nsis.sourceforge.io/) (zlib).<br>
It is built with [electron-builder](https://www.electron.build/) (MIT) and [NSIS](https://nsis.sourceforge.io/) (zlib).
