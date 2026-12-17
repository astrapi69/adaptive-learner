"""Pins the findings annotations of the nightly status check (#4004).

`.github/workflows/status-board.yml` writes every `FAIL` line of
`status_board.py check` as a warning annotation (#3891). GitHub shows at
most 10 warning annotations per step, so a run with more findings showed a
list cut off at 10 that did not say so: run 45984045833 on develop had 18
findings, the annotations showed 10.

The steps are run as GitHub runs them, `bash -e` over the step's `run`
text, with `python3` and `gh` replaced by shims, so the test sees the
annotations a real run writes and in their order.
"""

from __future__ import annotations

import os
import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = REPO_ROOT / ".github" / "workflows" / "status-board.yml"
CHECK_STEP = "Check the status files"
FILE_STEP = "File the result in one issue (develop only)"
ANNOTATE_STEP = "Annotate the findings"

PYTHON_SHIM = '#!/bin/bash\ncat "$FAKE_REPORT"\nexit 1\n'
GH_SHIM = """#!/bin/bash
case "$*" in
  *"issues?state=open"*) printf '%s\\n' "$FAKE_EXISTING_ISSUE" ;;
  *"-X POST"*"/comments"*) ;;
  *"-X POST"*) printf '%s\\n' "$FAKE_CREATED_ISSUE" ;;
esac
"""


def _steps() -> dict[str, dict]:
    yaml = pytest.importorskip("yaml")
    if not WORKFLOW.is_file():
        pytest.fail(f"{WORKFLOW} is missing - a workflow that is gone is not a passing one")
    workflow = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))
    return {step["name"]: step for step in workflow["jobs"]["status"]["steps"] if "name" in step}


def _finding(index: int) -> str:
    return f"alc-ai#{4100 + index}: issue moved after its entry was checked"


def _report(findings: int) -> str:
    lines = [f"FAIL {_finding(index)}" for index in range(findings)]
    return "\n".join([*lines, f"{findings} findings"]) + "\n"


def _shims(tmp_path: Path) -> Path:
    shim_dir = tmp_path / "shims"
    shim_dir.mkdir()
    for name, body in (("python3", PYTHON_SHIM), ("gh", GH_SHIM)):
        shim = shim_dir / name
        shim.write_text(body, encoding="utf-8")
        shim.chmod(0o755)
    return shim_dir


def _run_step(step: dict, env: dict[str, str]) -> list[str]:
    result = subprocess.run(
        ["bash", "-e", "-c", step["run"]],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    return [line for line in result.stdout.splitlines() if line.startswith("::")]


def _outputs(path: Path) -> dict[str, str]:
    if not path.is_file():
        return {}
    pairs = (line.split("=", 1) for line in path.read_text(encoding="utf-8").splitlines())
    return {key: value for key, value in pairs}


def _annotations(
    tmp_path: Path,
    findings: int,
    *,
    on_develop: bool,
    existing_issue: str = "",
    created_issue: str = "",
) -> list[str]:
    """Run the job's steps for a check with ``findings`` FAIL lines.

    Returns every workflow command (``::warning::`` and the like) the steps
    print, in the order a run prints them.
    """
    steps = _steps()
    report = tmp_path / "fake-report.txt"
    report.write_text(_report(findings), encoding="utf-8")
    output = tmp_path / "github-output"
    env = {
        **os.environ,
        "PATH": f"{_shims(tmp_path)}{os.pathsep}{os.environ['PATH']}",
        "RUNNER_TEMP": str(tmp_path),
        "GITHUB_OUTPUT": str(output),
        "GITHUB_STEP_SUMMARY": str(tmp_path / "step-summary"),
        "FAKE_REPORT": str(report),
        "FAKE_EXISTING_ISSUE": existing_issue,
        "FAKE_CREATED_ISSUE": created_issue,
        "REPO": "astrapi69/adaptive-learner",
        "CODE": "1",
    }
    annotations = _run_step(steps[CHECK_STEP], env)
    if on_develop:
        annotations += _run_step(steps[FILE_STEP], env)
    if ANNOTATE_STEP in steps:
        report_issue = _outputs(output).get("number", "")
        annotations += _run_step(steps[ANNOTATE_STEP], {**env, "REPORT_ISSUE": report_issue})
    return annotations


def test_the_check_step_still_reads_the_report_it_writes() -> None:
    """Gate contract point 4 (#2083): name what the harness runs, so a
    renamed step cannot leave it running nothing."""
    steps = _steps()
    assert CHECK_STEP in steps and FILE_STEP in steps
    assert "status_board.py check" in steps[CHECK_STEP]["run"]


def test_each_finding_is_one_annotation_and_nothing_says_the_list_is_cut(
    tmp_path: Path,
) -> None:
    """Today: 12 findings write 12 annotations and no total, so GitHub's
    10-per-step cap hides two without a word."""
    annotations = _annotations(tmp_path, 12, on_develop=True, existing_issue="3924")
    assert annotations == [f"::warning::{_finding(index)}" for index in range(12)]
