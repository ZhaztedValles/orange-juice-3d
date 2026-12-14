# The Orange Juice long-video writer (Claude routine)

The long videos (about 10 minutes, 16:9, one a day) are made by a second scheduled Claude Code routine on the owner's
personal Claude account, next to the Shorts writer (`docs/WRITER-SETUP.md`). Each run does one job: it starts a new
long video (story, script, voices, shared cast), codes one of its 6 chapters, fixes a held chapter, or drops a
broken video. A new long video takes about 7 runs, so about a day. If the routine is ever deleted, recreate it with
exactly these values.

| Setting | Value |
|---|---|
| Name | `Orange Juice long writer` |
| Repositories | `ZhaztedValles/orange-juice-3d` and `ZhaztedValles/orange-juice-refs` (the same as the Shorts writer; the refs repo is optional for this routine) |
| Environment | **The same cloud environment as the Shorts writer** (Network access **Full**, `HF_HOME=/opt/hf-cache`, setup script [`docs/writer-env-setup.sh`](writer-env-setup.sh)). Nothing new to set up. |
| Schedule | **Every 2 hours** |
| Prompt | `Follow LONG-WRITER.md in the orange-juice-3d repository exactly.` |
| Tools | Web search **on** |
| GitHub access | Push to `claude/*` branches (the default restriction) |

Create it at claude.ai/code → **Routines** → **New routine** → fill in the values above → **Create**.

Runs can overlap (a run may take up to 2.5 hours). That is expected: `tools/today_long.py` reads the open writer
branches and gives consecutive runs different "slots" (from the UTC hour): slot 0 takes the odd chapters and alone
starts or drops a video, slot 1 takes the even chapters, so two runs do not take the same job, and `--still-mine`
stops the second one if they ever do. A run with nothing to do stops at once without a branch.

## The daily post: cron-job.org "Orange Juice long post"

The finished long videos wait in the `queue-long` release and are posted by `.github/workflows/post-long.yml`. Create
a second job at **cron-job.org**, next to "Orange Juice post" (`docs/CHANNEL-SETUP.md` step 5), with:

- **Name:** `Orange Juice long post`
- **Schedule:** every day at **08:00**, time zone **Asia/Manila** (`long_slots` in `config.yml`).
- **URL:** `https://api.github.com/repos/ZhaztedValles/orange-juice-3d/actions/workflows/post-long.yml/dispatches`
- **Request method:** POST
- **Request body:** `{"ref":"main","inputs":{"dry_run":"false"}}`
- **Headers:** the same ones as the "Orange Juice post" job (copy them; the token needs **Actions: Read and write** on
  `orange-juice-3d`).

GitHub also runs `post-long.yml` at 08:05 Manila as a backup; a long video is posted at most once per slot. Custom
thumbnails need the channel to be phone-verified (one time, in YouTube Studio).

## What happens to a long video

1. **Start run**: the routine picks a new true story of the next kind (rise, mystery, disaster, true-crime, what-if,
   heist-or-con, how-it-works, in turn), fact-checks it, writes 6 chapters of narration, records the voices, builds
   the shared cast and places, and pushes `long/<NNN>-<slug>/`. Accept checks it (`tools/long_check.py`) and merges it.
2. **Chapter runs**: each later run codes one chapter; Accept merges it and `render-long.yml` renders it (QA gate: a
   chapter that fails is "held"; the next run fixes it once; a chapter held twice drops the whole video and a new one
   is started).
3. When all chapters have passed, `assemble-long.yml` joins them, adds the chapter timestamps, the sources and the
   thumbnail, and puts `L<NNN>-<slug>.mp4/.yml/.jpg` in `queue-long`.
4. At 08:00 Manila, cron-job.org starts `post-long.yml`, which uploads the next queued long video.

The routine keeps at most 2 long videos queued or in the making.

## The daily report and alerts

Every day at 9:00 AM Manila the **queue-report** workflow lists the long queue and every long video being made
(chapters passed / held / retry) in its run summary, and opens a GitHub issue (you get an email) when:

- **Orange Juice: long queue empty** - nothing is queued in `queue-long` and the last long video was posted more than
  a day ago.
- **Orange Juice: long chapter held twice** - a chapter failed the render checks twice. The routine drops that video
  itself on its next run; nothing to do unless the issue stays open.
- **Orange Juice: long video held** - every chapter passed but the assembly found a problem (a bad chapter part,
  length, loudness, thumbnail or upload: held at once, with the reasons in a "Long video <id> held at assembly"
  issue), or an assembly run got stuck or lost 3 times in a row, or its queue upload was lost. Nothing retries it:
  see "Clearing a held video" below.
- **Orange Juice: long drop parked** - Accept rejected ("parked") a branch that drops a long video. While that branch
  exists, the routine never tries the drop again and the video sits on main forever. Read the reasons in the
  "Orange Juice: writer branch rejected" issue, then delete the branch on GitHub; the next run drops the video from a
  fresh branch.

Each of these issues closes by itself once the problem is gone. One more issue does NOT close by itself:

- **Long video <id> held at assembly** - opened (or updated) by `assemble-long.yml` with the reasons the video was
  held. Clear the video (below), then close the issue yourself.

The "long queue empty" alert fires every day until the first new long video is queued; that's expected.

## Clearing a held video or chapter

The render state of a long video is `state/render-long/<NNN-slug>.json` on `main` (edit it on GitHub: open the file,
the pencil icon, commit to `main`). It looks like:

```json
{"chapters": {"1": {"status": "passed", "attempts": 0, "reasons": [], "updated": "..."},
              "3": {"status": "held", "attempts": 1, "reasons": ["..."], "updated": "..."}},
 "status": "held", "reasons": ["assembly failed 3 times (see the assemble-long runs)"], "assemble_tries": 3}
```

- **A held video** (`"status": "held"`): read the "Long video <id> held at assembly" issue (if there is one) and
  the failed `assemble-long` runs in the Actions tab first. A problem the assembly found (a part, the length, the
  loudness, the thumbnail, an upload) holds the video at once; only runs that got stuck or lost count toward the 3
  tries. Then set
  - `"status": "building"` and delete `assemble_tries`, `assembling_since`, `held_at` and the top-level `reasons`, to
    try the assembly again: the render-long sweep (every 2 hours) assembles it, as long as its chapter parts are still
    on the `long-parts` release. The same problem holds it again (at once, or after 3 stuck runs).
  - **a bad chapter part** (the issue names a chapter's length, size, frame rate, audio or loudness): also delete that
    chapter's entry under `chapters` (e.g. the whole `"3": {...}`), with `"status": "building"` as above. The sweep
    renders that chapter again, and the assembly follows once every chapter has passed.
  - or `"status": "dropped"`, to give it up: it is never assembled, posted or changed again, and it no longer counts
    toward the 2 videos the routine keeps going. (You may also set its ledger entry in `stories/ledger.yml` to
    `status: dropped` with a `reason`; the routine never reuses its number either way.)
  Held videos count toward that limit of 2, so 2 held videos stop new long videos until you clear one.
- **To re-render a chapter whose code has not changed**, delete that chapter's entry under `chapters` first: a render
  of unchanged code (a bare `render-long` dispatch) records nothing, because a verdict for the same code is kept.
- **A held chapter** (`"status": "held"` inside `chapters`) needs nothing: the routine fixes it once, then drops the
  video if it fails again. To give the whole video up sooner, set the top-level `"status": "dropped"`.

## Pausing

- `paused: true` in `config.yml` stops everything: both writer routines stop at their first step and push nothing,
  no video is posted (Shorts or long), and the long render sweep dispatches nothing. (A branch pushed just before the
  pause may still be accepted and rendered.)
- To stop only the long videos, pause the routine itself (claude.ai/code → Routines → Orange Juice long writer →
  pause). To stop only the long posts, disable the `post-long` workflow (GitHub → Actions → post-long → the `...`
  menu → Disable workflow): that stops both the cron-job.org dispatch and the 08:05 backup. Enable it again to resume.
