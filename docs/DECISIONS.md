# Decisions

Rule: a decision is **decided** only when the owner said it. Anything Claude suggested is **proposed** until the owner answers.
A vague answer ("depends", "whatever") is not a decision: write Claude's reading as `[proposed]` and ask the owner to confirm.
Never delete: replace with `[superseded by D<n>]`. Status line format (read by a script): `## D<n> — <title>   [decided <date>]` or `[open]` / `[proposed]` / `[superseded by D<n>]`.
Layout: the two sections below. When a decision is answered, move its block from "Waiting on the owner" to the bottom of "Decided" (so the top of this file is always what is still open).

## Waiting on the owner (open and proposed)

## D12 — Build our own voice loop, or try a ready-made local Jarvis (isair/jarvis) as the shell?   [decided 2026-11-02: one-hour trial first; install itself waits for his yes to the download size]
**The owner said (2026-11-02):** "Yes, try it first"
**Result:** Do the one-hour trial of isair/jarvis in a separate folder before step 1.5. Facts told to him before install: Windows zip 223 MB (release v2.8.0, 2026-10-19), licence = free for non-commercial/personal use only (fine for Ivan alone), first start downloads its own hearing + voice models on top (size shown by its setup wizard; we pick small ones), 21 GB disk free. Outcome (keep it / not) is logged here after the trial.
**Question:** Ivan asked (2026-11-02): "So we are building our own? Research the web... what about openjarvis, jarvis-ai...?" The research (docs/reference/PRIOR_ART.md, newest section) found three free local Windows projects.
**Claude's reading, not a decision:** keep the plan, but add a one-hour trial of isair/jarvis in a separate folder before step 1.5. If it can call our fetch tools through MCP and sounds good, we write only the fetch tools + dashboard; if not, we continue our own loop. Nothing is installed for this until Ivan says yes.
**Affects:** Phase 1.5, Phase 2

## D15 — Project nicknames Jarvis understands   [proposed 2026-11-03: Claude's defaults, waiting for Ivan's yes]
**Question:** Which nicknames should Jarvis understand for each project (step 2.4)? Asked on 2026-11-03.
**The owner said:** "Use defaults" (so these are Claude's proposal, not his choice).
**Proposal (30 nicknames, tools/hub_status/aliases.json):** ClipForge / clips / socials = Socials Automatisation; orchestration / orchestrator = AI_Orcestration; the game / my game = Game; jobs / job applier = Automatic_Job_Application; script maker = Learning_Script_Maker; new casino / casino revamp = Casino Rewamp; old casino = Casino Old; navigator = Daily_Navigator; cash gate = Cash_Gate; local tts = lokalni_tts; portfolio = Porfolio_Site; roblox = Rblx game; the hub = Hub. "Casino" alone makes Jarvis ask which one. Say "accept all" or name the ones to change.
**Affects:** step 2.4 (ticked with these defaults), Phase 2

## D14 — Who is the voice shell for now: the installed Jarvis (with our relay), or our own voice loop?   [decided 2026-11-03: the Jarvis trial for now, own loop parked]
**Question:** (the fork left open as D12's second half) Phase 2 and later need a voice shell: the installed isair/jarvis with our additions, or our own loop from Phase 1.
**The owner said (2026-11-03):** after hearing Daniel speak for Jarvis ("Sounds good"), chose "Yes, Phase 2 now (Recommended)": start Phase 2 on top of the working Jarvis and park the rest of Phase 1.
**Result:** Phase 2 and the fetch tools are built on the Jarvis trial (Gemini brain D13, Daniel voice D4, persona relay, Claude helper). Phase 1 steps 1.1 to 1.5 are parked, not dropped. Revisit if Jarvis blocks something we need (voice switching, standby memory, Windows quirks, licence limits: free for personal use only). Fetch tools work with either route.
**Affects:** all later phases

## D13 — What should the brain be: a small local model, a cloud model, or both?   [decided 2026-11-02: Gemini free key + Claude for delegated jobs + small local backup]
**Decided (2026-11-02), his words:** "Yes, that is it. Let's try to integrate that." (after the restated proposal below, with the Google privacy cost spelled out). Order of work: first Gemini inside the Jarvis trial, then the Claude hand-off (read-only first). Which small local model is the backup is still open and cheap to settle.
**Question:** Ivan asked (2026-11-02): "better models ... Kimi or DeepSeek ... or ... talk to you, the Claude, or maybe some free API key, maybe like Gemini". Facts and options: docs/reference/PRIOR_ART.md, section "Feature: brain options".
**Claude's reading, not a decision:** keep a small local model as the always-on picker (fast, private, free; PRODUCT.md and D2 say local, no API key), and add an optional spoken "ask the big brain" command that sends one question to a cloud model only when Ivan says so, with a spoken warning that it leaves the PC. Changing D2 needs his words. Which local model: a short test of Qwen3.5 4B and 9B and Gemma 4 E2B/E4B against qwen3:8b would settle it (downloads 3.3 to 7.6 GB each, only with his yes).
**The owner said (2026-11-02):** "if we could just use Gemini and Claude together into one as Jarvis, then that could ... be great. I know that Gemini free API key isn't the best, but honestly, it is fast because it is done in their service, not on my local PC. Also, that means that my PC will be faster, and I won't be really talking to him that much, so free API key just works fine." (Earlier: "I have a free API key" for Gemini; "maybe he can delegate some jobs to Claude".)
**[proposed, restated for a yes]:** brain = Gemini free key (cloud, fast, frees the PC); Claude does delegated jobs; a small local model stays only as the offline fallback. Cost to know: Google says free-tier prompts are used to improve its products, humans may read them, and it asks not to send personal or confidential information. This replaces the "local model only" rule (D2, PRODUCT.md non-negotiables), so it needs his explicit yes and a dated "Changed" line in PRODUCT.md.
**Affects:** Phase 1.4, Phase 2, Phase 7

## D4 — Which voice for Jarvis: the film actor's cloned voice, or a licence-free butler-style voice?   [decided 2026-11-03: kokoro bm_daniel (fastest); replaces the 2026-11-02 Iapetus-copy choice]
**Question:** Should Jarvis sound like the actor from the Iron Man films (cloned from film audio), or like a similar British butler voice cloned from a sample that is free to use?
**Why it matters:** Cloning a real actor's voice is fine to try privately on your own PC, but it must never be published or used in anything public. A licence-free sample has no such limit.
**Options:**
- A) Film-style Jarvis voice from film audio: sounds exactly like the films. You'd notice: instant "that's Jarvis". Cost/risk: private use only; never publish.
- B) Licence-free butler-style sample: sounds similar, not identical. You'd notice: slightly different voice. Cost/risk: none.
- C) Try both, decide after hearing them in the plan's voice test.
**Recommendation:** C, because you can hear both before choosing.
**The owner said (2026-11-02, after hearing 10 British male voices on the audition page):** top two = "gemini Iapetus" and "kokoro bm daniel". Earlier: the current Jarvis voice (Piper Alan) is "okay" but "not that UK butlery". He has not yet chosen between the film actor's cloned voice and these.
**Shortlist (his picks, not yet the final voice):** kokoro bm_daniel (local, 0.1 s a sentence, no limit) and Gemini Iapetus (Google voice service, free tier 3 requests a minute, about 4 s a sentence). Constraint found: the installed isair/jarvis can only use Piper voice files (Chatterbox cloning only when run from source), so neither pick works inside it as it is. Where the voice runs depends on D12.
**CHANGED (2026-11-03), his words, after the speed comparison (Daniel 0.1 s a sentence vs about 9 s for the Iapetus copy):** "if the Daniel from Corco is faster as a local mode ... than Lapetus, then let's use Daniel, right? Whoever is the fastest from that to, let's use him. And that should be the voice of the Jarvis." => **Voice = kokoro bm_daniel (Kokoro, British male).** This replaces the Iapetus-copy choice below, which stays on record. The installed Jarvis only takes Piper voices, so Daniel is played by a local speaker service fed by the relay (trial, see memory).
**Earlier today (2026-11-02), his words:** "I think that Lepidus local copy only is just enough." (He means the local Chatterbox copy of Gemini Iapetus, after hearing Daniel, Google's Iapetus and the local copy played back to back, and after being told the local copy takes about 8-9 s a sentence, holds about 3-4 GB only while he talks, and needs a load of 15-17 s from standby; he said these costs are fine.)
**Result:** Voice = local copy of Gemini Iapetus (Chatterbox cloned from tests/audio/voice_audition/gemini_Iapetus.wav, to be regenerated with a longer, cleaner reference). Daniel and the film actor's clone are not used unless he asks later. It only runs inside our own loop or Jarvis-from-source (Chatterbox is not in the installed Jarvis): where it runs depends on D12.
**Affects:** the voice phase

## D8 — Defaults for the small technical points   [decided 2026-11-02]
**Question:** Do you accept these defaults?
**The owner said (2026-11-02):** chose "Accept all (Recommended)".
**Defaults:** (1) everything runs on this PC only, no open internet port; (2) the dashboard is a plain local web page; (3) no database at first (the Hub only reads files that already exist), plus a small log file of every voice command run; (4) every voice command that changes something is read back and needs a spoken "yes", and is logged; (5) the local model (Qwen3 8B or Llama 3.1 8B) is picked by a short test in the plan; (6) checks: a recorded test of "Hey Jarvis" wake-ups and screenshots of the dashboard; design skills: frontend-design baseline + impeccable layout, verified with playwright-cli.
**Recommendation:** accept all.
**The owner said:** (not answered yet)
**Affects:** all phases

## Decided (newest at the bottom)

## D1 — Where the voice layer and project hub live   [decided 2026-11-01]
**Question:** Where should the voice layer and project hub live?
**The owner said (2026-11-01):** chose "New project 'Hub'" (a new folder, planned first with the usual interview; nothing in AI_Orcestration changes).
**Result:** New project folder `Hub` in the BUSNUS folder. It talks to the AI_Orcestration Manager and to other projects through their fetch commands.
**Affects:** whole project

## D2 — How the "brain" that understands the voice is set up   [decided 2026-11-01]
**Question:** Which brain understands the spoken commands?
**The owner said (2026-11-01):** chose "Local model only": a small model on his PC understands him and picks a command. Free, works offline. Earlier he said: "He isn't a brain of all operations. He's just here to tell me when I ask him something, right? He doesn't know. He doesn't need to know the answers. But he needs to know how to fetch them. That's the main". And: "It would be perfect if it needs an Anthropic key, but I did find that you can use it with offline models. So I want to see how strong would that be." (Note: the first sentence reads as "it would be perfect if it did NOT need an Anthropic key"; the choice made is the local model, no Anthropic API key.)
**Result:** A small local model (about 8 billion parameters, via Ollama, fits his 8 GB graphics card) only picks which fetch command to run. Commands that change something ask "yes?" first (Claude's proposal, to confirm in the plan).
**Affects:** voice phase, command list

## D3 — Which voice speaks and listens   [decided 2026-11-01]
**Question:** Who speaks and listens?
**The owner said (2026-11-01), verbatim:** "there is a free voice that we can use, I know I saw it, we basicly say smt and it learns how we speek and we can use that voice, so if we can replicate jarvice voice for free and make it use for free unlimitet that would be fire"
**Result:** Direction decided: a free, unlimited, local voice that is cloned from a short sample, ideally Jarvis-like. Which tool and which exact voice are NOT decided (see D4; the tool is chosen after a voice test in the plan). Candidates found: Chatterbox (MIT licence, about 10 seconds of sample), OpenVoice (MIT), F5-TTS, XTTS-v2 (non-commercial licence).
**Affects:** voice phase

## D5 — How the voice parts are wired together   [decided 2026-11-02]
**Question:** Small program we write, Pipecat framework, or test both?
**The owner said (2026-11-02):** chose "Small program we write (Recommended)".
**Result:** A short readable loop: wake phrase, listen, pick a command, fetch, speak. Pipecat is not used (PRIOR_ART idea rejected for now).
**Affects:** voice phase

## D6 — What the Hub is written in   [decided 2026-11-02]
**Question:** Python for everything, or Python voice + Node dashboard?
**The owner said (2026-11-02):** chose "Python voice + Node dashboard" (not the recommended Python-for-everything).
**Result:** The voice program is Python; the dashboard web page is Node. Claude noted the cost: two languages and two installs to keep running, and the AI_Orcestration Manager is Python/FastAPI, so the voice program talks to it directly while the Node dashboard reaches it over its local web address.
**Affects:** foundation, voice phase, dashboard phase

## D7 — Which free parts may be tested   [decided 2026-11-02]
**Question:** Which free parts from the research may Claude use for testing?
**The owner said (2026-11-02):** ticked all four: openWakeWord ("Hey Jarvis"), faster-whisper (hearing), Chatterbox cloning voice, Kokoro as the light backup voice.
**Result:** These four are tested in the voice phase; the final pick of each comes after Ivan hears and tries them. Nothing is installed before the plan is approved.
**Affects:** voice phase

## D9 — Name of the private GitHub backup   [decided 2026-11-02]
**Question:** What should the private backup copy be called?
**The owner said (2026-11-02):** chose "Hub".
**Result:** Private repo https://github.com/ZivacHub/Hub (account ZivacHub), main pushed, 25 files, secrets re-scanned right before the push (clean). Nothing else is uploaded.
**Affects:** foundation (backup)

## D10 — Phase 0 result accepted; memory layout for voice and hearing   [decided 2026-11-02]
**Question:** After the PC check: move on to Phase 1, and settle now whether hearing runs on the card or the processor?
**The owner said (2026-11-02):** chose "Go to Phase 1, decide the layout after I hear the voices".
**Result:** Phase 0 closed. Memory layout (hearing on the processor if the cloned voice is chosen, otherwise everything on the card) is NOT decided; it is settled in one sentence right after D4 (step 1.4). Facts it rests on: docs/reference/PC_FIT.md.
**Affects:** Phase 1 (1.3, 1.4), Phase 5 (5.2)

## D11 — Microphone and voice-sample source for Phase 1   [decided 2026-11-02]
**Question:** Which microphone do you normally speak into, and where does the Jarvis voice sample come from?
**The owner said (2026-11-02):** microphone "Laptop built-in (Array)"; voice sample "Both: your clip and a butler sample (Recommended)".
**Result:** Wake and hearing tests use the laptop's built-in Microphone Array (Realtek). For step 1.3 Ivan supplies a clean clip (about 10 s) of the film voice (private use only, never published) and Claude finds a licence-free British butler-style clip and shows its licence; Kokoro is the third voice. D4 itself stays open until step 1.4.
**Affects:** Phase 1 (1.1, 1.2, 1.3)

## D16 — Jarvis personality: an exact answer, now and then one dry remark; Gemini only   [decided 2026-11-04]
**Question:** Ivan wanted an uncensored model (and AirLLM to run a big one) so Jarvis could talk back in a sarcastic, provocative way. Card 2026-11-04: when should he be sarcastic, and with which brain?
**The owner said (2026-11-04):** "he awnsers, but somethines adds a lil bit in the end, or like ohh your asking me again this are we... like that, maby we can reasarch online and see if someone already has smt like this set up some instructions or smt..." and "ok so it will be only gemeni with a new personality".
**Result:** Gemini only, no uncensored local model. AirLLM not used (it reads the whole model from disk for every word: seconds to minutes per word, about 140 GB of disk for a 70B model, 39 GB free; Ivan: "if the response time is much slower, then it just isn't worth it"). Personality: precise answer first; only now and then one short dry remark at the end; a dry comment when he asks the same thing again. The off / mild / spicy switch (step 8.1) is still open.
**Affects:** tools/jarvis_trial/gemini_relay.py (persona text), step 8.1 (partly pulled forward, board Change log 2026-11-04)

## D17 — Jarvis timing and small fixes after Ivan's log   [decided 2026-11-04]
**Question:** (card 2026-11-04, after his pasted log) How long Jarvis waits for him to finish a sentence; how long he keeps listening after speaking; two small fixes (farewell instead of silence, extra spellings of "Jarvis").
**The owner said (2026-11-04):** wait time "6 seconds (as now)"; follow-up window "12s"; small fixes "Yes, both (Recommended)".
**Result:** voice_collect_seconds stays 6.0 (known cost: every answer starts about 6 s after he stops talking; the log showed exactly 7 s from "Working on it" to the plan on 8 of 8 turns); hot_window_seconds 8 -> 12; goodbye/goodnight gets a spoken farewell and the stop tool is used only for stop / quiet / shut up / stop listening; wake aliases get jarrus, jarris, jarvas, jarvez added to Jarvis's 12 defaults; the repeat remark fires only on a near word-for-word repeat and remarks never state unknown facts (time of day).
**Affects:** C:/Users/Ivan/.config/jarvis/config.json, tools/jarvis_trial/gemini_relay.py

## D18 — More look-alike spellings of "Jarvis" as wake words   [decided 2026-11-04]
**The owner said (2026-11-04):** "He some times missheards, so add similar words to be wake words, like Jarice or any similar".
**Result:** 13 more spellings added to Jarvis's wake_aliases (29 in total with the 12 defaults and the 4 from D17): jarice, jarrice, jarise, jarus, jaurus, jarvice, jervice, gervis, jarius, jarvous, jarvic, jarves, yarvis. Jarvis already treats anything at least 78 percent similar to "jarvis" as the name (wake_fuzzy_ratio 0.78, checked with difflib), so the list targets the misses ("jarice" 0.67, "jarrus" 0.67, "gervis" 0.67, "jarus" 0.73). Real words and names were kept off the list on purpose ("service" 0.46, "travis" 0.67, "harvest" 0.62, "janice" 0.50 would wake him by accident).
**Affects:** C:/Users/Ivan/.config/jarvis/config.json (backup: JarvisTrial/config_pre_aliases2.json, holds the key: do not copy or commit)

## D19 — Dashboard first, Jarvis optional   [decided 2026-11-05]
**Question:** Start the dashboard now, beside the Jarvis chat, or wait for the voice steps?
**The owner said (2026-11-05):** "lets focus on dashboard itself, so we can menage all projects from there, jarvis is an optional thing and probaly will not live up"
**Result:** The dashboard is the main product and is worked on in this chat; Jarvis/voice stays optional in the other chat and no longer gates anything. This changes the order in the plan (a re-ordered phase list is shown to Ivan for his yes before the board changes). Files: this chat owns tools/dashboard/ and the dashboard docs; the Jarvis chat owns tools/jarvis_trial/.
**Affects:** whole plan order, Phase 3

## D20 — What the first dashboard shows, whether it can act, and how it looks   [decided 2026-11-05]
**The owner said (2026-11-05):** shows: "Project cards, All waiting decisions in one list, Claude's latest answer per project, AI_Orcestration Manager card"; acting: "Look only for now (Recommended)"; look: "both modes avaliable to change, but default is light and clean".
**Result:** First version = those four things, read-only (nothing on the page changes any file). Light theme by default with a switch to dark. Acting from the page (open folder, answer decisions) is a later phase.
**Affects:** Phase 3, Phase 6 (latest answers pulled forward), docs/reference/DESIGN.md

## D21 — Hub repo goes public for the CV   [decided 2026-11-07]
**Question:** How should the repo be shown on the CV: a separate clean showcase repo (recommended), or this repo made public?
**The owner said (2026-11-07):** "Make this one public"
**Result:** ZivacHub/Hub is PUBLIC (https://github.com/ZivacHub/Hub), with a description and topics. Checked first: all 55 commits scanned, no key-like text in any added line, no emails or phone numbers in files. Known and accepted: commit author email is zivan9899@gmail.com (visible in public commit data); decisions, memory and handoff notes (his own words, project names, the private-use film-voice and personality discussions) are now readable by anyone; isair/jarvis is not included. Everything pushed from now on is public: new notes must not hold keys, client or personal data.
**Affects:** all future commits and pushes (scan every file list first), README wording

## D22 — Licence for the public repo   [decided 2026-11-07]
**Question:** Add a licence file so others may reuse the code?
**The owner said (2026-11-07):** "Add MIT license"
**Result:** MIT, copyright line "Ivan (ZivacHub)", year 2026, in LICENSE; README says it covers this repo only (isair/jarvis keeps its own licence). The copyright name is a Claude choice from his first name and account: he can change it.
**Affects:** LICENSE, README

## D23 — The dashboard can start, stop and open projects   [decided 2026-11-07]
**Question:** What should "start a project" mean on the dashboard, and which projects first?
**The owner said (2026-11-07):** "add both options and also any updates update the git asw" (both = run the project's own start file, and also open it in Claude Code). Projects: ClipForge, Learning Script Maker, Job Application (and Student Job Assistant), AI_Orcestration Manager.
**Result:** Cards get Start / Stop (runs the project's own program in the background, shows Running or Stopped) and an "Open in Claude Code" button. A small list file picks what may be started (config/projects.json); each project gets its own port so they can run together (three of his apps defaulted to port 8765). Standing rule from the same message: every update is committed and pushed to GitHub (the repo is public: list the files and scan for keys before every push). Supersedes the "look only" part of D20.
**Affects:** Phase 11, tools/dashboard/, config/projects.json

## D24 — Start with the PC: one Hub entry, Ivan ticks projects   [decided 2026-11-07]
**Question:** How should "start when the PC starts" work?
**The owner said (2026-11-07):** chose "One Hub entry, you tick projects (Recommended)".
**Result:** One Windows start-up entry starts the Hub; each card has a "start with PC" switch and the Hub starts whatever is switched on a few seconds after boot. Claude does NOT change Windows start-up itself: it writes `Install Hub Autostart.bat` and `Remove Hub Autostart.bat` and Ivan double-clicks the one he wants. Everything is off until he ticks it. ClipForge runs its own scheduled publishing while open, and he once said "no autostart for now" for it: its switch shows that warning and stays off until he ticks it himself.
**Affects:** Phase 11 (11.5), replaces step 10.1

## D25 — Safety of the Start / Stop buttons   [decided 2026-11-07]
**Question:** How careful should buttons be, since a page that can start programs is riskier than one that only shows things?
**The owner said (2026-11-07):** chose "Ask 'Start X?' each time (Recommended)".
**Result:** Start and Stop (and Open in Claude Code) first show "Start X? Yes / Cancel". Only projects on the list in config/projects.json can be started; the page can never send a command line. The server also refuses requests without its per-run token, from another origin, without JSON, or from a foreign Host, and logs every action to logs/hub_actions.log. Stop only ends programs the Hub itself started.
**Affects:** Phase 11 (11.2, 11.3), docs/reference/SECURITY_CHECKLIST.md

## D26 — The look is approved; the dashboard is done as a showcase   [decided 2026-11-07]
**Question:** Is the look right (step 3.2) and is the dashboard finished enough to show?
**The owner said (2026-11-07):** "Nah it looks good upload it to git and thats it for showcase."
**Result:** Look approved (light default, dark switch, cards with Start / Stop / Open in Claude Code). Everything is on GitHub (public, MIT) for the CV. Open steps stay on the board for real use; no more showcase work is planned.
**Affects:** step 3.2, README, Phase 3 close

## D27 — One glance tells enough: Phase 3 is done   [decided 2026-11-08]
**Question:** Does one glance at the dashboard tell you enough (step 3.8)?
**The owner said (2026-11-08):** "Yes, enough" (after seeing the page with the Start / Stop buttons and the real Start and Stop tests of Learning Script Maker and the Manager).
**Result:** Phase 3 is closed. Any later wishes for the page become new steps with the next free numbers.
**Affects:** Phase 3 (3.8), plan order

## D28 — When everything is done: only tell me   [decided 2026-11-09]
**Question:** When all background work is finished, what should the PC do (shut down, sleep, or only tell)?
**The owner said (2026-11-09):** chose "Only tell me". (He had first wished: "I dont realy turn off my pc so it would be good if it could do its work, and when everything is done, basically turn off".)
**Result:** No automatic shutdown or sleep. The dashboard shows an "everything is done" notice (the voice can say it later, voice track). Turning the PC off stays his. Can be reopened any time.
**Affects:** Phase 12 (the "everything is done" notice)

## D29 — Game detection: automatic plus his game list   [decided 2026-11-09]
**Question:** How should the Hub know he is playing a game?
**The owner said (2026-11-09):** chose "Automatic + my game list (Recommended)".
**Result:** A game is on when a program from his list of games runs, or any fullscreen app runs while the graphics card is busy; he can tell the Hub to ignore an app (e.g. a video player). Windows can report the app in front (checked 2026-11-09). The list of games and the ignore list are his to give at the phase gate.
**Affects:** Phase 13

## D30 — Background work during a game: slow down, never stop   [decided 2026-11-09]
**Question:** While a game runs, how should the background work behave?
**The owner said (2026-11-09):** chose "Slow down, never stop (Recommended)". His wish: "lower all other tasks, so I can play my game normally, but still tasks are running ... maintain the CPU and graphics card and memory. Percentage level".
**Result:** Background programs get the lowest priority and a ceiling he picks (proposed: at most 25 percent of the processor and 2 GB of memory); graphics-heavy tasks pause, because Windows has no per-program graphics limit (to be confirmed on his PC in the first test); light tasks keep going; everything returns to normal when the game ends. Not chosen: one task at a time, pause everything.
**Affects:** Phase 13

## D31 — Which programs the Hub may slow down or pause: only what it started   [decided 2026-11-09]
**Question:** Which programs may the Hub slow down or pause?
**The owner said (2026-11-09):** chose "Only what the Hub started (Recommended)".
**Result:** Only programs started from the dashboard (config/projects.json: ClipForge, Learning Script Maker, Job Application, Student Job Assistant, the Manager). Claude chats and programs he started himself are shown in the "running now" overview but never slowed or paused.
**Affects:** Phase 13, Phase 12

## D32 — Defaults for Phase 12 (running now and done)   [decided 2026-11-09]
**Question:** Accept these five defaults for Phase 12?
**The owner said (2026-11-09):** chose "Accept all and start (Recommended)".
**Result:** (1) a chat counts as working when its last message is mid-task and under 30 minutes old; (2) the "Everything is done" notice appears after nothing has run for 2 minutes and clears when new work starts; (3) the panel shows only project name, kind of work and how long, never command lines or chat text; (4) it refreshes every 10 seconds while the page is open and every 2 minutes while the tab is hidden; (5) programs of his that run outside the Hub are listed read-only. Limit found while building (2026-11-09): Windows does not say which project folder a program belongs to, so (5) covers the programs on the Hub's list (config/projects.json) wherever they were started, not arbitrary other programs.
**Affects:** Phase 12

## D33 — The Running now panel looks good: Phase 12 is done   [decided 2026-11-11]
**Question:** How does the Running now panel look (step 12.5)?
**The owner said (2026-11-11):** "Looks good"
**Result:** Phase 12 closed. Later wishes for the panel become new steps with the next free numbers.
**Affects:** Phase 12 (12.5)

## D34 — Game mode is built in the Hub   [decided 2026-11-12]
**Question:** Build game mode in the Hub, use ThreadPilot instead, or both?
**The owner said (2026-11-12):** chose "Build it in the Hub (Recommended)".
**Result:** A small game mode inside the dashboard (indicator, off switch, log). ThreadPilot (AGPL, separate free app) stays an optional extra he can add himself; no code of it is copied.
**Affects:** Phase 13

## D35 — The games that count, and what "in a game" means for League   [decided 2026-11-12]
**Question:** Which of the games found on this PC count as games for the Hub?
**The owner said (2026-11-12):** picked all four groups (Counter-Strike and PUBG; League of Legends / TFT; Once Human, Mortal Kombat 1, Cyber Hunter; ARK, Off The Grid, Roblox, Asphalt), and: "I mostly play league for now so that means when client is running you can run it, but if league seccond program is running the game(riot has client and the game when it runs)".
**Result:** All ten games are on the list (their program names are looked up in step 13.1). For League the Riot client alone is NOT a game: background work runs normally while only the client is open; game mode switches on when the game itself (the second program, "League of Legends.exe") runs and off when it ends. Plus the automatic rule of D29 (a fullscreen app while the graphics card is busy) with an ignore list for browsers and video players.
**Affects:** Phase 13 (13.1)

## D36 — Ceilings while a game runs: 25 percent processor, 2 GB memory   [decided 2026-11-12]
**Question:** How much may the Hub's background work use while he plays?
**The owner said (2026-11-12):** chose "25% processor, 2 GB memory (Recommended)".
**Result:** Programs the Hub started get at most about a quarter of the processor and 2 GB of memory during a game (step 13.2); his own numbers in a settings file so he can change them later.
**Affects:** Phase 13 (13.2)

## D37 — Game mode may also pause the openshorts container and unload Ollama (exception to D31)   [decided 2026-11-12]
**Question:** ClipForge's heavy graphics work runs in Docker (openshorts) and Ollama, which the Hub did not start. What should game mode do about them?
**The owner said (2026-11-12):** "pause them, while in game, and detect when not in game to run it, I mostly play league for now so that means when client is running you can run it, but if league seccond program is running the game"
**Result:** While a game runs, the Hub pauses the openshorts container (docker pause) and unloads Ollama's loaded models from graphics memory, and it resumes both when the game ends; outside a game they run normally. The exception covers only these two (nothing else the Hub did not start, D31 otherwise stays). If either is not running, the step does nothing. Claude chats and the browser are still never touched.
**Affects:** Phase 13 (13.3), D31 (exception)

## D42 — Where the manager-and-helpers overview lives on the Hub   [decided 2026-11-15]
**Question:** Own screen with a line on the main page, a section on the main page, or inside each project card?
**The owner said (2026-11-15):** chose "Own screen + a line (Recommended)".
**Result:** A separate "Helpers" page shows every project's manager chats and their helper tasks; the main page gets one small line in the side column with the totals that opens it.
**Affects:** Phase 15 (15.4, 15.5)

## D43 — Small defaults for Phase 15   [decided 2026-11-15]
**Question:** Five defaults: (1) finished tasks older than 7 days hide behind "Show older"; (2) look only, no buttons; (3) refreshes by itself like the rest of the page; (4) the record files stay off public GitHub and screenshots use made-up data; (5) steps parked for Ivan also count in the main-page line.
**The owner said (2026-11-15):** chose "Accept all (Recommended)".
**Result:** All five as written. `.claude/helpers/` is git-ignored.
**Affects:** Phase 15 (15.2, 15.4, 15.5), .gitignore

## D38 — Where a chat started from the Hub runs   [decided 2026-11-16]
**Question (asked 2026-11-13, Phase 14 gate; his answer did not arrive):** when he presses "New chat" on a project card, where should the chat run?
**Options:** A) both buttons, "Start here" (windowless, run fully from the Hub page) and "Start in the app" (the app's new-chat page with folder and task filled in, he presses Send); Claude recommends this. B) only in the Hub. C) only in the Claude app (then the Hub can only show and open it).
**The owner said (2026-11-16):** chose "Both buttons (Recommended)".
**Result:** Two buttons on the New chat form: "Start here" (a windowless chat run fully from the Hub page) and "Start in the app" (the Claude app's new-chat page with folder and task filled in; he presses Send).
**Affects:** Phase 14 (14.1, 14.3)

## D39 — What a windowless chat may do without asking   [decided 2026-11-16]
**Question (asked 2026-11-13):** a chat with no window has nobody to click "Allow" (test T11: two commands were refused, not asked).
**Options:** A) auto mode like now: Claude's safety checker decides, refused actions are listed on the page; Claude recommends this. B) edit files only, every command refused. C) ask on the Hub page "Allow / Deny" (not tested yet; adds a test first).
**The owner said (2026-11-16):** chose "Auto, like now (Recommended)".
**Result:** Windowless chats run in auto mode: Claude's own safety checker decides each action; refused actions are listed on the Hub page.
**Affects:** Phase 14 (14.1)

## D40 — How far the Hub goes with chats inside the Claude app   [decided 2026-11-16]
**Question (asked 2026-11-13):** app chats cannot be answered from outside without splitting them (test T9).
**Options:** A) see and open them with one click; Claude recommends this. B) also keep a small helper chat inside the app that sends his answers into app chats and flips their Remote Control (worked in a test; uses some allowance; may break with app updates; a last separate step).
**The owner said (2026-11-16):** chose "See and open (Recommended)".
**Result:** The Hub lists app chats and opens one in the app with one click; it never answers them. No helper chat inside the app.
**Affects:** Phase 14 (14.2, 14.6)

## D41 — Small defaults for Phase 14   [decided 2026-11-16]
**Question (asked 2026-11-13):** Claude's defaults: a model picker on the New chat form (remembers the last pick); Remote Control off when a Hub chat starts, with a tick to start it on; at most 2 Hub chats working at once; the Hub never writes into a chat open in the app; Claude cleans up its test chats (archive "hub-test-bg" in the app, delete 5 test chat files).
**Options:** A) accept all and build. B) accept, keep the test chats. C) change some (he names which).
**The owner said (2026-11-16):** chose "Accept all (Recommended)".
**Result:** All five: a model picker that remembers the last pick; Remote Control off at start with a tick to start it on; at most 2 Hub chats working at once; the Hub never writes into a chat open in the app; Claude cleans up its test chats of 2026-11-13 (archive "hub-test-bg" in the app, delete the 5 test chat files named in .claude/memory.md).
**Affects:** Phase 14

## D44 — Chats started from the Hub follow the project workflow   [decided 2026-11-17]
**Question:** Should a chat started from the Hub follow the project workflow (pickup, handoff, clear names) like his desktop chats?
**The owner said (2026-11-17):** "we need to make so that hub uses the projectworkflow, meaning the handoff, pickup... like in descktop does we can see clearly what is what and in what chat we are talking" and chose "Yes, by default (Recommended)".
**Result:** A Hub chat starts by running /pickup with the task as its argument (so it reads the project's goal, plan and handoff), and is named like his desktop chats: "Project · what it does · date time". The New chat form gets a tick "Skip the project workflow" for quick one-off questions. The Hand off button stays for the end. A task that already starts with "/" (the quick Pick up and Hand off buttons) is not wrapped again.
**Affects:** Phase 14 (new step 14.8), lib/chats.mjs, the New chat form

## D45 — "Open this chat" instead of a new terminal chat for answering   [decided 2026-11-17]
**Question:** What happens to the "Open in Claude Code" button, which opens a brand-new terminal chat that is not the chat that asked the question?
**The owner said (2026-11-17):** "Do you agree that opening a new sesion in terminal isnt the best becasue we are awnsering a question that was given in other chat?" and chose "Add 'Open this chat', demote the terminal one (Recommended)".
**Result:** Every chat in "Chats waiting for you" and on the project cards gets an "Open this chat" button that opens that exact chat in the Claude app. The terminal button is renamed "New terminal chat", moves into the New chat form and says plainly that it starts a NEW chat.
**Affects:** Phase 14 (new step 14.9), the "Chats waiting for you" list, the card buttons

## D46 — App chats stay "open + phone" (D40 reaffirmed)   [decided 2026-11-17]
**Question:** For chats that live in the Claude app, should the Hub also deliver typed answers through a go-between chat inside the app?
**The owner said (2026-11-17):** chose "Open + phone (Recommended)".
**Result:** D40 stands: the Hub shows the question and opens that exact chat in one click; answering happens in the app, or from the phone through Remote Control. No go-between chat.
**Affects:** Phase 14 (14.9)

## D47 — Fix the two bugs first   [decided 2026-11-17]
**Question:** What to build first after his notes: the two bugs, the bugs then the app window, or the old order (11.5)?
**The owner said (2026-11-17):** chose "Fix the two bugs first (Recommended)".
**Result:** Steps 14.10 (all chats, also closed ones) and 14.11 ("Open this chat" keeps the Hub page open) come next, then his test 14.7, then the phase gate of Phase 16. Phase 11 (11.5, 11.6) and 13.5 still wait.
**Affects:** Phase 14 (14.10, 14.11), plan order

## D48 — The Hub becomes a real desktop program (Electron)   [decided 2026-11-17]
**Question:** Own window made with Edge plus a tiny tray icon, a real desktop program (Electron), or stay in the browser?
**The owner said (2026-11-17):** chose "A real desktop program (Electron)".
**Result:** Phase 16 is built as an Electron program (own window, tray icon in the Windows hidden icons, keeps the dashboard server running in the background, starts with Windows). Electron is about 100 MB: its download size is announced and Ivan says yes before anything is installed, and current docs are read with context7 at the phase gate. The existing local web page stays the content.
**Affects:** Phase 16 (all steps), 11.5 (start with Windows now means the Electron program)

## D49 — Test whether a CLOSED app chat can be continued from the Hub   [decided 2026-11-17]
**Question:** Hub chats only, or also test writing into app chats that are closed?
**The owner said (2026-11-17):** chose "Also test writing into closed app chats".
**Result:** Phase 17 starts with a real test (a chat the test itself created, never his real chats without his yes): does a closed app chat continued from the Hub still show the new messages in the app, with no split. D40/D46 stand until the test passes; if it fails, Hub chats are the place to work.
**Affects:** Phase 17 (17.1, 17.2)

## D50 — Electron may be downloaded (158.5 MB)   [decided 2026-11-17]
**Question:** OK to download Electron (158.5 MB, roughly 300 MB on disk) into the Hub folder, kept out of GitHub?
**The owner said (2026-11-17):** chose "Yes, download it (Recommended)".
**Result:** When Phase 16 starts building, Electron is installed into the Hub folder (node_modules, git-ignored). Nothing else on the PC changes.
**Affects:** Phase 16 (16.1)

## D51 — The close button hides the Hub to the background icon   [decided 2026-11-17]
**Question:** Click the X on the Hub window: hide to the background icon, or quit?
**The owner said (2026-11-17):** chose "Hide to the background icon (Recommended)".
**Result:** The window hides and the Hub keeps running; the icon among the Windows hidden icons opens it again or quits it for real.
**Affects:** Phase 16 (16.2)

## D52 — In Phase 16 the Hub starts project programs hidden; no terminal panel yet   [decided 2026-11-17]
**Question:** "The app runs the terminal and everything": how far in Phase 16?
**The owner said (2026-11-17):** chose "Hub starts project programs hidden (Recommended)".
**Result:** Project programs start without a window, from the Hub, with their output readable on the card. A terminal panel inside the Hub window is not part of Phase 16 (maybe after Phase 17, only if he asks).
**Affects:** Phase 16 (16.3)

## D53 — Project .bat files folded into the Hub app; projects stop with the Hub   [decided 2026-11-17]
**Question:** How should "start with Windows" work (a switch in the icon menu, or the old install file)?
**The owner said (2026-11-17), his own words, not one of the options:** "generaly I would like that every "bat" file that has project to run, it would be good to interate to the "app" so when we run a project it runs as subpart of the "app"".
**Reading he confirmed:** the Hub program replaces the separate .bat files: starting a project means the Hub starts it from its own list (config/projects.json, already so since Phase 11) and it runs as a part of the Hub, visible and stoppable inside it. The Hub program itself starts with Windows from a switch Ivan flips in the icon menu; the old Install Hub Autostart.bat is then not needed. **Confirmed by the owner (2026-11-17):** he agreed to the reading and chose "They stop with the Hub (Recommended)": quitting the Hub for real stops everything it started; closing the window with X does not quit (D51), so projects keep running in the background.
**Affects:** Phase 16 (16.3), step 11.5 (folded in if confirmed)

## D54 — Answering a chat that lives in the Claude app, from the project page   [decided 2026-11-21]
**Question:** On the project page, a chat from the Claude app is waiting for him. What should the answer box do?
**The owner said (2026-11-21):** chose "Answer inside the same chat (test first)".
**Result:** The answer box writes into the SAME chat, but only if the safety test (the D49 test, with a chat the test makes itself) proves the chat does not split in two and still shows the messages in the app. As the option was worded to him, if the test fails the box falls back to continuing as a NEW Hub chat that starts from the last message (the original untouched). A chat that is OPEN in the app right now stays under D40/D46 (never written into; open it or use the phone) unless the test shows otherwise and he says so.
**Affects:** Phase 17 (17.4), D40, D49

## D55 — The project card becomes a short, more visual summary; pressing it opens all the project info   [decided 2026-11-21]
**Question:** What happens to the info boxes (decisions, chats) on the project card?
**The owner said (2026-11-21), his own words (a variant of "card = short summary"):** "Card = short summary, but it its more visual of element, when pressed we get all project info".
**Reading (to confirm when the page look is shown):** the card keeps only a short, more visual summary (counts, progress, next step, marks for waiting decisions and chats); pressing it opens the project page with every decision and chat. The exact look is shown to him before it is built into the page for good.
**Affects:** Phase 17 (17.4), the cards from Phase 3

## D56 — The project page shows only the latest chat   [decided 2026-11-21]
**The owner said (2026-11-21), his own words:** "when I press on the hub, we are having all basically the chats. And like six chats, right? It should realistically show only one, and then maybe in some other tab we can see like other chats or whatever, but it should only show the latest one."
**Result:** the project page shows the latest chat (by last activity) in full; every other chat goes to an "All chats" tab. Reading (mine, to confirm when shown): if an older chat needs him, the tab and a small notice at the top say so, so nothing waiting is hidden.
**Affects:** Phase 17 (17.6)

## D57 — Work chats live in the Hub (the active chat cannot be typed into from outside if it is open in the app)   [decided 2026-11-21]
**Question:** He wants to write into the chat that is running right now from the Hub. The Claude app does not allow typing into a chat that is open in the app from outside (it splits the chat, test T9). Which way?
**The owner said (2026-11-21):** chose "Work chats live in the Hub (Recommended)".
**Result:** his main working chat is a Hub chat started from the project page: he can write in it any time, reach it from his phone (Remote Control), and at about 60 to 70 percent full a button hands off and starts the next chat with pick up; old chats stay in the All chats tab. App chats that are open stay under D40/D46 (open them, never write into them); closed app chats can be answered under D54. The Claude app window is no longer needed for the work chat.
**Affects:** Phase 19, D40, D46, D54

## D58 — Phase 19 is built all at once   [decided 2026-11-21]
**Question:** What should be built first in Phase 19 (writing and hand-off round, or the nice drawing, or all together)?
**The owner said (2026-11-21):** chose "All at once" (my recommendation was writing and the hand-off round first).
**Result:** Phase 19 is one phase, 19.1 to 19.6; the manager still builds in an order that keeps each step testable (view, writing, context meter and hand-off, side panel) and shows him the result at the end of the phase, as in whole-phase mode. If an early step shows a problem the phase stops and asks.
**Affects:** Phase 19

## D59 — "Hand off and pick up" is always visible, with a glow from 60 percent   [decided 2026-11-21]
**Question:** The button only appeared at 60 percent full, so he could not test it on a small chat. What should it do?
**The owner said (2026-11-21), his own words:** "always visable, but make it recomended like a glow around when we hit 60 percent."
**Result:** the button is on every resting Hub chat from the start; at 60 percent it gets a glow (and the words "time to hand off soon"), at 80 percent a stronger one. So he can rehearse it on a tiny test chat. It still asks first and never sends by itself.
**Affects:** Phase 19 (19.3, step 19.11)

## D60 — "Read" in the chat view: the Claude app's own reader cannot be used from the Hub   [proposed 2026-11-21: needs his yes]
**Question:** In the Claude app each message has copy, fork, pin, resume, read. What does he want by "read"?
**The owner said (2026-11-21), his own words:** "read, meaning we can use the claudes reader in hub, since that text/promts lives and operate in claude desktop, I think we can use claudes voice that reads".
**My reading (not his decision yet):** he wants a speaker button on each reply that reads it aloud. The reader is a part of the Claude desktop app and has no way in from outside, so the Hub cannot call it. Proposal: a speaker button using the voice built into the Hub window (Windows voices, free, no download, works now); the Jarvis voice (Kokoro, the voice track in the Jarvis chat) can replace it later.
**Found 2026-12-24 (test in a window like the Hub's):** the Hub window offers only ONE voice, the Croatian "Matej", so English replies are read by a Croatian voice. A better voice needs his choice.
**Decided 2026-12-24 (the button only):** hidden until it has a good English voice. The owner: "Yes, hide it" (asked: "Shall I hide the read-aloud button until it has a good English voice?"). Switch: `READ_ALOUD` in tools/dashboard/public/chatview.js. Which voice comes later is still open.
**Affects:** Phase 19 (19.9)

## D61 — New Phase 21 "Limits and cost" is added; the Hub may write only the settings file into a project   [decided 2026-11-23 and 2026-11-24]
**The owner said (2026-11-23), his own words, in the pasted note:** "Add them to the plan as a new phase (this is my OK to add it), run the phase gate first, and tell me where it fits in the order." and "Read-only rule stays: the Hub never changes a project's files except the settings file of point 3."
**Result:** Phase 21 is on the board (usage meter, hand-off before the limit, settings per project, cost view, ideas from the old orchestration project). The Hub writes into a project only the one settings file. PROPOSED, waiting for his yes: the file is `.claude/hub-settings.json` in each project, the phase sits right after Phase 19.
**Affects:** Phase 21

**Gate answers (2026-11-24):** order = "Right after Phase 19 (Recommended)"; background pictures default = "On by default" (his choice, not my recommendation: so the settings file defaults to pictures ON, short summary after a phase, and he switches them off per project to save tokens); go = "Go, whole phase (Recommended)", which was worded with the file name `.claude/hub-settings.json` and the separate proposal for the workshop skills, so both stand as decided.

## D62 — The Anthropic API key saved in Windows is removed   [decided 2026-12-24]
**The owner said:** "Delete the antopics key, its been bugging us for long time now."
**Result:** removed from his Windows user settings (the value was never read or shown). The Hub inherited it, which fits why the usage meter got no real numbers and could have charged Hub chats to the key instead of the Pro plan (the charging was not verified). Checked after: sign-in is claude.ai / Pro, and the Hub's usage check gives the app's numbers (5-hour 61, weekly 30). The running Hub keeps its old copy until it is restarted. The old orchestration project has its own key setting in its own file, not touched.
**Affects:** Phases 14, 19, 21 (21.2), 24; confirms D2 (no Anthropic API key)

## D63 — One settings file for the Hub and the workflow; background pictures ask first   [decided 2026-12-24]
**The owner said (2026-12-24):** "Yes, write it" (the proposal), then on the proposal: "Yes,but ask first."
**Found:** the workflow has had its own settings file since 2026-11-25 (`.claude/busnus-settings.json`); the Hub's page writes another one, so its choices reach no chat. The two also disagree on background pictures: always (D61, his choice 2026-11-24) against ask first (workflow, 2026-11-25).
**Proposal:** the Hub's page uses the workflow's file. The workshop chat adds the missing choices and his defaults for all projects; then the Hub part is built here. Where nothing is set, Claude asks before making background pictures. This replaces two parts of D61: the file name and "on by default".
**Detail:** docs/plan/phases/21-settings-proposal.md. **Affects:** Phase 21 (21.4, 21.5), workshop skills plan, references, delegate, handoff.

## D64 — Show some things as a small demo to try, not only as a picture   [decided 2026-12-24]
**The owner said (2026-12-24):** "Also pictures, it can be like a demo view asw, depending on what are we doing, so pictures are fine but some things should be more then just a visual, so like a demo view."
**Result (Claude's reading, confirmed by Ivan 2026-12-24: "Yes, that's it"):** when Claude shows an idea, it picks what fits: a still picture for looks (a character, a mood, a place), a small demo he can click or move for things that behave (a screen, a menu, an animation, a game move). Demos follow the same setting as background pictures (ask first / always / off).
**Affects:** the workshop's `references` skill, `new-project`, `plan`; in the Hub only the words of the setting.

## D65 — Typing in the Hub must continue the SAME chat, also one made in the Claude app   [goal decided 2026-12-24; the way is proposed, waits for a test]
**Question:** How should the Hub continue a chat that is open in the Claude app: make a copy, or keep it as now?
**The owner said (2026-12-24):** neither: "We need to make a way that we can just type in hub and its like we typed here, so we can continue in already made chats".
**Result:** the goal is one chat, usable from both places; no copy. Closed app chats already allow it (D54, T22). For a chat that is open but resting, the way to test (T38): the Hub ends that chat's resting program, then writes into the same chat; the app picks it up again from the saved file. A working chat is never touched.
**Proposed, not decided:** building it that way; only after the test passes on a practice chat.
**Affects:** Phase 19 (19.15), D40, D46, D54, D57
**Test allowed (2026-12-24), his words:** "Ok, test it" (bring back the archived test chat "Hub · 11.5 Start with the PC: one Hub… · 21 Nov 01:04", stop only its own program, write to it from the Hub, archive it again).

## D66 — The Hub's chat works the same way as the Claude app   [decided 2026-12-24]
**The owner said (2026-12-24), his own words:** "So I can type in chats that are running, or start new chat, same system like in claude desktop app, so we can still pickup, handoff, and other commads (/), and if I press entern in hub it should run it the same way like if we pressed it in claude." and, with a picture of the next-step box: "if we get asked in claude smt like this and a button for awnser, we should get same thing in our hub asw."
**Result:** (1) Enter sends at once, Shift+Enter makes a new line, no "Send this to the chat?" question any more for normal messages; (2) he can type in any chat, also one that is working (Claude's reading: the message waits and goes out when Claude is done, as in the app), and start new ones; (3) "/" commands work as in the app; (4) a question with buttons in a chat shows the same box with working buttons in the Hub, and a click sends that answer.
**Replaces:** the ask-first step for normal messages in the chat box. Still asked first: "Save and continue in a new chat", Stop, Remote Control, copy.
**Affects:** Phase 19 (19.15, new 19.16), D54, D57
