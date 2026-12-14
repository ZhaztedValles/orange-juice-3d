"""Daily queue health report: raises (or closes) one GitHub issue per alert.

Alerts (fixed issue titles; the open issue is updated, a new one is created when there is none, and it is closed with
a short comment when the condition clears):
  "Orange Juice: queue low"      queued videos < 2 x number of slots in config.yml
  "Orange Juice: writer silent"  no commit "Accept claude/..." on main in the last 36 h (never before the first one)
  "Orange Juice: videos held"    a video is held with attempts >= 2 (ids and reasons are listed)
Long videos (long/<NNN-slug>/, state/render-long, the queue-long release):
  "Orange Juice: long queue empty"       no unposted long video in queue-long, and the last long post was more than
                                         1 day ago (never before the first long post)
  "Orange Juice: long chapter held twice" a chapter of a long video being built is held with attempts >= 2 (the long
                                         writer drops that video on its next run)
  "Orange Juice: long video held"        a long video's render-long status is `held` (assemble-long found a problem -
                                         held at once -, its runs got stuck or lost 3 times, or its queue upload was
                                         lost); it waits for the owner (how to clear it is in the issue)
  "Orange Juice: long drop parked"       a writer branch that drops a long video was parked by Accept: until it is
                                         deleted or pushed again the long writer skips that video and it stays on main
The run summary also lists the long queue depth and every long video being made (chapters passed / held / retry).
A long check whose data cannot be read (the queue-long release, the writer branches) is reported in the summary and
leaves its issue as it is.

Usage: python tools/status.py [--alert]
Without --alert it only prints what it found. With --alert it also opens, updates and closes the issues (needs gh and
GH_TOKEN with issues: write). Run from the repo root, with the full git history of main checked out.
"""
import argparse
import json
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "autopilot"))
import render_state  # noqa: E402

LONG_EMPTY_AFTER = timedelta(days=1)

T_LOW = "Orange Juice: queue low"
T_SILENT = "Orange Juice: writer silent"
T_HELD = "Orange Juice: videos held"
T_LONG_EMPTY = "Orange Juice: long queue empty"
T_LONG_CH_HELD = "Orange Juice: long chapter held twice"
T_LONG_HELD = "Orange Juice: long video held"
T_LONG_PARKED = "Orange Juice: long drop parked"
TITLES = (T_LOW, T_SILENT, T_HELD, T_LONG_EMPTY, T_LONG_CH_HELD, T_LONG_HELD, T_LONG_PARKED)
SILENT_AFTER = timedelta(hours=36)
HELD_ATTEMPTS = 2
ACCEPT_PREFIX = "Accept claude/"


def alerts(queue_count, slots, last_accept, held, now, folders=None):
    """[(title, body)] for every alert that applies. Pure: no I/O.
    held = {id: render state}; last_accept = datetime of the newest accept commit, or None when there never was one.
    folders = the ids of the video folders on main: a held id with no folder was dropped, so it is not an alert (None
    skips that filter)."""
    out = []
    need = 2 * len(slots)
    if queue_count < need:
        out.append((T_LOW, f"Only {queue_count} video(s) are queued; at least {need} are wanted "
                           f"(2 days of videos at {len(slots)} post(s) a day).\n\n"
                           "The nightly writer needs to add videos, or check the render workflow."))
    if last_accept is not None and now - last_accept > SILENT_AFTER:
        hours = int((now - last_accept).total_seconds() // 3600)
        out.append((T_SILENT, f"No `{ACCEPT_PREFIX}...` branch has been accepted into main for {hours} hours "
                              f"(last one: {last_accept.isoformat(timespec='minutes')}).\n\n"
                              "The nightly writer may have stopped, or its branches are being rejected "
                              "(see the \"writer branch rejected\" issue)."))
    stuck = {v: s for v, s in sorted(held.items())
             if s.get("status") == "held" and s.get("attempts", 0) >= HELD_ATTEMPTS
             and (folders is None or v in folders)}
    if stuck:
        lines = ["These videos failed the render checks and are on hold (a hold ends when the video folder is "
                 "committed again):", ""]
        for v, s in stuck.items():
            lines.append(f"- **{v}** ({s.get('attempts')} attempts)")
            lines += [f"  - {r}" for r in s.get("reasons", [])]
        out.append((T_HELD, "\n".join(lines)))
    return out


def _attempts(c):
    try:
        return int(c.get("attempts", 0))
    except (TypeError, ValueError):
        return HELD_ATTEMPTS


def long_alerts(long_queued, last_long_post, render_long, stories, posted_long, parked_drops, now):
    """[(title, body)] for the long-video alerts. Pure: no I/O.
    long_queued = the number of unposted long videos in queue-long, None when it cannot be read (no queue alert);
    last_long_post = the newest state/posted-long posted_at, None when nothing was ever posted;
    render_long = {folder id: state/render-long JSON}; stories = {folder id: story.yml} of the long folders on main
    (a video whose folder is gone was dropped: no alert); posted_long = the posted L<NNN>-<slug> ids;
    parked_drops = [[branch, folder id]] of parked drop branches, None when the branches cannot be read."""
    out = []
    if long_queued == 0 and last_long_post is not None and now - last_long_post > LONG_EMPTY_AFTER:
        hours = int((now - last_long_post).total_seconds() // 3600)
        out.append((T_LONG_EMPTY, f"The `queue-long` release has no long video to post, and the last long video was "
                                  f"posted {hours} hours ago ({last_long_post.isoformat(timespec='minutes')}).\n\n"
                                  "The long writer (routine \"Orange Juice long writer\") may have stopped, its "
                                  "branches may be rejected (see the \"writer branch rejected\" issue), or chapters "
                                  "may be failing render (the other long alerts)."))
    live = {fid: render_long.get(fid) for fid, story in sorted(stories.items())
            if isinstance(story, dict) and story.get("posted") is not True and f"L{fid}" not in set(posted_long)}
    twice, held = [], []
    for fid, st in live.items():
        if not isinstance(st, dict):
            continue
        status = st.get("status")
        chs = st.get("chapters") if isinstance(st.get("chapters"), dict) else {}
        if status in (None, "building"):
            for n, c in sorted(chs.items(), key=lambda x: str(x[0]).zfill(3)):
                if isinstance(c, dict) and c.get("status") == "held" and _attempts(c) >= HELD_ATTEMPTS:
                    twice.append(f"- **{fid}** chapter {n} ({_attempts(c)} attempts)")
                    twice += [f"  - {r}" for r in c.get("reasons") or []]
        elif status == "held":
            held.append(f"- **{fid}** (`state/render-long/{fid}.json`)")
            held += [f"  - {r}" for r in st.get("reasons") or []]
    if twice:
        out.append((T_LONG_CH_HELD, "\n".join(
            ["These long-video chapters failed the render checks twice. The long writer drops the whole video on its "
             "next run (ledger entry `dropped`, folder removed) and starts a new one; nothing to do unless this issue "
             "stays open for more than a day (then see the \"long drop parked\" issue, or the long writer is not "
             "running).", ""] + twice)))
    if held:
        out.append((T_LONG_HELD, "\n".join(
            ["These long videos are held: every chapter passed, but the assembly found a problem (held at once; the "
             "reasons are also in the \"Long video <id> held at assembly\" issue, which you close yourself), its "
             "runs got stuck or lost 3 times, or the queue upload was lost. Nothing retries them; they wait for you "
             "(and they count toward the 2 long videos the writer keeps going, so 2 held videos stop new ones).",
             ""] + held +
            ["", "To clear one, edit its `state/render-long/<id>.json` on main:",
             "- `\"status\": \"building\"` (and delete `assemble_tries`, `assembling_since`, `held_at` and `reasons`) "
             "to try the assembly again: the next render-long sweep (every 2 hours) assembles it, if its chapter "
             "parts are still on the `long-parts` release; for a bad chapter part, also delete that chapter's "
             "entry under `chapters`, so the sweep renders it again;",
             "- `\"status\": \"dropped\"` to give it up: it is then never assembled, posted or changed again (you "
             "may also set its ledger entry to dropped)."])))
    if parked_drops:
        lines = [f"- `{b}` drops **{fid}**" for b, fid in parked_drops]
        out.append((T_LONG_PARKED, "\n".join(
            ["Accept parked these writer branches, which drop a long video. While a parked drop branch exists, the "
             "long writer skips that video (it never tries the drop again), so the video stays on main and never "
             "finishes.", ""] + lines +
            ["", "Read the reasons in the \"writer branch rejected\" issue, then delete the branch on GitHub: the "
             "next long-writer run drops the video again from a fresh branch."])))
    return out


def newest_long_post(posted_long):
    """the newest posted_at (aware datetime) of the state/posted-long records, or None"""
    times = []
    for r in posted_long.values():
        try:
            t_ = datetime.fromisoformat(str(r.get("posted_at")))
        except (AttributeError, TypeError, ValueError):
            continue
        times.append(t_ if t_.tzinfo else t_.replace(tzinfo=timezone.utc))
    return max(times) if times else None


def queued_ids(names):
    """ids of the queued videos: one per .mp4 asset (its .yml rides along; cleanup deletes both after posting)"""
    return [n[:-len(".mp4")] for n in names if n.endswith(".mp4")]


def queued_count(names):
    return len(queued_ids(names))


def newest_accept(log):
    """newest commit time from `git log --format=%cI<TAB>%s` text, for subjects starting with 'Accept claude/'"""
    times = []
    for line in log.splitlines():
        when, _, subject = line.partition("\t")
        if subject.startswith(ACCEPT_PREFIX):
            times.append(datetime.fromisoformat(when))
    return max(times) if times else None


def git_newest_accept(ref="HEAD"):
    r = subprocess.run(["git", "log", ref, "--format=%cI%x09%s", "--grep", f"^{ACCEPT_PREFIX}"],
                       cwd=ROOT, capture_output=True, text=True, check=True)
    return newest_accept(r.stdout)


def gh(*args):
    r = subprocess.run(["gh", *args], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"gh {' '.join(args[:3])} failed: {r.stderr.strip()[:300]}")
    return r.stdout


def open_issue(title):
    """number of the open issue with exactly this title, or None"""
    found = json.loads(gh("issue", "list", "--state", "open", "--search", f'"{title}" in:title',
                          "--json", "number,title"))
    nums = [i["number"] for i in found if i["title"] == title]
    return nums[0] if nums else None


def sync_issues(raised, unknown=()):
    """raise (create or update) every alert in `raised`, close the open issue of every other title except those in
    `unknown` (their data could not be read, so their issue stays as it is)"""
    bodies = dict(raised)
    for title in TITLES:
        if title in unknown and title not in bodies:
            continue
        if title in bodies:
            with tempfile.TemporaryDirectory() as d:
                f = Path(d) / "body.md"
                f.write_text(bodies[title], encoding="utf-8")
                subprocess.run(["bash", str(ROOT / "tools" / "upsert_issue.sh"), title, str(f)], check=True)
        else:
            num = open_issue(title)
            if num:
                gh("issue", "close", str(num), "--comment", "The condition has cleared, closing.")
                print(f"closed #{num}: {title}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--alert", action="store_true", help="open, update and close GitHub issues (default: print only)")
    a = ap.parse_args()
    import common
    from store import get_store
    cfg = common.load_config()
    count = queued_count(get_store().names())
    videos = ROOT / "videos"
    folders = {d.name for d in videos.iterdir() if d.is_dir()} if videos.is_dir() else set()
    now = datetime.now(timezone.utc)
    raised = alerts(count, cfg["slots"], git_newest_accept(), render_state.load(ROOT / "state"), now, folders)
    long_raised, unknown, lines = long_status(now)
    raised += long_raised
    common.summary("\n".join([f"Queue status\nqueued: {count}"] + lines +
                              [f"alerts: {', '.join(t for t, _ in raised) or 'none'}"]))
    if a.alert:
        sync_issues(raised, unknown)
    return 0


def long_status(now):
    """(long alerts, titles whose data could not be read, summary lines); never raises"""
    import common
    from store import LONG_TAG, get_store
    unknown, lines = set(), []
    posted_long = common.load_posted(long=True)
    try:
        names = get_store(LONG_TAG).names()
        long_queued = sum(1 for i in queued_ids(names) if i not in posted_long)
        lines.append(f"long queued: {long_queued}")
    except Exception as e:  # noqa: BLE001
        long_queued = None
        unknown.add(T_LONG_EMPTY)
        lines.append(f"long queued: unknown ({' '.join(str(e).split())[:200]})")
    stories, states = common.load_long_videos()
    made = common.long_progress(stories, states, posted_long)
    lines += [f"long in progress: {common.long_progress_line(p)}" for p in made] or ["long in progress: none"]
    try:
        import today_long
        parked = today_long.claims(ROOT)["parked_drops"]
        lines += [f"parked drop branch: {b} (drops long/{fid})" for b, fid in parked]
    except Exception as e:  # noqa: BLE001
        parked = None
        unknown.add(T_LONG_PARKED)
        lines.append(f"parked drop branches: unknown ({' '.join(str(e).split())[:200]})")
    raised = long_alerts(long_queued, newest_long_post(posted_long), states, stories, posted_long, parked, now)
    return raised, unknown, lines


if __name__ == "__main__":
    sys.exit(main())
