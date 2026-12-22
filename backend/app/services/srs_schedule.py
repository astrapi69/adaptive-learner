"""The spaced-repetition schedule, read from its one source (#4176).

``backend/config/srs/schedule.yaml`` holds the interval bands, the hint
and exam factors and the mastery threshold. The backend scheduler
(:mod:`app.services.element_srs`, :mod:`app.services.element_errors`)
reads them here; the frontend reads the generated copy
``frontend/src/data/srs/schedule.json`` (``make sync-srs``).

Usage::

    from app.services.srs_schedule import SRS_SCHEDULE

    SRS_SCHEDULE.interval_days(2)  # -> 7
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import yaml

SCHEDULE_PATH = Path(__file__).resolve().parent.parent.parent / "config" / "srs" / "schedule.yaml"


@dataclass(frozen=True)
class SrsSchedule:
    """The schedule as the scheduler uses it.

    Attributes:
        interval_days_by_streak: Review interval in days, indexed by the
            correct streak; the last band is open-ended.
        hint_interval_factor: Multiplier for a hint-assisted last answer.
        exam_interval_factor: Multiplier for a correct exam answer.
        mastery_threshold: Correct streak at which an element is mastered.
    """

    interval_days_by_streak: tuple[int, ...]
    hint_interval_factor: float
    exam_interval_factor: float
    mastery_threshold: int

    def interval_days(self, correct_streak: int) -> int:
        """The review interval in days for a correct streak.

        A negative streak counts as none; a streak beyond the last band
        takes the last band, so the queue stays responsive even when a
        mastered element reaches this function.
        """
        bands = self.interval_days_by_streak
        return bands[min(max(correct_streak, 0), len(bands) - 1)]


def _positive_number(raw: dict[str, Any], key: str) -> float:
    value = raw.get(key)
    if isinstance(value, bool) or not isinstance(value, int | float) or value <= 0:
        raise ValueError(f"{SCHEDULE_PATH.name}: {key} must be a positive number, got {value!r}")
    return float(value)


def parse_schedule(raw: Any) -> SrsSchedule:
    """Validate the parsed YAML and build the schedule.

    Raises:
        ValueError: When a field is missing, of the wrong type, or the
            bands are empty or not ascending.
    """
    if not isinstance(raw, dict):
        raise ValueError(f"{SCHEDULE_PATH.name}: expected a mapping, got {type(raw).__name__}")
    bands = raw.get("interval_days_by_streak")
    if (
        not isinstance(bands, list)
        or not bands
        or not all(isinstance(b, int) and not isinstance(b, bool) and b > 0 for b in bands)
        or bands != sorted(bands)
    ):
        raise ValueError(
            f"{SCHEDULE_PATH.name}: interval_days_by_streak must be a non-empty ascending "
            f"list of positive whole days, got {bands!r}"
        )
    mastery = raw.get("mastery_threshold")
    if isinstance(mastery, bool) or not isinstance(mastery, int) or mastery < 1:
        raise ValueError(
            f"{SCHEDULE_PATH.name}: mastery_threshold must be a whole number of at least 1, "
            f"got {mastery!r}"
        )
    return SrsSchedule(
        interval_days_by_streak=tuple(bands),
        hint_interval_factor=_positive_number(raw, "hint_interval_factor"),
        exam_interval_factor=_positive_number(raw, "exam_interval_factor"),
        mastery_threshold=mastery,
    )


def load_schedule(path: Path = SCHEDULE_PATH) -> SrsSchedule:
    """Read and validate the schedule file; a missing file raises."""
    return parse_schedule(yaml.safe_load(path.read_text(encoding="utf-8")))


SRS_SCHEDULE: SrsSchedule = load_schedule()
