"""Gate for a long-video folder: is long/<NNN-slug>/ well-formed and safe to merge, render and post unreviewed?

Usage: python tools/long_check.py long/<id> [--stage start|full|chapter:<N>]
Prints `ok <id>` or `<id>: <problem>` lines; exit 0 when clean, 1 when there are problems, 2 on a usage error.
Stages: `start` (story, scripts, voices, shared; chapters may lack code), `chapter:<N>` (chapter N's code must be
complete too), `full` (every chapter complete, the default). The rules are in docs/video-format.md ("Long videos").
"""
import json
import math
import os
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import soundfile as sf  # noqa: E402
import yaml  # noqa: E402

import video_check as vc  # noqa: E402
from audio import spec  # noqa: E402
from script_md import COMMENT, narration, raw_narration  # noqa: E402
from voice import check_duration  # noqa: E402

ALLOWLIST = Path(__file__).resolve().parent / "sources_allowlist.yml"
LONG_KINDS = ("rise", "mystery", "disaster", "true-crime", "what-if", "heist-or-con", "how-it-works")
MIN_CHAPTERS, MAX_CHAPTERS = 5, 8
MIN_FRAMES, MAX_FRAMES = 80 * vc.FPS, 110 * vc.FPS
FRAMES_TOL = 15                      # FRAMES = ceil((last word end + TAIL) * 30) +- 15
TAIL = 1.5                           # seconds of picture after the last word; also the gap counted per chapter in the total
TOTAL_MIN, TOTAL_MAX = 8 * 60, 12 * 60
THUMB_LINE_MAX = 14
FOLDER_MAX = 120 * 1024 * 1024
TOP_FILES = ("story.yml", "SCRIPT.md", "meta.yml")
CH_RE = re.compile(r"ch([1-9]\d?)")
MARK_RE = re.compile(r"<!--\s*src\s+(\d+(?:\s*,\s*\d+)*)\s*-->\s*$")
SOURCE_LINE_RE = re.compile(r"(\d+)\.\s+(\S+)\s*")
URL_RE = re.compile(r"https?://\S+")
TIMESTAMP_RE = re.compile(r"(?<![\w:])\d{1,2}:\d{2}(?::\d{2})?(?![\w:])")


# ---------------------------------------------------------------- small helpers

def _num(x):
    return vc._num(x)


def _int(x):
    return vc._int(x)


def _read_yaml(path, what):
    """(mapping or None, problem or None)"""
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except (OSError, ValueError, yaml.YAMLError) as e:
        return None, f"{what}: cannot read ({str(e).splitlines()[0] if str(e) else type(e).__name__})"
    if not isinstance(data, dict):
        return None, f"{what}: must be a mapping"
    return data, None


def load_allowlist():
    """(exact registrable domains, suffix entries starting with '.'), lower-case; raises ValueError when unreadable"""
    try:
        data = yaml.safe_load(ALLOWLIST.read_text(encoding="utf-8"))
    except (OSError, yaml.YAMLError) as e:
        raise ValueError(f"{ALLOWLIST.name}: cannot read ({e})")
    items = data.get("domains") if isinstance(data, dict) else None
    if not isinstance(items, list) or not items or not all(isinstance(d, str) and d.strip() for d in items):
        raise ValueError(f"{ALLOWLIST.name}: needs `domains:` as a non-empty list of strings")
    items = [d.strip().lower() for d in items]
    return tuple(d for d in items if not d.startswith(".")), tuple(d for d in items if d.startswith("."))


def host_allowed(url, allow):
    """True when the URL's host is a listed domain or a subdomain of one (`en.wikipedia.org` for `wikipedia.org`), or
    ends with a listed suffix entry (`.gov`, `.gov.uk`)"""
    if not vc._url_ok(url):
        return False
    try:
        host = (urlparse(url).hostname or "").lower().rstrip(".")
    except ValueError:
        return False
    if not host:
        return False
    exact, suffixes = allow
    return any(host == d or host.endswith("." + d) for d in exact) or any(host.endswith(s) and len(host) > len(s) for s in suffixes)


def parse_sources(path):
    """({number: url}, problems) from the `## Sources` list (`N. <url>`) of the long video's SCRIPT.md"""
    try:
        lines = Path(path).read_text(encoding="utf-8").splitlines()
    except (OSError, ValueError) as e:
        return {}, [f"SCRIPT.md: cannot read ({e})"]
    start = next((i for i, ln in enumerate(lines) if re.fullmatch(r"##\s+Sources\s*", ln)), None)
    if start is None:
        return {}, ["SCRIPT.md: needs a `## Sources` section with a numbered list `N. <url>`"]
    out, problems = {}, []
    for ln in lines[start + 1:]:
        if ln.startswith("#"):
            break
        if not ln.strip():
            continue
        m = SOURCE_LINE_RE.fullmatch(ln)
        if not m:
            problems.append(f"SCRIPT.md: Sources line {ln.strip()!r} is not `N. <url>`")
            continue
        n, url = int(m.group(1)), m.group(2)
        if n in out:
            problems.append(f"SCRIPT.md: Sources number {n} is used twice")
        elif not vc._url_ok(url):
            problems.append(f"SCRIPT.md: source {n} is not an http(s) URL ({url!r})")
        else:
            out[n] = url
    if not out and not problems:
        problems.append("SCRIPT.md: the `## Sources` section is empty")
    if sorted(out) != list(range(1, len(out) + 1)) and not problems:
        problems.append("SCRIPT.md: Sources must be numbered 1, 2, 3, ... without gaps")
    return out, problems


def chapter_dirs(folder):
    """{n: path} of the ch<N> directories in the folder"""
    out = {}
    for p in sorted(Path(folder).iterdir()):
        m = CH_RE.fullmatch(p.name)
        if m and p.is_dir() and not p.is_symlink():
            out[int(m.group(1))] = p
    return out


def chapter_frames(folder):
    """{n: FRAMES} of every chapter whose Video.tsx declares `export const FRAMES = <int>;`"""
    out = {}
    for n, d in chapter_dirs(folder).items():
        try:
            out[n] = spec.frames(d)
        except (OSError, ValueError):
            pass
    return dict(sorted(out.items()))


def _scan_dir(d, label, out, voice_ok=False):
    """one flat folder: files only (no symlinks, no subfolders), allowed extensions, size limits; returns {name: size}"""
    files = {}
    for p in sorted(d.iterdir(), key=lambda q: q.name):
        if p.is_symlink():
            out.append(f"{label}{p.name}: symbolic links are not allowed")
        elif p.is_dir():
            out.append(f"{label}{p.name}: subdirectories are not allowed")
        elif p.is_file():
            size = p.stat().st_size
            files[p.name] = size
            if p.suffix.lower() not in vc.EXTENSIONS:
                out.append(f"{label}{p.name}: extension {p.suffix or '(none)'!r} not allowed (only {' '.join(vc.EXTENSIONS)})")
            elif p.name == "voice.wav" and voice_ok:
                if size > vc.VOICE_MAX:
                    out.append(f"{label}voice.wav: {size / 1048576:.1f} MB is over the 12 MB limit")
            elif p.suffix.lower() == ".wav":
                out.append(f"{label}{p.name}: only a chapter's voice.wav may be a wav")
            elif size > vc.FILE_MAX:
                out.append(f"{label}{p.name}: {size / 1024:.0f} KB is over the 400 KB limit")
    return files


# ---------------------------------------------------------------- story.yml

def _check_story(story):
    """problems with the parsed story.yml; K and the thumbnail are validated here"""
    out = []
    t = story.get("title")
    if not isinstance(t, str) or not t.strip():
        out.append("story.yml: title must be a non-empty string")
    if story.get("kind") not in LONG_KINDS:
        out.append(f"story.yml: kind {story.get('kind')!r} must be one of {', '.join(LONG_KINDS)}")
    if "posted" in story and not isinstance(story["posted"], bool):
        out.append("story.yml: posted must be true or false")
    chs = story.get("chapters")
    k = 0
    if not isinstance(chs, list) or not chs:
        out.append("story.yml: chapters must be a list of {n, title, seconds}")
    else:
        k = len(chs)
        for i, c in enumerate(chs):
            if not (isinstance(c, dict) and _int(c.get("n")) and isinstance(c.get("title"), str) and c["title"].strip()
                    and _num(c.get("seconds")) and c["seconds"] > 0):
                out.append(f"story.yml: chapters[{i}] must be {{n: integer, title: text, seconds: number > 0}}")
                k = -1
        if k >= 0 and [c["n"] for c in chs] != list(range(1, k + 1)):
            out.append("story.yml: chapter numbers must be 1..K in order, without gaps or repeats")
        if len(chs) < MIN_CHAPTERS or len(chs) > MAX_CHAPTERS:
            out.append(f"story.yml: {len(chs)} chapters, {MIN_CHAPTERS}-{MAX_CHAPTERS} needed")
    th = story.get("thumbnail")
    if not isinstance(th, dict):
        out.append("story.yml: thumbnail must be {chapter, frame, lines}")
    else:
        if not _int(th.get("chapter")) or not (1 <= th["chapter"] <= max(k, 1)):
            out.append(f"story.yml: thumbnail.chapter {th.get('chapter')!r} must be a chapter number (1..{k})")
        if not _int(th.get("frame")) or th["frame"] < 0:
            out.append("story.yml: thumbnail.frame must be an integer >= 0")
        lines = th.get("lines")
        if not (isinstance(lines, list) and 1 <= len(lines) <= 2
                and all(isinstance(x, str) and x.strip() and len(x) <= THUMB_LINE_MAX for x in lines)):
            out.append(f"story.yml: thumbnail.lines must be 1-2 strings of 1-{THUMB_LINE_MAX} characters")
    return out


# ---------------------------------------------------------------- meta.yml

def _check_meta(meta):
    out = vc._check_meta(meta, False)
    if "template" in meta:
        out.append("meta.yml: `template` is not allowed in a long video")
    tags = meta.get("tags")
    if isinstance(tags, list) and not 3 <= len(tags) <= 12:
        out.append(f"meta.yml: {len(tags)} tags, 3-12 needed")
    d = meta.get("description")
    if isinstance(d, str):
        m = TIMESTAMP_RE.search(d)
        if m:
            out.append(f"meta.yml: description contains a timestamp ({m.group(0)!r}); the chapter timestamps are added at assembly")
    lp = meta.get("living_people")
    if not isinstance(lp, list) or not all(_person_ok(x) for x in lp):
        out.append("meta.yml: living_people must be a list of names, each a string or {name: string, aliases: [strings]} "
                   "(empty list when none; no invisible characters)")
    return out


def _person_ok(x):
    if isinstance(x, str):
        return bool(x.strip()) and not _has_invisible(x)
    if isinstance(x, dict) and set(x) <= {"name", "aliases"}:
        al = x.get("aliases", [])
        return _person_ok(x.get("name")) and isinstance(al, list) and all(isinstance(a, str) and _person_ok(a) for a in al)
    return False


def living_people(meta):
    """[(canonical name, [name and aliases])] from meta.yml (invalid entries are reported by _check_meta and skipped)"""
    lp = meta.get("living_people") if isinstance(meta, dict) else None
    out = []
    for x in lp if isinstance(lp, list) else []:
        if _person_ok(x):
            name = (x if isinstance(x, str) else x["name"]).strip()
            aliases = [] if isinstance(x, str) else [a.strip() for a in x.get("aliases", [])]
            out.append((name, [name] + aliases))
    return out


# ---------------------------------------------------------------- living people

SUFFIXES = frozenset(("jr", "sr", "ii", "iii", "iv", "v"))
QUOTES = str.maketrans({"\u2019": "'", "\u2018": "'", "\u02bc": "'", "\u2032": "'"})


def _has_invisible(text):
    """a Unicode format character (category Cf): zero-width space / joiner, bidi controls, BOM, soft hyphen"""
    return any(unicodedata.category(c) == "Cf" for c in text)


def fold(text):
    """NFKC, invisible format characters (Cf) removed, curly apostrophes to ', accents dropped, lower-case: the form names and narration are compared in"""
    t = "".join(c for c in unicodedata.normalize("NFKC", text) if unicodedata.category(c) != "Cf").translate(QUOTES)
    t = "".join(c for c in unicodedata.normalize("NFKD", t) if unicodedata.category(c) != "Mn")
    return t.lower()


def _name_regexes(names):
    """whole-word patterns (on folded text) for a person: for the name and each alias its full phrase, its last word
    without a Jr / Sr / II ... suffix (the one word of a single-word name), and every word (and every part of a
    hyphenated or apostrophe word) of 4 or more letters: surname-first and compound names are covered too"""
    pats = set()
    for name in names:
        words = fold(name).split()
        if not words:
            continue
        pats.add(r"\s+".join(re.escape(w) for w in words))
        core = list(words)
        while len(core) > 1 and core[-1].strip(".,") in SUFFIXES:
            core.pop()
        pats.add(r"\s+".join(re.escape(w) for w in core))
        pats.add(re.escape(core[-1].strip(".,")))
        for w in core:
            for part in [w.strip(".,")] + re.split(r"[-']", w):
                if sum(c.isalpha() for c in part) >= 4:
                    pats.add(re.escape(part.strip(".,'-")))
    return [re.compile(r"(?<!\w)" + p + r"(?!\w)") for p in sorted(pats) if p]


def _mentions(rxs, text):
    t = fold(text)
    return any(rx.search(t) for rx in rxs)


def _non_latin(text):
    """True when the text has a letter that is neither ASCII nor a Latin-script letter (Cyrillic, Greek, ...): look-alikes"""
    return any(c.isalpha() and not c.isascii() and not unicodedata.name(c, "").startswith("LATIN")
               for c in text.translate(QUOTES))   # U+02BC (a "letter") is an apostrophe here


def _check_invisible(chapters):
    """every narration line: no invisible (Cf) characters, no non-Latin letters"""
    out = []
    for n, d in sorted(chapters.items()):
        try:
            raw = raw_narration(d / "SCRIPT.md")
        except (OSError, ValueError):
            continue
        for i, line in enumerate(raw.splitlines(), 1):
            if _has_invisible(line):
                out.append(f"ch{n}/SCRIPT.md: narration line {i} contains an invisible character")
            if _non_latin(line):
                out.append(f"ch{n}/SCRIPT.md: narration line {i} contains non-Latin letters")
    return out


def _check_invisible_texts(texts):
    """titles, thumbnail lines, the description: no invisible characters and no non-Latin look-alike letters"""
    out = []
    for where, text in texts:
        if isinstance(text, str):
            if _has_invisible(text):
                out.append(f"{where} contains an invisible character")
            if _non_latin(text.translate(QUOTES)):
                out.append(f"{where} contains non-Latin letters")
    return out


def _check_ledger_people(folder, people):
    """the video's ledger entry (L<NNN>-<slug> in <repo>/stories/ledger.yml, when the folder sits in <repo>/long/ and
    the entry exists) must list the same living people as meta.yml: `living_people` as plain names, compared folded (case, accents, spacing);
    the key may be left out only when meta.yml names nobody. Accept checks that the entry exists."""
    folder = Path(folder)
    if folder.parent.name != "long":
        return []
    import ledger
    try:
        entries, _ = ledger.load(folder.parent.parent)
    except ValueError as e:
        return [f"stories/ledger.yml: {e}"]
    entry = next((e for e in entries if isinstance(e, dict) and e.get("id") == f"L{folder.name}"), None)
    if entry is None:
        return []
    def key(name):
        return " ".join(fold(name).split())
    want = {key(name) for name, _ in people}
    if "living_people" not in entry:
        return [] if not want else [f"stories/ledger.yml L{folder.name}: needs living_people {sorted(n for n, _ in people)} "
                                    f"(the names of meta.yml living_people)"]
    got = entry["living_people"]
    if not (isinstance(got, list) and all(isinstance(x, str) for x in got)):
        return [f"stories/ledger.yml L{folder.name}: living_people must be a list of names"]
    if {key(x) for x in got} != want:
        return [f"stories/ledger.yml L{folder.name}: living_people {got} must name the same people as meta.yml "
                f"living_people {sorted(n for n, _ in people)}"]
    return []


def _check_people(chapters, people, sources, allow):
    """chapters: {n: ch dir}; every narration line naming a living person must end with `<!-- src a,b -->`.
    Returns (problems, {name: number of correctly marked lines naming them})"""
    out = []
    pats = [(name, _name_regexes(names)) for name, names in people]
    good = {name: 0 for name, _ in people}
    for n, d in sorted(chapters.items()):
        try:
            raw = raw_narration(d / "SCRIPT.md")
        except (OSError, ValueError):
            continue                                   # reported with the chapter's own checks
        for i, line in enumerate(raw.splitlines(), 1):
            m = MARK_RE.search(line)
            body = line[:m.start()] if m else line
            body = COMMENT.sub(" ", body)
            if "<!--" in body or "-->" in body:
                out.append(f"ch{n}/SCRIPT.md: narration line {i} has an unterminated or multi-line comment; "
                           f"use one `<!-- src a,b -->` at the end of the line")
                continue
            for name, rxs in pats:
                if _mentions(rxs, body):
                    ps = _check_mark(f"ch{n}/SCRIPT.md: narration line {i} names {name!r}", m, sources, allow)
                    out += ps
                    good[name] += not ps
    return out, good


def _check_other_mentions(people, good, texts):
    """texts: [(where, text)] outside the narration (titles, thumbnail, description): a living person named there must
    be backed by at least one correctly marked narration line"""
    out = []
    for name, names in people:
        rxs = _name_regexes(names)
        for where, text in texts:
            if isinstance(text, str) and _mentions(rxs, URL_RE.sub(" ", text)) and not good.get(name):
                out.append(f"{where} names {name!r}, but no narration line naming them carries a valid source mark")
    return out


def _check_mark(label, m, sources, allow):
    if not m:
        return [f"{label} but does not end with a source mark `<!-- src a,b -->` (2 sources from the allowlist)"]
    nums = [int(x) for x in re.split(r"\s*,\s*", m.group(1))]
    if len(set(nums)) < 2:
        return [f"{label}: the source mark needs at least 2 different source numbers, not {sorted(set(nums))}"]
    out = []
    keys = set()
    for k in sorted(set(nums)):
        url = sources.get(k)
        if url is None:
            out.append(f"{label}: source {k} is not in the `## Sources` list")
        elif not host_allowed(url, allow):
            out.append(f"{label}: source {k} ({url}) is not on the allowlist (tools/sources_allowlist.yml)")
        else:
            keys.add(vc._url_key(url))
    if not out and len(keys) < 2:
        out.append(f"{label}: sources {sorted(set(nums))} are the same page; 2 different sources are needed")
    return out


# ---------------------------------------------------------------- chapters

def _check_chapter(n, d, title, need_code, engine, shared_files, voices):
    """problems with ch<N>; voices[n] gets the voice length in seconds when readable"""
    pre = f"ch{n}/"
    out = []
    files = _scan_dir(d, pre, out, voice_ok=True)
    for f in ("SCRIPT.md", "chapter.json", "voice.wav", "words.json"):
        if f not in files:
            out.append(f"{pre}{f} missing")
    coded = need_code or "Video.tsx" in files
    if coded:
        for f in ("Video.tsx", "audio.json", "shots.json"):
            if f not in files:
                out.append(f"{pre}{f} missing")

    if "chapter.json" in files:
        try:
            cj = json.loads((d / "chapter.json").read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            out.append(f"{pre}chapter.json: {e}")
        else:
            if not (isinstance(cj, dict) and set(cj) == {"n", "title"}):
                out.append(f'{pre}chapter.json: must be exactly {{"n": <int>, "title": "<string>"}}')
            elif cj["n"] != n or not _int(cj["n"]) or cj["title"] != title:
                out.append(f"{pre}chapter.json: {cj!r} does not match story.yml (n {n}, title {title!r})")

    frames = None
    if "Video.tsx" in files:
        try:
            frames = spec.frames(d)
        except (OSError, ValueError):
            out.append(f"{pre}Video.tsx: needs 'export const FRAMES = <integer literal>;'")
        if frames is not None:
            decls = len(vc.FRAMES_DECL_RE.findall((d / "Video.tsx").read_text(encoding="utf-8")))
            if decls != 1:
                out.append(f"{pre}Video.tsx: FRAMES is declared {decls} times; declare it exactly once as "
                           f"'export const FRAMES = <integer>;' (no other const / let / var FRAMES, not even in a comment)")
            if not MIN_FRAMES <= frames <= MAX_FRAMES:
                out.append(f"{pre}Video.tsx: FRAMES {frames} outside {MIN_FRAMES}-{MAX_FRAMES} (80-110 s at 30 fps)")

    if "words.json" in files:
        out += [pre + p for p in vc._check_words(d, frames)]
        words, err = vc._read_json(d / "words.json")
        if err is None and isinstance(words, list) and words and all(isinstance(w, dict) and _num(w.get("e")) for w in words):
            if frames is not None:
                want = math.ceil((words[-1]["e"] + TAIL) * vc.FPS)
                if abs(frames - want) > FRAMES_TOL:
                    out.append(f"{pre}Video.tsx: FRAMES {frames} should be ceil((last word end {words[-1]['e']:g} + {TAIL:g}) * 30) = "
                               f"{want}, within {FRAMES_TOL} frames")
    elif "SCRIPT.md" in files:
        try:
            narration(d / "SCRIPT.md")
        except (OSError, ValueError) as e:
            out.append(f"{pre}SCRIPT.md: {e}")
    if "voice.wav" in files:
        out += [pre + p for p in vc._check_voice(d, frames)]
        try:
            info = sf.info(str(d / "voice.wav"))
            secs = info.frames / info.samplerate
        except Exception:
            secs = None
        if secs is not None:
            voices[n] = secs
            msg = check_duration(secs, long=True)
            if msg:
                out.append(f"{pre}voice.wav: {msg}")
    if coded:
        if "shots.json" in files:
            out += [pre + p for p in vc._check_shots(d, frames)]
        if "audio.json" in files and frames is not None:
            out += [pre + (p if p.startswith("audio.json") else f"audio.json: {p}")
                    for p in spec.validate(d) if not p.endswith("missing (needed for the mix)")]
    out += [pre + p for p in vc._check_code(d, files, engine, long=True, shared=shared_files)]
    return out


def _parse_stage(stage, k):
    """(need_code: set of chapter numbers, problem or None)"""
    if stage == "start":
        return set(), None
    if stage == "full":
        return set(range(1, k + 1)), None
    m = re.fullmatch(r"chapter:([1-9]\d?)", stage or "")
    if not m:
        return set(), f"unknown stage {stage!r} (start, chapter:<N> or full)"
    n = int(m.group(1))
    if not 1 <= n <= k:
        return set(), f"stage {stage!r}: this video has chapters 1..{k}"
    return {n}, None


def problems(folder, stage="full"):
    """every problem with a long-video folder at the given stage (empty list when it passes)"""
    folder = Path(folder).resolve()
    if not folder.is_dir():
        return [f"folder not found: {folder}"]
    out = []
    if not vc.NAME_RE.fullmatch(folder.name):
        out.append(f"folder name {folder.name!r} must match ^\\d{{3}}-[a-z0-9-]{{3,50}}$")

    # layout: story.yml, SCRIPT.md, meta.yml, shared/, ch1..chK/ and nothing else
    chdirs = {}
    for p in sorted(folder.iterdir(), key=lambda q: q.name):
        if p.is_symlink():
            out.append(f"{p.name}: symbolic links are not allowed")
        elif p.is_file():
            if p.name not in TOP_FILES:
                out.append(f"{p.name}: not allowed here (only {', '.join(TOP_FILES)}, shared/ and ch<N>/)")
        elif p.is_dir():
            m = CH_RE.fullmatch(p.name)
            if m:
                chdirs[int(m.group(1))] = p
            elif p.name != "shared":
                out.append(f"{p.name}/: not allowed here (only shared/ and ch<N>/ folders)")
    total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(folder) for f in fs)
    if total > FOLDER_MAX:
        out.append(f"folder: {total / 1048576:.1f} MB in total is over the {FOLDER_MAX // 1048576} MB limit")
    for f in TOP_FILES:
        if not (folder / f).is_file():
            out.append(f"{f} missing")

    # story.yml
    story = None
    if (folder / "story.yml").is_file():
        story, err = _read_yaml(folder / "story.yml", "story.yml")
        if err:
            out.append(err)
        else:
            out += _check_story(story)
    chs = story.get("chapters") if isinstance(story, dict) else None
    titles = {c["n"]: c["title"] for c in chs if isinstance(c, dict) and _int(c.get("n")) and isinstance(c.get("title"), str)} \
        if isinstance(chs, list) else {}
    k = len(chs) if isinstance(chs, list) else 0
    need, err = _parse_stage(stage, k)
    if err:
        return out + [err]
    if k and sorted(chdirs) != list(range(1, k + 1)):
        out.append(f"chapter folders {', '.join('ch%d' % n for n in sorted(chdirs)) or '(none)'} do not match story.yml "
                   f"(ch1..ch{k} needed)")

    # SCRIPT.md (sources) and meta.yml
    sources, allow = {}, None
    if (folder / "SCRIPT.md").is_file():
        sources, ps = parse_sources(folder / "SCRIPT.md")
        out += ps
    meta = None
    if (folder / "meta.yml").is_file():
        meta, err = _read_yaml(folder / "meta.yml", "meta.yml")
        if err:
            out.append(err)
        else:
            out += _check_meta(meta)
    try:
        allow = load_allowlist()
    except ValueError as e:
        out.append(str(e))

    # shared/
    engine = vc.engine_modules()
    shared_files = {}
    sdir = folder / "shared"
    if sdir.is_dir() and not sdir.is_symlink():
        shared_files = _scan_dir(sdir, "shared/", out)
        if "README.md" not in shared_files:
            out.append("shared/README.md missing")
        if not any(f.endswith(vc.CODE) for f in shared_files):
            out.append("shared/ needs at least one .ts / .tsx file")
        out += [f"shared/{p}" for p in vc._check_code(sdir, shared_files, engine, long=True, shared=None)]
    else:
        out.append("shared/ missing")

    # chapters
    voices = {}
    for n, d in sorted(chdirs.items()):
        out += _check_chapter(n, d, titles.get(n), n in need, engine, shared_files, voices)
    if k and len(voices) == k:
        total_s = sum(voices.values()) + TAIL * k
        if not TOTAL_MIN <= total_s <= TOTAL_MAX:
            out.append(f"total length {total_s:.0f} s ({total_s / 60:.1f} min: chapter voices + {TAIL:g} s each) is outside 8:00-12:00")

    # thumbnail frame must exist in its chapter once that chapter is coded
    th = story.get("thumbnail") if isinstance(story, dict) else None
    fr = chapter_frames(folder)
    if isinstance(th, dict) and _int(th.get("chapter")) and _int(th.get("frame")) and th["chapter"] in fr and th["frame"] >= fr[th["chapter"]]:
        out.append(f"story.yml: thumbnail.frame {th['frame']} is past the end of chapter {th['chapter']} ({fr[th['chapter']]} frames)")

    # invisible characters in the narration, then living people (narration marks, then names elsewhere)
    out += _check_invisible(chdirs)
    texts = [(f"story.yml chapter {c['n']} title", c.get("title")) for c in chs if isinstance(c, dict)] if isinstance(chs, list) else []
    if isinstance(th, dict) and isinstance(th.get("lines"), list):
        texts += [(f"story.yml thumbnail line {i}", x) for i, x in enumerate(th["lines"], 1)]
    if isinstance(meta, dict):
        texts += [("meta.yml title", meta.get("title")), ("meta.yml description", meta.get("description"))]
    for n, d in sorted(chdirs.items()):
        cj, err = vc._read_json(d / "chapter.json") if (d / "chapter.json").is_file() else (None, None)
        if isinstance(cj, dict):
            texts.append((f"ch{n}/chapter.json title", cj.get("title")))
    out += _check_invisible_texts(texts)
    people = living_people(meta)
    if isinstance(meta, dict) and isinstance(meta.get("living_people"), list):
        out += _check_ledger_people(folder, people)
    if people and allow is not None:
        ps, good = _check_people(chdirs, people, sources, allow)
        out += ps
        out += _check_other_mentions(people, good, texts)
    return out


def main(argv):
    stage = "full"
    args = list(argv)
    if "--stage" in args:
        i = args.index("--stage")
        if i + 1 >= len(args):
            print("usage: python tools/long_check.py long/<id> [--stage start|full|chapter:<N>]", file=sys.stderr)
            return 2
        stage = args[i + 1]
        del args[i:i + 2]
    if len(args) != 1:
        print("usage: python tools/long_check.py long/<id> [--stage start|full|chapter:<N>]", file=sys.stderr)
        return 2
    name = Path(args[0]).resolve().name
    ps = problems(args[0], stage)
    if ps:
        for p in ps:
            print(f"{name}: {p}")
        return 1
    print(f"ok {name}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
