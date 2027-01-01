<div align="center">

**Español** · [English](README.en.md)

<img src="icon.png" width="112" alt="">

# Easy-Transcriptor

**Convierte en texto lo que suena en tu PC.**<br>
Vídeos, clases, llamadas, tu voz o un archivo. Para Windows, sin cuentas y sin internet. En español y en inglés.

[Qué hace](#qué-hace) · [Tutorial](#aprende-dentro-de-la-aplicación) · [Instalar](#instalar) · [Limitaciones](#limitaciones) · [Licencia](#licencia)

### [⬇ Descargar para Windows](https://github.com/Danyfg/Easy-Transcriptor/releases/latest/download/Instalar-Easy-Transcriptor.exe)

Instalador de 182 MB · Windows 10 y 11 de 64 bits · [Cómo se instala](#instalar)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/imagenes/principal-oscuro.png">
  <img src="docs/imagenes/principal-claro.png" alt="Ventana principal: a la izquierda, de dónde viene el audio y su idioma; a la derecha, el texto transcrito">
</picture>

</div>

## Qué hace

### Escribe lo que suena

Elige **Sonido del PC**, pulsa **Escuchar** y pon el vídeo, la clase o la llamada. El texto sale mientras suena, con puntos, comas y mayúsculas. También transcribe el **micrófono** y los **archivos** de audio o vídeo que ya tengas.

### En la barra de tareas

El texto y el botón de empezar y detener, junto al reloj. Así lees sin que nada te tape la pantalla. Con el clic derecho cambias el origen, el idioma y el ancho.

<img src="docs/imagenes/barra.png" alt="Barra de tareas de Windows con una caja que tiene el botón amarillo, el texto en directo y el tiempo">

### O flotando donde quieras

El **modo mini** deja solo el texto y su mando, encima de las demás ventanas. Muévelo y cambia su tamaño.

<img src="docs/imagenes/mini.png" alt="El modo mini encima de un vídeo: una caja con el texto y debajo un mando con el origen, el botón, el idioma y copiar">

### Y después

- **Vuelve a oírlo:** haz clic en una palabra y suena desde ahí.
- **Copia** el texto o **guárdalo** en un archivo `.txt`.
- **Haz subtítulos** en `.srt`, con sus tiempos.

## Aprende dentro de la aplicación

El botón **?**, abajo a la derecha (o <kbd>F1</kbd>), abre un tutorial con cada función paso a paso.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/imagenes/tutorial-oscuro.png">
  <img src="docs/imagenes/tutorial-claro.png" alt="Tutorial: a la izquierda la lista de temas y a la derecha los pasos numerados">
</picture>

| Tecla | Qué hace |
| --- | --- |
| <kbd>M</kbd> | Micrófono |
| <kbd>P</kbd> | Sonido del PC |
| <kbd>A</kbd> | Abrir archivo |
| <kbd>F1</kbd> | Tutorial |

## Instalar

1. Descarga [`Instalar-Easy-Transcriptor.exe`](https://github.com/Danyfg/Easy-Transcriptor/releases/latest/download/Instalar-Easy-Transcriptor.exe) y ábrelo. Se instala solo, para tu usuario y sin permisos de administrador.
2. Elige **Sonido del PC** o **Micrófono**, y el idioma en que se habla.
3. Pulsa **Escuchar** o **Grabar**.

> **«Windows protegió su PC».** Puede aparecer al abrir el instalador, porque no está firmado digitalmente. Pulsa **Más información → Ejecutar de todas formas**.

> **Privacidad.** El audio se procesa en tu equipo y no se envía a ningún sitio. La grabación se borra al empezar otra o al cerrar la aplicación: solo queda lo que tú guardes.

> **Transcribir a otras personas.** Avísalas antes. En algunos países es obligatorio.

La aplicación empieza en el idioma de Windows (inglés si no es español). Se cambia abajo a la derecha.

Para quitarlo, **Configuración → Aplicaciones**. Los ajustes se guardan en `%APPDATA%\Easy-Transcriptor`.

## Limitaciones

- Transcribe en español y en inglés. **No traduce**: hay que elegir el idioma que se habla.
- Puede equivocarse, sobre todo con nombres propios, frases muy cortas, música de fondo o varias personas a la vez. Repasa el texto antes de usarlo.
- **Sonido del PC** recoge todo lo que suena, y no incluye tu micrófono.
- **Barra de tareas:** tiene que estar en horizontal. En Windows 10 los iconos le dejan sitio. En Windows 11 ocupa el hueco libre más ancho, y todavía no se ha probado en un equipo real: si falla, [cuéntalo](https://github.com/Danyfg/Easy-Transcriptor/issues). No es una función oficial de Windows, así que una actualización podría afectarla.

## Ejecutar desde el código

Necesitas Windows 10 u 11 de 64 bits y [Node.js](https://nodejs.org/) 22 o posterior.

```powershell
npm install
npm start        # abre la aplicación
npm run build    # crea el instalador en dist\
```

<details>
<summary><b>Estructura del proyecto</b></summary>

```
Easy-Transcriptor/
├─ main.js                    Ventanas, ajustes, menú de la barra y captura del sonido
├─ taskbar.js                 Incrusta la ventana en la barra de tareas
├─ taskbar-icons.js           Dónde están los iconos de la barra (solo Windows 11)
├─ preload.cjs                Comunicación entre las ventanas
├─ public/
│  ├─ index.html, app.js      Ventana principal
│  ├─ bar.html, mini.html     Barra de tareas y modo mini (comparten view.js)
│  ├─ guide.js, guide-texts.js   Tutorial
│  ├─ texts.js                Textos en español e inglés
│  ├─ worker.js, helper.js, capture.js   Motor de voz y captura del audio
│  └─ engine/, models/        TinyASR y sus modelos
├─ design/                    Cómo se dibuja el icono y se genera el tráiler
├─ docs/                      Imágenes de esta página y tráiler
├─ licenses/                  Licencias de los componentes de terceros
└─ LICENSE, THIRD_PARTY.md    Licencia y componentes
```

</details>

## Contribuir

Los fallos y las ideas, en [Issues](https://github.com/Danyfg/Easy-Transcriptor/issues). Si quieres cambiar el código, empieza por [CONTRIBUTING.md](CONTRIBUTING.md). Para un fallo de privacidad o seguridad, sigue [SECURITY.md](SECURITY.md). En este proyecto se aplica un [código de conducta](CODE_OF_CONDUCT.md).

## Créditos

El reconocimiento de voz es de [**TinyASR**](https://github.com/dkaraush/tinyasr), de dkaraush (Apache 2.0). Sus modelos se entrenaron sobre todo con [YODAS v3](https://huggingface.co/datasets/espnet/yodas3), de ESPnet (CC BY 3.0). La detección de voz es de [Silero VAD](https://github.com/snakers4/silero-vad) (MIT). Easy-Transcriptor no está relacionado con sus autores. La lista completa está en [THIRD_PARTY.md](THIRD_PARTY.md).

## Licencia

Copyright © 2027 Danyfg

Easy-Transcriptor es software libre: puedes usarlo, estudiarlo, modificarlo y compartirlo según la [Licencia Pública General de GNU](LICENSE), versión 3 o posterior. Si distribuyes una versión modificada, tienes que hacerlo con la misma licencia y ofrecer su código. Se ofrece sin ninguna garantía.
