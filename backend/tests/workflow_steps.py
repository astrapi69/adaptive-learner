"""Locate workflow steps by the script they execute."""

from pathlib import Path

import yaml


def ci_step_running(workflow_file: Path, script: str) -> dict:
    """Return the single CI step running script in workflow_file."""
    workflow = yaml.safe_load(workflow_file.read_text(encoding="utf-8"))
    steps = [
        step
        for job in workflow["jobs"].values()
        for step in job.get("steps", [])
        if f"scripts/{script}" in str(step.get("run", ""))
    ]
    assert len(steps) == 1, f"the CI step running {script} is missing or duplicated"
    return steps[0]
