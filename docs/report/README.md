# The main report (for humans to read)
Read when: the owner asks "what did we do for <topic>?", at phase close, or when a step made something worth showing.

One page per project that grows: `index.html` (open it by double-click; rebuild it with
`node ~/.claude/hooks/report.mjs "<project folder>"`). It is BUILT from the small files below; never edit index.html by hand.

## Files
- `topics/NN-<topic>.md`: one tab each, in NN order (00-idea first). A tab appears when a topic first comes up
  (Idea, Visuals, Core gameplay, Story, Screens...). Copy `topics/00-idea.md` as the pattern.
- `images/`: pictures and short clips the entries point to (screenshots, renders, before/after, Gemini pictures that
  were picked). Name them `YYYY-MM-DD-<what>.png`. Reference pictures of OTHER projects stay in `docs/references/`; a picked one is shown from there with
  `Picture: ../references/<area>/<file>` (never copied into images/).
- The "Numbers" tab is not a file: the script makes it from the helper records in `.claude/helpers/`.

## Format of a topic file (the script reads exactly this)
```
# <Tab title>
Read when: <one line>

## Decided
- YYYY-MM-DD · <what was decided, short> (<the owner's words in quotes>; DECISIONS.md <id if any>)

## Done
### YYYY-MM-DD · <Phase N, step N.N or "planning"> · <title>
What: <one or two plain sentences: what was made and what you can now see or try>
Picture: images/<file> | <caption>         (any number of Picture lines; also Clip: for .mp4/.webm/.gif)
Before: images/<file> | <caption>          (optional pair with After:)
After: images/<file> | <caption>
Problem: <what went wrong>                 (optional pair with Fix:)
Fix: <how it was solved>
Owner said: "<the owner's comment, word for word>"
Who: <model, effort, or "manager"> (<step id>)
Link: <path or URL> | <label>
```
Newest entries go at the BOTTOM of "Done" (the page shows them as a timeline). Keep each topic file under about 12 KB:
when it grows past that, move older entries to `topics/NN-<topic>-archive.md` (the script shows it as part of the tab).

## Who writes it
- Whole-phase mode and phase close (`plan` skill): every finished step that changed something visible gets an entry
  with a picture (screenshot, render or preview) in the matching tab.
- Planning (`new-project`, `references`): the Idea and Visuals tabs get the decisions and the picked references.
- `handoff`: if a topic changed in this chat, add its entry before writing the handoff.
