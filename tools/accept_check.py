"""Server-side gate for the writer's branches (claude/<name>: the routine's session branch), run by .github/workflows/accept.yml.

Usage:
  python tools/accept_check.py [--paths-only] [--videos-out FILE] [--long-out FILE] <base> <head>
      checks `git diff --name-status --no-renames <base>...<head>` against the path rules below, then (unless
      --paths-only) every touched video folder of the working tree (the merged tree in the workflow) with
      video_check.problems, and the story ledger (ledger.problems on stories/ledger.yml and banned.yml when either is changed;
      ledger.change_problems against main's copies (append-only ledger, banned list only grows, new entries not
      repeats or banned) when either is changed or a non-template video is touched;
      ledger.video_problems: every touched video other than 000-bridge needs exactly one coded ledger entry). A touched
      folder that no longer exists (a dropped video) is skipped by those checks and by --videos-out, and must be a held
      video on main whose ledger entry is dropped in the diff. Prints `accepted: ...` (exit 0) or the problems (exit 1).
      --videos-out writes "<id> <FRAMES>" per touched video folder, and "long <id> ch<N> <FRAMES>" per changed coded
      long chapter, for the smoke stills; --long-out writes "<id>/ch<N>" per long chapter to render after the merge
      (both files are written only when the branch is accepted; empty when there is nothing of that kind).
  python tools/accept_check.py --branch REF
      exit 0 when REF is a writer branch name (claude/<[A-Za-z0-9._-]+>, not claude/smoke-*), 1 otherwise.
  python tools/accept_check.py --find [--only BRANCH] [--tripwire-out FILE]
      lists origin's writer branches (git ls-remote), fetches each, and prints JSON
      {"branch", "sha", "slug", "tripped": [{"branch", "sha", "paths"}]}: the oldest (commit date) branch to accept,
      "" when none. A branch whose diff vs HEAD (main) touches .github/ is never picked (tripped: the workflow opens an
      issue; --tripwire-out writes its body); a branch that failed at its current sha (state/accept/<slug>.json) is
      skipped until it is pushed again, unless --only names it (a manual re-run).
  python tools/accept_check.py --record-failure BRANCH SHA [REASON]
      a content rejection: parks BRANCH in state/accept/<slug>.json, so --find skips it until its sha changes.
  python tools/accept_check.py --record-infra BRANCH SHA
      a non-content failure: counts one more attempt for this sha (a new sha starts at 1) and parks the branch once
      attempts > 5 ("repeated infrastructure failures (check logs)"); prints the record as JSON.
  python tools/accept_check.py --prune-failures [--rejected-out FILE]
      removes the state/accept records of branches that no longer exist on origin; --rejected-out writes the body of
      the "writer branch rejected" issue from the records that remain ("" when none).

The CODE comes from the copy of this file that is run (CODE_ROOT: the workflow runs main's trusted copy from a git
worktree, never the branch's); the DATA (the diff, the folders, the story files) from the repository in the current
directory, and what is "on main" (folders, render state, posted markers) from <base>.

Path rules: the writer may add or modify only
  videos/<NNN-slug>/<file>.(ts|tsx|json|md|yml|wav)   (no subfolders), in a folder that is new or held, and
  stories/ledger.yml, stories/banned.yml;
deletes only inside a new or held folder (a held folder may be deleted completely when its ledger entry becomes
`dropped` in the same diff: nothing is then checked or rendered for it); `template: true` only in the template; the template 000-bridge never; a new folder's number must be greater than
every number on main (templates included); a held folder is changeable only while it has not been posted.

Long videos (long/<NNN-slug>/, checked by tools/long_check.py): a branch that touches long/ may change only
  long/<NNN-slug>/... and stories/ledger.yml, stories/banned.yml (never videos/ as well), in at most ONE long folder.
  A new folder (its number greater than every long number on main) may hold only start-stage files: story.yml,
  SCRIPT.md, meta.yml, shared/<file>.(ts|md), ch<N>/(SCRIPT.md|chapter.json|voice.wav|words.json); it needs exactly one
  coded ledger entry (L<NNN>-<slug>, video long/<NNN>-<slug>), may not say `posted: true`, and passes
  `long_check --stage start`. In an existing folder the writer may add, modify or delete only chapter code,
  ch<N>/<file>.(ts|tsx|json) other than chapter.json and words.json, of a chapter that is on main and either has no
  Video.tsx there or is `held` in state/render-long/<id>.json; each such chapter passes `long_check --stage chapter:<N>`
  and is rendered after the merge (--long-out). A whole existing folder may be deleted only when its coded ledger entry
  becomes `dropped` in the same diff. Frozen, never changed: the sample 000-sample, a folder whose story.yml on main says
  `posted: true`, whose state/posted-long/L<NNN>-<slug>.json exists on main, whose render-long status is
  assembling, queued, dropped or held (assembly failed 3 times), or whose story.yml or render state on main cannot be read.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

CODE_ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(CODE_ROOT), str(CODE_ROOT / "tools")]

from ledger import TEMPLATE  # noqa: E402  (imported from the trusted CODE_ROOT copy: sys.path starts with it)
VIDEO_PATH_RE = re.compile(r"videos/(\d{3}-[a-z0-9-]{3,50})/[\w.-]+\.(?:ts|tsx|json|md|yml|wav)", re.ASCII)
VIDEO_DIR_RE = re.compile(r"videos/([^/]+)/", re.ASCII)
STORIES_RE = re.compile(r"stories/(?:ledger|banned)\.yml", re.ASCII)
BRANCH_RE = re.compile(r"claude/(?!smoke-)[A-Za-z0-9][A-Za-z0-9._-]*", re.ASCII)  # the routine pushes its session branch (e.g. claude/eager-curie-d7lvld); claude/smoke-* are smoke tests
NO_HISTORY = "no common history with main"
STATUSES = ("A", "M", "D")
WORKFLOW_RE = re.compile(r"\.github(?:/|$)", re.ASCII | re.IGNORECASE)
LONG_PATH_RE = re.compile(r"long/(\d{3}-[a-z0-9-]{3,50})/(.+)", re.ASCII)
LONG_SAMPLE = "000-sample"      # the hand-made sample (no story.yml): frozen, like the template 000-bridge
LONG_START_RE = re.compile(r"story\.yml|SCRIPT\.md|meta\.yml|shared/[\w.-]+\.(?:ts|tsx|md)"
                           r"|ch[1-9]\d?/(?:SCRIPT\.md|chapter\.json|voice\.wav|words\.json)", re.ASCII)
LONG_CODE_RE = re.compile(r"ch([1-9]\d?)/([\w.-]+\.(?:ts|tsx|json))", re.ASCII)
LONG_START_ONLY = ("chapter.json", "words.json")     # written with the voice at the start stage, never by a chapter
LONG_CODED_RE = re.compile(r"ch([1-9]\d?)/Video\.tsx", re.ASCII)
LONG_CHAPTER_RE = re.compile(r"ch([1-9]\d?)/.+", re.ASCII)
LONG_FROZEN_STATUSES = ("assembling", "queued", "dropped", "held")   # assembling: every chapter passed, the final cut is
# being made; held: assembly failed 3 times (render-long sweep), waiting for the owner


def branch_ok(ref):
    return bool(BRANCH_RE.fullmatch(ref))


def parse_name_status_z(text):
    """[(status, path)] from `git diff -z --name-status --no-renames` (status NUL path NUL ..., paths unquoted)"""
    parts = text.split("\0")
    if parts and parts[-1] == "":
        parts.pop()
    if len(parts) % 2:
        raise ValueError("malformed git diff -z --name-status output")
    return list(zip(parts[0::2], parts[1::2]))


def workflow_paths(changed):
    """the paths under .github/ (any status, any letter case): such a branch is never processed"""
    return [p for _, p in changed if WORKFLOW_RE.match(p)]


def slug(branch):
    if not branch_ok(branch):
        raise ValueError(f"not a writer branch name: {branch!r}")
    return branch[len("claude/"):]


def pick_branch(branches, failed, tripped, only=None):
    """the oldest ({name, sha, date}) writer branch to accept: not tripped, not failed at its current sha (unless it is
    `only`, a manual re-run), and `only` when given; None when there is none"""
    for b in sorted(branches, key=lambda b: (b["date"], b["name"])):
        name = b["name"]
        if not branch_ok(name) or name in tripped or (only is not None and name != only):
            continue
        if only is None and failed.get(slug(name)) == b["sha"]:
            continue
        return b
    return None


def log_paths_z(text):
    """unique paths, in order, from `git log --format= --name-only -z` (every commit's touched paths)"""
    out = []
    for part in text.split("\0"):
        part = part.strip("\n")
        if part and part not in out:
            out.append(part)
    return out


def _literal(x):
    """x as a JSON string that is inert in GitHub markdown inside a fence: no raw newline, no backtick"""
    return json.dumps(str(x)).replace("`", "\\u0060")


def tripwire_body(tripped):
    lines = ["A writer branch changed files under .github/ (in its diff or in any of its commits), or has no common "
             "history with main. Accept never processes such a branch; check it by hand, then delete it (and review "
             "recent workflow runs).", "", "```"]
    for t in tripped:
        lines.append(f"{_literal(t['branch'])} at {_literal(t['sha'])}:")
        lines += [f"  {_literal(p)}" for p in t["paths"]]
    return "\n".join(lines + ["```"]) + "\n"


def rejected_body(records):
    if not records:
        return ""
    lines = ["Accept rejected these writer branches (content: path rules, merge conflict, video_check, tsc, tests or "
             "smoke stills). Each stays parked until it is pushed again or named in a manual Accept run.", "", "```"]
    lines += [f"{_literal(r.get('branch'))} at {_literal(r.get('sha'))}: {_literal(r.get('reason') or 'rejected')}"
              for r in records]
    return "\n".join(lines + ["```"]) + "\n"


def stale_records(failures, live_branches):
    """slugs of failure records whose branch is gone"""
    return sorted(s for s in failures if f"claude/{s}" not in live_branches)


MAX_INFRA_ATTEMPTS = 5
INFRA_PARKED = "repeated infrastructure failures (check logs)"


def _record_path(state_dir, branch):
    return Path(state_dir) / "accept" / f"{slug(branch)}.json"


def _read_record(state_dir, branch):
    try:
        r = json.loads(_record_path(state_dir, branch).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return r if isinstance(r, dict) else {}


def _attempts_so_far(state_dir, branch, sha):
    r = _read_record(state_dir, branch)
    try:
        return int(r.get("attempts", 0)) if r.get("sha") == sha else 0
    except (TypeError, ValueError):
        return 0


def _write_record(state_dir, branch, sha, attempts, parked, reason):
    rec = {"branch": branch, "sha": sha, "attempts": attempts, "parked": parked, "reason": reason}
    p = _record_path(state_dir, branch)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(rec, indent=1) + "\n", encoding="utf-8")
    return rec


def record_failure(state_dir, branch, sha, reason=""):
    """a content rejection: park the branch at this sha (counting the attempt)"""
    n = _attempts_so_far(state_dir, branch, sha) + 1
    return _write_record(state_dir, branch, sha, n, True, reason or "rejected")


def record_infra_failure(state_dir, branch, sha):
    """a non-content failure: one more attempt for this sha; parked once attempts > MAX_INFRA_ATTEMPTS"""
    n = _attempts_so_far(state_dir, branch, sha) + 1
    parked = n > MAX_INFRA_ATTEMPTS
    return _write_record(state_dir, branch, sha, n, parked, INFRA_PARKED if parked else "infrastructure failure")


def next_attempt(state_dir, branch, sha):
    """the attempt number a run on (branch, sha) is"""
    return _attempts_so_far(state_dir, branch, sha) + 1


def _is_parked(r):
    return r.get("parked", True) is not False        # records without the flag (older format) count as parked


def parked_records(state_dir):
    return [r for r in load_records(state_dir) if _is_parked(r)]


def load_parked(state_dir):
    """{slug: sha} of the parked records (find skips these branches at that sha)"""
    return {slug(r["branch"]): r.get("sha") for r in parked_records(state_dir)
            if isinstance(r.get("branch"), str) and branch_ok(r["branch"])}


def load_records(state_dir):
    out = []
    for p in sorted((Path(state_dir) / "accept").glob("*.json")):
        try:
            r = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(r, dict):
            out.append(r)
    return out


def load_failures(state_dir):
    """{slug: sha} of the recorded failures"""
    out = {}
    for p in sorted((Path(state_dir) / "accept").glob("*.json")):
        try:
            out[p.stem] = json.loads(p.read_text(encoding="utf-8")).get("sha")
        except (OSError, ValueError, AttributeError):
            pass
    return out


def held_ids(render_states, posted, existing=None):
    """ids whose render state on main is held and that were never posted: the only existing folders the writer may change.
    With `existing` (the video folders on main), an id whose folder is gone (a dropped video) is not held any more."""
    return {vid for vid, st in render_states.items()
            if isinstance(st, dict) and st.get("status") == "held" and vid not in posted
            and (existing is None or vid in existing)}


def touched_videos(changed):
    """sorted ids of the video folders the diff touches"""
    return sorted({m.group(1) for _, p in changed if (m := VIDEO_DIR_RE.match(p))})


def path_problems(changed, held, existing_on_main):
    """problems with the branch's changed paths; changed = [(status, path)] from git diff --name-status --no-renames"""
    errs = []
    top = max((int(v[:3]) for v in existing_on_main if v[:3].isdigit()), default=-1)
    new_numbers = {}
    for st, path in changed:
        if st not in STATUSES:
            errs.append(f"{path}: change type {st!r} not allowed (only add, modify, delete)")
            continue
        if STORIES_RE.fullmatch(path):
            if st == "D":
                errs.append(f"the writer may not delete {path}")
            continue
        m = VIDEO_PATH_RE.fullmatch(path)
        if not m:
            errs.append(f"the writer may not change {path} (only videos/<NNN-slug>/<file>.ts|tsx|json|md|yml|wav "
                        f"and stories/ledger.yml, stories/banned.yml)")
            continue
        vid = m.group(1)
        if vid == TEMPLATE:
            errs.append(f"the writer may not change the template: {path}")
        elif vid in existing_on_main:
            if vid not in held:
                errs.append(f"the writer may not change {path}: {vid} is on main and not held (queued, posted or "
                            f"already rendered)")
        elif int(vid[:3]) <= top:
            errs.append(f"new folder {vid}: its number must be greater than every number on main (highest {top:03d})")
        else:
            new_numbers.setdefault(vid[:3], set()).add(vid)
    for n, vids in sorted(new_numbers.items()):
        if len(vids) > 1:
            errs.append(f"new folders {', '.join(sorted(vids))} share the number {n}")
    return list(dict.fromkeys(errs))


def _git(*args, repo):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True, cwd=str(repo),
                          encoding="utf-8").stdout


def _repo():
    """the repository under inspection: the git work tree of the current directory"""
    return Path(_git("rev-parse", "--show-toplevel", repo=Path.cwd()).strip())


def changes(base, head, repo):
    return parse_name_status_z(_git("diff", "-z", "--name-status", "--no-renames", f"{base}...{head}", repo=repo))


def remote_branches(repo):
    """the writer branch names on origin"""
    out = []
    for ln in _git("ls-remote", "--heads", "origin", repo=repo).splitlines():
        sha, _, ref = ln.partition("\t")
        name = ref[len("refs/heads/"):] if ref.startswith("refs/heads/") else ""
        if branch_ok(name) and re.fullmatch(r"[0-9a-f]{40}", sha):
            out.append(name)
    return out


def find(repo, only=None):
    """{"branch", "sha", "slug", "tripped"} (see the module doc); fetches every writer branch from origin"""
    branches, tripped = [], []
    for name in sorted(remote_branches(repo)):
        _git("fetch", "-q", "--no-tags", "origin", f"+refs/heads/{name}:refs/remotes/origin/{name}", repo=repo)
        sha = _git("rev-parse", f"refs/remotes/origin/{name}^{{commit}}", repo=repo).strip()
        mb = subprocess.run(["git", "merge-base", "HEAD", sha], capture_output=True, text=True, cwd=str(repo))
        if mb.returncode or not mb.stdout.strip():
            paths = [NO_HISTORY]        # unrelated history: never processed (and a three-dot diff would fail)
        else:
            # every commit's paths; a merge commit shows its diff against its first parent, so a workflow added by an
            # evil merge resolution is seen even when a later commit removes it
            log = _git("log", "--format=", "--name-only", "-z", "--diff-merges=first-parent",
                       f"{mb.stdout.strip()}..{sha}", repo=repo)
            touched = [("?", p) for p in log_paths_z(log)]
            paths = list(dict.fromkeys(workflow_paths(changes("HEAD", sha, repo)) + workflow_paths(touched)))
        if paths:
            tripped.append({"branch": name, "sha": sha, "paths": paths})
        date = int(_git("log", "-1", "--format=%ct", sha, repo=repo).strip())
        branches.append({"name": name, "sha": sha, "date": date})
    b = pick_branch(branches, load_parked(repo / "state"), {t["branch"] for t in tripped}, only=only)
    return {"branch": b["name"] if b else "", "sha": b["sha"] if b else "", "slug": slug(b["name"]) if b else "",
            "attempt": next_attempt(repo / "state", b["name"], b["sha"]) if b else 0, "tripped": tripped}


def _ls(base, path, repo, dirs):
    """names directly under `path` at commit `base` (directories or files)"""
    out = _git("ls-tree", "--name-only", *(["-d"] if dirs else []), f"{base}:{path}", repo=repo) \
        if _exists(base, path, repo) else ""
    return [ln for ln in out.splitlines() if ln]


def _exists(base, path, repo):
    return subprocess.run(["git", "cat-file", "-e", f"{base}:{path}"], capture_output=True, cwd=str(repo)).returncode == 0


def main_facts(base, repo):
    """(existing video ids, held ids) on main (= base)"""
    existing = set(_ls(base, "videos", repo, dirs=True))
    states = {}
    for name in _ls(base, "state/render", repo, dirs=False):
        if name.endswith(".json"):
            try:
                states[name[:-5]] = json.loads(_git("show", f"{base}:state/render/{name}", repo=repo))
            except ValueError:
                states[name[:-5]] = None        # unreadable state: not held, so not changeable (fail closed)
    posted = {n[:-5] for n in _ls(base, "state/posted", repo, dirs=False) if n.endswith(".json")}
    return existing, held_ids(states, posted, existing)


def _base_list(base, path, repo, ledger):
    """the YAML list in `path` at commit `base` ([] when the file is missing there)"""
    if not _exists(base, path, repo):
        return []
    return ledger.parse_list(_git("show", f"{base}:{path}", repo=repo), f"{path} on main")


def story_problems(base, repo, changed, vids, ledger):
    """the story files read from the merged tree (the working tree) and compared with main's copies (`base`):
    both files valid and append-only with the banned list kept (when a story file is touched), every new entry
    (and every idea that became coded) not a repeat or banned, and every touched non-template video with exactly
    one coded ledger entry. Never raises: anything unexpected is a rejection."""
    try:
        errs = []
        stories_touched = any(STORIES_RE.fullmatch(path) and st != "D" for st, path in changed)
        videos = [v for v in vids if v != TEMPLATE and (repo / "videos" / v).is_dir()]
        try:
            entries, banned = ledger.load(repo)
        except ValueError as e:
            return [f"stories: {e}"]
        if stories_touched:
            errs += [f"stories: {p}" for p in ledger.problems(entries, banned)]
        if stories_touched or videos:
            errs += [f"stories: {p}" for p in ledger.change_problems(
                _base_list(base, "stories/ledger.yml", repo, ledger), _base_list(base, "stories/banned.yml", repo, ledger),
                entries, banned)]
        for vid in videos:
            errs += [f"videos/{vid}: {p}" for p in ledger.video_problems(vid, entries)]
        return list(dict.fromkeys(errs))
    except Exception as e:  # noqa: BLE001 - a content rejection, never a traceback
        return [f"stories: cannot check the story files ({' '.join(str(e).split()) or type(e).__name__})"]


def drop_problems(base, repo, gone, held, ledger):
    """the video folders the branch deleted completely (`gone`): each must be a held video on main whose ledger entry
    is `dropped` in the merged tree. Never raises."""
    if not gone:
        return []
    try:
        base_entries = _base_list(base, "stories/ledger.yml", repo, ledger)
        entries, _ = ledger.load(repo)
        status = {e.get("id"): e.get("status") for e in entries if isinstance(e, dict)}
        errs = []
        for vid in gone:
            ids = [e.get("id") for e in base_entries
                   if isinstance(e, dict) and e.get("video") == vid and e.get("status") == "coded"]
            dropped = bool(ids) and all(status.get(i) == "dropped" for i in ids)
            if vid not in held or not dropped:
                errs.append(f"videos/{vid}: only a held video whose ledger entry is dropped may be deleted "
                            f"(held on main: {'yes' if vid in held else 'no'}; ledger entry dropped in this diff: "
                            f"{'yes' if dropped else 'no'})")
        return errs
    except Exception as e:  # noqa: BLE001 - a content rejection, never a traceback
        return [f"stories: cannot check the dropped videos ({' '.join(str(e).split()) or type(e).__name__})"]



# ---------------------------------------------------------------- long videos

def long_state_of(story_text, render_state, posted):
    """{"frozen": reason ("" when the folder may change), "held": {chapter numbers held}} of one long folder on main,
    from its story.yml text (None when missing), its parsed state/render-long JSON (None when missing; anything that
    is not a dict when unreadable) and whether its state/posted-long marker exists. Fails closed: anything unreadable
    freezes the folder."""
    import yaml
    if posted:
        return {"frozen": "posted (state/posted-long marker on main)", "held": set()}
    if story_text is None:
        return {"frozen": "no story.yml on main", "held": set()}
    try:
        story = yaml.safe_load(story_text)
    except yaml.YAMLError:
        story = None
    if not isinstance(story, dict):
        return {"frozen": "story.yml on main cannot be read", "held": set()}
    if story.get("posted") is not False and "posted" in story:
        return {"frozen": "story.yml on main says posted: true", "held": set()}
    if render_state is None:
        return {"frozen": "", "held": set()}        # nothing rendered yet: no chapter is held
    chapters = render_state.get("chapters", {}) if isinstance(render_state, dict) else None
    if not isinstance(render_state, dict) or not isinstance(chapters, dict):
        return {"frozen": "its render-long state on main cannot be read", "held": set()}
    if render_state.get("status") in LONG_FROZEN_STATUSES:
        return {"frozen": f"render-long status {render_state['status']}", "held": set()}
    held = {int(n) for n, c in chapters.items()
            if isinstance(n, str) and re.fullmatch(r"[1-9]\d?", n, re.ASCII) and isinstance(c, dict)
            and c.get("status") == "held"}
    return {"frozen": "", "held": held}


def touched_long(changed):
    """{id: [(status, path inside the folder)]} of the long folders the diff touches"""
    out = {}
    for st, p in changed:
        if m := LONG_PATH_RE.fullmatch(p):
            out.setdefault(m.group(1), []).append((st, m.group(2)))
    return dict(sorted(out.items()))


def long_chapters(rels):
    """sorted chapter numbers that the (status, path inside the folder) changes touch"""
    return sorted({int(m.group(1)) for _, rel in rels if (m := LONG_CHAPTER_RE.fullmatch(rel))})


def _existing_long_problems(lid, rels, state, files):
    """problems with the changes `rels` to the long folder `lid` that is on main with these `files`"""
    state = state if isinstance(state, dict) else {"frozen": "no facts about it on main"}     # fail closed
    if state.get("frozen"):
        return [f"the writer may not change long/{lid}: it is frozen ({state['frozen']})"]
    if all(st == "D" for st, _ in rels) and {rel for _, rel in rels} == set(files):
        return []           # the whole folder is deleted: drop_long_problems needs its ledger entry dropped
    chapters = {int(m.group(1)) for f in files if (m := LONG_CHAPTER_RE.fullmatch(f))}
    coded = {int(m.group(1)) for f in files if (m := LONG_CODED_RE.fullmatch(f))}
    held = state.get("held") or set()
    errs = []
    for st, rel in rels:
        m = LONG_CODE_RE.fullmatch(rel)
        if not m or m.group(2) in LONG_START_ONLY:
            errs.append(f"long/{lid}/{rel}: in a long folder on main the writer may change only chapter code "
                        f"(ch<N>/<file>.ts|tsx|json, not chapter.json or words.json), or delete the whole folder "
                        f"when its ledger entry is dropped")
            continue
        n = int(m.group(1))
        if n not in chapters:
            errs.append(f"long/{lid}/{rel}: chapter {n} is not on main (chapters are added only by a new folder)")
        elif n in coded and n not in held:
            errs.append(f"long/{lid}/{rel}: chapter {n} is already coded on main and not held")
    return errs


def long_path_problems(changed, long_state, existing_long_on_main):
    """problems with the long/ paths of the branch's changes (empty when it touches no long/ path); the other paths
    are path_problems' business, except that videos/ next to long/ is a problem here.
    long_state: {id: long_state_of(...)} for the folders on main; existing_long_on_main: {id: set of the file paths
    inside long/<id>/ on main}."""
    longs = [(st, p) for st, p in changed if p.startswith("long/")]
    if not longs:
        return []
    errs = []
    if any(p.startswith("videos/") for _, p in changed):
        errs.append("a branch may change videos/ or long/, never both")
    for st, path in longs:
        if st not in STATUSES:
            errs.append(f"{path}: change type {st!r} not allowed (only add, modify, delete)")
        elif not LONG_PATH_RE.fullmatch(path):
            errs.append(f"the writer may not change {path} (only long/<NNN-slug>/... and stories/ledger.yml, "
                        f"stories/banned.yml)")
    ids = touched_long([(st, p) for st, p in longs if st in STATUSES])
    if len(ids) > 1:
        errs.append(f"a branch may change at most one long folder (this one changes {', '.join(ids)})")
    top = max((int(v[:3]) for v in existing_long_on_main if v[:3].isdigit()), default=-1)
    for lid, rels in ids.items():
        if lid == LONG_SAMPLE:
            errs.append(f"the writer may not change the sample long/{lid}")
        elif lid in existing_long_on_main:
            errs += _existing_long_problems(lid, rels, long_state.get(lid), existing_long_on_main[lid])
        elif int(lid[:3]) <= top:
            errs.append(f"new long folder {lid}: its number must be greater than every long number on main "
                        f"(highest {top:03d})")
        else:
            errs += [f"long/{lid}/{rel}: a new long folder may hold only start-stage files (story.yml, SCRIPT.md, "
                     f"meta.yml, shared/<file>.ts|md, ch<N>/SCRIPT.md|chapter.json|voice.wav|words.json)"
                     for _, rel in rels if not LONG_START_RE.fullmatch(rel)]
    return list(dict.fromkeys(errs))


def main_long_facts(base, repo):
    """(existing_long_on_main, long_state) on main (= base), for long_path_problems"""
    existing, state = {}, {}
    for lid in _ls(base, "long", repo, dirs=True):
        out = _git("ls-tree", "-r", "-z", "--name-only", f"{base}:long/{lid}", repo=repo)
        existing[lid] = {f for f in out.split("\0") if f}
        story = _git("show", f"{base}:long/{lid}/story.yml", repo=repo) \
            if _exists(base, f"long/{lid}/story.yml", repo) else None
        rs = None
        if _exists(base, f"state/render-long/{lid}.json", repo):
            try:
                rs = json.loads(_git("show", f"{base}:state/render-long/{lid}.json", repo=repo))
            except ValueError:
                rs = "unreadable"
        state[lid] = long_state_of(story, rs, _exists(base, f"state/posted-long/L{lid}.json", repo))
    return existing, state


def long_ledger_problems(lid, entries, ledger):
    """a long/ folder needs exactly one coded ledger entry L<NNN>-<slug> with video long/<NNN>-<slug>"""
    n = sum(1 for e in entries if isinstance(e, dict) and ledger.is_long(e) and e.get("video") == f"long/{lid}"
            and e.get("status") == "coded")
    if n == 1:
        return []
    return [f"{n} coded long entries in stories/ledger.yml for video 'long/{lid}' (need exactly one)"]


def long_content_problems(base, repo, long_ids, existing_long, ledger):
    """the merged tree's touched long folders (long_check at the right stage, ledger entry, drops).
    Returns (problems, still lines, render lines). Never raises."""
    import long_check
    errs, stills, renders = [], [], []
    try:
        entries, _ = ledger.load(repo)
        status = {e.get("id"): e.get("status") for e in entries if isinstance(e, dict)}
        base_entries = None
        for lid, rels in long_ids.items():
            if lid == LONG_SAMPLE:
                continue        # path_problems rejects it
            folder = repo / "long" / lid
            if not folder.is_dir():         # deleted completely: only as a drop
                if base_entries is None:
                    base_entries = _base_list(base, "stories/ledger.yml", repo, ledger)
                ids = [e.get("id") for e in base_entries if isinstance(e, dict) and ledger.is_long(e)
                       and e.get("video") == f"long/{lid}" and e.get("status") == "coded"]
                if not (lid in existing_long and ids and all(status.get(i) == "dropped" for i in ids)):
                    errs.append(f"long/{lid}: a long folder may be deleted only when it is on main and its ledger "
                                f"entry becomes dropped in this diff")
                continue
            errs += [f"long/{lid}: {p}" for p in long_ledger_problems(lid, entries, ledger)]
            if lid not in existing_long:
                errs += [f"long/{lid}: {p}" for p in long_check.problems(folder, "start")]
                story = long_check._read_yaml(folder / "story.yml", "story.yml")[0] \
                    if (folder / "story.yml").is_file() else None
                if isinstance(story, dict) and story.get("posted") is True:
                    errs.append(f"long/{lid}: a new long folder may not say posted: true")
                continue
            frames = long_check.chapter_frames(folder)
            for n in long_chapters(rels):
                errs += [f"long/{lid}: {p}" for p in long_check.problems(folder, f"chapter:{n}")]
                if n in frames:
                    stills.append(f"long {lid} ch{n} {frames[n]}")
                renders.append(f"{lid}/ch{n}")
        return list(dict.fromkeys(errs)), stills, renders
    except Exception as e:  # noqa: BLE001 - a content rejection, never a traceback
        return [f"long: cannot check the long folders ({' '.join(str(e).split()) or type(e).__name__})"], [], []


def main(argv):
    if argv[:1] == ["--branch"] and len(argv) == 2:
        ok = branch_ok(argv[1])
        print("ok" if ok else f"not a writer branch name: {argv[1]!r} (want claude/<name>, not claude/smoke-*)")
        return 0 if ok else 1
    if argv[:1] == ["--record-failure"] and len(argv) in (3, 4):
        print(json.dumps(record_failure(_repo() / "state", argv[1], argv[2], argv[3] if len(argv) == 4 else "")))
        return 0
    if argv[:1] == ["--record-infra"] and len(argv) == 3:
        print(json.dumps(record_infra_failure(_repo() / "state", argv[1], argv[2])))
        return 0
    if argv[:1] == ["--prune-failures"] and len(argv) in (1, 3) and argv[1:2] in ([], ["--rejected-out"]):
        state = _repo() / "state"
        for s_ in stale_records(load_failures(state), set(remote_branches(_repo()))):
            (state / "accept" / f"{s_}.json").unlink()
            print(f"pruned state/accept/{s_}.json")
        if len(argv) == 3:
            Path(argv[2]).write_text(rejected_body(parked_records(state)), encoding="utf-8")
        return 0
    if argv[:1] == ["--find"]:
        opts = dict(zip(argv[1::2], argv[2::2]))
        if len(argv) % 2 == 0 or set(opts) - {"--only", "--tripwire-out"}:
            print(__doc__, file=sys.stderr)
            return 2
        res = find(_repo(), only=opts.get("--only") or None)
        if opts.get("--tripwire-out"):
            Path(opts["--tripwire-out"]).write_text(tripwire_body(res["tripped"]) if res["tripped"] else "",
                                                    encoding="utf-8")
        print(json.dumps(res))
        return 0
    paths_only = "--paths-only" in argv
    argv = [a for a in argv if a != "--paths-only"]
    outs = {}
    for flag in ("--videos-out", "--long-out"):
        if flag in argv:
            i = argv.index(flag)
            if i + 1 >= len(argv):
                print(__doc__, file=sys.stderr)
                return 2
            outs[flag] = argv[i + 1]
            del argv[i:i + 2]
    videos_out, long_out = outs.get("--videos-out"), outs.get("--long-out")
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    base, head = argv
    repo = _repo()
    changed = changes(base, head, repo)
    existing, held = main_facts(base, repo)
    # long/ paths have their own rules (long_path_problems); a branch without them is checked exactly as before
    errs = path_problems([c for c in changed if not c[1].startswith("long/")], held, existing)
    long_ids = touched_long(changed)
    existing_long = {}
    if any(p.startswith("long/") for _, p in changed):
        existing_long, long_state = main_long_facts(base, repo)
        errs += long_path_problems(changed, long_state, existing_long)
    vids = touched_videos(changed)
    long_stills, long_renders = [], []
    if not paths_only:
        import ledger
        import video_check
        from audio import spec
        # a folder the branch deleted completely (a dropped video) has nothing to check or render
        alive = [v for v in vids if (repo / "videos" / v).is_dir()]
        gone = [v for v in vids if v not in alive]
        for vid in alive:
            errs += [f"videos/{vid}: {p}" for p in video_check.problems(repo / "videos" / vid)]
            errs += [f"videos/{vid}: {p}" for p in video_check.template_problems(repo / "videos" / vid)]
        errs += drop_problems(base, repo, gone, held, ledger)
        errs += story_problems(base, repo, changed, alive, ledger)
        if long_ids:
            ps, long_stills, long_renders = long_content_problems(base, repo, long_ids, existing_long, ledger)
            errs += ps
        if videos_out and not errs:
            Path(videos_out).write_text("".join(f"{v} {spec.frames(repo / 'videos' / v)}\n" for v in alive)
                                        + "".join(f"{x}\n" for x in long_stills), encoding="utf-8")
        if long_out and not errs:
            Path(long_out).write_text("".join(f"{x}\n" for x in long_renders), encoding="utf-8")
    print("\n".join(errs) if errs else f"accepted: {len(changed)} changed file(s), video folder(s): "
          f"{' '.join(vids) or 'none'}" + (f", long folder(s): {' '.join(long_ids)}" if long_ids else ""))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
