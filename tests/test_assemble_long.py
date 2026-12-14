import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "autopilot"))
import assemble_long as al  # noqa: E402
import common  # noqa: E402
import render_long_state as rls  # noqa: E402

VID = "002-gold-heist"
# L001's six chapter parts (FRAMES / 30)
L001 = [3093 / 30, 3089 / 30, 3039 / 30, 3105 / 30, 3138 / 30, 2969 / 30]
L001_TITLES = ["The Boy Who Crowned Himself", "The Outsider at School", "The Guns of Toulon", "A Whiff of Grapeshot",
               "Pyramids and a Lost Fleet", "Emperor"]
FONT = ROOT / "public" / "fonts" / "Poppins-Bold.ttf"
HAVE_FFMPEG = shutil.which("ffmpeg") is not None and shutil.which("ffprobe") is not None


def story(n=6, thumb=None):
    return {"title": "The Gold Heist", "kind": "heist-or-con",
            "chapters": [{"n": i, "title": f"Chapter {i}", "seconds": 100} for i in range(1, n + 1)],
            "thumbnail": thumb or {"chapter": 2, "frame": 45, "lines": ["THE GOLD", "VANISHED"]}}


def meta(**kw):
    m = {"title": "Where Did the Gold Go? | The Gold Heist", "description": "A vault, a tunnel and a missing ton of gold.",
         "tags": ["heist", "history", "gold"], "sources": ["https://en.wikipedia.org/wiki/A",
                                                           "https://www.britannica.com/topic/B"],
         "living_people": []}
    m.update(kw)
    return m


def cfg():
    return common.load_config()


def footer():
    return cfg()["youtube"].get("description_footer", "")


# ---------------------------------------------------------------- timestamps / check

def test_timestamps_of_l001():
    got = al.timestamps(L001, L001_TITLES)
    assert [ln.split(" ", 1)[0] for ln in got.splitlines()] == ["0:00", "1:43", "3:26", "5:07", "6:50", "8:35"]
    assert got.splitlines()[0] == "0:00 The Boy Who Crowned Himself"
    # the same lines as L001's finished youtube-details.txt
    assert got.splitlines()[-1] == "8:35 Emperor"


def test_timestamps_round_down_and_hours():
    assert al.timestamps([59.999, 1.0], ["a", "b"]).splitlines()[1] == "0:59 b"
    assert al.timestamps([3600.0, 1.0], ["a", "b"]).splitlines()[1] == "1:00:00 b"
    with pytest.raises(ValueError):
        al.timestamps([1.0], ["a", "b"])


def test_check_lengths():
    assert al.check(L001) == []
    assert al.check([100.0] * 4) == ["the video is 6:40 (400.0 s), 8:00-12:00 needed"]
    assert al.check([110.0] * 6) == []
    probs = al.check([116.0] * 7)
    assert any("chapter 1 is 116.0 s" in p for p in probs) and any("13:32" in p for p in probs)
    assert al.check([74.0] + [100.0] * 5) == ["chapter 1 is 74.0 s, 75-115 s needed"]
    assert al.check([]) == ["no chapter parts"]


# ---------------------------------------------------------------- queue yml

def test_queue_yml_description_and_validate_meta():
    q = al.queue_yml(meta(), story(), [100.0] * 6, footer())
    assert q["title"] == meta()["title"] and q["tags"] == ["heist", "history", "gold"]
    assert q["description"] == ("A vault, a tunnel and a missing ton of gold.\n\n"
                                "0:00 Chapter 1\n1:40 Chapter 2\n3:20 Chapter 3\n5:00 Chapter 4\n6:40 Chapter 5\n"
                                "8:20 Chapter 6\n\nSources:\nhttps://en.wikipedia.org/wiki/A\n"
                                "https://www.britannica.com/topic/B")
    assert common.validate_meta(q, cfg()) == []
    # the written file loads back to the same mapping, and the posting side accepts it
    text = al.dump_yml(q)
    assert "description: |" in text
    back = yaml.safe_load(text)
    assert back == q and common.validate_meta(back, cfg()) == []
    assert not common.is_template("L" + VID, back)


def test_queue_yml_for_l001_matches_the_finished_description():
    m = meta(description="In 1804 Napoleon Bonaparte took the crown.",
             sources=["https://www.britannica.com/biography/Napoleon-I", "https://en.wikipedia.org/wiki/Napoleon"])
    s = story(6)
    for c, t in zip(s["chapters"], L001_TITLES):
        c["title"] = t
    q = al.queue_yml(m, s, L001, footer())
    assert "\n\n0:00 The Boy Who Crowned Himself\n1:43 The Outsider at School\n" in q["description"]
    assert q["description"].endswith("Sources:\nhttps://www.britannica.com/biography/Napoleon-I\n"
                                     "https://en.wikipedia.org/wiki/Napoleon")


def test_queue_yml_long_description_is_cut_to_fit():
    long_prose = ("word " * 1200).strip()          # 5,999 characters, way past YouTube's 5,000 with the rest
    q = al.queue_yml(meta(description=long_prose), story(), [100.0] * 6, footer())
    assert common.validate_meta(q, cfg()) == []
    assert len(common.youtube_description(q, cfg()).encode("utf-8")) <= 5000
    prose, rest = q["description"].split("\n\n", 1)
    assert prose.endswith("\u2026") and prose.startswith("word word")
    assert rest.startswith("0:00 Chapter 1") and rest.endswith("https://www.britannica.com/topic/B")   # never cut


def test_queue_yml_budget_counts_utf8_bytes():
    # 3-byte characters (and ‹ › replacements, also 3 bytes): the prose fits in characters but not in bytes
    prose = ("\u00e9t\u00e9 \u2014 <b> " * 400).strip()      # 4,000 characters, 7,200 bytes once cleaned
    s = story()
    s["chapters"][0]["title"] = "Caf\u00e9 <\u2603>"
    q = al.queue_yml(meta(description=prose), s, [100.0] * 6, footer())
    full = common.youtube_description(q, cfg())
    assert len(full.encode("utf-8")) <= 5000 and common.validate_meta(q, cfg()) == []
    assert q["description"].split("\n\n", 1)[0].endswith("\u2026")
    assert "0:00 Caf\u00e9 \u2039\u2603\u203a" in q["description"]
    # nothing to cut when it fits in bytes
    short = al.queue_yml(meta(description="\u00e9" * 100), story(), [100.0] * 6, footer())
    assert short["description"].startswith("\u00e9" * 100 + "\n\n0:00")


def test_queue_yml_replaces_a_trailing_sources_block():
    ours = "Sources:\nhttps://en.wikipedia.org/wiki/A\nhttps://www.britannica.com/topic/B"
    for block in ("Sources:\nhttps://en.wikipedia.org/wiki/A", "SOURCES:\n\n- https://x.org/1\n2. https://y.org/2\n",
                  "Source: https://x.org/1", "sources :\n  * https://x.org/1\n\n"):
        q = al.queue_yml(meta(description="A story.\n\n" + block), story(), [100.0] * 6)
        assert q["description"].startswith("A story.\n\n0:00 Chapter 1")
        assert q["description"].endswith("8:20 Chapter 6\n\n" + ours)
        assert q["description"].lower().count("source") == 1
    # inline links and mid-prose mentions stay, and our list is still added
    for prose in ("See https://www.britannica.com/topic/B for more.", "Our SOURCES: below.",
                  "Sources: the archives.\nThen more prose.", "Sources:\nthe city archive"):
        q = al.queue_yml(meta(description=prose), story(), [100.0] * 6)
        assert q["description"].startswith(prose + "\n\n0:00") and q["description"].endswith(ours)
    # only the last heading counts
    q = al.queue_yml(meta(description="Sources: vary.\nText.\nSources:\nhttps://x.org/1"), story(), [100.0] * 6)
    assert q["description"].startswith("Sources: vary.\nText.\n\n0:00")
    assert al.strip_sources_block("No list here.") == "No list here."


def test_timestamps_need_titles():
    with pytest.raises(ValueError, match="non-empty title"):
        al.timestamps([100.0, 100.0], ["a", " "])


def test_queue_yml_reports_when_timestamps_and_sources_cannot_fit():
    many = [f"https://en.wikipedia.org/wiki/{'X' * 80}{i}" for i in range(60)]
    with pytest.raises(ValueError, match="cannot fit"):
        al.queue_yml(meta(sources=many), story(), [100.0] * 6, footer())


def test_queue_yml_drops_tags_past_the_limit_and_angle_brackets():
    tags = ["t" * 40 for _ in range(12)]            # 480 + 11 commas > 450 (long_check allows 500 without commas)
    s = story()
    s["chapters"][0]["title"] = "A <b> tag"
    q = al.queue_yml(meta(tags=tags, description="1 < 2 > 0"), s, [100.0] * 6)
    assert len(",".join(q["tags"])) <= 450 and q["tags"] == tags[:len(q["tags"])] and len(q["tags"]) == 11
    assert "<" not in q["description"] and ">" not in q["description"]
    assert common.validate_meta(q, cfg()) == []


# ---------------------------------------------------------------- thumbnail

def test_thumbnail_cmd_shape():
    parts = {1: "parts/L002-gold-heist-ch1.mp4", 2: "parts/L002-gold-heist-ch2.mp4"}
    cmd = al.thumbnail_cmd(story(), parts, "public/fonts/Poppins-Bold.ttf", "out/t.jpg",
                           ("out/thumb_line1.txt", "out/thumb_line2.txt"))
    assert cmd[cmd.index("-ss") + 1] == "1.500"                 # frame 45 at 30 fps
    assert cmd[cmd.index("-i") + 1] == "parts/L002-gold-heist-ch2.mp4"
    vf = cmd[cmd.index("-vf") + 1]
    assert vf.startswith("crop=1536:864:192:0,scale=1280:720")
    assert vf.count("drawtext=") == 2
    assert "fontcolor=white" in vf and "fontcolor=0xffd23f" in vf and "bordercolor=black" in vf
    assert "textfile='out/thumb_line1.txt'" in vf and not re.search(r"(?<![a-z])text=", vf)
    assert vf.count("expansion=none") == 2                     # % sequences in the file are drawn, not expanded
    one = al.thumbnail_cmd(story(thumb={"chapter": 1, "frame": 0, "lines": ["ONE"]}), parts, "f.ttf")
    assert one[one.index("-vf") + 1].count("drawtext=") == 1


def test_thumbnail_text_never_enters_the_filtergraph():
    evil = ["a:b'c\\d%{e}", "x,y;[z]=w"]
    parts = {2: "parts/p.mp4"}
    cmd = al.thumbnail_cmd(story(thumb={"chapter": 2, "frame": 1, "lines": evil}), parts, "f.ttf")
    vf = cmd[cmd.index("-vf") + 1]
    for line in evil:
        assert line not in vf
    assert "%{" not in vf and "[z]" not in vf
    # the text files hold the line as it is (control characters and newlines flattened)
    assert al.thumb_text("a:b'c\\d%{e}") == "a:b'c\\d%{e}"
    assert al.thumb_text("two\nlines\t ok\x00") == "two lines ok"


def test_filtergraph_paths_are_refused_unless_plain():
    with pytest.raises(ValueError):
        al.thumbnail_cmd(story(), {2: "p.mp4"}, "fonts/it's.ttf")
    with pytest.raises(ValueError):
        al.thumbnail_cmd(story(), {2: "p.mp4"}, "f.ttf", textfiles=("a:b.txt", "c.txt"))


# ---------------------------------------------------------------- part probes

def probe_info(w=1920, h=1080, rate="30/1", audio="aac", duration="100.0"):
    streams = [{"codec_type": "video", "codec_name": "h264", "width": w, "height": h, "r_frame_rate": rate}]
    if audio:
        streams.append({"codec_type": "audio", "codec_name": audio})
    return {"streams": streams, "format": {"duration": duration}}


def test_part_problems():
    assert al.part_problems("p", probe_info()) == []
    assert al.part_problems("p", probe_info(w=1080, h=1920)) == ["p: 1080x1920, 1920x1080 needed"]
    assert al.part_problems("p", probe_info(rate="25/1")) == ["p: 25/1 fps, 30 needed"]
    assert al.part_problems("p", probe_info(audio=None)) == ["p: no audio stream"]
    assert al.part_problems("p", probe_info(audio="mp3")) == ["p: audio is mp3, AAC needed"]
    assert al.part_problems("p", probe_info(duration="N/A")) == ["p: unknown duration"]


def write_long(tmp_path, s=None, m=None):
    d = tmp_path / "long" / VID
    d.mkdir(parents=True)
    (d / "story.yml").write_text(yaml.safe_dump(s or story()), encoding="utf-8")
    (d / "meta.yml").write_text(yaml.safe_dump(m or meta()), encoding="utf-8")
    return tmp_path / "long"


def test_missing_part_is_a_problem(tmp_path, monkeypatch):
    long_dir = write_long(tmp_path)
    parts = tmp_path / "parts"
    parts.mkdir()
    for n in (1, 2, 3, 5, 6):
        (parts / al.part_name(VID, n)).write_bytes(b"x")
    monkeypatch.setattr(al, "probe", lambda p: probe_info())
    monkeypatch.setattr(al, "concat", lambda *a: pytest.fail("must not join with a part missing"))
    probs = al.build(long_dir, VID, parts, tmp_path / "out")
    assert probs == ["L002-gold-heist-ch4.mp4 is missing from long-parts"]


def test_bad_part_and_lengths_are_problems(tmp_path, monkeypatch):
    long_dir = write_long(tmp_path)
    parts = tmp_path / "parts"
    parts.mkdir()
    for n in range(1, 7):
        (parts / al.part_name(VID, n)).write_bytes(b"x")
    monkeypatch.setattr(al, "probe", lambda p: probe_info(rate="25/1") if p.name.endswith("ch3.mp4") else probe_info())
    assert al.build(long_dir, VID, parts, tmp_path / "out") == ["L002-gold-heist-ch3.mp4: 25/1 fps, 30 needed"]
    monkeypatch.setattr(al, "probe", lambda p: probe_info(duration="60.0"))
    probs = al.build(long_dir, VID, parts, tmp_path / "out")
    assert "chapter 1 is 60.0 s, 75-115 s needed" in probs and any("6:00" in p for p in probs)


@pytest.mark.parametrize("lines", [[], ["A", "B", "C"], [""], ["  \n"], "ONE LINE", [3], None])
def test_bad_thumbnail_lines_are_a_problem(tmp_path, monkeypatch, lines):
    long_dir = write_long(tmp_path, s=story(thumb={"chapter": 2, "frame": 45, "lines": lines}))
    parts = tmp_path / "parts"
    parts.mkdir()
    for n in range(1, 7):
        (parts / al.part_name(VID, n)).write_bytes(b"x")
    monkeypatch.setattr(al, "probe", lambda p: probe_info(duration="600.0" if p.name == f"L{VID}.mp4" else "100.0"))
    monkeypatch.setattr(al, "concat", lambda *a: None)
    monkeypatch.setattr(al, "loudness", lambda p: -14.0)
    monkeypatch.setattr(al, "make_thumbnail", lambda *a: pytest.fail("no thumbnail from bad lines"))
    assert al.build(long_dir, VID, parts, tmp_path / "out") == ["story.yml thumbnail.lines must be 1-2 non-empty strings"]


def test_unsafe_font_path_is_a_problem_not_a_crash(tmp_path, monkeypatch):
    long_dir = write_long(tmp_path)
    parts = tmp_path / "parts"
    parts.mkdir()
    for n in range(1, 7):
        (parts / al.part_name(VID, n)).write_bytes(b"x")
    monkeypatch.setattr(al, "probe", lambda p: probe_info(duration="600.0" if p.name == f"L{VID}.mp4" else "100.0"))
    monkeypatch.setattr(al, "concat", lambda *a: None)
    monkeypatch.setattr(al, "loudness", lambda p: -14.0)
    probs = al.build(long_dir, VID, parts, tmp_path / "out", font="fonts/it's here.ttf")
    assert len(probs) == 1 and "filtergraph path" in probs[0]


def test_parts_cli_lists_the_story_chapters(tmp_path, capsys):
    long_dir = write_long(tmp_path, s=story(5))
    assert al.main(["--long-dir", str(long_dir), "parts", VID]) == 0
    assert capsys.readouterr().out.split() == [f"L{VID}-ch{n}.mp4" for n in range(1, 6)]
    assert al.main(["parts", "../etc"]) == 2


# ---------------------------------------------------------------- state

def assembling():
    return {"chapters": {"1": {"status": "passed", "attempts": 0, "reasons": [], "updated": "2026-12-14T10:00:00+00:00"}},
            "status": "assembling", "assembling_since": "2026-12-14T10:00:00+00:00"}


def test_queued_only_from_assembling():
    st, action = al.set_queued(assembling(), "77", now="T")
    assert action == "queued" and st["status"] == "queued" and st["queued_by"] == "77" and st["queued_at"] == "T"
    # a retried save of the same run on a main that already has it: still this run's
    assert al.set_queued(st, "77")[1] == "queued"
    # a late or duplicate run changes nothing
    for status in ("building", "queued", "dropped", "held"):
        other = dict(assembling(), status=status, queued_by="5")
        new, action = al.set_queued(other, "77")
        assert action == "skip" and new == other
    assert al.set_queued(None, "77") == (None, "skip")


def test_hold_from_assembling_or_own_queued_only():
    st, action = al.set_held(assembling(), "77", ["too quiet"], now="T")
    assert action == "held" and st["status"] == "held" and st["reasons"] == ["too quiet"] and st["held_at"] == "T"
    queued, _ = al.set_queued(assembling(), "77")
    assert al.set_held(queued, "77", ["upload failed"])[1] == "held"
    assert al.set_held(queued, "78", ["upload failed"])[1] == "skip"            # another run's queued video
    assert al.set_held(queued, "77", ["x"], if_queued=True)[1] == "held"
    assert al.set_held(assembling(), "77", ["x"], if_queued=True)[1] == "skip"  # cancelled before the push landed
    for status in ("building", "dropped", "held"):
        assert al.set_held(dict(assembling(), status=status), "77", ["x"])[1] == "skip"
    assert al.set_held(assembling(), "77", [])[0]["reasons"]                    # never held without a reason


def test_state_cli_no_op_when_not_assembling(tmp_path, capsys):
    sd = tmp_path / "state"
    rls.save(sd, VID, dict(assembling(), status="queued", queued_by="1"))
    before = rls.path_of(sd, VID).read_text(encoding="utf-8")
    assert al.main(["--state-dir", str(sd), "status", VID]) == 0
    assert capsys.readouterr().out.strip() == "queued"
    assert al.main(["--state-dir", str(sd), "queued", VID, "--run", "2"]) == 0
    assert json.loads(capsys.readouterr().out)["action"] == "skip"
    assert al.main(["--state-dir", str(sd), "hold", VID, "--run", "2", "--reason", "x"]) == 0
    assert json.loads(capsys.readouterr().out)["action"] == "skip"
    assert rls.path_of(sd, VID).read_text(encoding="utf-8") == before           # nothing written
    assert al.main(["--state-dir", str(sd), "status", "003-none-here"]) == 0
    assert capsys.readouterr().out.strip() == "none"


def test_state_cli_queues_then_holds(tmp_path, capsys):
    sd = tmp_path / "state"
    rls.save(sd, VID, assembling())
    out = tmp_path / "q.json"
    assert al.main(["--state-dir", str(sd), "queued", VID, "--run", "9", "--out", str(out)]) == 0
    assert json.loads(out.read_text())["action"] == "queued"
    assert rls.load(sd, VID)["status"] == "queued"
    rf = tmp_path / "r.txt"
    rf.write_text("upload failed\n\n", encoding="utf-8")
    assert al.main(["--state-dir", str(sd), "hold", VID, "--run", "9", "--reasons-file", str(rf)]) == 0
    st = rls.load(sd, VID)
    assert st["status"] == "held" and st["reasons"] == ["upload failed"]


# ---------------------------------------------------------------- the workflow

def test_workflow_shape():
    wf = yaml.safe_load((ROOT / ".github" / "workflows" / "assemble-long.yml").read_text(encoding="utf-8"))
    assert wf["run-name"] == "assemble-long ${{ inputs.video }}"
    # the sweep's busy check: an active run whose title contains the id
    assert rls._active_titles([{"status": "in_progress", "displayTitle": f"assemble-long {VID}"}])
    on = wf[True] if True in wf else wf["on"]
    assert set(on) == {"workflow_dispatch"} and "video" in on["workflow_dispatch"]["inputs"]
    assert wf["permissions"] == {}
    job = wf["jobs"]["assemble"]
    assert job["permissions"] == {"contents": "write", "issues": "write"}
    assert "inputs.video" in wf["concurrency"]["group"] and wf["concurrency"]["cancel-in-progress"] is False
    text = (ROOT / ".github" / "workflows" / "assemble-long.yml").read_text(encoding="utf-8")
    assert "secrets." not in text
    names = [s.get("name") or s.get("uses") or s.get("run") for s in job["steps"]]
    order = [n for n in names if n in ("Check the video is assembling", "Build", "Save queued", "Upload to queue-long",
                                       "Delete the parts from long-parts")]
    assert order == ["Check the video is assembling", "Build", "Save queued", "Upload to queue-long",
                     "Delete the parts from long-parts"]
    # inputs never interpolated into a script
    for s in job["steps"]:
        assert "inputs." not in s.get("run", "")
    steps = {s.get("name"): s for s in job["steps"]}
    up = steps["Upload to queue-long"]["run"]
    assert "for ext in jpg mp4 yml" in up                            # the yml last: nothing posts before it lands
    hold = steps["Hold"]["run"]
    assert "for ext in yml mp4 jpg" in hold and "DANGER" in hold and "it will post" in hold
    # the issue is opened even when the held save fails
    assert hold.index("upsert_issue.sh") > hold.index("save_state.sh") and "set +e" in hold
    assert "```" not in steps["Summary"]["run"]                       # writer text is indented, not fenced


# ---------------------------------------------------------------- real ffmpeg

def _clip(path, seconds=2, gain="8dB"):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"testsrc2=size=1920x1080:rate=30:duration={seconds}",
                    "-f", "lavfi", "-i", f"sine=frequency=440:sample_rate=48000:duration={seconds}", "-af", f"volume={gain}",
                    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
                    "-ar", "48000", "-shortest", str(path)], check=True)


@pytest.mark.skipif(not HAVE_FFMPEG, reason="ffmpeg is not installed")
def test_build_with_real_ffmpeg(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)                 # filtergraph paths are made relative to the working directory
    s = story(2, thumb={"chapter": 2, "frame": 30, "lines": ["IT'S 100%: A,B", "C:\\X [y];%{n}"]})
    long_dir = write_long(tmp_path, s=s)
    parts = Path("parts")
    parts.mkdir()
    for n in (1, 2):
        _clip(parts / al.part_name(VID, n))
    font = tmp_path / "Poppins-Bold.ttf"
    shutil.copy(FONT, font)
    probs = al.build(long_dir, VID, parts, Path("out"), font=font, config=ROOT / "config.yml",
                     limits={"total": (1, 100), "chapter": (1, 10)})
    assert probs == []
    out = Path("out")
    info = al.probe(out / f"L{VID}.mp4")
    assert al.part_problems("joined", info) == [] and abs(float(info["format"]["duration"]) - 4.0) < 0.2
    jpg = al.probe(out / f"L{VID}.jpg")
    assert (jpg["streams"][0]["width"], jpg["streams"][0]["height"]) == (1280, 720)
    assert (out / f"L{VID}.jpg").stat().st_size < al.THUMB_MAX_BYTES
    assert (out / "thumb_line2.txt").read_bytes() == "C:\\X [y];%{n}".encode()
    q = yaml.safe_load((out / f"L{VID}.yml").read_text(encoding="utf-8"))
    assert common.validate_meta(q, cfg()) == [] and "0:02 Chapter 2" in q["description"]
    names = [p.name for p in out.iterdir() if common.LONG_NAME_RE.match(p.name)]
    items, problems = common.group_assets(names, long=True)
    assert problems == [] and [i.id for i in items] == [f"L{VID}"] and items[0].jpg
    # loudness is checked: the same clips are far outside -15..-13 LUFS at a low gain
    for n in (1, 2):
        _clip(parts / al.part_name(VID, n), gain="-20dB")
    probs = al.build(long_dir, VID, parts, Path("out2"), font=font, limits={"total": (1, 100), "chapter": (1, 10)})
    assert len(probs) == 1 and re.search(r"LUFS integrated, -15 to -13 needed", probs[0])
