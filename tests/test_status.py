import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import status  # noqa: E402

NOW = datetime(2026, 11, 9, 1, 0, tzinfo=timezone.utc)
FRESH = NOW - timedelta(hours=3)
LOW = "Orange Juice: queue low"
SILENT = "Orange Juice: writer silent"
HELD = "Orange Juice: videos held"
L_EMPTY = "Orange Juice: long queue empty"
L_CH_HELD = "Orange Juice: long chapter held twice"
L_HELD = "Orange Juice: long video held"
L_PARKED = "Orange Juice: long drop parked"


def titles(*a, **k):
    return [t for t, _ in status.alerts(*a, **k)]


def test_titles_are_fixed():
    assert status.TITLES == (LOW, SILENT, HELD, L_EMPTY, L_CH_HELD, L_HELD, L_PARKED)


def test_queue_low_triggers_below_two_per_slot():
    assert LOW in titles(1, ["19:00"], FRESH, {}, NOW)
    assert LOW in titles(3, ["12:00", "19:00"], FRESH, {}, NOW)
    body = dict(status.alerts(0, ["19:00"], FRESH, {}, NOW))[LOW]
    assert "Only 0 video" in body and "at least 2" in body


def test_queue_low_does_not_trigger_at_threshold():
    assert titles(2, ["19:00"], FRESH, {}, NOW) == []
    assert titles(4, ["12:00", "19:00"], FRESH, {}, NOW) == []


def test_writer_silent_triggers_after_36_hours():
    assert SILENT in titles(9, ["19:00"], NOW - timedelta(hours=36, minutes=1), {}, NOW)


def test_writer_silent_does_not_trigger_within_36_hours():
    assert titles(9, ["19:00"], NOW - timedelta(hours=36), {}, NOW) == []
    assert titles(9, ["19:00"], NOW - timedelta(hours=1), {}, NOW) == []


def test_writer_silent_not_raised_before_first_accept_ever():
    assert titles(9, ["19:00"], None, {}, NOW) == []


def test_held_triggers_at_two_attempts_and_lists_ids_and_reasons():
    held = {"001-alpha": {"status": "held", "attempts": 2, "reasons": ["too quiet", "frozen frames"]},
            "002-beta": {"status": "held", "attempts": 3, "reasons": ["black frame"]}}
    out = dict(status.alerts(9, ["19:00"], FRESH, held, NOW))
    body = out[HELD]
    for s in ("001-alpha", "002-beta", "too quiet", "frozen frames", "black frame"):
        assert s in body


def test_held_ignores_first_attempt_and_non_held():
    held = {"001-alpha": {"status": "held", "attempts": 1, "reasons": ["x"]},
            "002-beta": {"status": "queued", "attempts": 5, "reasons": []}}
    assert titles(9, ["19:00"], FRESH, held, NOW) == []


def test_held_id_without_a_folder_is_not_an_alert():
    """a dropped video: its folder is gone but state/render keeps saying held"""
    held = {"001-gone": {"status": "held", "attempts": 3, "reasons": ["x"]},
            "002-here": {"status": "held", "attempts": 2, "reasons": ["y"]}}
    body = dict(status.alerts(9, ["19:00"], FRESH, held, NOW, {"000-bridge", "002-here"}))[HELD]
    assert "002-here" in body and "001-gone" not in body
    assert titles(9, ["19:00"], FRESH, {"001-gone": held["001-gone"]}, NOW, {"000-bridge"}) == []
    assert HELD in titles(9, ["19:00"], FRESH, {"001-gone": held["001-gone"]}, NOW)     # no folder list: no filter


def test_all_clear_and_all_raised():
    assert status.alerts(9, ["19:00"], FRESH, {}, NOW) == []
    held = {"001-a": {"status": "held", "attempts": 2, "reasons": ["r"]}}
    assert titles(0, ["19:00"], NOW - timedelta(days=3), held, NOW) == [LOW, SILENT, HELD]


def test_queued_count_counts_mp4_only():
    assert status.queued_count(["001-a.mp4", "001-a.yml", "002-b.yml", "003-c.mp4"]) == 2


def test_newest_accept_picks_latest_matching_subject():
    log = ("2026-11-08T10:00:00+00:00\tAccept claude/oj-2026-11-08\n"
           "2026-11-09T09:00:00+00:00\tAccepted something else\n"
           "2026-11-07T10:00:00+00:00\tAccept claude/oj-2026-11-07\n"
           "2026-11-09T08:00:00+00:00\tPost: state\n")
    assert status.newest_accept(log) == datetime(2026, 11, 8, 10, 0, tzinfo=timezone.utc)
    assert status.newest_accept("") is None


# ---------------------------------------------------------------- long videos

STORY = {"title": "T", "kind": "mystery", "chapters": [{"n": n, "title": "x", "seconds": 100} for n in range(1, 7)]}


def long_titles(**kw):
    args = {"long_queued": 1, "last_long_post": NOW - timedelta(hours=30), "render_long": {}, "stories": {},
            "posted_long": set(), "parked_drops": [], "now": NOW}
    args.update(kw)
    return [t for t, _ in status.long_alerts(**args)]


def test_long_queue_empty_after_one_day_since_the_last_long_post():
    assert long_titles(long_queued=0) == [L_EMPTY]
    assert long_titles(long_queued=0, last_long_post=NOW - timedelta(hours=20)) == []     # posted today
    assert long_titles(long_queued=1) == []
    assert long_titles(long_queued=None) == []          # queue-long unreadable: no verdict
    assert long_titles(long_queued=0, last_long_post=None) == []      # before the first long post ever


def test_long_chapter_held_twice_lists_the_chapter_and_reasons():
    st = {"status": "building", "chapters": {"1": {"status": "passed", "attempts": 0},
                                             "3": {"status": "held", "attempts": 2, "reasons": ["3 pops"]}}}
    out = dict(status.long_alerts(1, None, {"002-fire": st}, {"002-fire": STORY}, set(), [], NOW))
    assert list(out) == [L_CH_HELD]
    assert "002-fire" in out[L_CH_HELD] and "chapter 3" in out[L_CH_HELD] and "3 pops" in out[L_CH_HELD]
    once = {"status": "building", "chapters": {"3": {"status": "held", "attempts": 1}}}
    assert long_titles(render_long={"002-fire": once}, stories={"002-fire": STORY}) == []
    assert long_titles(render_long={"002-fire": st}, stories={}) == []            # dropped: the folder is gone
    assert long_titles(render_long={"002-fire": st}, stories={"002-fire": STORY}, posted_long={"L002-fire"}) == []
    assert long_titles(render_long={"002-fire": {**st, "status": "dropped"}}, stories={"002-fire": STORY}) == []


def test_long_video_held_says_how_to_clear_it():
    st = {"status": "held", "reasons": ["assembly failed 3 times (see the assemble-long runs)"],
          "chapters": {str(n): {"status": "passed"} for n in range(1, 7)}}
    out = dict(status.long_alerts(1, None, {"002-fire": st}, {"002-fire": STORY}, set(), [], NOW))
    body = out[L_HELD]
    assert "002-fire" in body and "assembly failed 3 times" in body
    assert "state/render-long/002-fire.json" in body and '"building"' in body and '"dropped"' in body
    assert long_titles(render_long={"002-fire": st}, stories={"002-fire": {**STORY, "posted": True}}) == []
    assert long_titles(render_long={"002-fire": "garbage"}, stories={"002-fire": STORY}) == []


def test_long_drop_parked_lists_the_branches():
    out = dict(status.long_alerts(1, None, {}, {}, set(), [["claude/x-1", "002-fire"]], NOW))
    assert "`claude/x-1` drops **002-fire**" in out[L_PARKED] and "delete the branch" in out[L_PARKED]
    assert long_titles(parked_drops=None) == [] and long_titles(parked_drops=[]) == []


def test_newest_long_post():
    recs = {"L001-a": {"posted_at": "2026-11-08T00:00:00+00:00"}, "L002-b": {"posted_at": "2026-11-09T00:00:00"},
            "L003-c": {"posted_at": "garbage"}, "L004-d": {}}
    assert status.newest_long_post(recs) == datetime(2026, 11, 9, tzinfo=timezone.utc)
    assert status.newest_long_post({}) is None


def test_sync_issues_leaves_unknown_titles_alone(monkeypatch):
    closed, raised = [], []
    monkeypatch.setattr(status, "open_issue", lambda title: 7)
    monkeypatch.setattr(status, "gh", lambda *a: closed.append(a) or "")
    monkeypatch.setattr(status.subprocess, "run", lambda cmd, **kw: raised.append(cmd[2]))
    status.sync_issues([(L_HELD, "body")], unknown={L_EMPTY, L_PARKED, L_HELD})
    assert raised == [L_HELD]                                     # raised even when listed as unknown
    assert len(closed) == len(status.TITLES) - 3                  # the unknown ones are neither closed nor raised
