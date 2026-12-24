# Handoff: Hub   (updated 2026-12-24)
Git: main @ 849bdc0 "D66: the chat works like the Claude app" · pushed: yes (repo ZivacHub/Hub is PUBLIC, D21) · uncommitted: only this handoff (committed right after)

## Where we are in the plan
Phase 11 of 25 is still the first unfinished phase on the board (11.5 and 11.6 need Ivan). Phase 21 "Limits and cost" is DONE (closed 2026-12-24, "Yes, close it"). Next worked ahead of the board at his word (D57, D58): Phase 19 [~] 12/15 (19.6 try-out, 19.9 read-aloud voice D60, 19.15 open app chats wait for Ivan). Phase 17 [~], Phase 16 5/6, Phase 14 10/11 (leftover tries). Phases 18, 20 and (wait for the workshop data) 22, 23, 24 PROPOSED, no gate. Open as before: Phase 13, Phase 10, Phase 4.
(Copied from docs/plan/BOARD.md.)

## What we're building
A local dashboard of all BUSNUS projects in its own Windows program (`Start Hub App.bat`, Electron window, blue "H" icon, icon menu, right-click menu). A project card opens `/project.html?name=...` where the CHAT is the page (state tags incl. "Waiting for you", Remote Control On/Off/Unknown, context bar, glowing "Hand off and pick up", pictures, question cards, message actions, "/" commands, attach files, side rail). Hub chats are written freely (D57); chats OPEN in the Claude app are never written into (T9); closed app chats only under the D49 rule (D54). Phase 21 adds: usage meter (GET /api/usage: live numbers through the free `get_usage` request when signed in, else the app's history file, else an estimate; warning 70 percent, stop sign 90, never start a hand-off above 95), Settings (`/settings.html`, GET /api/settings, action settings-set; one file shared with the workflow, `.claude/busnus-settings.json`; defaults for all projects in ~/.claude/busnus-config.json, saved through project-settings.mjs), cost page (`/cost.html`, GET /api/cost: all projects, then one project by chat and by phase). Links to Cost and Settings: dashboard top bar, project menu, usage meter. Public on GitHub. Ivan's words: docs/PRODUCT.md.

## Last session (2026-12-23 to 12-24)
- 21.2 done (Ivan: "it shows good"; the old Anthropic key is out of his Windows settings, D62), 21.3 done ("Save and continue in a new chat"), Phases 22 to 24 proposed.
- 16.6 done: icon menu with Restart and Quit icons on top. 21.6 done: cost page and the links (closes 21.4 too); totals equal the token report. Built by the manager, no helpers.
- 21.8 done: Settings and Cost pages approved ("Looks good"); first REAL "Save and continue in a new chat" round on a practice chat ("Try it now") worked; two page faults found and fixed (project.js opens the new chat; readChats asks for the Hub's chats after the slow open list).
- Not tried on real things: that round on a long, full chat; Restart bringing real projects back (tested with stand-ins).
- 21.5 done: Settings page and workflow share one file (D63, background pictures ask first); D64: a small demo to try when it is about how something works, a picture when it is about looks (rule lives in the workshop's `references` skill, 4b).
- Phase 21 closed; first report entries in docs/report/topics/01-limits-and-cost.md (text only, `report` = short; page not built). His library now holds the usage meter, save-and-continue button, Settings page and Cost page ("Save all four").

## Next steps (strictly in order; step 1 is where the next session starts)
Board order says 11.5 (start with the PC) first, but 11.5 and 11.6 wait for Ivan; the Phase 19 leftovers run ahead at his word (D57, D58).
1. Phase 19 leftovers with Ivan: his word on the clean page, 19.6 (Claude tested the chat page for him 2026-12-24, all works after four fixes; left: his own real day in the Hub), 19.15 (D65: he wants to type in the Hub into the SAME chat, no copy; way T38 = free a resting app chat, then write; START HERE: the T38 test on local_4fda14bc, ALLOWED "Ok, test it" and already taken out of the archive; not begun, because the 5-hour limit stood at 92 percent; archive it again after), then 19.16 (D66: Enter sends, waiting messages, "/" commands, working answer buttons), D60 read-aloud voice (button HIDDEN 2026-12-24, "Yes, hide it", until a good English voice is chosen: `READ_ALOUD` in public/chatview.js; the app's voice is a cloud voice; the Hub window only gets the Croatian Matej, so English sounds wrong; he said "we will explore other options"), Remote Control "connected / wanted / off / unknown" from the live file's bridgeSessionId plus the app record, compared with him.
   Read first: docs/plan/phases/19-claude-in-the-hub.md, docs/plan/phases/19-claude-in-the-hub-handoff.md
2. Then: Phase 17 leftovers, 16.4 / 14.7 tries (unpark record 20261116-193726-14-7), gates for Phases 18 and 20, README app section and screenshots, Phase 13, Phase 10 (security pass over ALL routes incl. upload, chat-image, chat-fork, chat-pin, chat-handoff-round, chat-answer-app, settings-set, /api/usage, /api/cost), Phase 4.

## Waiting on the owner
- His word on the clean page. The three dots in his icon menu drawing: what should they do? Optional: delete the old Anthropic key in his online account.
- Choices: D60 read-aloud voice [proposed]; D15 nicknames [proposed].
- Small: delete old test chats (579ca1e9-1cf0-4059-8c99-62f2ff44e3fd; local_4fda14bc-b4b3-405e-b96b-c68457079ff4 archived in the app; the 11 attachment-test chats listed in docs/reference/CLAUDE_CONTROL.md; fcff06b7... and c4ff9b4d... from the failed /usage runs) and Electron's 152 MB cache; LICENSE line (D22), first-run audit and template sync v3 to v7 (neither applied), JarvisTrial leftovers (about 1.4 GB), 13.6 playing League, Win+Shift+S answer.

## Gotchas a fresh session would get wrong (max 8, only things still true)
- LIMITS: Ivan is on the Pro plan; one Sonnet helper of about 130k tokens moved the weekly limit by about 8 points. Check get_usage before and after every helper; pause at his 70 percent warning unless he says go; never let work reach 90.
- NEVER send a message from outside (`claude -p --resume`, `claude stop`) into a chat the open list shows as open (T9). Closed app chats only through lib/appanswer.mjs; hand-off only through lib/handoffround.mjs; every self-test uses fakes; real tests only with chats the test made itself.
- Usage numbers: the free live source is the `get_usage` control request through `claude` (needs the command line signed in; it was signed out once on 2026-11-24); NEVER `claude -p "/usage"` (becomes a model call when signed out). Account ids never leave lib/usage.mjs; use the token-report logic (each reply once), never session-report.mjs.
- Ivan's running Hub app owns the dashboard on 4780: server code changes need him to quit and restart it; page files are served fresh. Never start a second real-mode server beside it; test on spare ports with `--demo` (4792 app self-test, 4793 to 4796) and stop them yourself.
- The Hub never changes a project's files except `.claude/busnus-settings.json` (D61, D63); the repo is PUBLIC: scan for keys before every commit; screenshots only from `--demo`; never copy the Claude app's code into the repo.
- Strict Content-Security-Policy (no inline styles or scripts; element.style from JS is fine). POST routes need the per-run token, same Origin, JSON, confirm:true (upload: raw body with the token header). Ports: never 8765 or 8000; Manager 18000; dashboard 4780.
- Helper briefs: the helper hook reads `Owns:` by file names anywhere in that paragraph; name side effects on Ivan's windows and chats; write plan-tick and memory text to a file first (shell quoting broke twice).
- Folder rule: this chat owns tools/dashboard/, tools/app/, config/ and dashboard docs; the Jarvis chat owns tools/jarvis_trial/; ClipForge's start-up file is the ClipForge chat's.

## Running / not committed
- Services running: Ivan's Hub app and its dashboard on 4780 (restarted 2026-12-24 about 18:20, runs all code up to 21.8). No helper running; all helper tasks passed except 14.7 (parked for Ivan, record 20261116-193726-14-7). No Hub test chat running.   ·   Not committed: nothing after the commit that follows this handoff
