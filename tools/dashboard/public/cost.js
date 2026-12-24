// Hub cost page (step 21.6). Reading only: GET /api/cost (all projects) or /api/cost?project=<name>. No button changes anything.
// Address: /cost.html[?project=<name>][&days=7|30]. All text goes in with textContent (via h()), because names and titles come from folders and chats.
import { PERIODS, KINDS, sinceDate, overviewView, projectView, size, exact } from "./cost-view.js";
const $ = (id) => document.getElementById(id);
const TOP = 10;

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v; else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

const state = { project: null, days: "" };
let showAll = false, ticket = 0, last = null;

function readAddress() {
  const q = new URLSearchParams(location.search), d = q.get("days") || "";
  state.project = q.get("project") || null;
  state.days = PERIODS.some(([v]) => v === d) ? d : "";
}
function address(project, days) {
  const q = new URLSearchParams();
  if (project) q.set("project", project);
  if (days) q.set("days", days);
  const s = q.toString();
  return "/cost.html" + (s ? "?" + s : "");
}
function go(project, days) { history.pushState(null, "", address(project, days)); readAddress(); showAll = false; load(); }

// ---------- small box with the exact split, while the mouse is on a bar or a row has the focus ----------
const tip = h("div", { class: "ctip", role: "tooltip", hidden: true });
document.body.append(tip);
const tips = new WeakMap();
function showTip(el, x, y) {
  const t = tips.get(el); if (!t) return;
  tip.replaceChildren(h("b", {}, t.name),
    h("span", { class: "ctip-row" }, h("i", { class: `key ${t.guess ? "k-guess" : "k-main"}` }), h("strong", {}, size(t.main)), t.guess ? "main chats (a guess)" : "main chats"),
    h("span", { class: "ctip-row" }, h("i", { class: "key k-help" }), h("strong", {}, size(t.helpers)), "helpers"));
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - r.width - 8))}px`;
  tip.style.top = `${y + 18 + r.height > innerHeight ? Math.max(8, y - r.height - 12) : y + 18}px`;
}
const hideTip = () => { tip.hidden = true; };
$("content").addEventListener("pointermove", (e) => { const el = e.target.closest(".crow"); if (el && e.pointerType === "mouse") showTip(el, e.clientX, e.clientY); else hideTip(); });
$("content").addEventListener("pointerleave", hideTip);
$("content").addEventListener("focusin", (e) => { const el = e.target.closest(".crow"); if (el && e.target.matches(":focus-visible")) { const b = el.getBoundingClientRect(); showTip(el, b.left, b.bottom - 14); } });
$("content").addEventListener("focusout", hideTip);
addEventListener("scroll", hideTip, { passive: true });

// ---------- parts ----------
function seg(cls, w) { if (!(w > 0)) return null; const i = h("i", { class: `cseg ${cls}` }); i.style.width = `${w}%`; return i; }
function row(r, { guess = false, href = null } = {}) {
  const el = h("li", { class: `crow${r.unmatched ? " quiet" : ""}` },
    h("div", { class: "crow-name" }, href ? h("a", { href, "data-project": r.name }, r.name) : r.name),
    h("div", { class: "crow-num" }, h("b", {}, r.size), h("span", {}, r.share)),
    h("div", { class: "cbar", "aria-hidden": "true" }, seg(guess ? "k-guess" : "k-main", r.mainWidth), seg("k-help", r.helpersWidth)),
    h("p", { class: "crow-meta" }, h("span", { class: "sr" }, `Main chats ${size(r.main)}, helpers ${size(r.helpers)}. `), r.meta));
  tips.set(el, { name: r.name, main: r.main, helpers: r.helpers, guess });
  return el;
}
const legend = (guess) => h("p", { class: "legend" },
  h("span", {}, h("i", { class: `key ${guess ? "k-guess" : "k-main"}` }), guess ? "Main chats (a guess)" : "Main chats"),
  h("span", {}, h("i", { class: "key k-help" }), guess ? "Helpers (counted)" : "Helpers"));
function section(id, title, help, guess, ...kids) {
  return h("section", { class: "panel cpanel", "aria-labelledby": id },
    h("div", { class: "cpanel-head" }, h("h2", { id }, title), legend(guess)), help ? h("p", { class: "chelp" }, help) : null, kids);
}
const none = (title, text) => h("div", { class: "cnone" }, h("p", { class: "cnone-title" }, title), h("p", {}, text));

function table(caption, first, rows) {
  return h("div", { class: "ctable-wrap", tabindex: "0", role: "region", "aria-label": caption }, h("table", { class: "ctable" }, h("caption", {}, caption),
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, first), KINDS.map(([, l]) => h("th", { scope: "col" }, l)))),
    h("tbody", {}, rows.map(([name, k]) => h("tr", {}, h("th", { scope: "row" }, name), KINDS.map(([id]) => h("td", {}, exact(k[id]))))))));
}

function drawOverview(data) {
  const v = overviewView(data);
  $("summary").textContent = v.sentence || "Nothing used in this time";
  if (!v.rows.length) return [none("Nothing here yet.", state.days ? "No project had a chat in this time. Pick a longer time above." : "When a project has saved Claude chats, it shows up here.")];
  return [section("t-projects", "By project", "Click a project to see its chats and phases.", false,
    h("ul", { class: "crows" }, v.rows.map((r) => row(r, { href: address(r.name, state.days) }))),
    v.empty ? h("p", { class: "cfoot" }, `${v.empty} other project folder${v.empty === 1 ? " has" : "s have"} no chats ${state.days ? "in this time" : "saved"}.`) : null)];
}

function drawProject(data) {
  const v = projectView(data);
  $("summary").textContent = v.sentence || "Nothing used in this time";
  const head = h("div", { class: "chead" }, h("a", { class: "cback", href: address(null, state.days), "data-back": true }, "All projects"), h("h2", { class: "ctitle", id: "c-title", tabindex: "-1" }, v.name));
  if (!v.chats.length) return [head, none("Nothing here yet.", state.days ? "This project had no chat in this time. Pick a longer time above." : "This project has no saved Claude chats.")];
  const list = showAll ? v.chats : v.chats.slice(0, TOP);
  const more = v.chats.length > TOP ? h("button", { class: "btn", type: "button", id: "more" }, showAll ? "Show fewer" : `Show all ${v.chats.length} chats`) : null;
  return [head,
    section("t-chats", "By chat, biggest first", null, false, h("ul", { class: "crows" }, list.map((r) => row(r))), more,
      v.chatCount > v.shown ? h("p", { class: "cfoot" }, `Shows the newest ${v.shown} of ${v.chatCount} chats. The totals count all of them.`) : null),
    v.phases.length ? section("t-phases", "By phase", "Helper tasks with a step number are counted exactly. Which phase a main chat worked on is not written down anywhere, so the striped part is the Hub's guess.", true,
      h("ul", { class: "crows" }, v.phases.map((r) => row(r, { guess: true }))),
      v.phases.some((p) => p.unmatched) ? h("p", { class: "cfoot" }, "“Not matched” is work with no step number: talking, planning, and helpers started without one.") : null) : null,
    h("details", { class: "panel cexact", id: "exact" }, h("summary", {}, "Exact token counts"),
      table("The whole project", "Who", v.totals), table("Per chat, main and helpers together", "Chat", v.chats.map((c) => [c.name, c.kinds])))];
}

function draw() {
  const wasOpen = $("exact") && $("exact").open;
  hideTip();
  $("demo-tag").hidden = !(last && last.demo);
  const note = state.days ? h("p", { class: "chelp" }, "A chat used in this time is counted whole, also the part that is older.") : null;
  $("content").replaceChildren(...[note, ...(state.project ? drawProject(last) : drawOverview(last))].filter(Boolean));
  if (wasOpen && $("exact")) $("exact").open = true;
}
function drawPeriods() {
  $("periods").replaceChildren(h("legend", { class: "sr" }, "Time"), ...PERIODS.map(([v, label]) => h("label", { class: "cper" }, h("input", { type: "radio", name: "days", value: v, checked: v === state.days }), h("span", {}, label))));
  for (const r of $("periods").querySelectorAll("input")) r.checked = r.value === state.days;
}

async function load({ quiet = false, focusTitle = false } = {}) {
  const mine = ++ticket;
  drawPeriods();
  document.title = state.project ? `Hub · Cost · ${state.project}` : "Hub · Cost";
  if (!quiet) { $("content").setAttribute("aria-busy", "true"); $("content").replaceChildren(h("p", { class: "loading" }, "Counting… the first time can take a few seconds, because the Hub reads your saved chats.")); $("summary").textContent = "Counting…"; }
  const q = new URLSearchParams();
  if (state.project) q.set("project", state.project);
  const since = sinceDate(state.days); if (since) q.set("since", since);
  let r = null, body = null;
  try { r = await fetch("/api/cost?" + q, { cache: "no-store" }); body = await r.json(); } catch { /* handled below */ }
  if (mine !== ticket) return;                                  // a newer click won
  $("content").removeAttribute("aria-busy");
  if (r && r.ok && body && (state.project ? body.totals : body.projects)) {
    last = body; $("banner").hidden = true; draw();
    if (focusTitle && $("c-title")) $("c-title").focus({ preventScroll: true });
    return;
  }
  if (quiet && last) { $("banner").hidden = false; return; }
  $("summary").textContent = "Can't show the numbers";
  $("content").replaceChildren(r && r.status === 404
    ? h("div", { class: "cnone" }, h("p", { class: "cnone-title" }, "That project was not found."), h("a", { href: address(null, state.days), "data-back": true }, "Show all projects"))
    : h("div", { class: "cnone", role: "alert" }, h("p", { class: "cnone-title" }, "Can't read the numbers from the Hub server."), h("button", { class: "btn", type: "button", id: "retry" }, "Try again")));
}

$("content").addEventListener("click", (e) => {
  if (e.target.closest("#retry")) return void load();
  if (e.target.closest("#more")) { showAll = !showAll; draw(); $("more").focus({ preventScroll: true }); return; }
  const a = e.target.closest("a[data-project], a[data-back]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  history.pushState(null, "", a.getAttribute("href")); readAddress(); showAll = false; scrollTo(0, 0); load({ focusTitle: true });
});
$("periods").addEventListener("change", (e) => go(state.project, e.target.value));
addEventListener("popstate", () => { readAddress(); showAll = false; load(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && last) load({ quiet: true }); });

// theme switch (same as the other pages)
const root = document.documentElement;
function paintToggle() {
  const dark = root.dataset.theme === "dark";
  $("theme").setAttribute("aria-pressed", String(dark));
  $("theme").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
$("theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("hub-theme", root.dataset.theme); } catch { /* storage blocked: still works for this visit */ }
  paintToggle();
});
paintToggle();
readAddress();
load();
