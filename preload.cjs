const { contextBridge, ipcRenderer } = require("electron");

// La ventana principal transcribe y publica su estado; la barra y el modo mini lo muestran y le mandan órdenes.
contextBridge.exposeInMainWorld("app", {
  publish: state => ipcRenderer.send("state", state),
  command: (name, value) => ipcRenderer.send("command", name, value),
  onState: fn => ipcRenderer.on("state", (_, state) => fn(state)),
  onCommand: fn => ipcRenderer.on("command", (_, name, value) => fn(name, value)),
  onSettings: fn => ipcRenderer.on("settings", (_, settings) => fn(settings)),
});
