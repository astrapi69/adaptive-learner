"""Locate workflow steps by the script they execute."""

from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]


def ci_step_running(script: str) -> dict:
    """Return the single CI step running script, failing when absent or duplicated."""
    workflow = yaml.safe_load(
        (REPO_ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    )
    steps = [
        step
        for job in workflow["jobs"].values()
        for step in job.get("steps", [])
        if f"scripts/{script}" in str(step.get("run", ""))
    ]
    assert len(steps) == 1, f"the CI step running {script} is missing or duplicated"
    return steps[0]
