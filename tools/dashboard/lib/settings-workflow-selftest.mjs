// Hub and workflow together (step 21.5): what the Hub saves is what the workflow's own script reads, and the other way round.
// Uses the REAL ~/.claude/hooks/project-settings.mjs (read only) on throwaway folders; never touches a real project or the real defaults.
//   node tools/dashboard/lib/settings-workflow-selftest.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { DEFINITIONS, makeSettings, workflowSaver } from "./settings.mjs";

const script = join(process.env.BUSNUS_CLAUDE_DIR || join(homedir(), ".claude"), "hooks", "project-settings.mjs");
const realConfig = join(homedir(), ".claude", "busnus-config.json");
const realBefore = existsSync(realConfig) ? readFileSync(realConfig, "utf8") : null;
const root = mkdtempSync(join(tmpdir(), "hub-workflow-"));
const claudeDir = join(root, "claude"), folder = join(root, "BUSNUS", "Alpha");
mkdirSync(claudeDir, { recursive: true }); mkdirSync(folder, { recursive: true });
const configFile = join(claudeDir, "busnus-config.json");
const run = (...a) => execFileSync(process.execPath, [script, folder, ...a], { encoding: "utf8", env: { ...process.env, BUSNUS_CLAUDE_DIR: claudeDir }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }).trim();
const store = makeSettings({ configFile, saveDefault: workflowSaver({ claudeDir, script }), projectNames: () => ["Alpha"], projectFolder: (n) => (n === "Alpha" ? folder : null) });
const hub = (id) => store.getAll().projects[0].values[id];
let pass = 0, fail = 0;
const ok = (name, cond, note = "") => { if (cond) pass++; else fail++; console.log(`${cond ? "OK  " : "FAIL"} ${name}${cond ? "" : " " + note}`); };
const step = (name, fn) => { try { ok(name, ...[fn()].flat()); } catch (e) { ok(name, false, String(e.stderr || e.message).split("\n")[0]); } };

for (const d of DEFINITIONS) {
  step(`${d.id}: same built-in default`, () => [run("--get", d.id) === d.default, `workflow says ${run("--get", d.id)}, Hub says ${d.default}`]);
  for (const c of d.choices) {
    step(`${d.id}: default "${c.value}" saved in the Hub is what the workflow reads`, () => { store.setProject("Alpha", d.id, null); const r = store.setDefault(d.id, c.value); return [r.ok && run("--get", d.id) === c.value, JSON.stringify(r)]; });
    step(`${d.id}: project choice "${c.value}" saved in the Hub is what the workflow reads`, () => { const r = store.setProject("Alpha", d.id, c.value); return [r.ok && run("--get", d.id) === c.value, JSON.stringify(r)]; });
    step(`${d.id}: "${c.value}" set by the workflow is what the Hub shows`, () => { store.setProject("Alpha", d.id, null); run("--set", d.id, c.value); const v = hub(d.id); return [v.value === c.value && v.source === "project", JSON.stringify(v)]; });
  }
  step(`${d.id}: a project choice wins over another default, in both`, () => { store.setDefault(d.id, d.choices[0].value); store.setProject("Alpha", d.id, d.choices[1].value); return run("--get", d.id) === d.choices[1].value && hub(d.id).value === d.choices[1].value; });
  step(`${d.id}: removed in the Hub = the workflow follows the default again`, () => { store.setProject("Alpha", d.id, null); return run("--get", d.id) === d.choices[0].value && hub(d.id).source === "default"; });
  step(`${d.id}: --unset by the workflow = the Hub shows the default again`, () => { store.setProject("Alpha", d.id, d.choices[1].value); run("--unset", d.id); return run("--get", d.id) === d.choices[0].value && hub(d.id).source === "default"; });
}
step("the older true and false mean the same in both", () => [[true, "always"], [false, "onRequest"]].every(([old, now]) => { writeFileSync(join(folder, ".claude", "busnus-settings.json"), JSON.stringify({ backgroundPictures: old })); return run("--get", "backgroundPictures") === now && hub("backgroundPictures").value === now; }));
step("the work style survives a change in the Hub", () => { run("--set", "workStyle", "you-decide"); store.setProject("Alpha", "report", "normal"); return run("--get", "workStyle") === "you-decide"; });
ok("the real defaults file was not touched", (existsSync(realConfig) ? readFileSync(realConfig, "utf8") : null) === realBefore);
rmSync(root, { recursive: true, force: true });
console.log(`settings with the workflow: ${pass} OK, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
