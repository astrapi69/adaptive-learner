"""Repository for the retention log (#4255, stage 2).

Owns the persistence primitives behind the retention metric: the
append-only ``due_reviews`` log and the per-run ``review_runs`` time. When
an answer counts as due, and what a run's seconds are, is decided in
:mod:`app.services.retention`; this layer only inserts, finds and lists.
"""

from __future__ import annotations

from abc import abstractmethod

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import DueReview, LessonProgress, ReviewRun, SetRun, User
from app.repositories.base import Repository


class RetentionRepository(Repository):
    """Persistence contract for due-review rows and review-run time."""

    @abstractmethod
    def get_user(self, user_id: str) -> User | None:
        """Return the user row, or ``None`` when it does not exist."""

    @abstractmethod
    def add_due_review(self, row: DueReview) -> None:
        """Stage one due-review row for insertion (no flush/commit)."""

    @abstractmethod
    def list_due_reviews(self, user_id: str) -> list[DueReview]:
        """Return the user's due-review rows, oldest answer first."""

    @abstractmethod
    def set_version_of(self, user_id: str, set_id: str, run_id: int) -> str | None:
        """Return the content version the set's run started with, if recorded."""

    @abstractmethod
    def lesson_seconds_of(self, user_id: str) -> int:
        """Return the user's lesson time so far, summed over lesson progress."""

    @abstractmethod
    def get_review_run(self, run_id: str) -> ReviewRun | None:
        """Return the review run with this id, or ``None``."""

    @abstractmethod
    def add_review_run(self, row: ReviewRun) -> None:
        """Stage a new review-run row for insertion (no flush/commit)."""

    @abstractmethod
    def list_review_runs(self, user_id: str) -> list[ReviewRun]:
        """Return the user's review runs, oldest first."""

    @abstractmethod
    def flush(self) -> None:
        """Flush pending changes."""

    @abstractmethod
    def commit(self) -> None:
        """Commit the current transaction."""


class SqlAlchemyRetentionRepository(RetentionRepository):
    """SQLAlchemy-backed :class:`RetentionRepository`."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_user(self, user_id: str) -> User | None:
        """Return the user row by primary key, or ``None`` if absent."""
        return self._db.get(User, user_id)

    def add_due_review(self, row: DueReview) -> None:
        """Stage one due-review row for insertion."""
        self._db.add(row)

    def list_due_reviews(self, user_id: str) -> list[DueReview]:
        """Return the user's due-review rows ordered by ``answered_at``."""
        stmt = (
            select(DueReview)
            .where(DueReview.user_id == user_id)
            .order_by(DueReview.answered_at.asc())
        )
        return list(self._db.execute(stmt).scalars().all())

    def set_version_of(self, user_id: str, set_id: str, run_id: int) -> str | None:
        """Return ``SetRun.content_version_at_start`` for the run, or ``None``."""
        stmt = select(SetRun.content_version_at_start).where(
            SetRun.user_id == user_id,
            SetRun.set_id == set_id,
            SetRun.run_id == run_id,
        )
        return self._db.execute(stmt).scalars().first()

    def lesson_seconds_of(self, user_id: str) -> int:
        """Return ``sum(LessonProgress.time_spent_seconds)`` for the user."""
        stmt = select(func.coalesce(func.sum(LessonProgress.time_spent_seconds), 0)).where(
            LessonProgress.user_id == user_id
        )
        return int(self._db.execute(stmt).scalar_one())

    def get_review_run(self, run_id: str) -> ReviewRun | None:
        """Return the review run by primary key, or ``None`` if absent."""
        return self._db.get(ReviewRun, run_id)

    def add_review_run(self, row: ReviewRun) -> None:
        """Stage a new review-run row for insertion."""
        self._db.add(row)

    def list_review_runs(self, user_id: str) -> list[ReviewRun]:
        """Return the user's review runs ordered by ``started_at``."""
        stmt = (
            select(ReviewRun)
            .where(ReviewRun.user_id == user_id)
            .order_by(ReviewRun.started_at.asc())
        )
        return list(self._db.execute(stmt).scalars().all())

    def flush(self) -> None:
        """Flush pending changes so they become visible to queries."""
        self._db.flush()

    def commit(self) -> None:
        """Commit the current transaction."""
        self._db.commit()
