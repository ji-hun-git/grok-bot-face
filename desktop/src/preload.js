/* Preload: minimal, context-isolated bridge between overlay renderers and main. */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktop", {
  onStats: (cb) => ipcRenderer.on("stats", (_e, s) => cb(s)),
  onCursor: (cb) => ipcRenderer.on("cursor", (_e, p) => cb(p)),
  onNotify: (cb) => ipcRenderer.on("notify", (_e, n) => cb(n)),
  setInteractive: (on) => ipcRenderer.send("set-interactive", !!on),
  savePositions: (pos) => ipcRenderer.send("save-positions", pos),
  loadPositions: () => ipcRenderer.invoke("load-positions"),
});
