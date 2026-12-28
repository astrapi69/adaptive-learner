"""The SRS schedule has one source and one generated copy (#4176).

``backend/config/srs/schedule.yaml`` is read by the backend
(``app.services.srs_schedule``) and copied by
``scripts/sync_srs_to_frontend.py`` to ``frontend/src/data/srs/schedule.json``
for the Dexie scheduler. These tests pin the loader's validation and the
sync check: it fails on a drifted copy and fails closed without a source.
"""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path
from types import ModuleType

import pytest

from app.services.srs_schedule import SCHEDULE_PATH, SRS_SCHEDULE, load_schedule, parse_schedule

REPO_ROOT = Path(__file__).resolve().parents[2]
SYNC_SCRIPT = REPO_ROOT / "scripts" / "sync_srs_to_frontend.py"
VALID = {
    "interval_days_by_streak": [1, 3, 7],
    "hint_interval_factor": 0.5,
    "exam_interval_factor": 2.0,
    "mastery_threshold": 3,
}


def _sync_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location("sync_srs_to_frontend", SYNC_SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def test_the_backend_reads_the_one_source() -> None:
    assert SCHEDULE_PATH == REPO_ROOT / "backend" / "config" / "srs" / "schedule.yaml"
    assert load_schedule() == SRS_SCHEDULE


@pytest.mark.parametrize(
    ("streak", "days"),
    [(-5, 1), (0, 1), (1, 3), (2, 7), (3, 7), (99, 7)],
    ids=["negative", "none", "one", "two", "mastered", "far-beyond"],
)
def test_interval_days_clamps_to_the_bands(streak: int, days: int) -> None:
    assert parse_schedule(VALID).interval_days(streak) == days


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("interval_days_by_streak", []),
        ("interval_days_by_streak", [3, 1]),
        ("interval_days_by_streak", [1, 0]),
        ("interval_days_by_streak", [1, 2.5]),
        ("interval_days_by_streak", "1,3,7"),
        ("hint_interval_factor", 0),
        ("hint_interval_factor", True),
        ("exam_interval_factor", "2"),
        ("mastery_threshold", 0),
        ("mastery_threshold", 2.5),
        ("mastery_threshold", None),
    ],
    ids=[
        "no-bands",
        "descending-bands",
        "zero-day-band",
        "fractional-band",
        "bands-as-text",
        "zero-hint-factor",
        "bool-hint-factor",
        "exam-factor-as-text",
        "zero-mastery",
        "fractional-mastery",
        "missing-mastery",
    ],
)
def test_parse_refuses_a_broken_schedule(field: str, value: object) -> None:
    with pytest.raises(ValueError, match=field):
        parse_schedule({**VALID, field: value})


def test_parse_refuses_a_non_mapping() -> None:
    with pytest.raises(ValueError, match="mapping"):
        parse_schedule([1, 3, 7])


def test_the_committed_copy_matches_the_source() -> None:
    """The same check the pre-commit hook and `make sync-srs-check` run."""
    assert _sync_module().main(["--check"]) == 0


def test_the_check_fails_on_a_drifted_copy(tmp_path: Path, capsys: pytest.CaptureFixture) -> None:
    sync = _sync_module()
    dst = tmp_path / "schedule.json"
    dst.write_text(sync.render().replace("0.5", "0.25"), encoding="utf-8")
    assert sync.main(["--check", "--dst", str(dst)]) == 1
    assert "make sync-srs" in capsys.readouterr().err


def test_the_check_fails_closed_without_a_source(tmp_path: Path) -> None:
    sync = _sync_module()
    missing = tmp_path / "schedule.yaml"
    assert sync.main(["--check", "--src", str(missing), "--dst", str(tmp_path / "x.json")]) == 1


def test_the_sync_writes_the_copy_it_checks(tmp_path: Path) -> None:
    sync = _sync_module()
    dst = tmp_path / "out" / "schedule.json"
    assert sync.main(["--dst", str(dst)]) == 0
    assert sync.main(["--check", "--dst", str(dst)]) == 0
