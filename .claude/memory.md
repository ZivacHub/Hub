# Project memory
Append newest entries at the bottom. Format: `YYYY-MM-DD: what changed / why / paths`.

## 2026-12-23 to 24 - Usage meter confirmed on real data (21.2 done), API key removed (D62), Phases 22 to 24 proposed
- What: 21.2 ticked: the Hub and the app show the same numbers (68 / 31 percent). Proposed Phases 22 (memory network), 23 (who is doing what), 24 (talk to the manager) added for later, with a measured cost of a live picture.
- Lesson: the meter said "not available" only inside the running Hub. Cause: a Windows user setting ANTHROPIC_API_KEY, which programs started from the desktop inherit but this chat does not, so a test from the chat passed. When something works from a chat but not in the Hub, compare the Windows user settings first (names only, never values). A running Hub keeps old settings until it is restarted.
- Next: 21.3 "Save and continue in a new chat" (check the limits first).

## 2026-12-24 - 21.3 "Save and continue in a new chat" near a limit
- What: handoffGate in lib/usage.mjs (one answer for page and server), handoffView / onUsage in public/usage.js, chatview.js button and question, server check in chat-handoff-round, meter words "Stop: wait for the reset" above 95. Contract: docs/plan/phases/21-usage-meter.md.
- Lesson: the Hub's estimate can be 25 to 35 points too high, so it may warn but must never block.
- Stopped at 5-hour 90 percent (weekly 34). Ivan must restart the Hub to load the server part.

## 2026-12-24 - 16.6 icon menu with Restart and Quit icons
- What: tools/app/panel/ (page, style, script, preload), lib/traypanel.mjs, panelRows / panelBounds / stopQuestion in lib/traymenu.mjs, restartHub in main.mjs, --restore=<ids> (startup.mjs, projects.mjs startProjects). Hub chats are separate programs and survive a restart.
- Lessons: a Windows tray menu can only hold text lines, so icons need an own window; never setContextMenu next to it. In a test hold the window open (a click elsewhere closes it and a picture then never comes). An Electron main file with a top-level await blocks the app's start.

## 2026-12-24 - 21.6 cost page, links to cost and settings (21.4 and 21.6 done)
- What: /cost.html (public/cost.html|css|js, cost-view.js, cost-selftest.mjs), prepare() in lib/cost.mjs, links in index.html, project.js and usage.js. Contract: docs/plan/phases/21-cost-view.md.
- Checks: same totals as token-report for three real projects; every link, period, back button, error and empty state clicked through with sample data; looked at with the real numbers too (pictures not saved in the repo).
- Finding: over all projects main chats use about 87 percent, helpers 13. In the Hub project 61 percent is "not matched to a phase", because 28 of 51 helper tasks have no step number.
- Lesson: counting all chats in one go froze the whole Hub for 10 s; anything that reads many chat files must pause between files and remember what did not change.

## 2026-12-24 - 21.5 proposal written (nothing applied)
- What: docs/plan/phases/21-settings-proposal.md, D63 [proposed]. Finding: the workflow has had its own settings file since 2026-11-25, so the Hub's Settings page reaches no chat; proposal = one file, the workflow's. All five quoted "before" lines checked: each is in the real skill file exactly once.
- Lesson: before designing a file the workflow should read, search ~/.claude/hooks and skills for one that already exists.

## 2026-12-24 - 21.5 done: one settings file for the Hub and the workflow (D63), demos next to pictures (D64)
- What: lib/settings.mjs (flat .claude/busnus-settings.json, defaults in ~/.claude/busnus-config.json through project-settings.mjs --set-default), workflowSaver, new lib/settings-workflow-selftest.mjs, server wiring, sample data, settings.css, contract 21-settings.md. Workflow half done by the workshop chat on Ivan's yes, sent as a message with his words; its unsaved files are its own to commit.
- Checks: 17 + 32 + 169 OK, workshop settings suite 47/47.
- Lesson: a value written by a template into every project hides the owner's defaults; leave such keys out of templates.

## 2026-12-24 - Hub restarted by Claude at Ivan's word ("Cant you do it?")
- How: checked that nothing was started from the Hub, stopped the app and its dashboard by process id, started `Start Hub App.bat` through explorer.exe (so it is not a child of the Claude app). Settings, cost and usage answer with the new code. First cost count 12.3 s, longest wait for another page meanwhile 1.2 s.
- Seen once: after the start the Hub window was hidden; running the launcher again showed it. Cause not known; look at it if it happens again.

## 2026-12-24 - Settings and Cost pages approved
- Ivan: "Looks good" (asked: "Do the Settings and Cost pages look right to you?"). 21.8 is in progress; only the real try of "Save and continue in a new chat" is left.

## 2026-12-24 - 21.8 done: first real "Save and continue in a new chat" round, two faults fixed
- What: practice chat in the Hub project (Sonnet), pressed on the real page at 5-hour 77 percent; 6 steps ok, /handoff 18 s, /pickup 15 s, the practice word came through, nothing committed by the practice chats; their notes were taken out of the handoff again. 5-hour went 77 to 80 with other chats working too.
- Fixed: public/project.js opens the new chat by its id (also after the New chat form), lib/chatlist.mjs readChats takes a function for the Hub's chats, server.mjs passes it.
- Lesson: "newest chat" is not "the chat just started" when another chat of the project is busy; follow the id. Cause of the strange chat name: the Hub's own list was read before the open list, which takes seconds; read the fast list last.

## 2026-12-24 - Phase 21 "Limits and cost" closed
- Ivan: "Yes, close it". Board ticked; the project's first report entries written (docs/report/topics/01-limits-and-cost.md, text only because `report` = short; the report page was not built).
- No code changed at the close; the last test runs are those of 21.8. Limits at the close: 5-hour 37 percent, week 68 percent (2 points under his 70 percent warning).
- Library: Ivan "Save all four": usage meter, save-and-continue button, Settings page and Cost page saved with sample-data pictures and code, pushed to the private library repo.

## 2026-12-24 - Practice chat for the 19.6 try-out set up
- Started from the real Hub page (New chat form, Haiku, workflow skipped); the page opened the new chat by its id, so that 21.8 fix is now also seen with a real chat. The Hub window was hidden (closed with X); the launcher brought it back, still one app.
- Limits: 5-hour 61, week 71 percent (over his 70 warning): small steps, no helpers.

## 2026-12-24 - Chat page tested by Claude for Ivan (19.6 try-out), four faults fixed, test chats deleted
- Ivan: "Can you test it I am not able to do it rn? but whatever that you test delete afterwards so it dosnt affect our other chats."
- Works on a real Hub chat (Haiku): Enter = new line, Ctrl+Enter asks then sends, question ("Waiting for you"), pasted picture described correctly, pin and unpin, copy (remembers the chat), message menu. Right-click in a hidden window with the Hub's own Electron and menu code: Copy, Paste of text and of a picture.
- Fixed (page files only, no restart): an empty badge covered the three dots (`.pt-dot[hidden]`); a sent message shows at once (0.3 s, was up to 15 s) and the page looks every 3 s while a Hub chat answers (reply seen after 6.6 s, was 14.6 s); good-news notes go away after 5 s; a copy opens by itself.
- Checks: server 169 OK 0 FAIL, usage page 39, md 96, cost 12, chat list 96, app 83 and 66, no console errors.
- Deleted (to the Recycle Bin, taken off the Hub's list): today's five test chats, their logs and the test picture. Not checked: real key presses in Ivan's own Hub window; no sound was heard.
- Lesson: an element with `hidden` still shows when its class sets `display`; every such class needs its own `[hidden]` rule.
- Cause of the wrong reading voice: Chromium in the Hub window lists only the Croatian Windows voice, not Zira.

## 2026-12-24 - Read-aloud button hidden (D60)
- Ivan: "Yes, hide it". `READ_ALOUD = false` in public/chatview.js removes the speaker icon and the "Read aloud" line of the message menu; checked on sample data (0 speaker buttons, menu without the line, no console errors). The code stays for a later voice.

## 2026-12-24 - Stopped at the limit before the T38 test; D65 and D66 written
- 5-hour limit 92 percent (his stop sign is 90), week 75; resets 23:10 UTC. The old test chat local_4fda14bc is out of the archive, nothing sent to it yet. No code changed.

## 2026-12-25 - 19.15 and 19.16 built: one chat from the Hub and the app (D65, D66)
- lib/outbox.mjs (messages wait their turn, in memory), lib/appanswer.mjs (a resting app chat is freed, then answered in the same chat; working = wait; open question, background command, phone link = refused), actions chat-send / chat-unsend / chat-retry, page: Enter sends, waiting bubbles with Remove / Try again, answer buttons for the newest next-step box.
- Seen on the real page: a second message waited; the failure was shown in words. Answer buttons checked with a made-up question (right text sent). No real answer yet: the command line is signed out.
- Lesson: check `claude auth status --json` (free, 0.4 s) before touching a chat; a signed-out run still writes "Failed to authenticate" into the chat.
- Lesson: whether something was started from the Hub is in GET /api/runtime (`startedByHub`), not /api/data (404). Two restarts were done on that wrong check; hub_state.json shows nothing had been started, so nothing was lost.
- Remember: Start Hub App.bat right after ending the app may do nothing the first time; try again until 4780 answers.

## 2026-12-25 - 19.15 and 19.16 tried for real, all work
- From the Hub page on the practice chat: two messages in a row answered in order (10 and 27 s), after an app message the Hub freed the open chat by itself and "/info" ran in it; on a Hub chat Shift+Enter and Enter work. A fully typed command now goes out with one Enter.
- Seen once: "may-split (open list unreadable after the run)" when the open-chats list timed out; the chat was fine.
- Limits: week 88, 5-hour 91 percent: stopped.
