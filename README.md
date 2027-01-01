# Easy-Transcriptor

Aplicación de Windows que transcribe voz en local con [TinyASR](https://github.com/dkaraush/tinyasr), en español e inglés.

Escucha el micrófono, el sonido del PC (un vídeo de YouTube, por ejemplo) o un archivo de audio o vídeo.

- **Modo mini:** al minimizar queda solo el texto con su mando, siempre encima y movible.
- **Barra de tareas:** «Acoplar a la barra de tareas» incrusta el texto y el botón junto al reloj. Con el clic derecho se cambia el origen, el idioma y el ancho. En Windows 10 los iconos le dejan sitio; en Windows 11 ocupa el hueco libre más ancho. Hace falta la barra en horizontal (`taskbar.js`, `taskbar-icons.js`).

```
npm install
npm start        # abre la aplicación
npm run build    # crea el instalador en dist/
```

La aplicación está en español e inglés (`public/texts.js`). Al principio usa el idioma de Windows, y se cambia abajo a la derecha o en el menú de la barra.

TinyASR y sus modelos tienen licencia Apache 2.0 (`public/engine/LICENSE`).
