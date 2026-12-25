"""Retention-log router (#4255, stage 2).

  GET   /api/users/{user_id}/due-reviews                 -> the due-review log
  GET   /api/users/{user_id}/review-runs                 -> review-run time
  POST  /api/users/{user_id}/review-runs/{run_id}/time   -> add seconds to a run

The log itself is written by the element-attempt endpoint, in the same
transaction as the attempt; these routes only read it and keep review time.
Thin per the architecture rule: delegate to ``app.services.retention``.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Path

from app.deps import get_retention_repo
from app.repositories.retention_repo import RetentionRepository
from app.schemas import DueReviewOut, ReviewRunOut, ReviewRunTimeIn
from app.services import retention as retention_service

router = APIRouter(prefix="/users", tags=["retention"])


@router.get("/{user_id}/due-reviews", response_model=list[DueReviewOut])
def list_due_reviews(
    user_id: str,
    repo: RetentionRepository = Depends(get_retention_repo),
) -> list[DueReviewOut]:
    """Return every answer the user gave while its element was due, oldest first."""
    rows = retention_service.list_due_reviews(repo, user_id)
    return [DueReviewOut.model_validate(row) for row in rows]


@router.get("/{user_id}/review-runs", response_model=list[ReviewRunOut])
def list_review_runs(
    user_id: str,
    repo: RetentionRepository = Depends(get_retention_repo),
) -> list[ReviewRunOut]:
    """Return the time of each review run of the user, oldest first."""
    rows = retention_service.list_review_runs(repo, user_id)
    return [ReviewRunOut.model_validate(row) for row in rows]


@router.post("/{user_id}/review-runs/{run_id}/time", response_model=ReviewRunOut)
def add_review_time(
    user_id: str,
    payload: ReviewRunTimeIn,
    run_id: str = Path(..., min_length=1, max_length=36),
    repo: RetentionRepository = Depends(get_retention_repo),
) -> ReviewRunOut:
    """Add seconds to a review run; the first call creates the run."""
    row = retention_service.add_review_time(repo, user_id, run_id, payload.set_id, payload.seconds)
    return ReviewRunOut.model_validate(row)
