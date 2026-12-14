"""What this run of the long writer does: drop, fix, code a chapter, start a new long video, or nothing.

Usage:
  python tools/today_long.py [--json] [--slot 0|1]
      the plan. Run from the repo root, on a fresh checkout of main, BEFORE committing anything. Prints a short summary
      that ends with the exact next steps (or the plan as JSON with --json); always exits 0 (anything that cannot be
      read gives `none` with the reason). It reads, at HEAD (via git, so HEAD must be main as checked out): long/,
      state/render-long, state/posted-long, state/accept, stories/ledger.yml and config.yml (`paused: true` -> none);
      the `queue-long` release asset names (like tools/today.py reads `queue`; OJ_LOCAL_QUEUE overrides it, see
      autopilot/store.py); and the unmerged writer branches on origin (claims, below). --slot overrides the slot
      (below; for tests).
  python tools/today_long.py --still-mine code|fix <id> <N> | start <NNN> | drop <id> [--branch NAME]
      right before pushing: is the plan's target still free? Runs `git fetch origin`, reads the same facts from
      origin/main (git show / ls-tree, never the working tree) and the claims of every writer branch except this run's
      own (NAME, default the current branch). Prints `still yours` (exit 0), or the reason it is not (exit 1; any
      error also exits 1). Free means: code - the chapter is in story.yml and still has no Video.tsx; fix - it is still
      held (fewer than 2 attempts, no newer fix merged); either way the video is still in progress and no other branch
      claims the chapter or drops the video. start - NNN is above every long number on origin/main and on the other
      branches, and no other branch starts a video. drop - the folder is still in progress on origin/main, no other
      branch drops it and no other branch claims any of its chapters. This is the final guard, whatever the slot.

Slots (a run starts every 2 h and takes up to 2.5 h, so a run overlaps only the one before it, and a branch is seen as
a claim only once it is pushed): slot = (UTC hour // 2) % 2 when the plan is made, so two consecutive runs get
different slots. They split the chapters by parity:
  slot 0  odd chapters (1, 3, 5...); it alone may drop and start.
  slot 1  even chapters (2, 4, 6...); it never drops or starts.
For a fix and for a code alike, a slot takes the first chapter of its parity (lowest folder, then lowest chapter).
Only when none of its parity is left does it take the HIGHEST chapter of the other parity, and only when at least 3 of
those are left: the previous run (the other slot) is on the lowest of them, unpushed, and the next run (the other slot
again) takes the lowest left once that one is pushed, so with 3 neither can be on the highest. So two consecutive runs
do not pick the same chapter. --still-mine stays the final guard (for a start time that drifts
across the 2-hour boundary, or a chapter newly held between two plans that shifts the fix order).

The order (spec "What each long-writer run does"); within a step the lowest folder id, then the lowest chapter, wins:
  0. drop  (slot 0) a video in progress with a chapter held twice (attempts >= 2), or held and with no render and no
           merged fix for 3 days (the Shorts' STALE_AFTER rule: a fix that never merges would otherwise hold the line
           forever): the run sets the video's ledger entry to `dropped` with a reason, deletes the whole folder
           long/<id>/, and commits only that, in its own branch (Accept allows a whole-folder delete when the ledger
           entry turns `dropped`). Drop comes FIRST: it is quick and frees a place in the line, so step 3 can start the
           replacement sooner. A video whose drop is already claimed (by an open branch, or one Accept parked) is
           skipped, and so is one while an open branch claims any of its chapters (that branch would change the folder
           under the drop; the drop happens on a later run); the plan goes on to the other videos. A video that must be
           dropped gets no more fixes or chapters, in either slot.
  1. fix   a held chapter with fewer than 2 attempts, not claimed, and with no fix merged since it was held (the
           newest commit touching long/<id>/ch<N>/ on main is not later than the chapter state's `updated`: until the
           re-render writes the state, a merged fix is waiting for its render, not for another fix). Which one: see
           Slots.
  2. code  a chapter without ch<N>/Video.tsx of a video in progress, not claimed (which one: see Slots).
  3. start (slot 0) fewer than 2 long videos queued or in progress, and no unmerged branch starting one: number = the
           highest long number on main, on the branches (parked ones too), in the ledger and in the posted markers + 1
           (a dropped video's number is never reused), kind = LONG_KINDS[(number - 1) % 7].
  4. none
"In progress": a long/<NNN-slug>/ folder on main with a story.yml, not posted (no state/posted-long/L<id>.json, no
`posted: true`), whose state/render-long/<id>.json status is missing or `building`. For step 3 "queued or in
progress" counts every long video that is not posted, not dropped and not being dropped: the folders in progress, the
folders that are `assembling`, `queued` or `held` (assembly failed 3 times, waiting for the owner; so held videos never
pile up), or whose story.yml / render state cannot be read (fail safe), and the queue-long videos (<L-id>.mp4) not yet
posted. When the queue-long release cannot be read, nothing is started.

Claims (runs every 2 h can overlap): every writer branch on origin (refs/heads/claude/*, not claude/smoke-*; as
tools/accept_check.py finds them) is fetched and diffed against the base (`git diff <base>...<branch>`). A branch that
changes chapter code (ch<N>/<file>.ts|tsx|json, not chapter.json / words.json) of a folder claims that chapter; one
that adds long/<id>/story.yml claims a start; one that deletes long/<id>/story.yml claims a drop of that video. A
branch Accept parked at its current sha (state/accept/<slug>.json on the base) never merges until pushed again, so its
chapter and start claims do not count - but its drop claim does (a drop that keeps failing must not be retried every
run) and so do its long numbers. When the claims cannot be read (ls-remote, fetch or a merge base fails), the plan is
`none` with that reason: doing nothing is safe, a duplicate is not.

plan() and still_mine() are pure; claims() and load_base() do the I/O.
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
import ledger  # noqa: E402
import today  # noqa: E402
from ledger import LONG_KINDS  # noqa: E402

FIX_ATTEMPTS = 2            # a chapter held this many times drops the whole long video
MAX_ACTIVE = 2              # start a new long video only while fewer than this many are queued or in progress
FOLDER_RE = re.compile(r"(\d{3})-[a-z0-9-]{3,50}", re.ASCII)
LONG_ID_RE = re.compile(r"L(\d{3})-[a-z0-9-]+", re.ASCII)
CODED_RE = re.compile(r"ch([1-9]\d?)/Video\.tsx", re.ASCII)
CH_KEY_RE = re.compile(r"[1-9]\d?", re.ASCII)
IN_PROGRESS = (None, "building")
SLOTS = (0, 1)
FALLBACK_MIN = 3            # a slot takes the other parity's highest chapter only when at least this many are left
NOT_ACTIVE = ("dropped",)
ORIGIN_MAIN = "refs/remotes/origin/main"


def _num(x, rx):
    """the number of `x` when it fully matches `rx` (group 1), else None"""
    m = rx.fullmatch(x) if isinstance(x, str) else None
    return int(m.group(1)) if m else None


def _when(x):
    """an aware datetime from an ISO time (naive = UTC), or None"""
    try:
        t = datetime.fromisoformat(str(x))
    except (TypeError, ValueError):
        return None
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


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


def _held(state):
    """[(n, chapter state)] of the held chapters of one render-long state, lowest first"""
    chs = (state.get("chapters") if isinstance(state, dict) else None) or {}
    out = [(int(n), c) for n, c in chs.items()
           if isinstance(c, dict) and c.get("status") == "held" and CH_KEY_RE.fullmatch(str(n))]
    return sorted(out, key=lambda x: x[0])


def _attempts(c):
    try:
        return int(c.get("attempts", 0))
    except (TypeError, ValueError):
        return FIX_ATTEMPTS         # unreadable: treat as used up


def _fix_merged(code_times, fid, n, c):
    """True when a commit touching long/<fid>/ch<n>/ on the base is newer than the held state (a fix waits to render)"""
    code, held_at = _when((code_times.get(fid) or {}).get(n)), _when(c.get("updated"))
    return code is not None and held_at is not None and code > held_at


def _must_drop(code_times, fid, n, c, now):
    """the reason the video must be dropped for its held chapter n, or "" """
    if _attempts(c) >= FIX_ATTEMPTS:
        return f"chapter {n} was held {_attempts(c)} times"
    last = max([t for t in (_when(c.get("updated")), _when((code_times.get(fid) or {}).get(n))) if t], default=None)
    if last is not None and now - last > today.STALE_AFTER:
        return f"chapter {n} has been held with no render and no merged fix for over {today.STALE_AFTER.days} days"
    return ""


def _videos(long_dirs, render_long_state, posted_long, dropping):
    """(active L-ids, folder ids in progress) on the base"""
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
    return active, progress


def _next_number(long_dirs, claims, ledger_ids, posted_long, queue_long_names):
    nums = [_num(x, FOLDER_RE) for x in long_dirs] + [x for x in claims.get("numbers") or [] if isinstance(x, int)]
    nums += [_num(x, LONG_ID_RE) for x in list(ledger_ids) + list(posted_long)
             + [n.rsplit(".", 1)[0] for n in (queue_long_names or [])]]     # Shorts ids (NNN-slug) never count
    return max([n for n in nums if n is not None], default=0) + 1


def _result(action, reason, number, kind, vid=None, chapter=None, **extra):
    out = {"action": action, "id": vid, "chapter": chapter, "kind": kind, "number": number, "reason": reason}
    out.update(extra)
    out["steps"] = steps(out)
    return out


def plan(long_dirs, render_long_state, queue_long_names, posted_long, claims, now=None, ledger_ids=(),
         code_times=None, paused=False, slot=0) -> dict:
    """This run's plan. Pure: no I/O.
    long_dirs = {folder id: {"story": dict (story.yml), None (no story.yml: ignored, like long/000-sample) or a str
    (why it cannot be read), "coded": {chapter numbers with ch<N>/Video.tsx}}} of the folders on main;
    render_long_state = {folder id: state/render-long JSON (anything not a dict = unreadable)};
    queue_long_names = the queue-long asset names, or None when they cannot be read;
    posted_long = the L<NNN>-<slug> ids with a state/posted-long marker;
    claims = claims() (or {"error": why} when they cannot be read); ledger_ids = every ledger id (for numbering);
    code_times = {folder id: {n: ISO time of the newest commit touching long/<id>/ch<n>/ on main}} (held chapters);
    paused = config.yml `paused`; slot = this run's slot, 0 or 1 (slot_of(); see the module doc).
    Returns {action: drop|fix|code|start|none, id, chapter, kind, number, reason, slot, steps (+ held reasons)}:
    `number` and, for start/none, `kind` are those of the next new long video; for drop/fix/code `kind` is the
    video's own."""
    if slot not in SLOTS:
        raise ValueError(f"slot must be 0 or 1, not {slot!r}")
    now = now or datetime.now(timezone.utc)
    claims = claims or {}
    code_times = code_times or {}
    posted_long = set(posted_long)
    number = _next_number(long_dirs, claims, ledger_ids, posted_long, queue_long_names)
    next_kind = LONG_KINDS[(number - 1) % len(LONG_KINDS)]

    def result(action, reason, kind, vid=None, chapter=None, **extra):
        return _result(action, reason, number, kind, vid, chapter, slot=slot, **extra)

    if paused:
        return result("none", "paused", next_kind)
    if claims.get("error"):
        return result("none", f"cannot read the claims of the open writer branches ({claims['error']}); doing "
                              f"nothing rather than risk a duplicate", next_kind)
    claimed = {k: set(v) for k, v in (claims.get("chapters") or {}).items()}
    dropping = set(claims.get("drops") or ())
    starting = sorted(claims.get("starts") or ())
    active, progress = _videos(long_dirs, render_long_state, posted_long, dropping)

    def kind_of(fid):
        k = long_dirs[fid]["story"].get("kind")
        return k if isinstance(k, str) else None

    # 0. drop (a video whose drop is claimed is not in `progress`). A video that must be dropped gets no more fixes or
    # chapters; its drop waits while an open branch claims one of its chapters (Accept accepts a drop only when the
    # deleted files are exactly main's, which a merged chapter would change), and happens in slot 0 only.
    doomed = {}
    for fid in progress:
        for n, c in _held(render_long_state.get(fid)):
            if why := _must_drop(code_times, fid, n, c, now):
                doomed[fid] = (n, c, why)
                break
    for fid, (n, c, why) in doomed.items():
        if slot == 0 and not claimed.get(fid):
            return result("drop", why, kind_of(fid), fid, n, reasons=list(c.get("reasons") or []))
    progress = [fid for fid in progress if fid not in doomed]
    # 1. fix and 2. code: by chapter parity (see the module doc, "Slots")
    fixable = [(fid, n, c) for fid in progress for n, c in _held(render_long_state.get(fid))
               if n not in claimed.get(fid, set()) and not _fix_merged(code_times, fid, n, c)]
    if pick := _by_parity(fixable, slot):
        (fid, n, c), note = pick
        return result("fix", f"chapter {n} is held ({_attempts(c)} attempt(s)) and no open branch is fixing it{note}",
                      kind_of(fid), fid, n, reasons=list(c.get("reasons") or []))
    todo = [(fid, n, None) for fid in progress
            for n in _chapter_numbers(long_dirs[fid]["story"])
            if n not in set(long_dirs[fid].get("coded") or ()) and n not in claimed.get(fid, set())]
    if pick := _by_parity(todo, slot):
        (fid, n, _), note = pick
        return result("code", f"chapter {n} has no Video.tsx on main and no open branch is coding it{note}",
                      kind_of(fid), fid, n)
    # 3. start (slot 0 only)
    if slot == 1:
        return result("none", "slot 1 never starts a long video, and there is nothing else for slot 1 to fix or code",
                      next_kind)
    if starting:
        return result("none", f"an open branch is already starting a long video ({', '.join(starting)})", next_kind)
    if queue_long_names is None:
        return result("none", "cannot read the queue-long release, so a new long video is not started", next_kind)
    queued = {n[:-len(".mp4")] for n in queue_long_names if n.endswith(".mp4")} - posted_long
    count = len(active | queued)
    if count < MAX_ACTIVE:
        return result("start", f"{count} long video(s) queued or in progress (fewer than {MAX_ACTIVE})", next_kind)
    return result("none", f"nothing unclaimed to fix or code, and {count} long videos are queued or in progress",
                  next_kind)


def _by_parity(items, slot):
    """((fid, n, x), note) of this slot's pick from [(fid, n, x)] in plan order (lowest folder, then lowest chapter),
    or None: the first item with (n - 1) % 2 == slot; when there is none, the LAST item of the other parity, but only
    when at least FALLBACK_MIN of those are left (see the module doc, "Slots")"""
    mine = [x for x in items if (x[1] - 1) % 2 == slot]
    if mine:
        return mine[0], f" (slot {slot}: {'odd' if slot == 0 else 'even'} chapters)"
    other = [x for x in items if (x[1] - 1) % 2 != slot]
    if len(other) >= FALLBACK_MIN:
        return other[-1], f" (slot {slot}: none of its parity left, so the highest of the other parity)"
    return None


def slot_of(now=None):
    """this run's slot from the UTC hour: (hour // 2) % 2, so runs started 2 hours apart get different slots"""
    now = now or datetime.now(timezone.utc)
    return (now.astimezone(timezone.utc).hour // 2) % 2


def still_mine(target, base, claims, now=None):
    """(True, "") when the plan's target is still free on `base` (load_base() of origin/main) given the OTHER
    branches' `claims`, else (False, why). target: ("code"|"fix", id, n) | ("start", number) | ("drop", id). Pure."""
    now = now or datetime.now(timezone.utc)
    if claims.get("error"):
        return False, f"cannot read the claims of the other branches ({claims['error']})"
    if base.get("paused"):
        return False, "paused"
    long_dirs, render = base["long_dirs"], base["render_long"]
    action = target[0]
    if action == "start":
        number = int(target[1])
        top = _next_number(long_dirs, claims, base["ledger_ids"], base["posted_long"], ()) - 1
        if number <= top:
            return False, f"number {number:03d} is taken: {top:03d} is on origin/main or another branch"
        if claims.get("starts"):
            return False, f"another branch is starting a long video ({', '.join(sorted(claims['starts']))})"
        return True, ""
    fid = target[1]
    if fid not in long_dirs:
        return False, f"long/{fid} is not on origin/main"
    if fid in set(claims.get("drops") or ()):
        return False, f"another branch drops long/{fid}"
    _, progress = _videos(long_dirs, render, set(base["posted_long"]), ())
    if fid not in progress:
        return False, f"long/{fid} is no longer in progress on origin/main (posted, assembling, queued, held or dropped)"
    if action == "drop":
        if busy := sorted((claims.get("chapters") or {}).get(fid) or ()):
            return False, (f"another branch claims chapter(s) {', '.join(map(str, busy))} of long/{fid}: the drop "
                           f"waits until no open branch works on it")
        return True, ""
    n = int(target[2])
    if n in set((claims.get("chapters") or {}).get(fid) or ()):
        return False, f"another branch claims chapter {n} of long/{fid}"
    if action == "code":
        if n not in _chapter_numbers(long_dirs[fid]["story"]):
            return False, f"long/{fid} has no chapter {n}"
        if n in set(long_dirs[fid].get("coded") or ()):
            return False, f"chapter {n} of long/{fid} is already coded on origin/main"
        return True, ""
    held = dict(_held(render.get(fid)))
    if n not in held:
        return False, f"chapter {n} of long/{fid} is no longer held"
    if why := _must_drop(base.get("code_times") or {}, fid, n, held[n], now):
        return False, f"long/{fid} must be dropped now ({why})"
    if _fix_merged(base.get("code_times") or {}, fid, n, held[n]):
        return False, f"a fix of chapter {n} of long/{fid} was already merged and waits for its render"
    return True, ""


def steps(p):
    """the exact next steps for the run, one or two sentences"""
    a, vid, n = p["action"], p["id"], p["chapter"]
    check = "run `python tools/today_long.py --still-mine {}` right before pushing (exit 1: stop without pushing)"
    if a == "drop":
        return (f"Drop long/{vid}: in a branch of its own, set the ledger entry L{vid} to status `dropped` with "
                f"reason \"{p['reason']}\", delete the whole folder long/{vid}/, commit only that, "
                f"{check.format(f'drop {vid}')}, push, and stop.")
    if a == "fix":
        return (f"Fix chapter {n} of long/{vid}: change only the code files in long/{vid}/ch{n}/ (.ts/.tsx/.json, "
                f"never chapter.json or words.json) to cure the held reasons, run `python tools/long_check.py "
                f"long/{vid} --stage chapter:{n}` until it prints ok, commit, {check.format(f'fix {vid} {n}')}, "
                f"push, and stop.")
    if a == "code":
        return (f"Code chapter {n} of long/{vid}: write long/{vid}/ch{n}/Video.tsx (and any other .ts/.tsx/.json "
                f"code of that chapter only), run `python tools/long_check.py long/{vid} --stage chapter:{n}` until it "
                f"prints ok, commit, {check.format(f'code {vid} {n}')}, push, and stop.")
    if a == "start":
        num = f"{p['number']:03d}"
        return (f"Start long video {num}, kind {p['kind']}: create long/{num}-<slug>/ with the start-stage files "
                f"(story.yml with kind {p['kind']}, SCRIPT.md, meta.yml, shared/, every ch<N>/ script, voice and "
                f"words, no chapter code) and the coded ledger entry L{num}-<slug>, run `python tools/long_check.py "
                f"long/{num}-<slug> --stage start` until it prints ok, commit, {check.format(f'start {num}')}, "
                f"push, and stop.")
    return "Nothing to do this run: stop without creating a branch."


def summary(p):
    lines = [f"action: {p['action']}", f"slot: {p.get('slot', 0)}"]
    if p["id"]:
        lines.append(f"id: {p['id']}" + (f"   chapter: {p['chapter']}" if p["chapter"] else ""))
    lines += [f"kind: {p['kind']}", f"next long number: {p['number']:03d}", f"reason: {p['reason']}"]
    if p.get("reasons"):
        lines.append("held reasons:")
        lines += [f"  - {r}" for r in p["reasons"]]
    lines.append(f"next steps: {p['steps']}")
    return "\n".join(lines)


# ---------------------------------------------------------------- I/O

def runner(repo):
    """git(*args) -> stdout, run in `repo`; raises subprocess.CalledProcessError on failure"""
    def git(*args):
        return accept_check._git(*args, repo=Path(repo))
    return git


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


def _files(git, ref, *paths):
    """the file paths under `paths` at `ref`"""
    return [p for p in git("ls-tree", "-r", "-z", "--name-only", ref, "--", *paths).split("\0") if p]


def parked_at(git, ref):
    """{slug: sha} of the branches parked by Accept, from state/accept/*.json at `ref`"""
    out = {}
    for p in _files(git, ref, "state/accept"):
        if not p.endswith(".json"):
            continue
        try:
            r = json.loads(git("show", f"{ref}:{p}"))
        except ValueError:
            continue
        if isinstance(r, dict) and accept_check._is_parked(r) and isinstance(r.get("branch"), str) \
                and accept_check.branch_ok(r["branch"]):
            out[accept_check.slug(r["branch"])] = r.get("sha")
    return out


def claims(repo, base="HEAD", git=None, exclude=()):
    """{"chapters": {id: {n}}, "starts": [id], "drops": [id], "numbers": [long numbers on branches], "branches":
    [names], "parked_drops": [[branch, id]]} of the unmerged writer branches on origin other than `exclude`, diffed
    against `base` (see the module doc for parked branches; parked_drops are the drops of branches Accept parked at
    their current sha: they block the video until the branch is deleted or pushed again, tools/status.py alerts on
    them); raises (RuntimeError, OSError, subprocess errors) when they cannot be read.
    `git(*args) -> stdout` runs git in `repo` (tests may pass their own)."""
    git = git or runner(repo)
    if git("rev-parse", "--is-shallow-repository").strip() == "true":
        git("fetch", "-q", "--no-tags", "--unshallow", "origin")
    names = []
    for ln in git("ls-remote", "--heads", "origin", "refs/heads/claude/*").splitlines():
        sha, _, ref = ln.partition("\t")
        name = ref[len("refs/heads/"):] if ref.startswith("refs/heads/") else ""
        if accept_check.branch_ok(name) and re.fullmatch(r"[0-9a-f]{40}", sha) and name not in exclude:
            names.append(name)
    names.sort()
    out = {"chapters": {}, "starts": [], "drops": [], "numbers": [], "branches": [], "parked_drops": []}
    if not names:
        return out
    git("fetch", "-q", "--no-tags", "origin", *[f"+refs/heads/{n}:refs/remotes/origin/{n}" for n in names])
    parked = parked_at(git, base)
    for name in names:
        sha = git("rev-parse", f"refs/remotes/origin/{name}^{{commit}}").strip()
        try:
            git("merge-base", base, sha)
        except subprocess.CalledProcessError as e:
            raise RuntimeError(f"no merge base between {base} and {name}") from e
        changed = accept_check.parse_name_status_z(
            git("diff", "-z", "--name-status", "--no-renames", f"{base}...{sha}"))
        bc = branch_claims(changed)
        if not bc["ids"]:
            continue
        out["branches"].append(name)
        out["numbers"] += [int(lid[:3]) for lid in bc["ids"]]
        out["drops"] += bc["drops"]
        if parked.get(accept_check.slug(name)) == sha:
            out["parked_drops"] += [[name, lid] for lid in bc["drops"]]
            continue            # parked at this sha: never merges until pushed again; only its drops and numbers count
        for lid, ns in bc["chapters"].items():
            out["chapters"].setdefault(lid, set()).update(ns)
        out["starts"] += bc["starts"]
    return out


def load_base(git, ref):
    """the facts plan()/still_mine() need, read from commit `ref` with git (never the working tree):
    {long_dirs, render_long, posted_long, ledger_ids, code_times, paused}; raises when ledger/config cannot be read"""
    files = _files(git, ref, "long", "state/render-long", "state/posted-long", "stories/ledger.yml", "config.yml")
    fileset = set(files)
    long_dirs = {}
    for p in files:
        parts = p.split("/", 2)
        if parts[0] != "long" or len(parts) < 3:
            continue
        fid, rel = parts[1], parts[2]
        info = long_dirs.setdefault(fid, {"story": None, "coded": set()})
        if m := CODED_RE.fullmatch(rel):
            info["coded"].add(int(m.group(1)))
    for fid, info in long_dirs.items():
        if f"long/{fid}/story.yml" in fileset:
            try:
                story = yaml.safe_load(git("show", f"{ref}:long/{fid}/story.yml"))
            except yaml.YAMLError as e:
                story = f"cannot read story.yml ({type(e).__name__})"
            info["story"] = story if isinstance(story, (dict, str)) else "story.yml is not a mapping"
    render = {}
    for p in files:
        if p.startswith("state/render-long/") and p.endswith(".json"):
            try:
                render[Path(p).stem] = json.loads(git("show", f"{ref}:{p}"))
            except ValueError:
                render[Path(p).stem] = "unreadable"
    posted = {Path(p).stem for p in files if p.startswith("state/posted-long/") and p.endswith(".json")}
    entries = ledger.parse_list(git("show", f"{ref}:stories/ledger.yml"), "ledger.yml") \
        if "stories/ledger.yml" in fileset else []
    cfg = yaml.safe_load(git("show", f"{ref}:config.yml")) if "config.yml" in fileset else {}
    code_times = {}
    for fid, st in render.items():
        for n, _ in _held(st):
            t = git("log", "-1", "--first-parent", "--format=%cI", ref, "--", f"long/{fid}/ch{n}/").strip()   # Accept's merge time, not the writer's clock
            if t:
                code_times.setdefault(fid, {})[n] = t
    return {"long_dirs": long_dirs, "render_long": render, "posted_long": posted,
            "ledger_ids": [e.get("id") for e in entries if isinstance(e, dict)], "code_times": code_times,
            "paused": isinstance(cfg, dict) and cfg.get("paused") is True}


def _target(words):
    """("code"|"fix", id, n) | ("start", n) | ("drop", id) from the --still-mine words; raises ValueError"""
    if len(words) == 3 and words[0] in ("code", "fix") and FOLDER_RE.fullmatch(words[1]) \
            and CH_KEY_RE.fullmatch(words[2]):
        return words[0], words[1], int(words[2])
    if len(words) == 2 and words[0] == "start" and re.fullmatch(r"\d{3}", words[1]):
        return "start", int(words[1])
    if len(words) == 2 and words[0] == "drop" and FOLDER_RE.fullmatch(words[1]):
        return "drop", words[1]
    raise ValueError("usage: --still-mine code|fix <NNN-slug> <N> | start <NNN> | drop <NNN-slug>")


def _error(e):
    return " ".join(str(e).split())[:200] or type(e).__name__


def main(argv, repo=ROOT):
    ap = argparse.ArgumentParser(description="this run's plan for the long writer")
    ap.add_argument("--json", action="store_true", help="print JSON instead of a summary")
    ap.add_argument("--still-mine", nargs="+", metavar="WORD", help="code|fix <id> <N> | start <NNN> | drop <id>")
    ap.add_argument("--branch", help="this run's own branch (default: the current branch)")
    ap.add_argument("--slot", type=int, choices=SLOTS, help="this run's slot (default: (UTC hour // 2) % 2; tests)")
    a = ap.parse_args(argv)
    git = runner(repo)
    if a.still_mine:
        try:
            target = _target(a.still_mine)
            git("fetch", "-q", "--no-tags", "origin", f"+refs/heads/main:{ORIGIN_MAIN}")
            base = load_base(git, ORIGIN_MAIN)
            own = a.branch or git("rev-parse", "--abbrev-ref", "HEAD").strip()
            ok, why = still_mine(target, base, claims(repo, base=ORIGIN_MAIN, git=git, exclude={own}))
        except Exception as e:  # noqa: BLE001 - any error: not known to be free, so not yours
            ok, why = False, f"cannot check ({_error(e)})"
        print("still yours" if ok else f"not yours: {why}")
        return 0 if ok else 1
    try:
        from store import LONG_TAG, get_store
        names = today.queue_names(get_store(LONG_TAG), url=today.PUBLIC_RELEASE_LONG)
    except Exception as e:  # noqa: BLE001 - an unreadable queue only blocks a start
        print(f"note: cannot read the queue-long release ({_error(e)[:120]})", file=sys.stderr)
        names = None
    try:
        c = claims(repo, git=git)
    except Exception as e:  # noqa: BLE001 - fail safe: no claims, no work
        c = {"error": _error(e)}
    slot = slot_of() if a.slot is None else a.slot
    try:
        base = load_base(git, "HEAD")
        p = plan(base["long_dirs"], base["render_long"], names, base["posted_long"], c,
                 ledger_ids=base["ledger_ids"], code_times=base["code_times"], paused=base["paused"],
                 slot=slot)
    except Exception as e:  # noqa: BLE001 - unreadable data: do nothing, say why
        p = _result("none", f"cannot read main ({_error(e)})", 0, None, slot=slot)
    print(json.dumps(p, indent=1) if a.json else summary(p))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
