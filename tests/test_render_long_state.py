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
    assert st["chapters"]["2"] == {"status": "retry", "infra": 1, "attempts": 1, "reasons": ["chunk failed"],
                                   "updated": "2026-12-14T12:00:00+00:00"}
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
    assert st["chapters"]["1"] == {"status": "retry", "infra": 1, "attempts": 1, "reasons": [],
                                   "updated": "2026-12-14T12:00:00+00:00"}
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
    assert p == {"chapters": [f"{VID}/ch2", f"{VID}/ch4"], "assemble": [], "held": []}     # ch3 not coded, ch9 not in the story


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
    assert p == {"chapters": [], "assemble": [], "held": []}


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
                                               "reasons": ["chunk failed"], "updated": "2026-12-14T12:00:00+00:00"}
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
    assert sweep(d, render={VID: st}) == {"chapters": [], "assemble": [VID], "held": []}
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
    assert {c[c.index("--workflow") + 1] for c in calls if "--workflow" in c} == {"render-long.yml", "assemble-long.yml"}

    (repo / "config.yml").write_text("paused: true\n", encoding="utf-8")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-am", "pause")
    assert rls.sweep(repo, now=T0, gh=gh, queue_names=[]) == []

    def broken(*args):
        raise subprocess.CalledProcessError(1, "gh")
    (repo / "config.yml").write_text("paused: false\n", encoding="utf-8")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-am", "unpause")
    with pytest.raises(subprocess.CalledProcessError):
        rls.sweep(repo, now=T0, gh=broken, queue_names=[])


# ---------------------------------------------------------------- assemble (the sweep's step before assemble-long)

def passed_state(status="building", **extra):
    st = {"status": status, "chapters": {"1": ch("passed", 0), "2": ch("passed", 1)}}
    st.update(extra)
    return st


def test_assemble_step_self_heals_a_building_video_with_every_chapter_passed():
    st, action = rls.assemble_step(passed_state(), [1, 2], now=T0)
    assert action == "dispatch" and st["status"] == "assembling" and st["assembling_since"] == T0.isoformat()
    assert "assemble_tries" not in st
    assert rls.assemble_step(passed_state(), [1, 2, 3], now=T0)[1] == "skip"       # chapter 3 not passed


def test_assemble_step_counts_tries_then_holds_the_video():
    old = (T0 - timedelta(hours=4)).isoformat()
    st = passed_state("assembling", assembling_since=old)
    for k in (1, 2, 3):
        st, action = rls.assemble_step(st, [1, 2], now=T0)
        assert action == "dispatch" and st["assemble_tries"] == k and st["assembling_since"] == T0.isoformat()
        assert rls.assemble_step(st, [1, 2], now=T0 + timedelta(hours=2))[1] == "skip"   # restarted: not stuck yet
        st["assembling_since"] = old
    st, action = rls.assemble_step(st, [1, 2], now=T0)
    assert action == "held" and st["status"] == "held" and st["assemble_tries"] == 3
    assert st["reasons"] == ["assembly failed 3 times (see the assemble-long runs)"] == [rls.ASSEMBLE_REASON]
    for status in ("queued", "dropped", "held"):
        assert rls.assemble_step(passed_state(status, assembling_since=old), [1, 2], now=T0)[1] == "skip"
    assert rls.assemble_step(None, [1], now=T0)[1] == "skip"


def test_assemble_writes_only_when_it_acts(tmp_path):
    sd, ld = make_long(tmp_path, n=2)
    assert rls.assemble(sd, ld, VID, now=T0) == {"id": VID, "action": "skip", "state": None}     # no state
    rls.save(sd, VID, passed_state())
    r = rls.assemble(sd, ld, VID, now=T0)
    assert r["action"] == "dispatch" and rls.load(sd, VID)["status"] == "assembling"
    assert rls.assemble(sd, ld, VID, now=T0 + timedelta(hours=1))["action"] == "skip"
    assert rls.load(sd, VID)["status"] == "assembling"
    with pytest.raises(ValueError):
        rls.assemble(sd, ld, "../x")
    out = tmp_path / "a.json"
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "render_long_state.py"), "--state-dir", str(sd),
                        "--long-dir", str(ld), "assemble", VID, "--out", str(out)], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    assert json.loads(out.read_text(encoding="utf-8"))["action"] == "skip"     # assembling for 0 h, not stuck


def test_sweep_self_heals_building_videos_with_every_chapter_passed():
    d = dirs(**{VID: {"story": story(2), "coded": {1, 2}}})
    assert sweep(d, render={VID: passed_state()}, aruns=None, queue=None) == {"chapters": [], "assemble": [VID], "held": []}
    assert sweep(d, render={VID: passed_state("held")}) == {"chapters": [], "assemble": [], "held": []}


def test_one_chapter_id_pattern_everywhere():
    pattern = rls.CHAPTER_ID_RE.pattern
    assert pattern == "^[0-9]{3}-[a-z0-9-]{3,50}/ch[1-9][0-9]?$"
    wf = yaml.safe_load((ROOT / ".github" / "workflows" / "render-long.yml").read_text(encoding="utf-8"))
    for job in ("sweep", "plan", "record-failure", "finish"):
        runs = "\n".join(s.get("run", "") for s in wf["jobs"][job]["steps"])
        assert f'=~ {pattern} ]]' in runs, job
        assert "[0-9]+/ch[0-9]+" not in runs and "a-z0-9-]+/" not in runs, job
    for good in ("001-abc/ch1", "123-a-b/ch99"):
        assert rls.CHAPTER_ID_RE.fullmatch(good)
    for bad in ("001-ab/ch1", "001-abc/ch0", "001-abc/ch100", "1-abc/ch1", "001-ABC/ch1"):
        assert not rls.CHAPTER_ID_RE.fullmatch(bad)


# ---------------------------------------------------------------- save_state.sh command mode: two racing writers

def _bash():
    import shutil
    b = shutil.which("bash")
    return None if not b or "system32" in b.lower() else b     # never WSL's bash.exe


INCR = """import json, pathlib, sys, time
p = pathlib.Path("state/c.json")
st = json.loads(p.read_text())
time.sleep(1)
st["n"] += 1
st["by"].append(sys.argv[1])
p.write_text(json.dumps(st))
"""


@pytest.mark.skipif(_bash() is None, reason="needs Git Bash or a Linux bash")
def test_save_state_command_mode_two_racing_writers(tmp_path):
    bash = _bash()
    g = ["git", "-c", "user.name=t", "-c", "user.email=t@t"]
    remote = tmp_path / "remote.git"
    subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(remote)], check=True)
    seed = tmp_path / "seed"
    subprocess.run(["git", "clone", "-q", str(remote), str(seed)], check=True, capture_output=True)
    (seed / "state").mkdir()
    (seed / "state" / "c.json").write_text(json.dumps({"n": 0, "by": []}))
    subprocess.run(g + ["checkout", "-q", "-b", "main"], cwd=seed, check=True)
    subprocess.run(g + ["add", "-A"], cwd=seed, check=True)
    subprocess.run(g + ["commit", "-q", "-m", "seed"], cwd=seed, check=True)
    subprocess.run(["git", "push", "-q", "origin", "main"], cwd=seed, check=True)
    incr = tmp_path / "incr.py"
    incr.write_text(INCR)
    env = dict(__import__("os").environ, GH_TOKEN="", GITHUB_REPOSITORY="x/y")
    procs = []
    for name in ("a", "b"):
        w = tmp_path / name
        subprocess.run(["git", "clone", "-q", str(remote), str(w)], check=True, capture_output=True)
        procs.append(subprocess.Popen([bash, str(ROOT / "tools" / "save_state.sh"), f"state {name}", sys.executable,
                                       str(incr), name], cwd=w, env=env, stdout=subprocess.PIPE,
                                      stderr=subprocess.STDOUT, text=True))
    for p in procs:
        out, _ = p.communicate(timeout=120)
        assert p.returncode == 0, out
    final = subprocess.run(["git", "--git-dir", str(remote), "show", "main:state/c.json"], check=True,
                           capture_output=True, text=True).stdout
    st = json.loads(final)
    assert st["n"] == 2 and sorted(st["by"]) == ["a", "b"]


# ---------------------------------------------------------------- queued but nothing in queue-long

def queued_state(hours=2.5, **extra):
    st = {"status": "queued", "queued_at": (T0 - timedelta(hours=hours)).isoformat(), "queued_by": "9",
          "chapters": {"1": ch("passed", 0)}}
    st.update(extra)
    return st


def test_sweep_holds_a_queued_video_with_nothing_in_queue_long():
    d = dirs(**{VID: {"story": story(1), "coded": {1}}})
    assert sweep(d, render={VID: queued_state()}) == {"chapters": [], "assemble": [], "held": [VID]}
    assert sweep(d, render={VID: queued_state()}, queue=[f"L{VID}.mp4"])["held"] == []          # it is queued
    assert sweep(d, render={VID: queued_state(hours=1.5)})["held"] == []                       # too recent
    assert sweep(d, render={VID: queued_state()}, posted=(f"L{VID}",))["held"] == []          # posted
    assert sweep(d, render={VID: queued_state()}, queue=None)["held"] == []                   # fail safe
    assert sweep(d, render={VID: queued_state()}, aruns=None)["held"] == []
    busy = [{"status": "in_progress", "displayTitle": f"assemble-long {VID}"}]
    assert sweep(d, render={VID: queued_state()}, aruns=busy)["held"] == []
    no_time = queued_state()
    del no_time["queued_at"]
    assert sweep(d, render={VID: no_time})["held"] == []


def test_hold_queued_rechecks_the_state(tmp_path, capsys):
    sd = tmp_path / "state"
    rls.save(sd, VID, queued_state())
    out = rls.hold_queued(sd, VID, now=T0)
    assert out["action"] == "held"
    st = rls.load(sd, VID)
    assert st["status"] == "held" and st["reasons"] == [rls.QUEUED_LOST_REASON]
    # a posted marker, a recent queue time or another status: nothing written
    rls.save(sd, VID, queued_state())
    (sd / "posted-long").mkdir()
    (sd / "posted-long" / f"L{VID}.json").write_text("{}", encoding="utf-8")
    assert rls.hold_queued(sd, VID, now=T0)["action"] == "skip" and rls.load(sd, VID)["status"] == "queued"
    (sd / "posted-long" / f"L{VID}.json").unlink()
    rls.save(sd, VID, queued_state(hours=1))
    assert rls.hold_queued(sd, VID, now=T0)["action"] == "skip"
    for status in ("assembling", "held", "building"):
        assert rls.queued_lost_step(queued_state(status=status), now=T0)[1] == "skip"
    rls.save(sd, VID, queued_state(status="building"))     # the CLI uses the real clock: a state that skips at any time
    assert rls.main(["--state-dir", str(sd), "hold-queued", VID]) == 0
    assert json.loads(capsys.readouterr().out)["action"] == "skip"


# ---------------------------------------------------------------- the rendered code: one verdict per key

KEY_A, KEY_B = "a" * 40 + ":" + "c" * 40, "b" * 40 + ":" + "c" * 40      # <chapter tree>:<shared tree>


def test_a_second_verdict_for_the_same_code_is_ignored(tmp_path):
    sd, ld = make_long(tmp_path)
    r = rls.record(sd, ld, VID, 2, "held", ["pops"], now=T0, key=KEY_A)
    assert r["recorded"] and r["state"]["chapters"]["2"]["key"] == KEY_A
    # Accept's dispatch and the sweep's rendered the same code: the second hold does not count again
    r = rls.record(sd, ld, VID, 2, "held", ["pops"], now=T0, key=KEY_A)
    assert not r["recorded"] and KEY_A in r["note"]
    assert rls.load(sd, VID)["chapters"]["2"]["attempts"] == 1
    r = rls.record(sd, ld, VID, 2, "passed", now=T0, key=KEY_A)               # nor does a flaky pass of the same code
    assert not r["recorded"] and rls.load(sd, VID)["chapters"]["2"]["status"] == "held"
    r = rls.record(sd, ld, VID, 2, "retry", ["chunk crashed"], now=T0, key=KEY_A)
    assert not r["recorded"]                                    # a retry is never recorded over the same code's verdict
    # a fix merged: new chapter code is a new verdict
    r = rls.record(sd, ld, VID, 2, "held", ["pops"], now=T0, key=KEY_B)
    assert r["recorded"] and r["state"]["chapters"]["2"]["attempts"] == 2


def test_the_key_is_the_code_not_the_commit(tmp_path):
    # only shared/ changed: a different key, so a new verdict
    sd, ld = make_long(tmp_path)
    rls.record(sd, ld, VID, 1, "held", ["x"], now=T0, key=KEY_A)
    r = rls.record(sd, ld, VID, 1, "held", ["y"], now=T0, key="a" * 40 + ":" + "d" * 40)
    assert r["recorded"] and r["state"]["chapters"]["1"]["attempts"] == 2


def test_a_retry_never_blocks_a_later_verdict(tmp_path):
    sd, ld = make_long(tmp_path)
    rls.record(sd, ld, VID, 1, "held", ["x"], now=T0, key=KEY_A)
    r = rls.record(sd, ld, VID, 1, "retry", ["crash"], now=T0, key=KEY_B)
    assert r["recorded"] and r["state"]["chapters"]["1"]["status"] == "retry"
    assert r["state"]["chapters"]["1"]["key"] == KEY_A                         # the last content verdict's key
    r = rls.record(sd, ld, VID, 1, "held", ["y"], now=T0, key=KEY_B)          # the re-render of B counts
    assert r["recorded"] and r["state"]["chapters"]["1"]["attempts"] == 2 and r["state"]["chapters"]["1"]["key"] == KEY_B
    # a retry entry carrying key A does not block a verdict for A either (only a content verdict does)
    sd2, ld2 = make_long(tmp_path / "two")
    rls.record(sd2, ld2, VID, 1, "held", ["x"], now=T0, key=KEY_A)
    rls.record(sd2, ld2, VID, 1, "retry", ["crash"], now=T0, key=KEY_B)
    r = rls.record(sd2, ld2, VID, 1, "passed", now=T0, key=KEY_A)
    assert r["recorded"] and r["state"]["chapters"]["1"]["status"] == "passed"


def test_no_key_records_as_before_and_a_bad_key_is_rejected(tmp_path):
    sd, ld = make_long(tmp_path)
    rls.record(sd, ld, VID, 1, "held", ["x"], now=T0)
    r = rls.record(sd, ld, VID, 1, "held", ["x"], now=T0)
    assert r["recorded"] and "key" not in r["state"]["chapters"]["1"] and r["state"]["chapters"]["1"]["attempts"] == 2
    for bad in ("$(evil)", "a" * 40, "a" * 40 + ":x"):
        with pytest.raises(ValueError):
            rls.record(sd, ld, VID, 1, "held", ["x"], now=T0, key=bad)
    assert rls.record(sd, ld, VID, 2, "held", ["x"], now=T0, key="a" * 40 + ":none")["recorded"]


def test_cli_chapter_key(tmp_path):
    sd, ld = make_long(tmp_path, n=2)
    cmd = [sys.executable, str(ROOT / "tools" / "render_long_state.py"), "--state-dir", str(sd), "--long-dir", str(ld),
           "chapter", VID, "1", "held", "--reason", "r", "--key", KEY_A]
    assert subprocess.run(cmd, capture_output=True, text=True).returncode == 0
    r = subprocess.run(cmd, capture_output=True, text=True)
    assert r.returncode == 0 and json.loads(r.stdout)["recorded"] is False
    assert rls.load(sd, VID)["chapters"]["1"]["attempts"] == 1


def test_render_long_records_the_tree_key():
    wf = (ROOT / ".github" / "workflows" / "render-long.yml").read_text(encoding="utf-8")
    assert wf.count('--key "$key"') == 2                       # finish and record-failure
    assert wf.count("rev-parse \"HEAD:long/") == 4 and "github.sha" not in wf


# ---------------------------------------------------------------- orphan parts in long-parts

def test_orphan_parts_of_a_deleted_or_dropped_video():
    d = dirs(**{VID: {"story": story(3), "coded": {1}}, "003-sea-fog": {"story": story(2), "coded": {1}}})
    names = [f"L{VID}-ch1.mp4", "L003-sea-fog-ch1.mp4", "L004-gone-away-ch1.mp4", "L004-gone-away-ch2.mp4",
             "L004-gone-away.mp4", "notes.txt"]
    assert rls.orphan_parts(d, {}, names) == ["L004-gone-away-ch1.mp4", "L004-gone-away-ch2.mp4"]
    render = {"003-sea-fog": {"status": "dropped", "chapters": {}}, VID: {"status": "held", "chapters": {}}}
    assert rls.orphan_parts(d, render, names) == ["L003-sea-fog-ch1.mp4", "L004-gone-away-ch1.mp4",
                                                  "L004-gone-away-ch2.mp4"]
    assert rls.orphan_parts(d, render, None) == []                    # the release cannot be listed: nothing
    many = [f"L009-old-one-ch{i}.mp4" for i in range(1, 21)]
    assert len(rls.orphan_parts(d, {}, many)) == rls.ORPHAN_CAP == 12


def test_sweep_lists_orphan_parts_and_skips_them_when_the_release_cannot_be_read(tmp_path):
    repo = tmp_path / "repo"
    (repo / "long" / VID).mkdir(parents=True)
    (repo / "long" / VID / "story.yml").write_text(yaml.safe_dump(story(2)), encoding="utf-8")
    (repo / "config.yml").write_text("paused: false\n", encoding="utf-8")
    _git(repo.parent, "init", "-q", str(repo))
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "add", "-A")
    _git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "x")
    parts = {"assets": [{"name": f"L{VID}-ch1.mp4"}, {"name": "L005-dropped-one-ch3.mp4"}]}

    def gh(*args):
        if args[:2] == ("release", "view"):
            return json.dumps(parts)
        return "[]"
    assert rls.sweep(repo, now=T0, gh=gh, queue_names=[]) == ["delete-part L005-dropped-one-ch3.mp4"]

    def no_release(*args):
        if args[:2] == ("release", "view"):
            raise subprocess.CalledProcessError(1, "gh")
        return "[]"
    assert rls.sweep(repo, now=T0, gh=no_release, queue_names=[]) == []
