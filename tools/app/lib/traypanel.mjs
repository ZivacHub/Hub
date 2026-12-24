// The background icon's own menu (Ivan 2026-12-24): a small frameless window with Restart and Quit as icons on top, because a Windows
// menu can only hold lines of text. It shows the SAME items as the plain menu (lib/traymenu.mjs), which stays as the fallback.
// The window exists only while the menu is open, so it costs nothing the rest of the time.
import { BrowserWindow, ipcMain, screen } from "electron";
import { join } from "node:path";
import { panelBounds, panelRows } from "./traymenu.mjs";

const DIR = join(import.meta.dirname, "..", "panel");
const WIDTH = 304;   // incl. the 12 px margin for the shadow on every side
const MARGIN = 12;

/** getTemplate() -> the current menu items. ask(key) -> null (just do it) or { title, text, yes }. onError() = show the plain menu instead. */
export function makeTrayPanel({ getTemplate, ask = async () => null, onError = () => {} }) {
  let win = null, anchor = null, closedAt = 0, shown = false, held = false;
  const mine = (e) => !!win && !win.isDestroyed() && e.sender === win.webContents;
  const rows = () => panelRows(getTemplate() || []);
  function close() { const w = win; win = null; shown = false; closedAt = Date.now(); if (w && !w.isDestroyed()) w.destroy(); }

  ipcMain.handle("hub-menu:rows", (e) => (mine(e) ? rows() : []));
  ipcMain.handle("hub-menu:click", async (e, key, sure) => {
    if (!mine(e)) return null;
    const item = (getTemplate() || []).find((i) => i.id === key && i.enabled !== false && typeof i.click === "function");
    if (!item) return null;
    if (!sure) { const confirm = await ask(key).catch(() => null); if (confirm) return { confirm }; }
    if (item.type !== "checkbox") close();   // a tick box stays open so the new state is seen
    item.click();
    return null;
  });
  ipcMain.on("hub-menu:close", (e) => { if (mine(e)) close(); });
  ipcMain.on("hub-menu:size", (e, h) => {
    if (!mine(e) || !Number.isFinite(h)) return;
    const height = Math.min(600, Math.max(60, Math.round(h))) + 2 * MARGIN;
    win.setBounds(panelBounds({ anchor, area: screen.getDisplayNearestPoint(anchor).workArea, width: WIDTH, height, margin: MARGIN }));
    if (!shown) { shown = true; win.show(); win.focus(); }
  });

  /** Open at the mouse (where Windows opens a menu). A click on the icon while it is open only closes it. */
  function open(point = screen.getCursorScreenPoint()) {
    if (win) { close(); return null; }
    if (Date.now() - closedAt < 250) return null; // the same click already closed it (blur)
    anchor = point;
    try {
      const w = win = new BrowserWindow({
        width: WIDTH, height: 200, show: false, frame: false, transparent: true, resizable: false, movable: false, minimizable: false, maximizable: false,
        fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, hasShadow: false, title: "Hub menu",
        webPreferences: { preload: join(DIR, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, spellcheck: false, devTools: false },
      });
      w.webContents.on("will-navigate", (e) => e.preventDefault());
      w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
      w.on("blur", () => { if (win === w && shown && !held) close(); });
      w.on("closed", () => { if (win === w) { win = null; shown = false; } });
      w.loadFile(join(DIR, "panel.html")).catch(() => { if (win === w) { close(); onError(); } });
      return w;
    } catch { close(); onError(); return null; }
  }
  /** The items changed (a tick, a new count): redraw an open menu. */
  function refresh() { if (win && !win.isDestroyed()) win.webContents.send("hub-menu:changed", rows()); }
  return { open, close, refresh, window: () => win, hold: (on) => { held = !!on; } }; // hold: self-test only, so a click elsewhere on the PC does not close it mid-test
}
