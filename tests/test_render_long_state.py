import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import render_long_state as rls  # noqa: E402

T0 = datetime(2026, 12, 14, 12, 0, tzinfo=timezone.utc)
VID = "002-gold-heist"


def story(n=3, posted=None):
    s = {"title": "T", "kind": "heist-or-con", "chapters": [{"n": i, "title": f"c{i}", "seconds": 100}
                                                          for i in range(1, n + 1)]}
    if posted is not None:
        s["posted"] = posted
    return s


def make_long(tmp_path, vid=VID, n=3):
    d = tmp_path / "long" / vid
    d.mkdir(parents=True)
    (d / "story.yml").write_text(yaml.safe_dump(story(n)), encoding="utf-8")
    return tmp_path / "state", tmp_path / "long"


# ---------------------------------------------------------------- set_chapter / all_passed

def test_held_counts_attempts_and_keeps_reasons():
    st = rls.set_chapter(None, 2, "held", ["too dark"], now=T0)
    assert st == {"chapters": {"2": {"status": "held", "attempts": 1, "reasons": ["too dark"],
                                     "updated": "2026-12-14T12:00:00+00:00"}}, "status": "building"}
    st2 = rls.set_chapter(st, 2, "held", ["still dark"], now=T0 + timedelta(hours=1))
    assert st2["chapters"]["2"]["attempts"] == 2 and st2["chapters"]["2"]["reasons"] == ["still dark"]
    assert st["chapters"]["2"]["attempts"] == 1          # pure: the input is not changed


def test_passed_keeps_attempts_and_clears_reasons():
    st = rls.set_chapter(None, 1, "held", ["x"], now=T0)
    st = rls.set_chapter(st, 1, "passed", ["ignored"], now=T0)
    assert st["chapters"]["1"] == {"status": "passed", "attempts": 1, "reasons": [],
                                   "updated": "2026-12-14T12:00:00+00:00"}
    assert rls.set_chapter(None, 3, "passed", now=T0)["chapters"]["3"]["attempts"] == 0


def test_retry_counts_infra_keeps_attempts_and_holds_on_the_third():
    st = rls.set_chapter(None, 2, "held", ["too dark"], now=T0)                  # attempts 1
    st = rls.set_chapter(st, 2, "retry", ["chunk failed"], now=T0)
    assert st["chapters"]["2"] == {"status": "retry", "infra": 1, "attempts": 1, "updated": "2026-12-14T12:00:00+00:00"}
    st = rls.set_chapter(st, 2, "retry", now=T0)
    assert st["chapters"]["2"]["infra"] == 2 and st["chapters"]["2"]["attempts"] == 1
    st = rls.set_chapter(st, 2, "retry", now=T0)
    assert st["chapters"]["2"] == {"status": "held", "attempts": 2, "reasons": [rls.INFRA_REASON],
                                   "updated": "2026-12-14T12:00:00+00:00"}
    assert rls.INFRA_REASON == "render failed 3 times for infrastructure reasons (see the render-long runs)"


def test_a_content_verdict_resets_the_infra_count():
    st = rls.set_chapter(None, 1, "retry", now=T0)
    st = rls.set_chapter(st, 1, "retry", now=T0)
    st = rls.set_chapter(st, 1, "passed", now=T0)
    assert st["chapters"]["1"]["attempts"] == 0
    st = rls.set_chapter(st, 1, "retry", now=T0)
    assert st["chapters"]["1"]["infra"] == 1 and st["chapters"]["1"]["attempts"] == 0
    st = rls.set_chapter(st, 1, "held", ["gate"], now=T0)
    st = rls.set_chapter(st, 1, "retry", now=T0)
    assert st["chapters"]["1"] == {"status": "retry", "infra": 1, "attempts": 1, "updated": "2026-12-14T12:00:00+00:00"}
    assert st["status"] == "building"


def test_set_chapter_keeps_status_and_sorts_chapters():
    st = rls.set_chapter({"status": "building", "chapters": {"10": {"status": "passed", "attempts": 0}}}, 2, "passed",
                         now=T0)
    assert list(st["chapters"]) == ["2", "10"] and st["status"] == "building"


def test_set_chapter_rejects_bad_values():
    with pytest.raises(ValueError):
        rls.set_chapter(None, 1, "queued")
    with pytest.raises(ValueError):
        rls.set_chapter(None, 0, "held")


def test_all_passed():
    st = {"chapters": {"1": {"status": "passed"}, "2": {"status": "passed"}, "3": {"status": "held"}}}
    assert not rls.all_passed(st, [1, 2, 3])
    assert rls.all_passed(st, [1, 2])
    assert not rls.all_passed(st, [])                    # a story without chapters is never complete
    assert not rls.all_passed(None, [1])
    assert not rls.all_passed({"chapters": {"1": "passed"}}, [1])


def test_story_chapters():
    assert rls.story_chapters(story(3)) == [1, 2, 3]
    assert rls.story_chapters({"chapters": [{"n": True}, {"n": "2"}, "x", {"n": 4}]}) == [4]
    assert rls.story_chapters({"chapters": "x"}) == [] and rls.story_chapters(None) == []


# ---------------------------------------------------------------- record

def test_record_until_every_chapter_passed_then_assembling(tmp_path):
    sd, ld = make_long(tmp_path)
    r = rls.record(sd, ld, VID, 1, "passed", now=T0)
    assert r["recorded"] and not r["assemble"] and r["state"]["status"] == "building"
    r = rls.record(sd, ld, VID, 3, "held", ["too quiet"], now=T0)
    assert r["state"]["chapters"]["3"]["attempts"] == 1 and not r["assemble"]
    r = rls.record(sd, ld, VID, 2, "passed", now=T0)
    assert not r["assemble"]                                # chapter 3 is held
    r = rls.record(sd, ld, VID, 3, "passed", now=T0 + timedelta(hours=2))
    assert r["assemble"] and r["state"]["status"] == "assembling"
    assert r["state"]["assembling_since"] == "2026-12-14T14:00:00+00:00"
    assert r["state"]["chapters"]["3"]["attempts"] == 1
    on_disk = json.loads((sd / "render-long" / f"{VID}.json").read_text(encoding="utf-8"))
    assert on_disk == r["state"]
    assert b"\r\n" not in (sd / "render-long" / f"{VID}.json").read_bytes()


def test_record_held_twice(tmp_path):
    sd, ld = make_long(tmp_path)
    rls.record(sd, ld, VID, 2, "held", ["a"], now=T0)
    r = rls.record(sd, ld, VID, 2, "held", ["b"], now=T0)
    assert r["state"]["chapters"]["2"] == {"status": "held", "attempts": 2, "reasons": ["b"],
                                           "updated": "2026-12-14T12:00:00+00:00"}
    assert r["state"]["status"] == "building"


def test_record_nothing_without_story_or_once_past_building(tmp_path):
    sd, ld = make_long(tmp_path)
    r = rls.record(sd, ld, "000-sample", 1, "passed", now=T0)
    assert not r["recorded"] and "story.yml" in r["note"] and not (sd / "render-long" / "000-sample.json").exists()
    for status in ("assembling", "queued", "dropped"):
        rls.save(sd, VID, {"status": status, "chapters": {}})
        r = rls.record(sd, ld, VID, 1, "held", ["x"], now=T0)
        assert not r["recorded"] and not r["assemble"]
        assert rls.load(sd, VID) == {"status": status, "chapters": {}}


def test_record_rejects_bad_ids(tmp_path):
    sd, ld = make_long(tmp_path)
    with pytest.raises(ValueError):
        rls.record(sd, ld, "../x", 1, "passed")
    with pytest.raises(ValueError):
        rls.record(sd, ld, VID, "1;x", "passed")


def test_cli_chapter_with_reasons_file_and_out(tmp_path):
    sd, ld = make_long(tmp_path, n=1)
    f = tmp_path / "reasons.txt"
    f.write_text("width 720 (want 1920)\n\n-starts with a dash\n", encoding="utf-8")
    out = tmp_path / "record.json"
    cmd = [sys.executable, str(ROOT / "tools" / "render_long_state.py"), "--state-dir", str(sd), "--long-dir", str(ld),
           "chapter", VID, "1"]
    r = subprocess.run(cmd + ["held", "--reasons-file", str(f), "--reason", "render failed", "--out", str(out)],
                       capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    st = json.loads((sd / "render-long" / f"{VID}.json").read_text(encoding="utf-8"))
    assert st["chapters"]["1"]["reasons"] == ["render failed", "width 720 (want 1920)", "-starts with a dash"]
    assert json.loads(out.read_text(encoding="utf-8"))["assemble"] is False
    r = subprocess.run(cmd + ["passed", "--out", str(out)], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    res = json.loads(out.read_text(encoding="utf-8"))
    assert res["assemble"] is True and res["state"]["status"] == "assembling"
    assert datetime.fromisoformat(res["state"]["chapters"]["1"]["updated"]).tzinfo is not None
    r = subprocess.run(cmd[:-2] + ["bad", "1", "passed"], capture_output=True, text=True)
    assert r.returncode == 2


# ---------------------------------------------------------------- sweep_plan

def ch(status, attempts=1, updated=T0.isoformat()):
    return {"status": status, "attempts": attempts, "reasons": ["r"], "updated": updated}


def dirs(**extra):
    d = {"000-sample": {"story": None, "coded": {1}},
         "001-napoleon-rise": {"story": story(6, posted=True), "coded": set(range(1, 7))}}
    d.update(extra)
    return d


def sweep(long_dirs, render=None, posted=("L001-napoleon-rise",), code_times=None, runs=(), aruns=(), queue=(),
          now=T0, cap=rls.SWEEP_CAP):
    return rls.sweep_plan(long_dirs, render or {}, set(posted), code_times or {}, list(runs),
                          None if aruns is None else list(aruns), None if queue is None else list(queue), now, cap)


def test_sweep_dispatches_coded_chapters_never_rendered():
    p = sweep(dirs(**{VID: {"story": story(4), "coded": {1, 2, 4, 9}}}),
              render={VID: {"status": "building", "chapters": {"1": ch("passed", 0)}}})
    assert p == {"chapters": [f"{VID}/ch2", f"{VID}/ch4"], "assemble": []}     # ch3 not coded, ch9 not in the story


def test_sweep_skips_posted_unreadable_and_not_building():
    d = dirs(**{"002-a-b-c": {"story": story(1, posted=True), "coded": {1}},
                "003-def": {"story": "cannot read story.yml", "coded": {1}},
                "004-ghi": {"story": story(1), "coded": {1}},
                "005-jkl": {"story": story(1), "coded": {1}},
                "006-mno": {"story": story(1), "coded": {1}},
                "007-pqr": {"story": story(1), "coded": {1}},
                "008-stu": {"story": story(1), "coded": {1}}})
    p = sweep(d, render={"004-ghi": "unreadable", "005-jkl": {"status": "queued", "chapters": {}},
                         "006-mno": {"status": "dropped", "chapters": {}}, "007-pqr": {"chapters": []}},
              posted=("L001-napoleon-rise", "L008-stu"))
    assert p == {"chapters": [], "assemble": []}


def test_sweep_held_chapter_only_when_a_fix_merged_after_the_hold():
    later, earlier = (T0 + timedelta(minutes=5)).isoformat(), (T0 - timedelta(minutes=5)).isoformat()
    render = {VID: {"status": "building", "chapters": {"1": ch("held"), "2": ch("held"), "3": ch("held", attempts=2)}}}
    p = sweep(dirs(**{VID: {"story": story(3), "coded": {1, 2, 3}}}), render=render,
              code_times={VID: {1: later, 2: earlier, 3: later}})
    assert p["chapters"] == [f"{VID}/ch1"]          # ch2: no fix since the hold; ch3: held twice (a drop)
    assert sweep(dirs(**{VID: {"story": story(3), "coded": {1, 2, 3}}}), render=render)["chapters"] == []


def test_sweep_redispatches_retry_chapters():
    retry = {"status": "retry", "infra": 1, "attempts": 0, "updated": T0.isoformat()}
    d = dirs(**{VID: {"story": story(3), "coded": {1, 2, 3}}})
    render = {VID: {"status": "building", "chapters": {"1": retry, "2": ch("passed", 0), "3": retry}}}
    assert sweep(d, render=render)["chapters"] == [f"{VID}/ch1", f"{VID}/ch3"]
    runs = [{"status": "in_progress", "displayTitle": f"render-long {VID}/ch3"}]
    assert sweep(d, render=render, runs=runs)["chapters"] == [f"{VID}/ch1"]
    assert sweep(d, render=render, cap=1)["chapters"] == [f"{VID}/ch1"]


def test_record_retry_then_held_after_three(tmp_path):
    sd, ld = make_long(tmp_path)
    for k in (1, 2):
        r = rls.record(sd, ld, VID, 1, "retry", ["chunk failed"], now=T0)
        assert r["state"]["chapters"]["1"] == {"status": "retry", "infra": k, "attempts": 0,
                                               "updated": "2026-12-14T12:00:00+00:00"}
    r = rls.record(sd, ld, VID, 1, "retry", ["chunk failed"], now=T0)
    assert r["state"]["chapters"]["1"]["status"] == "held" and r["state"]["chapters"]["1"]["attempts"] == 1
    assert not r["assemble"]


def test_sweep_skips_chapters_with_a_run_queued_or_in_progress():
    d = dirs(**{VID: {"story": story(3), "coded": {1, 2, 3}}})
    runs = [{"status": "in_progress", "displayTitle": f"render-long {VID}/ch1"},
            {"status": "queued", "displayTitle": f"render-long {VID}/ch2"},
            {"status": "completed", "displayTitle": f"render-long {VID}/ch3"},
            {"status": "in_progress", "displayTitle": "render-long sweep"}]
    assert sweep(d, runs=runs)["chapters"] == [f"{VID}/ch3"]


def test_sweep_caps_dispatches_lowest_first():
    d = dirs(**{"002-aaa": {"story": story(4), "coded": {1, 2, 3, 4}},
                "003-bbb": {"story": story(4), "coded": {1, 2, 3, 4}}})
    p = sweep(d)
    assert p["chapters"] == ["002-aaa/ch1", "002-aaa/ch2", "002-aaa/ch3", "002-aaa/ch4", "003-bbb/ch1", "003-bbb/ch2"]
    assert len(sweep(d, cap=2)["chapters"]) == 2


def test_sweep_reassembles_after_3_hours_without_a_queued_video():
    since = (T0 - timedelta(hours=3, minutes=1)).isoformat()
    st = {"status": "assembling", "assembling_since": since, "chapters": {"1": ch("passed", 0)}}
    d = dirs(**{VID: {"story": story(1), "coded": {1}}})
    assert sweep(d, render={VID: st}) == {"chapters": [], "assemble": [VID]}
    assert sweep(d, render={VID: st}, queue=[f"L{VID}.mp4", f"L{VID}.yml"])["assemble"] == []
    assert sweep(d, render={VID: st}, queue=None)["assemble"] == []           # queue unreadable
    assert sweep(d, render={VID: st}, aruns=None)["assemble"] == []           # runs unreadable
    busy = [{"status": "in_progress", "displayTitle": f"assemble-long {VID}"}]
    assert sweep(d, render={VID: st}, aruns=busy)["assemble"] == []
    done = [{"status": "completed", "displayTitle": f"assemble-long {VID}"}]
    assert sweep(d, render={VID: st}, aruns=done)["assemble"] == [VID]
    recent = dict(st, assembling_since=(T0 - timedelta(hours=2)).isoformat())
    assert sweep(d, render={VID: recent})["assemble"] == []
    # no assembling_since: the newest chapter time counts
    old = {"status": "assembling", "chapters": {"1": ch("passed", 0, updated=since)}}
    assert sweep(d, render={VID: old})["assemble"] == [VID]
    assert sweep(d, render={VID: old}, posted=(f"L{VID}",))["assemble"] == []


# ---------------------------------------------------------------- sweep (I/O, fake gh, real git)

def _git(repo, *args):
    return subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True, text=True).stdout


def test_sweep_reads_main_and_runs(tmp_path):
    repo = tmp_path / "repo"
    (repo / "long" / VID / "ch1").mkdir(parents=True)
    (repo / "long" / VID / "ch2").mkdir(parents=True)
    (repo / "long" / VID / "story.yml").write_text(yaml.safe_dump(story(2)), encoding="utf-8")
    (repo / "long" / VID / "ch1" / "Video.tsx").write_text("x", encoding="utf-8")
    (repo / "long" / VID / "ch2" / "Video.tsx").write_text("x", encoding="utf-8")
    (repo / "config.yml").write_text("paused: false\n", encoding="utf-8")
    _git(repo.parent, "init", "-q", str(repo))
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "add", "-A")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "x")
    calls = []

    def gh(*args):
        calls.append(args)
        wf = args[args.index("--workflow") + 1]
        if wf == "assemble-long.yml":
            raise subprocess.CalledProcessError(1, "gh")
        return json.dumps([{"status": "queued", "displayTitle": f"render-long {VID}/ch2"}])

    assert rls.sweep(repo, now=T0, gh=gh, queue_names=[]) == [f"chapter {VID}/ch1"]
    assert {c[c.index("--workflow") + 1] for c in calls} == {"render-long.yml", "assemble-long.yml"}

    (repo / "config.yml").write_text("paused: true\n", encoding="utf-8")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-am", "pause")
    assert rls.sweep(repo, now=T0, gh=gh, queue_names=[]) == []

    def broken(*args):
        raise subprocess.CalledProcessError(1, "gh")
    (repo / "config.yml").write_text("paused: false\n", encoding="utf-8")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-am", "unpause")
    with pytest.raises(subprocess.CalledProcessError):
        rls.sweep(repo, now=T0, gh=broken, queue_names=[])
