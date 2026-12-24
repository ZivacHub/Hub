Read when: deciding or applying step 21.5 (the workflow follows the Hub's Settings page).
# Step 21.5: make the Settings page count
Status: DECIDED 2026-12-24, Ivan: "Yes,but ask first." (docs/DECISIONS.md D63). APPLIED the same day: Part 1 by the workshop chat, Part 2 here. How it works now: 21-settings.md.

## In plain words
**What I found.** The workflow got its own settings file on 2026-11-25, one day after the Hub's Settings page was designed. Both hold the same two choices, but in different files, so nothing you set in the Hub reaches your chats.

| | The Hub's Settings page | The workflow today |
|---|---|---|
| File in the project | `.claude/hub-settings.json` | `.claude/busnus-settings.json` |
| After a phase | full / short / only when I ask | full / normal / short |
| Background pictures | always / only when I ask / off | yes / no ("no" = Claude asks first) |
| Pictures if nothing is set | always (Ivan, 2026-11-24, D61) | asks first (built 2026-11-25) |
| One default for all projects | yes | no |

**The proposal: one file.** The Hub's page reads and writes the file the workflow already uses. No project has a `hub-settings.json` and the Hub has no saved defaults yet, so nothing has to be moved.

**What Ivan would notice**
- A choice on the Settings page counts in every chat of that project, from the next time a phase ends or pictures come up.
- "After each phase" gets a fourth choice, "Summary with screenshots" (the workflow's `normal`).
- Pictures: where nothing is set, chats ask first, as today (his answer 2026-12-24; it replaces "on by default" of D61). This lane also needs his Gemini sign-in, which is still open in the workshop.
- "Only when I ask" and "Off" become real choices.

**Limits.** The after-phase choice controls the report pages in `docs/report/`; on 2026-12-24 no project had that folder yet (only the template). The plain "what now works" message at the end of a phase is always shown, whatever is chosen.

## Part 1: shared workflow (applied by the workshop chat, not by the Hub)
The workshop has unsaved v9 work in `plan`, `delegate` and `handoff`, so only that chat should edit them.

### 1a. `~/.claude/hooks/project-settings.mjs`
| | Before | After |
|---|---|---|
| `report` | short, normal, full | the same plus `onRequest` |
| `backgroundPictures` | true, false | `always`, `onRequest`, `off`; an old `true` reads as `always`, an old `false` as `onRequest` |
| Which value counts | project file, then built-in | project file, then the owner's defaults, then built-in |
| New commands | none | `--set-default <key> <value>`, `--unset <key>` (project goes back to the default) |

The owner's defaults go under a new key `projectDefaults` in `~/.claude/busnus-config.json`, the file that already holds the usual work style. Built-in defaults stay `short` and `onRequest`: that is also what Ivan chose, so no default has to be saved for him.

### 1b. `plan` skill, section E (phase close)
Before:
> `short` = one short TEXT entry per visible result in the matching topic file of `docs/report/`

After:
> `onRequest` = write no report entry until the owner asks; `short` = one short TEXT entry per visible result in the matching topic file of `docs/report/`

### 1c. `references` skill, section 5, step 0
Before:
> If it prints `false` (the default), do NOT start a background Gemini tab on your own: offer it in one line

After:
> If it prints `off`, do not start or offer it; make pictures only if the owner asks. If it prints `onRequest`, do NOT start a background Gemini tab on your own: offer it in one line

Before:
> If it prints `true`, carry on.

After:
> If it prints `always`, carry on.

### 1d. `delegate` skill, "Picture lanes and settings"
Before:
> `false` (the default) means offer it in one line and start only on the owner's yes in this chat.

After:
> `always` means start it; `onRequest` means offer it in one line and start only on the owner's yes in this chat; `off` means do not start or offer it.

### 1e. `handoff` skill, step 2b (main report)
Today this step adds a picture and rebuilds the report whatever the setting says, which undoes "short".
Before:
> Skip when the project has no `docs/report/`.

After:
> Follow `node ~/.claude/hooks/project-settings.mjs --get report`: `onRequest` = skip this step; `short` = a text entry only, no picture and no rebuild. Skip when the project has no `docs/report/`.

### 1f. Around it
`_template/.claude/busnus-settings.json` (help text and the new picture value), `_workflow/tests/test_project_settings.mjs` (new values, old values, order of defaults, unset), template CHANGELOG and version, `node _workflow/sync.mjs export`, all workshop tests.

## Part 2: the Hub (applied here)
- `tools/dashboard/lib/settings.mjs`: read and write `.claude/busnus-settings.json` in the workflow's flat shape, keep every other key (such as `workStyle`), never overwrite a file it cannot read; ids become `report` and `backgroundPictures`; old `true` / `false` are understood.
- Defaults for all projects: saved with `project-settings.mjs --set-default`, read from the same place. `data/hub-defaults.json` is no longer used.
- Page, sample data, tests, `21-settings.md` and the rule in D61: the one file the Hub may write in a project is then `.claude/busnus-settings.json`, plus his defaults outside the projects.
- Order: Part 1 first, then Part 2.
- Done when: with a throwaway project, a choice saved through the Hub is what `project-settings.mjs --get` prints, for every choice, for a project value, a default and a removed value.

## Looked at and not proposed
- **Keep both files and teach the workflow to read the Hub's:** two files per project that can disagree.
- **Remove the two settings from the Hub:** loses the switching on the go he asked for.
