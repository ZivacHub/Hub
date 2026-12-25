// Outbox: messages typed in the Hub that wait their turn (D66). A message to a chat that is working stays here and goes out when Claude is done,
// one after another per chat, like in the Claude app. Kept in memory only: a Hub restart forgets waiting messages, nothing is sent late by surprise.
//   node tools/dashboard/lib/outbox.mjs --selftest     (fakes only)
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const MAX_WAITING = 10;
export const FULL = `At most ${MAX_WAITING} messages can wait in one chat. Remove one first.`;

/** deliver({ key, kind, text, attachments }) -> { ok:true } | { wait:true } (not now, try again) | { ok:false, error }. */
export function makeOutbox({ deliver, everyMs = 1500, log = () => {} }) {
  const boxes = new Map(); // key -> [{ qid, kind, text, attachments, state: waiting|sending|failed, error }]
  let timer = null;
  const running = new Set();
  const tick = () => { for (const k of [...boxes.keys()]) work(k); if (!boxes.size) { clearInterval(timer); timer = null; } };
  const arm = () => { if (!timer) { timer = setInterval(tick, everyMs); timer.unref?.(); } };
  async function work(key) {
    const q = boxes.get(key), it = q && q[0];
    if (!it || running.has(key) || it.state === "failed") return;   // a failed one stops the line: the order stays right until it is removed
    running.add(key);
    it.state = "sending";
    let r;
    try { r = await deliver({ key, kind: it.kind, text: it.text, attachments: it.attachments }); } catch { r = { ok: false, error: "The Hub could not send it." }; }
    running.delete(key);
    if (r && r.wait === true) it.state = "waiting";
    else if (r && r.ok === true) { const i = q.indexOf(it); if (i >= 0) q.splice(i, 1); it.done = r; }
    else { it.state = "failed"; it.error = String((r && r.error) || "It was not sent."); log("outbox", key, "failed"); }
    if (!q.length && boxes.get(key) === q) boxes.delete(key);
  }
  /** Adds the message. fast: wait for the first try (a Hub chat answers at once); else return right away. */
  async function add({ key, kind, text, attachments }, { fast = false } = {}) {
    const q = boxes.get(key) || [];
    if (q.length >= MAX_WAITING) return { ok: false, error: FULL };
    const it = { qid: randomBytes(6).toString("hex"), kind, text, attachments, state: "waiting", error: "" };
    q.push(it); boxes.set(key, q); arm();
    const first = work(key);
    if (fast) await first;
    if (it.state === "failed") { remove(key, it.qid); return { ok: false, error: it.error }; }   // refused at once: say it now, the text stays in the writing box
    return { ok: true, qid: it.qid, queued: it.state === "waiting" };
  }
  function remove(key, qid) {
    const q = boxes.get(key); const i = q ? q.findIndex((x) => x.qid === qid) : -1;
    if (i < 0) return { ok: false, error: "That message is gone already." };
    if (q[i].state === "sending") return { ok: false, error: "That message is being sent right now." };
    q.splice(i, 1); if (!q.length) boxes.delete(key);
    return { ok: true };
  }
  function retry(key, qid) {
    const it = (boxes.get(key) || []).find((x) => x.qid === qid);
    if (!it || it.state !== "failed") return { ok: false, error: "That message is gone already." };
    it.state = "waiting"; it.error = ""; arm(); work(key);
    return { ok: true };
  }
  const list = (key) => (boxes.get(key) || []).map(({ qid, text, state, error, attachments }) => ({ qid, text, state, error, files: (attachments || []).length }));
  return { add, remove, retry, list, tick, stop: () => { clearInterval(timer); timer = null; boxes.clear(); } };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]) && process.argv.includes("--selftest")) {
  let ok = 0, all = 0; const t = (n, c) => { all++; if (c) ok++; console.log((c ? "OK   " : "FAIL ") + n); };
  let busy = true, bad = false; const sent = [];
  const o = makeOutbox({ everyMs: 1e6, deliver: async (m) => { if (bad) return { ok: false, error: "no" }; if (busy) return { wait: true }; sent.push(m.text); return { ok: true }; } });
  const sl = () => new Promise((r) => setTimeout(r, 5));
  const a = await o.add({ key: "c", kind: "hub", text: "one" }, { fast: true }); const b = await o.add({ key: "c", kind: "hub", text: "two" });
  t("a working chat: both wait, nothing sent", a.queued === true && b.ok && sent.length === 0 && o.list("c").length === 2 && o.list("c").every((x) => x.state === "waiting"));
  o.tick(); await sl(); t("still working: still waiting", o.list("c").length === 2);
  busy = false; o.tick(); await sl(); t("one goes out per turn, in order", sent.join() === "one" && o.list("c").length === 1);
  o.tick(); await sl(); t("then the next; the line is empty", sent.join() === "one,two" && o.list("c").length === 0);
  const d = await o.add({ key: "c", kind: "hub", text: "three" }, { fast: true }); t("a resting chat: sent at once", d.ok && d.queued === false && sent.at(-1) === "three");
  bad = true; const e = await o.add({ key: "c", kind: "hub", text: "four" }, { fast: true }); t("refused at once: said at once, nothing left behind", e.ok === false && e.error === "no" && o.list("c").length === 0);
  bad = false; busy = true; const f = await o.add({ key: "c", kind: "app", text: "five" }); await sl(); bad = true; o.tick(); await sl(); await o.add({ key: "c", kind: "app", text: "six" }); bad = false; busy = false; o.tick(); await sl();
  t("a later failure stays visible and holds the line", o.list("c")[0].state === "failed" && o.list("c").length === 2 && !sent.includes("six"));
  bad = true; const rt = o.retry("c", f.qid); await sl(); t("try again really tries again", rt.ok && o.list("c")[0].state === "failed" && o.retry("c", "x").ok === false); bad = false;
  t("removing it lets the next one go", o.remove("c", f.qid).ok && (o.tick(), await sl(), sent.at(-1) === "six") && o.remove("c", "x").ok === false);
  busy = true; for (let i = 0; i < MAX_WAITING; i++) await o.add({ key: "z", kind: "hub", text: "n" + i }); t("at most 10 wait", (await o.add({ key: "z", kind: "hub", text: "more" })).error === FULL);
  o.stop(); console.log(`${ok}/${all}`); process.exit(ok === all ? 0 : 1);
}
