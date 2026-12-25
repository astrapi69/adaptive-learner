"""Add the due_reviews log and the review_runs time table (#4255, stage 2).

The retention metric (retained knowledge per learning minute) needs two
things the database did not hold: every answer given while its element was
due, with the schedule state it was judged against, and the time spent in
review sessions. ``element_errors`` keeps only the latest state and the last
ten attempts, and review sessions write no ``lesson_progress`` row.

``due_reviews`` is append-only; ``review_runs`` holds one row per review run
whose seconds grow with each answer. Both are new tables, so existing rows
need no backfill: the log starts empty and the statistics page keeps its
stage-1 approximation until it has entries.

Revision ID: 0043_due_reviews_review_runs
Revises: 0042_element_errors_retired_reason
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0043_due_reviews_review_runs"
down_revision: Union[str, Sequence[str], None] = "0042_element_errors_retired_reason"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _user_fk() -> sa.Column:
    return sa.Column(
        "user_id",
        sa.String(length=36),
        sa.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )


def upgrade() -> None:
    """Create the due_reviews and review_runs tables."""
    op.create_table(
        "due_reviews",
        sa.Column("id", sa.String(length=36), primary_key=True),
        _user_fk(),
        sa.Column("set_id", sa.String(length=120), nullable=False),
        sa.Column("set_version", sa.String(length=120), nullable=True),
        sa.Column("run_id", sa.Integer(), nullable=False),
        sa.Column("lesson_id", sa.String(length=200), nullable=False),
        sa.Column("exercise_id", sa.String(length=120), nullable=False),
        sa.Column("exercise_type", sa.String(length=64), nullable=True),
        sa.Column("element_key", sa.String(length=500), nullable=False),
        sa.Column("direction", sa.String(length=32), nullable=False),
        sa.Column("element_type", sa.String(length=32), nullable=False),
        sa.Column("context", sa.String(length=32), nullable=True),
        sa.Column("review_run_id", sa.String(length=36), nullable=True),
        sa.Column("answered_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("interval_days", sa.Float(), nullable=False),
        sa.Column("overdue_days", sa.Float(), nullable=False),
        sa.Column("correct", sa.Boolean(), nullable=False),
        sa.Column("hint_used", sa.Boolean(), nullable=False),
        sa.Column("exam", sa.Boolean(), nullable=False),
        sa.Column("prev_hint_used", sa.Boolean(), nullable=False),
        sa.Column("prev_exam", sa.Boolean(), nullable=False),
        sa.Column("streak_before", sa.Integer(), nullable=False),
        sa.Column("error_count_before", sa.Integer(), nullable=False),
        sa.Column("attempt_count_before", sa.Integer(), nullable=False),
        sa.Column("lesson_seconds_before", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("app_version", sa.String(length=32), nullable=False),
    )
    op.create_table(
        "review_runs",
        sa.Column("id", sa.String(length=36), primary_key=True),
        _user_fk(),
        sa.Column("set_id", sa.String(length=120), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("seconds", sa.Integer(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    """Drop the review_runs and due_reviews tables."""
    op.drop_table("review_runs")
    op.drop_table("due_reviews")
