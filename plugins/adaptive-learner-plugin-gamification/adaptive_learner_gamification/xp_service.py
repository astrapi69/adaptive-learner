"""XP calculation + persistence (Phase 29A + Phase 46E.1 / v1.31.0).

Pure-function calculator plus a SQLAlchemy-backed
``award_xp_for_session`` / ``award_xp_flat`` pair that the plugin
class invokes from its hook + earn-point endpoints.

XP curve and bonuses come from the Phase 29A spec:

- **Session base:** 50 XP per completed session.
- **Cycle bonus:** +10 XP per completed cycle.
- **Seven-step bonus:** +25 XP per cycle that reached step 7.
- **First-time method bonus:** +50 XP the first time the user
  finishes a session in a method they haven't used before.
- **Daily streak multiplier:** +25% per consecutive day of activity,
  capped at 7 days (max +175%, i.e. 2.75x).
- **Assessment completion:** 100 XP flat (no multiplier — assessment
  isn't a session).
- **Conversation import + analysis:** 75 XP flat.

Phase 46E.1 / v1.31.0 adds a parallel formula for content
lesson sessions (``method="content"``) per the user spec:

- **Lesson base:** 30 XP per completed lesson.
- **Per-star bonus:** +10 XP per star (0-3 stars → +0 to +30).
- **First-attempt 3-star bonus:** +20 XP when stars == 3 AND
  every step in the lesson was completed on the first attempt
  (no retries on any single step).
- **Daily streak multiplier:** same +25%/day capped at 7 days
  as the chat-session formula — engagement is engagement.

Dispatch happens in ``GamificationPlugin.on_session_complete``
based on ``session["method"]``: ``"content"`` routes to
``award_xp_for_lesson_session``; everything else to the
existing ``award_xp_for_session``.

The level curve is exponential: thresholds ``[0, 100, 300, 600,
1000, 1500, 2100, ...]`` (each gap grows by 100). The closed form
is ``threshold(level n) = 50 * n * (n - 1)`` (Gauss sum scaled by
100); ``compute_level`` walks it iteratively for clarity since the
caller never has more than ~50 levels to consider in practice.
"""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Iterable

    from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Level curve
# ---------------------------------------------------------------------------


def level_threshold(level: int) -> int:
    """Return the cumulative XP required to REACH the given level.

    Level 1 starts at 0 XP. Level 2 at 100. Level 3 at 300. Each
    gap grows by 100 (100, 200, 300, ...) — exponential in the
    "feels-faster-then-slower" sense the spec asks for.

    Closed form: ``threshold(n) = 50 * n * (n - 1)``. Hand-checked
    on level 1..5: 0, 100, 300, 600, 1000.
    """
    if level < 1:
        return 0
    return 50 * level * (level - 1)


def compute_level(total_xp: int) -> int:
    """Return the highest level the user has reached with this XP.

    Walks the threshold table from level 1 upwards until the next
    threshold exceeds ``total_xp``. Safe for any non-negative
    ``total_xp``; returns 1 for ``total_xp <= 0``.
    """
    if total_xp <= 0:
        return 1
    level = 1
    while level_threshold(level + 1) <= total_xp:
        level += 1
        if level > 1000:  # safety net — astronomically out of range
            break
    return level


# ---------------------------------------------------------------------------
# XP-award dataclass
# ---------------------------------------------------------------------------


@dataclass
class XPAward:
    """One XP-award event (ephemeral, not persisted).

    Returned by the calculator so the route layer can surface the
    breakdown to the frontend for the floating "+50 XP" animation.
    The persisted state is :class:`app.models.UserXP`.
    """

    xp_earned: int
    xp_total: int
    level: int
    level_up: bool = False
    multiplier: float = 1.0
    breakdown: dict[str, int] = field(default_factory=dict)
    reason: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "xp_earned": self.xp_earned,
            "xp_total": self.xp_total,
            "level": self.level,
            "level_up": self.level_up,
            "multiplier": self.multiplier,
            "breakdown": dict(self.breakdown),
            "reason": self.reason,
        }


# ---------------------------------------------------------------------------
# Streak helpers
# ---------------------------------------------------------------------------


def _activity_dates_for_user(db: Session, user_id: str) -> set[date]:
    """Return the calendar-date set of distinct activity days.

    Activity = a ``LearningSession.started_at`` whose project
    belongs to the user. We don't filter to completed sessions
    because the streak is about engagement, not completion (the
    XP bonus IS only earned on completion).
    """
    from app.models import LearningProject, LearningSession

    rows = (
        db.query(LearningSession.started_at)
        .join(LearningProject, LearningSession.project_id == LearningProject.id)
        .filter(LearningProject.user_id == user_id)
        .all()
    )
    return {row[0].date() for row in rows if row[0] is not None}


def current_streak_days(
    activity_dates: set[date],
    today: date | None = None,
) -> int:
    """Count consecutive calendar days ending today.

    Walks backwards from ``today`` while each day is in
    ``activity_dates``. Returns ``0`` if today has no activity.
    """
    today = today or datetime.now(UTC).date()
    if today not in activity_dates:
        return 0
    streak = 0
    cursor = today
    while cursor in activity_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


# ---------------------------------------------------------------------------
# Calculator (pure)
# ---------------------------------------------------------------------------


def calculate_session_xp(
    *,
    cycle_step: int,
    cycle_count: int,
    streak_days: int,
    is_first_method_session: bool,
) -> XPAward:
    """Compute the XP award for a completed session.

    All inputs are primitives so this function is trivially
    unit-testable without a DB. The persistence wrapper
    :func:`award_xp_for_session` resolves the DB-derived inputs
    (``streak_days``, ``is_first_method_session``) then calls this.
    """
    base = 50
    breakdown: dict[str, int] = {"base": base}

    # Per cycle bonus. ``cycle_count`` is at least 1 (the current
    # cycle) — but a 1-cycle session shouldn't reward as if the
    # user "completed N cycles". Reward the COMPLETED cycles only:
    # current cycle counts iff cycle_step reached 7.
    completed_cycles = max(0, cycle_count - 1)
    if cycle_step >= 7:
        completed_cycles += 1
    if completed_cycles > 0:
        cycle_bonus = 10 * completed_cycles
        breakdown["cycle_bonus"] = cycle_bonus

    # Seven-step bonus per completed cycle.
    if completed_cycles > 0:
        breakdown["seven_step_bonus"] = 25 * completed_cycles

    if is_first_method_session:
        breakdown["first_method_bonus"] = 50

    pre_multiplier = sum(breakdown.values())

    # Streak multiplier — +25% per day, capped at 7 days.
    capped_days = min(streak_days, 7)
    multiplier = 1.0 + 0.25 * capped_days
    xp_earned = int(round(pre_multiplier * multiplier))
    if streak_days > 0:
        breakdown["streak_multiplier_pct"] = int(round((multiplier - 1.0) * 100))

    return XPAward(
        xp_earned=xp_earned,
        xp_total=0,  # filled in by award_xp_for_session
        level=1,
        multiplier=multiplier,
        breakdown=breakdown,
        reason="session_complete",
    )


# ---------------------------------------------------------------------------
# Lesson-session XP (Phase 46E.1 / v1.31.0)
# ---------------------------------------------------------------------------


# Bands match the frontend's ``computeStars`` at
# ``frontend/src/lib/lesson-summary.ts``. Single source of truth
# at the SPEC level — both the frontend (for the summary screen)
# and the backend (for the XP bonus) project the same rating.
_STAR_BAND_3 = 0.9
_STAR_BAND_2 = 0.75
_STAR_BAND_1 = 0.5


def compute_stars(correct: int, total: int) -> int:
    """0-3 stars from a correct/total score.

    Bands: ``< 50%`` → 0 stars, ``< 75%`` → 1, ``< 90%`` → 2,
    ``>= 90%`` → 3. Zero-total guard returns 0 (consistent
    with the frontend behaviour on an unattempted lesson).
    """
    if total <= 0:
        return 0
    pct = correct / total
    if pct >= _STAR_BAND_3:
        return 3
    if pct >= _STAR_BAND_2:
        return 2
    if pct >= _STAR_BAND_1:
        return 1
    return 0


#: An answer and its step result are stored a moment apart.
_RUN_START_TOLERANCE = timedelta(seconds=5)


def _parse_time(value: Any) -> datetime | None:
    """A stored time as an aware datetime (a naive one is UTC), else None."""
    if isinstance(value, str):
        try:
            value = datetime.fromisoformat(value)
        except ValueError:
            return None
    if not isinstance(value, datetime):
        return None
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def run_errors_since(step_results: str | None) -> datetime | None:
    """The time from which an error belongs to the current run (#4485).

    That is the first graded step of the run. ``None`` when the row does not
    say. Twin of the frontend ``runErrorsSince``.
    """
    try:
        results = json.loads(step_results or "{}")
    except json.JSONDecodeError:
        return None
    if not isinstance(results, dict):
        return None
    times = [
        graded
        for value in results.values()
        if isinstance(value, dict)
        and (graded := _parse_time(value.get("completed_at"))) is not None
    ]
    return min(times) - _RUN_START_TOLERANCE if times else None


def count_corrected_elements(
    rows: Iterable[Any], wrong_in_run: int, since: datetime | None = None
) -> int:
    """#2479 — previously-wrong elements now resolved, bounded by the run's
    wrong-element count.

    Twin of the frontend ``countCorrectedElements`` (``lib/lesson/
    correction-adjusted-score.ts``). A "corrected" element erred at least
    once (``error_count > 0``) and its latest state is resolved (``mastered``
    or ``correct_streak > 0``). A never-erred (first-try correct) element is
    excluded; a still-wrong element is excluded, and so is one whose last
    error is older than ``since``: it was fixed in an earlier run and says
    nothing about the mistakes of this one (#4485). The result never exceeds
    ``wrong_in_run`` so the final correct count can never pass the total.
    """
    cap = max(0, wrong_in_run)
    if cap == 0:
        return 0
    resolved = 0
    for row in rows:
        if (getattr(row, "error_count", 0) or 0) > 0 and (
            getattr(row, "mastered", False) or (getattr(row, "correct_streak", 0) or 0) > 0
        ):
            if since is not None:
                erred_at = _parse_time(getattr(row, "last_error_at", None))
                if erred_at is None or erred_at < since:
                    continue
            resolved += 1
    return min(resolved, cap)


def _corrected_adjusted_stars(
    db: Session,
    *,
    lesson_progress_id: str | None,
    score_correct: int,
    score_total: int,
    mode: str | None,
) -> int:
    """#2479 — the stars the lesson XP award scores on.

    For every non-exam mode this folds the correction round into the star
    count (elements fixed after the first pass count), so the credited XP
    matches the correction-adjusted stars + bar the summary shows. Exam mode
    is exempt — an exam result is first-pass by design — and so is a missing
    lesson-progress id. Mirrors the frontend ``deriveCorrectionAdjustedScore``
    against the same live ``ElementError`` rows. Conservative: any lookup miss
    falls back to the frozen first-pass stars.
    """
    immediate = compute_stars(score_correct, score_total)
    if mode == "exam" or not lesson_progress_id:
        return immediate
    from app.models import ElementError, LessonProgress

    row = db.get(LessonProgress, lesson_progress_id)
    if row is None:
        return immediate
    rows = (
        db.query(ElementError)
        .filter(
            ElementError.user_id == row.user_id,
            ElementError.set_id == row.set_id,
            ElementError.lesson_id == row.lesson_filename,
        )
        .all()
    )
    wrong_in_run = max(0, score_total - score_correct)
    corrected = count_corrected_elements(rows, wrong_in_run, run_errors_since(row.step_results))
    final_correct = min(score_total, score_correct + corrected)
    return compute_stars(final_correct, score_total)


# #2893 - hard ceiling for the game-mode combo bonus. The user-facing
# cap is configurable client-side (5-20); this is the defensive maximum
# both formula copies enforce so a stale or manipulated client cannot
# inflate the credit. Mirrors LESSON_COMBO_BONUS_HARD_CAP in the TS port.
LESSON_COMBO_BONUS_HARD_CAP = 20


def calculate_lesson_session_xp(
    *,
    stars: int,
    first_attempt: bool,
    streak_days: int,
    xp_multiplier: float = 1.0,
    combo_bonus: int = 0,
) -> XPAward:
    """Compute XP for a content-lesson completion (Phase 46E.1).

    Pure function; the DB-derived inputs are resolved by
    :func:`award_xp_for_lesson_session`. Mirrors the spec:

    - Base: 30 XP
    - Per-star bonus: 10 × clamp(stars, 0, 3)
    - First-attempt 3-star bonus: +20 XP (stars==3 AND
      first_attempt)
    - Streak multiplier: +25%/day capped at 7 days
    - Lesson-mode multiplier (#1007 Phase 2): the active lesson
      mode's reward weight (``exam`` = 1.5×, ``timed``/``reverse``
      = 1.25×, others 1.0×). Resolved from the persisted
      ``LessonProgress.lesson_mode`` by the caller — see
      :func:`lesson_xp_multiplier_for_mode`. Mirrors the
      ``xpMultiplier`` field of the frontend ``MODE_CONFIGS``
      (``frontend/src/lib/learning/lessonModeConfig.ts``).
    - Game-mode combo bonus (#2893): ``combo_bonus`` XP added
      AFTER the multiplier (so no streak/mode factor inflates
      it), clamped into [0, ``LESSON_COMBO_BONUS_HARD_CAP``].
      The client counts streak answers from streak 3 and applies
      the user-configured cap; this clamp is the defensive
      backstop.

    The streak and mode factors compose into one effective
    multiplier (``streak_multiplier * xp_multiplier``) applied to
    the pre-multiplier subtotal — the SAME expression, in the same
    order, as the TS port, so the float product (and the
    banker's-rounded result) stay byte-identical for the parity
    goldens.
    """
    base = 30
    breakdown: dict[str, int] = {"base": base}

    clamped_stars = max(0, min(3, stars))
    star_bonus = 10 * clamped_stars
    if star_bonus > 0:
        breakdown["star_bonus"] = star_bonus

    if clamped_stars == 3 and first_attempt:
        breakdown["first_attempt_3star_bonus"] = 20

    pre_multiplier = sum(breakdown.values())

    capped_days = min(streak_days, 7)
    streak_multiplier = 1.0 + 0.25 * capped_days
    effective_multiplier = streak_multiplier * xp_multiplier
    clamped_bonus = max(0, min(LESSON_COMBO_BONUS_HARD_CAP, int(combo_bonus)))
    xp_earned = int(round(pre_multiplier * effective_multiplier)) + clamped_bonus
    if clamped_bonus > 0:
        breakdown["combo_bonus"] = clamped_bonus
    if streak_days > 0:
        breakdown["streak_multiplier_pct"] = int(round((streak_multiplier - 1.0) * 100))
    if xp_multiplier != 1.0:
        breakdown["mode_multiplier_pct"] = int(round((xp_multiplier - 1.0) * 100))

    return XPAward(
        xp_earned=xp_earned,
        xp_total=0,  # filled in by award_xp_for_lesson_session
        level=1,
        multiplier=effective_multiplier,
        breakdown=breakdown,
        reason="lesson_complete",
    )


# Lesson-mode XP weights (#1007 Phase 2). Mirrors the ``xpMultiplier``
# field of each mode in the frontend single source of truth
# ``frontend/src/lib/learning/lessonModeConfig.ts`` (``MODE_CONFIGS``).
# Keep the two in sync; ``test_lesson_xp_multiplier_for_mode`` pins the
# exam value. Unknown / unset modes weigh 1.0 (practice).
_MODE_XP_MULTIPLIER: dict[str, float] = {
    "practice": 1.0,
    "exam": 1.5,
    "timed": 1.25,
    "error": 1.0,
    "reverse": 1.25,
    "shuffle": 1.0,
    "endless": 1.0,
}


def lesson_xp_multiplier_for_mode(mode: str | None) -> float:
    """Reward multiplier for a lesson mode (default 1.0)."""
    if not mode:
        return 1.0
    return _MODE_XP_MULTIPLIER.get(mode, 1.0)


# ---------------------------------------------------------------------------
# Persistence wrappers
# ---------------------------------------------------------------------------


def _get_or_create_user_xp(db: Session, user_id: str):
    """Singleton getter - creates a zero row on first call."""
    from app.models import UserXP

    row = db.query(UserXP).filter(UserXP.user_id == user_id).first()
    if row is None:
        row = UserXP(user_id=user_id, total_xp=0, level=1)
        db.add(row)
        db.flush()
    return row


def _resolve_user_id_from_session(db: Session, session: dict[str, Any]) -> str | None:
    """Walk LearningSession -> LearningProject -> user_id.

    Returns ``None`` if either FK doesn't resolve; the hook caller
    treats that as "skip the award" and logs.
    """
    from app.models import LearningProject

    project_id = session.get("project_id")
    if not project_id:
        return None
    proj = db.get(LearningProject, project_id)
    return proj.user_id if proj is not None else None


def _is_first_session_for_method(
    db: Session, user_id: str, method: str, current_session_id: str | None
) -> bool:
    """Has the user finished a session in this method before today's?

    We count "completed" sessions only — an open session doesn't
    consume the first-time bonus.
    """
    from app.models import LearningProject, LearningSession

    q = (
        db.query(LearningSession.id)
        .join(LearningProject, LearningSession.project_id == LearningProject.id)
        .filter(LearningProject.user_id == user_id)
        .filter(LearningSession.method == method)
        .filter(LearningSession.status == "completed")
    )
    if current_session_id:
        q = q.filter(LearningSession.id != current_session_id)
    return q.first() is None


def award_xp_for_session(
    db: Session,
    *,
    session: dict[str, Any],
    rating: dict[str, Any] | None = None,  # noqa: ARG001 — kept for hook parity
) -> XPAward | None:
    """Persist XP for a completed session and return the award.

    Returns ``None`` if the session payload is incomplete (e.g.
    missing project_id). Errors propagate; the hook caller wraps.
    """
    from app.models import UserXP  # noqa: F401 — imported for side-effects

    user_id = _resolve_user_id_from_session(db, session)
    if user_id is None:
        return None
    method = session.get("method")
    if not method:
        return None

    activity = _activity_dates_for_user(db, user_id)
    streak = current_streak_days(activity)
    first_time = _is_first_session_for_method(db, user_id, method, session.get("id"))

    award = calculate_session_xp(
        cycle_step=int(session.get("cycle_step", 1) or 1),
        cycle_count=int(session.get("cycle_count", 1) or 1),
        streak_days=streak,
        is_first_method_session=first_time,
    )

    row = _get_or_create_user_xp(db, user_id)
    previous_level = row.level
    row.total_xp = int(row.total_xp) + award.xp_earned
    row.level = compute_level(row.total_xp)
    db.commit()
    db.refresh(row)

    award.xp_total = row.total_xp
    award.level = row.level
    award.level_up = row.level > previous_level
    return award


def is_first_attempt_from_step_results(step_results: str | None) -> bool:
    """Pure helper: True iff a ``LessonProgress.step_results`` JSON blob
    records every step as ``attempts == 1`` (or omits ``attempts``,
    which defaults to 1).

    Extracted from :func:`_is_first_attempt` (Phase 50C / v1.33.0)
    so the JSON-parsing logic is testable cross-language without a
    DB. The TypeScript port at
    ``frontend/src/lib/gamification/first-attempt.ts`` mirrors this
    function exactly; both are pinned by the parity fixture at
    ``tests/fixtures/lesson-xp-parity/input.json``
    (``first_attempt_cases``).

    Conservative on missing / malformed data: returns ``False``
    when the input is empty/None, the JSON doesn't parse, or the
    top-level value isn't a non-empty dict — the +20 bonus is only
    awarded with positive evidence.
    """
    if not step_results:
        return False
    try:
        results = json.loads(step_results)
    except json.JSONDecodeError:
        return False
    if not isinstance(results, dict) or not results:
        return False
    for value in results.values():
        if not isinstance(value, dict):
            continue
        attempts = value.get("attempts", 1)
        # Reject explicit booleans even though ``bool`` is a subclass of
        # ``int`` in Python — a JSON ``true`` smuggled into an
        # ``attempts`` slot should be treated as missing, not as 1.
        if isinstance(attempts, bool):
            continue
        if isinstance(attempts, int) and attempts > 1:
            return False
    return True


def _is_first_attempt(db: Session, lesson_progress_id: str | None) -> bool:
    """True iff every step in this lesson row was completed on the first attempt.

    Reads ``LessonProgress.step_results`` (JSON-on-Text) via
    :func:`is_first_attempt_from_step_results`. Returns ``False`` on
    missing id or missing row; the pure helper handles the rest.
    """
    if not lesson_progress_id:
        return False
    from app.models import LessonProgress

    row = db.get(LessonProgress, lesson_progress_id)
    if row is None:
        return False
    return is_first_attempt_from_step_results(row.step_results)


def _lesson_mode_for_progress(db: Session, lesson_progress_id: str | None) -> str | None:
    """The persisted ``lesson_mode`` of a lesson-progress row (or None).

    Returns ``None`` on a missing id / row so the XP multiplier
    falls back to 1.0 (practice).
    """
    if not lesson_progress_id:
        return None
    from app.models import LessonProgress

    row = db.get(LessonProgress, lesson_progress_id)
    return row.lesson_mode if row is not None else None


def award_xp_for_lesson_session(
    db: Session,
    *,
    session: dict[str, Any],
) -> XPAward | None:
    """Persist XP for a completed content-lesson session.

    Sister to :func:`award_xp_for_session` but applies the
    lesson formula. Returns ``None`` if the session payload
    is incomplete (missing user resolution).

    The session dict is expected to carry the lesson-specific
    keys the unification helper writes (``lesson_progress_id``,
    ``score_correct``, ``score_total``) — see
    ``backend/app/services/lesson_session_unification.py``.
    Missing keys degrade gracefully: 0 score → 0 stars → base
    XP only; missing lesson_progress_id → first_attempt False
    (no bonus).
    """
    from app.models import UserXP  # noqa: F401 — imported for side-effects

    user_id = _resolve_user_id_from_session(db, session)
    if user_id is None:
        return None

    score_correct = int(session.get("score_correct", 0) or 0)
    score_total = int(session.get("score_total", 0) or 0)
    lesson_progress_id = session.get("lesson_progress_id")
    # The no-mistakes bonus is for the first pass, never for a corrected one.
    first_attempt = (
        _is_first_attempt(db, lesson_progress_id) and compute_stars(score_correct, score_total) == 3
    )

    activity = _activity_dates_for_user(db, user_id)
    streak = current_streak_days(activity)

    mode = _lesson_mode_for_progress(db, lesson_progress_id)
    # #2479 — score on the correction-adjusted stars so the credited XP
    # matches the summary's post-correction stars + bar.
    stars = _corrected_adjusted_stars(
        db,
        lesson_progress_id=lesson_progress_id,
        score_correct=score_correct,
        score_total=score_total,
        mode=mode,
    )
    combo_bonus = int(session.get("combo_bonus_xp") or 0)
    award = calculate_lesson_session_xp(
        stars=stars,
        first_attempt=first_attempt,
        streak_days=streak,
        xp_multiplier=lesson_xp_multiplier_for_mode(mode),
        combo_bonus=combo_bonus,
    )
    _remember_credited_stars(db, lesson_progress_id, stars)

    row = _get_or_create_user_xp(db, user_id)
    previous_level = row.level
    row.total_xp = int(row.total_xp) + award.xp_earned
    row.level = compute_level(row.total_xp)
    db.commit()
    db.refresh(row)

    award.xp_total = row.total_xp
    award.level = row.level
    award.level_up = row.level > previous_level
    return award


def _remember_credited_stars(db: Session, lesson_progress_id: str | None, stars: int) -> None:
    """Keep the stars this run's XP are credited for, for a later correction."""
    from app.models import LessonProgress

    row = db.get(LessonProgress, lesson_progress_id) if lesson_progress_id else None
    if row is not None:
        row.xp_stars = stars


def credit_lesson_corrections(
    db: Session, *, user_id: str, source: str, set_id: str, lesson_filename: str
) -> dict[str, Any]:
    """Credit the XP that mistakes fixed after a lesson are worth (#4485).

    The lesson's XP are credited when it is completed, before the correction
    round. Once corrections raise the stars, this adds the difference and
    keeps the new stars on the row, so a second call adds nothing. An exam
    keeps its first pass, and a row without credited stars is left alone.

    Returns:
        The XP state after the credit (see :func:`get_user_xp_state`).
    """
    from app.models import LessonProgress

    row = (
        db.query(LessonProgress)
        .filter_by(user_id=user_id, source=source, set_id=set_id, lesson_filename=lesson_filename)
        .first()
    )
    if row is None or row.status != "completed" or row.xp_stars is None:
        return get_user_xp_state(db, user_id)
    credited = row.xp_stars
    stars = _corrected_adjusted_stars(
        db,
        lesson_progress_id=row.id,
        score_correct=row.score_correct,
        score_total=row.score_total,
        mode=row.lesson_mode,
    )
    if stars <= credited:
        return get_user_xp_state(db, user_id)
    claimed = (
        db.query(LessonProgress)
        .filter(LessonProgress.id == row.id, LessonProgress.xp_stars == credited)
        .update({LessonProgress.xp_stars: stars}, synchronize_session=False)
    )
    if claimed:
        streak = current_streak_days(_activity_dates_for_user(db, user_id))
        before, after = (
            calculate_lesson_session_xp(
                stars=count,
                first_attempt=False,
                streak_days=streak,
                xp_multiplier=lesson_xp_multiplier_for_mode(row.lesson_mode),
            ).xp_earned
            for count in (credited, stars)
        )
        xp = _get_or_create_user_xp(db, user_id)
        xp.total_xp = int(xp.total_xp) + after - before
        xp.level = compute_level(xp.total_xp)
    db.commit()
    return get_user_xp_state(db, user_id)


def award_xp_flat(
    db: Session,
    *,
    user_id: str,
    amount: int,
    reason: str,
) -> XPAward:
    """Award a fixed XP amount (assessment, import). No multiplier.

    Pure flat awards exist outside the daily-streak frame: the
    spec only attaches the multiplier to session completion. Flat
    awards still count toward level progression.
    """
    row = _get_or_create_user_xp(db, user_id)
    previous_level = row.level
    row.total_xp = int(row.total_xp) + int(amount)
    row.level = compute_level(row.total_xp)
    db.commit()
    db.refresh(row)
    return XPAward(
        xp_earned=int(amount),
        xp_total=row.total_xp,
        level=row.level,
        level_up=row.level > previous_level,
        multiplier=1.0,
        breakdown={"flat": int(amount)},
        reason=reason,
    )


def spend_xp(
    db: Session,
    *,
    user_id: str,
    amount: int,
    reason: str,
) -> dict[str, Any]:
    """#594 Hint Economy - deduct XP for a spent hint.

    ``amount`` is a non-negative number of points to remove; the total is
    clamped at 0 so a learner can never go negative. Returns the new XP
    state (same shape as :func:`get_user_xp_state`).
    """
    spend = max(0, int(amount))
    if spend == 0:
        return get_user_xp_state(db, user_id)
    row = _get_or_create_user_xp(db, user_id)
    row.total_xp = max(0, int(row.total_xp) - spend)
    row.level = compute_level(row.total_xp)
    db.commit()
    return get_user_xp_state(db, user_id)


def get_user_xp_state(db: Session, user_id: str) -> dict[str, Any]:
    """Read-only state for the dashboard XP widget."""
    from app.models import UserXP

    row = db.query(UserXP).filter(UserXP.user_id == user_id).first()
    if row is None:
        return {
            "user_id": user_id,
            "total_xp": 0,
            "level": 1,
            "xp_into_level": 0,
            "xp_to_next_level": level_threshold(2),
            "next_level_threshold": level_threshold(2),
        }
    current_threshold = level_threshold(row.level)
    next_threshold = level_threshold(row.level + 1)
    return {
        "user_id": user_id,
        "total_xp": row.total_xp,
        "level": row.level,
        "xp_into_level": row.total_xp - current_threshold,
        "xp_to_next_level": max(0, next_threshold - row.total_xp),
        "next_level_threshold": next_threshold,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }
