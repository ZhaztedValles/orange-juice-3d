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
    return {"title": "T", "kind": kind, "chapters": [{"n": i, "title": f"c{i}", "seconds": 100} for i in range(1, n + 1)]}


def base_dirs(**extra):
    d = {"000-sample": {"story": None, "coded": {1}},
         "001-napoleon-rise": {"story": NAPOLEON, "coded": set(range(1, 7))}}
    d.update(extra)
    return d


def ch(status, attempts, updated=RECENT, reasons=("too dark",)):
    return {"status": status, "attempts": attempts, "reasons": list(reasons), "updated": updated}


def plan(dirs=None, render=None, queue=(), posted=("L001-napoleon-rise",), claims=None, ledger_ids=()):
    return today_long.plan(base_dirs() if dirs is None else dirs, render or {},
                           None if queue is None else list(queue), set(posted),
                           claims if claims is not None else {}, NOW, ledger_ids=list(ledger_ids))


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
    p = plan(dirs=dirs, render={"002-lost-ship": {"status": "building",
                                                  "chapters": {"1": ch("passed", 0), "2": ch("held", 1)}}})
    assert (p["action"], p["id"], p["chapter"], p["kind"]) == ("fix", "002-lost-ship", 2, "mystery")
    assert p["reasons"] == ["too dark"] and "long/002-lost-ship/ch2/" in p["steps"]


def test_claimed_held_chapter_is_not_fixed_again():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2}}})
    p = plan(dirs=dirs, render={"002-lost-ship": {"status": "building", "chapters": {"2": ch("held", 1)}}},
             claims={"chapters": {"002-lost-ship": {2}}})
    assert (p["action"], p["chapter"]) == ("code", 3)


def test_lowest_uncoded_unclaimed_chapter_is_coded():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1}}})
    p = plan(dirs=dirs)
    assert (p["action"], p["id"], p["chapter"]) == ("code", "002-lost-ship", 2)
    assert "long/002-lost-ship/ch2/Video.tsx" in p["steps"] and "--stage chapter:2" in p["steps"]
    p = plan(dirs=dirs, claims={"chapters": {"002-lost-ship": {2, 3}}})
    assert (p["action"], p["chapter"]) == ("code", 4)


def test_older_video_comes_first():
    dirs = base_dirs(**{"002-lost-ship": {"story": story(), "coded": {1, 2, 3}},
                        "003-big-fire": {"story": story("disaster"), "coded": set()}})
    p = plan(dirs=dirs)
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
    p = plan(dirs=dirs, render=render, claims={"chapters": {"002-lost-ship": {2}}})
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
    s = today_long.summary(plan(dirs=dirs))
    for words in ("action: code", "id: 002-lost-ship", "chapter: 2", "kind: mystery", "next long number: 003",
                  "next steps: Code chapter 2"):
        assert words in s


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


@pytest.fixture
def repos(tmp_path):
    origin, work = tmp_path / "origin.git", tmp_path / "work"
    _git(tmp_path, "init", "-q", "--bare", "-b", "main", str(origin))
    _git(tmp_path, "init", "-q", "-b", "main", str(work))
    _git(work, "config", "user.email", "t@example.com")
    _git(work, "config", "user.name", "t")
    _git(work, "config", "core.autocrlf", "false")
    _write(work / "long/002-lost-ship/story.yml", "title: T\n")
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


def test_claims_skip_a_branch_parked_at_its_sha_and_a_merged_one(repos):
    _, work = repos
    sha = _branch(work, "claude/rejected", {"long/002-lost-ship/ch1/Video.tsx": "x\n"})
    _branch(work, "claude/merged", {"long/002-lost-ship/ch2/Video.tsx": "x\n"})
    _git(work, "merge", "-q", "--no-ff", "-m", "Accept claude/merged", "claude/merged")
    _write(work / "state/accept/rejected.json",
           json.dumps({"branch": "claude/rejected", "sha": sha, "attempts": 1, "parked": True, "reason": "r"}))
    assert today_long.claims(work)["chapters"] == {}
    # pushed again: a live claim
    _write(work / "state/accept/rejected.json",
           json.dumps({"branch": "claude/rejected", "sha": "0" * 40, "attempts": 1, "parked": True, "reason": "r"}))
    assert today_long.claims(work)["chapters"] == {"002-lost-ship": {1}}


def test_claims_with_no_branches_are_empty(repos):
    _, work = repos
    assert today_long.claims(work) == {"chapters": {}, "starts": [], "drops": [], "numbers": [], "branches": []}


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
    def boom(repo):
        raise RuntimeError("network down")
    monkeypatch.setattr(today_long, "claims", boom)
    monkeypatch.setattr(today_long.today, "queue_names", lambda store, url=None: [])
    assert today_long.main(["--json"]) == 0
    p = json.loads(capsys.readouterr().out)
    assert p["action"] == "none" and "network down" in p["reason"]
