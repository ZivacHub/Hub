// The only bridge between the icon menu's page and the app: read the rows, say which row was clicked, the height, close. Nothing else.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("hubMenu", {
  rows: () => ipcRenderer.invoke("hub-menu:rows"),
  click: (key, sure) => ipcRenderer.invoke("hub-menu:click", String(key), sure === true),
  size: (h) => ipcRenderer.send("hub-menu:size", Number(h)),
  close: () => ipcRenderer.send("hub-menu:close"),
  onRows: (fn) => ipcRenderer.on("hub-menu:changed", (_e, rows) => fn(rows)),
});
