"""Pins that the heavy suites stay off pull requests (#4048).

The maintainer's decision of 2026-12-10, family rule AG-093: a pull request
into develop runs the required checks and the security scans. The heavy
suites (the Dexie smoke, the backup round trip, the Docker image build, the
launcher builds and the help site in a browser, #3875) run every night, on release branches, by dispatch or
on the push to main, never on a pull request and never on the develop push.
A change that touches what one of them measures gets a dispatched run on its
branch before the merge.

Gate contract (quality-checks.md, #2083): a missing workflow fails instead
of passing, and each case names the workflow and the triggers it read.
"""

from __future__ import annotations

from pathlib import Path

import pytest

WORKFLOWS = Path(__file__).resolve().parents[2] / ".github" / "workflows"

HEAVY = [
    "dexie-smoke.yml",
    "backup-e2e.yml",
    "docker-build-smoke.yml",
    "launcher-linux.yml",
    "launcher-macos.yml",
    "launcher-windows.yml",
    "help-site-browser.yml",
]


def _triggers(name: str) -> dict:
    yaml = pytest.importorskip("yaml")
    path = WORKFLOWS / name
    if not path.is_file():
        pytest.fail(f"{path} is missing - a workflow that is gone is not a passing one")
    parsed = yaml.safe_load(path.read_text(encoding="utf-8"))
    # PyYAML reads the bare key `on` as the boolean True.
    triggers = parsed.get(True)
    assert isinstance(triggers, dict) and triggers, f"{name}: no triggers read"
    return triggers


@pytest.mark.parametrize("name", HEAVY, ids=lambda name: name)
def test_a_heavy_workflow_never_runs_on_a_pull_request(name: str) -> None:
    triggers = _triggers(name)
    assert "pull_request" not in triggers, f"{name} triggers: {sorted(triggers)}"
    assert "pull_request_target" not in triggers, f"{name} triggers: {sorted(triggers)}"


@pytest.mark.parametrize("name", HEAVY, ids=lambda name: name)
def test_a_heavy_workflow_never_runs_on_the_develop_push(name: str) -> None:
    push = _triggers(name).get("push") or {}
    branches = push.get("branches", [])
    assert "develop" not in branches, f"{name} push branches: {branches}"


@pytest.mark.parametrize("name", HEAVY, ids=lambda name: name)
def test_a_heavy_workflow_can_be_dispatched_on_a_branch(name: str) -> None:
    """The pre-merge run of a change that touches what it measures."""
    assert "workflow_dispatch" in _triggers(name), name
