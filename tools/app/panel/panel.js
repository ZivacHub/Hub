// The background icon's menu page. It only draws the list the app sends and sends back which row was clicked (panel/preload.cjs). Text goes in with textContent.
const $ = (id) => document.getElementById(id);
const list = $("list"), ask = $("ask");
let asking = null;
const size = () => window.hubMenu.size(Math.ceil($("panel").getBoundingClientRect().height));
const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function tick() {
  const box = el("span", "check"), ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 16 16"); s.setAttribute("width", "12"); s.setAttribute("height", "12"); p.setAttribute("d", "M3 8.5 6.5 12 13 4.5"); s.append(p); box.append(s); return box;
}
function draw(rows) {
  const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
  list.replaceChildren(...rows.map((r) => {
    if (r.kind === "separator") return el("div", "sep");
    if (r.kind === "fact") { const d = el("div", "row fact"); d.append(el("span", "lab", r.label)); if (r.value) d.append(el("span", "val", r.value)); return d; }
    const b = el("button", "row"); b.type = "button"; b.dataset.key = r.key; b.append(el("span", "lab", r.label));
    b.setAttribute("role", r.kind === "check" ? "menuitemcheckbox" : "menuitem");
    if (r.kind === "check") { b.setAttribute("aria-checked", String(!!r.checked)); b.append(tick()); }
    b.addEventListener("click", () => press(r.key));
    return b;
  }));
  if (had) { const again = [...list.querySelectorAll("button")].find((b) => b.dataset.key === had); if (again) again.focus(); }
  size();
}
async function press(key, sure = false) {
  const r = await window.hubMenu.click(key, sure);
  if (!r || !r.confirm) return;
  asking = key;
  $("ask-title").textContent = r.confirm.title; $("ask-text").textContent = r.confirm.text; $("yes").textContent = r.confirm.yes;
  ask.hidden = false; size(); $("yes").focus();
}
function noAsk() { const k = asking; asking = null; ask.hidden = true; size(); if (k) $(k).focus(); }
$("restart").addEventListener("click", () => press("restart"));
$("quit").addEventListener("click", () => press("quit"));
$("yes").addEventListener("click", () => { if (asking) press(asking, true); });
$("cancel").addEventListener("click", noAsk);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); if (asking) noAsk(); else window.hubMenu.close(); return; }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const all = [...document.querySelectorAll("button")].filter((b) => b.offsetParent !== null), i = all.indexOf(document.activeElement);
  all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
});
window.hubMenu.onRows(draw);
window.hubMenu.rows().then(draw);
