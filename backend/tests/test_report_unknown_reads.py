"""The recorded reads of a run against the selection of a pull request (#4294).

Each test builds a small repository, runs real pytest in it with the recorder
of ``scripts/read_recorder/`` and hands the recording to
``scripts/report_unknown_reads.py``, the way the nightly workflow does.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
RECORDER = REPO_ROOT / "scripts" / "read_recorder"
REPORT = REPO_ROOT / "scripts" / "report_unknown_reads.py"

HEAD = """import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
HIDDEN = "-".join(["hidden", "data"])
"""
SPELLED = 'def test_it():\n    assert (ROOT / "docs" / "spelled.md").read_text()\n'
UNSPELLED = "def test_it():\n    assert next(ROOT.glob(HIDDEN)).read_text()\n"


class Tree:
    """A throwaway repository with its own ``backend/tests``."""

    def __init__(self, root: Path) -> None:
        self.root = root
        self.recording = root.parent / "recording"
        for path in ("hidden-data", "docs/spelled.md", "backend/inside.txt", "scripts/none.sh"):
            self.write(path, "content\n")

    def write(self, path: str, text: str) -> None:
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    def test(self, name: str, body: str) -> None:
        self.write(f"backend/tests/{name}", HEAD + body)

    def track(self) -> None:
        for command in (["init", "-q"], ["add", "."]):
            subprocess.run(["git", *command], cwd=self.root, check=True)

    def record(self) -> None:
        self.track()
        done = subprocess.run(
            [sys.executable, "-m", "pytest", "tests", "-q", "-p", "read_recorder"]
            + ["-p", "no:randomly", "-p", "no:cacheprovider"],
            cwd=self.root / "backend",
            env={
                **os.environ,
                "PYTHONPATH": str(RECORDER),
                "EXTERNAL_READS_ROOT": str(self.root),
                "EXTERNAL_READS_OUT": str(self.recording),
                "EXTERNAL_READS_TEST": "",
            },
            capture_output=True,
            text=True,
        )
        assert done.returncode == 0, done.stdout + done.stderr

    def report(self) -> subprocess.CompletedProcess[str]:
        out = self.root.parent
        return subprocess.run(
            [sys.executable, str(REPORT), "--recording", str(self.recording)]
            + ["--repo", str(self.root)]
            + ["--body", str(out / "body.md"), "--summary", str(out / "summary.json")],
            capture_output=True,
            text=True,
        )

    def unknown(self) -> dict[str, list[str]]:
        self.record()
        done = self.report()
        assert done.returncode == 0, done.stderr
        summary = json.loads((self.root.parent / "summary.json").read_text(encoding="utf-8"))
        assert summary["unknown"] == sum(map(len, summary["tests"].values()))
        return summary["tests"]


@pytest.fixture
def tree(tmp_path: Path) -> Tree:
    """Holds one test whose read the selection knows, so a run is never empty."""
    tree = Tree(tmp_path / "repo")
    tree.test("test_spelled.py", SPELLED)
    return tree


def test_a_read_the_test_spells_is_no_finding(tree: Tree) -> None:
    assert tree.unknown() == {}
    body = (tree.root.parent / "body.md").read_text(encoding="utf-8")
    assert "1 test files recorded, 1 files outside backend/ and plugins/" in body
    assert "The selection knows every recorded read." in body


@pytest.mark.parametrize(
    "body",
    [
        UNSPELLED,
        "TEXT = next(ROOT.glob(HIDDEN)).read_text()\ndef test_it():\n    assert TEXT\n",
        "CODE = 'import sys; open(sys.argv[1]).read()'\n"
        "def test_it():\n"
        "    subprocess.run([sys.executable, '-c', CODE, str(ROOT / HIDDEN)], check=True)\n",
        "@pytest.fixture(scope='session')\n"
        "def text():\n    return next(ROOT.glob(HIDDEN)).read_text()\n"
        "def test_it(text):\n    assert text\n",
    ],
    ids=["in-the-test", "while-collecting", "in-a-child-process", "in-its-session-fixture"],
)
def test_a_read_the_selection_does_not_know_is_reported(tree: Tree, body: str) -> None:
    tree.test("test_unspelled.py", body)
    assert tree.unknown() == {"test_unspelled.py": ["hidden-data"]}
    report = (tree.root.parent / "body.md").read_text(encoding="utf-8")
    assert "- `test_unspelled.py` (1): `hidden-data`" in report
    assert "<!-- unknown-reads-report (#4294) -->" in report


@pytest.mark.parametrize(
    "statement",
    [
        "(ROOT / HIDDEN).write_text('x')",
        "assert (ROOT / 'backend' / '.'.join(['inside', 'txt'])).read_text()",
        "assert (ROOT / '.git' / ''.join(['HE', 'AD'])).read_text()",
        "__import__('shutil').copy(ROOT / HIDDEN, ROOT / 'backend' / 'copy')",
    ],
    ids=["a-write", "below-backend", "an-untracked-file", "a-copy"],
)
def test_what_is_no_read_of_a_tracked_outside_file_is_left_out(tree: Tree, statement: str) -> None:
    tree.test("test_other.py", f"def test_it():\n    {statement}\n")
    assert tree.unknown() == {}


def test_a_read_after_a_copy_still_counts(tree: Tree) -> None:
    tree.test(
        "test_other.py",
        "def test_it():\n"
        "    __import__('shutil').copy(ROOT / HIDDEN, ROOT / 'backend' / 'copy')\n"
        "    assert (ROOT / HIDDEN).read_text()\n",
    )
    assert tree.unknown() == {"test_other.py": ["hidden-data"]}


def test_a_session_wide_conftest_read_belongs_to_no_test(tree: Tree) -> None:
    tree.write(
        "backend/tests/conftest.py",
        HEAD + "@pytest.fixture(autouse=True, scope='session')\n"
        "def _shared():\n    next(ROOT.glob(HIDDEN)).read_text()\n",
    )
    assert tree.unknown() == {}
    body = (tree.root.parent / "body.md").read_text(encoding="utf-8")
    assert "1 files read outside any test" in body


# --- it reports nothing it did not measure ----------------------------------


def _no_measurement(tree: Tree, reason: str) -> None:
    done = tree.report()
    assert done.returncode == 2, done.stdout
    assert reason in done.stderr
    assert not (tree.root.parent / "summary.json").exists()


def test_without_a_recording_there_is_no_report(tree: Tree) -> None:
    tree.track()
    _no_measurement(tree, "1 of 1 test files are not in the recording")


def test_a_test_file_missing_from_the_recording_stops_the_report(tree: Tree) -> None:
    tree.record()
    tree.test("test_later.py", UNSPELLED)
    _no_measurement(tree, "1 of 2 test files are not in the recording: ['test_later.py']")


def test_a_recording_without_any_outside_read_stops_the_report(tree: Tree) -> None:
    tree.test("test_spelled.py", "def test_it():\n    assert True\n")
    tree.record()
    _no_measurement(tree, "no read outside backend/ and plugins/")


def test_a_broken_recording_stops_the_report(tree: Tree) -> None:
    tree.record()
    shutil.copy(tree.root / "hidden-data", tree.recording / "broken.json")
    _no_measurement(tree, "no measurement")
