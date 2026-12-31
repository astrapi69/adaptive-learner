"""Retention log service (#4255, stage 2).

The app's purpose is durably retained knowledge per learning minute
(docs/reference/GOALS.md). This module decides which answers enter the
due-review log and keeps the time of review runs:

- An answer is DUE when its element's review interval had passed: the
  interval for the streak before the answer, shortened by the hint factor
  when the previous answer used a hint and lengthened by the exam factor
  after a correct exam answer, counted from the previous answer. The same
  rule the review queue schedules by (``element_srs._project``).
- Every due answer is logged, including the re-review after a mistake
  (owner decision 2026-12-25); "retained" is computed from the log
  (correct and no hint), never stored, so the definition can change later.
- The log is append-only and copies the element identity, so it outlives
  retired, reset or deleted element rows.

Review sessions write no lesson-progress row, so their time lives in
``review_runs``: one row per run, grown by the seconds of each answer.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from app import __version__
from app.exceptions import ConflictError, NotFoundError
from app.models import DueReview, ElementError, ReviewRun
from app.repositories.retention_repo import RetentionRepository
from app.schemas import ElementAttemptIn
from app.services.srs_schedule import SRS_SCHEDULE

_DAY_SECONDS = 86_400.0


def _as_utc(moment: datetime) -> datetime:
    """SQLite drops tzinfo on a round trip; re-stamp naive values as UTC."""
    return moment if moment.tzinfo is not None else moment.replace(tzinfo=UTC)


@dataclass(frozen=True)
class DueState:
    """When an element came due, from its row before the new answer."""

    due_at: datetime
    interval_days: float


def due_state_of(row: ElementError) -> DueState:
    """Return the interval applied to the row's next answer and when it falls due."""
    interval: float = SRS_SCHEDULE.interval_days(int(row.correct_streak or 0))
    if row.hint_used:
        interval *= SRS_SCHEDULE.hint_interval_factor
    if row.last_attempt_exam:
        interval *= SRS_SCHEDULE.exam_interval_factor
    due_at = _as_utc(row.last_attempt_at) + timedelta(days=interval)
    return DueState(due_at=due_at, interval_days=interval)


def due_review_for(
    row: ElementError,
    attempt: ElementAttemptIn,
    now: datetime,
    *,
    set_version: str | None,
    lesson_seconds: int = 0,
) -> DueReview | None:
    """Build the log row for an answer to ``row``, or ``None`` when it was not due.

    ``row`` must still hold the state BEFORE the answer is applied.
    """
    state = due_state_of(row)
    answered_at = _as_utc(now)
    if answered_at < state.due_at:
        return None
    return DueReview(
        user_id=row.user_id,
        set_id=row.set_id,
        set_version=set_version,
        run_id=row.run_id,
        lesson_id=row.lesson_id,
        exercise_id=row.exercise_id,
        exercise_type=attempt.exercise_type,
        element_key=row.element_key,
        direction=row.direction,
        element_type=attempt.element_type or row.element_type,
        context=attempt.context,
        review_run_id=attempt.review_run_id,
        answered_at=answered_at,
        due_at=state.due_at,
        interval_days=state.interval_days,
        overdue_days=(answered_at - state.due_at).total_seconds() / _DAY_SECONDS,
        correct=attempt.correct,
        hint_used=attempt.hint_used,
        exam=attempt.exam,
        prev_hint_used=bool(row.hint_used),
        prev_exam=bool(row.last_attempt_exam),
        streak_before=int(row.correct_streak or 0),
        error_count_before=int(row.error_count or 0),
        attempt_count_before=int(row.attempt_count or 0),
        lesson_seconds_before=max(0, lesson_seconds),
        app_version=__version__,
    )


def log_if_due(
    repo: RetentionRepository,
    row: ElementError,
    attempt: ElementAttemptIn,
    now: datetime,
) -> DueReview | None:
    """Stage the log row for a due answer; return it, or ``None`` when not due."""
    if _as_utc(now) < due_state_of(row).due_at:
        return None
    set_version = repo.set_version_of(row.user_id, row.set_id, row.run_id)
    lesson_seconds = repo.lesson_seconds_of(row.user_id)
    entry = due_review_for(
        row, attempt, now, set_version=set_version, lesson_seconds=lesson_seconds
    )
    if entry is not None:
        repo.add_due_review(entry)
    return entry


def list_due_reviews(repo: RetentionRepository, user_id: str) -> list[DueReview]:
    """Return the user's due-review log, oldest answer first."""
    _require_user(repo, user_id)
    return repo.list_due_reviews(user_id)


def add_review_time(
    repo: RetentionRepository,
    user_id: str,
    run_id: str,
    set_id: str,
    seconds: int,
) -> ReviewRun:
    """Add ``seconds`` to the review run, creating it on first use.

    Raises:
        NotFoundError: when the user does not exist.
        ConflictError: when the run id belongs to another user.
    """
    _require_user(repo, user_id)
    run = repo.get_review_run(run_id)
    if run is None:
        run = ReviewRun(id=run_id, user_id=user_id, set_id=set_id, seconds=0)
        repo.add_review_run(run)
    elif run.user_id != user_id:
        raise ConflictError(f"Review run {run_id} belongs to another user")
    run.seconds = int(run.seconds or 0) + seconds
    repo.commit()
    return run


def list_review_runs(repo: RetentionRepository, user_id: str) -> list[ReviewRun]:
    """Return the user's review runs, oldest first."""
    _require_user(repo, user_id)
    return repo.list_review_runs(user_id)


def _require_user(repo: RetentionRepository, user_id: str) -> None:
    if repo.get_user(user_id) is None:
        raise NotFoundError(f"User {user_id} not found")
