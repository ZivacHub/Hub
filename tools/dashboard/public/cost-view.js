// Pure part of the cost page (step 21.6): turns GET /api/cost answers into words and widths. No page access, so node can test it (cost-selftest.mjs).
export const PERIODS = [["", "All time"], ["30", "Last 30 days"], ["7", "Last 7 days"]];

/** "7" -> "2026-12-17" (the day that many days before now), "" -> "". */
export function sinceDate(days, now = Date.now()) {
  const n = Number(days);
  if (!PERIODS.some(([v]) => v && v === String(days))) return "";
  return new Date(now - n * 86400000).toISOString().slice(0, 10);
}

/** 117794013 -> "118 M", 2445410 -> "2.4 M", 48203 -> "48 k". */
export function size(n) {
  const v = Number(n) || 0;
  if (v >= 9.95e6) return `${Math.round(v / 1e6)} M`;
  if (v >= 999500) return `${(v / 1e6).toFixed(1)} M`;
  if (v >= 1000) return `${Math.round(v / 1000)} k`;
  return v > 0 ? "under 1 k" : "0";
}
export function percent(part, whole) {
  if (!whole || !part) return "0%";
  const p = (100 * part) / whole;
  return p < 1 ? "under 1%" : `${Math.round(p)}%`;
}
const width = (part, max) => (max > 0 && part > 0 ? Math.max(0.4, (100 * part) / max) : 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Board titles carry notes in brackets and may be cut in the middle: keep the name only. */
export function phaseName(p) {
  if (p.phase === null || p.phase === undefined) return "Not matched to a phase";
  const raw = String(p.title || ""), i = raw.indexOf(" (");
  const t = i > 0 ? raw.slice(0, i) : raw.length >= 90 ? raw.replace(/\s+\S*$/, "…") : raw;
  return t ? `Phase ${p.phase}: ${t}` : `Phase ${p.phase}`;
}
function hoursText(h) {
  if (!(h > 0)) return "";
  if (h < 1) { const m = Math.round(h * 60); return m < 1 ? "under a minute of work" : `${m} min of work`; }
  return `${h < 10 ? h.toFixed(1).replace(/\.0$/, "") : Math.round(h)} h of work`;
}
function dayText(iso, now) {
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return "";
  const o = { day: "numeric", month: "short" };
  if (d.getFullYear() !== new Date(now).getFullYear()) o.year = "numeric";
  return d.toLocaleDateString("en-GB", o);
}
const MODEL = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
/** "sonnet-5-5" -> "Sonnet 5.5" */
export function modelName(id) {
  const m = /^([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-|$)/.exec(String(id));
  return m && MODEL[m[1]] ? `${MODEL[m[1]]} ${m[2]}${m[3] ? "." + m[3] : ""}` : String(id);
}
const modelsText = (models) => Object.entries(models || {}).filter(([, p]) => p >= 1).map(([m, p], _, all) => (all.length === 1 ? modelName(m) : `${modelName(m)} ${p}%`)).join(", ");

const split = (main, helpers, max) => ({ main, helpers, total: main + helpers, mainWidth: width(main, max), helpersWidth: width(helpers, max) });

export function overviewView(data) {
  const list = (data && data.projects) || [];
  const used = list.filter((p) => p.totals.weighted > 0).sort((a, b) => b.totals.weighted - a.totals.weighted);
  const all = used.reduce((s, p) => s + p.totals.weighted, 0), main = used.reduce((s, p) => s + p.totals.main.weighted, 0);
  const max = used.length ? used[0].totals.weighted : 0;
  return {
    total: all, empty: list.length - used.length,
    sentence: used.length ? `${size(all)} in ${plural(used.length, "project")}. Main chats used ${percent(main, all)}, helpers ${percent(all - main, all)}.` : "",
    rows: used.map((p) => ({ name: p.name, size: size(p.totals.weighted), share: percent(p.totals.weighted, all), meta: plural(p.chatCount, "chat"), kinds: p.totals.all, ...split(p.totals.main.weighted, p.totals.helpers.weighted, max) })),
  };
}

export function projectView(data, now = Date.now()) {
  const t = data.totals, all = t.weighted;
  const chats = [...(data.chats || [])].map((c) => ({ c, w: c.main.weighted + c.helpers.weighted })).sort((a, b) => b.w - a.w);
  const cmax = chats.length ? chats[0].w : 0;
  const phases = (data.phases || []).map((p) => ({ p, w: p.helperTokens.weighted + p.mainShare.tokens.weighted }))
    .sort((a, b) => (a.p.phase === null) - (b.p.phase === null) || b.w - a.w);
  const pmax = phases.reduce((m, x) => Math.max(m, x.w), 0);
  return {
    name: data.name, total: all, chatCount: data.chatCount, shown: chats.length,
    sentence: all ? `${size(all)} in ${plural(data.chatCount, "chat")}. Main chats used ${percent(t.main.weighted, all)}, helpers ${percent(t.helpers.weighted, all)}.` : "",
    totals: [["Main chats", t.main], ["Helpers", t.helpers], ["Together", t.all]],
    chats: chats.map(({ c, w }) => ({
      name: c.title || "Chat without a name", size: size(w), share: percent(w, all), kinds: c.kinds || sum(c.main, c.helpers), mainKinds: c.main, helperKinds: c.helpers,
      meta: [dayText(c.start, now), hoursText(c.hours), c.helperCount ? plural(c.helperCount, "helper") : "", modelsText(c.models)].filter(Boolean).join(" · "),
      ...split(c.main.weighted, c.helpers.weighted, cmax),
    })),
    phases: phases.map(({ p, w }) => ({
      name: phaseName(p), unmatched: p.phase === null, size: size(w), share: percent(w, all),
      meta: [p.helperTasks ? plural(p.helperTasks, "helper task") : "", p.helperTokens.recordedOnly ? `${size(p.helperTokens.recordedOnly)} more helper tokens whose chat file is gone` : ""].filter(Boolean).join(" · "),
      ...split(p.mainShare.tokens.weighted, p.helperTokens.weighted, pmax),
    })),
  };
}
function sum(a, b) { const r = {}; for (const k of ["fresh", "cacheWrite", "cacheRead", "out", "replies", "weighted"]) r[k] = (a[k] || 0) + (b[k] || 0); return r; }
export const KINDS = [["fresh", "New text read"], ["cacheWrite", "Text stored for re-use"], ["cacheRead", "Stored text read again"], ["out", "Text written"], ["replies", "Replies"]];
export const exact = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
