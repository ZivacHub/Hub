# Limits and cost
Read when: someone asks what the Hub shows about Claude's limits and token cost, and what was made in Phase 21.

## Decided
- 2026-11-24 · Phase 21 runs right after Phase 19 ("Go, whole phase"; DECISIONS.md D61)
- 2026-12-24 · The Hub and the workflow share one settings file per project; background pictures ask first ("Yes,but ask first."; DECISIONS.md D63)

## Done
### 2026-12-24 · Phase 21, step 21.2 · Usage meter
What: The top bar shows how much of the 5-hour and the weekly limit is used, live, with a warning at 70 percent and a stop sign at 90.
Owner said: "Restarted, it shows good"
Who: Opus helper (data), manager (page) (21.2)

### 2026-12-24 · Phase 21, steps 21.3 and 21.8 · Save and continue in a new chat
What: Near the limit the chat button saves the work and opens a new chat that carries on. It asks first and is off above 95 percent. Its first real run, on a small practice chat, worked; a long, full chat has not been tried.
Problem: After that run the page showed the busiest chat instead of the new one, and a chat that was just starting could show under a strange name.
Fix: The page now opens the new chat itself, and the Hub reads its own list of chats last.
Owner said: "Try it now"
Who: manager (21.3, 21.8)

### 2026-12-24 · Phase 21, steps 21.4 and 21.5 · Settings page
What: One page to choose, for all projects or for one, what is made after a phase and whether background pictures run. The workflow reads the same file.
Owner said: "Looks good"
Who: manager, with the workshop chat for the workflow half (21.5)

### 2026-12-24 · Phase 21, step 21.6 · Cost page
What: Shows where tokens go: all projects first, then one project by chat and by phase, main chat against helpers. The split of the main chat by phase is an estimate, and helper tasks without a step number land in "not matched".
Owner said: "Looks good"
Who: Sonnet helper (data), manager (page) (21.6)
