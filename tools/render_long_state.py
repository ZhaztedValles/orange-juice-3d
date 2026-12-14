"""Long-video render state: state/render-long/<NNN-slug>.json =
{"chapters": {"<N>": {"status": "passed"|"held", "attempts": n, "reasons": [...], "updated": iso}},
 "status": "building"|"assembling"|"queued"|"dropped", "assembling_since": iso (once assembling)}.
Read by tools/accept_check.py (assembling / queued / dropped freeze the folder) and tools/today_long.py (a held chapter
with attempts >= 2 drops the video; one whose code on main is newer than `updated` waits for its render).

Usage:
  python tools/render_long_state.py [--state-dir state] [--long-dir long] chapter ID N passed|held
         [--reason TEXT ...] [--reasons-file F] [--out FILE]
      record one chapter render (render-long.yml finish). A hold adds 1 to attempts and keeps the reasons; a pass keeps
      the attempts count and clears the reasons. A video without status becomes `building`. When this pass makes every
      chapter of long/<ID>/story.yml passed and the video is building, its status becomes `assembling` (Accept freezes
      it) and the result says assemble: true - the caller dispatches assemble-long.yml once the state is saved. Nothing
      is written when long/<ID>/story.yml is missing (the hand-made sample, or a dropped video) or the video is no longer
      building (assembling, queued, dropped: a late or manual run changes nothing). Prints the result JSON
      {"id", "chapter", "recorded", "assemble", "state"} (and writes it to --out).
  python tools/render_long_state.py sweep [--now ISO]
      the backstop (render-long.yml on its schedule): from main as checked out (HEAD, fetch-depth 0), the running
      render-long / assemble-long runs (gh run list) and the queue-long release, print one line per dispatch to make:
      `chapter <NNN-slug>/ch<N>` (at most SWEEP_CAP) and `assemble <NNN-slug>`. Prints nothing when config.yml has
      `paused: true`, and exits 1 (nothing printed) when main or the render-long runs cannot be read.

The `chapter` command needs only the standard library for a hold (the render-failure job runs it with no pip install);
a pass reads story.yml with PyYAML. set_chapter(), all_passed() and sweep_plan() are pure or touch only state_dir.
"""
import argparse
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ID_RE = re.compile(r"\d{3}-[a-z0-9-]{3,50}", re.ASCII)       # same as accept_check's long folder ids
CH_RE = re.compile(r"[1-9]\d?", re.ASCII)
CHAPTER_STATUSES = ("passed", "held")
BUILDING = (None, "building")
FIX_ATTEMPTS = 2                        # today_long.FIX_ATTEMPTS: a chapter held twice drops the video, never re-rendered
SWEEP_CAP = 6                           # chapter dispatches per sweep
ASSEMBLE_AFTER = timedelta(hours=3)     # an assembling video with no queue-long video after this long: assemble again
ACTIVE_RUN = ("queued", "in_progress", "waiting", "pending", "requested")
RUN_TITLE = "render-long {}"            # render-long.yml's run-name for a chapter run (`render-long <id>/ch<N>`)


def _now(now=None):
    return now or datetime.now(timezone.utc)


def _iso(t):
    return t.isoformat(timespec="seconds")


def _when(x):
    """an aware datetime from an ISO time (naive = UTC), or None"""
    try:
        t = datetime.fromisoformat(str(x))
    except (TypeError, ValueError):
        return None
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def _check(vid, n):
    if not isinstance(vid, str) or not ID_RE.fullmatch(vid):
        raise ValueError(f"{vid!r} is not a long video id (<NNN-slug>)")
    if not CH_RE.fullmatch(str(n)):
        raise ValueError(f"{n!r} is not a chapter number")


def path_of(state_dir, vid):
    return Path(state_dir) / "render-long" / f"{vid}.json"


def load(state_dir, vid):
    """the video's state, or None when it has none; raises ValueError when it cannot be read"""
    p = path_of(state_dir, vid)
    if not p.is_file():
        return None
    st = json.loads(p.read_text(encoding="utf-8"))
    if not isinstance(st, dict) or not isinstance(st.get("chapters", {}), dict):
        raise ValueError(f"{p} is not a render-long state")
    return st


def save(state_dir, vid, st):
    p = path_of(state_dir, vid)
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(st, indent=1) + "\n")


def set_chapter(st, n, status, reasons=(), now=None):
    """a new state from `st` (None = no state yet) with chapter n passed or held; pure"""
    if status not in CHAPTER_STATUSES:
        raise ValueError(f"status must be one of {CHAPTER_STATUSES}, not {status!r}")
    if not CH_RE.fullmatch(str(n)):
        raise ValueError(f"{n!r} is not a chapter number")
    st = json.loads(json.dumps(st)) if st else {}
    chapters = st.setdefault("chapters", {})
    prev = chapters.get(str(n)) if isinstance(chapters.get(str(n)), dict) else {}
    try:
        attempts = int(prev.get("attempts", 0))
    except (TypeError, ValueError):
        attempts = 0
    attempts += 1 if status == "held" else 0
    chapters[str(n)] = {"status": status, "attempts": attempts, "reasons": list(reasons) if status == "held" else [],
                        "updated": _iso(_now(now))}
    st["chapters"] = dict(sorted(chapters.items(), key=lambda kv: int(kv[0]) if CH_RE.fullmatch(kv[0]) else 999))
    if st.get("status") is None:
        st["status"] = "building"
    return st


def story_chapters(story):
    """the chapter numbers of a parsed story.yml"""
    out = set()
    chapters = story.get("chapters") if isinstance(story, dict) else None
    for c in chapters if isinstance(chapters, list) else []:
        if isinstance(c, dict) and isinstance(c.get("n"), int) and not isinstance(c.get("n"), bool):
            out.add(c["n"])
    return sorted(out)


def all_passed(st, chapters):
    """True when the story has chapters and every one of them is passed in `st`"""
    chs = (st or {}).get("chapters") or {}
    return bool(chapters) and all(isinstance(chs.get(str(n)), dict) and chs[str(n)].get("status") == "passed"
                                  for n in chapters)


def record(state_dir, long_dir, vid, n, status, reasons=(), now=None):
    """write chapter n's result for long/<vid>; returns {"id", "chapter", "recorded", "assemble", "state"}"""
    _check(vid, n)
    n = int(n)
    out = {"id": vid, "chapter": n, "recorded": False, "assemble": False, "state": None}
    story_path = Path(long_dir) / vid / "story.yml"
    if not story_path.is_file():
        out["note"] = f"long/{vid}/story.yml is missing (sample or dropped video): nothing recorded"
        return out
    prev = load(state_dir, vid)
    if prev is not None and prev.get("status") not in BUILDING:
        out["note"] = f"long/{vid} is {prev.get('status')}, no longer building: nothing recorded"
        return out
    st = set_chapter(prev, n, status, reasons, now)
    if status == "passed" and st.get("status") in BUILDING:
        import yaml
        if all_passed(st, story_chapters(yaml.safe_load(story_path.read_text(encoding="utf-8")))):
            st["status"] = "assembling"
            st["assembling_since"] = _iso(_now(now))
            out["assemble"] = True
    save(state_dir, vid, st)
    out.update(recorded=True, state=st)
    return out


# ---------------------------------------------------------------- the sweep

def _active_titles(runs):
    return {r.get("displayTitle") for r in runs or [] if isinstance(r, dict) and r.get("status") in ACTIVE_RUN}


def sweep_plan(long_dirs, render_long, posted_long, code_times, runs, assemble_runs, queue_long_names, now=None,
               cap=SWEEP_CAP):
    """{"chapters": ["<id>/ch<N>", ...], "assemble": [id, ...]}; pure.
    long_dirs, render_long, posted_long, code_times: tools/today_long.load_base(); runs: render-long.yml's runs
    [{status, displayTitle}]; assemble_runs: assemble-long.yml's runs (None when they cannot be read: no assembly
    re-dispatch); queue_long_names: the queue-long asset names (None when unreadable: no assembly re-dispatch).
    A chapter is dispatched when its video is in progress (story.yml, not posted, status missing or building), it is in
    story.yml and coded (ch<N>/Video.tsx), no render-long run for it is queued or running, and it has no state entry,
    or it is held (fewer than FIX_ATTEMPTS) and its newest first-parent commit on main is later than the hold."""
    now = _now(now)
    posted_long = set(posted_long)
    titles = _active_titles(runs)
    chapters, assemble = [], []
    for fid in sorted(long_dirs):
        info = long_dirs[fid] or {}
        story = info.get("story")
        if not ID_RE.fullmatch(fid) or not isinstance(story, dict):
            continue
        if f"L{fid}" in posted_long or story.get("posted") is True:
            continue
        st = render_long.get(fid)
        if st is not None and (not isinstance(st, dict) or not isinstance(st.get("chapters", {}), dict)):
            continue                    # unreadable: leave it alone
        status = st.get("status") if st else None
        if status == "assembling":
            if assemble_runs is None or queue_long_names is None or f"L{fid}.mp4" in set(queue_long_names):
                continue
            since = _when(st.get("assembling_since")) or max(
                [t for t in (_when(c.get("updated")) for c in st["chapters"].values() if isinstance(c, dict)) if t],
                default=None)
            busy = any(fid in (t or "") for t in _active_titles(assemble_runs))
            if since is not None and now - since > ASSEMBLE_AFTER and not busy:
                assemble.append(fid)
            continue
        if status not in BUILDING:
            continue
        chs = (st or {}).get("chapters") or {}
        coded = set(info.get("coded") or ())
        for n in story_chapters(story):
            if n not in coded or RUN_TITLE.format(f"{fid}/ch{n}") in titles:
                continue
            c = chs.get(str(n))
            if c is None:
                due = True
            elif isinstance(c, dict) and c.get("status") == "held":
                try:
                    attempts = int(c.get("attempts", 0))
                except (TypeError, ValueError):
                    attempts = FIX_ATTEMPTS
                code, held_at = _when((code_times.get(fid) or {}).get(n)), _when(c.get("updated"))
                due = attempts < FIX_ATTEMPTS and code is not None and held_at is not None and code > held_at
            else:
                due = False
            if due and len(chapters) < cap:
                chapters.append(f"{fid}/ch{n}")
    return {"chapters": chapters, "assemble": assemble}


def _gh_runs(workflow, gh=None):
    """[{status, displayTitle}] of the workflow's recent runs; raises when gh fails"""
    gh = gh or (lambda *a: subprocess.run(["gh", *a], capture_output=True, text=True, check=True).stdout)
    return json.loads(gh("run", "list", "--workflow", workflow, "--limit", "200", "--json", "status,displayTitle"))


def sweep(repo=ROOT, now=None, gh=None, queue_names=None):
    """the sweep's dispatch lines; raises when main or the render-long runs cannot be read"""
    sys.path.insert(0, str(ROOT / "tools"))
    sys.path.insert(0, str(ROOT / "autopilot"))
    import today_long
    base = today_long.load_base(today_long.runner(repo), "HEAD")
    if base["paused"]:
        print("note: config.yml has paused: true, nothing dispatched", file=sys.stderr)
        return []
    runs = _gh_runs("render-long.yml", gh)
    try:
        aruns = _gh_runs("assemble-long.yml", gh)
    except Exception as e:  # noqa: BLE001 - missing workflow or gh error: no assembly re-dispatch this time
        print(f"note: cannot list the assemble-long runs ({' '.join(str(e).split())[:120]})", file=sys.stderr)
        aruns = None
    if queue_names is None:
        try:
            import today
            from store import LONG_TAG, get_store
            queue_names = today.queue_names(get_store(LONG_TAG), url=today.PUBLIC_RELEASE_LONG)
        except Exception as e:  # noqa: BLE001 - an unreadable queue only blocks the assembly backstop
            print(f"note: cannot read the queue-long release ({' '.join(str(e).split())[:120]})", file=sys.stderr)
            queue_names = None
    p = sweep_plan(base["long_dirs"], base["render_long"], base["posted_long"], base["code_times"], runs, aruns,
                   queue_names, now)
    return [f"chapter {c}" for c in p["chapters"]] + [f"assemble {v}" for v in p["assemble"]]


def main(argv):
    ap = argparse.ArgumentParser(description="state/render-long: record a chapter render, or plan the sweep")
    ap.add_argument("--state-dir", default=str(ROOT / "state"))
    ap.add_argument("--long-dir", default=str(ROOT / "long"))
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("chapter")
    c.add_argument("id")
    c.add_argument("n")
    c.add_argument("status", choices=CHAPTER_STATUSES)
    c.add_argument("--reason", action="append", default=[])
    c.add_argument("--reasons-file")
    c.add_argument("--out")
    s = sub.add_parser("sweep")
    s.add_argument("--now")
    a = ap.parse_args(argv)
    if a.cmd == "sweep":
        try:
            lines = sweep(now=_when(a.now) if a.now else None)
        except Exception as e:  # noqa: BLE001 - fail safe: no dispatch when anything cannot be read
            print(f"cannot sweep: {' '.join(str(e).split())[:300]}", file=sys.stderr)
            return 1
        for ln in lines:
            print(ln)
        return 0
    reasons = list(a.reason)
    if a.reasons_file:
        reasons += [l.strip() for l in Path(a.reasons_file).read_text(encoding="utf-8").splitlines() if l.strip()]
    try:
        out = record(a.state_dir, a.long_dir, a.id, a.n, a.status, reasons)
    except ValueError as e:
        print(e, file=sys.stderr)
        return 2
    text = json.dumps(out)
    if a.out:
        with open(a.out, "w", encoding="utf-8", newline="\n") as f:
            f.write(text + "\n")
    print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
