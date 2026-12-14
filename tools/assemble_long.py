"""Assemble one long video (assemble-long.yml): join the chapter parts from the `long-parts` release into
L<NNN>-<slug>.mp4, write its queue yml (description with the chapter timestamps and the sources) and its thumbnail
L<NNN>-<slug>.jpg, for the queue-long release that post-long.yml posts from.

Usage (paths relative to the repo root unless given):
  python tools/assemble_long.py [--state-dir state] [--long-dir long] status ID
      print the video's state status (`none` without a state); the workflow goes on only for `assembling`.
  python tools/assemble_long.py [--long-dir long] parts ID
      print the part names to download, one per line: L<ID>-ch<N>.mp4 for every chapter of long/<ID>/story.yml.
  python tools/assemble_long.py [--long-dir long] build ID --parts DIR --out DIR [--font F] [--config F]
      probe every part (1920x1080, 30 fps, AAC audio), join them with `-f concat -c copy`, check the total and chapter
      lengths and the loudness (-15..-13 LUFS integrated), make the thumbnail and the queue yml. Writes
      DIR/L<ID>.mp4, .yml, .jpg and DIR/problems.txt (one problem per line, empty when clean). Exit 0 clean, 1 with
      problems, 2 on a usage error.
  python tools/assemble_long.py [--state-dir state] queued ID --run RUN [--out F]
      (through tools/save_state.sh) assembling -> queued (queued_at, queued_by RUN). Prints {"id", "action", "state"}:
      action `queued` when this run queued it (also on a retry of this run's own save), `skip` otherwise.
  python tools/assemble_long.py [--state-dir state] hold ID --run RUN [--reason T ...] [--reasons-file F] [--if-queued]
         [--out F]
      (through tools/save_state.sh) assembling (not with --if-queued), or queued by this same RUN (its upload failed)
      -> held with the reasons (held_at). Prints {"id", "action": held|skip, "state"}. Anything else (a late or
      duplicate run) is a skip.

timestamps(), queue_yml(), check() and thumbnail_cmd() are pure; probe(), loudness() and build() run ffmpeg.
"""
import argparse
import json
import math
import os
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))

import render_long_state as rls  # noqa: E402

WIDTH, HEIGHT, FPS = 1920, 1080, 30
TOTAL_MIN, TOTAL_MAX = 8 * 60, 12 * 60          # seconds of the whole video
CHAPTER_MIN, CHAPTER_MAX = 75, 115              # seconds of one chapter part
LUFS_MIN, LUFS_MAX = -15.0, -13.0               # integrated loudness of the joined video (EBU R128)
JOIN_TOL = 1.0                                  # joined duration vs the sum of the parts, seconds
DESCRIPTION_MAX = 5000                          # YouTube, UTF-8 bytes; validate_meta: description + footer + "\n"
TAGS_MAX = 450                                  # common.validate_meta: ",".join(tags)
PROSE_MIN = 100                                 # bytes: the writer's description is never cut shorter
THUMB_W, THUMB_H = 1280, 720
THUMB_MAX_BYTES = 2 * 1024 * 1024               # YouTube's custom thumbnail limit
# the thumbnail frame: the bottom 20 % (subtitle band) cut away, then 16:9 around the centre
CROP_H = HEIGHT * 4 // 5                        # 864
CROP_W = CROP_H * 16 // 9                       # 1536
CROP_X = (WIDTH - CROP_W) // 2                  # 192
FONT = ROOT / "public" / "fonts" / "Poppins-Bold.ttf"
THUMB_STYLE = {"fontsize": 96, "borderw": 9, "x": 44, "y": 48, "line_step": 112}
THUMB_COLORS = ("white", "0xffd23f")
SAFE_PATH_RE = re.compile(r"[A-Za-z0-9_./-]+")
STATUSES = ("building", "assembling", "queued", "dropped", "held")


# ---------------------------------------------------------------- pure parts

def part_name(vid, n):
    return f"L{vid}-ch{n}.mp4"


def chapters_of(story):
    """[(n, title)] of a parsed story.yml, in order"""
    out = []
    chs = story.get("chapters") if isinstance(story, dict) else None
    for c in chs if isinstance(chs, list) else []:
        if isinstance(c, dict) and isinstance(c.get("n"), int) and not isinstance(c.get("n"), bool):
            out.append((c["n"], str(c.get("title") or "").strip()))
    return out


def _clock(seconds):
    s = int(math.floor(seconds + 1e-6))
    h, rest = divmod(s, 3600)
    m, s = divmod(rest, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def timestamps(durations, titles):
    """"0:00 Title" lines, one per chapter: each starts at the sum of the earlier durations, rounded down (a chapter
    marker never points past the chapter's real start)"""
    if len(durations) != len(titles):
        raise ValueError(f"{len(durations)} durations for {len(titles)} titles")
    if not all(str(t).strip() for t in titles):
        raise ValueError("every chapter needs a non-empty title for its timestamp")
    lines, t = [], 0.0
    for d, title in zip(durations, titles):
        lines.append(f"{_clock(t)} {' '.join(str(title).split())}")
        t += d
    return "\n".join(lines)


def check(durations, total=(TOTAL_MIN, TOTAL_MAX), chapter=(CHAPTER_MIN, CHAPTER_MAX)):
    """problems with the part lengths: the whole video 8:00-12:00, each chapter 75-115 s"""
    out = []
    if not durations:
        return ["no chapter parts"]
    for i, d in enumerate(durations, 1):
        if not chapter[0] <= d <= chapter[1]:
            out.append(f"chapter {i} is {d:.1f} s, {chapter[0]}-{chapter[1]} s needed")
    tot = sum(durations)
    if not total[0] <= tot <= total[1]:
        out.append(f"the video is {_clock(tot)} ({tot:.1f} s), {_clock(total[0])}-{_clock(total[1])} needed")
    return out


def _clean(text):
    # YouTube rejects a description with < or > (invalidDescription)
    return str(text).replace("<", "\u2039").replace(">", "\u203a")


def _bytes(text):
    """YouTube's description limit counts UTF-8 bytes, not characters"""
    return len(text.encode("utf-8"))


def _cut(text, n):
    """text cut to at most n UTF-8 bytes (the ellipsis included) at a word boundary, with an ellipsis"""
    if _bytes(text) <= n:
        return text
    room = n - _bytes("\u2026")
    cut = text.encode("utf-8")[:max(room, 0)].decode("utf-8", errors="ignore").rstrip()
    sp = cut.rfind(" ")
    if sp >= len(cut) // 2:
        cut = cut[:sp].rstrip()
    return cut.rstrip(".,;:-") + "\u2026"


SOURCES_HEAD_RE = re.compile(r"^\s*sources?\s*:", re.I)
SOURCE_ITEM_RE = re.compile(r"^\s*(?:[-*\u2022]|\d+[.)])?\s*(?:https?://\S+)?\s*$", re.I)


def strip_sources_block(prose):
    """the writer's description without a trailing sources block: the last line starting `Sources:` / `Source:` and
    everything after it, when what follows the heading is only URLs, list markers and blank lines (a heading line
    may carry URLs itself). Anything else (inline links, a mention of sources mid-prose) stays."""
    lines = prose.split("\n")
    for i in range(len(lines) - 1, -1, -1):
        if SOURCES_HEAD_RE.match(lines[i]):
            rest = SOURCES_HEAD_RE.sub("", lines[i], count=1)
            if all(SOURCE_ITEM_RE.match(x) for x in [rest] + lines[i + 1:]):
                return "\n".join(lines[:i]).rstrip()
            return prose
    return prose


def queue_yml(meta, story, durations, footer=""):
    """the queue-long .yml {title, description, tags}: description = meta.yml description, a blank line, the chapter
    timestamps, a blank line, "Sources:" and the meta.yml source URLs (a trailing sources block of the writer's own is
    replaced, see strip_sources_block; inline links stay). common.youtube_description adds the channel footer, so with `footer` the
    description is fitted to YouTube's 5,000 UTF-8 bytes: the writer's prose is cut at a word (with an ellipsis),
    never the timestamps or the sources; raises ValueError when even PROSE_MIN bytes of prose do not fit. Trailing
    tags are dropped until ",".join(tags) fits TAGS_MAX."""
    titles = [t for _, t in chapters_of(story)]
    stamps = timestamps(durations, titles)
    urls = [str(u).strip() for u in meta.get("sources") or [] if str(u).strip()]
    prose = _clean(strip_sources_block(str(meta.get("description") or "").strip()))
    tail = "\n\n" + stamps
    if urls:
        tail += "\n\n" + "Sources:\n" + "\n".join(urls)
    tail = _clean(tail)
    footer = str(footer or "").strip()
    budget = DESCRIPTION_MAX - _bytes("\n") - (_bytes("\n\n" + footer) if footer else 0)
    room = budget - _bytes(tail)
    if _bytes(prose) > room:
        if room < PROSE_MIN:
            raise ValueError(f"the description cannot fit YouTube's {DESCRIPTION_MAX} bytes: the timestamps and "
                             f"{len(urls)} sources take {_bytes(tail)}")
        prose = _cut(prose, room)
    tags = [str(t) for t in meta.get("tags") or []]
    while tags and len(",".join(tags)) > TAGS_MAX:
        tags.pop()
    return {"title": str(meta.get("title") or "").strip(), "description": prose + tail, "tags": tags}


def _ff_path(p):
    """a path for a filtergraph option value: relative to the working directory when possible, forward slashes, and
    only [A-Za-z0-9_./-] (the paths are the workflow's own; anything else is refused rather than escaped)"""
    s = str(p)
    try:
        s = os.path.relpath(s)
    except ValueError:              # another drive (Windows)
        pass
    s = s.replace("\\", "/")
    if not SAFE_PATH_RE.fullmatch(s):
        raise ValueError(f"{p!r}: a filtergraph path may only use A-Z a-z 0-9 _ . / -")
    return s


def thumb_text(line):
    """a thumbnail line as written to its textfile: one line of plain text (control characters and runs of
    whitespace become one space). The text never enters the filtergraph: drawtext reads it from the file with
    expansion=none, so : ' \\ % , ; [ ] are drawn as they are."""
    return " ".join("".join(ch if ch.isprintable() else " " for ch in str(line)).split())


def thumbnail_cmd(story, part_paths, font, out="thumb.jpg", textfiles=("thumb_line1.txt", "thumb_line2.txt")):
    """the ffmpeg command for the thumbnail: frame `thumbnail.frame` (at frame / 30 s) of the part of chapter
    `thumbnail.chapter` (part_paths: {n: path}), the bottom 20 % cut away and 16:9 around the centre
    (crop 1536x864+192+0), scaled to 1280x720, the 1-2 lines drawn upper left in Poppins-Bold (line 1 white, line 2
    #ffd23f) with a thick black border, read from `textfiles` (the caller writes them with thumb_text)."""
    th = story["thumbnail"]
    n, frame = int(th["chapter"]), int(th["frame"])
    lines = [x for x in th.get("lines") or []][:2]
    if not lines:
        raise ValueError("story.yml thumbnail has no lines")
    src = part_paths[n]
    st = THUMB_STYLE
    filters = [f"crop={CROP_W}:{CROP_H}:{CROP_X}:0", f"scale={THUMB_W}:{THUMB_H}:flags=lanczos"]
    for i, _ in enumerate(lines):
        filters.append(
            f"drawtext=fontfile='{_ff_path(font)}':textfile='{_ff_path(textfiles[i])}':expansion=none"
            f":fontsize={st['fontsize']}:fontcolor={THUMB_COLORS[i]}:borderw={st['borderw']}:bordercolor=black"
            f":x={st['x']}:y={st['y'] + i * st['line_step']}")
    return ["ffmpeg", "-v", "error", "-y", "-ss", f"{frame / FPS:.3f}", "-i", str(src), "-frames:v", "1",
            "-vf", ",".join(filters), "-q:v", "2", str(out)]


def part_problems(name, info):
    """problems of one probed part: one 1920x1080 30 fps video stream and AAC audio"""
    out = []
    streams = info.get("streams") or []
    v = [s for s in streams if s.get("codec_type") == "video"]
    a = [s for s in streams if s.get("codec_type") == "audio"]
    if not v:
        out.append(f"{name}: no video stream")
    else:
        s = v[0]
        if (s.get("width"), s.get("height")) != (WIDTH, HEIGHT):
            out.append(f"{name}: {s.get('width')}x{s.get('height')}, {WIDTH}x{HEIGHT} needed")
        try:
            fps = Fraction(str(s.get("r_frame_rate") or s.get("avg_frame_rate")))
        except (ValueError, ZeroDivisionError):
            fps = None
        if fps != FPS:
            out.append(f"{name}: {s.get('r_frame_rate')} fps, {FPS} needed")
    if not a:
        out.append(f"{name}: no audio stream")
    elif a[0].get("codec_name") != "aac":
        out.append(f"{name}: audio is {a[0].get('codec_name')}, AAC needed")
    if _duration(info) is None:
        out.append(f"{name}: unknown duration")
    return out


def _duration(info):
    try:
        d = float((info.get("format") or {}).get("duration"))
    except (TypeError, ValueError):
        return None
    return d if d > 0 and math.isfinite(d) else None


# ---------------------------------------------------------------- ffmpeg

def _run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def probe(path):
    """ffprobe's streams and format of a file, as JSON; raises RuntimeError when it fails"""
    r = _run(["ffprobe", "-v", "error", "-show_entries",
              "stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate:format=duration",
              "-of", "json", str(path)])
    if r.returncode:
        raise RuntimeError(f"ffprobe failed: {' '.join(r.stderr.split())[:200]}")
    return json.loads(r.stdout)


LUFS_RE = re.compile(r"^\s*I:\s+(-?\d+(?:\.\d+)?|-inf)\s+LUFS", re.M)


def loudness(path):
    """the integrated loudness (LUFS) of the file's first audio stream, from ffmpeg's ebur128 summary"""
    r = _run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-map", "0:a:0", "-af", "ebur128=framelog=quiet",
              "-f", "null", "-"])
    found = LUFS_RE.findall(r.stderr)
    if r.returncode or not found:
        raise RuntimeError(f"ebur128 failed: {' '.join(r.stderr.split())[-200:]}")
    return float("-inf") if found[-1] == "-inf" else float(found[-1])


def concat(paths, out, list_file):
    lines = []
    for p in paths:
        q = Path(p).resolve().as_posix().replace("'", "'\\''")
        lines.append(f"file '{q}'")
    Path(list_file).write_text("\n".join(lines) + "\n", encoding="utf-8")
    r = _run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file), "-c", "copy",
              "-movflags", "+faststart", str(out)])
    if r.returncode:
        raise RuntimeError(f"concat failed: {' '.join(r.stderr.split())[:300]}")


def make_thumbnail(story, part_paths, font, out_dir, name):
    """write the thumbnail; returns its path. Re-encodes at a lower quality when the jpg is over 2 MB."""
    out_dir = Path(out_dir)
    lines = [thumb_text(x) for x in story["thumbnail"]["lines"][:2]]
    files = [out_dir / f"thumb_line{i + 1}.txt" for i in range(len(lines))]
    for f, t in zip(files, lines):
        f.write_bytes(t.encode("utf-8"))            # no trailing newline: drawtext would draw it
    jpg = out_dir / name
    for q in ("2", "5", "9"):
        cmd = thumbnail_cmd(story, part_paths, font, jpg, files)
        cmd[cmd.index("-q:v") + 1] = q
        r = _run(cmd)
        if r.returncode or not jpg.is_file() or jpg.stat().st_size == 0:
            raise RuntimeError(f"thumbnail failed: {' '.join(r.stderr.split())[:300] or 'no frame (frame past the end?)'}")
        if jpg.stat().st_size < THUMB_MAX_BYTES:
            return jpg
    raise RuntimeError(f"thumbnail is {jpg.stat().st_size} bytes, YouTube allows under {THUMB_MAX_BYTES}")


def _load_yaml(path):
    import yaml
    data = yaml.safe_load(Path(path).read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"{path} is not a mapping")
    return data


def _footer(config):
    try:
        return str(((_load_yaml(config).get("youtube") or {}).get("description_footer")) or "")
    except (OSError, ValueError):
        return ""


def build(long_dir, vid, parts_dir, out_dir, font=FONT, config=ROOT / "config.yml", limits=None):
    """join, check, thumbnail and queue yml; returns the problems (empty = the three L<ID> files are in out_dir).
    limits: {"total": (lo, hi), "chapter": (lo, hi), "lufs": (lo, hi)} to override the checks (tests)."""
    import yaml
    sys.path.insert(0, str(ROOT / "autopilot"))
    import common
    limits = limits or {}
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    folder = Path(long_dir) / vid
    try:
        story = _load_yaml(folder / "story.yml")
        meta = _load_yaml(folder / "meta.yml")
    except (OSError, ValueError, yaml.YAMLError) as e:
        return [f"cannot read long/{vid}: {' '.join(str(e).split())[:200]}"]
    chs = chapters_of(story)
    if not chs:
        return [f"long/{vid}/story.yml has no chapters"]
    problems, paths, durations = [], {}, []
    for n, _ in chs:
        p = Path(parts_dir) / part_name(vid, n)
        if not p.is_file() or p.stat().st_size == 0:
            problems.append(f"{p.name} is missing from long-parts")
            continue
        try:
            info = probe(p)
        except (RuntimeError, ValueError) as e:
            problems.append(f"{p.name}: {e}")
            continue
        bad = part_problems(p.name, info)
        problems += bad
        paths[n] = p
        durations.append(_duration(info) or 0.0)
    if problems:
        return problems
    problems += check(durations, limits.get("total", (TOTAL_MIN, TOTAL_MAX)),
                      limits.get("chapter", (CHAPTER_MIN, CHAPTER_MAX)))
    if problems:
        return problems
    mp4 = out_dir / f"L{vid}.mp4"
    try:
        concat([paths[n] for n, _ in chs], mp4, out_dir / "concat.txt")
        info = probe(mp4)
        bad = part_problems(mp4.name, info)
        if bad:
            return bad
        joined = _duration(info)
        if abs(joined - sum(durations)) > JOIN_TOL:
            return [f"{mp4.name} is {joined:.2f} s, the parts add up to {sum(durations):.2f} s"]
        lufs, (lo, hi) = loudness(mp4), limits.get("lufs", (LUFS_MIN, LUFS_MAX))
        if not lo <= lufs <= hi:
            problems.append(f"{mp4.name} is {lufs:.1f} LUFS integrated, {lo:g} to {hi:g} needed")
        th = story.get("thumbnail") if isinstance(story.get("thumbnail"), dict) else {}
        lines = th.get("lines")
        if not (isinstance(lines, list) and 1 <= len(lines) <= 2
                and all(isinstance(x, str) and thumb_text(x) for x in lines)):
            problems.append("story.yml thumbnail.lines must be 1-2 non-empty strings")
        elif th.get("chapter") not in paths:
            problems.append(f"story.yml thumbnail.chapter {th.get('chapter')!r} is not a chapter")
        else:
            d = durations[[n for n, _ in chs].index(th["chapter"])]
            if not isinstance(th.get("frame"), int) or not 0 <= th["frame"] < int(d * FPS):
                problems.append(f"story.yml thumbnail.frame {th.get('frame')!r} is not inside chapter {th['chapter']}")
            else:
                make_thumbnail(story, paths, font, out_dir, f"L{vid}.jpg")
    except (RuntimeError, ValueError) as e:
        problems.append(str(e))
    if problems:
        return problems
    try:
        q = queue_yml(meta, story, durations, _footer(config))
    except ValueError as e:
        return [str(e)]
    cfg = {"youtube": {"description_footer": _footer(config)}}
    problems += [f"queue yml: {e}" for e in common.validate_meta(q, cfg)]
    if problems:
        return problems
    with open(out_dir / f"L{vid}.yml", "w", encoding="utf-8", newline="\n") as f:
        f.write(dump_yml(q))
    return []


def dump_yml(q):
    """the queue yml text; multi-line strings as `|` blocks (readable, and they load back unchanged)"""
    import yaml

    class Dumper(yaml.SafeDumper):
        pass

    def _str(d, s):
        block = "\n" in s and not any(c in s for c in "\r\t") and s == s.strip() and "\n\n\n" not in s
        return d.represent_scalar("tag:yaml.org,2002:str", s, style="|" if block else None)

    Dumper.add_representer(str, _str)
    return yaml.dump(q, Dumper=Dumper, sort_keys=False, allow_unicode=True, width=1000)


# ---------------------------------------------------------------- state

def _now_iso():
    return rls._iso(rls._now())


def set_queued(st, run, now=None):
    """(new state, action queued|skip); pure. assembling -> queued; queued by this same run (a retried save) -> queued"""
    if not isinstance(st, dict):
        return st, "skip"
    st = json.loads(json.dumps(st))
    if st.get("status") == "queued" and run and st.get("queued_by") == str(run):
        return st, "queued"
    if st.get("status") != "assembling":
        return st, "skip"
    st.update(status="queued", queued_at=now or _now_iso(), queued_by=str(run))
    return st, "queued"


def set_held(st, run, reasons, now=None, if_queued=False):
    """(new state, action held|skip); pure. assembling (unless if_queued), or queued by this same run -> held with the
    reasons"""
    if not isinstance(st, dict):
        return st, "skip"
    st = json.loads(json.dumps(st))
    status = st.get("status")
    mine = status == "queued" and bool(run) and st.get("queued_by") == str(run)
    if not (mine or (status == "assembling" and not if_queued)):
        return st, "skip"
    st.update(status="held", reasons=[r for r in reasons if r] or ["assembly failed (see the assemble-long run)"],
              held_at=now or _now_iso())
    return st, "held"


def _state_cmd(fn, state_dir, vid, *args):
    if not isinstance(vid, str) or not rls.ID_RE.fullmatch(vid):
        raise ValueError(f"{vid!r} is not a long video id (<NNN-slug>)")
    st = rls.load(state_dir, vid)
    new, action = fn(st, *args)
    if action != "skip":
        rls.save(state_dir, vid, new)
    return {"id": vid, "action": action, "state": new}


def main(argv):
    ap = argparse.ArgumentParser(description="assemble a long video from its chapter parts")
    ap.add_argument("--state-dir", default=str(ROOT / "state"))
    ap.add_argument("--long-dir", default=str(ROOT / "long"))
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status").add_argument("id")
    sub.add_parser("parts").add_argument("id")
    b = sub.add_parser("build")
    b.add_argument("id")
    b.add_argument("--parts", required=True)
    b.add_argument("--out", required=True)
    b.add_argument("--font", default=str(FONT))
    b.add_argument("--config", default=str(ROOT / "config.yml"))
    for name in ("queued", "hold"):
        s = sub.add_parser(name)
        s.add_argument("id")
        s.add_argument("--run", required=True)
        s.add_argument("--out")
        if name == "hold":
            s.add_argument("--reason", action="append", default=[])
            s.add_argument("--reasons-file")
            s.add_argument("--if-queued", action="store_true",
                           help="hold only when this run queued it (its save was cancelled after the push)")
    a = ap.parse_args(argv)
    if not rls.ID_RE.fullmatch(a.id):
        print(f"{a.id!r} is not a long video id (<NNN-slug>)", file=sys.stderr)
        return 2
    if a.cmd == "status":
        try:
            st = rls.load(a.state_dir, a.id)
        except ValueError as e:
            print(e, file=sys.stderr)
            return 2
        print((st or {}).get("status") or "none")
        return 0
    if a.cmd == "parts":
        try:
            story = _load_yaml(Path(a.long_dir) / a.id / "story.yml")
        except Exception as e:  # noqa: BLE001
            print(f"cannot read long/{a.id}/story.yml: {e}", file=sys.stderr)
            return 2
        for n, _ in chapters_of(story):
            print(part_name(a.id, n))
        return 0
    if a.cmd == "build":
        problems = build(a.long_dir, a.id, a.parts, a.out, a.font, a.config)
        problems = [" ".join(p.split()) for p in problems]
        Path(a.out).mkdir(parents=True, exist_ok=True)
        with open(Path(a.out) / "problems.txt", "w", encoding="utf-8", newline="\n") as f:
            f.write("".join(p + "\n" for p in problems))
        for p in problems:
            print(p)
        if not problems:
            print(f"ok L{a.id}")
        return 1 if problems else 0
    try:
        if a.cmd == "queued":
            out = _state_cmd(set_queued, a.state_dir, a.id, a.run)
        else:
            reasons = list(a.reason)
            if a.reasons_file and Path(a.reasons_file).is_file():
                reasons += [ln.strip() for ln in Path(a.reasons_file).read_text(encoding="utf-8").splitlines()
                            if ln.strip()]
            out = _state_cmd(set_held, a.state_dir, a.id, a.run, reasons, None, a.if_queued)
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
