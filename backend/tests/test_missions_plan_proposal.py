"""The daily plan hands the day's missions to the missions plugin (#3852).

``POST /api/plugins/missions/today/{user_id}`` is a get-or-create: with the
plan on, the client sends its proposal (template ids only) in place of the
``GET /today`` that would otherwise draw. The contract, decided on
2026-12-15 in #3852:

1. The first write per user and day wins; a second call returns what is
   stored (200) and changes nothing. The day is the learner's, the one the
   dashboard names for ``GET /today`` too, and the server refuses any day
   more than one day from its own UTC day.
2. The server checks what it is handed: catalog ids, a supported
   ``check_function``, no repeats, 1 to 3 ids, ``weekend-learner`` only on a
   weekend. Anything else is a 400 and nothing is stored.
3. Without the call the draw applies (``GET /today`` stays as it is).

The concurrent first call is pinned in ``test_missions_day_guard.py``.
"""

from __future__ import annotations

from datetime import date

import pytest
from adaptive_learner_missions import service
from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.main import app
from app.models import UserMission

WEDNESDAY = "2026-12-16"
SATURDAY = "2026-12-19"
PROPOSAL = ["complete-1-lesson", "learn-15-minutes", "try-new-set"]
OTHER = ["score-2-stars", "learn-30-minutes", "complete-3-lessons"]


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def server_day(monkeypatch: pytest.MonkeyPatch):
    """Pin the server's UTC day, the anchor a learner's day may differ from by one."""

    def pin(iso: str) -> None:
        monkeypatch.setattr(service, "_utc_today", lambda: iso)

    pin(WEDNESDAY)
    return pin


def _make_user(client: TestClient) -> str:
    resp = client.post("/api/users", json={"name": "PlanTester"})
    assert resp.status_code in (200, 201)
    return resp.json()["id"]


def _propose(client: TestClient, user_id: str, template_ids: list[str], **params: str):
    return client.post(
        f"/api/plugins/missions/today/{user_id}",
        json={"template_ids": template_ids},
        params=params,
    )


def _stored(user_id: str) -> list[UserMission]:
    db = SessionLocal()
    try:
        return list(db.query(UserMission).filter(UserMission.user_id == user_id))
    finally:
        db.close()


def _ids(body: dict) -> list[str]:
    return sorted(m["template_id"] for m in body["missions"])


def test_proposal_creates_the_day(client: TestClient, server_day) -> None:
    user_id = _make_user(client)

    resp = _propose(client, user_id, PROPOSAL)

    assert resp.status_code == 200
    assert _ids(resp.json()) == sorted(PROPOSAL)
    for mission in resp.json()["missions"]:
        assert mission["assigned_date"] == WEDNESDAY
        assert mission["progress"] == 0
        assert mission["completed"] is False
    assert sorted(r.template_id for r in _stored(user_id)) == sorted(PROPOSAL)


def test_the_draw_reads_the_proposed_day(client: TestClient, server_day) -> None:
    user_id = _make_user(client)
    _propose(client, user_id, PROPOSAL)

    drawn = client.get(f"/api/plugins/missions/today/{user_id}", params={"today": WEDNESDAY})

    assert _ids(drawn.json()) == sorted(PROPOSAL)


def test_a_second_proposal_returns_the_stored_day(client: TestClient, server_day) -> None:
    user_id = _make_user(client)
    first = _propose(client, user_id, PROPOSAL).json()

    second = _propose(client, user_id, OTHER)

    assert second.status_code == 200
    assert [m["id"] for m in second.json()["missions"]] == [m["id"] for m in first["missions"]]
    assert len(_stored(user_id)) == 3


def test_a_proposal_after_the_draw_returns_the_drawn_day(client: TestClient, server_day) -> None:
    user_id = _make_user(client)
    drawn = client.get(f"/api/plugins/missions/today/{user_id}", params={"today": WEDNESDAY})

    resp = _propose(client, user_id, PROPOSAL)

    assert resp.status_code == 200
    assert _ids(resp.json()) == _ids(drawn.json())


@pytest.mark.parametrize(
    "today",
    [
        pytest.param("2026-12-15", id="one-day-behind"),
        pytest.param(WEDNESDAY, id="the-server-day"),
        pytest.param("2026-12-17", id="one-day-ahead"),
    ],
)
def test_the_proposal_lands_on_the_learners_day(client: TestClient, server_day, today: str) -> None:
    """The dashboard names the learner's local day for the draw too.

    ``localTodayIso`` runs up to one day ahead of or behind the server's UTC
    day (time zones span UTC-12 to UTC+14); the proposal must land on the day
    the draw then reads, or the plan's missions never show.
    """
    user_id = _make_user(client)

    _propose(client, user_id, PROPOSAL, today=today)
    drawn = client.get(f"/api/plugins/missions/today/{user_id}", params={"today": today})

    assert _ids(drawn.json()) == sorted(PROPOSAL)
    assert {r.assigned_date for r in _stored(user_id)} == {date.fromisoformat(today)}


@pytest.mark.parametrize(
    "today",
    [
        pytest.param("2026-12-14", id="two-days-behind"),
        pytest.param("2026-12-18", id="two-days-ahead"),
        pytest.param("2020-01-01", id="years-off"),
        pytest.param("16.12.2026", id="not-an-iso-date"),
    ],
)
def test_a_day_no_learner_can_be_on_is_rejected(client: TestClient, server_day, today: str) -> None:
    user_id = _make_user(client)

    resp = _propose(client, user_id, PROPOSAL, today=today)

    assert resp.status_code == 400
    assert resp.json()["detail"]
    assert _stored(user_id) == []


@pytest.mark.parametrize(
    "template_ids",
    [
        pytest.param([], id="no-ids"),
        pytest.param(PROPOSAL + ["keep-streak"], id="four-ids"),
        pytest.param(["complete-1-lesson", "complete-1-lesson"], id="repeated-id"),
        pytest.param(["complete-1-lesson", "no-such-template"], id="unknown-id"),
        pytest.param(["complete-1-lesson", "use-cloze"], id="unsupported-check-function"),
        pytest.param(["complete-1-lesson", "weekend-learner"], id="weekend-mission-on-a-weekday"),
    ],
)
def test_a_proposal_the_catalog_does_not_allow_is_rejected_whole(
    client: TestClient, server_day, template_ids: list[str]
) -> None:
    user_id = _make_user(client)

    resp = _propose(client, user_id, template_ids)

    assert resp.status_code == 400
    assert resp.json()["detail"]
    assert _stored(user_id) == []


def test_the_weekend_mission_is_allowed_on_a_weekend(client: TestClient, server_day) -> None:
    server_day(SATURDAY)
    user_id = _make_user(client)

    resp = _propose(client, user_id, ["complete-1-lesson", "weekend-learner"])

    assert resp.status_code == 200
    assert _ids(resp.json()) == ["complete-1-lesson", "weekend-learner"]


def test_the_weekend_rule_follows_the_learners_day(client: TestClient, server_day) -> None:
    """Friday on the server, already Saturday where the learner is."""
    server_day("2026-12-18")
    user_id = _make_user(client)

    resp = _propose(client, user_id, ["complete-1-lesson", "weekend-learner"], today=SATURDAY)

    assert resp.status_code == 200
    assert _ids(resp.json()) == ["complete-1-lesson", "weekend-learner"]


def test_the_client_sends_template_ids_only(client: TestClient, server_day) -> None:
    user_id = _make_user(client)

    resp = client.post(
        f"/api/plugins/missions/today/{user_id}",
        json={"template_ids": PROPOSAL, "progress": 5},
    )

    assert resp.status_code == 422
    assert _stored(user_id) == []
