// The tray (background icon) menu as plain data, no Electron import, so plain Node can test it.
// 16.3 adds items through `extras` (e.g. a "Start with Windows" checkbox, project entries): they go between "Open Hub" and the last lines.
// The same items feed the Hub's own menu window (lib/traypanel.mjs) and the plain Windows menu (the fallback).

/** extras = array of Electron menu-item objects (label, type, checked, click, ...). Returns the menu template. "Restart Hub" only with onRestart. */
export function buildTrayTemplate({ onOpen, onQuit, onRestart, extras = [] }) {
  const items = [{ id: "open", label: "Open Hub", click: () => onOpen() }, { type: "separator" }];
  if (extras.length) items.push(...extras, { type: "separator" });
  if (onRestart) items.push({ id: "restart", label: "Restart Hub", click: () => onRestart() });
  items.push({ id: "quit", label: "Quit Hub", click: () => onQuit() });
  return items;
}

/** The rows of the menu window: everything except Restart and Quit (they are the icons on top). Only plain data, never a function. */
export function panelRows(template) {
  const rows = [];
  for (const i of template) {
    if (i.id === "restart" || i.id === "quit") continue;
    if (i.type === "separator") { if (rows.length && rows.at(-1).kind !== "separator") rows.push({ kind: "separator" }); continue; }
    const label = String(i.label || "");
    if (i.enabled === false || !i.id) { const at = label.indexOf(": "); rows.push(at > 0 && at < 24 ? { kind: "fact", label: label.slice(0, at), value: label.slice(at + 2) } : { kind: "fact", label }); }
    else rows.push(i.type === "checkbox" ? { kind: "check", key: i.id, label, checked: !!i.checked } : { kind: "item", key: i.id, label });
  }
  while (rows.length && rows.at(-1).kind === "separator") rows.pop();
  return rows;
}

/** Where the menu window goes: its corner at the mouse, up and to the left if there is room (the icons sit bottom right), always whole on the screen. */
export function panelBounds({ anchor, area, width, height, margin = 0 }) {
  const w = width - 2 * margin, h = height - 2 * margin;   // the visible part
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
  const x = anchor.x - w >= area.x ? anchor.x - w : anchor.x, y = anchor.y - h >= area.y ? anchor.y - h : anchor.y;
  return { x: Math.round(clamp(x, area.x, area.x + area.width - w)) - margin, y: Math.round(clamp(y, area.y, area.y + area.height - h)) - margin, width, height };
}

const many = (n) => `${n} project${n === 1 ? "" : "s"}`;
/** The question before Restart or Quit; null = nothing would stop, so no question. n = projects the Hub started that run now. */
export function stopQuestion(key, n) {
  if (!(n > 0)) return null;
  if (key === "restart") return { title: "Restart the Hub?", text: `${many(n)} the Hub started will stop and start again. Claude chats keep running.`, yes: "Restart" };
  if (key === "quit") return { title: "Quit the Hub?", text: `${many(n)} the Hub started will stop. Claude chats keep running.`, yes: "Quit" };
  return null;
}
