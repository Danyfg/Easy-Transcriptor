<div align="center">

[Español](README.md) · **English**

<img src="icon.png" width="112" alt="">

# Easy-Transcriptor

**Turns whatever is playing on your PC into text.**<br>
Videos, classes, calls, your voice or a file. For Windows, no accounts, no internet. In Spanish and English.

[What it does](#what-it-does) · [Tutorial](#learn-inside-the-app) · [Install](#install) · [Limitations](#limitations) · [License](#license)

### [⬇ Download for Windows](https://github.com/Danyfg/Easy-Transcriptor/releases/latest/download/Instalar-Easy-Transcriptor.exe)

182 MB installer · 64-bit Windows 10 and 11 · [How to install it](#install)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/imagenes/en/principal-oscuro.png">
  <img src="docs/imagenes/en/principal-claro.png" alt="Main window: on the left, where the audio comes from and its language; on the right, the transcript">
</picture>

</div>

## What it does

### Writes down what's playing

Choose **PC sound**, press **Listen** and play the video, class or call. The text appears as it plays, with full stops, commas and capital letters. It also transcribes your **microphone** and any audio or video **files** you already have.

### On your taskbar

The text and the start/stop button, next to the clock, so you can read without anything covering your screen. Right-click to change the source, the language and the width.

<img src="docs/imagenes/en/barra.png" alt="Windows taskbar with a box holding the yellow button, the live text and the time">

### Or floating anywhere

**Mini mode** leaves just the text and its controls, on top of your other windows. Move it and resize it.

<img src="docs/imagenes/en/mini.png" alt="Mini mode on top of a video: a box with the text and, below it, controls for the source, the button, the language and copy">

### And then

- **Hear it again:** click a word and it plays from there.
- **Copy** the text or **save** it as a `.txt` file.
- **Make subtitles** in `.srt`, with their timings.

## Learn inside the app

The **?** button, at the bottom right (or <kbd>F1</kbd>), opens a tutorial that covers every feature step by step.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/imagenes/en/tutorial-oscuro.png">
  <img src="docs/imagenes/en/tutorial-claro.png" alt="Tutorial: the list of topics on the left and the numbered steps on the right">
</picture>

| Key | What it does |
| --- | --- |
| <kbd>M</kbd> | Microphone |
| <kbd>P</kbd> | PC sound |
| <kbd>A</kbd> | Audio file |
| <kbd>F1</kbd> | Tutorial |

## Install

1. Download [`Instalar-Easy-Transcriptor.exe`](https://github.com/Danyfg/Easy-Transcriptor/releases/latest/download/Instalar-Easy-Transcriptor.exe) and open it. It installs by itself, just for your user and with no administrator rights.
2. Choose **PC sound** or **Microphone**, and the language being spoken.
3. Press **Listen** or **Record**.

> **"Windows protected your PC".** It may show up when you open the installer, because it isn't digitally signed. Click **More info → Run anyway**.

> **Privacy.** The audio is processed on your computer and isn't sent anywhere. The recording is deleted when you start another one or close the app: only what you save is kept.

> **Transcribing other people.** Tell them first. In some countries it's required.

To remove it, go to **Settings → Apps**. Your settings are stored in `%APPDATA%\Easy-Transcriptor`.

The app starts in your Windows language (English if it isn't Spanish). Change it at the bottom right.

## Limitations

- It transcribes Spanish and English. It **doesn't translate**: you have to choose the language being spoken.
- It can make mistakes, especially with names, very short sentences, background music or several people at once. Check the text before you use it.
- **PC sound** picks up everything that's playing, and doesn't include your microphone.
- **Taskbar:** it has to be horizontal. On Windows 10 the icons make room for it. On Windows 11 it takes the widest free gap, and it hasn't been tried on a real computer yet: if it fails, [let us know](https://github.com/Danyfg/Easy-Transcriptor/issues). It isn't an official Windows feature, so an update could affect it.

## Run from source

You need 64-bit Windows 10 or 11 and [Node.js](https://nodejs.org/) 22 or later.

```powershell
npm install
npm start        # opens the app
npm run build    # creates the installer in dist\
```

<details>
<summary><b>Project structure</b></summary>

```
Easy-Transcriptor/
├─ main.js                    Windows, settings, taskbar menu and sound capture
├─ taskbar.js                 Embeds the window in the taskbar
├─ taskbar-icons.js           Where the taskbar icons are (Windows 11 only)
├─ preload.cjs                Communication between windows
├─ public/
│  ├─ index.html, app.js      Main window
│  ├─ bar.html, mini.html     Taskbar and mini mode (both use view.js)
│  ├─ guide.js, guide-texts.js   Tutorial
│  ├─ texts.js                Text in Spanish and English
│  ├─ worker.js, helper.js, capture.js   Speech engine and audio capture
│  └─ engine/, models/        TinyASR and its models
├─ design/                    How the icon and the trailer are made
├─ docs/                      Images for this page and trailer
├─ licenses/                  Licenses of third-party components
└─ LICENSE, THIRD_PARTY.md    License and components
```

</details>

## Contributing

Bugs and ideas go in [Issues](https://github.com/Danyfg/Easy-Transcriptor/issues). If you want to change the code, start with [CONTRIBUTING.md](CONTRIBUTING.md#contributing). For a privacy or security bug, follow [SECURITY.md](SECURITY.md#security). This project has a [code of conduct](CODE_OF_CONDUCT.md).

## Credits

Speech recognition is by [**TinyASR**](https://github.com/dkaraush/tinyasr), from dkaraush (Apache 2.0). Its models were trained primarily on [YODAS v3](https://huggingface.co/datasets/espnet/yodas3), from ESPnet (CC BY 3.0). Voice detection is by [Silero VAD](https://github.com/snakers4/silero-vad) (MIT). Easy-Transcriptor is not affiliated with their authors. The full list is in [THIRD_PARTY.md](THIRD_PARTY.md).

## License

Copyright © 2027 Danyfg

Easy-Transcriptor is free software: you can use it, study it, change it and share it under the [GNU General Public License](LICENSE), version 3 or later. If you distribute a modified version, you have to do it under the same license and offer its code. It comes with no warranty.
