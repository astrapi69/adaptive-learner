"""Two first calls on the same day store one set of missions (#3852).

``uq_user_missions_user_template_date`` (user, template, day) does not stop
two DIFFERENT proposals for the same day from both landing, and the sqlite3
driver's legacy transaction mode reads without a transaction, so "no
missions yet, insert mine" races between two requests: two tabs, or the two
workers of the production image. Two draws race too; they carry the same
templates, so the loser used to fail on the unique constraint.

These tests run two sessions on their own connections against a file
database in WAL mode, as the app does. A barrier holds each caller between
its read and its insert, so without a guard both read "nothing stored" and
both insert. With the guard the first holds the write lock, the barrier
times out, and the second reads what the first stored.
"""

from __future__ import annotations

import threading
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Any

import pytest
from adaptive_learner_missions import service
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.database import Base
from app.models import User, UserMission

DAY = "2026-12-16"
PROPOSAL_A = ["complete-1-lesson", "learn-15-minutes", "try-new-set"]
PROPOSAL_B = ["score-2-stars", "learn-30-minutes", "complete-3-lessons"]
BARRIER_TIMEOUT_S = 2.0


@pytest.fixture(autouse=True)
def server_day_is_day(monkeypatch: pytest.MonkeyPatch) -> None:
    """Pin the server's UTC day to ``DAY``.

    ``get_or_create_daily`` refuses a day more than one day from the
    server's, so without the pin these tests passed only until the wall
    clock left ``DAY`` behind (red from 2026-12-18 on). The sibling
    ``test_missions_plan_proposal.py`` pins the same way.
    """
    monkeypatch.setattr(service, "_utc_today", lambda: DAY)


@pytest.fixture()
def file_engine(tmp_path: Path) -> Iterator[Engine]:
    engine = create_engine(
        f"sqlite:///{tmp_path / 'missions.db'}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine, "connect")
    def _wal(dbapi_connection: Any, _record: Any) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.close()

    Base.metadata.create_all(engine)
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture()
def user_id(file_engine: Engine) -> str:
    with Session(file_engine) as db:
        user = User(name="GuardTester")
        db.add(user)
        db.commit()
        return user.id


@pytest.fixture()
def held_between_read_and_insert(monkeypatch: pytest.MonkeyPatch) -> None:
    """Make both callers meet after their read, before their insert."""
    barrier = threading.Barrier(2)
    insert = service._insert_day_rows

    def meet_then_insert(*args: Any, **kwargs: Any) -> list[UserMission]:
        try:
            barrier.wait(timeout=BARRIER_TIMEOUT_S)
        except threading.BrokenBarrierError:
            pass
        return insert(*args, **kwargs)

    monkeypatch.setattr(service, "_insert_day_rows", meet_then_insert)


def _run_both(
    file_engine: Engine, calls: list[Callable[[Session], dict[str, Any]]]
) -> list[dict[str, Any]]:
    make_session = sessionmaker(bind=file_engine)
    results: list[dict[str, Any] | BaseException] = [RuntimeError("not run")] * len(calls)

    def run(index: int) -> None:
        db = make_session()
        try:
            results[index] = calls[index](db)
        except BaseException as err:  # noqa: BLE001 - re-raised by the test below
            results[index] = err
        finally:
            db.close()

    threads = [threading.Thread(target=run, args=(i,)) for i in range(len(calls))]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(timeout=30)
    for outcome in results:
        if isinstance(outcome, BaseException):
            raise outcome
    return results  # type: ignore[return-value]


def _stored_ids(file_engine: Engine, user_id: str) -> list[str]:
    with Session(file_engine) as db:
        rows = db.query(UserMission).filter(UserMission.user_id == user_id)
        return sorted(r.template_id for r in rows)


def _ids(body: dict[str, Any]) -> list[str]:
    return sorted(m["template_id"] for m in body["missions"])


def test_two_first_proposals_store_one_day(
    file_engine: Engine, user_id: str, held_between_read_and_insert: None
) -> None:
    first, second = _run_both(
        file_engine,
        [
            lambda db: service.get_or_create_daily(db, user_id, PROPOSAL_A, today_iso=DAY),
            lambda db: service.get_or_create_daily(db, user_id, PROPOSAL_B, today_iso=DAY),
        ],
    )

    stored = _stored_ids(file_engine, user_id)
    assert stored in (sorted(PROPOSAL_A), sorted(PROPOSAL_B))
    assert _ids(first) == stored
    assert _ids(second) == stored


def test_two_first_draws_store_one_day(
    file_engine: Engine, user_id: str, held_between_read_and_insert: None
) -> None:
    first, second = _run_both(
        file_engine,
        [
            lambda db: service.get_daily(db, user_id, today_iso=DAY),
            lambda db: service.get_daily(db, user_id, today_iso=DAY),
        ],
    )

    stored = _stored_ids(file_engine, user_id)
    assert len(stored) == 3
    assert _ids(first) == stored
    assert _ids(second) == stored


def test_a_draw_and_a_proposal_store_one_day(
    file_engine: Engine, user_id: str, held_between_read_and_insert: None
) -> None:
    first, second = _run_both(
        file_engine,
        [
            lambda db: service.get_daily(db, user_id, today_iso=DAY),
            lambda db: service.get_or_create_daily(db, user_id, PROPOSAL_B, today_iso=DAY),
        ],
    )

    stored = _stored_ids(file_engine, user_id)
    assert len(stored) == 3
    assert _ids(first) == stored
    assert _ids(second) == stored
