"""Checks the daily plan's proposed missions against the catalog (#3852).

Kept apart from ``generator`` so the draw stays importable without the
backend: the plugin's own test run has no ``app`` package, and only the
service, which already depends on it, uses this module.
"""

from __future__ import annotations

from datetime import date

from app.exceptions import ValidationError

from .catalog import get_template
from .generator import MAX_MISSIONS_PER_DAY, SUPPORTED_CHECK_FUNCTIONS
from .schema import MissionTemplate

MAX_DAYS_FROM_SERVER_DAY = 1


def validate_proposal_day(today_iso: str | None, *, server_day: str) -> str:
    """Return the day a proposal is written to, or refuse it.

    The dashboard names the learner's local day for ``GET /today`` too
    (``localTodayIso``), so a proposal has to land on that day or the draw
    reads another one. Time zones run from UTC-12 to UTC+14, so a learner's
    day is never more than one day from the server's UTC day; a day further
    off comes from a wrong or stale client and is refused.

    Args:
        today_iso: The day the client names, or ``None`` for the server's day.
        server_day: The server's UTC day as an ISO date.

    Returns:
        The day as an ISO date (``YYYY-MM-DD``).

    Raises:
        ValidationError: The day is no ISO date or lies more than one day
            from the server's day; nothing may be stored.

    Example::

        validate_proposal_day("2026-12-17", server_day="2026-12-16")
    """
    anchor = date.fromisoformat(server_day)
    if today_iso is None:
        return anchor.isoformat()
    try:
        day = date.fromisoformat(today_iso)
    except ValueError as exc:
        raise ValidationError(f"Mission day is not an ISO date: {today_iso!r}") from exc
    if abs((day - anchor).days) > MAX_DAYS_FROM_SERVER_DAY:
        raise ValidationError(
            f"Mission day {day.isoformat()} lies more than {MAX_DAYS_FROM_SERVER_DAY} day "
            f"from the server's day {anchor.isoformat()}"
        )
    return day.isoformat()


def validate_proposal(template_ids: list[str], *, is_weekend: bool) -> list[MissionTemplate]:
    """Check the daily plan's proposed missions against the catalog.

    The same rules the draw follows: every id is a catalog entry whose
    ``check_function`` the progress evaluation supports, no id repeats, one
    to three ids, and ``weekend-learner`` only on a weekend. The whole
    proposal is refused on the first rule it breaks.

    Args:
        template_ids: The ids the client proposes for the day.
        is_weekend: Whether the proposal's day is a Saturday or a Sunday.

    Returns:
        The catalog templates, in the proposed order.

    Raises:
        ValidationError: The proposal breaks a rule; nothing may be stored.

    Example::

        validate_proposal(["complete-1-lesson"], is_weekend=False)
    """
    if not 1 <= len(template_ids) <= MAX_MISSIONS_PER_DAY:
        raise ValidationError(
            f"A daily mission proposal takes 1 to {MAX_MISSIONS_PER_DAY} "
            f"template ids, got {len(template_ids)}"
        )
    if len(set(template_ids)) != len(template_ids):
        raise ValidationError(f"A daily mission proposal repeats a template id: {template_ids}")
    return [_allowed_template(template_id, is_weekend=is_weekend) for template_id in template_ids]


def _allowed_template(template_id: str, *, is_weekend: bool) -> MissionTemplate:
    """Return the catalog template for one proposed id, or refuse it."""
    template = get_template(template_id)
    if template is None:
        raise ValidationError(f"Unknown mission template: {template_id}")
    if template.check_function not in SUPPORTED_CHECK_FUNCTIONS:
        raise ValidationError(
            f"Mission template {template_id} has no supported progress check "
            f"({template.check_function})"
        )
    if template.id == "weekend-learner" and not is_weekend:
        raise ValidationError("Mission template weekend-learner is only given on a weekend")
    return template
