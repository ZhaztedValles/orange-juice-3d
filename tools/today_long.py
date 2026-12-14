"""What this run of the long writer does: drop, fix, code a chapter, start a new long video, or nothing.

Usage: python tools/today_long.py [--json]
Run from the repo root, on a fresh checkout of main, BEFORE committing anything. Prints a short summary that ends with
the exact next steps (or the plan as JSON with --json). It reads long/, state/render-long, state/posted-long,
stories/ledger.yml, the `queue-long` release asset names (like tools/today.py reads `queue`; OJ_LOCAL_QUEUE overrides
it, see autopilot/store.py), and the unmerged writer branches on origin (claims, below).

The order (spec "What each long-writer run does"); within a step the lowest folder id, then the lowest chapter, wins:
  0. drop  a video in progress with a chapter held twice (attempts >= 2), or held and not re-rendered for 3 days
           (the Shorts' STALE_AFTER rule: a fix that never merges would otherwise hold the line forever): the run sets
           the video's ledger entry to `dropped` with a reason, deletes the whole folder long/<id>/, and commits only
           that, in its own branch (Accept allows a whole-folder delete when the ledger entry turns `dropped`).
           Drop comes FIRST: it is quick and frees a place in the line, so step 3 can start the replacement sooner.
           A video already being dropped on an unmerged branch is skipped.
  1. fix   a held chapter with fewer than 2 attempts, not claimed: change only that chapter's code.
  2. code  the lowest chapter without ch<N>/Video.tsx of a video in progress, not claimed.
  3. start fewer than 2 long videos queued or in progress, and no unmerged branch starting one: number = the highest
           long number on main, on the branches, in the ledger and in the posted markers + 1 (a dropped video's
           number is never reused), kind = LONG_KINDS[(number - 1) % 7].
  4. none
"In progress": a long/<NNN-slug>/ folder on main with a story.yml, not posted (no state/posted-long/L<id>.json, no
`posted: true`), whose state/render-long/<id>.json status is missing or `building`. For step 3 "queued or in
progress" counts every long video that is not posted and not dropped: the folders in progress, the folders that are
`assembling` or `queued` (or whose story.yml / render state cannot be read: fail safe), and the queue-long videos
(<L-id>.mp4) not yet posted. When the queue-long release cannot be read, nothing is started.

Claims (runs every 2 h can overlap): every writer branch on origin (refs/heads/claude/*, not claude/smoke-*; as
tools/accept_check.py finds them), except one that Accept parked at its current sha (state/accept/<slug>.json: it never
merges until pushed again), is fetched and diffed against HEAD (`git diff HEAD...<branch>`). A branch that changes
chapter code (ch<N>/<file>.ts|tsx|json, not chapter.json / words.json) of a folder on main claims that chapter; one
that adds long/<id>/story.yml claims a start (and its number counts for numbering); one that deletes long/<id>/story.yml
claims a drop of that video. When the claims cannot be read (ls-remote, fetch or a merge base fails), the plan is
`none` with that reason: doing nothing is safe, a duplicate is not.

plan() is pure; claims() and the loaders do the I/O.
"""
import argparse
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "autopilot"))
import accept_check  # noqa: E402
import today  # noqa: E402
from ledger import LONG_KINDS  # noqa: E402

FIX_ATTEMPTS = 2            # a chapter held this many times drops the whole long video
MAX_ACTIVE = 2              # start a new long video only while fewer than this many are queued or in progress
FOLDER_RE = re.compile(r"(\d{3})-[a-z0-9-]{3,50}", re.ASCII)
LONG_ID_RE = re.compile(r"L(\d{3})-[a-z0-9-]+", re.ASCII)
CODED_RE = re.compile(r"ch([1-9]\d?)", re.ASCII)
IN_PROGRESS = (None, "building")
NOT_ACTIVE = ("dropped",)


def _num(x, rx):
    """the number of `x` when it fully matches `rx` (group 1), else None"""
    m = rx.fullmatch(x) if isinstance(x, str) else None
    return int(m.group(1)) if m else None


def _chapter_numbers(story):
    out = set()
    for c in story.get("chapters") or []:
        if isinstance(c, dict) and isinstance(c.get("n"), int) and not isinstance(c.get("n"), bool):
            out.add(c["n"])
    return sorted(out)


def _posted(fid, info, posted_long):
    story = info.get("story")
    return f"L{fid}" in posted_long or (isinstance(story, dict) and story.get("posted") is True)


def _status(st):
    """the render-long status: None (nothing rendered), a status string, or "unreadable" """
    if st is None:
        return None
    if not isinstance(st, dict) or not isinstance(st.get("chapters", {}), dict):
        return "unreadable"
    return st.get("status")


def _result(action, reason, number, kind, vid=None, chapter=None, **extra):
    out = {"action": action, "id": vid, "chapter": chapter, "kind": kind, "number": number, "reason": reason}
    out.update(extra)
    out["steps"] = steps(out)
    return out


def plan(long_dirs, render_long_state, queue_long_names, posted_long, claims, now=None, ledger_ids=()) -> dict:
    """This run's plan. Pure: no I/O.
    long_dirs = {folder id: {"story": dict (story.yml), None (no story.yml: ignored, like long/000-sample) or a str
    (why it cannot be read), "coded": {chapter numbers with ch<N>/Video.tsx}}} of the folders on main;
    render_long_state = {folder id: state/render-long JSON (anything not a dict = unreadable)};
    queue_long_names = the queue-long asset names, or None when they cannot be read;
    posted_long = the L<NNN>-<slug> ids with a state/posted-long marker;
    claims = claims() (or {"error": why} when they cannot be read); ledger_ids = every ledger id (for numbering).
    Returns {action: drop|fix|code|start|none, id, chapter, kind, number, reason, steps (+ held reasons)}: `number`
    and, for start/none, `kind` are those of the next new long video; for drop/fix/code `kind` is the video's own."""
    now = now or datetime.now(timezone.utc)
    claims = claims or {}
    posted_long = set(posted_long)
    nums = [_num(x, FOLDER_RE) for x in long_dirs] + [x for x in claims.get("numbers") or [] if isinstance(x, int)]
    nums += [_num(x, LONG_ID_RE) for x in list(ledger_ids) + list(posted_long)
             + [n.rsplit(".", 1)[0] for n in (queue_long_names or [])]]     # Shorts ids (NNN-slug) never count
    number = max([n for n in nums if n is not None], default=0) + 1
    next_kind = LONG_KINDS[(number - 1) % len(LONG_KINDS)]
    if claims.get("error"):
        return _result("none", f"cannot read the claims of the open writer branches ({claims['error']}); doing "
                               f"nothing rather than risk a duplicate", number, next_kind)
    claimed = {k: set(v) for k, v in (claims.get("chapters") or {}).items()}
    dropping = set(claims.get("drops") or ())
    starting = sorted(claims.get("starts") or ())

    active, progress = set(), []
    for fid in sorted(long_dirs):
        info = long_dirs[fid] or {}
        story = info.get("story")
        if story is None or not FOLDER_RE.fullmatch(fid) or _posted(fid, info, posted_long) or fid in dropping:
            continue
        status = _status(render_long_state.get(fid))
        if status in NOT_ACTIVE:
            continue
        active.add(f"L{fid}")
        if isinstance(story, dict) and status in IN_PROGRESS:
            progress.append(fid)

    def kind_of(fid):
        k = long_dirs[fid]["story"].get("kind")
        return k if isinstance(k, str) else None

    def held(fid):
        """[(n, chapter state)] of the held chapters, lowest first"""
        chs = (render_long_state.get(fid) or {}).get("chapters") or {}
        out = []
        for n, c in chs.items():
            if isinstance(c, dict) and c.get("status") == "held" and re.fullmatch(r"[1-9]\d?", str(n), re.ASCII):
                out.append((int(n), c))
        return sorted(out, key=lambda x: x[0])

    def attempts(c):
        try:
            return int(c.get("attempts", 0))
        except (TypeError, ValueError):
            return FIX_ATTEMPTS         # unreadable: treat as used up

    # 0. drop
    for fid in progress:
        for n, c in held(fid):
            if attempts(c) >= FIX_ATTEMPTS or today._stale(c, now):
                why = (f"chapter {n} was held {attempts(c)} times" if attempts(c) >= FIX_ATTEMPTS
                       else f"chapter {n} has been held without a new render for over {today.STALE_AFTER.days} days")
                return _result("drop", why, number, kind_of(fid), fid, n, reasons=list(c.get("reasons") or []))
    # 1. fix
    for fid in progress:
        for n, c in held(fid):
            if n not in claimed.get(fid, set()):
                return _result("fix", f"chapter {n} is held ({attempts(c)} attempt(s)) and no open branch is fixing it",
                               number, kind_of(fid), fid, n, reasons=list(c.get("reasons") or []))
    # 2. code
    for fid in progress:
        info = long_dirs[fid]
        todo = [n for n in _chapter_numbers(info["story"])
                if n not in set(info.get("coded") or ()) and n not in claimed.get(fid, set())]
        if todo:
            return _result("code", f"chapter {todo[0]} has no Video.tsx on main and no open branch is coding it",
                           number, kind_of(fid), fid, todo[0])
    # 3. start
    if starting:
        return _result("none", f"an open branch is already starting a long video ({', '.join(starting)})", number,
                       next_kind)
    if queue_long_names is None:
        return _result("none", "cannot read the queue-long release, so a new long video is not started", number,
                       next_kind)
    queued = {n[:-len(".mp4")] for n in queue_long_names if n.endswith(".mp4")} - posted_long
    count = len(active | queued)
    if count < MAX_ACTIVE:
        return _result("start", f"{count} long video(s) queued or in progress (fewer than {MAX_ACTIVE})", number,
                       next_kind)
    return _result("none", f"nothing unclaimed to fix or code, and {count} long videos are queued or in progress",
                   number, next_kind)


def steps(p):
    """the exact next steps for the run, one or two sentences"""
    a, vid, n = p["action"], p["id"], p["chapter"]
    if a == "drop":
        return (f"Drop long/{vid}: in a branch of its own, set the ledger entry L{vid} to status `dropped` with "
                f"reason \"{p['reason']}\", delete the whole folder long/{vid}/, commit only that, push, and stop.")
    if a == "fix":
        return (f"Fix chapter {n} of long/{vid}: change only the code files in long/{vid}/ch{n}/ (.ts/.tsx/.json, "
                f"never chapter.json or words.json) to cure the held reasons, run `python tools/long_check.py "
                f"long/{vid} --stage chapter:{n}` until it prints ok, commit, push, and stop.")
    if a == "code":
        return (f"Code chapter {n} of long/{vid}: write long/{vid}/ch{n}/Video.tsx (and any other .ts/.tsx/.json "
                f"code of that chapter only), run `python tools/long_check.py long/{vid} --stage chapter:{n}` until it "
                f"prints ok, commit, push, and stop.")
    if a == "start":
        num = f"{p['number']:03d}"
        return (f"Start long video {num}, kind {p['kind']}: create long/{num}-<slug>/ with the start-stage files "
                f"(story.yml with kind {p['kind']}, SCRIPT.md, meta.yml, shared/, every ch<N>/ script, voice and "
                f"words, no chapter code) and the coded ledger entry L{num}-<slug>, run `python tools/long_check.py "
                f"long/{num}-<slug> --stage start` until it prints ok, commit, push, and stop.")
    return "Nothing to do this run: stop without creating a branch."


def summary(p):
    lines = [f"action: {p['action']}"]
    if p["id"]:
        lines.append(f"id: {p['id']}" + (f"   chapter: {p['chapter']}" if p["chapter"] else ""))
    lines += [f"kind: {p['kind']}", f"next long number: {p['number']:03d}", f"reason: {p['reason']}"]
    if p.get("reasons"):
        lines.append("held reasons:")
        lines += [f"  - {r}" for r in p["reasons"]]
    lines.append(f"next steps: {p['steps']}")
    return "\n".join(lines)


# ---------------------------------------------------------------- I/O

def branch_claims(changed):
    """{"chapters": {id: {n}}, "starts": [id], "drops": [id], "ids": [id]} of one branch's
    [(status, path)] changes against main"""
    out = {"chapters": {}, "starts": [], "drops": [], "ids": []}
    for lid, rels in accept_check.touched_long(changed).items():
        out["ids"].append(lid)
        if ("A", "story.yml") in rels:
            out["starts"].append(lid)
            continue
        if ("D", "story.yml") in rels:
            out["drops"].append(lid)
            continue
        for _, rel in rels:
            m = accept_check.LONG_CODE_RE.fullmatch(rel)
            if m and m.group(2) not in accept_check.LONG_START_ONLY:
                out["chapters"].setdefault(lid, set()).add(int(m.group(1)))
    return out


def claims(repo, base="HEAD", git=None):
    """{"chapters": {id: {n}}, "starts": [id], "drops": [id], "numbers": [long numbers on branches], "branches":
    [names]} of the unmerged writer branches on origin; raises (RuntimeError, OSError, subprocess errors) when they
    cannot be read. `git(*args) -> stdout` runs git in `repo` (tests may pass their own)."""
    repo = Path(repo)
    if git is None:
        def git(*args):
            return accept_check._git(*args, repo=repo)
    if git("rev-parse", "--is-shallow-repository").strip() == "true":
        git("fetch", "-q", "--no-tags", "--unshallow", "origin")
    names = []
    for ln in git("ls-remote", "--heads", "origin", "refs/heads/claude/*").splitlines():
        sha, _, ref = ln.partition("\t")
        name = ref[len("refs/heads/"):] if ref.startswith("refs/heads/") else ""
        if accept_check.branch_ok(name) and re.fullmatch(r"[0-9a-f]{40}", sha):
            names.append(name)
    names.sort()
    out = {"chapters": {}, "starts": [], "drops": [], "numbers": [], "branches": []}
    if not names:
        return out
    git("fetch", "-q", "--no-tags", "origin", *[f"+refs/heads/{n}:refs/remotes/origin/{n}" for n in names])
    parked = accept_check.load_parked(repo / "state")
    for name in names:
        sha = git("rev-parse", f"refs/remotes/origin/{name}^{{commit}}").strip()
        if parked.get(accept_check.slug(name)) == sha:
            continue                    # rejected by Accept at this sha: it never merges until pushed again
        try:
            git("merge-base", base, sha)
        except subprocess.CalledProcessError as e:
            raise RuntimeError(f"no merge base between {base} and {name}") from e
        changed = accept_check.parse_name_status_z(git("diff", "-z", "--name-status", "--no-renames", f"{base}...{sha}"))
        bc = branch_claims(changed)
        if not bc["ids"]:
            continue
        out["branches"].append(name)
        for lid, ns in bc["chapters"].items():
            out["chapters"].setdefault(lid, set()).update(ns)
        out["starts"] += bc["starts"]
        out["drops"] += bc["drops"]
        out["numbers"] += [int(lid[:3]) for lid in bc["ids"]]
    return out


def load_long_dirs(root):
    """long_dirs for plan() from <root>/long/"""
    out = {}
    d = Path(root) / "long"
    for f in sorted(d.iterdir()) if d.is_dir() else []:
        if not f.is_dir():
            continue
        story_path = f / "story.yml"
        if not story_path.exists():
            story = None
        else:
            try:
                story = yaml.safe_load(story_path.read_text(encoding="utf-8"))
            except (OSError, ValueError, yaml.YAMLError) as e:
                story = f"cannot read story.yml ({type(e).__name__})"
            if not isinstance(story, (dict, str)):
                story = "story.yml is not a mapping"
        coded = {int(m.group(1)) for c in f.iterdir()
                 if (m := CODED_RE.fullmatch(c.name)) and (c / "Video.tsx").is_file()}
        out[f.name] = {"story": story, "coded": coded}
    return out


def load_render_long(root):
    out = {}
    d = Path(root) / "state" / "render-long"
    for p in sorted(d.glob("*.json")) if d.is_dir() else []:
        try:
            out[p.stem] = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            out[p.stem] = "unreadable"
    return out


def main(argv):
    ap = argparse.ArgumentParser(description="this run's plan for the long writer")
    ap.add_argument("--json", action="store_true", help="print JSON instead of a summary")
    a = ap.parse_args(argv)
    import ledger
    from store import LONG_TAG, get_store
    try:
        names = today.queue_names(get_store(LONG_TAG), url=today.PUBLIC_RELEASE_LONG)
    except Exception as e:  # noqa: BLE001 - an unreadable queue only blocks a start
        print(f"note: cannot read the queue-long release ({str(e)[:120]})", file=sys.stderr)
        names = None
    try:
        c = claims(ROOT)
    except Exception as e:  # noqa: BLE001 - fail safe: no claims, no work
        c = {"error": " ".join(str(e).split())[:200] or type(e).__name__}
    entries, _ = ledger.load(ROOT)
    posted_dir = ROOT / "state" / "posted-long"
    posted = {p.stem for p in posted_dir.glob("*.json")} if posted_dir.is_dir() else set()
    p = plan(load_long_dirs(ROOT), load_render_long(ROOT), names, posted, c,
             ledger_ids=[e.get("id") for e in entries if isinstance(e, dict)])
    if a.json:
        print(json.dumps(p, indent=1))
    else:
        print(summary(p))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
