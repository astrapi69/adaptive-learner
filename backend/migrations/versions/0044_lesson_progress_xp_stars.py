"""Add xp_stars to lesson_progress (#4485).

The stars the XP of the current run are credited for. Mistakes fixed after
the lesson raise the stars, and the difference is credited once. Null on
rows from before this column and until a run is completed: nothing is known
about their credit, so nothing is added later.

Revision ID: 0044_lesson_progress_xp_stars
Revises: 0043_due_reviews_review_runs
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0044_lesson_progress_xp_stars"
down_revision: Union[str, Sequence[str], None] = "0043_due_reviews_review_runs"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add the nullable xp_stars column."""
    with op.batch_alter_table("lesson_progress") as batch:
        batch.add_column(sa.Column("xp_stars", sa.Integer(), nullable=True))


def downgrade() -> None:
    """Drop the xp_stars column."""
    with op.batch_alter_table("lesson_progress") as batch:
        batch.drop_column("xp_stars")
