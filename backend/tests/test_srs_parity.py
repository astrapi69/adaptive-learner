"""Spaced-repetition schedule: the backend against the shared cases (#4176).

The schedule (interval by correct streak, the hint and exam factors, the
mastery threshold, the weakness tier) runs in the backend and in the Dexie
scheduler. Both suites read ``tests/fixtures/srs-parity/cases.json``, written
from the contract; the TypeScript half is
``frontend/src/storage/lessons/srs.parity.test.ts``. A schedule change that
reaches one language and not the other fails one of the two.
"""

from __future__ import annotations

import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.services import element_errors, element_srs

REPO_ROOT = Path(__file__).resolve().parents[2]
CASES_PATH = REPO_ROOT / "tests" / "fixtures" / "srs-parity" / "cases.json"


def _cases() -> dict:
    if not CASES_PATH.is_file():
        pytest.fail(f"{CASES_PATH} is missing - no shared cases is not a passing parity")
    return json.loads(CASES_PATH.read_text(encoding="utf-8"))


CASES = _cases()


def test_reports_what_it_examined() -> None:
    """Gate contract point 4: an empty case list must not read as agreement."""
    assert len(CASES["interval_days_by_streak"]) >= 5
    assert len(CASES["weakness_tier"]) >= 3


@pytest.mark.parametrize(
    "case", CASES["interval_days_by_streak"], ids=lambda c: c["name"]
)
def test_interval_by_streak(case: dict) -> None:
    assert element_srs.interval_days_for_streak(case["correct_streak"]) == case["days"]


def test_hint_and_exam_factors() -> None:
    assert element_srs.HINT_INTERVAL_FACTOR == CASES["hint_interval_factor"]
    assert element_srs.EXAM_INTERVAL_FACTOR == CASES["exam_interval_factor"]


def test_mastery_threshold() -> None:
    assert element_errors.MASTERY_THRESHOLD == CASES["mastery_threshold"]


@pytest.mark.parametrize("case", CASES["weakness_tier"], ids=lambda c: c["name"])
def test_weakness_tier(case: dict) -> None:
    item = SimpleNamespace(correct_streak=case["correct_streak"], error_count=case["error_count"])
    assert element_srs.weakness_tier(item) == case["tier"]  # type: ignore[arg-type]
