Read when: wiring the server routes for the Settings page (step 21.4) or changing a setting definition.
# Phase 21, steps 21.4 and 21.5: Settings (contract)

Ivan: "creating a settings would be really nice, where we could change the workflow on the go ... this is the default, but we could also change it off, so only on our prompts, for example, to save token usage if really needed." One settings file shared with the workflow, background pictures ask first (D63, 2026-12-24; replaces the file name and "on by default" of D61).

## Files
- `tools/dashboard/lib/settings.mjs`: registry (`DEFINITIONS`, plain data) + store + `workflowSaver`. `--selftest` = 17 checks.
- `tools/dashboard/lib/settings-workflow-selftest.mjs`: the Hub and the REAL `~/.claude/hooks/project-settings.mjs` together, on throwaway folders (32 checks). Run it after a change on either side.
- `tools/dashboard/public/settings.html|js|css`: the page `/settings.html`.
- `tools/dashboard/demo/settings.json`: sample answer of `GET /api/settings`.
- Defaults for every project: key `projectDefaults` in `~/.claude/busnus-config.json` (`BUSNUS_CLAUDE_DIR` moves that folder). The Hub reads it, and saves only through `project-settings.mjs --set-default <key> <value>`; after saving it reads the file back and says "not saved" if the value is not there.
- Project choice, the ONLY file the Hub writes in a project: `<project folder>/.claude/busnus-settings.json`, flat: `{ "report": "short", "backgroundPictures": "off", "workStyle": "..." }`. A missing key = use the default. Other keys (`workStyle`, `_help`) are kept. The workflow reads the same file.
- Order, the same in both: project file, then `projectDefaults`, then the built-in default.

## Settings (v1)
| id | choices (value) | default |
|---|---|---|
| `report` | `full` (full report with pictures), `normal` (summary with screenshots already taken), `short` (short summary only), `onRequest` (nothing until asked) | `short` |
| `backgroundPictures` (pictures and small demos, D64) | `always`, `onRequest` (offer in one line, wait for his yes), `off` (do not make or offer); an old `true` reads as `always`, an old `false` as `onRequest` | `onRequest` |

Add a setting = one entry in `DEFINITIONS` here (same id, values and default as in `project-settings.mjs`) and the same key in that script. API and page pick it up.

## Server wiring (for the server helper)
```js
import { makeSettings, workflowSaver } from "./lib/settings.mjs";
const settings = makeSettings({
  configFile: ~/.claude/busnus-config.json, saveDefault: workflowSaver({ claudeDir: ~/.claude }),
  projectNames: () => [names of folders directly inside the BUSNUS folder, skipping files and dot-folders],
  projectFolder: (name) => absolute path of that folder if (and only if) `name` is one of projectNames(), else null,
});
```
- `GET /api/settings` -> `settings.getAll()`:
  `{ definitions:[...], defaults:{id:value}, projects:[{ name, values:{ id:{ value, source:"default"|"project" } }, problem? }], problem? }`
  `problem` (a plain sentence) appears on a project whose settings file is unreadable (page shows it and disables that project's controls), or at top level when the defaults file is unreadable. Demo mode (`--demo`): serve `demo/settings.json` and make `settings-set` change nothing on disk (return the sample with the change applied in memory, or refuse with a plain sentence).
- Guarded action in `POST /api/action` (same token header `X-Hub-Token` and `confirm:true` rule as the other actions). Body EXACTLY:
  `{ action:"settings-set", scope:"default"|"project", project?:<name>, id, value:<choice>|null, confirm:true }`
  `project` is required for scope `project` and absent for `default`; `value:null` only for scope `project` (remove the override). Maps to `settings.setDefault(id, value)` or `settings.setProject(project, id, value)`.
  Answer: `{ ok:true, settings:<fresh getAll()> }` or `{ ok:false, error:<plain sentence> }` (the module's own sentences are safe to show). No confirm question: reversible and instant. Log one line per change in the Hub's action log like other actions.
- `settings.mjs` writes only the project file (atomic: temp file + rename in the same folder; a file it cannot read is never overwritten; unknown keys kept).

## Page behaviour
- On load: only `GET /api/settings`. `GET /api/session` happens at the first change.
- A control change: optimistic, one POST, toast "Saved" or the error sentence with rollback. Changes are sent one after another.
- Per project, the first choice is "Use the default (<current default>)" = `value:null`. "Changed here" mark = `source:"project"`.
- Reloads when the tab comes back to the front.

## Tested 2026-11-24 (helper)
`node tools/dashboard/server.mjs --demo` on HUB_PORT=4795 plus a browser-side stand-in for the two missing routes (the demo server has none yet): request bodies exact, rollback on error, keyboard (arrows), console clean, light/dark/phone. Screenshots in `docs/screenshots/settings-{light,dark,phone}.png` (sample data).

## Wiring (server), as built 2026-11-24
- `GET /api/settings` -> the store's `getAll()` (shape above). POST/PUT/DELETE -> 405. Store = `makeSettings` on `~/.claude/busnus-config.json`; project list = the names `/api/projects` uses; a project name only selects a folder out of that list (exact, case-sensitive match), never a path. In `--demo` the same store runs on an in-memory file system seeded from `demo/settings.json` (the answer also has `demo:true`): toggles work, nothing is written.
- `POST /api/action` body EXACTLY `{ action:"settings-set", scope:"default"|"project", project?, id, value, confirm:true }`: JSON content type, same Origin, `X-Hub-Token`, `confirm:true`, 2000-byte limit, like the other actions. `project` only with scope `project`; `value` is a text choice or `null` (null only for scope `project`). Answer `{ ok:true, settings:<fresh getAll()> }` or `{ ok:false, error }`, HTTP 200 (guard failures keep their 403/400/413/415).
- Error sentences: wrong shape (extra field, missing or non-text value, project on scope default, no project on scope project, other scope, non-text id): "The Hub can not change that setting. Look at the page again." From the store: "That setting does not exist." / "That choice is not one of the options for this setting." / "A default cannot be removed; pick one of the choices." / "That is not one of your BUSNUS projects." / "This project's settings file could not be read, ..." / "The defaults for every project could not be read, ..." / "The setting could not be saved. Nothing was changed."
- Log (logs/hub_actions.log): `settings-set <default|project> <setting id> <saved|removed|refused|refused: wrong request shape>`; never a project name or a value.

## Wiring (server): cost
- `GET /api/cost?project=<exact name>[&since=YYYY-MM-DD]` -> `makeCost(...).forProject(name, { since })`; without `project` -> `overview({ since })`. Unknown, wrong-case or path-like project -> 404 `{"error":"unknown project"}`. A `since` that is not a real YYYY-MM-DD date -> 400 `{"error":"bad since: use YYYY-MM-DD"}` (also on the overview). POST/PUT -> 405. `--demo` serves `demo/cost.json` (`projects[name]`, or `overview`; a name missing there is 404).
