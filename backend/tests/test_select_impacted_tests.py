"""Pins the scripts/ and plugins/ test selection outside testmon (#3250).

testmon tracks backend/app and backend/tests only, so a change under
scripts/ or plugins/ selected nothing on a PR. The selector names the
tests by their source; the CI step runs them on such PRs.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
SCRIPT = REPO_ROOT / "scripts" / "select_impacted_tests.py"
TESTS_DIR = REPO_ROOT / "backend" / "tests"


def _run(*areas: str, tests_dir: Path = TESTS_DIR) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(SCRIPT), *areas, "--tests-dir", str(tests_dir)],
        capture_output=True,
        text=True,
    )


def test_scripts_selection_names_the_script_gate_tests() -> None:
    result = _run("scripts")
    assert result.returncode == 0, result.stderr
    files = result.stdout.split()
    assert str(TESTS_DIR / "test_docker_context.py") in files
    assert str(TESTS_DIR / "test_verify_docs_feature_shots.py") in files
    assert str(TESTS_DIR / "test_select_impacted_tests.py") in files
    assert "files name scripts/" in result.stderr


def test_plugins_selection_names_a_plugin_loading_test() -> None:
    result = _run("plugins")
    assert result.returncode == 0, result.stderr
    files = result.stdout.split()
    assert files
    assert any("adaptive_learner_" in Path(f).read_text(encoding="utf-8") for f in files)


def test_two_areas_list_each_file_once() -> None:
    result = _run("scripts", "plugins", "scripts")
    assert result.returncode == 0, result.stderr
    files = result.stdout.split()
    assert len(files) == len(set(files))
    assert set(_run("scripts").stdout.split()) <= set(files)


def test_a_test_naming_neither_area_is_not_selected(tmp_path: Path) -> None:
    (tmp_path / "test_plain.py").write_text("def test_x():\n    assert True\n", encoding="utf-8")
    (tmp_path / "test_script_user.py").write_text(
        'SCRIPT = REPO / "scripts" / "x.py"\n', encoding="utf-8"
    )
    result = _run("scripts", tests_dir=tmp_path)
    assert result.returncode == 0, result.stderr
    assert result.stdout.split() == [(tmp_path / "test_script_user.py").as_posix()]


def _scripts_step() -> dict:
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load(
        (REPO_ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    )
    steps = [
        step
        for job in workflow["jobs"].values()
        for step in job.get("steps", [])
        if step.get("name", "").startswith("Backend tests exercising changed scripts/")
    ]
    assert len(steps) == 1, "the #3250 step is missing or duplicated"
    return steps[0]


@pytest.mark.parametrize("changed_json", [None, "", "  "], ids=["absent", "empty", "blank"])
def test_without_changed_paths_every_script_test_runs(
    tmp_path: Path, changed_json: str | None
) -> None:
    """No changed paths to narrow by (a plugins-only change hands an empty
    list output): the whole scripts area runs, as before #3922."""
    for name in ("a", "b"):
        (tmp_path / f"test_{name}.py").write_text(
            f'SCRIPT = REPO / "scripts" / "{name}.py"\n', encoding="utf-8"
        )
    extra = [] if changed_json is None else ["--changed-json", changed_json]
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "scripts", "--tests-dir", str(tmp_path), *extra],
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    assert result.stdout.split() == [
        (tmp_path / "test_a.py").as_posix(),
        (tmp_path / "test_b.py").as_posix(),
    ]
    assert "SCRIPTS_FILES" in str(_scripts_step()), "the step passes no changed paths"


def test_fails_closed_when_an_area_selects_nothing(tmp_path: Path) -> None:
    (tmp_path / "test_plain.py").write_text("def test_x():\n    assert True\n", encoding="utf-8")
    result = _run("plugins", tests_dir=tmp_path)
    assert result.returncode == 1
    assert "refusing to run nothing" in result.stderr
    assert result.stdout == ""
    missing = _run("scripts", tests_dir=tmp_path / "absent")
    assert missing.returncode == 1


def _tree(tmp_path: Path) -> tuple[Path, Path]:
    """A scripts/ tree with a module two scripts import, and its tests."""
    tests = tmp_path / "backend" / "tests"
    tests.mkdir(parents=True)
    scripts = tmp_path / "scripts"
    scripts.mkdir()
    (scripts / "a.py").write_text("A = 1\n", encoding="utf-8")
    (scripts / "shared.py").write_text("SHARED = 2\n", encoding="utf-8")
    (scripts / "b.py").write_text("from shared import SHARED\n", encoding="utf-8")
    (scripts / "c.sh").write_text("echo c\n", encoding="utf-8")
    (tests / "test_a.py").write_text('SCRIPT = REPO / "scripts" / "a.py"\n', encoding="utf-8")
    (tests / "test_b.py").write_text('SCRIPT = REPO / "scripts" / "b.py"\n', encoding="utf-8")
    (tests / "test_dir.py").write_text('SCRIPTS = REPO / "scripts"\n', encoding="utf-8")
    return tests, scripts


def _changed(tests: Path, scripts: Path, changed: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [
            sys.executable,
            str(SCRIPT),
            "scripts",
            "--tests-dir",
            str(tests),
            "--scripts-dir",
            str(scripts),
            "--changed-json",
            changed,
        ],
        capture_output=True,
        text=True,
    )


def _names(result: subprocess.CompletedProcess[str]) -> list[str]:
    return [Path(line).name for line in result.stdout.split()]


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
    tests, scripts = _tree(tmp_path)
    result = _changed(tests, scripts, json.dumps(changed))
    assert result.returncode == 0, result.stderr
    assert _names(result) == expected
    assert "1 of them name only the scripts/ directory" in result.stderr


def test_a_script_no_test_names_falls_back_to_every_script_test(tmp_path: Path) -> None:
    """Over-selection stays the safe side: a change no test can be matched
    to runs what ran before #3922, and the log says why."""
    tests, scripts = _tree(tmp_path)
    result = _changed(tests, scripts, json.dumps(["scripts/c.sh"]))
    assert result.returncode == 0, result.stderr
    assert _names(result) == ["test_a.py", "test_b.py", "test_dir.py"]
    assert "no test names scripts/c.sh or a script importing it" in result.stderr


@pytest.mark.parametrize(
    "changed", ["scripts/a.py", '{"scripts": ["scripts/a.py"]}'], ids=["not-json", "not-a-list"]
)
def test_a_malformed_change_list_is_refused(tmp_path: Path, changed: str) -> None:
    tests, scripts = _tree(tmp_path)
    result = _changed(tests, scripts, changed)
    assert result.returncode == 1
    assert "refusing to guess" in result.stderr
    assert result.stdout == ""


def test_the_real_tree_narrows_to_the_tests_of_the_changed_script() -> None:
    """On this repository: a change to status_movement.py reaches
    test_status_board.py through status_board.py, which imports it, and
    leaves out the tests of unrelated scripts."""
    broad = _run("scripts").stdout.split()
    result = _changed(TESTS_DIR, REPO_ROOT / "scripts", json.dumps(["scripts/status_movement.py"]))
    assert result.returncode == 0, result.stderr
    selected = result.stdout.split()
    assert str(TESTS_DIR / "test_status_board.py") in selected
    assert str(TESTS_DIR / "test_docker_context.py") not in selected
    assert len(selected) < len(broad) // 4, (len(selected), len(broad))


def test_the_ci_step_hands_the_selector_the_changed_paths() -> None:
    """The changed paths come from paths-filter as JSON, through env: a
    file name is attacker-controlled on a pull request and never goes into
    the run text (paths-filter README, "Security")."""
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load(
        (REPO_ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    )
    changes = workflow["jobs"]["changes"]
    assert changes["outputs"]["scripts_files"] == "${{ steps.filter.outputs.scripts_files }}"
    filter_step = next(step for step in changes["steps"] if step.get("id") == "filter")
    assert filter_step["with"]["list-files"] == "json"
    step = _scripts_step()
    assert step["env"]["SCRIPTS_FILES"] == "${{ needs.changes.outputs.scripts_files }}"
    assert '--changed-json "$SCRIPTS_FILES"' in step["run"]
    assert "scripts_files" not in step["run"]
