import json
import os
import shutil
import sys
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import long_check  # noqa: E402
import script_md  # noqa: E402
import voice  # noqa: E402

L001 = ROOT / "long" / "001-napoleon-rise"
NAME = "001-napoleon-rise"
NAME_LINE = "His name is Napoleon Bonaparte, and he is thirty-five years old."


@pytest.fixture(scope="module")
def base(tmp_path_factory):
    d = tmp_path_factory.mktemp("l001") / NAME
    shutil.copytree(L001, d)
    return d


def _link_or_copy(src, dst):
    if str(src).endswith(".wav"):
        try:
            return os.link(src, dst)
        except OSError:
            pass
    return shutil.copy2(src, dst)


def clone(src, dst):
    """copy of the fixture folder; voice.wav files are hard links (a test that rewrites one must use put_voice)"""
    shutil.copytree(src, dst, copy_function=_link_or_copy)
    return dst


def put_voice(path, seconds):
    path.unlink()                  # break the hard link first: writing through it would change every test's copy
    sf.write(path, np.zeros(int(seconds * 24000), np.float32), 24000, subtype="PCM_16")


@pytest.fixture
def v(base, tmp_path):
    return clone(base, tmp_path / "long" / NAME)


def probs(v, stage="full"):
    return long_check.problems(v, stage)


def has(v, *needles, stage="full"):
    return any(all(n in p for n in needles) for p in probs(v, stage))


def edit(path, fn):
    t = path.read_text(encoding="utf-8")
    new = fn(t)
    assert new != t
    path.write_text(new, encoding="utf-8")


def set_yaml(path, **kw):
    m = yaml.safe_load(path.read_text(encoding="utf-8"))
    m.update(kw)
    path.write_text(yaml.safe_dump(m, sort_keys=False), encoding="utf-8")


def prepend(path, line):
    path.write_text(line + "\n" + path.read_text(encoding="utf-8"), encoding="utf-8")


def mark_all(v, name_fragment, mark):
    """append `mark` to every narration line (all chapters) containing `name_fragment`"""
    for ch in long_check.chapter_dirs(v).values():
        f = ch / "SCRIPT.md"
        lines = f.read_text(encoding="utf-8").split("\n")
        f.write_text("\n".join(ln + " " + mark if name_fragment in ln and "<!--" not in ln else ln for ln in lines), encoding="utf-8")


def people_setup(v, names, mark="<!-- src 1,2 -->", fragment="Napoleon"):
    set_yaml(v / "meta.yml", living_people=names)
    mark_all(v, fragment, mark)


# ---------------------------------------------------------------- the real example

def test_l001_full_is_ok():
    assert long_check.problems(L001, "full") == []
    assert long_check.problems(L001, "start") == []
    assert long_check.problems(L001, "chapter:3") == []


def test_chapter_frames_of_l001():
    fr = long_check.chapter_frames(L001)
    assert sorted(fr) == [1, 2, 3, 4, 5, 6] and fr[1] == 3093


def test_cli(v, capsys):
    assert long_check.main([str(v)]) == 0
    assert capsys.readouterr().out.strip() == f"ok {NAME}"
    (v / "ch2" / "Video.tsx").unlink()
    assert long_check.main([str(v), "--stage", "chapter:2"]) == 1
    assert "ch2/Video.tsx missing" in capsys.readouterr().out
    assert long_check.main([str(v), "--stage"]) == 2


# ---------------------------------------------------------------- stages

def test_start_stage_allows_uncoded_chapters(v):
    for n in range(1, 7):
        for f in ("audio.json", "shots.json"):
            (v / f"ch{n}" / f).unlink()
        for f in (v / f"ch{n}").glob("*.ts*"):
            f.unlink()
    assert probs(v, "start") == []
    assert has(v, "ch1/Video.tsx missing", stage="chapter:1")
    assert has(v, "ch6/Video.tsx missing", stage="full")
    assert not has(v, "ch6/Video.tsx missing", stage="chapter:1")


def test_chapter_stage_requires_code(v):
    for f in ("Video.tsx", "audio.json", "shots.json"):
        (v / "ch4" / f).unlink()
    assert probs(v, "start") == []
    assert probs(v, "chapter:2") == []
    for f in ("Video.tsx", "audio.json", "shots.json"):
        assert has(v, f"ch4/{f} missing", stage="chapter:4")
    assert has(v, "ch4/Video.tsx missing", stage="full")


def test_unknown_stage_and_out_of_range(v):
    assert has(v, "unknown stage", stage="nonsense")
    assert has(v, "chapters 1..6", stage="chapter:9")


# ---------------------------------------------------------------- story and chapters

def test_chapter_numbers_must_be_contiguous_and_match_story(v):
    story = yaml.safe_load((v / "story.yml").read_text(encoding="utf-8"))
    story["chapters"][2]["n"] = 4
    (v / "story.yml").write_text(yaml.safe_dump(story, sort_keys=False), encoding="utf-8")
    assert has(v, "chapter numbers must be 1..K")


def test_chapter_folder_missing_or_extra(v):
    shutil.move(str(v / "ch3"), str(v / "ch7"))
    assert has(v, "do not match story.yml")


def test_chapter_json_must_match_story(v):
    (v / "ch2" / "chapter.json").write_text(json.dumps({"n": 2, "title": "Something else"}), encoding="utf-8")
    assert has(v, "ch2/chapter.json", "does not match story.yml")
    (v / "ch2" / "chapter.json").write_text(json.dumps({"n": 3, "title": "The Outsider at School"}), encoding="utf-8")
    assert has(v, "ch2/chapter.json", "does not match story.yml")


def test_chapter_count_limits(v):
    story = yaml.safe_load((v / "story.yml").read_text(encoding="utf-8"))
    story["chapters"] = story["chapters"][:4]
    (v / "story.yml").write_text(yaml.safe_dump(story, sort_keys=False), encoding="utf-8")
    assert has(v, "4 chapters, 5-8 needed")


@pytest.mark.parametrize("change,needle", [
    ({"kind": "listicle"}, "kind"),
    ({"thumbnail": {"chapter": 1, "frame": 470, "lines": ["THIS LINE IS WAY TOO LONG"]}}, "thumbnail.lines"),
    ({"thumbnail": {"chapter": 1, "frame": 470, "lines": ["A", "B", "C"]}}, "thumbnail.lines"),
    ({"thumbnail": {"chapter": 9, "frame": 470, "lines": ["A"]}}, "thumbnail.chapter"),
    ({"thumbnail": {"chapter": 1, "frame": 99999, "lines": ["A"]}}, "past the end of chapter 1"),
    ({"title": ""}, "title"),
])
def test_story_fields(v, change, needle):
    set_yaml(v / "story.yml", **change)
    assert has(v, "story.yml", needle)


def test_total_length_outside_8_to_12_minutes(v, base, monkeypatch):
    for n in range(1, 7):
        put_voice(v / f"ch{n}" / "voice.wav", 76)
    assert has(v, "total length", "outside 8:00-12:00")
    # and the top end
    monkeypatch.setattr(long_check, "TOTAL_MAX", 600)
    shutil.rmtree(v)
    clone(base, v)
    assert has(v, "total length", "outside 8:00-12:00")


def test_chapter_voice_length_range(v):
    put_voice(v / "ch2" / "voice.wav", 60)
    assert has(v, "ch2/voice.wav", "75-112")


def test_frames_must_follow_last_word(v):
    edit(v / "ch1" / "Video.tsx", lambda t: t.replace("FRAMES = 3093", "FRAMES = 3150"))
    assert has(v, "ch1/Video.tsx", "FRAMES 3150 should be")


def test_frames_outside_80_to_110_s(v):
    edit(v / "ch1" / "Video.tsx", lambda t: t.replace("FRAMES = 3093", "FRAMES = 3400"))
    assert has(v, "ch1/Video.tsx", "outside 2400-3300")


def test_words_must_match_script(v):
    edit(v / "ch3" / "SCRIPT.md", lambda t: t.replace("<!-- narration -->\n", "<!-- narration -->\nExtra words here.\n", 1))
    assert has(v, "ch3/words.json", "differ from the narration")


# ---------------------------------------------------------------- imports

def test_chapter_import_of_shared_ok_and_other_paths_rejected(v):
    ch = v / "ch1" / "story.ts"
    prepend(ch, 'import { NAP_CHILD } from "../shared/cast";')
    prepend(ch, 'import { x } from "../shared/props";')
    prepend(ch, 'import { y } from "./world";')
    prepend(ch, 'import { m } from "../../../src/engine/math";')
    assert probs(v) == []
    for bad in ("../ch2/x", "../../videos/001-fern-in-a-jar/Video", "../shared/../x", "../shared/missing",
                "../shared/README.md", "../../src/engine/math", "../../../src/engine/nope", "../../../src/engine/../x",
                "../shared", "../shared/", "../../shared/cast", "./sub/x"):
        shutil.copy(v / "ch1" / "story.ts", v / "story.bak")
        prepend(ch, f'import {{ z }} from "{bad}";')
        assert has(v, "ch1/story.ts", f"import {bad!r} not allowed"), bad
        shutil.copy(v / "story.bak", ch)
        (v / "story.bak").unlink()


def test_shared_may_not_import_chapters(v):
    s = v / "shared" / "props.ts"
    for bad in ("../ch1/world", "../ch1/story", "../shared/cast", "../../../src/engine/nope", "../../src/engine/math"):
        orig = s.read_text(encoding="utf-8")
        prepend(s, f'import {{ z }} from "{bad}";')
        assert has(v, "shared/props.ts", f"import {bad!r} not allowed"), bad
        s.write_text(orig, encoding="utf-8")
    assert probs(v) == []


def test_forbidden_token_in_shared_is_rejected(v):
    prepend(v / "shared" / "cast.ts", 'const x = fetch("https://example.com");')
    assert has(v, "shared/cast.ts", "forbidden token `fetch`")


def test_forbidden_token_in_chapter_is_rejected(v):
    prepend(v / "ch5" / "world.ts", "const x = eval('1');")
    assert has(v, "ch5/world.ts", "forbidden token `eval`")


def test_layout_rules(v):
    (v / "ch1" / "sub").mkdir()
    (v / "ch1" / "sub" / "a.ts").write_text("export {}", encoding="utf-8")
    (v / "notes.txt").write_text("x", encoding="utf-8")
    (v / "ch2" / "evil.exe").write_text("x", encoding="utf-8")
    (v / "shared" / "extra.mp4").write_text("x", encoding="utf-8")
    (v / "other").mkdir()
    ps = probs(v)
    assert any("ch1/sub: subdirectories" in p for p in ps)
    assert any(p.startswith("notes.txt: not allowed here") for p in ps)
    assert any("ch2/evil.exe" in p and "extension" in p for p in ps)
    assert any("shared/extra.mp4" in p for p in ps)
    assert any(p.startswith("other/: not allowed here") for p in ps)


def test_shared_needs_readme(v):
    (v / "shared" / "README.md").unlink()
    assert has(v, "shared/README.md missing")


# ---------------------------------------------------------------- meta

@pytest.mark.parametrize("change,needle", [
    ({"title": "x" * 101}, "title"),
    ({"tags": ["a", "b"]}, "3-12"),
    ({"tags": [f"t{i}" for i in range(13)]}, "3-12"),
    ({"sources": ["https://a.example/x"]}, "sources"),
    ({"description": "Chapters:\n0:00 Intro"}, "timestamp"),
    ({"description": "Ends at 10:45 sharp"}, "timestamp"),
    ({"living_people": "nobody"}, "living_people"),
    ({"template": True}, "template"),
])
def test_meta_rules(v, change, needle):
    set_yaml(v / "meta.yml", **change)
    assert has(v, "meta.yml", needle)


def test_meta_living_people_missing_key(v):
    m = yaml.safe_load((v / "meta.yml").read_text(encoding="utf-8"))
    del m["living_people"]
    (v / "meta.yml").write_text(yaml.safe_dump(m), encoding="utf-8")
    assert has(v, "meta.yml", "living_people")


def test_script_sources_section(v):
    edit(v / "SCRIPT.md", lambda t: t.replace("## Sources", "## References"))
    assert has(v, "SCRIPT.md", "## Sources")


# ---------------------------------------------------------------- living people

def test_living_person_marked_ok(v):
    people_setup(v, ["Napoleon Bonaparte"], fragment="Napoleon")
    assert probs(v) == []


def test_living_person_line_without_mark_fails(v):
    set_yaml(v / "meta.yml", living_people=["Napoleon Bonaparte"])
    ps = probs(v)
    assert any("ch1/SCRIPT.md" in p and "'Napoleon Bonaparte'" in p and "source mark" in p for p in ps)


def test_surname_only_mention_needs_mark_too(v):
    # "Napoleon" alone (no surname) is a line that names the last word of "Jean Napoleon"
    set_yaml(v / "meta.yml", living_people=["Jean Napoleon"])
    assert has(v, "'Jean Napoleon'", "source mark")
    # a full-name-less mention: lowercase, possessive, punctuation, all count
    set_yaml(v / "meta.yml", living_people=["Jean Bonaparte"])
    assert has(v, "ch1/SCRIPT.md: narration line", "'Jean Bonaparte'", "source mark")


def test_single_word_name_checks_that_word(v):
    set_yaml(v / "meta.yml", living_people=["Napoleon"])
    assert has(v, "'Napoleon'", "source mark")
    people_setup(v, ["Napoleon"])
    assert probs(v) == []


def test_matching_is_case_insensitive_and_whole_word(v):
    set_yaml(v / "meta.yml", living_people=["NAPOLEON BONAPARTE"])
    assert has(v, "source mark")
    set_yaml(v / "meta.yml", living_people=["Napole"])      # a fragment of a word is not a mention
    assert probs(v) == []


def test_mark_with_one_source_fails(v):
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1 -->")
    assert has(v, "at least 2 different source numbers")
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1,1 -->")
    assert has(v, "at least 2 different source numbers")


def test_mark_to_non_allowlisted_domain_fails(v):
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1,7 -->")       # 7 = britishmuseum.org
    assert has(v, "source 7", "not on the allowlist")


def test_mark_to_missing_source_fails(v):
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1,99 -->")
    assert has(v, "source 99", "not in the `## Sources` list")


def test_mark_must_end_the_line(v):
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1,2 -->")
    edit(v / "ch1" / "SCRIPT.md", lambda t: t.replace(f"{NAME_LINE} <!-- src 1,2 -->", f"His name is Napoleon Bonaparte <!-- src 1,2 --> and more."))
    assert has(v, "ch1/SCRIPT.md", "source mark")


def test_two_marks_for_the_same_page_fail(v):
    edit(v / "SCRIPT.md", lambda t: t.replace("2. https://en.wikipedia.org/wiki/Napoleon\n", "2. https://www.britannica.com/biography/Napoleon-I/\n"))
    people_setup(v, ["Napoleon Bonaparte"], mark="<!-- src 1,2 -->")
    assert has(v, "same page")


def test_unterminated_comment_in_narration_fails(v):
    set_yaml(v / "meta.yml", living_people=["Napoleon Bonaparte"])
    edit(v / "ch1" / "SCRIPT.md", lambda t: t.replace(NAME_LINE, NAME_LINE + " <!-- src 1,2"))
    assert has(v, "ch1/SCRIPT.md", "unterminated or multi-line comment")


# ---------------------------------------------------------------- allowlist

@pytest.mark.parametrize("url,ok", [
    ("https://www.britannica.com/biography/x", True),
    ("https://en.wikipedia.org/wiki/x", True),
    ("http://wikipedia.org/wiki/x", True),
    ("https://www.bbc.co.uk/news", True),
    ("https://abcnews.go.com/x", True),
    ("https://www.state.gov/x", True),
    ("https://www.gov.uk/x", True),
    ("https://www.gov.ph/x", True),
    ("https://evilbbc.com/x", False),
    ("https://bbc.com.evil.example/x", False),
    ("https://reuters.com@evil.example/x", False),
    ("https://gov.example/x", False),
    ("https://notgov/x", False),
    ("https://www.britishmuseum.org/x", False),
    ("ftp://reuters.com/x", False),
    ("not a url", False),
])
def test_host_allowed(url, ok):
    assert long_check.host_allowed(url, long_check.load_allowlist()) is ok


def test_allowlist_seed():
    exact, suffixes = long_check.load_allowlist()
    assert set(suffixes) == {".gov", ".gov.uk", ".gov.ph"}
    assert {"britannica.com", "wikipedia.org", "abcnews.go.com", "science.org"} <= set(exact)


# ---------------------------------------------------------------- narration comments

def test_narration_comment_is_not_spoken(tmp_path):
    f = tmp_path / "SCRIPT.md"
    f.write_text("# Ch\n<!-- narration -->\nHe said hello to Jane Doe. <!-- src 1,2 -->\nThen he left.\n<!-- /narration -->\n", encoding="utf-8")
    assert script_md.narration(f) == "He said hello to Jane Doe. Then he left."
    words = [{"w": w} for w in script_md.narration(f).split()]
    assert voice.check_count(words, script_md.narration(f)) is None
    assert len(words) == 9
    f.write_text(f.read_text(encoding="utf-8").replace("<!-- src 1,2 -->", "<!--\nsrc 1,2\n-->"), encoding="utf-8")
    assert script_md.narration(f) == "He said hello to Jane Doe. Then he left."
    # the digits of a mark are not narration digits, but a spoken digit still fails
    f.write_text("<!-- narration -->\nIn 1804. <!-- src 1,2 -->\n<!-- /narration -->\n", encoding="utf-8")
    with pytest.raises(ValueError):
        script_md.narration(f)


def test_marked_chapter_keeps_words_in_sync(v):
    people_setup(v, ["Napoleon Bonaparte"])
    assert not has(v, "words.json")


# ---------------------------------------------------------------- fix round 1

MARK = "<!-- src 1,2 -->"
OLD = "Napoleon Bonaparte,"      # two words of NAME_LINE (11 words); replaced by two other words


def set_line(v, replacement, mark=False, ch=1):
    """replace `Napoleon Bonaparte,` in NAME_LINE of chapter `ch` by `replacement` (2 words, words.json follows), then
    optionally end the line with a source mark"""
    d = v / f"ch{ch}"
    text = script_md.narration(d / "SCRIPT.md")
    idx = len(text.split(NAME_LINE)[0].split()) + 3
    words = json.loads((d / "words.json").read_text(encoding="utf-8"))
    new = replacement.split()
    assert len(new) == 2
    for j, w in enumerate(new):
        words[idx + j]["w"] = w
    (d / "words.json").write_text(json.dumps(words), encoding="utf-8")
    line = NAME_LINE.replace(OLD, replacement)
    edit(d / "SCRIPT.md", lambda t: t.replace(NAME_LINE, line + (" " + MARK if mark else "")))
    return line


def person_fails(v, entry, replacement):
    """the person is unmarked in the replaced line: reported; with a mark on the line: clean"""
    set_yaml(v / "meta.yml", living_people=[entry])
    line = set_line(v, replacement)
    name = entry if isinstance(entry, str) else entry["name"]
    assert has(v, "ch1/SCRIPT.md", f"names {name!r}", "source mark"), replacement
    edit(v / "ch1" / "SCRIPT.md", lambda t: t.replace(line, line + " " + MARK))
    assert probs(v) == [], probs(v)


@pytest.mark.parametrize("replacement", ["Musk's rockets,", "Musk, rockets", "musk rockets,", "MUSK rockets,", "Musk's, rockets"])
def test_name_forms_are_matched(v, replacement):
    person_fails(v, "Elon Musk", replacement)


def test_zero_width_space_in_a_name_fails(v):
    set_yaml(v / "meta.yml", living_people=["Elon Musk"])
    set_line(v, "Mu\u200bsk rockets,")
    assert has(v, "ch1/SCRIPT.md: narration line", "contains an invisible character")


def test_invisible_character_fails_without_living_people(v):
    set_line(v, "Plain\ufeff words,")
    assert has(v, "contains an invisible character")


@pytest.mark.parametrize("name,replacement", [
    ("Conan O'Brien", "O\u2019Brien said,"), ("Conan O\u2019Brien", "O'Brien said,"), ("Conan O\u2018Brien", "o'brien said,"),
    ("Jos\u00e9 Ramos", "Jose said,"), ("Jose Ramos", "Ram\u00f3s said,"),
])
def test_curly_apostrophe_and_accents(v, name, replacement):
    person_fails(v, name, replacement)


@pytest.mark.parametrize("replacement", ["Kennedy said,", "kennedy said,", "Robert said,", "Kennedy's said,"])
def test_suffix_is_dropped_before_taking_the_surname(v, replacement):
    person_fails(v, "Robert F. Kennedy Jr.", replacement)


@pytest.mark.parametrize("replacement", ["Cortez said,", "Ocasio said,", "Alexandria said,", "Ocasio-Cortez said,", "OCASIO-CORTEZ said,"])
def test_compound_names(v, replacement):
    person_fails(v, "Alexandria Ocasio-Cortez", replacement)


def test_short_words_of_a_name_alone_do_not_match(v):
    set_yaml(v / "meta.yml", living_people=["Ed Li Wong"])      # last word Wong matches, Ed and Li (under 4 letters) do not
    set_line(v, "Ed Li,")
    assert probs(v) == []


@pytest.mark.parametrize("alias,replacement", [("Bobby", "Bobby said,"), ("DJT", "DJT said,"), ("the Donald", "Donald said,")])
def test_alias_form(v, alias, replacement):
    name = "Robert Kennedy" if alias == "Bobby" else "Donald Trump"
    person_fails(v, {"name": name, "aliases": [alias]}, replacement)


def test_living_people_entry_shapes(v):
    set_yaml(v / "meta.yml", living_people=[{"name": "Qwerty Zxcvb", "aliases": ["Qz"]}, "Plugh Xyzzy"])
    assert probs(v) == []
    for bad in ([{"nme": "x"}], [{"name": "x", "aliases": "y"}], [{"name": "x", "aliases": [""]}], [42], [{"name": "x", "extra": 1}],
                ["Mu\u200bsk"]):
        set_yaml(v / "meta.yml", living_people=bad)
        assert has(v, "meta.yml", "living_people"), bad


@pytest.mark.parametrize("url", [
    "https://evil.example\\@en.wikipedia.org/x",
    "https://evil.example/\\@en.wikipedia.org/x",
    "https://reuters.com@evil.example/x",
    "https://user:pw@reuters.com/x",
    "https://@reuters.com/x",
    "https://reuters.com/a b",
    "https://reuters.com/a\tb",
    "https://reuters.com/a\x00b",
    "https://evil.com%40en.wikipedia.org/x",
    "https://evil.com\uff20en.wikipedia.org/x",
    "https://[::1/x",
    "https://r\u0435uters.com/x",
])
def test_bad_urls_are_rejected_everywhere(v, url):
    import video_check
    assert video_check._url_ok(url) is False
    assert long_check.host_allowed(url, long_check.load_allowlist()) is False
    edit(v / "SCRIPT.md", lambda t: t.replace("2. https://en.wikipedia.org/wiki/Napoleon\n", f"2. {url}\n"))
    assert has(v, "SCRIPT.md", "http(s) URL") or has(v, "SCRIPT.md", "is not `N. <url>`")
    set_yaml(v / "meta.yml", sources=["https://a.example/x", url])
    assert has(v, "meta.yml", "sources")


def test_url_with_at_sign_in_the_path_is_fine():
    import video_check
    assert video_check._url_ok("https://en.wikipedia.org/wiki/Foo@bar")
    assert long_check.host_allowed("https://en.wikipedia.org/wiki/Foo@bar", long_check.load_allowlist())


# a living person named outside the narration needs a correctly marked narration line

def person_in(v, where):
    set_yaml(v / "meta.yml", living_people=["Elon Musk"])
    if where == "chapter title":
        story = yaml.safe_load((v / "story.yml").read_text(encoding="utf-8"))
        story["chapters"][1]["title"] = "Musk Takes Over"
        (v / "story.yml").write_text(yaml.safe_dump(story, sort_keys=False), encoding="utf-8")
        (v / "ch2" / "chapter.json").write_text(json.dumps({"n": 2, "title": "Musk Takes Over"}), encoding="utf-8")
    elif where == "chapter.json":
        (v / "ch2" / "chapter.json").write_text(json.dumps({"n": 2, "title": "Elon Musk"}), encoding="utf-8")
    elif where == "thumbnail":
        set_yaml(v / "story.yml", thumbnail={"chapter": 1, "frame": 470, "lines": ["MUSK RISES"]})
    elif where == "meta title":
        set_yaml(v / "meta.yml", title="How Musk Did It")
    elif where == "meta description":
        set_yaml(v / "meta.yml", description="The story of Elon Musk.")


@pytest.mark.parametrize("where", ["chapter title", "thumbnail", "meta title", "meta description"])
def test_living_name_outside_narration_needs_a_marked_line(v, where):
    person_in(v, where)
    assert has(v, "names 'Elon Musk'", "no narration line naming them carries a valid source mark"), probs(v)
    set_line(v, "Musk's rockets,", mark=True)
    assert not has(v, "no narration line naming them"), probs(v)
    if where != "chapter title":
        assert probs(v) == [], probs(v)


def test_chapter_title_named_person_with_marked_line_is_ok(v):
    person_in(v, "chapter title")
    set_line(v, "Musk's rockets,", mark=True)
    assert probs(v) == []


def test_chapter_json_title_alone_is_a_mismatch_and_a_mention(v):
    person_in(v, "chapter.json")
    assert has(v, "ch2/chapter.json", "does not match story.yml")
    assert has(v, "ch2/chapter.json title names 'Elon Musk'")


def test_name_outside_narration_with_only_an_invalid_mark_still_fails(v):
    person_in(v, "meta title")
    set_line(v, "Musk's rockets,")                 # a mention without a mark: reported, and it does not back the title
    ps = probs(v)
    assert any("narration line" in p and "source mark" in p for p in ps)
    assert any(p.startswith("meta.yml title names") for p in ps)


def test_urls_in_description_are_not_name_mentions(v):
    set_yaml(v / "meta.yml", living_people=["Elon Musk"],
             description="A story.\n\nSources:\nhttps://en.wikipedia.org/wiki/Elon-Musk\nhttps://www.britannica.com/biography/Elon-Musk")
    assert probs(v) == []


def test_zero_width_character_in_meta_title_is_reported_and_still_matched(v):
    set_yaml(v / "meta.yml", living_people=["Elon Musk"], title="How Mu\u200bsk Did It")
    ps = probs(v)
    assert "meta.yml title contains an invisible character" in ps
    assert any(p.startswith("meta.yml title names 'Elon Musk'") for p in ps)      # the Cf is folded away before matching


def test_invisible_character_in_other_texts(v):
    set_yaml(v / "meta.yml", description="A story\u200b about things.")
    assert has(v, "meta.yml description contains an invisible character")
    story = yaml.safe_load((v / "story.yml").read_text(encoding="utf-8"))
    story["chapters"][1]["title"] = "The Outsider\u2060 at School"
    story["thumbnail"]["lines"] = ["HE CROWNED", "HIM\u200dSELF"]
    (v / "story.yml").write_text(yaml.safe_dump(story, sort_keys=False), encoding="utf-8")
    (v / "ch3" / "chapter.json").write_text(json.dumps({"n": 3, "title": "The Guns\u200b of Toulon"}), encoding="utf-8")
    ps = probs(v)
    assert "story.yml chapter 2 title contains an invisible character" in ps
    assert "story.yml thumbnail line 2 contains an invisible character" in ps
    assert "ch3/chapter.json title contains an invisible character" in ps


def test_non_latin_letters_in_narration_fail(v):
    set_yaml(v / "meta.yml", living_people=["Elon Musk"])
    set_line(v, "\u041cusk rockets,")                       # Cyrillic M
    assert has(v, "ch1/SCRIPT.md: narration line", "contains non-Latin letters")


def test_non_latin_letters_in_meta_title_fail(v):
    set_yaml(v / "meta.yml", title="How \u041cusk Did It")             # Cyrillic M look-alike outside the narration
    assert "meta.yml title contains non-Latin letters" in probs(v)


def test_modifier_apostrophe_is_not_non_latin(v):
    set_line(v, "Napoleon\u02bcs rockets,")
    assert not has(v, "contains non-Latin letters")


@pytest.mark.parametrize("word", ["\u0391lpha", "Zeu\u03c2", "caf\u00e9", "\u0141\u00f3d\u017a", "Stra\u00dfe"])
def test_non_latin_letter_matrix(v, word):
    set_line(v, word + " rockets,")
    bad = word in ("\u0391lpha", "Zeu\u03c2")
    assert has(v, "contains non-Latin letters") is bad


def test_non_ascii_path_is_fine_only_the_host_must_be_ascii():
    import video_check
    assert video_check._url_ok("https://en.wikipedia.org/wiki/\u0416")       # only hosts must be ASCII


# ---------------------------------------------------------------- the ledger entry lists the same living people

def _ledger(v, **entry):
    """write <repo>/stories/ledger.yml (v sits in <repo>/long/) with the video's entry plus `entry` keys"""
    e = {"id": f"L{v.name}", "claim": "c", "topics": ["t"], "sources": [], "scores": {}, "status": "coded",
         "reason": "", "video": f"long/{v.name}", "date": "2026-12-14", "kind": "rise", **entry}
    path = v.parent.parent / "stories" / "ledger.yml"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(yaml.safe_dump([e], sort_keys=False), encoding="utf-8")


def test_ledger_living_people_must_match_meta(v):
    people_setup(v, [{"name": "Napoleon Bonaparte", "aliases": ["Bonaparte"]}])
    _ledger(v, living_people=["Napoleon Bonaparte"])
    assert probs(v) == []
    _ledger(v, living_people=["napoleon  bonaparte "])          # compared folded, like the narration
    assert probs(v) == []
    _ledger(v, living_people=[])
    assert has(v, "stories/ledger.yml", "same people as meta.yml")
    _ledger(v, living_people=["Napoleon Bonaparte", "Joachim Murat"])
    assert has(v, "stories/ledger.yml", "same people as meta.yml")
    _ledger(v, living_people="Napoleon Bonaparte")
    assert has(v, "stories/ledger.yml", "must be a list of names")


def test_ledger_living_people_may_be_left_out_only_when_nobody_is_named(v):
    _ledger(v)                                                  # meta.yml living_people: [] (as L001)
    assert probs(v) == []
    people_setup(v, ["Napoleon Bonaparte"])
    assert has(v, "stories/ledger.yml", "needs living_people")
    assert has(v, "needs living_people", stage="start")         # every stage


def test_no_ledger_entry_or_no_ledger_is_not_long_checks_business(v):
    people_setup(v, ["Napoleon Bonaparte"])
    assert probs(v) == []                                       # no stories/ledger.yml next to long/
    _ledger(v, id="L999-other", video="long/999-other")
    assert probs(v) == []                                       # Accept requires the entry; long_check only compares
