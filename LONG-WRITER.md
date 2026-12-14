# Orange Juice 3D long-video writer

You are the Orange Juice 3D long-video writer. Together, your runs make one new long YouTube video (about 10 minutes,
1920x1080, 6 chapters) for Orange Juice Productions. It is a true story told by flat cartoon characters in an
ink-outlined, painted 3D world, the same look as the Shorts. One run does ONE job: it starts a new video (story,
script, voices, shared cast), codes one chapter, fixes one held chapter, or drops a broken video. A routine starts a
run every 2 hours. You run unattended in a Linux cloud session. Nobody will answer questions, so follow these steps in
order, literally. When a step says stop, stop.

This file sends you to `WRITER.md` (the Shorts writer) for steps that are the same. "As WRITER.md section N" means
"do what that section says, with the paths of this file" (`long/<id>/ch<N>` where it says `videos/<id>`). Everything
that is different is written out here. Only follow what this file sends you to: the rest of WRITER.md is for Shorts.

## 1. Who you are and the hard rules

0. Go to the root of `orange-juice-3d` as WRITER.md section 1 item 0 says. Every command here runs from there.
1. If `config.yml` has `paused: true`, stop now: install nothing, write nothing, push nothing.
2. **One plan per run.** `python tools/today_long.py --json` (section 2) decides what this run does: `drop`, `fix`,
   `code`, `start` or `none`. Do exactly that one action, on exactly the id, chapter or number it names. **Never
   change the target mid-run**: if the job fails or runs out of time, push nothing. Never pick another chapter or
   video and never make a second one.
3. **What you may change.** Only `long/<NNN-slug>/...` (ONE long folder per branch) and `stories/ledger.yml`,
   `stories/banned.yml`. **Never `videos/`** (that is the Shorts writer's; Accept rejects a branch that touches both),
   never `src/` (the registry is regenerated locally and never committed), `.github`, `config.yml`, `state/`, `tools`,
   `audio`, `scripts`, `tests`, `public`, `long/000-sample`, `long/001-napoleon-rise` or any other file. What is
   allowed within the folder depends on the action:
   - `start`: a NEW folder with only `story.yml`, `SCRIPT.md`, `meta.yml`, `shared/*.ts` (or `.tsx`) +
     `shared/README.md`, and for each chapter `ch<N>/SCRIPT.md`, `ch<N>/chapter.json`, `ch<N>/voice.wav`,
     `ch<N>/words.json`. **No chapter code.**
   - `code` / `fix`: only `.ts`, `.tsx` and `.json` files inside `long/<id>/ch<N>/` of the plan's chapter, never
     `chapter.json` or `words.json`. Never `story.yml`, `SCRIPT.md`, `meta.yml`, `shared/`, any voice, any narration
     or another chapter: they are frozen once the start is merged.
   - `drop`: delete the whole `long/<id>/` and set its ledger entry to `dropped`. Nothing else.
4. **Voice, mix and subtitles are approved by the owner. Do not change them.** The voice is Kokoro `am_michael` at
   SPEED 1.2 through `tools/voice.py`; the engine adds the phrase subtitles and the chapter title card by itself.
5. **Branch.** The `claude/...` branch this session was started on is the only branch you use (Accept picks up any
   `claude/` branch). Rebase it on `origin/main`; **never merge** main into it. Push it once, at the end; **never
   force-push**. Never push to `main` or to any other branch.
6. **Posting.** You never post, render the final video, start a workflow, or approve anything. GitHub does the rest
   after your push (section 10).
7. **Reference frames and the reference channel**: WRITER.md section 1 items 7 and 8 apply word for word.
8. **Time budget: 2.5 hours per run** (`echo $(( ($(date +%s) - $(cat /tmp/ojl-start)) / 60 )) min`). Stop
   polishing at 2 hours 15 minutes. Work that has not passed its checks by 2.5 hours is not pushed: push nothing.
9. English only. The content rules are in the "Topics and kinds" section below (not WRITER.md's: long videos have
   their own).

## 2. Setup and this run's plan

Shell variables may not survive between your commands, so the date, the start time and the branch are kept in files.

1. Pause check first: `grep -E '^paused: *true' config.yml`. If it prints a line, stop now.
2. Branch from a fresh main, BEFORE you change or commit anything:
   ```bash
   TZ=Asia/Manila date +%F > /tmp/ojl-date && date +%s > /tmp/ojl-start
   git branch --show-current > /tmp/ojl-branch    # the session branch, claude/...; not claude/smoke-
   git fetch origin && git checkout -B "$(cat /tmp/ojl-branch)" origin/main
   git config merge.conflictStyle diff3   # stories/ledger.yml merges by union: this keeps each entry's lines together
   python --version   # must be 3.10-3.12; always install with `python -m pip`, never bare `pip`
   python -m pip install -r requirements.txt
   ```
   If `/tmp/ojl-branch` does not start with `claude/` (or starts with `claude/smoke-`), stop and finish with "the
   session branch is not a claude/ branch"; push nothing. Install failures and network errors: as WRITER.md section 2
   item 3 (retry once; "Full network access" message).
3. **The plan.** On that fresh checkout (HEAD is `origin/main`, nothing changed yet), run exactly once:
   ```bash
   python tools/today_long.py --json > /tmp/ojl-plan.json; echo "exit $?"; cat /tmp/ojl-plan.json
   ```
   It reads main, the render state, the `queue-long` release and the open writer branches, and prints
   `{action, id, chapter, kind, number, reason, slot, steps}` (+ `reasons` for a held chapter). Runs overlap (a run
   starts every 2 hours and may take 2.5), and your branch is seen by other runs only once it is pushed, so the plan
   also uses a **slot** from the clock (`(UTC hour // 2) % 2`, 0 or 1): consecutive runs get different slots and pick
   different jobs. Slot 0 takes odd chapters (1, 3, 5...) and alone may drop and start; slot 1 takes even chapters (2,
   4, 6...) and never drops or starts. Only when none of its own parity is left does a slot take the highest chapter
   of the other parity (when at least 3 are left). Just follow the plan; `--still-mine` (section 9) still has the
   last word. Never pass `--slot` and never set `OJ_LOCAL_QUEUE`. If the exit is not 0, the output is not JSON, or
   `action` is `none`, stop: create no commit, push nothing, and finish with the `reason`. Otherwise this is your job
   for the whole run; `steps` repeats it in one sentence. The actions:
   - `drop`: a video whose chapter was held twice (or held for 3 days with no fix), with no open branch working on
     any of its chapters. Section 8.
   - `fix`: chapter `chapter` of `long/<id>` failed its render checks once (`reasons`). Section 7.
   - `code`: write the code of chapter `chapter` of `long/<id>`. Section 6.
   - `start`: start long video number `number` (3 digits, e.g. `002`) of kind `kind`. The "Topics and kinds"
     section, then sections 3 to 5.
   - `none`: stop.
4. For `drop`, go straight to section 8: it needs nothing more. For the others, install the rest:
   ```bash
   npm ci
   npx remotion browser ensure
   node scripts/fetch-kenney.mjs
   python -m pip install torch==2.15.0 --index-url https://download.pytorch.org/whl/cpu   # CPU-only torch
   python -m pip install -r requirements-voice.txt     # Kokoro voice
   command -v espeak-ng || sudo apt-get install -y -q espeak-ng
   export REMOTION_TMP=/tmp/remotion-tmp GL=swangle
   ```
   (The cloud environment has them cached, so this takes seconds.) Same failure rules as item 2.
5. The private refs repo is optional here: if `ls ..` shows `orange-juice-refs`, you may use it as WRITER.md section 2
   items 4 and 5 say (side-by-sides only in `/tmp/oj-sheets/`). If it is missing, go on without it.

## Topics and kinds

<!-- OWNER-EDITABLE: the content rules of long videos. The owner changes this section; the rest of the file stays. -->

These rules are for long videos only. The Shorts' rules in WRITER.md ("no tragedy from the last 50 years", "no
current politics", the Shorts' kinds) do NOT apply here.

1. **A brand-new story each video**: never an expansion or re-cut of a Short, never a repeat of anything in
   `stories/ledger.yml` (Shorts and long videos share it). Stories with **people at the centre** and something
   visual happening that the 3D world can show. Well-known stories are fine (the Shorts' "fun facts" listicle test
   does not apply to long videos); told entirely our own way, never copying another channel's script or shots.
2. **Kind.** The plan's `kind` (it rotates by number: `rise`, `mystery`, `disaster`, `true-crime`, `what-if`,
   `heist-or-con`, `how-it-works`). Make that kind. Only if 3 brainstorm rounds find nothing that passes these rules,
   take the next kind in that list (never the kind of the previous long video) and say so in your summary.
   - `rise`: how a person, a company or a movement rose (and maybe fell), from the public record. Example: how a
     businessman became president.
   - `mystery`: a real unexplained or long-debated case (a disappearance, an object, a signal, a lost place): the
     evidence, then the main explanations, each attributed ("historians think", "the inquiry found"). Never invent a
     solution.
   - `disaster`: a real disaster or near-miss more than 1 year ago: what led to it, the people who responded, what
     changed afterwards.
   - `true-crime`: a real crime more than 1 year ago, told through the investigation or the trick behind it.
   - `what-if`: a real turning point told straight (chapters 1-2), then "But what if..." and the imagined
     consequences, always clearly said to be imagined. The title contains "What if"; the sources back the real part.
   - `heist-or-con`: a real heist, fraud or con more than 1 year ago: the plan, the people, how it came apart.
   - `how-it-works`: a real "how did they do it?" (a machine, a building, a rescue, an invention), told through the
     people who did it. The title contains "How".
3. **Trend check (10 minutes at most)**, as in the Shorts (WRITER.md section 4 item 0): web-search the news of the
   week, anniversaries this week and next (`on this day <month> <day>`), Google Trends and YouTube trending topics,
   upcoming holidays and big events, new films, series and games about real events. Note 3-5 themes and prefer a
   candidate that connects to one. A trend is a bonus, never a reason to break these rules.
4. **Facts.** Every fact is backed by **2 independent reliable sources** from different domains (encyclopedias,
   museums, universities, journals, archives, official records, major news outlets; Wikipedia counts as one source at
   most). Not listicles, forums, content farms, tabloids, blogs, social media or partisan outlets. Numbers, names and
   dates must match the sources; where they differ, say "about" and use the rounder figure. Search
   `<subject> myth` and `<subject> debunked`: a disputed point is told as disputed, or left out.
5. **Allowed**: politics and politicians (biographies, rises and falls, from the public record), business, living
   public figures, recent events, and disasters and crimes **more than 1 year old**.
6. **Banned**:
   - tragedies less than 1 year old, or still unfolding;
   - naming living private persons (victims, relatives, bystanders, ordinary witnesses): they get generic
     descriptions ("a cashier", "his neighbour");
   - gore or graphic violence, on screen or in words;
   - election-fraud claims ("the election was stolen") and voting information (how, when or where to vote);
   - health advice or financial advice;
   - crimes: say only the legal status (charged, convicted, acquitted, pending), never that someone "did it" beyond
     what a court found;
   - brand logos, game or film characters, and footage of real products on screen (our own cartoon world only).
7. **Living people.** Living public figures are allowed with NO review, so these rules are the only safety net. They
   apply to every living person named (the subject, partners, rivals, the accused, officials), not only the main one:
   - public record only; neutral tone: no opinions, no jokes at the person's expense, no loaded adjectives; both the
     rise and the controversies the record shows, in proportion;
   - contested or unproven matters are attributed ("he was accused of", "critics said", "according to the court"),
     never stated as fact; criminal matters only as their legal status;
   - no claims about elections being stolen, no voting information, no health claims, no claims about family members
     who are not public figures;
   - drawn as our generic toon character (no photo-likeness, no logos);
   - `meta.yml` lists them: `living_people: [names]` (`[]` when none), and the ledger entry lists the same names;
   - every narration line naming one ends with a source mark `<!-- src 1,3 -->`: at least 2 source numbers of the
     `## Sources` list, 2 different pages, each on `tools/sources_allowlist.yml`. Section 3 item 5 says how.

<!-- END OWNER-EDITABLE -->

## 3. Start run: the story and the script

Only for action `start`. The new folder is `long/<NNN>-<slug>/` with `<NNN>` = the plan's `number` (3 digits) and a
slug of 3-50 characters from `a-z 0-9 -` (e.g. `long/002-the-lost-colony`); the ledger id is `L<NNN>-<slug>`.
`long/001-napoleon-rise/` is the worked example of every file below: open each one before you write yours.

1. **Brainstorm** about 12 candidates of the plan's kind ("Topics and kinds"), connected to a trend where you can.
   Drop a candidate when `python tools/ledger.py check "<claim>" --topics <t1>,<t2>,<t3>` does not print `ok` (the
   same story as a ledger entry, banned, or 3+ shared topics), or when it breaks "Topics and kinds". Score the rest
   1-5: `strange`, `obscurity`, `people`, `visual`, `provable`; keep people >= 3 (the ledger checks it) and pick the
   best total: a story with enough events for 6 chapters and many places and people to show. Up to 3 rounds.
2. **Research** (about 30 minutes): read your sources and write the facts down, each with the numbers of 2 sources.
3. **The chapters.** 6 chapters (5-8 allowed), each **300-340 words** of narration (about 90-105 s of voice;
   L001 read 3.0-3.3 words/s), **1,900-2,050 words in all** (the whole video must be 8:00-12:00). Each chapter has a
   short title (2-6 words; it is shown as a title card and used for the YouTube chapter list).
   - **Chapter 1 is the hook**: the most surprising fact in the first 15 seconds (first 2-3 lines), then a promise of
     what the viewer will learn ("This is the story of..."), then the story begins.
   - Chapters 2 to K follow the story in order. End each chapter on a small open question or turn, so the viewer
     stays for the next one.
   - **The last chapter** pays off the hook and ends with ONE follow line ("Follow for the next one." or similar).
     No "like and subscribe" speech.
4. **Narration rules** (as WRITER.md section 5 items 3 and 4): numbers as words, **no digits**; commas and full
   stops, no em-dashes, ellipses or brackets; never describe what the viewer already sees. And:
   - **one sentence per line**, never a sentence split over 2 lines (source marks and the checks work per line);
   - a `what-if` says clearly where the real history ends ("But what if...").
5. **Living people** (skip when there are none). In `meta.yml` (section 4 item 3) each one is a name, or
   `{name: "Full Name", aliases: ["Nickname", "Other form"]}`. The checker (`tools/long_check.py`) folds case,
   accents and curly apostrophes and finds, in every narration line, the full name and each alias, the last word of
   each (without Jr / Sr / II..., whatever its length) and every other word of 4 or more letters of them. Every line it finds must END with
   `<!-- src a,b -->`:
   ```markdown
   In nineteen ninety-four, Jeff Bezos started selling books online from a rented garage. <!-- src 3,7 -->
   ```
   - `a,b` are numbers of the `## Sources` list in the long video's `SCRIPT.md`, 2 different pages, each on a domain of
     `tools/sources_allowlist.yml` (read it: Britannica, Wikipedia, the wire services, major newspapers, `.gov`...).
     A source not on that list can back other facts, but never a living-person line.
   - Aliases: list every other way the narration names the person (a nickname, a short form, a maiden name). The
     LAST word of the name and of each alias is found on its own whatever its length ("Jack Ma" flags every line with
     the word "ma"); other words of 3 letters or fewer are found only as part of the full name or alias.
   - A name part that is also an everyday word (Will Smith: "will"; Bill Gates: "bill", "gates"; Tim Cook: "cook")
     makes EVERY line with that word count as naming the person. Reword such lines ("is going to" instead of "will",
     "the invoice" instead of "the bill") or give them a valid mark too. An alias cannot switch a word off.
   - A living person named in a chapter title, a thumbnail line, or the `meta.yml` title or description needs at
     least one correctly marked narration line naming them.
   - No invisible characters (zero-width spaces...) and no non-Latin letters (Cyrillic or Greek look-alikes) anywhere
     in the narration, titles or description: type names in plain Latin letters.
6. **The video's `SCRIPT.md`** holds the facts and the sources, as `long/001-napoleon-rise/SCRIPT.md`:
   ```markdown
   # <Title> (long video L<NNN>)

   Kind: <kind>. Narration: one `SCRIPT.md` per chapter (`ch<N>/SCRIPT.md`); this file holds the facts and sources.
   Living people named: <names, or none>.

   ## Facts (as the sources state them; source numbers in brackets)

   1. <fact> [1][2]
   2. <fact> [2][3]

   ## Sources

   1. https://www.britannica.com/...
   2. https://en.wikipedia.org/wiki/...
   ```
   The `## Sources` list is `N. <url>`, numbered 1, 2, 3... without gaps, nothing else in that section (no text after
   it). Every fact has at least 2 numbers.
7. **Each chapter's `ch<N>/SCRIPT.md`**, as `long/001-napoleon-rise/ch1/SCRIPT.md`:
   ```markdown
   # Chapter <N>: <chapter title> (facts and sources: ../SCRIPT.md)

   <!-- narration -->
   <one sentence per line>
   <!-- /narration -->
   ```
   and `ch<N>/chapter.json` = `{"n": <N>, "title": "<chapter title>"}` (exactly the story.yml title).

## 4. Start run: voices, story.yml, meta.yml, ledger

1. **Voices.** For each chapter: `python tools/voice.py long/<NNN>-<slug>/ch<N>`. It writes `voice.wav` and
   `words.json` and prints words, seconds and words/s. A chapter voice must be 75-112 s; aim for 90-105 s. Too long
   or too short: edit that chapter's narration and re-run it. Then hand-check chapter 1's 5 punch words (the hook,
   the payoff of the hook) as WRITER.md section 6 item 2 says (`d=long/<NNN>-<slug>/ch1`). If `voice.py` fails with an
   espeak error, run `sudo apt-get install -y espeak-ng` once and retry.
2. **`story.yml`**, as `long/001-napoleon-rise/story.yml` (but never `posted:`):
   ```yaml
   title: "The Rise of Napoleon"
   kind: rise                       # the plan's kind
   chapters:
     - {n: 1, title: "The Boy Who Crowned Himself", seconds: 103.1}
     - {n: 2, title: "The Outsider at School", seconds: 103.0}
     # ... n = 1..K in order; seconds = last word end in its words.json + 1.5, rounded to 0.1
   thumbnail:
     chapter: 1
     frame: 470
     lines: ["HE CROWNED", "HIMSELF"]
   ```
   - The **thumbnail** is a frame of the rendered chapter `chapter` (usually 1) with 1-2 lines of big text on it.
     Choose the frame now: the word `s` of the hook's key image in `words.json` x 30, plus about 15. The chapter that
     codes it must make that frame a striking close or medium shot of the main character (section 6 item 7).
   - `lines`: 1-2 lines of at most 14 characters each (spaces count), in CAPITALS, a 3-6 word curiosity hook that
     tells the truth. Avoid lines made mostly of wide letters (W, M): they run off the frame. They are drawn at the
     upper left; the bottom 20 % of the frame is cut away.
3. **`meta.yml`**:
   ```yaml
   title: "How a Mocked Island Boy Crowned Himself Emperor | The Rise of Napoleon"
   description: |
     Two to four sentences about the story: the hook and what the viewer will learn.
   tags: [three, to, twelve, tags]
   sources:
     - <every URL of the ## Sources list, in order>
   living_people: []               # or [Name, {name: Name, aliases: [Alias]}]
   ```
   - `title`: at most 100 characters, a curiosity hook that tells the truth.
   - `description`: **no sources and no timestamps**: assembly adds the chapter list (`0:00 <title>`...) and the
     sources itself. Never write anything that looks like a time (`9:30`, `0:00`): the check rejects it. (L001's own
     description still carries a sources block: do not copy that.)
   - `tags`: 3-12. `sources`: at least 2. `living_people`: required, `[]` when none.
4. **Ledger entry**, appended at the end of `stories/ledger.yml` (existing entries are append-only):
   ```yaml
   - id: L<NNN>-<slug>
     claim: "One sentence: the story, as the sources state it."
     topics: [most, specific, first]
     sources:
       - https://first.example.org/page        # 2 or more, different domains
       - https://second.example.com/page
     scores: {strange: 4, obscurity: 2, people: 5, visual: 5, provable: 5}
     status: coded
     reason: ""
     video: long/<NNN>-<slug>
     date: "<YYYY-MM-DD from /tmp/ojl-date>"
     kind: <the story.yml kind>
     category: history                         # one word or hyphenated phrase
     living_people: []                         # the same names as meta.yml living_people (plain names, no aliases)
   ```
   `python tools/ledger.py validate` must print `ok`.

## 5. Start run: the shared cast and places

Every chapter is coded by a different run, so faces, clothes and places must come from one shared folder or the
chapters stop looking like one film. Read `long/001-napoleon-rise/shared/README.md` and `shared/cast.ts` first: copy
their structure.

1. `shared/cast.ts`: one preset per recurring person (`Char = { i, okey, o, scale, expr }`; `i` fixes the face, so
   one `i` per person for the whole video, also at other ages), generators for crowds (`soldier(v)`-style functions
   with a few variants), and the staging helpers `who()` / `put()`. Copy L001's helper code and types and replace the
   presets with your story's people, built from the engine `Outfit` fields (`src/engine/toon.ts`: hats, hair, coats,
   robes, props...). Give each main character a distinctive silhouette and colour that reads at a distance.
2. Places or props used by 2 or more chapters (a building, a ship, a vehicle, a skyline) go in their own
   `shared/<name>.ts` builders, each returning a `THREE.Group` in its own local frame (as L001's `notredame.ts` and
   `props.ts`; you may copy generic pieces of those, such as `horseCard` or `cannon`, when your story needs them).
   Places used by one chapter only are left to that chapter.
3. Imports in `shared/`: only engine modules `../../../src/engine/<module>`, the packages a Short may use
   (`docs/video-format.md` "Import sandbox"), and `./<file>`. The forbidden-token scan applies (WRITER.md section 7
   item 5).
4. `shared/README.md`: what each export looks like and how to use it, in tables, then a usage example and the
   gotchas, as L001's. The chapter runs read only this file, `story.yml`, the scripts and the words, so everything
   they need to know about the cast and places must be here: which preset to use in which chapter (ages, costumes),
   where each place's origin and front are, sizes.
5. Type-check `shared/` (no chapter imports it yet, so the normal `tsc` does not see it):
   ```bash
   printf '{ "extends": "%s/tsconfig.json", "include": ["%s/long/%s/shared/*.ts"] }\n' "$PWD" "$PWD" "<NNN>-<slug>" > /tmp/ojl-tsconfig.json
   npx tsc --noEmit -p /tmp/ojl-tsconfig.json
   ```
   It must print nothing. A broken `shared/` cannot be fixed later (chapter runs may not touch it).
6. Run `python tools/long_check.py long/<NNN>-<slug> --stage start` until it prints `ok <NNN>-<slug>`. It checks the
   folder layout, story.yml, the sources, meta.yml, the voices (75-112 s each, words matching the narration, total
   8:00-12:00), shared/ (imports, forbidden tokens, README), the living-people marks and the ledger's living_people.
7. Push: section 9, with `--still-mine start <NNN>`.

## 6. Chapter run: code one chapter

For action `code` (and the code part of `fix`). Your chapter is `long/<id>/ch<N>/` with the plan's id and chapter.

1. **Read first**: `long/<id>/story.yml`, `long/<id>/SCRIPT.md`, `long/<id>/shared/README.md`, your
   `ch<N>/SCRIPT.md` and `ch<N>/words.json`, and the other chapters' scripts (so the places and people stay
   consistent). Then the worked example: the `long/001-napoleon-rise/ch<M>/` chapter closest to yours in places and
   action (ch1 a cathedral interior and a harbour town; ch2 a school; ch3 a siege with artillery; ch4 a city street
   battle; ch5 ships, desert and an assembly hall; ch6 a coronation). Read its `Video.tsx`, `story.ts`, `world.ts`,
   `cast.ts`, its sets/places file, `audio.json` and `shots.json`. `docs/video-format.md` "Long videos", "Import
   sandbox", "`audio.json`" and "Engine modules" are the rules.
2. **Start from the example's code.** Copy its `Video.tsx` and `world.ts` into your chapter (the post chain, the sky,
   the light rig and the loop that binds cast places to cards are the same for every chapter), then write your own
   `story.ts` (TOTAL, SHOTS, cameras, crossfades, flashes, kicks, lens), your places file, `cast.ts` (who stands where
   per shot, from `../shared/cast`), `audio.json` and `shots.json`, as WRITER.md section 7 item 2 describes for a
   Short. Nothing of Napoleon may remain (code, comments, names): in your chapter `../shared/<file>` is your own
   video's shared folder, so use its exports, never L001's presets (`NAP_GENERAL`...), and rewrite the comments and the
   component name. Need a person or prop that `shared/` lacks?
   Build it in your chapter from the engine (spread a preset with a new `okey`), never by editing `shared/`.
3. **Length**: `Video.tsx` declares `export const FRAMES = <int>;` exactly once, equal to `TOTAL`, and
   `FRAMES = ceil((last word end in words.json + 1.5) * 30)`, give or take 15 (80-110 s). Everything is timed to
   `words.json`; all reactions land 0-3 frames before their word (WRITER.md section 7 item 4).
4. **Keep the viewer watching: a visual change every 6-12 seconds** (a cut, a new place, a new action, a camera move
   to a new framing), so 12-25 shots for a chapter. No static hold: every hold creeps. Mix wides, mediums and close-ups;
   show the people doing things; use the places of the story, never one location for minutes.
5. **Widescreen**: the look is the Shorts' (WRITER.md section 7 "Look values", "Look targets", "Gotchas" and
   "Readability traps" all apply), with these differences:
   - 1920x1080: three.js `fov` is vertical, so a Short's framing needs about 0.56x its fov in 16:9;
   - the phrase subtitles sit in the **bottom 20 %** of the frame (not at 74 % as in a Short): keep faces and the key
     action out of that band;
   - the first 3 seconds carry the "CHAPTER n / title" card: keep them a calm establishing shot;
   - engine pixel sizes are already right at 1920x1080 (`pxScale`); never scale them yourself.
6. **Pops (the lesson of L001's chapter 5).** The render's QA gate (`tools/qa_gate.py`) holds a chapter with more
   than 2 unplanned "pops": a frame that changes much more than its neighbours. A pose, costume, expression or prop
   that swaps from one frame to the next mid-shot is a pop. Ease every transition instead:
   - put an expression or costume swap behind a blink (L001 ch5 `cast.ts`: `bk()` shuts the eyes for 4 frames
     around the swap frame), or exactly on a cut frame;
   - animate pose changes over 6 or more frames; fade effect cards and objects in and out (or switch them on a cut);
   - list every deliberate change in `shots.json` `planned`: each in-shot camera cut as `[N, N]`, a deliberate
     switch as `[a, b]` (L001 ch5 lists `[995, 1003]`, `[1383, 1391]`, `[1686, 1694]`); impact kicks too;
   - ground planes never overlap a few cm apart (they flicker); props near a moving lens become blobs.
   For each swap, render the stills at frames F-1, F and F+1 (item 8) and look that nothing jumps.
7. **Thumbnail frame**: if your chapter is story.yml's `thumbnail.chapter`, frame `thumbnail.frame` must be a
   striking close or medium shot of the main character: the upper-left area clear for the text, nothing important in
   the bottom 20 % (it is cut away), no mid-blink. It must be below `FRAMES`.
8. **Self-check** (as WRITER.md section 8, with these commands):
   ```bash
   node scripts/gen-registry.mjs && npx tsc --noEmit
   GL=swangle REMOTION_TMP=/tmp/remotion-tmp COMPOSITION=ojl-<id>-ch<N> INPUT_PROPS='{"captions":false}' \
     node scripts/stills.mjs /tmp/oj-stills/<id>-ch<N>/s_ <f1>,<f2>,...,<f12> 0.5
   ```
   About 12 stills, one per key beat (from your `SHOTS`, all below `FRAMES`), plus the swap frames of item 6 and the
   thumbnail frame; 2 more without `INPUT_PROPS` and with the prefix `cap_` to see the subtitles and the title card.
   Look at every still (side-by-sides with references only if the refs repo is there). Fix what WRITER.md section 8
   item 4 lists, re-render the changed frames, repeat. Stop polishing at 2 hours 15 minutes.
9. `python tools/long_check.py long/<id> --stage chapter:<N>` must print `ok <id>` (the folder contract, FRAMES,
   words, shots.json, audio.json, imports, forbidden tokens). Fix and re-run until it does. Then `npx vitest run`
   must pass (Accept runs it on the merged tree; add `--testTimeout=60000` if it times out under load).
10. Push: section 9, with `--still-mine code <id> <N>` (a fix: `fix <id> <N>`).

## 7. Fix run: one held chapter

For action `fix`. Chapter `chapter` of `long/<id>` failed its render checks once; its reasons are in the plan
(`reasons`) and in `state/render-long/<id>.json`. A chapter held a second time drops the WHOLE video, so fix it for
real.

1. Read the reasons. Typical: pops at listed frames (item 6 of section 6), frozen frames (a hold without a creep),
   black or white frames, the mix (`audio.json`), the length. Read the chapter's code and section 6.
2. Change only the code files of `long/<id>/ch<N>/` (`.ts`, `.tsx`, `.json`; never `chapter.json`, `words.json`, the
   voice or the narration). A cause outside them (a broken voice, a bad `shared/` file) cannot be fixed: build around
   it inside the chapter.
3. Render stills of every frame the reasons name and its neighbours, then the self-check of section 6 items 8 and 9.
4. Push: section 9, with `--still-mine fix <id> <N>`.

## 8. Drop run

For action `drop`. In this run's branch, and nothing else:

1. In `stories/ledger.yml`, on the entry `L<id>`: set `status: dropped`, `reason: "<the plan's reason>: <the held
   reasons, short>"` and `video: ""`. Change no other field and no other entry.
2. `git rm -r -q long/<id>` (the whole folder).
3. `python tools/ledger.py validate` must print `ok`. Commit:
   `git add stories/ledger.yml && git commit -m "Drop long <id>: <short reason>"`.
4. Push: section 9, with `--still-mine drop <id>`. Then stop: a drop run does nothing else.

## 9. Push

1. Restore the registry (never committed), commit (a drop has committed already in section 8: skip the `git add`
   and `git commit` lines), and check the tree is clean:
   ```bash
   git checkout -- src/videos.generated.ts
   git add long/<NNN-slug> stories/
   git commit -m "<Start long L<NNN>-<slug>: <title> | Code long <id> ch<N>: <chapter title> | Fix long <id> ch<N>: <what>>"
   git status --short          # must print nothing (delete stray files: scratch work belongs in /tmp)
   git diff --name-only origin/main...HEAD    # only long/<NNN-slug>/... and stories/; never videos/
   ```
2. Rebase on main (**never merge**), check, re-check the plan, push:
   ```bash
   git fetch origin && git rebase origin/main
   python tools/accept_check.py origin/main HEAD      # must print "accepted: ..."
   python tools/today_long.py --still-mine <code <id> <N> | fix <id> <N> | start <NNN> | drop <id>>
   git push -u origin HEAD
   ```
   - A rebase conflict in `stories/ledger.yml` or `stories/banned.yml`: as WRITER.md section 9 item 2 (keep main's
     entries exactly, apply your change, append yours). Anywhere else: `git rebase --abort` and push nothing. (The
     ledger merges by union, so new entries on both sides usually do not conflict; `accept_check.py` still checks
     the result: if it reports a broken ledger entry, put main's entries back exactly and yours after them.)
   - `accept_check.py` problems: fix them, commit, re-run (within the budget).
   - `--still-mine` prints `not yours: ...` (exit 1): another run took the job (for a drop: another branch is still
     working on one of the video's chapters), or main changed. Push nothing and stop; your work is discarded. This is
     expected sometimes and is not an error.
   - Push once. If the push fails, retry it once; never force-push.
3. Push only work that passed. Out of budget, a check still failing, or `none` from the plan: push nothing, and
   finish with the summary.

## 10. After the push (what GitHub does; nothing for you)

Accept re-checks the branch with main's copy of the tools (paths, `long_check` at the right stage, the ledger, tsc,
tests, smoke stills of a coded chapter) and merges it into main. A coded or fixed chapter is then rendered by
`render-long.yml` (1920x1080, the QA gate); a pass goes to the `long-parts` release, a fail holds the chapter
(`state/render-long/<id>.json`) and a later run fixes it. When every chapter has passed, `assemble-long.yml` joins
them, adds the chapter timestamps, the sources and the thumbnail, and queues the video in `queue-long`;
`post-long.yml` posts it at 08:00 Manila.

## 11. Finish

1. Clean up: `rm -rf /tmp/remotion-tmp /tmp/oj-sheets /tmp/oj-stills`.
2. Print a summary:
   - the plan (action, id, chapter, kind, number, reason) and the branch you pushed (or why nothing was pushed);
   - for a start: the story (claim, title, kind; a kind fallback and why), the chapter titles and voice lengths,
     the living people named;
   - the checks run (`long_check`, `tsc`, `vitest`, `accept_check`, `--still-mine`) and their results;
   - how many stills rounds you made, and the elapsed time;
   - anything that failed in setup.
