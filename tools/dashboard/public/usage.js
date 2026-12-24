// Usage meter in the top bar (Phase 21, step 21.2, page side). Read-only: one GET /api/usage on load, then every 60 s while the tab is visible.
// Two parts: pure formatting functions (exported, tested in plain Node by usage-selftest.mjs) and the DOM part (only runs in a browser).
// All text goes in with textContent, never as HTML; element.style is only used for bar widths and the panel position (allowed by the CSP).

export const DEFAULT_LEVELS = { warnAt: 70, stopAt: 90 };
export const MAX_CHATS = 8;
const MIN = 60 * 1000;

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Other parts of the page (the chat view's hand-off button, step 21.3) get every fresh answer here, so there is only one request.
const listeners = new Set();
let latest = null;
export function onUsage(fn) { listeners.add(fn); if (latest) fn(latest); return () => listeners.delete(fn); }

// ---------------------------------------------------------------- pure parts ----------------------------------------------------------------
/** The warn / stop levels from the answer; the defaults only when the answer has none (or broken ones). */
export function levelsOf(snap) {
  const l = snap && snap.levels;
  const w = num(l && l.warnAt), s = num(l && l.stopAt);
  if (w === null || s === null || w >= s) return { ...DEFAULT_LEVELS };
  return { warnAt: w, stopAt: s };
}

/** Status of one limit: the answer's own status when it gives one, else worked out from the percent and the levels. */
export function statusOf(limit, levels = DEFAULT_LEVELS) {
  const st = limit && limit.status;
  if (st === "ok" || st === "warn" || st === "stop" || st === "unknown") return st;
  const p = num(limit && limit.percent);
  if (p === null) return "unknown";
  if (p >= levels.stopAt) return "stop";
  if (p >= levels.warnAt) return "warn";
  return "ok";
}

const RANK = { ok: 0, unknown: 1, warn: 2, stop: 3 };
export const worse = (a, b) => ((RANK[a] ?? 1) >= (RANK[b] ?? 1) ? a : b);

/** Words and mark for a status. mark: "" (none) | "warn" (triangle) | "stop" (octagon) | "unknown" ("?"). */
export function statusWords(status) {
  if (status === "stop") return { mark: "stop", short: "Stop: save and hand off", words: "Stop: save and hand off" };
  if (status === "warn") return { mark: "warn", short: "Near limit", words: "Near limit" };
  if (status === "unknown") return { mark: "unknown", short: "No number", words: "No number" };
  return { mark: "", short: "", words: "Fine" };
}

/** "74%" (whole numbers; one decimal below 10 only when it is not whole) or "?" without a number. */
export function pctText(p) {
  const v = num(p);
  if (v === null) return "?";
  const r = v < 10 && Math.round(v) !== v ? Math.round(v * 10) / 10 : Math.round(v);
  return `${r}%`;
}
/** Bar width 0-100 (a missing number = 0). */
export const barWidth = (p) => { const v = num(p); return v === null ? 0 : Math.max(0, Math.min(100, v)); };

export function sourceWords(source) {
  if (source === "claude") return "live from Claude";
  if (source === "app-history") return "from the Claude app";
  if (source === "estimate") return "Hub's own estimate";
  return "no source";
}

/** "2 h 10 min", "45 min", "3 days 4 h", "less than a minute". */
export function spanWords(ms) {
  const m = Math.max(0, Math.round(ms / MIN));
  if (m < 1) return "less than a minute";
  const d = Math.floor(m / (24 * 60)), h = Math.floor((m % (24 * 60)) / 60), mm = m % 60;
  if (d > 0) return `${d} ${d === 1 ? "day" : "days"}${h ? ` ${h} h` : ""}`;
  if (h > 0) return `${h} h${mm ? ` ${mm} min` : ""}`;
  return `${mm} min`;
}

/** The chat view's hand-off button (21.3) from the answer's `handoff` part: { near, blocked, label, question, extra, why }. No usable part = the plain button. */
export function handoffView(snap, now = Date.now()) {
  const g = snap && snap.handoff && typeof snap.handoff === "object" ? snap.handoff : {};
  const level = ["warn", "stop", "blocked"].includes(g.level) ? g.level : "ok";
  const reset = g.resetsAt ? resetWords(g.resetsAt, g.resetsAtGuess, now) : "";
  const old = "Your old chat stays in All chats.";
  if (level === "ok") return { level, near: false, blocked: false, label: "Hand off and pick up", question: "Hand off and pick up?", extra: `This tells the chat to write its hand-off, then starts a new chat that picks up. ${old}`, why: "" };
  return {
    level, near: true, blocked: level === "blocked", label: "Save and continue in a new chat", question: "Save and continue in a new chat?",
    extra: `Your ${g.text}${reset ? ` (${reset})` : ""}. This chat saves where it is, then a new chat starts in the same project and carries on. The new chat uses the same limit. ${old}`,
    why: level === "blocked" ? `${g.reason || "The limit is almost used up."}${reset && !/^has|^should/.test(reset) ? ` It ${reset}.` : ""}` : "",
  };
}

/** "resets in 2 h 10 min" ("about" when worked out from the history); null reset = "reset time not known". */
export function resetWords(resetsAt, guess, now = Date.now()) {
  const t = resetsAt ? Date.parse(resetsAt) : NaN;
  if (!Number.isFinite(t)) return "reset time not known";
  if (t <= now) return guess ? "should have reset already" : "has reset";
  return `resets in ${guess ? "about " : ""}${spanWords(t - now)}`;
}

/** "as of 3 min ago" / "as of just now"; "old" added when stale; "" when the age is unknown. */
export function ageWords(ageMinutes, stale) {
  const a = num(ageMinutes);
  if (a === null) return stale ? "old" : "";
  const when = a < 1 ? "just now" : `${spanWords(a * MIN)} ago`;
  return `as of ${when}${stale ? " (old)" : ""}`;
}

/** Clock time "11:30" in the viewer's time zone (24 h). */
export function clockWords(iso) {
  const t = iso ? new Date(iso) : null;
  if (!t || !Number.isFinite(t.getTime())) return "";
  return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}

const SHORT_SOURCE = { claude: "Claude says", "app-history": "app says", estimate: "Hub estimate" };
/** One muted line: "app says 52 percent as of 11:30 · Hub estimate 71.5 percent as of 11:36". */
export function altLine(alternatives) {
  if (!Array.isArray(alternatives)) return "";
  return alternatives.filter((a) => a && num(a.percent) !== null).map((a) => {
    const at = clockWords(a.asOf);
    return `${SHORT_SOURCE[a.source] || a.source || "other"} ${a.percent} percent${at ? ` as of ${at}` : ""}${a.stale ? " (old)" : ""}`;
  }).join(" · ");
}

/** Words for the helpers' part of a chat, or "" when there is none. */
export function helperWords(chat) {
  const hw = num(chat && chat.helperWeighted5h), w = num(chat && chat.weighted5h);
  if (!hw || hw <= 0) return "";
  if (!w || w <= 0) return "helpers did part of it";
  const p = Math.round((hw / w) * 100);
  return p >= 1 ? `helpers did ${Math.min(100, p)} percent of it` : "helpers did a small part of it";
}

/** Chats to show: the ones with use in the last 5 hours, the given project first, then the biggest share; at most MAX_CHATS. */
export function sortChats(chats, project) {
  if (!Array.isArray(chats)) return [];
  const used = chats.filter((c) => c && (num(c.share5h) > 0 || num(c.weighted5h) > 0));
  const mine = (c) => (project && c.project === project ? 0 : 1);
  return used.slice().sort((a, b) => mine(a) - mine(b) || (num(b.share5h) || 0) - (num(a.share5h) || 0) || (num(b.weighted5h) || 0) - (num(a.weighted5h) || 0)).slice(0, MAX_CHATS);
}

/** One chat row's words. */
export function chatRow(chat) {
  const share = Math.max(0, Math.min(1, num(chat.share5h) || 0));
  const p = Math.round(share * 100);
  return {
    title: (typeof chat.name === "string" && chat.name.trim()) || (chat.sessionId ? `chat ${chat.sessionId}` : "chat"),
    project: chat.project || "",
    width: share * 100,
    share: p >= 1 ? `${p}%` : "<1%",
    shareWords: p >= 1 ? `${p} percent of the 5-hour use` : "less than 1 percent of the 5-hour use",
    live: chat.live === true,
    helpers: helperWords(chat),
  };
}

/** One limit as everything the page needs to draw it. */
export function limitView(limit, levels, label, now = Date.now()) {
  const l = limit || {};
  const status = statusOf(l, levels);
  const sw = statusWords(status);
  return {
    label, status, ...sw,
    percent: num(l.percent),
    pct: pctText(l.percent),
    width: barWidth(l.percent),
    reset: resetWords(l.resetsAt, l.resetsAtGuess === true, now),
    source: sourceWords(l.source),
    age: ageWords(l.ageMinutes, l.stale === true),
    stale: l.stale === true,
    alt: altLine(l.alternatives),
  };
}

/** The whole view model from one snapshot. failed = the last fetch failed (keep numbers, say they are old). */
export function buildView(snap, { project = null, now = Date.now(), failed = false } = {}) {
  const s = snap && typeof snap === "object" ? snap : {};
  const levels = levelsOf(s);
  const limits = s.limits || {};
  const five = limitView(limits.fiveHour, levels, "5 h", now);
  const week = limitView(limits.weekly, levels, "Week", now);
  const overall = worse(five.status, week.status);
  // above the last level no hand-off starts any more (21.3), so the words must not ask for one
  const late = s.handoff && s.handoff.level === "blocked" ? "Stop: wait for the reset" : "";
  if (late) (s.handoff.limit === "weekly" ? week : five).words = late;
  return {
    levels, five, week, overall, overallWords: late ? { mark: "stop", short: late, words: late } : statusWords(overall),
    demo: s.demo === true,
    failed,
    hasData: !!snap,
    chats: sortChats(s.chats, project).map(chatRow),
    project,
    notes: Array.isArray(s.notes) ? s.notes.filter((n) => typeof n === "string" && n.trim()) : [],
  };
}

/** The button's spoken label, e.g. "Usage: 5 hours 74 percent, near limit. Week 41 percent." */
export function ariaLabel(v) {
  const part = (x, name) => `${name} ${x.percent === null ? "no number" : `${Math.round(x.percent)} percent`}${x.mark && x.mark !== "unknown" ? `, ${x.words.toLowerCase()}` : ""}`;
  return `Usage: ${part(v.five, "5 hours")}. ${part(v.week, "Week")}.${v.failed ? " Numbers are old: the Hub server did not answer." : ""} Show details.`;
}

// ---------------------------------------------------------------- DOM part (browser only) ----------------------------------------------------------------
const SVG = "http://www.w3.org/2000/svg";
function h(tag, cls, ...kids) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false && k !== "") el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
/** The status mark: triangle (warn), octagon (stop), "?" (unknown); nothing for ok. Hidden from screen readers (the words carry it). */
function mark(kind) {
  if (!kind) return null;
  if (kind === "unknown") { const q = h("span", "um-mark um-q", "?"); q.setAttribute("aria-hidden", "true"); return q; }
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 16 16"); svg.setAttribute("width", "14"); svg.setAttribute("height", "14"); svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", `um-mark um-${kind}`);
  const shape = document.createElementNS(SVG, kind === "stop" ? "polygon" : "path");
  if (kind === "stop") shape.setAttribute("points", "5,1 11,1 15,5 15,11 11,15 5,15 1,11 1,5");
  else shape.setAttribute("d", "M8 1.5 15 14.5H1Z");
  shape.setAttribute("fill", "currentColor");
  svg.append(shape);
  const line = document.createElementNS(SVG, "path");
  line.setAttribute("d", kind === "stop" ? "M4.5 8h7" : "M8 6v4M8 12.2v.3");
  line.setAttribute("class", "um-ml"); line.setAttribute("stroke-width", kind === "stop" ? "2" : "1.6"); line.setAttribute("stroke-linecap", "round"); line.setAttribute("fill", "none");
  svg.append(line);
  return svg;
}
function bar(width, status, cls = "um-bar") {
  const fill = h("i", `um-fill st-${status}`);
  fill.style.width = `${width}%`;
  return h("span", cls, fill);
}

function mount(slot) {
  const project = slot.dataset.project === "from-url" ? new URLSearchParams(location.search).get("name") : null;
  let snap = null, failed = false, timer = null, open = false, inFlight = false;

  const btn = h("button", "um-btn");
  btn.type = "button";
  btn.setAttribute("aria-haspopup", "true");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "um-panel");
  const panel = h("div", "um-panel");
  panel.id = "um-panel";
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-label", "Usage limits");
  panel.hidden = true;
  slot.replaceChildren(btn, panel);

  function drawButton(v) {
    const group = (x, cls) => h("span", `um-g ${cls} st-${x.status}`, h("span", "um-l", x.label), bar(x.width, x.status), h("b", "um-p", x.pct));
    const kids = [group(v.five, "um-five"), group(v.week, "um-week")];
    const ow = v.overallWords;
    if (ow.mark) kids.push(h("span", `um-st st-${v.overall}`, mark(ow.mark), h("span", "um-word", ow.short), v.overall === "stop" ? h("span", "um-word-s", "Stop") : null));
    if (v.failed) kids.push(h("span", "um-old", "old"));
    if (!v.hasData) kids.splice(0, kids.length, h("span", "um-l", "Usage …"));
    btn.replaceChildren(...kids);
    btn.className = `um-btn st-${v.overall}${v.failed ? " is-old" : ""}`;
    btn.setAttribute("aria-label", v.hasData ? ariaLabel(v) : "Usage: loading. Show details.");
  }

  function drawPanel(v) {
    const kids = [];
    const head = h("div", "um-head", h("h2", "um-title", "Usage limits"));
    if (v.demo) head.append(h("span", "tag um-tag", "sample"));
    kids.push(head);
    if (v.failed) kids.push(h("p", "um-warnline", "These numbers are old: the Hub server did not answer the last check."));
    if (!v.hasData) kids.push(h("p", "um-muted", v.failed ? "No numbers yet: the Hub server did not answer." : "Loading…"));
    else {
      for (const x of [{ ...v.five, name: "5-hour limit" }, { ...v.week, name: "Weekly limit" }]) {
        const top = h("div", "um-row-top", h("span", "um-name", x.name), h("b", "um-big", x.pct));
        const st = h("p", `um-state st-${x.status}`, mark(x.mark), x.words);
        const facts = h("p", "um-facts", `${x.reset} · ${x.source}${x.age ? `, ${x.age}` : ""}`);
        const sec = h("section", "um-limit", top, bar(x.width, x.status, "um-bar um-bar-wide"), st, facts);
        if (x.alt) sec.append(h("p", "um-muted", x.alt));
        kids.push(sec);
      }
      const chats = h("section", "um-chats", h("h3", "um-sub", "Chats in the last 5 hours"));
      if (!v.chats.length) chats.append(h("p", "um-muted", "No chat used anything in the last 5 hours."));
      else {
        const ul = h("ul", "um-list");
        for (const c of v.chats) {
          const name = h("span", "um-cname", c.title);
          name.title = c.title;
          const meta = h("span", "um-cmeta", c.project, c.live ? h("span", "um-live", "running") : null, c.helpers ? h("span", "um-help", c.helpers) : null);
          const right = h("b", "um-cpct", c.share);
          right.setAttribute("aria-label", c.shareWords);
          const b = h("span", "um-cbar", (() => { const i = h("i", "um-cfill"); i.style.width = `${c.width}%`; return i; })());
          ul.append(h("li", "um-chat", h("div", "um-ctop", name, right), b, meta));
        }
        chats.append(ul);
      }
      const more = h("a", "um-more", project ? "Where this project's tokens go" : "Where your tokens go");
      more.href = "/cost.html" + (project ? "?project=" + encodeURIComponent(project) : "");
      chats.append(more);
      kids.push(chats);
      if (v.notes.length) kids.push(h("section", "um-notes", v.notes.map((n) => h("p", "um-muted", n))));
    }
    panel.replaceChildren(...kids);
  }

  function draw() {
    const v = buildView(snap, { project, failed });
    drawButton(v);
    if (open) { drawPanel(v); place(); }
  }

  function place() {
    const r = btn.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const width = Math.min(380, vw - 32);
    let right = Math.max(16, vw - r.right);
    right = Math.min(right, vw - width - 16);
    panel.style.width = `${width}px`;
    panel.style.right = `${right}px`;
    panel.style.top = `${Math.round(r.bottom + 8)}px`;
    panel.style.maxHeight = `${Math.max(160, window.innerHeight - r.bottom - 24)}px`;
  }

  function setOpen(want, { focusBack = false } = {}) {
    if (want === open) return;
    open = want;
    btn.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (open) { drawPanel(buildView(snap, { project, failed })); place(); }
    else if (focusBack) btn.focus();
  }

  btn.addEventListener("click", () => setOpen(!open));
  document.addEventListener("keydown", (e) => { if (open && e.key === "Escape") { e.preventDefault(); setOpen(false, { focusBack: true }); } });
  document.addEventListener("pointerdown", (e) => { if (open && !slot.contains(e.target)) setOpen(false); });
  slot.addEventListener("focusout", (e) => { if (open && e.relatedTarget && !slot.contains(e.relatedTarget)) setOpen(false); });
  window.addEventListener("resize", () => { if (open) place(); });

  async function load() {
    if (inFlight) return;
    inFlight = true;
    try {
      const r = await fetch("/api/usage", { headers: { accept: "application/json" }, cache: "no-store" });
      if (!r.ok) throw new Error(`status ${r.status}`);
      const j = await r.json();
      if (!j || typeof j !== "object") throw new Error("bad answer");
      snap = j; failed = false; latest = j;
      for (const fn of listeners) { try { fn(j); } catch { /* the meter never breaks on a listener */ } }
    } catch { failed = true; }
    finally { inFlight = false; }
    try { draw(); } catch { /* never throw from the meter */ }
  }
  const start = () => { if (!timer) timer = setInterval(load, 60 * 1000); };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else { load(); start(); }
  });
  draw();
  load();
  if (!document.hidden) start();
}

if (typeof document !== "undefined") {
  const go = () => { const slot = document.getElementById("usage-meter"); if (slot) { try { mount(slot); } catch { /* the page works without the meter */ } } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
}
