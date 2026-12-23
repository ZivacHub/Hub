// Self-test of the usage meter's pure formatting (step 21.2). Plain Node, no browser:  node tools/dashboard/public/usage-selftest.mjs
import {
  levelsOf, statusOf, statusWords, pctText, barWidth, sourceWords, resetWords, ageWords, altLine, helperWords,
  sortChats, chatRow, buildView, ariaLabel, worse, spanWords, MAX_CHATS, handoffView, onUsage,
} from "./usage.js";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "OK  " : "FAIL"} ${name}`); if (cond) pass++; else { fail++; process.exitCode = 1; } };
const NOW = Date.parse("2026-11-30T10:00:00.000Z");
const MIN = 60000, HOUR = 60 * MIN;

// levels
check("levels: taken from the answer (60 / 80)", JSON.stringify(levelsOf({ levels: { warnAt: 60, stopAt: 80 } })) === JSON.stringify({ warnAt: 60, stopAt: 80 }));
check("levels: missing, broken or reversed -> 70 / 90", [undefined, null, {}, { levels: null }, { levels: { warnAt: "60", stopAt: 80 } }, { levels: { warnAt: 90, stopAt: 70 } }].every((s) => { const l = levelsOf(s); return l.warnAt === 70 && l.stopAt === 90; }));

// status
const L = { warnAt: 60, stopAt: 80 };
check("status: the answer's own status wins", statusOf({ percent: 10, status: "stop" }, L) === "stop");
check("status: from the answer's levels when no status (59 ok, 60 warn, 80 stop)", statusOf({ percent: 59 }, L) === "ok" && statusOf({ percent: 60 }, L) === "warn" && statusOf({ percent: 80 }, L) === "stop");
check("status: 75 is warn with 70/90 but stop with 60/74", statusOf({ percent: 75 }, levelsOf({})) === "warn" && statusOf({ percent: 75 }, levelsOf({ levels: { warnAt: 60, stopAt: 74 } })) === "stop");
check("status: percent null / missing limit -> unknown", statusOf({ percent: null }, L) === "unknown" && statusOf(undefined, L) === "unknown");
check("status: a strange status text is ignored and worked out", statusOf({ percent: 95, status: "weird" }, L) === "stop");
check("worse: ok < unknown < warn < stop", worse("ok", "warn") === "warn" && worse("stop", "warn") === "stop" && worse("ok", "unknown") === "unknown" && worse("unknown", "warn") === "warn");

// words and marks
const sw = (s) => statusWords(s);
check("words: ok = no mark", sw("ok").mark === "" && sw("ok").short === "");
check("words: warn = triangle + Near limit", sw("warn").mark === "warn" && sw("warn").words === "Near limit");
check("words: stop = octagon + Stop: save and hand off", sw("stop").mark === "stop" && sw("stop").words === "Stop: save and hand off");
check("words: unknown = ? + No number", sw("unknown").mark === "unknown" && sw("unknown").words === "No number");

// numbers
check("percent text: 74 -> 74%, 71.5 -> 72%, 2.5 -> 2.5%, null -> ?", pctText(74) === "74%" && pctText(71.5) === "72%" && pctText(2.5) === "2.5%" && pctText(null) === "?" && pctText(undefined) === "?" && pctText("50") === "?");
check("bar width clamps 0..100, null = 0", barWidth(120) === 100 && barWidth(-3) === 0 && barWidth(null) === 0 && barWidth(41) === 41);

// source / age / reset
check("source words", sourceWords("claude") === "live from Claude" && sourceWords("app-history") === "from the Claude app" && sourceWords("estimate") === "Hub's own estimate" && sourceWords("none") === "no source" && sourceWords(undefined) === "no source");
check("age words: 3 min, just now, stale, unknown", ageWords(3, false) === "as of 3 min ago" && ageWords(0, false) === "as of just now" && ageWords(130, true) === "as of 2 h 10 min ago (old)" && ageWords(null, false) === "" && ageWords(undefined, true) === "old");
check("span words: 45 min, 2 h, 3 days 4 h, under a minute", spanWords(45 * MIN) === "45 min" && spanWords(2 * HOUR) === "2 h" && spanWords(76 * HOUR) === "3 days 4 h" && spanWords(10000) === "less than a minute");
const in2h10 = new Date(NOW + 2 * HOUR + 10 * MIN).toISOString();
check("reset words: exact and guessed", resetWords(in2h10, false, NOW) === "resets in 2 h 10 min" && resetWords(in2h10, true, NOW) === "resets in about 2 h 10 min");
check("reset words: null, garbage, past", resetWords(null, false, NOW) === "reset time not known" && resetWords("nope", true, NOW) === "reset time not known" && resetWords(new Date(NOW - MIN).toISOString(), false, NOW) === "has reset");

// alternatives
const alt = altLine([{ source: "app-history", percent: 52, asOf: new Date(2026, 10, 30, 11, 30).toISOString() }, { source: "estimate", percent: null }, { source: "estimate", percent: 71.5, asOf: null, stale: true }]);
check("alternatives: one line, no-number ones skipped, local clock time", alt === "app says 52 percent as of 11:30 · Hub estimate 71.5 percent (old)");
check("alternatives: missing or empty -> empty", altLine(undefined) === "" && altLine([]) === "");

// chats
const chats = [
  { sessionId: "aaaa1111", project: "Hub", name: "Usage meter", weighted5h: 500, helperWeighted5h: 200, share5h: 0.2, live: true },
  { sessionId: "bbbb2222", project: "Socials", name: "Captions", weighted5h: 1500, helperWeighted5h: 0, share5h: 0.6 },
  { sessionId: "cccc3333", project: "Hub", weighted5h: 250, share5h: 0.1 },
  { sessionId: "dddd4444", project: "Hub", weighted5h: 0, share5h: 0 },
  null,
];
check("chat sort: biggest share first, no-use chats dropped", sortChats(chats, null).map((c) => c.sessionId).join() === "bbbb2222,aaaa1111,cccc3333");
check("chat sort: the page's project first, then by share", sortChats(chats, "Hub").map((c) => c.sessionId).join() === "aaaa1111,cccc3333,bbbb2222");
check("chat sort: at most 8, missing list -> empty", sortChats(Array.from({ length: 20 }, (_, i) => ({ sessionId: `x${i}`, share5h: i / 100 + 0.01 })), null).length === MAX_CHATS && sortChats(undefined).length === 0);
const r1 = chatRow(chats[0]), r3 = chatRow(chats[2]);
check("chat row: name, share, running, helpers' part", r1.title === "Usage meter" && r1.share === "20%" && r1.live && r1.helpers === "helpers did 40 percent of it");
check("chat row: no name -> short id, no helpers -> empty", r3.title === "chat cccc3333" && r3.helpers === "" && !r3.live);
check("chat row: tiny share -> <1%", chatRow({ sessionId: "e", share5h: 0.001, weighted5h: 1 }).share === "<1%");
check("helpers words: none / without total", helperWords({ helperWeighted5h: 0, weighted5h: 9 }) === "" && helperWords({ helperWeighted5h: 5 }) === "helpers did part of it");

// whole view
const snap = {
  demo: true, levels: { warnAt: 70, stopAt: 90 },
  limits: {
    fiveHour: { percent: 93, status: "stop", source: "claude", ageMinutes: 0, stale: false, resetsAt: in2h10, resetsAtGuess: false, alternatives: [] },
    weekly: { percent: 41, status: "ok", source: "app-history", ageMinutes: 20, stale: true, resetsAt: null },
  },
  chats, notes: ["A note.", "", 5],
};
const v = buildView(snap, { project: "Hub", now: NOW });
check("view: stop wins overall, words and mark", v.overall === "stop" && v.overallWords.mark === "stop" && v.five.pct === "93%" && v.five.reset === "resets in 2 h 10 min" && v.five.source === "live from Claude");
check("view: weekly old and no reset time", v.week.age === "as of 20 min ago (old)" && v.week.reset === "reset time not known");
check("view: sample flag, project chats first, notes cleaned", v.demo && v.chats[0].title === "Usage meter" && v.notes.length === 1);
const empty = buildView(null, { failed: true });
check("view: no answer at all -> unknown, no chats, marked failed", empty.overall === "unknown" && empty.five.pct === "?" && empty.chats.length === 0 && empty.failed && !empty.hasData);
const partial = buildView({ limits: { fiveHour: { percent: null } } });
check("view: missing weekly and percent null -> both unknown, No number", partial.five.status === "unknown" && partial.week.status === "unknown" && partial.five.words === "No number");
check("aria label says the numbers and the state in words", ariaLabel(v) === "Usage: 5 hours 93 percent, stop: save and hand off. Week 41 percent. Show details." && /old/.test(ariaLabel({ ...v, failed: true })));

// the hand-off button (21.3)
const hv = (level, o = {}) => handoffView({ handoff: { level, text: "5-hour limit is at 74 percent", resetsAt: in2h10, resetsAtGuess: false, reason: null, ...o } }, NOW);
check("hand-off: fine, unknown or no answer -> the plain button", [handoffView(null), handoffView({}), hv("ok"), hv("unknown")].every((x) => x.label === "Hand off and pick up" && !x.near && !x.blocked && x.why === ""));
check("hand-off: near a limit -> save and continue, says how full, when it resets, same limit", ["warn", "stop"].every((l) => { const x = hv(l); return x.near && !x.blocked && x.label === "Save and continue in a new chat" && /^Your 5-hour limit is at 74 percent \(resets in 2 h 10 min\)\./.test(x.extra) && /same limit/.test(x.extra) && x.why === ""; }));
check("hand-off: too late -> blocked, with the reason and the reset time", (() => { const x = hv("blocked", { reason: "Too full." }); return x.blocked && x.why === "Too full. It resets in 2 h 10 min."; })());
check("view: too late for a hand-off -> the meter says wait, not hand off", (() => { const x = buildView({ ...snap, handoff: { level: "blocked", limit: "fiveHour" } }, { now: NOW }); return x.overallWords.short === "Stop: wait for the reset" && x.five.words === "Stop: wait for the reset" && x.week.words === "Fine" && !/hand off/.test(ariaLabel(x)); })());
check("onUsage: nothing is sent before the first answer", (() => { let n = 0; const off = onUsage(() => n++); off(); return n === 0; })());

console.log(`\n${pass} passed, ${fail} failed`);
