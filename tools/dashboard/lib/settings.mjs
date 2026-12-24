// Hub settings (steps 21.4 and 21.5): what the BUSNUS workflow should do "on the go", changeable per project.
// The Hub and the workflow share ONE file per project (D63): <project folder>/.claude/busnus-settings.json, flat:
//   { "report": "short", "backgroundPictures": "onRequest", "workStyle": "..." }   (a missing key = use the default; unknown keys are kept)
// The workflow reads the same file through ~/.claude/hooks/project-settings.mjs. That is the ONLY file this module writes.
// Defaults for every project: "projectDefaults" in ~/.claude/busnus-config.json. Read here, saved only through that script (saveDefault).
//   node tools/dashboard/lib/settings.mjs --selftest
import * as realFs from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

export const PROJECT_FILE = ["." + "claude", "busnus-settings.json"]; // .claude/busnus-settings.json
export const DEFAULTS_KEY = "projectDefaults";
// what the workflow wrote before 2026-12-24
const OLD_VALUES = { backgroundPictures: new Map([[true, "always"], ["true", "always"], [false, "onRequest"], ["false", "onRequest"]]) };

// The registry. Data on purpose: add an entry here and the API and the page show it. Ids, values and defaults are the workflow's own (project-settings.mjs).
export const DEFINITIONS = [
  {
    id: "report",
    label: "After each phase, make",
    help: "What the workflow writes up when a phase is finished. A shorter report costs fewer tokens.",
    choices: [
      { value: "full", label: "Full report", help: "A full report with pictures." },
      { value: "normal", label: "Summary with screenshots", help: "A summary with the screenshots that were already taken, no new pictures." },
      { value: "short", label: "Short summary", help: "A few plain sentences, no pictures." },
      { value: "onRequest", label: "Only when I ask", help: "Nothing until you ask for it." },
    ],
    default: "short",
  },
  {
    id: "backgroundPictures",
    label: "Pictures and demos made in the background",
    help: "Pictures, or small demos to try, that the workflow can prepare while you do other things. Each one uses tokens.",
    choices: [
      { value: "always", label: "Always", help: "Made automatically whenever the workflow wants them." },
      { value: "onRequest", label: "Ask me first", help: "Offered in one line, made only after your yes." },
      { value: "off", label: "Off", help: "Not made and not offered, unless you ask." },
    ],
    default: "onRequest",
  },
];

const SAY = {
  badId: "That setting does not exist.",
  badValue: "That choice is not one of the options for this setting.",
  badScope: "Settings can be changed for the defaults or for one project.",
  noProject: "That is not one of your BUSNUS projects.",
  nullDefault: "A default cannot be removed; pick one of the choices.",
  badProjectFile: "This project's settings file could not be read, so it was left as it is. Fix or delete .claude/busnus-settings.json in the project, then try again.",
  badDefaultsFile: "The defaults for every project could not be read, so they were left as they are. The file is busnus-config.json in your .claude folder.",
  writeFail: "The setting could not be saved. Nothing was changed.",
};

const isObj = (o) => o !== null && typeof o === "object" && !Array.isArray(o);

// The defaults for every project live outside the projects, so only the workflow's own script writes them.
// The store has already checked id and value; no shell is involved. Throws when the script fails.
export function workflowSaver({ claudeDir, script = join(claudeDir, "hooks", "project-settings.mjs") }) {
  return (id, value) => {
    execFileSync(process.execPath, [script, "--set-default", id, value], { cwd: dirname(script), env: { ...process.env, BUSNUS_CLAUDE_DIR: claudeDir, ELECTRON_RUN_AS_NODE: "1" }, windowsHide: true, timeout: 10000, stdio: "ignore" });
  };
}

export function makeSettings({ configFile, saveDefault, projectFolder, projectNames, fsHooks = {}, definitions = DEFINITIONS } = {}) {
  const fs = { ...realFs, ...fsHooks };
  const defs = () => definitions;
  const def = (id) => (typeof id === "string" ? definitions.find((d) => d.id === id) : undefined);
  const modern = (id, v) => (Object.hasOwn(OLD_VALUES, id) && OLD_VALUES[id].has(v) ? OLD_VALUES[id].get(v) : v);
  const own = (o, id) => (isObj(o) && Object.hasOwn(o, id) ? modern(id, o[id]) : undefined);
  const okValue = (d, v) => typeof v === "string" && d.choices.some((c) => c.value === v);
  const projFile = (folder) => join(folder, PROJECT_FILE[0], PROJECT_FILE[1]);

  // Read a settings file. { state: "missing" | "ok" | "bad", data }
  function readFile(path) {
    let text;
    try { text = fs.readFileSync(path, "utf8"); } catch (e) { return e && e.code === "ENOENT" ? { state: "missing" } : { state: "bad" }; }
    let j;
    try { j = JSON.parse(String(text).replace(/^\uFEFF/, "")); } catch { return { state: "bad" }; }
    if (!isObj(j)) return { state: "bad" };
    return { state: "ok", data: j };
  }

  function atomicWrite(path, obj) {
    fs.mkdirSync(dirname(path), { recursive: true });
    const tmp = `${path}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + "\n", "utf8");
      fs.renameSync(tmp, path);
    } catch (e) {
      try { fs.rmSync(tmp, { force: true }); } catch { /* nothing to clean */ }
      throw e;
    }
  }

  function builtIn() { return Object.fromEntries(definitions.map((d) => [d.id, d.default])); }

  function currentDefaults() {
    const r = readFile(configFile);
    const out = builtIn();
    if (r.state === "ok") for (const d of definitions) { const v = own(r.data[DEFAULTS_KEY], d.id); if (okValue(d, v)) out[d.id] = v; }
    return { values: out, state: r.state };
  }

  function knownProject(name) {
    if (typeof name !== "string" || !name || name.length > 120) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9 ._()-]*$/.test(name) || name.includes("..") || /[. ]$/.test(name)) return null;
    let folder = null;
    try { folder = typeof projectFolder === "function" ? projectFolder(name) : null; } catch { folder = null; }
    return typeof folder === "string" && folder && isAbsolute(folder) ? folder : null;
  }

  function getAll() {
    const dflt = currentDefaults();
    const names = [];
    try { for (const n of (typeof projectNames === "function" ? projectNames() : []) || []) if (typeof n === "string") names.push(n); } catch { /* none */ }
    const projects = [];
    for (const name of names.sort((a, b) => a.localeCompare(b))) {
      const folder = knownProject(name);
      if (!folder) continue;
      const r = readFile(projFile(folder));
      const values = {};
      for (const d of definitions) {
        const v = r.state === "ok" ? own(r.data, d.id) : undefined;
        values[d.id] = okValue(d, v) ? { value: v, source: "project" } : { value: dflt.values[d.id], source: "default" };
      }
      const p = { name, values };
      if (r.state === "bad") p.problem = SAY.badProjectFile;
      projects.push(p);
    }
    const out = { definitions, defaults: dflt.values, projects };
    if (dflt.state === "bad") out.problem = SAY.badDefaultsFile;
    return out;
  }

  function setDefault(id, value) {
    const d = def(id);
    if (!d) return { ok: false, error: SAY.badId };
    if (value === null || value === undefined) return { ok: false, error: SAY.nullDefault };
    if (!okValue(d, value)) return { ok: false, error: SAY.badValue };
    if (readFile(configFile).state === "bad") return { ok: false, error: SAY.badDefaultsFile };
    try { saveDefault(id, value); } catch { return { ok: false, error: SAY.writeFail }; }
    // trust only what is really in the file afterwards
    return currentDefaults().values[id] === value ? { ok: true } : { ok: false, error: SAY.writeFail };
  }

  function setProject(project, id, value) {
    const folder = knownProject(project);
    if (!folder) return { ok: false, error: SAY.noProject };
    const d = def(id);
    if (!d) return { ok: false, error: SAY.badId };
    if (value !== null && value !== undefined && !okValue(d, value)) return { ok: false, error: SAY.badValue };
    const path = projFile(folder);
    const cur = readFile(path);
    if (cur.state === "bad") return { ok: false, error: SAY.badProjectFile };
    const remove = value === null || value === undefined;
    if (cur.state === "missing" && remove) return { ok: true };
    const data = cur.state === "ok" ? cur.data : {};
    if (remove) delete data[id]; else data[id] = value;
    try { atomicWrite(path, data); } catch { return { ok: false, error: SAY.writeFail }; }
    return { ok: true };
  }

  return { definitions: defs, getAll, setDefault, setProject };
}

// ---------------------------------------------------------------- self-test
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]) && process.argv.includes("--selftest")) {
  const assert = (await import("node:assert/strict")).default;
  let n = 0;
  const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };
  const root = realFs.mkdtempSync(join(tmpdir(), "hub-settings-"));
  const BUS = join(root, "BUSNUS");
  const configFile = join(root, "claude", "busnus-config.json");
  for (const p of ["Alpha", "Beta", "Gamma"]) realFs.mkdirSync(join(BUS, p), { recursive: true });
  realFs.mkdirSync(join(BUS, "Alpha", ".claude"), { recursive: true });
  realFs.mkdirSync(dirname(configFile), { recursive: true });
  realFs.writeFileSync(join(root, "outside.txt"), "keep");
  const names = ["Alpha", "Beta", "Gamma"];
  const written = [], savedDefaults = [];
  const hooks = {
    writeFileSync: (p, ...a) => { written.push(p); return realFs.writeFileSync(p, ...a); },
    renameSync: (a, b) => { written.push(b); return realFs.renameSync(a, b); },
  };
  // stands in for project-settings.mjs --set-default
  const fakeSave = (id, value) => {
    savedDefaults.push(id);
    const j = realFs.existsSync(configFile) ? JSON.parse(realFs.readFileSync(configFile, "utf8")) : {};
    j.projectDefaults = { ...(j.projectDefaults || {}), [id]: value };
    realFs.writeFileSync(configFile, JSON.stringify(j));
  };
  const mk = (extra = {}) => makeSettings({ configFile, saveDefault: fakeSave, projectFolder: (nm) => (names.includes(nm) ? join(BUS, nm) : null), projectNames: () => names, fsHooks: hooks, ...extra });
  const s = mk();
  const pf = (nm) => join(BUS, nm, ".claude", "busnus-settings.json");
  const read = (nm) => JSON.parse(realFs.readFileSync(pf(nm), "utf8"));
  const val = (nm, id) => s.getAll().projects.find((p) => p.name === nm).values[id];

  t("defaults come from the definitions (short summary, pictures ask first)", () => {
    const a = s.getAll();
    assert.equal(a.defaults.report, "short");
    assert.equal(a.defaults.backgroundPictures, "onRequest");
    assert.equal(a.projects.length, 3);
    assert.deepEqual(val("Beta", "report"), { value: "short", source: "default" });
    assert.ok(a.definitions.every((d) => d.id && d.label && d.help && d.choices.length >= 3 && d.choices.some((c) => c.value === d.default)));
    assert.deepEqual(a.definitions.find((d) => d.id === "report").choices.map((c) => c.value), ["full", "normal", "short", "onRequest"]);
  });
  t("changing a default goes through the workflow's script and is followed by projects; other keys stay", () => {
    realFs.writeFileSync(configFile, JSON.stringify({ owner: "Sam", workStyle: "as-we-go" }));
    assert.deepEqual(s.setDefault("report", "full"), { ok: true });
    assert.deepEqual(savedDefaults, ["report"]);
    assert.deepEqual(val("Beta", "report"), { value: "full", source: "default" });
    assert.equal(JSON.parse(realFs.readFileSync(configFile, "utf8")).owner, "Sam");
  });
  t("a default that did not really arrive, or a script that fails, is reported and not shown as saved", () => {
    for (const saveDefault of [() => {}, () => { throw new Error("boom"); }, undefined]) {
      const r = mk({ saveDefault }).setDefault("report", "normal");
      assert.equal(r.ok, false); assert.match(r.error, /Nothing was changed/);
    }
    assert.equal(s.getAll().defaults.report, "full");
  });
  t("a project choice is saved flat in .claude/busnus-settings.json and wins over the default", () => {
    assert.deepEqual(s.setProject("Beta", "backgroundPictures", "off"), { ok: true });
    assert.deepEqual(val("Beta", "backgroundPictures"), { value: "off", source: "project" });
    assert.deepEqual(val("Alpha", "backgroundPictures"), { value: "onRequest", source: "default" });
    assert.deepEqual(read("Beta"), { backgroundPictures: "off" });
  });
  t("removing a choice goes back to the default", () => {
    assert.deepEqual(s.setProject("Beta", "backgroundPictures", null), { ok: true });
    assert.deepEqual(val("Beta", "backgroundPictures"), { value: "onRequest", source: "default" });
    assert.deepEqual(read("Beta"), {});
  });
  t("removing a choice where there is no file writes nothing", () => {
    const before = written.length;
    assert.deepEqual(s.setProject("Gamma", "report", null), { ok: true });
    assert.equal(written.length, before);
    assert.ok(!realFs.existsSync(pf("Gamma")));
  });
  t("the workflow's older true and false are understood", () => {
    for (const [old, now] of [[true, "always"], [false, "onRequest"], ["true", "always"], ["false", "onRequest"]]) {
      realFs.writeFileSync(pf("Alpha"), JSON.stringify({ backgroundPictures: old }));
      assert.deepEqual(val("Alpha", "backgroundPictures"), { value: now, source: "project" });
    }
    realFs.rmSync(pf("Alpha"));
  });
  t("bad id, bad value, null default are refused in plain words", () => {
    for (const r of [s.setDefault("nope", "full"), s.setProject("Alpha", "nope", "full"), s.setDefault("report", "huge"), s.setProject("Alpha", "report", "huge"), s.setProject("Alpha", "report", 5), s.setDefault("report", null), s.setDefault("__proto__", "x"), s.setDefault(undefined, "x"), s.setProject("Alpha", "workStyle", "you-decide")]) {
      assert.equal(r.ok, false); assert.match(r.error, /^[A-Z].*\.$/);
    }
    assert.ok(!realFs.existsSync(pf("Alpha")));
  });
  t("an unknown project is refused", () => {
    for (const nm of ["Nope", "", undefined]) assert.equal(s.setProject(nm, "report", "full").ok, false);
  });
  t("path tricks in the project name are refused and nothing leaves the project", () => {
    // a lenient lookup that would happily resolve the name still must not be reached
    const lenient = mk({ projectFolder: (nm) => join(BUS, nm) });
    for (const bad of ["..", "../hub", "..\\hub", "Alpha/..", "Alpha/../Beta", "C:\\Windows", "/etc", "Alpha\0", ".claude", "Alpha.", "a/b"]) {
      assert.equal(lenient.setProject(bad, "report", "full").ok, false, bad);
    }
    assert.equal(realFs.readFileSync(join(root, "outside.txt"), "utf8"), "keep");
    assert.ok(!realFs.existsSync(join(root, ".claude")));
  });
  t("a project file that cannot be read is kept and reported, never overwritten", () => {
    realFs.mkdirSync(join(BUS, "Gamma", ".claude"), { recursive: true });
    for (const text of ["{ not json", "", "[1]", "5"]) {
      realFs.writeFileSync(pf("Gamma"), text);
      const r = s.setProject("Gamma", "report", "full");
      assert.equal(r.ok, false); assert.match(r.error, /left as it is/);
      assert.equal(realFs.readFileSync(pf("Gamma"), "utf8"), text);
      assert.match(s.getAll().projects.find((p) => p.name === "Gamma").problem, /could not be read/);
    }
    realFs.rmSync(pf("Gamma"));
  });
  t("an unreadable defaults file is kept and reported", () => {
    const keep = realFs.readFileSync(configFile, "utf8"), calls = savedDefaults.length;
    realFs.writeFileSync(configFile, "garbage");
    assert.equal(s.setDefault("report", "short").ok, false);
    assert.equal(savedDefaults.length, calls);
    assert.equal(realFs.readFileSync(configFile, "utf8"), "garbage");
    assert.ok(s.getAll().problem);
    assert.equal(s.getAll().defaults.report, "short");
    realFs.writeFileSync(configFile, keep);
  });
  t("the work style, the help line and other keys in the file are kept when writing", () => {
    realFs.writeFileSync(pf("Alpha"), "\uFEFF" + JSON.stringify({ _help: "mine", report: "onRequest", workStyle: "you-decide" }));
    assert.deepEqual(s.setProject("Alpha", "backgroundPictures", "always"), { ok: true });
    assert.deepEqual(read("Alpha"), { _help: "mine", report: "onRequest", workStyle: "you-decide", backgroundPictures: "always" });
    assert.equal(s.setProject("Alpha", "report", null).ok, true);
    assert.deepEqual(read("Alpha"), { _help: "mine", workStyle: "you-decide", backgroundPictures: "always" });
  });
  t("an invalid stored value is read as the default (file untouched)", () => {
    realFs.writeFileSync(pf("Alpha"), JSON.stringify({ report: "weird", backgroundPictures: 7 }));
    assert.deepEqual(val("Alpha", "report"), { value: "full", source: "default" });
    assert.deepEqual(val("Alpha", "backgroundPictures"), { value: "onRequest", source: "default" });
    assert.equal(read("Alpha").report, "weird");
  });
  t("writes are atomic: no temp file is left behind", () => {
    for (const d of [join(BUS, "Alpha", ".claude"), join(BUS, "Beta", ".claude")]) assert.deepEqual(realFs.readdirSync(d).filter((f) => f.includes(".tmp-")), []);
    // a failing rename leaves the target untouched and removes the temp file
    const before = realFs.readFileSync(pf("Alpha"), "utf8");
    const bad = mk({ fsHooks: { renameSync: () => { throw new Error("boom"); } } });
    assert.equal(bad.setProject("Alpha", "backgroundPictures", "off").ok, false);
    assert.equal(realFs.readFileSync(pf("Alpha"), "utf8"), before);
    assert.deepEqual(realFs.readdirSync(join(BUS, "Alpha", ".claude")).filter((f) => f.includes(".tmp-")), []);
  });
  t("only the project settings file is ever written by this module", () => {
    const ok = new Set(["Alpha", "Beta", "Gamma"].map((p) => pf(p).toLowerCase()));
    assert.ok(written.length > 0);
    for (const w of written) assert.ok(ok.has(w.toLowerCase()) || /busnus-settings\.json\.tmp-/.test(w), w);
    assert.equal(realFs.readFileSync(join(root, "outside.txt"), "utf8"), "keep");
    assert.deepEqual(realFs.readdirSync(join(BUS, "Beta")).sort(), [".claude"]);
  });
  t("a new definition shows up and works without other changes", () => {
    const extra = [...DEFINITIONS, { id: "testSetting", label: "T", help: "t", choices: [{ value: "a", label: "A", help: "a" }, { value: "b", label: "B", help: "b" }], default: "a" }];
    const x = mk({ definitions: extra });
    assert.equal(x.getAll().defaults.testSetting, "a");
    assert.equal(x.setProject("Beta", "testSetting", "b").ok, true);
    assert.deepEqual(x.getAll().projects.find((p) => p.name === "Beta").values.testSetting, { value: "b", source: "project" });
    assert.equal(x.setProject("Beta", "testSetting", "c").ok, false);
    assert.equal(s.setProject("Beta", "testSetting", "b").ok, false); // the plain registry does not know it
  });
  realFs.rmSync(root, { recursive: true, force: true });
  console.log(`settings selftest: ${n} passed`);
}
