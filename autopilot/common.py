"""Shared helpers for posting: config, queue naming, posted/approved state, time, run summary.
(Adapted from FactPop's autopilot/common.py: no playlists, no Instagram, ids instead of <playlist>-<n>-<slug>.)"""
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "config.yml"
STATE = ROOT / "state"
VIDEOS = ROOT / "videos"
LONG = ROOT / "long"
TEMPLATE_IDS = ("000-bridge",)      # the template is never queued or posted, whatever its files say
# Queue files are <id>.mp4 + <id>.yml; the id is the video folder name (same pattern as tools/video_check.py)
ID_RE = re.compile(r"\d{3}-[a-z0-9-]{3,50}")
NAME_RE = re.compile(r"^(\d{3}-[a-z0-9-]{3,50})\.(mp4|yml)$")
# long videos (queue-long release): L<NNN>-<slug>.mp4 + .yml, and an optional .jpg thumbnail
LONG_NAME_RE = re.compile(r"^(L\d{3}-[a-z0-9-]{3,50})\.(mp4|yml|jpg)$")


def load_config():
    cfg = yaml.safe_load(CONFIG.read_text(encoding="utf-8"))
    if not isinstance(cfg, dict):
        raise RuntimeError("config.yml must be a mapping")
    return cfg


def now():
    return datetime.now(timezone.utc)


def iso(dt=None):
    return (dt or now()).isoformat(timespec="seconds")


class Item:
    """One video in the queue: <id>.mp4 + <id>.yml (+ <id>.jpg thumbnail for a long video, when present)"""

    def __init__(self, vid, jpg=False):
        self.id = vid
        self.mp4, self.yml = f"{vid}.mp4", f"{vid}.yml"
        self.jpg = f"{vid}.jpg" if jpg else None
        self.meta = None

    def __repr__(self):
        return self.id


def group_assets(names, long=False):
    """Turn the queue's file names into Items (sorted by id), plus a list of problems. long=True reads the queue-long
    names (L001-some-title.mp4 / .yml, optional .jpg thumbnail)."""
    seen, problems = {}, []
    rx = LONG_NAME_RE if long else NAME_RE
    for n in names:
        m = rx.match(n)
        if not m:
            pattern = "<id>.mp4 / <id>.yml / <id>.jpg (id like L001-some-title)" if long else                 "<id>.mp4 / <id>.yml (id like 001-some-title)"
            problems.append(f"'{n}' doesn't follow the naming pattern {pattern}")
            continue
        seen.setdefault(m.group(1), set()).add(m.group(2))
    items = []
    for vid, exts in seen.items():
        if not {"mp4", "yml"} <= exts:
            problems.append(f"{vid} is missing its .{({'mp4', 'yml'} - exts).pop()} file")
            continue
        items.append(Item(vid, jpg="jpg" in exts))
    items.sort(key=lambda i: i.id)
    return items, problems


# ---------------------------------------------------------------- state/posted and state/approved.yml
def posted_dir(long=False):
    return STATE / ("posted-long" if long else "posted")


def load_posted(long=False):
    """{id: record} from state/posted/*.json (long videos: state/posted-long/*.json)"""
    d = posted_dir(long)
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(d.glob("*.json"))} if d.is_dir() else {}


def write_posted(vid, record, long=False):
    posted_dir(long).mkdir(parents=True, exist_ok=True)
    (posted_dir(long) / f"{vid}.json").write_text(json.dumps(record, indent=1) + "\n", encoding="utf-8")


def load_approved():
    """the ids listed in state/approved.yml (`approved: [ids]`); a missing file or an empty list means none.
    A malformed file raises (fail closed: nothing posts on a file we cannot read)."""
    p = STATE / "approved.yml"
    if not p.exists():
        return []
    data = yaml.safe_load(p.read_text(encoding="utf-8"))
    ids = (data or {}).get("approved") if isinstance(data, dict) or data is None else None
    if ids is None:
        ids = []
    if not isinstance(ids, list) or not all(isinstance(i, str) for i in ids):
        raise RuntimeError("state/approved.yml must look like:  approved: [001-some-id, 002-other-id]")
    return ids


def load_render_states():
    d = STATE / "render"
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(d.glob("*.json"))} if d.is_dir() else {}


# ---------------------------------------------------------------- long videos in the making (reports only)
LONG_SHOWN = (None, "building", "assembling", "held")     # queued ones are counted in the queue; dropped ones are gone


def load_long_videos():
    """({folder id: story.yml mapping} of the long/<NNN-slug>/ folders with a readable story.yml,
    {folder id: state/render-long JSON, None when unreadable})"""
    stories, states = {}, {}
    for d in sorted(LONG.iterdir()) if LONG.is_dir() else []:
        f = d / "story.yml"
        if d.is_dir() and ID_RE.fullmatch(d.name) and f.is_file():
            try:
                story = yaml.safe_load(f.read_text(encoding="utf-8"))
            except Exception:  # noqa: BLE001 - a report never fails on one bad file
                continue
            if isinstance(story, dict):
                stories[d.name] = story
    sd = STATE / "render-long"
    for f in sorted(sd.glob("*.json")) if sd.is_dir() else []:
        try:
            states[f.stem] = json.loads(f.read_text(encoding="utf-8"))
        except ValueError:
            states[f.stem] = None
    return stories, states


def long_progress(stories, states, posted_long=()):
    """[{id, status, chapters, passed, held, retry}] of the long videos being made: a story.yml on main, not posted
    (`posted: true` or a state/posted-long/L<id> record), render-long status missing, building, assembling or held.
    Pure."""
    out = []
    for fid in sorted(stories):
        story = stories[fid]
        st = states.get(fid)
        status = st.get("status") if isinstance(st, dict) else None
        if story.get("posted") is True or f"L{fid}" in set(posted_long) or status not in LONG_SHOWN:
            continue
        chs = (st.get("chapters") if isinstance(st, dict) else None) or {}
        count = {s: sum(1 for c in chs.values() if isinstance(c, dict) and c.get("status") == s)
                 for s in ("passed", "held", "retry")}
        n = len(story.get("chapters") or []) if isinstance(story.get("chapters"), list) else 0
        out.append({"id": fid, "status": status or "building", "chapters": n, **count})
    return out


def long_progress_line(p):
    """'002-big-fire (building): 3/6 chapters passed, 1 held, 0 retry' """
    return (f"{p['id']} ({p['status']}): {p['passed']}/{p['chapters']} chapters passed, {p['held']} held, "
            f"{p['retry']} retry")


def is_template(vid, meta=None):
    """True when vid must never be posted: a known template id, a queue yml with `template: true`, or (when the folder
    exists) videos/<id>/meta.yml with `template: true`. An unreadable meta.yml counts as a template (fail closed)."""
    if vid in TEMPLATE_IDS or (isinstance(meta, dict) and meta.get("template") is True):
        return True
    p = VIDEOS / vid / "meta.yml"
    if not p.exists():
        return False
    try:
        data = yaml.safe_load(p.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return True
    return isinstance(data, dict) and data.get("template") is True


class ConfigError(RuntimeError):
    pass


_MISSING = object()
BOOL_KEYS = ("paused", "require_approval", "youtube.enabled", "youtube.made_for_kids", "youtube.contains_synthetic_media")


def check_config(cfg):
    """these flags must be real YAML booleans (a quoted "false" is truthy in Python): raises ConfigError otherwise"""
    bad = []
    for path in BOOL_KEYS:
        node = cfg
        for part in path.split("."):
            node = node.get(part, _MISSING) if isinstance(node, dict) else _MISSING
        if not isinstance(node, bool):
            bad.append(f"{path} (got {'nothing' if node is _MISSING else repr(node)})")
    if bad:
        raise ConfigError("config.yml: these must be true or false, without quotes: " + "; ".join(bad))


# ---------------------------------------------------------------- metadata
def youtube_description(meta, cfg):
    footer = cfg["youtube"].get("description_footer", "").strip()
    return meta["description"].strip() + ("\n\n" + footer if footer else "") + "\n"


def validate_meta(meta, cfg):
    errs = []
    if not isinstance(meta, dict):
        return ["the .yml file is empty or not valid"]
    for field in ("title", "description"):
        if not meta.get(field):
            errs.append(f"needs a '{field}'")
    if errs:
        return errs
    t = str(meta["title"]).strip()
    if len(t) > 100:
        errs.append(f"title is {len(t)} characters (YouTube max 100)")
    if "<" in t or ">" in t:
        errs.append("title can't contain < or >")
    if len(youtube_description(meta, cfg).encode("utf-8")) > 5000:     # YouTube counts UTF-8 bytes
        errs.append("description + footer is over 5,000 bytes (UTF-8)")
    if len(",".join(str(x) for x in (meta.get("tags") or []))) > 450:
        errs.append("tags are over YouTube's ~500 character limit")
    return errs


def summary(text):
    print(text)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(text + "\n")
