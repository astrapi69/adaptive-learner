"""Pins the selection of the backend tests testmon cannot select (#3250, #4291).

testmon tracks backend/app and backend/tests only, so a change anywhere else
selected nothing on a pull request: not the tests of a script or a plugin, and
not the 96 test files that read other files of the repository. The selector
names them by their source; the CI step runs them.

``external_reads.json`` is the inventory of #4291 (table 1, read by hand from
``backend/tests`` on 2026-12-26): which test reads which path. It states what
the selection has to find, independently of how the selector finds it.
"""

from __future__ import annotations

import functools
import json
import os
import re
import subprocess
import sys
from collections.abc import Callable
from pathlib import Path

import pytest
import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
SCRIPT = REPO_ROOT / "scripts" / "select_impacted_tests.py"
TESTS_DIR = REPO_ROOT / "backend" / "tests"

sys.path.insert(0, str(REPO_ROOT / "scripts"))

from impacted_test_paths import PathIndex, python_names  # noqa: E402
from select_impacted_tests import select_for_pull_request  # noqa: E402

INVENTORY: list[tuple[str, list[str]]] = json.loads(
    (TESTS_DIR / "external_reads.json").read_text(encoding="utf-8")
)


def _run(tmp_path: Path, *changed: str, root: Path = REPO_ROOT) -> subprocess.CompletedProcess[str]:
    """Run the selector on the tree under ``root``.

    ``-S`` hides the installed packages: it runs before the install.
    """
    listing = tmp_path / "changed"
    listing.write_text("".join(f"{path}\0" for path in changed), encoding="utf-8")
    return subprocess.run(
        [sys.executable, "-S", str(SCRIPT), "--changed-files", str(listing)],
        cwd=root,
        capture_output=True,
        text=True,
    )


# --- the inventory of #4291 -------------------------------------------------


@pytest.fixture(scope="module")
def index() -> PathIndex:
    return PathIndex.build(TESTS_DIR, REPO_ROOT / "scripts")


@pytest.fixture(scope="module")
def tracked() -> list[str]:
    listing = subprocess.run(
        ["git", "ls-files", "-z"], cwd=REPO_ROOT, capture_output=True, text=True, check=True
    )
    return [path for path in listing.stdout.split("\0") if path]


@pytest.fixture(scope="module")
def selected(index: PathIndex) -> Callable[[str], set[str]]:
    """The tests selected when one path is all that changed, computed once.

    A script goes through the full selection; for it alone the areas matter.
    """

    @functools.cache
    def tests(path: str) -> set[str]:
        if not path.startswith("scripts/"):
            return index.tests_for([path])
        with pytest.MonkeyPatch.context() as patch:
            patch.setattr(PathIndex, "build", lambda *_: index)
            return set(select_for_pull_request(TESTS_DIR, REPO_ROOT / "scripts", [path]))

    return tests


def _files(pattern: str, tracked: list[str]) -> list[str]:
    body = re.escape(pattern).replace(r"\*\*/", "(?:.*/)?").replace(r"\*\*", ".*")
    return [path for path in tracked if re.fullmatch(body.replace(r"\*", "[^/]*"), path)]


def test_the_inventory_is_complete() -> None:
    assert len(INVENTORY) >= 183


@pytest.mark.parametrize(
    ("test", "patterns"), INVENTORY, ids=[f"{row}-{t[:-3]}" for row, (t, _) in enumerate(INVENTORY)]
)
def test_a_change_to_a_file_a_test_reads_selects_the_test(
    test: str, patterns: list[str], selected: Callable[[str], set[str]], tracked: list[str]
) -> None:
    """Every tracked file of the row, each as the only changed file."""
    for pattern in patterns:
        files = _files(pattern, tracked)
        assert files, f"{pattern} matches no tracked file: the row is out of date"
        missed = [path for path in files if test not in selected(path)]
        assert not missed, f"{test} reads {missed[:5]} and is not selected for them"


def test_the_change_that_turned_develop_red_selects_its_test(tmp_path: Path) -> None:
    """#4280 re-indented db-rows.ts; the pull request was green, develop red."""
    result = _run(tmp_path, "frontend/src/storage/dexie/db-rows.ts")
    assert result.returncode == 0, result.stderr
    assert "test_generate_er_diagrams.py" in result.stdout.split()


def test_a_change_no_test_reads_selects_nothing_and_says_so(tmp_path: Path) -> None:
    result = _run(tmp_path, "backend/app/main.py")
    assert result.returncode == 0, result.stderr
    assert result.stdout == ""
    assert "1 changed paths, 0 test files read them" in result.stderr


def test_the_selection_narrows(index: PathIndex) -> None:
    """A selector that returns every test would pass the inventory."""
    everything = len(list(TESTS_DIR.glob("test_*.py")))
    for path in ("docker-compose.prod.yml", "frontend/src/App.tsx", "docs/journal/x.md"):
        assert 0 < len(index.tests_for([path])) < everything // 5, path


# --- which paths a source names ---------------------------------------------


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ('X = ROOT / "a" / "b.yml"', {"a/b.yml"}),
        ('X = Path("a") / "b" / "c.md"', {"a/b/c.md"}),
        ('D = ROOT / "a"\nX = D / "b.md"', {"a/b.md"}),
        ('D = ROOT / "a"\nfor p in D.iterdir(): pass', {"a"}),
        ('def f(n):\n    return ROOT / "docs" / f"{n}.yml"', {"docs/*.yml"}),
        ('def f(n):\n    return ROOT / "wf" / n', {"wf/*"}),
        ('run(["make", "-n"])', {"Makefile", "-n"}),
        ('"""Reads docs/x.md."""\nX = ROOT / "a.md"', {"a.md"}),
        ('X = "two words"\nY = "*"', set()),
    ],
    ids=[
        "chain",
        "path-call",
        "constant-as-base",
        "constant-read-itself",
        "f-string",
        "name-as-last-part",
        "make-reads-the-makefile",
        "docstring-is-no-read",
        "prose-and-bare-star",
    ],
)
def test_the_paths_a_source_names(source: str, expected: set[str]) -> None:
    assert python_names(source) == expected


@pytest.mark.parametrize(
    ("name", "path", "matches"),
    [
        ("docs/help", "docs/help/de/index.md", True),
        ("docs/help", "docs/helper.md", False),
        ("help/x.md", "docs/help/x.md", True),
        ("src", "frontend/src/a.ts", False),
        ("docs/help/*/index.md", "docs/help/de/index.md", True),
        ("docs/help/*/index.md", "docs/help/de/ai.md", False),
        ("*.md", "README.md", True),
        ("*.md", "docs/x.md", False),
    ],
    ids=[
        "directory",
        "directory-is-no-prefix",
        "file-below-a-given-directory",
        "bare-directory-only-at-the-root",
        "glob",
        "glob-other-file",
        "root-glob",
        "root-glob-stays-at-the-root",
    ],
)
def test_when_a_name_matches_a_changed_path(name: str, path: str, matches: bool) -> None:
    assert (PathIndex({name: {"t"}}).tests_for([path]) == {"t"}) is matches


# --- scripts/ and plugins/ (#3250, #3922) -----------------------------------


def _tree(tmp_path: Path) -> Path:
    """A repository whose scripts/ has a module two scripts import."""
    root = tmp_path / "repo"
    tests = root / "backend" / "tests"
    scripts = root / "scripts"
    tests.mkdir(parents=True)
    scripts.mkdir()
    (scripts / "a.py").write_text("A = 1\n", encoding="utf-8")
    (scripts / "shared.py").write_text("SHARED = 2\n", encoding="utf-8")
    (scripts / "b.py").write_text("from shared import SHARED\n", encoding="utf-8")
    (scripts / "c.sh").write_text("echo c\n", encoding="utf-8")
    (tests / "test_a.py").write_text('SCRIPT = REPO / "scripts" / "a.py"\n', encoding="utf-8")
    (tests / "test_b.py").write_text('SCRIPT = REPO / "scripts" / "b.py"\n', encoding="utf-8")
    (tests / "test_dir.py").write_text('SCRIPTS = REPO / "scripts"\nSCRIPTS.iterdir()\n')
    (tests / "test_plain.py").write_text("def test_x():\n    assert True\n", encoding="utf-8")
    return root


@pytest.mark.parametrize(
    ("changed", "expected"),
    [
        (["scripts/a.py"], ["test_a.py", "test_dir.py"]),
        (["scripts/shared.py"], ["test_b.py", "test_dir.py"]),
        (["scripts/a.py", "scripts/b.py"], ["test_a.py", "test_b.py", "test_dir.py"]),
    ],
    ids=["one-script", "shared-module-selects-its-importers", "two-scripts"],
)
def test_a_change_selects_the_tests_of_the_changed_scripts(
    tmp_path: Path, changed: list[str], expected: list[str]
) -> None:
    """#3922: the tests naming a changed script or a script importing it,
    plus the tests that name only the directory."""
    result = _run(tmp_path, *changed, root=_tree(tmp_path))
    assert result.returncode == 0, result.stderr
    assert result.stdout.split() == expected
    assert "1 of them name only the scripts/ directory" in result.stderr


def test_a_script_no_test_names_falls_back_to_every_script_test(tmp_path: Path) -> None:
    """Over-selection stays the safe side: a change no test can be matched
    to runs every script test, and the log says why."""
    result = _run(tmp_path, "scripts/c.sh", root=_tree(tmp_path))
    assert result.returncode == 0, result.stderr
    assert result.stdout.split() == ["test_a.py", "test_b.py", "test_dir.py"]
    assert "no test names scripts/c.sh or a script importing it" in result.stderr


def test_the_real_tree_narrows_to_the_tests_of_the_changed_script(tmp_path: Path) -> None:
    """A change to status_movement.py reaches test_status_board.py through
    status_board.py, which imports it, and leaves out unrelated scripts."""
    result = _run(tmp_path, "scripts/status_movement.py")
    assert result.returncode == 0, result.stderr
    selected = result.stdout.split()
    assert "test_status_board.py" in selected
    assert "test_docker_context.py" not in selected
    naming_scripts = [t for t in TESTS_DIR.glob("test_*.py") if "scripts" in t.read_text("utf-8")]
    assert len(selected) < len(naming_scripts) // 4, (len(selected), len(naming_scripts))


def test_a_plugins_change_selects_the_plugin_loading_tests(tmp_path: Path) -> None:
    result = _run(tmp_path, "plugins/adaptive-learner-plugin-anki/pyproject.toml")
    assert result.returncode == 0, result.stderr
    files = result.stdout.split()
    assert len(files) == len(set(files))
    assert any("adaptive_learner_" in (TESTS_DIR / f).read_text(encoding="utf-8") for f in files)


# --- fail closed ------------------------------------------------------------


def test_fails_closed_when_an_area_selects_nothing(tmp_path: Path) -> None:
    result = _run(tmp_path, "plugins/x/plugin.py", root=_tree(tmp_path))
    assert result.returncode == 1
    assert "no test names plugins/ - refusing to run nothing" in result.stderr
    assert result.stdout == ""


def test_an_empty_change_list_is_refused(tmp_path: Path) -> None:
    result = _run(tmp_path)
    assert result.returncode == 1
    assert "names no changed path - refusing to guess" in result.stderr


def test_a_missing_tests_directory_is_refused(tmp_path: Path) -> None:
    result = _run(tmp_path, "README.md", root=tmp_path)
    assert result.returncode == 1
    assert "nothing to select from" in result.stderr


def test_a_test_file_that_does_not_parse_is_refused(tmp_path: Path) -> None:
    root = _tree(tmp_path)
    (root / "backend" / "tests" / "test_broken.py").write_text("def (:\n", encoding="utf-8")
    result = _run(tmp_path, "README.md", root=root)
    assert result.returncode == 1
    assert "selection not computed" in result.stderr


# --- the CI wiring ----------------------------------------------------------


@pytest.fixture(scope="module")
def jobs() -> dict:
    workflow = REPO_ROOT / ".github" / "workflows" / "ci.yml"
    return yaml.safe_load(workflow.read_text(encoding="utf-8"))["jobs"]


def _step(job: dict, name: str) -> dict:
    steps = [step for step in job["steps"] if step.get("name", "").startswith(name)]
    assert len(steps) == 1, f"{name!r}: {len(steps)} steps"
    return steps[0]


@pytest.mark.parametrize(
    ("base", "expected"),
    [("HEAD~1", "reads=test_a.py test_dir.py "), ("no-such-ref", "reads=ALL")],
    ids=["computed", "unresolvable-base-runs-everything"],
)
def test_the_selection_step_answers_or_asks_for_the_full_suite(
    tmp_path: Path, jobs: dict, base: str, expected: str
) -> None:
    """Runs the step's own script in a real repository.

    ``LD_LIBRARY_PATH`` goes along: in the release gate's container the
    Python of setup-python finds its shared library only through it.
    """
    root = _tree(tmp_path)
    for name in ("select_impacted_tests.py", "impacted_test_paths.py"):
        (root / "scripts" / name).write_text((REPO_ROOT / "scripts" / name).read_text("utf-8"))
    git = ["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid"]
    for args in (["init", "-q"], ["add", "."], ["commit", "-qm", "one"]):
        subprocess.run([*git, *args], cwd=root, check=True)
    (root / "scripts" / "a.py").write_text("A = 2\n", encoding="utf-8")
    subprocess.run([*git, "commit", "-qam", "two"], cwd=root, check=True)
    output = tmp_path / "output"
    step = _step(jobs["changes"], "Select the backend tests that read")
    subprocess.run(
        ["bash", "-e", "-c", step["run"]],
        cwd=root,
        check=True,
        env={
            "PATH": f"{Path(sys.executable).parent}:/usr/bin:/bin",
            "LD_LIBRARY_PATH": os.environ.get("LD_LIBRARY_PATH", ""),
            "BASE": base,
            "RUNNER_TEMP": str(tmp_path),
            "GITHUB_OUTPUT": str(output),
        },
    )
    assert output.read_text(encoding="utf-8").strip() == expected.strip()


def test_the_backend_job_installs_and_runs_what_was_selected(jobs: dict) -> None:
    """`reads` starts the install, the selected run, and on ALL the full suite."""
    assert jobs["changes"]["outputs"]["reads"] == "${{ steps.reads.outputs.reads }}"
    backend = jobs["backend-tests"]
    for name in ("Install Poetry", "Install backend dependencies"):
        assert "needs.changes.outputs.reads != ''" in _step(backend, name)["if"], name
    suite = _step(backend, "Run backend tests")
    assert "needs.changes.outputs.reads == 'ALL'" in suite["if"]
    assert "FULL backend suite" in suite["run"].split("outputs.reads == 'ALL'")[1]
    selected = _step(backend, "Backend tests that read the changed files")
    assert "needs.changes.outputs.reads != 'ALL'" in selected["if"]
    assert selected["env"]["READS"] == "${{ needs.changes.outputs.reads }}"
    assert "$READS" in selected["run"]
    assert "${{" not in selected["run"], "a value goes through env:, never into the run text"
