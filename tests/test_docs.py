from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

def test_writer_md_mentions_every_tool_and_rule():
    w = (ROOT / "WRITER.md").read_text(encoding="utf-8")
    for s in ("tools/today.py", "tools/ledger.py check", "tools/voice.py", "tools/writer_check.py",
              "scripts/stills.mjs", "scripts/sbs_sheet.py", "git branch --show-current", "orange-juice-refs", "/tmp/oj-sheets",
              "You see,", "0-3 frames", "2 independent", "3 hours", "git rebase origin/main", "never merge",
              ".github", "src/engine", "stories/ledger.yml", "stories/banned.yml", "docs/video-format.md",
              "Readability traps", "paused"):
        assert s in w, s

def test_no_reference_images_tracked():
    # reference frames must never enter this public repo: the only tracked images are our own (public/, smoke/)
    import subprocess
    files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
    imgs = [f for f in files if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".gif"))
            and not f.startswith(("public/", "smoke/"))]
    assert imgs == []

def test_writer_md_forbids_copying_refs():
    w = (ROOT / "WRITER.md").read_text(encoding="utf-8")
    assert "Never copy reference frames" in w and "never name" in w.lower()

def test_setup_values():
    s = (ROOT / "docs" / "WRITER-SETUP.md").read_text(encoding="utf-8")
    for v in ("Orange Juice 3D writer", "ZhaztedValles/orange-juice-3d", "ZhaztedValles/orange-juice-refs",
              "2:00 AM", "Follow WRITER.md", "Full"):
        assert v in s, v

def test_long_writer_md_names_every_action_and_the_living_people_rule():
    import sys
    sys.path.insert(0, str(ROOT / "tools"))
    import today_long
    w = (ROOT / "LONG-WRITER.md").read_text(encoding="utf-8")
    actions = ("drop", "fix", "code", "start", "none")
    for a in actions:
        # every action today_long can plan has its own next steps, and LONG-WRITER.md says what to do with it
        assert today_long.steps({"action": a, "id": "002-x", "chapter": 1, "number": 2, "kind": "mystery",
                                 "reason": "r"}), a
        assert f"`{a}`" in w, a
    for words in ("code <id> <N>", "fix <id> <N>", "start <NNN>", "drop <id>"):      # every --still-mine form
        assert f"--still-mine {words}" in w, words
    for s in ("tools/today_long.py --json", "living_people", "<!-- src", "tools/long_check.py", "--stage start",
              "--stage chapter:", "tools/sources_allowlist.yml", "one sentence per line", "## Topics and kinds",
              "**Never `videos/`**", "never force-push", "2.5 hours", "paused", "long/001-napoleon-rise", "pops",
              "tools/voice.py", "git rebase origin/main", "never merge", "no sources and no timestamps"):
        assert s in w, s


def test_long_setup_values():
    s = (ROOT / "docs" / "LONG-WRITER-SETUP.md").read_text(encoding="utf-8")
    for v in ("Orange Juice long writer", "Follow LONG-WRITER.md in the orange-juice-3d repository exactly.",
              "Every 2 hours", "docs/writer-env-setup.sh", "Orange Juice long post", "post-long.yml", "08:00",
              "Asia/Manila", '"dry_run":"false"', "state/render-long/", '"building"', '"dropped"', "paused: true"):
        assert v in s, v


def test_shorts_writer_never_touches_long():
    w = (ROOT / "WRITER.md").read_text(encoding="utf-8")
    assert "never touches `long/`" in w
