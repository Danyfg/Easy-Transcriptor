# Cómo contribuir

**Español** · [English](#contributing)

Gracias por querer mejorar Easy-Transcriptor. Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md).

## Avisar de un fallo o proponer algo

Abre una [incidencia](https://github.com/Danyfg/Easy-Transcriptor/issues), en español o en inglés. Si es un fallo, incluye:

- qué hiciste, qué esperabas y qué ocurrió;
- de dónde venía el audio (micrófono, sonido del PC o archivo) y en qué idioma;
- la versión de Easy-Transcriptor y la de Windows y, si es de la barra de tareas, la escala de la pantalla y cómo tienes los iconos.

No adjuntes audios ni textos con datos personales. Los fallos de privacidad o seguridad van [por privado](SECURITY.md). Si el texto sale mal pero la aplicación funciona, puede ser cosa del modelo: [TinyASR](https://github.com/dkaraush/tinyasr/issues).

## Cambiar el código

Necesitas Windows 10 u 11 de 64 bits y Node.js 22 o posterior.

```powershell
npm install
npm start
```

Si el cambio es grande, coméntalo antes en una incidencia. Después:

1. Crea una rama y haz un cambio por *pull request*.
2. **Textos:** están en `public/texts.js`, y los del tutorial en `public/guide-texts.js`, en español e inglés. Cambia los dos idiomas.
3. **Aspecto:** comprueba los temas claro y oscuro, y la ventana en su tamaño mínimo.
4. **Barra de tareas:** di en qué versión de Windows la has probado. La 10 y la 11 funcionan de forma distinta.
5. **README:** si cambia lo que se cuenta en él, actualiza `README.md` y `README.en.md`.
6. **Componentes nuevos:** añádelos a `THIRD_PARTY.md` y su licencia a `licenses/`.

## Licencia

Lo que aportes se publica con la misma licencia que el proyecto, [GPL-3.0 o posterior](LICENSE). Envía solo código e imágenes que puedas publicar así.

---

# Contributing

Thanks for wanting to improve Easy-Transcriptor. By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).

## Reporting a bug or suggesting something

Open an [issue](https://github.com/Danyfg/Easy-Transcriptor/issues), in Spanish or English. For a bug, include:

- what you did, what you expected and what happened;
- where the audio came from (microphone, PC sound or a file) and its language;
- your Easy-Transcriptor and Windows versions and, for taskbar bugs, your display scaling and how your icons are aligned.

Don't attach audio or text with personal data. Privacy and security bugs are reported [in private](SECURITY.md). If the text is wrong but the app works, it may be down to the model: [TinyASR](https://github.com/dkaraush/tinyasr/issues).

## Changing the code

You need 64-bit Windows 10 or 11 and Node.js 22 or later.

```powershell
npm install
npm start
```

For a big change, discuss it in an issue first. Then:

1. Create a branch and keep each pull request to one change.
2. **Text:** it's in `public/texts.js`, and the tutorial's in `public/guide-texts.js`, in Spanish and English. Change both languages. If you don't speak Spanish, say so in the pull request and we'll help.
3. **Looks:** check the light and dark themes, and the window at its smallest size.
4. **Taskbar:** say which Windows version you tried it on. 10 and 11 work differently.
5. **README:** if what it describes changes, update `README.md` and `README.en.md`.
6. **New components:** add them to `THIRD_PARTY.md` and their license to `licenses/`.

## License

Your contributions are published under the project's license, [GPL-3.0 or later](LICENSE). Only send code and images you're allowed to publish that way.
