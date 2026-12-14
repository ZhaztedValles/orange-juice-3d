"""Long-video render state: state/render-long/<NNN-slug>.json =
{"chapters": {"<N>": {"status": "passed"|"held", "attempts": n, "reasons": [...], "updated": iso, "key": source key}
              | {"status": "retry", "infra": k, "attempts": n, "reasons": [...], "updated": iso, "key": source key}},
 "status": "building"|"assembling"|"queued"|"dropped"|"held", "assembling_since": iso (once assembling),
 "assemble_tries": n (backstop re-dispatches of assemble-long), "reasons": [...] (a held video)}.
Read by tools/accept_check.py (assembling / queued / dropped / held freeze the folder) and tools/today_long.py (a held
chapter with attempts >= 2 drops the video; one whose code on main is newer than `updated` waits for its render; a
held video is not in progress but still counts toward the start limit).

Usage:
  python tools/render_long_state.py [--state-dir state] [--long-dir long] chapter ID N passed|held|retry
         [--reason TEXT ...] [--reasons-file F] [--key KEY] [--out FILE]
      record one chapter render (render-long.yml). KEY identifies the code rendered: `<tree of long/<ID>/ch<N>>:<tree
      of long/<ID>/shared>` (git rev-parse of the rendered commit; `none` for a missing shared/). A chapter's `key` is
      that of its last content verdict (passed / held; a retry keeps the one before). A content verdict or a retry is
      ignored when the chapter's last record is a content verdict with the same key (two runs of the same code, e.g.
      Accept's dispatch and the sweep's, must not count a hold twice); a retry entry never blocks a later verdict. A hold (QA gate fail, broken mix, plan rejection) adds 1 to
      attempts and keeps the reasons; a pass keeps the attempts count and clears the reasons; a retry (infrastructure
      failure) keeps attempts and counts `infra`, and the 3rd in a row is a hold (see set_chapter). A video without status becomes `building`. When this pass makes every
      chapter of long/<ID>/story.yml passed and the video is building, its status becomes `assembling` (Accept freezes
      it) and the result says assemble: true - the caller dispatches assemble-long.yml once the state is saved. Nothing
      is written when long/<ID>/story.yml is missing (the hand-made sample, or a dropped video) or the video is no longer
      building (assembling, queued, dropped: a late or manual run changes nothing). Prints the result JSON
      {"id", "chapter", "recorded", "assemble", "state"} (and writes it to --out).
  python tools/render_long_state.py sweep [--now ISO]
      the backstop (render-long.yml on its schedule): from main as checked out (HEAD, fetch-depth 0), the running
      render-long / assemble-long runs (gh run list) and the queue-long release, print one line per dispatch to make:
      `chapter <NNN-slug>/ch<N>` (at most SWEEP_CAP), `assemble <NNN-slug>`, `hold <NNN-slug>` and
      `delete-part <L-id>-ch<N>.mp4` (an orphan part in long-parts: its folder is gone from main or its state is
      `dropped`; at most ORPHAN_CAP, none when long-parts cannot be listed). Prints nothing when config.yml has
      `paused: true`, and exits 1 (nothing printed) when main or the render-long runs cannot be read.
      `assemble <id>` is for a video `assembling` for over 3 h with no queue-long video and no assemble-long run, or a
      `building` video whose story chapters have all passed (self-healing). `hold <id>` is for a video `queued` for
      over 2 h (queued_at) with no L<id>.mp4 in queue-long, no posted-long marker and no assemble-long run (the
      upload was lost); nothing when queue-long or the assemble-long runs cannot be read.
  python tools/render_long_state.py [--state-dir state] hold-queued ID [--out FILE]
      the sweep's step for a `hold` line, re-checked on the state as it is (through tools/save_state.sh): still
      `queued` for over 2 h and no state/posted-long/L<ID>.json -> held with QUEUED_LOST_REASON; else skip.
      Prints {"id", "action": held|skip, "state"}.
  python tools/render_long_state.py [--state-dir state] [--long-dir long] assemble ID [--out FILE]
      the sweep's step before dispatching assemble-long for ID, re-checked on the state as it is (run it through
      tools/save_state.sh): building with every story chapter passed -> assembling (dispatch); assembling for over 3 h
      -> assemble_tries + 1 and a fresh assembling_since (dispatch), or, past ASSEMBLE_TRIES, the video becomes `held`
      with ASSEMBLE_REASON (no dispatch); anything else -> skip. Prints {"id", "action": dispatch|held|skip, "state"}.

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
CHAPTER_ID_RE = re.compile(r"^[0-9]{3}-[a-z0-9-]{3,50}/ch[1-9][0-9]?$", re.ASCII)   # the same in render-long.yml
CHAPTER_STATUSES = ("passed", "held", "retry")
INFRA_LIMIT = 3                         # infrastructure failures in a row that hold the chapter after all
INFRA_REASON = "render failed 3 times for infrastructure reasons (see the render-long runs)"
BUILDING = (None, "building")
FIX_ATTEMPTS = 2                        # today_long.FIX_ATTEMPTS: a chapter held twice drops the video, never re-rendered
SWEEP_CAP = 6                           # chapter dispatches per sweep
ASSEMBLE_AFTER = timedelta(hours=3)     # an assembling video with no queue-long video after this long: assemble again
ACTIVE_RUN = ("queued", "in_progress", "waiting", "pending", "requested")
ASSEMBLE_TRIES = 3                      # backstop re-dispatches of assemble-long before the video is held
ASSEMBLE_REASON = "assembly failed 3 times (see the assemble-long runs)"
QUEUED_AFTER = timedelta(hours=2)      # a queued video with no L<id>.mp4 in queue-long after this long: held
QUEUED_LOST_REASON = "queued but nothing in queue-long (assembly upload lost)"
ORPHAN_CAP = 12                         # orphan long-parts assets deleted per sweep
PART_RE = re.compile(r"L(\d{3}-[a-z0-9-]{3,50})-ch([1-9]\d?)\.mp4", re.ASCII)   # a long-parts asset
KEY_RE = re.compile(r"[0-9a-f]{7,64}:(?:[0-9a-f]{7,64}|none)", re.ASCII)   # <chapter tree>:<shared tree>
CONTENT = ("passed", "held")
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


def duplicate(st, n, key):
    """True when chapter n's last record in `st` is a content verdict (passed / held) with the same source `key`:
    another run rendered the same code, so its result must not be recorded again (no second attempt). A retry entry
    never blocks anything."""
    chs = (st or {}).get("chapters") if isinstance(st, dict) else None
    c = chs.get(str(n)) if isinstance(chs, dict) else None
    return bool(key) and isinstance(c, dict) and c.get("status") in CONTENT and c.get("key") == key


def set_chapter(st, n, status, reasons=(), now=None, key=None):
    """a new state from `st` (None = no state yet) with chapter n's result; pure. passed / held are content verdicts
    (held: attempts + 1 and the reasons; passed keeps attempts). retry is an infrastructure failure (a chunk job or
    finish crashed with no gate verdict): {"status": "retry", "infra": k, "attempts": unchanged, "updated"}, k counting
    the infrastructure failures since the last content verdict; the INFRA_LIMIT-th one holds the chapter instead
    (attempts + 1, INFRA_REASON), so a chapter that only ever crashes the renderer still reaches the writer.
    key (the rendered code, see record) is stored with a content verdict; a retry keeps the previous one."""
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
    if status == "retry":
        try:
            infra = int(prev.get("infra", 0)) if prev.get("status") == "retry" else 0
        except (TypeError, ValueError):
            infra = 0
        infra += 1
        if infra < INFRA_LIMIT:
            chapters[str(n)] = {"status": "retry", "infra": infra, "attempts": attempts, "reasons": list(reasons),
                                "updated": _iso(_now(now))}
            if prev.get("key"):
                chapters[str(n)]["key"] = prev["key"]
        else:
            status, reasons = "held", [INFRA_REASON]
    if status != "retry":
        attempts += 1 if status == "held" else 0
        chapters[str(n)] = {"status": status, "attempts": attempts,
                            "reasons": list(reasons) if status == "held" else [], "updated": _iso(_now(now))}
        if key:
            chapters[str(n)]["key"] = key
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


def record(state_dir, long_dir, vid, n, status, reasons=(), now=None, key=None):
    """write chapter n's result for long/<vid> (key: the code rendered, `<chapter tree>:<shared tree>`); returns {"id", "chapter",
    "recorded", "assemble", "state"}"""
    _check(vid, n)
    if key is not None and not KEY_RE.fullmatch(str(key)):
        raise ValueError(f"{key!r} is not a source key (<chapter tree>:<shared tree>)")
    if not CHAPTER_ID_RE.fullmatch(f"{vid}/ch{n}"):
        raise ValueError(f"{vid}/ch{n} is not a long chapter id")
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
    if duplicate(prev, n, key):
        out["note"] = (f"chapter {n} of long/{vid} already has a {prev['chapters'][str(n)]['status']} verdict for the "
                       f"same code ({key}): a second run of it, nothing recorded")
        out["state"] = prev
        return out
    st = set_chapter(prev, n, status, reasons, now, key)
    if status == "passed" and st.get("status") in BUILDING:
        import yaml
        if all_passed(st, story_chapters(yaml.safe_load(story_path.read_text(encoding="utf-8")))):
            st["status"] = "assembling"
            st["assembling_since"] = _iso(_now(now))
            out["assemble"] = True
    save(state_dir, vid, st)
    out.update(recorded=True, state=st)
    return out


def _assembling_since(st):
    return _when(st.get("assembling_since")) or max(
        [t for t in (_when(c.get("updated")) for c in (st.get("chapters") or {}).values() if isinstance(c, dict)) if t],
        default=None)


def assemble_step(st, chapters, now=None):
    """(new state, action dispatch|held|skip) for the sweep's `assemble` line, on the state as it is now; pure"""
    now = _now(now)
    if not isinstance(st, dict):
        return st, "skip"
    st = json.loads(json.dumps(st))
    status = st.get("status")
    if status in BUILDING:
        if not all_passed(st, chapters):
            return st, "skip"
        st.update(status="assembling", assembling_since=_iso(now))
        return st, "dispatch"
    if status != "assembling":
        return st, "skip"
    since = _assembling_since(st)
    if since is None or now - since <= ASSEMBLE_AFTER:
        return st, "skip"               # (re)started meanwhile: not stuck
    try:
        tries = int(st.get("assemble_tries", 0)) + 1
    except (TypeError, ValueError):
        tries = ASSEMBLE_TRIES + 1
    if tries > ASSEMBLE_TRIES:
        st.update(status="held", reasons=[ASSEMBLE_REASON], held_at=_iso(now))
        return st, "held"
    st.update(assemble_tries=tries, assembling_since=_iso(now))
    return st, "dispatch"


def assemble(state_dir, long_dir, vid, now=None):
    """apply assemble_step to state_dir's state of `vid`; returns {"id", "action", "state"}"""
    if not isinstance(vid, str) or not ID_RE.fullmatch(vid):
        raise ValueError(f"{vid!r} is not a long video id (<NNN-slug>)")
    story_path = Path(long_dir) / vid / "story.yml"
    st = load(state_dir, vid)
    if st is None or not story_path.is_file():
        return {"id": vid, "action": "skip", "state": st}
    import yaml
    new, action = assemble_step(st, story_chapters(yaml.safe_load(story_path.read_text(encoding="utf-8"))), now)
    if action != "skip":
        save(state_dir, vid, new)
    return {"id": vid, "action": action, "state": new}


# ---------------------------------------------------------------- the sweep

def _active_titles(runs):
    return {r.get("displayTitle") for r in runs or [] if isinstance(r, dict) and r.get("status") in ACTIVE_RUN}


def queued_lost_step(st, posted=False, now=None):
    """(new state, action held|skip) for the sweep's `hold` line, on the state as it is now; pure. A video `queued`
    (by assemble-long) for over QUEUED_AFTER, not posted, becomes held with QUEUED_LOST_REASON (the sweep saw no
    L<id>.mp4 in queue-long)."""
    now = _now(now)
    if not isinstance(st, dict) or st.get("status") != "queued" or posted:
        return st, "skip"
    since = _when(st.get("queued_at"))
    if since is None or now - since <= QUEUED_AFTER:
        return st, "skip"
    st = json.loads(json.dumps(st))
    st.update(status="held", reasons=[QUEUED_LOST_REASON], held_at=_iso(now))
    return st, "held"


def hold_queued(state_dir, vid, now=None):
    """apply queued_lost_step to state_dir's state of `vid` (posted = a state/posted-long/L<vid>.json marker);
    returns {"id", "action", "state"}"""
    if not isinstance(vid, str) or not ID_RE.fullmatch(vid):
        raise ValueError(f"{vid!r} is not a long video id (<NNN-slug>)")
    st = load(state_dir, vid)
    posted = (Path(state_dir) / "posted-long" / f"L{vid}.json").is_file()
    new, action = queued_lost_step(st, posted, now)
    if action != "skip":
        save(state_dir, vid, new)
    return {"id": vid, "action": action, "state": new}


def sweep_plan(long_dirs, render_long, posted_long, code_times, runs, assemble_runs, queue_long_names, now=None,
               cap=SWEEP_CAP):
    """{"chapters": ["<id>/ch<N>", ...], "assemble": [id, ...], "held": [id, ...]}; pure.
    long_dirs, render_long, posted_long, code_times: tools/today_long.load_base(); runs: render-long.yml's runs
    [{status, displayTitle}]; assemble_runs: assemble-long.yml's runs (None when they cannot be read: no assembly
    re-dispatch); queue_long_names: the queue-long asset names (None when unreadable: no assembly re-dispatch).
    A chapter is dispatched when its video is in progress (story.yml, not posted, status missing or building), it is in
    story.yml and coded (ch<N>/Video.tsx), no render-long run for it is queued or running, and it has no state entry,
    it is `retry` (an infrastructure failure), or it is held (fewer than FIX_ATTEMPTS) and its newest first-parent
    commit on main is later than the hold.
    held: a video `queued` for over QUEUED_AFTER (queued_at) with no L<id>.mp4 in queue-long, no posted-long marker
    and no assemble-long run queued or running (its upload was lost); nothing when the queue or the runs cannot be
    read."""
    now = _now(now)
    posted_long = set(posted_long)
    titles = _active_titles(runs)
    chapters, assemble, held = [], [], []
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
        if status == "queued":
            if assemble_runs is None or queue_long_names is None or f"L{fid}.mp4" in set(queue_long_names):
                continue
            busy = any(fid in (t or "") for t in _active_titles(assemble_runs))
            if not busy and queued_lost_step(st, False, now)[1] == "held":
                held.append(fid)
            continue
        if status == "assembling":
            if assemble_runs is None or queue_long_names is None or f"L{fid}.mp4" in set(queue_long_names):
                continue
            since = _assembling_since(st)
            busy = any(fid in (t or "") for t in _active_titles(assemble_runs))
            if since is not None and now - since > ASSEMBLE_AFTER and not busy:
                assemble.append(fid)
            continue
        if status not in BUILDING:
            continue
        if st and all_passed(st, story_chapters(story)):
            assemble.append(fid)        # every chapter passed but never turned assembling: self-heal
            continue
        chs = (st or {}).get("chapters") or {}
        coded = set(info.get("coded") or ())
        for n in story_chapters(story):
            if n not in coded or RUN_TITLE.format(f"{fid}/ch{n}") in titles:
                continue
            c = chs.get(str(n))
            if c is None or (isinstance(c, dict) and c.get("status") == "retry"):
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
            if due and len(chapters) < cap and CHAPTER_ID_RE.fullmatch(f"{fid}/ch{n}"):
                chapters.append(f"{fid}/ch{n}")
    return {"chapters": chapters, "assemble": assemble, "held": held}


def orphan_parts(long_dirs, render_long, part_names, cap=ORPHAN_CAP):
    """the long-parts assets L<id>-ch<N>.mp4 to delete (at most `cap`, sorted); pure. An asset is an orphan when
    long/<id>/ is no longer on main (a dropped and deleted video) or its render state is `dropped`. part_names = the
    asset names, None when the release cannot be listed (then nothing)."""
    if part_names is None:
        return []
    out = []
    for name in sorted(set(part_names)):
        m = PART_RE.fullmatch(name) if isinstance(name, str) else None
        if not m:
            continue
        fid, st = m.group(1), render_long.get(m.group(1))
        if fid not in long_dirs or (isinstance(st, dict) and st.get("status") == "dropped"):
            out.append(name)
    return out[:cap]


def _gh_parts(gh=None):
    """the asset names of the long-parts release; raises when gh fails or the release is missing"""
    gh = gh or (lambda *a: subprocess.run(["gh", *a], capture_output=True, text=True, check=True).stdout)
    assets = json.loads(gh("release", "view", "long-parts", "--json", "assets"))["assets"]
    return [a["name"] for a in assets]


def _gh_runs(workflow, gh=None):
    """[{status, displayTitle}] of the workflow's recent runs; raises when gh fails"""
    gh = gh or (lambda *a: subprocess.run(["gh", *a], capture_output=True, text=True, check=True).stdout)
    return json.loads(gh("run", "list", "--workflow", workflow, "--limit", "200", "--json", "status,displayTitle"))


def sweep(repo=ROOT, now=None, gh=None, queue_names=None, part_names=None):
    """the sweep's dispatch lines; raises when main or the render-long runs cannot be read. part_names: the long-parts
    assets (default: listed with gh; when that fails, no orphan is deleted)"""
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
    if part_names is None:
        try:
            part_names = _gh_parts(gh)
        except Exception as e:  # noqa: BLE001 - an unreadable long-parts release: no orphan deleted this time
            print(f"note: cannot list the long-parts release ({' '.join(str(e).split())[:120]})", file=sys.stderr)
            part_names = None
    p = sweep_plan(base["long_dirs"], base["render_long"], base["posted_long"], base["code_times"], runs, aruns,
                   queue_names, now)
    return ([f"chapter {c}" for c in p["chapters"]] + [f"assemble {v}" for v in p["assemble"]]
            + [f"hold {v}" for v in p["held"]]
            + [f"delete-part {n}" for n in orphan_parts(base["long_dirs"], base["render_long"], part_names)])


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
    c.add_argument("--key", help="the code rendered: <tree of ch<N>>:<tree of shared/> (git rev-parse)")
    c.add_argument("--out")
    s = sub.add_parser("sweep")
    s.add_argument("--now")
    m = sub.add_parser("assemble")
    m.add_argument("id")
    m.add_argument("--out")
    h = sub.add_parser("hold-queued")
    h.add_argument("id")
    h.add_argument("--out")
    a = ap.parse_args(argv)
    if a.cmd == "hold-queued":
        try:
            out = hold_queued(a.state_dir, a.id)
        except ValueError as e:
            print(e, file=sys.stderr)
            return 2
        _emit(out, a.out)
        return 0
    if a.cmd == "assemble":
        try:
            out = assemble(a.state_dir, a.long_dir, a.id)
        except ValueError as e:
            print(e, file=sys.stderr)
            return 2
        _emit(out, a.out)
        return 0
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
        out = record(a.state_dir, a.long_dir, a.id, a.n, a.status, reasons, key=a.key or None)
    except ValueError as e:
        print(e, file=sys.stderr)
        return 2
    _emit(out, a.out)
    return 0


def _emit(out, path):
    text = json.dumps(out)
    if path:
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text + "\n")
    print(text)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
