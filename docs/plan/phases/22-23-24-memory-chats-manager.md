Read when: working on Phase 22 (memory network), 23 (who is doing what) or 24 (talk to the manager), or running one of their gates.
# Phases 22, 23 and 24: live memory network, who is doing what, talk to the manager (proposed 2026-12-23)
Board: docs/plan/BOARD.md. Status: PROPOSED for later, no gate run, nothing built. This file holds the three phases until one starts (then it gets its own file).

## Ivan's words (pasted 2026-12-23)
> "Only add them to the plan as proposed phases for later and tell me where they fit. Do not build yet: the workshop chat (BUSNUS main folder) makes the data first"
> "The Hub is only for showing and clicking; the rules, files and scripts are made in the workshop."
> 1. "Memory network, live. ... every note is a dot, links are thin lines, notes about the same thing sit together, each project has its own colour. When a chat or the manager uses the memory, only the dots and lines it really used light up, as it happens, not a whole area. Click a dot to read the note. Filter by project. It must show real data, no made-up dots."
> 2. "Who is doing what. Which chat works on what right now, which one uses the graphics card or a heavy program, and which one waits for whom. It should extend the "Running now" panel, not be a second one."
> 3. "Talk to the manager. One box where I tell the manager what I need; it passes the work to the right chat, and I see what it handed to whom and what came back. Check whether this belongs together with Phase 20 (the manager network)."
> "Look at how heavy a live picture is on the PC: it must be quiet when nobody is looking and in game mode."

The two example pictures did not arrive in the Hub chat. The workshop queue describes them: round dot networks, small dots, clusters with a bigger dot in the middle, thin lines, groups in different colours, a ring of unconnected dots around the edge. Ask for them again at the gate of Phase 22.

## What each phase waits for
The workshop's phase numbers are its own, not the Hub's. Source: `..\.claude\plans\workflow-v9-queue.md` (queued, nothing built on 2026-12-23).
| Hub phase | Waits for in the workshop | Ready in the Hub already |
|---|---|---|
| 22 Memory network | workshop 10 (notes and links) for the still picture; workshop 11.2 (log of which notes were used) for the lighting up | nothing |
| 23 Who is doing what | workshop 12.1 (shared list) and 12.2 (waiting rule) | the "Running now" panel (Phase 12) |
| 24 Talk to the manager | workshop 12.3 and 12.4 (how work is handed over and answered) | Hub chats (Phases 14, 19), the picture of Phase 20 |

## Does wish 3 belong together with Phase 20? (Claude's reading, [proposed])
Same screen, two phases. "What it handed to whom and what came back" is the Phase 20 picture with other chats added next to the helpers, so there must be ONE picture, not two. Phase 20 can be built any time because its data (the helper records) exists; the box cannot, so putting them in one phase would block Phase 20. Phase 20 should therefore be drawn so that a node can also be a chat, and Phase 24 adds the chats and the box to it.

## Phase 22 — Memory network, live
**22.1 Read the notes** — Grade: standard. A read-only feed of notes and links from the workshop's files, per project. Done when: the number of dots and lines equals the number of notes and links in the files; no notes = the page says so. Test: count compared with the files; the Hub writes nothing.
**22.2 The picture, standing still** — Grade: strong (look and readability). Dots, thin lines, groups, one colour per project (and a legend with names, not colour alone), filter by project, click a dot to read the note. Test: screenshots light and dark, keyboard use, his look.
**22.3 Only what was used lights up** — Grade: strong. Follows the workshop's log; exactly the notes and links on that log line glow, then fade. Test: one real search, lit dots and lines equal the log line.
**22.4 Quiet** — Grade: standard. The rules under "How heavy" below. Test: the same measurement on the real page: open, glowing, hidden, game mode.
**22.5 Milestone** — Grade: light (needs Ivan). He watches a real chat use the memory and says what to change.

## Phase 23 — Who is doing what (extends "Running now")
**23.1 Feed** — Grade: standard. /api/running joins the workshop's shared list: what each chat works on, graphics card or heavy program, since when, waits for whom. One row per chat, never a double of a row Phase 12 already shows. Test: made-up cases plus two real chats.
**23.2 Panel** — Grade: standard. The same "Running now" panel gets the task, a "heavy" mark in words and "waits for <chat>". Test: screenshots in each state.
**23.3 Milestone** — Grade: light (needs Ivan). He looks at it while several chats work.

## Phase 24 — Talk to the manager (after 20 and 23)
**24.1 How the box reaches the manager** — Grade: strong (research and a safety question). See the limits below. Test: a chat the test makes itself.
**24.2 The box** — Grade: standard. One text box; he sees which chat will get the work. Test: self-test with fakes, then one real small task.
**24.3 Handed to whom, what came back** — Grade: standard. Chats become nodes in the Phase 20 picture, with the short answer and a link to the long result. Test: one real hand-over read in the picture.
**24.4 Milestone** — Grade: light (needs Ivan).

Known limits (docs/reference/CLAUDE_CONTROL.md, T9 and T33 to T37d):
- The Hub cannot type into a chat that is open in the Claude app. If the manager is a Hub chat the box works directly; if it is a chat in the app the box can only prepare a message that he sends.
- A message from one chat to another arrives as "from another session", not as his words, and the app may hold it for his approval.
- Every message wakes the other chat, which re-reads its own conversation: this costs tokens (workshop 12.4 measures it).

## How heavy is a live picture? (measured 2026-12-23)
Throwaway test, not product code: the Hub's own Electron 44.9.3, a 1100 x 750 window, a plain 2D drawing, 1.5 lines per dot, 3 to 5 seconds per case. Percent of ONE processor core (this PC has 20 threads, so 100 percent here is about 5 percent of the PC). Graphics-card use was not measured.
| Case | Processor | Pictures per second |
|---|---|---|
| Standing still, 500 / 3000 dots | 2.4 / 0.1 percent | 0 |
| 8 lines glowing, 500 dots, no limit | 48 percent | 165 |
| 8 lines glowing, 3000 dots, no limit | 126 percent | 161 |
| 8 lines glowing, 500 dots, limit 15 a second | 9 percent | 15 |
| 8 lines glowing, 3000 dots, limit 15 a second | 19 percent | 15 |
| 3000 dots, everything always moving, no limit | 126 percent | 162 |
| 3000 dots glowing, window hidden | 0.1 percent | 0 |

In the first run another window covered the test window; the page then reported itself as hidden and stopped by itself too.
Rules that follow, [proposed]:
- The picture stands still. It is drawn only when something changes, and dots never float around for show.
- The glow is limited to about 15 pictures a second, lasts a few seconds, then drawing stops.
- Window hidden or covered: no drawing and no asking for new data; on return it catches up with one drawing.
- Game mode on (GET /api/game): no glow at all, a still picture and the words "paused while you play".
- Opening the picture is his click; it is not a part of the dashboard's first page.

## Questions for the gates (not now)
- 22: which projects may be shown (workshop phase 11 asks which are private)? Where does the page open from?
- 24: which chat is the manager, a fixed chat in the BUSNUS main folder or a Hub chat? (Also open in the workshop, phase 12. The first limit above speaks for a Hub chat.) May it start a new chat by itself?

## Risks
- This repo is public: notes, chat names and log lines never go into it; screenshots only from the sample data (`--demo`, marked "Sample data"). The real page never shows sample dots.

## Data the workshop has ready (its message, 2026-12-24; shapes not checked here yet)
- Phase 23: the live card of every open chat, `~/.claude/live/*.json` (`node ~/.claude/hooks/live.mjs who --json`).
- Phase 22: `node ~/.claude/hooks/notes.mjs graph --json` gives the dots and links of one project's memory.
- Still proposed: build only when Ivan says so, each phase after its own gate.
