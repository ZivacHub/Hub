# Handoff: Hub   (updated 2026-12-24)
Git: main @ 09061eb "Handoff: 21.6 done, next = 21.5 proposal" · pushed: yes (repo ZivacHub/Hub is PUBLIC, D21) · uncommitted: only the 21.5 proposal files (committed right after)

## Where we are in the plan
Phase 11 of 25 is still the first unfinished phase on the board (11.5 and 11.6 need Ivan). Worked ahead at Ivan's word (D57, D58, D61): Phase 21 "Limits and cost" [~] is the active phase (gate passed 2026-11-24, his go "Go, whole phase", then "Small steps now"): 21.1 to 21.4, 21.6 and 21.7 done; left: 21.5 (decided, D63; to build) and milestone 21.8 with Ivan. Phase 19 [~] 12/15 (19.6 try-out, 19.9 read-aloud voice D60, 19.15 open app chats wait for Ivan). Phase 17 [~], Phase 16 5/6, Phase 14 10/11 (leftover tries). Phases 18, 20 and (new 2026-12-23, wait for the workshop data) 22, 23, 24 PROPOSED, no gate. Open as before: Phase 13, Phase 10, Phase 4.
(Copied from docs/plan/BOARD.md.)

## What we're building
A local dashboard of all BUSNUS projects in its own Windows program (`Start Hub App.bat`, Electron window, blue "H" icon, icon menu, right-click menu). A project card opens `/project.html?name=...` where the CHAT is the page (state tags incl. "Waiting for you", Remote Control On/Off/Unknown, context bar, glowing "Hand off and pick up", pictures, question cards, message actions, "/" commands, attach files, side rail). Hub chats are written freely (D57); chats OPEN in the Claude app are never written into (T9); closed app chats only under the D49 rule (D54). Phase 21 adds: usage meter (GET /api/usage: live numbers through the free `get_usage` request when signed in, else the app's history file, else an estimate; warning 70 percent, stop sign 90, never start a hand-off above 95), Settings (`/settings.html`, GET /api/settings, action settings-set; defaults in data/hub-defaults.json, per-project override only in `.claude/hub-settings.json`), cost page (`/cost.html`, GET /api/cost: all projects, then one project by chat and by phase). Links to Cost and Settings: dashboard top bar, project menu, usage meter. Public on GitHub. Ivan's words: docs/PRODUCT.md.

## Last session (2026-12-23 to 12-24)
- 21.2 done (Ivan: "it shows good"; the old Anthropic key is out of his Windows settings, D62), 21.3 done ("Save and continue in a new chat"), Phases 22 to 24 proposed.
- 16.6 done: icon menu with Restart and Quit icons on top. 21.6 done: cost page and the links (closes 21.4 too); totals equal the token report. Built by the manager, no helpers.
- Not tried on real things: a hand-off round near a limit (21.8), Restart bringing real projects back (tested with stand-ins).

## Next steps (strictly in order; step 1 is where the next session starts)
Board order says 11.5 (start with the PC) first, but 11.5 and 11.6 wait for Ivan; Phase 21 runs ahead at his word (D61).
1. 21.5: the proposal is DECIDED (docs/plan/phases/21-settings-proposal.md, D63, Ivan 2026-12-24: "Yes,but ask first.", so background pictures ask first). Not started yet. D64 (decided: a small demo to try when it is about how something works, a picture when it is about looks; same setting) goes along with it. Send Part 1 to the workshop chat (folder BUSNUS; it has unsaved v9 work in the same skill files, so never edit them from here), check its result, then build Part 2 in the Hub. Done when: a choice saved through the Hub is what `project-settings.mjs --get` prints in a throwaway project.
   Read first: docs/plan/phases/21-settings-proposal.md, docs/plan/phases/21-settings.md
2. 21.8 milestone with him, after he has restarted the Hub: he looks at the meter, Settings and Cost pages and tries "Save and continue in a new chat" on a real Hub chat.
3. Phase 19 leftovers with Ivan: his word on the clean page, 19.6 try-out (write in a Hub work chat, rehearse "Hand off and pick up", attach a picture, pin, fork), 19.15 (how to continue an open app chat: a copy / a chat-to-chat message test / only the new-chat link; "open" was explained to him), D60 read-aloud voice (the app's voice is a cloud voice; this PC has Zira and Matej; he said "we will explore other options"), Remote Control "connected / wanted / off / unknown" from the live file's bridgeSessionId plus the app record, compared with him.
4. Then: Phase 17 leftovers, 16.4 / 14.7 tries (unpark record 20261116-193726-14-7), gates for Phases 18 and 20, README app section and screenshots, Phase 13, Phase 10 (security pass over ALL routes incl. upload, chat-image, chat-fork, chat-pin, chat-handoff-round, chat-answer-app, settings-set, /api/usage, /api/cost), Phase 4.

## Waiting on the owner
- Quit and start the Hub once more by hand: loads the icon menu (16.6; after that Restart is in the menu) and the faster cost counting. Then his word on the clean page, the Settings page and the Cost page. The three dots in his icon menu drawing: what should they do? Optional: delete the old Anthropic key in his online account.
- Choices: 19.15 open app chats; D60 read-aloud voice [proposed]; D15 nicknames [proposed].
- Small: delete old test chats (579ca1e9-1cf0-4059-8c99-62f2ff44e3fd; local_4fda14bc-b4b3-405e-b96b-c68457079ff4 archived in the app; the 11 attachment-test chats listed in docs/reference/CLAUDE_CONTROL.md; fcff06b7... and c4ff9b4d... from the failed /usage runs) and Electron's 152 MB cache; LICENSE line (D22), first-run audit and template sync v3 to v7 (neither applied), JarvisTrial leftovers (about 1.4 GB), 13.6 playing League, Win+Shift+S answer.

## Gotchas a fresh session would get wrong (max 8, only things still true)
- LIMITS: Ivan is on the Pro plan; one Sonnet helper of about 130k tokens moved the weekly limit by about 8 points. Check get_usage before and after every helper; pause at his 70 percent warning unless he says go; never let work reach 90.
- NEVER send a message from outside (`claude -p --resume`, `claude stop`) into a chat the open list shows as open (T9). Closed app chats only through lib/appanswer.mjs; hand-off only through lib/handoffround.mjs; every self-test uses fakes; real tests only with chats the test made itself.
- Usage numbers: the free live source is the `get_usage` control request through `claude` (needs the command line signed in; it was signed out once on 2026-11-24); NEVER `claude -p "/usage"` (becomes a model call when signed out). Account ids never leave lib/usage.mjs; use the token-report logic (each reply once), never session-report.mjs.
- Ivan's running Hub app owns the dashboard on 4780: server code changes need him to quit and restart it; page files are served fresh. Never start a second real-mode server beside it; test on spare ports with `--demo` (4792 app self-test, 4793 to 4796) and stop them yourself.
- The Hub never changes a project's files except `.claude/hub-settings.json` (D61); the repo is PUBLIC: scan for keys before every commit; screenshots only from `--demo`; never copy the Claude app's code into the repo.
- Strict Content-Security-Policy (no inline styles or scripts; element.style from JS is fine). POST routes need the per-run token, same Origin, JSON, confirm:true (upload: raw body with the token header). Ports: never 8765 or 8000; Manager 18000; dashboard 4780.
- Helper briefs: the helper hook reads `Owns:` by file names anywhere in that paragraph; name side effects on Ivan's windows and chats; write plan-tick and memory text to a file first (shell quoting broke twice).
- Folder rule: this chat owns tools/dashboard/, tools/app/, config/ and dashboard docs; the Jarvis chat owns tools/jarvis_trial/; ClipForge's start-up file is the ClipForge chat's.

## Running / not committed
- Services running: Ivan's Hub app and its dashboard on 4780 (its server code has 21.3 but not the step-by-step cost counting until he restarts). No helper running; all helper tasks passed except 14.7 (parked for Ivan, record 20261116-193726-14-7). No Hub test chat running.   ·   Not committed: nothing after the commit that follows this handoff
