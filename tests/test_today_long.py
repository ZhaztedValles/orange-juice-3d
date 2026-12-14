import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import today_long  # noqa: E402

NOW = datetime(2026, 12, 14, 12, tzinfo=timezone.utc)
RECENT = (NOW - timedelta(hours=3)).isoformat()
NAPOLEON = {"title": "The Rise of Napoleon", "kind": "rise", "posted": True,
            "chapters": [{"n": i, "title": f"c{i}", "seconds": 100} for i in range(1, 7)]}


def story(kind="mystery", n=4):
    chapters = [{"n": i, "title": f"c{i}", "seconds": 100} for i in range(1, n + 1)]
    return {"title": "T", "kind": kind, "chapters": chapters}


def base_dirs(**extra):
    d = {"000-sample": {"story": None, "coded": {1}},
         "001-napoleon-rise": {"story": NAPOLEON, "coded": set(range(1, 7))}}
    d.update(extra)
    return d


def ch(status, attempts, updated=RECENT, reasons=("too dark",)):
    return {"status": status, "attempts": attempts, "reasons": list(reasons), "updated": updated}


def plan(dirs=None, render=None, queue=(), posted=("L001-napoleon-rise",), claims=None, ledger_ids=(), slot=0):
    return today_long.plan(base_dirs() if dirs is None else dirs, render or {},
                           None if queue is None else list(queue), set(posted),
                           claims if claims is not None else {}, NOW, ledger_ids=list(ledger_ids), slot=slot)


# ---------------------------------------------------------------- plan: the order

def test_nothing_in_progress_starts_number_2_mystery():
    p = plan()
    assert p["action"] == "start" and p["number"] == 2 and p["kind"] == "mystery" and p["id"] is None
    assert "long/002-<slug>" in p["steps"] and "L002-<slug>" in p["steps"]


def test_posted_napoleon_is_never_in_progress():
    # even with a render state that looks like building and a marker only (no posted: true) or posted: true only
    no_flag = dict(NAPOLEON, posted=False)
    p = plan(dirs=base_dirs(**{"001-napoleon-rise": {"story": no_flag, "coded": {1}}}),
             render={"001-napoleon-rise": {"status": "building", "chapters": {"2": ch("held", 1)}}})
    assert p["action"] == "start"
    p = plan(posted=(), render={"001-napoleon-rise": {"status": "building", "chapters": {}}},
             dirs=base_dirs(**{"001-napoleon-rise": {"story": NAPOLEON, "coded": {1}}}))
    assert p["action"] == "start"


def test_held_chapter_is_fixed_first():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}}})
    p = plan(dirs=dirs, slot=1, render={"002-lost-ship": {"status": "building",
                                                          "chapters": {"1": ch("passed", 0), "2": ch("held", 1)}}})
    assert (p["action"], p["id"], p["chapter"], p["kind"]) == ("fix", "002-lost-ship", 2, "mystery")
    assert p["reasons"] == ["too dark"] and "long/002-lost-ship/ch2/" in p["steps"]


def test_retry_chapter_is_neither_fixed_nor_dropped():
    # retry = an infrastructure failure render-long re-renders itself: not held, so no fix and no drop, even when old
    old = (NOW - timedelta(days=10)).isoformat()
    retry = {"status": "retry", "infra": 2, "attempts": 1, "updated": old}
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=2), "coded": {1, 2}}})
    p = plan(dirs=dirs, render={"002-lost-ship": {"status": "building", "chapters": {"1": ch("passed", 1),
                                                                                      "2": retry}}})
    assert p["action"] == "start" and p["id"] is None        # nothing to fix, code or drop; one video in progress


def test_held_video_is_not_in_progress_but_counts_toward_the_start_limit():
    # status held: assembly failed 3 times, waiting for the owner. No fix, no drop (even a chapter held twice), no code
    held = {"status": "held", "reasons": ["assembly failed 3 times (see the assemble-long runs)"],
            "chapters": {"1": ch("passed", 0), "2": ch("held", 2)}}
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=3), "coded": {1, 2}}})
    p = plan(dirs=dirs, render={"002-lost-ship": held})
    assert p["action"] == "start" and "1 long video(s)" in p["reason"]
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=3), "coded": {1, 2}},
                        "003-sea-fog": {"story": story(n=1), "coded": {1}}})
    p = plan(dirs=dirs, render={"002-lost-ship": held,
                                "003-sea-fog": {"status": "assembling", "chapters": {"1": ch("passed", 0)}}})
    assert p["action"] == "none" and "2 long videos" in p["reason"]


def test_claimed_held_chapter_is_not_fixed_again():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}}})
    p = plan(dirs=dirs, render={"002-lost-ship": {"status": "building", "chapters": {"2": ch("held", 1)}}},
             claims={"chapters": {"002-lost-ship": {2}}})
    assert (p["action"], p["chapter"]) == ("code", 3)


def test_lowest_uncoded_unclaimed_chapter_is_coded():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    p = plan(dirs=dirs, slot=1)
    assert (p["action"], p["id"], p["chapter"]) == ("code", "002-lost-ship", 2)
    assert "long/002-lost-ship/ch2/Video.tsx" in p["steps"] and "--stage chapter:2" in p["steps"]
    p = plan(dirs=dirs, claims={"chapters": {"002-lost-ship": {2, 3}}}, slot=1)
    assert (p["action"], p["chapter"]) == ("code", 4)
    p = plan(dirs=dirs, claims={"chapters": {"002-lost-ship": {2}}}, slot=0)
    assert (p["action"], p["chapter"]) == ("code", 3)


def test_older_video_comes_first():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3}},
                        "003-big-fire": {"story": story("disaster"), "coded": set()}})
    p = plan(dirs=dirs, slot=1)
    assert (p["id"], p["chapter"]) == ("002-lost-ship", 4)


def test_all_claimed_with_two_in_progress_is_none():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}},
                        "003-big-fire": {"story": story("disaster", 2), "coded": {1, 2}}})
    p = plan(dirs=dirs, claims={"chapters": {"002-lost-ship": {3, 4}}})
    assert p["action"] == "none" and p["number"] == 4 and p["kind"] == "true-crime"
    assert p["steps"].startswith("Nothing to do")


def test_one_in_progress_fully_claimed_starts_another():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}}})
    p = plan(dirs=dirs, claims={"chapters": {"002-lost-ship": {3, 4}}})
    assert (p["action"], p["number"], p["kind"]) == ("start", 3, "disaster")


def test_queued_videos_count_toward_the_two():
    p = plan(queue=["L002-lost-ship.mp4", "L002-lost-ship.yml", "L002-lost-ship.jpg", "L003-big-fire.mp4"])
    assert p["action"] == "none" and p["number"] == 4
    # a queued asset that is already posted (cleanup pending) does not count
    p = plan(queue=["L002-lost-ship.mp4", "L003-big-fire.mp4"], posted=("L001-napoleon-rise", "L002-lost-ship"))
    assert p["action"] == "start" and p["number"] == 4


def test_assembling_and_queued_folders_are_not_coded_but_count():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}},
                        "003-big-fire": {"story": story("disaster"), "coded": {1}}})
    render = {"002-lost-ship": {"status": "assembling", "chapters": {}},
              "003-big-fire": {"status": "queued", "chapters": {}}}
    p = plan(dirs=dirs, render=render)
    assert p["action"] == "none"
    render["003-big-fire"]["status"] = "dropped"
    assert plan(dirs=dirs, render=render)["action"] == "start"


def test_unreadable_queue_never_starts():
    p = plan(queue=None)
    assert p["action"] == "none" and "queue-long" in p["reason"]


# ---------------------------------------------------------------- plan: claims

def test_a_branch_starting_one_blocks_a_second_start():
    p = plan(claims={"starts": ["002-lost-ship"], "numbers": [2]})
    assert p["action"] == "none" and "002-lost-ship" in p["reason"]


def test_numbering_skips_a_number_claimed_on_a_branch():
    p = plan(dirs=base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3, 4}}}),
             claims={"chapters": {"003-big-fire": {1}}, "numbers": [3]})
    assert (p["action"], p["number"], p["kind"]) == ("start", 4, "true-crime")


def test_numbering_counts_ledger_and_markers_but_not_shorts():
    p = plan(ledger_ids=["049-some-short", "L005-old-dropped", "idea-x"])
    assert p["number"] == 6 and p["kind"] == "heist-or-con"
    p = plan(ledger_ids=["049-some-short"], posted=("L001-napoleon-rise", "L007-gone"))
    assert p["number"] == 8 and p["kind"] == "rise"


def test_unreadable_claims_do_nothing():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    p = plan(dirs=dirs, claims={"error": "fetch failed"})
    assert p["action"] == "none" and "fetch failed" in p["reason"]


# ---------------------------------------------------------------- plan: drop

def test_a_chapter_held_twice_drops_the_video_first():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}},
                        "003-big-fire": {"story": story("disaster"), "coded": {1}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 1), "2": ch("held", 2)}},
              "003-big-fire": {"status": "building", "chapters": {"1": ch("held", 1)}}}
    p = plan(dirs=dirs, render=render, claims={"chapters": {"003-big-fire": {1}}})
    assert (p["action"], p["id"], p["chapter"]) == ("drop", "002-lost-ship", 2)
    assert "held 2 times" in p["reason"]
    for words in ("L002-lost-ship", "`dropped`", "delete the whole folder long/002-lost-ship/", "branch of its own"):
        assert words in p["steps"]


def test_a_stale_held_chapter_drops_the_video():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    old = (NOW - timedelta(days=4)).isoformat()
    p = plan(dirs=dirs, render={"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 1, old)}}})
    assert (p["action"], p["id"]) == ("drop", "002-lost-ship")


def test_a_video_being_dropped_on_a_branch_is_skipped():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 2)}}}
    p = plan(dirs=dirs, render=render, claims={"drops": ["002-lost-ship"]})
    assert (p["action"], p["number"]) == ("start", 3)


def test_summary_names_action_id_chapter_kind_number_and_steps():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    s = today_long.summary(plan(dirs=dirs, slot=1))
    for words in ("action: code", "slot: 1", "id: 002-lost-ship", "chapter: 2", "kind: mystery", "next long number: 003",
                  "next steps: Code chapter 2"):
        assert words in s


def test_a_merged_fix_waiting_for_its_render_is_not_fixed_again():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3, 4}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"2": ch("held", 1, RECENT)}}}
    newer = {"002-lost-ship": {2: (NOW - timedelta(hours=1)).isoformat()}}
    older = {"002-lost-ship": {2: (NOW - timedelta(hours=5)).isoformat()}}
    p = today_long.plan(dirs, render, [], {"L001-napoleon-rise"}, {}, NOW, code_times=newer, slot=1)
    assert p["action"] == "none"
    p = today_long.plan(dirs, render, [], {"L001-napoleon-rise"}, {}, NOW, code_times=older, slot=1)
    assert (p["action"], p["chapter"]) == ("fix", 2)


def test_a_merged_fix_restarts_the_stale_clock():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3, 4}}})
    render = {"002-lost-ship": {"status": "building",
                                "chapters": {"2": ch("held", 1, (NOW - timedelta(days=5)).isoformat())}}}
    newer = {"002-lost-ship": {2: (NOW - timedelta(days=1)).isoformat()}}
    p = today_long.plan(dirs, render, [], {"L001-napoleon-rise"}, {}, NOW, code_times=newer)
    assert p["action"] == "start"


def test_a_claimed_drop_falls_through_to_other_videos():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}},
                        "003-big-fire": {"story": story("disaster"), "coded": {1}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 2)}}}
    p = plan(dirs=dirs, render=render, claims={"drops": ["002-lost-ship"]})
    assert (p["action"], p["id"], p["chapter"]) == ("code", "003-big-fire", 3)


def test_a_drop_waits_while_an_open_branch_claims_one_of_its_chapters():
    # Accept takes a whole-folder delete only when it deletes exactly main's files: a chapter merged meanwhile breaks it
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}},
                        "003-big-fire": {"story": story("disaster"), "coded": {1}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"2": ch("held", 2)}}}
    p = plan(dirs=dirs, render=render, claims={"chapters": {"002-lost-ship": {3}}})
    assert (p["action"], p["id"], p["chapter"]) == ("code", "003-big-fire", 3)     # other work; no fix or code of 002
    p = plan(dirs=dirs, render=render)
    assert (p["action"], p["id"]) == ("drop", "002-lost-ship")                    # once the branch is gone


def test_a_doomed_video_is_never_fixed_or_coded_in_slot_1():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 1), "2": ch("held", 2)}}}
    p = plan(dirs=dirs, render=render, slot=1)
    assert p["action"] == "none" and "slot 1" in p["reason"]


# ---------------------------------------------------------------- plan: slots

def test_slot_of_alternates_every_two_utc_hours():
    hours = [today_long.slot_of(datetime(2026, 12, 14, h, 59, tzinfo=timezone.utc)) for h in range(0, 24, 2)]
    assert hours == [0, 1] * 6
    assert today_long.slot_of(datetime(2026, 12, 14, 3, 0, tzinfo=timezone.utc)) == 1
    with pytest.raises(ValueError):
        plan(slot=2)


def test_slots_code_chapters_of_their_own_parity():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": set()}})
    a, b = plan(dirs=dirs, slot=0), plan(dirs=dirs, slot=1)
    assert (a["action"], a["chapter"], a["slot"]) == ("code", 1, 0)
    assert (b["action"], b["chapter"], b["slot"]) == ("code", 2, 1)
    assert "slot: 1" in today_long.summary(b)
    # the first video in order wins within a parity; a second video's chapters come after
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3}},
                        "003-big-fire": {"story": story("disaster"), "coded": set()}})
    assert (plan(dirs=dirs, slot=0)["id"], plan(dirs=dirs, slot=0)["chapter"]) == ("003-big-fire", 1)
    assert (plan(dirs=dirs, slot=1)["id"], plan(dirs=dirs, slot=1)["chapter"]) == ("002-lost-ship", 4)


def test_no_chapter_of_its_parity_takes_the_highest_of_the_other_when_three_are_left():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": {1, 3, 5}}})
    p = plan(dirs=dirs, slot=0)
    assert (p["action"], p["chapter"]) == ("code", 6) and "highest of the other parity" in p["reason"]
    # 2 left of the other parity: the previous run (the other slot) is on the lower, the next one takes the higher
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": {1, 2, 3, 5}}})
    p = plan(dirs=dirs, slot=0, queue=["L009-x.mp4", "L010-y.mp4"])
    assert p["action"] == "none"
    p = plan(dirs=dirs, slot=1)
    assert (p["action"], p["chapter"]) == ("code", 4)
    # the story's first chapter gets no special case
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=5), "coded": {2, 3, 4}}})
    assert plan(dirs=dirs, slot=1)["action"] == "none"
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": {2, 4, 6}}})
    p = plan(dirs=dirs, slot=1)
    assert (p["action"], p["chapter"]) == ("code", 5)


def test_slot_1_never_starts_or_drops():
    assert plan(slot=0)["action"] == "start"
    b = plan(slot=1)
    assert b["action"] == "none" and "slot 1 never starts" in b["reason"]
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    render = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 2)}}}
    assert plan(dirs=dirs, render=render, slot=0)["action"] == "drop"
    assert plan(dirs=dirs, render=render, slot=1)["action"] == "none"


def test_slots_fix_chapters_of_their_own_parity():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3}}})
    two = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 1), "2": ch("held", 1)}}}
    a, b = plan(dirs=dirs, render=two, slot=0), plan(dirs=dirs, render=two, slot=1)
    assert (a["action"], a["chapter"]) == ("fix", 1)
    assert (b["action"], b["chapter"]) == ("fix", 2)
    odd = {"002-lost-ship": {"status": "building", "chapters": {"1": ch("held", 1), "3": ch("held", 1)}}}
    a, b = plan(dirs=dirs, render=odd, slot=0), plan(dirs=dirs, render=odd, slot=1)
    assert (a["action"], a["chapter"]) == ("fix", 1)
    assert (b["action"], b["chapter"]) == ("code", 4)       # none of its parity, only 2 of the other: code
    one = {"002-lost-ship": {"status": "building", "chapters": {"3": ch("held", 1)}}}
    a, b = plan(dirs=dirs, render=one, slot=0), plan(dirs=dirs, render=one, slot=1)
    assert (a["action"], a["chapter"]) == ("fix", 3)
    assert (b["action"], b["chapter"]) == ("code", 4)       # only one of the other parity: slot 1 codes instead


def _simulate(dirs, render, n_runs=16):
    """runs plan every 2 h (alternating slots) and push 2.5 h later, after the next run has planned; claims of pushed
    runs stand in for their merged work. Returns the targets ((id, chapter) or None) in order; asserts that no run
    takes the chapter the previous, unpushed run is working on, or one already pushed."""
    runs = []                               # (push time h, target)
    for k in range(n_runs):
        t = 2 * k
        pushed = {r[1] for r in runs if r[1] and r[0] <= t}
        claims = {}
        for fid, n in pushed:
            claims.setdefault(fid, set()).add(n)
        slot = today_long.slot_of(datetime(2026, 12, 14, tzinfo=timezone.utc) + timedelta(hours=t))
        p = plan(dirs=dirs, render=render, claims={"chapters": claims}, slot=slot, queue=["L008-a.mp4", "L009-b.mp4"])
        target = (p["id"], p["chapter"]) if p["action"] in ("code", "fix") else None
        if runs and target:
            assert target != runs[-1][1], f"run {k} at {t} h (slot {slot}) takes the previous run's {target}"
        assert target not in pushed
        runs.append((t + 2.5, target))
    return [r[1] for r in runs]


def test_consecutive_runs_never_take_the_previous_runs_chapter():
    # one fresh video
    got = [x for x in _simulate(base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": set()}}), {}) if x]
    assert sorted(got) == [("002-lost-ship", n) for n in range(1, 7)]           # each chapter once
    # two videos, two held chapters to fix and chapters to code
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=6), "coded": set()},
                        "003-big-fire": {"story": story("disaster", 5), "coded": {1, 2, 4}}})
    render = {"003-big-fire": {"status": "building",
                               "chapters": {"1": ch("passed", 0), "2": ch("held", 1), "4": ch("held", 1)}}}
    got = [x for x in _simulate(dirs, render) if x]
    assert sorted(got) == sorted({("002-lost-ship", n) for n in range(1, 7)} | {("003-big-fire", n) for n in (2, 3, 4, 5)})
    # a video with only odd chapters left: the other slot's fallback (3 or more left) is exercised
    dirs = base_dirs(**{"002-lost-ship": {"story": story(n=8), "coded": {2, 4, 6, 8}}})
    got = _simulate(dirs, {}, 8)
    assert sorted(x for x in got if x) == [("002-lost-ship", n) for n in (1, 3, 5, 7)]


def test_paused_plans_nothing():
    p = today_long.plan(base_dirs(), {}, [], {"L001-napoleon-rise"}, {}, NOW, paused=True)
    assert (p["action"], p["reason"]) == ("none", "paused")


# ---------------------------------------------------------------- claims(): a real repo with a fake origin

def _git(cwd, *args):
    return subprocess.run(["git", *args], cwd=str(cwd), check=True, capture_output=True, text=True,
                          encoding="utf-8").stdout


def _write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


def _branch(work, name, files, delete=()):
    _git(work, "checkout", "-q", "-b", name, "main")
    for rel, text in files.items():
        _write(work / rel, text)
    for rel in delete:
        _git(work, "rm", "-q", "-r", rel)
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", name)
    _git(work, "push", "-q", "origin", name)
    _git(work, "checkout", "-q", "main")
    return _git(work, "rev-parse", name).strip()


STORY_YML = ("title: T\nkind: mystery\nchapters:\n  - {n: 1, title: a, seconds: 100}\n"
             "  - {n: 2, title: b, seconds: 100}\n  - {n: 3, title: c, seconds: 100}\n")


@pytest.fixture
def repos(tmp_path):
    origin, work = tmp_path / "origin.git", tmp_path / "work"
    _git(tmp_path, "init", "-q", "--bare", "-b", "main", str(origin))
    _git(tmp_path, "init", "-q", "-b", "main", str(work))
    _git(work, "config", "user.email", "t@example.com")
    _git(work, "config", "user.name", "t")
    _git(work, "config", "core.autocrlf", "false")
    _write(work / "long/002-lost-ship/story.yml", STORY_YML)
    _write(work / "long/002-lost-ship/ch1/Video.tsx", "export const FRAMES = 1;\n")
    _write(work / "long/002-lost-ship/ch1/SCRIPT.md", "x\n")
    _write(work / "long/002-lost-ship/ch2/SCRIPT.md", "x\n")
    _write(work / "long/003-big-fire/story.yml", "title: T\n")
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", "main")
    _git(work, "remote", "add", "origin", str(origin))
    _git(work, "push", "-q", "origin", "main")
    return origin, work


def test_claims_reads_chapters_starts_and_drops(repos):
    _, work = repos
    _branch(work, "claude/code-ch2", {"long/002-lost-ship/ch2/Video.tsx": "export const FRAMES = 1;\n"})
    _branch(work, "claude/start-4", {"long/004-new-one/story.yml": "title: N\n", "stories/ledger.yml": "[]\n"})
    _branch(work, "claude/drop-3", {}, delete=["long/003-big-fire"])
    _branch(work, "claude/smoke-x", {"long/002-lost-ship/ch1/Video.tsx": "x\n"})        # never a claim
    _branch(work, "claude/shorts", {"videos/050-x/Video.tsx": "x\n"})                   # no long/ path
    c = today_long.claims(work)
    assert c["chapters"] == {"002-lost-ship": {2}}
    assert c["starts"] == ["004-new-one"] and c["drops"] == ["003-big-fire"]
    assert sorted(c["numbers"]) == [2, 3, 4]
    assert c["branches"] == ["claude/code-ch2", "claude/drop-3", "claude/start-4"]


def _park(work, branch, sha):
    _write(work / f"state/accept/{branch.split('/', 1)[1]}.json",
           json.dumps({"branch": branch, "sha": sha, "attempts": 1, "parked": True, "reason": "r"}))
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", f"park {branch}")


def test_claims_skip_a_branch_parked_at_its_sha_and_a_merged_one(repos):
    _, work = repos
    sha = _branch(work, "claude/rejected", {"long/002-lost-ship/ch1/Video.tsx": "x\n"})
    _branch(work, "claude/merged", {"long/002-lost-ship/ch2/Video.tsx": "x\n"})
    _git(work, "merge", "-q", "--no-ff", "-m", "Accept claude/merged", "claude/merged")
    _park(work, "claude/rejected", sha)
    assert today_long.claims(work)["chapters"] == {}
    _park(work, "claude/rejected", "0" * 40)        # pushed again: a live claim
    assert today_long.claims(work)["chapters"] == {"002-lost-ship": {1}}


def test_a_parked_drop_still_claims_and_a_parked_start_still_counts_its_number(repos):
    _, work = repos
    drop = _branch(work, "claude/drop-2", {}, delete=["long/002-lost-ship"])
    start = _branch(work, "claude/start-5", {"long/005-new-one/story.yml": "title: N\n"})
    _park(work, "claude/drop-2", drop)
    _park(work, "claude/start-5", start)
    c = today_long.claims(work)
    assert c["drops"] == ["002-lost-ship"] and c["starts"] == [] and 5 in c["numbers"]
    assert c["parked_drops"] == [["claude/drop-2", "002-lost-ship"]]       # tools/status.py alerts on these


def test_a_live_drop_is_not_a_parked_drop(repos):
    _, work = repos
    _branch(work, "claude/drop-2", {}, delete=["long/002-lost-ship"])
    c = today_long.claims(work)
    assert c["drops"] == ["002-lost-ship"] and c["parked_drops"] == []


def test_claims_with_no_branches_are_empty(repos):
    _, work = repos
    assert today_long.claims(work) == {"chapters": {}, "starts": [], "drops": [], "numbers": [], "branches": [],
                                         "parked_drops": []}


def test_claims_raise_when_origin_cannot_be_read(repos, tmp_path):
    _, work = repos
    _git(work, "remote", "set-url", "origin", str(tmp_path / "missing.git"))
    with pytest.raises(subprocess.CalledProcessError):
        today_long.claims(work)


def test_claims_fail_when_a_fetch_fails():
    def git(*args):
        if args[0] == "rev-parse":
            return "false\n"
        if args[0] == "ls-remote":
            return "a" * 40 + "\trefs/heads/claude/one\n"
        raise subprocess.CalledProcessError(128, ["git", *args])
    with pytest.raises(subprocess.CalledProcessError):
        today_long.claims(ROOT, git=git)


def test_main_fails_safe_when_claims_raise(monkeypatch, capsys):
    def boom(repo, **kw):
        raise RuntimeError("network down")
    monkeypatch.setattr(today_long, "claims", boom)
    monkeypatch.setattr(today_long.today, "queue_names", lambda store, url=None: [])
    assert today_long.main(["--json"]) == 0
    p = json.loads(capsys.readouterr().out)
    assert p["action"] == "none" and "network down" in p["reason"]


def test_main_reads_nothing_it_cannot_and_says_none(monkeypatch, capsys):
    monkeypatch.setattr(today_long, "claims", lambda repo, **kw: {})
    monkeypatch.setattr(today_long.today, "queue_names", lambda store, url=None: [])
    def bad(git, ref):
        raise ValueError("ledger.yml is not valid YAML")
    monkeypatch.setattr(today_long, "load_base", bad)
    assert today_long.main(["--json"]) == 0
    p = json.loads(capsys.readouterr().out)
    assert p["action"] == "none" and "ledger.yml is not valid YAML" in p["reason"]


def test_main_plans_from_head_of_a_repo(repos, monkeypatch, capsys):
    _, work = repos
    monkeypatch.setattr(today_long.today, "queue_names", lambda store, url=None: [])
    _branch(work, "claude/code-ch2", {"long/002-lost-ship/ch2/Video.tsx": "x\n"})
    assert today_long.main(["--json", "--slot", "0"], repo=work) == 0
    p = json.loads(capsys.readouterr().out)
    assert (p["action"], p["id"], p["chapter"], p["number"], p["slot"]) == ("code", "002-lost-ship", 3, 4, 0)
    assert today_long.main(["--json", "--slot", "1"], repo=work) == 0
    p = json.loads(capsys.readouterr().out)
    assert (p["action"], p["chapter"], p["slot"]) == ("none", None, 1)   # only ch3 is left: slot 0's
    _write(work / "config.yml", "paused: true\n")
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", "pause")
    today_long.main(["--json"], repo=work)
    assert json.loads(capsys.readouterr().out)["reason"] == "paused"


# ---------------------------------------------------------------- --still-mine

def _mine(work, capsys, *words):
    rc = today_long.main(["--still-mine", *words], repo=work)
    return rc, capsys.readouterr().out.strip()


@pytest.fixture
def mine(repos):
    """the run's own branch claude/me (pushed), checked out"""
    _, work = repos
    _git(work, "checkout", "-q", "-b", "claude/me", "main")
    _write(work / "long/002-lost-ship/ch2/Video.tsx", "x\n")
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", "me")
    _git(work, "push", "-q", "origin", "claude/me")      # its own claim is never counted against it
    return work


def _on_main(work, files=None, delete=()):
    """commit on main, push it, and go back to claude/me (whose working tree must not matter)"""
    _git(work, "checkout", "-q", "main")
    for rel, text in (files or {}).items():
        _write(work / rel, text)
    for rel in delete:
        _git(work, "rm", "-q", "-r", rel)
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", "main moves")
    _git(work, "push", "-q", "origin", "main")
    _git(work, "checkout", "-q", "claude/me")


def _other(work, name, files, delete=()):
    _git(work, "checkout", "-q", "-b", name, "main")
    for rel, text in files.items():
        _write(work / rel, text)
    for rel in delete:
        _git(work, "rm", "-q", "-r", rel)
    _git(work, "add", "-A")
    _git(work, "commit", "-q", "-m", name)
    _git(work, "push", "-q", "origin", name)
    _git(work, "checkout", "-q", "claude/me")


def test_still_mine_code(mine, capsys):
    assert _mine(mine, capsys, "code", "002-lost-ship", "2") == (0, "still yours")
    rc, out = _mine(mine, capsys, "code", "002-lost-ship", "1")
    assert rc == 1 and "already coded" in out
    _other(mine, "claude/other", {"long/002-lost-ship/ch2/Video.tsx": "y\n"})
    rc, out = _mine(mine, capsys, "code", "002-lost-ship", "2")
    assert rc == 1 and "another branch claims chapter 2" in out


def test_still_mine_code_sees_origin_main_not_the_working_tree(mine, capsys):
    _on_main(mine, {"long/002-lost-ship/ch2/Video.tsx": "merged\n"})
    rc, out = _mine(mine, capsys, "code", "002-lost-ship", "2")
    assert rc == 1 and "already coded on origin/main" in out


def test_still_mine_start(mine, capsys):
    assert _mine(mine, capsys, "start", "004") == (0, "still yours")
    rc, out = _mine(mine, capsys, "start", "003")
    assert rc == 1 and "number 003 is taken" in out
    _other(mine, "claude/other", {"long/004-rival/story.yml": "title: R\n"})
    rc, out = _mine(mine, capsys, "start", "005")
    assert rc == 1 and "another branch is starting" in out
    rc, out = _mine(mine, capsys, "start", "004")
    assert rc == 1 and "number 004 is taken" in out


def test_still_mine_start_sees_a_number_merged_on_origin_main(mine, capsys):
    _on_main(mine, {"long/004-rival/story.yml": "title: R\n"})
    rc, out = _mine(mine, capsys, "start", "004")
    assert rc == 1 and "taken" in out


def test_still_mine_drop(mine, capsys):
    assert _mine(mine, capsys, "drop", "002-lost-ship") == (0, "still yours")
    _other(mine, "claude/other", {}, delete=["long/002-lost-ship"])
    rc, out = _mine(mine, capsys, "drop", "002-lost-ship")
    assert rc == 1 and "another branch drops" in out


def test_still_mine_drop_while_another_branch_codes_a_chapter(mine, capsys):
    _other(mine, "claude/other", {"long/002-lost-ship/ch3/Video.tsx": "y\n"})
    rc, out = _mine(mine, capsys, "drop", "002-lost-ship")
    assert rc == 1 and "claims chapter(s) 3 of long/002-lost-ship" in out


def test_still_mine_drop_is_pure_about_chapter_claims():
    base = {"long_dirs": {"002-lost-ship": {"story": story(), "coded": {1}}}, "render_long": {}, "posted_long": set(),
            "ledger_ids": [], "code_times": {}, "paused": False}
    assert today_long.still_mine(("drop", "002-lost-ship"), base, {"chapters": {"002-lost-ship": set()}}) == (True, "")
    ok, why = today_long.still_mine(("drop", "002-lost-ship"), base, {"chapters": {"002-lost-ship": {2, 4}}})
    assert not ok and "2, 4" in why


def test_still_mine_drop_of_a_folder_gone_from_origin_main(mine, capsys):
    _on_main(mine, delete=["long/002-lost-ship"])
    rc, out = _mine(mine, capsys, "drop", "002-lost-ship")
    assert rc == 1 and "not on origin/main" in out


def test_still_mine_fix(mine, capsys):
    held = {"status": "building", "chapters": {"1": {"status": "held", "attempts": 1, "reasons": ["r"],
                                                    "updated": datetime.now(timezone.utc).isoformat()}}}
    rc, out = _mine(mine, capsys, "fix", "002-lost-ship", "1")
    assert rc == 1 and "no longer held" in out
    _on_main(mine, {"state/render-long/002-lost-ship.json": json.dumps(held)})
    assert _mine(mine, capsys, "fix", "002-lost-ship", "1") == (0, "still yours")
    # another run's fix merged after the hold (commit times have 1 s resolution: backdate the hold)
    held["chapters"]["1"]["updated"] = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    _on_main(mine, {"state/render-long/002-lost-ship.json": json.dumps(held),
                    "long/002-lost-ship/ch1/Video.tsx": "export const FRAMES = 2;\n"})
    rc, out = _mine(mine, capsys, "fix", "002-lost-ship", "1")
    assert rc == 1 and "already merged" in out


def test_still_mine_errors_exit_1(mine, capsys, tmp_path):
    rc, out = _mine(mine, capsys, "code", "002-lost-ship")
    assert rc == 1 and "usage" in out
    _git(mine, "remote", "set-url", "origin", str(tmp_path / "missing.git"))
    rc, out = _mine(mine, capsys, "code", "002-lost-ship", "2")
    assert rc == 1 and out.startswith("not yours: cannot check")
