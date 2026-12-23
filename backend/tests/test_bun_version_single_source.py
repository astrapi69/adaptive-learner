"""Bun has one version (#3774).

Bun is pinned in many places: the workflows (``setup-bun``'s ``bun-version`` and
the ``npm install bun@...`` steps of the images without ``unzip``), the backend
Dockerfile and the compose dev command. A partial upgrade leaves some jobs on
the old Bun. This test fails on a pin that differs from the others.

Whether the pinned Bun can read ``frontend/bun.lock`` and ``e2e/bun.lock`` is
not decided here: it used to be, from a table of the lockfile formats each Bun
line reads, and the table was a sample (Bun 1.4.2 also writes and reads
``lockfileVersion: 2``, which it did not list; topos#26). Since #3780 the
pinned Bun answers itself: ``scripts/check_bun_reads_lockfiles.sh`` runs
``bun pm hash`` on both locks in the required ``Frontend Tests`` job, on every
pull request, with a self-test that a seeded unreadable lock is refused.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]

PIN_PATTERNS = (
    re.compile(r"bun-version:\s*\"?(\d+\.\d+\.\d+)\"?"),
    re.compile(r"bun@(\d+\.\d+\.\d+)"),
    re.compile(r"Install Bun (\d+\.\d+\.\d+)"),
)


def _pin_files() -> list[Path]:
    files = sorted((REPO / ".github" / "workflows").glob("*.yml"))
    return files + [REPO / "backend" / "Dockerfile", REPO / "docker-compose.yml"]


def _pins() -> dict[str, set[str]]:
    """Every pinned Bun version, mapped to the files that name it."""
    found: dict[str, set[str]] = {}
    for path in _pin_files():
        text = path.read_text(encoding="utf-8")
        for pattern in PIN_PATTERNS:
            for version in pattern.findall(text):
                found.setdefault(version, set()).add(str(path.relative_to(REPO)))
    return found


def test_every_bun_pin_names_the_same_version() -> None:
    pins = _pins()
    assert pins, "no Bun pin found; the patterns no longer match the workflows"
    assert len(pins) == 1, (
        f"Bun is pinned to more than one version: {json.dumps({v: sorted(f) for v, f in pins.items()})}"
    )
