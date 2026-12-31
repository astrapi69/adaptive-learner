"""Due-review log + review-run time (#4255, stage 2).

The retention metric counts, of the answers given while an element was
due, those answered correctly without a hint, per learning minute (lesson
time plus review time). These tests drive the real routes with a pinned
clock: an answer given once the element's interval had passed lands in
``due_reviews`` with the schedule state it was judged against; an early
answer or a first sighting does not. Review time grows per run.
"""

from __future__ import annotations

from collections.abc import Iterator
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app import __version__
from app.database import SessionLocal
from app.main import app
from app.models import User
from app.services import element_errors as element_errors_service
from app.services.srs_schedule import SRS_SCHEDULE

T0 = datetime(2026, 3, 1, 8, 0, tzinfo=UTC)


@pytest.fixture()
def client() -> Iterator[TestClient]:
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def user_id(client: TestClient) -> str:
    r = client.post("/api/users", json={"name": "Retention", "language": "en"})
    assert r.status_code in (200, 201), r.text
    return r.json()["id"]


@pytest.fixture()
def clock(monkeypatch: pytest.MonkeyPatch) -> list[datetime]:
    """A settable 'now' for the attempt recorder."""
    now = [T0]
    monkeypatch.setattr(element_errors_service, "_utcnow", lambda: now[0])
    return now


def _attempt(*, correct: bool, hint: bool = False, exam: bool = False, **extra: object) -> dict:
    return {
        "set_id": "language-fr-a1",
        "lesson_id": "01-greetings.json",
        "exercise_id": "ex-thanks",
        "element_key": "merci",
        "element_type": "vocabulary",
        "correct": correct,
        "hint_used": hint,
        "exam": exam,
        **extra,
    }


def _record(client: TestClient, user_id: str, **attempt: object) -> None:
    r = client.post(
        f"/api/users/{user_id}/element-errors",
        json={"attempts": [_attempt(**attempt)]},  # type: ignore[arg-type]
    )
    assert r.status_code == 200, r.text


def _due_reviews(client: TestClient, user_id: str) -> list[dict]:
    r = client.get(f"/api/users/{user_id}/due-reviews")
    assert r.status_code == 200, r.text
    return r.json()


def test_first_sighting_is_not_a_due_review(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    _record(client, user_id, correct=True)
    assert _due_reviews(client, user_id) == []


def test_an_answer_before_the_interval_passed_is_not_logged(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    _record(client, user_id, correct=True)
    clock[0] = T0 + timedelta(days=SRS_SCHEDULE.interval_days(1)) - timedelta(minutes=1)
    _record(client, user_id, correct=True)
    assert _due_reviews(client, user_id) == []


def test_a_due_answer_is_logged_with_the_state_it_was_judged_against(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    _record(client, user_id, correct=False)
    _record(client, user_id, correct=True)
    interval = SRS_SCHEDULE.interval_days(1)
    clock[0] = T0 + timedelta(days=interval + 2)
    _record(
        client,
        user_id,
        correct=True,
        exercise_type="matching",
        context="review",
        review_run_id="run-1",
    )

    (row,) = _due_reviews(client, user_id)
    assert row["correct"] is True
    assert row["hint_used"] is False
    assert row["interval_days"] == pytest.approx(interval)
    assert datetime.fromisoformat(row["due_at"]).replace(tzinfo=UTC) == T0 + timedelta(
        days=interval
    )
    assert row["overdue_days"] == pytest.approx(2)
    assert row["streak_before"] == 1
    assert row["error_count_before"] == 1
    assert row["attempt_count_before"] == 2
    assert row["prev_hint_used"] is False
    assert row["prev_exam"] is False
    assert row["exercise_type"] == "matching"
    assert row["context"] == "review"
    assert row["review_run_id"] == "run-1"
    assert row["set_id"] == "language-fr-a1"
    assert row["run_id"] == 1
    assert row["direction"] == "target_to_source"
    assert row["app_version"] == __version__


@pytest.mark.parametrize(
    ("label", "hint", "exam", "factor"),
    [
        ("hint shortens", True, False, SRS_SCHEDULE.hint_interval_factor),
        ("correct exam lengthens", False, True, SRS_SCHEDULE.exam_interval_factor),
    ],
    ids=["hint-factor", "exam-factor"],
)
def test_the_previous_answer_sets_the_interval_factor(
    client: TestClient,
    user_id: str,
    clock: list[datetime],
    label: str,
    hint: bool,
    exam: bool,
    factor: float,
) -> None:
    _record(client, user_id, correct=True, hint=hint, exam=exam)
    interval = SRS_SCHEDULE.interval_days(1) * factor
    clock[0] = T0 + timedelta(days=interval)
    _record(client, user_id, correct=False)

    (row,) = _due_reviews(client, user_id)
    assert row["interval_days"] == pytest.approx(interval), label
    assert row["prev_hint_used"] is hint
    assert row["prev_exam"] is exam
    assert row["overdue_days"] == pytest.approx(0)
    assert row["correct"] is False


def test_the_log_survives_deleting_the_element_rows(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    _record(client, user_id, correct=True)
    clock[0] = T0 + timedelta(days=SRS_SCHEDULE.interval_days(1))
    _record(client, user_id, correct=True)
    r = client.post(
        f"/api/users/{user_id}/learning-data/delete",
        json={"set_ids": ["language-fr-a1"]},
    )
    assert r.status_code == 200, r.text
    assert r.json()["cards_deleted"] == 1
    # Owner decision (#4255): the retention history outlives the element
    # rows; deleting a set's learning data keeps its due reviews.
    assert len(_due_reviews(client, user_id)) == 1


def test_review_time_grows_per_run(client: TestClient, user_id: str) -> None:
    for seconds in (12, 30):
        r = client.post(
            f"/api/users/{user_id}/review-runs/run-1/time",
            json={"set_id": "language-fr-a1", "seconds": seconds},
        )
        assert r.status_code == 200, r.text
    r = client.post(
        f"/api/users/{user_id}/review-runs/run-2/time",
        json={"set_id": "language-fr-a1", "seconds": 5},
    )
    assert r.status_code == 200, r.text

    r = client.get(f"/api/users/{user_id}/review-runs")
    assert r.status_code == 200, r.text
    assert sorted((row["id"], row["seconds"]) for row in r.json()) == [
        ("run-1", 42),
        ("run-2", 5),
    ]


def test_log_and_review_time_survive_a_backup_into_a_fresh_install(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    """Test plan case TC-1061 in server mode: after export, wipe and import
    under a new identity the statistics page reads the same log and time."""
    _record(client, user_id, correct=True)
    clock[0] = T0 + timedelta(days=SRS_SCHEDULE.interval_days(1))
    _record(client, user_id, correct=True, context="review", review_run_id="run-1")
    r = client.post(
        f"/api/users/{user_id}/review-runs/run-1/time",
        json={"set_id": "language-fr-a1", "seconds": 42},
    )
    assert r.status_code == 200, r.text
    (logged,) = _due_reviews(client, user_id)

    backup = client.get("/api/backup/export", params={"user_id": user_id})
    assert backup.status_code == 200, backup.text
    with SessionLocal() as db:
        db.delete(db.get(User, user_id))
        db.commit()
    fresh = client.post("/api/users", json={"name": "Fresh", "language": "en"}).json()["id"]
    r = client.post("/api/backup/import", params={"user_id": fresh}, json=backup.json())
    assert r.status_code == 200, r.text
    assert r.json()["errors"] == []

    (restored,) = _due_reviews(client, fresh)
    assert restored == {**logged, "user_id": fresh}
    (run,) = client.get(f"/api/users/{fresh}/review-runs").json()
    assert (run["id"], run["seconds"]) == ("run-1", 42)


@pytest.mark.parametrize("seconds", [-1, 86_401], ids=["negative", "over-a-day"])
def test_review_time_rejects_out_of_range_seconds(
    client: TestClient, user_id: str, seconds: int
) -> None:
    r = client.post(
        f"/api/users/{user_id}/review-runs/run-1/time",
        json={"set_id": "language-fr-a1", "seconds": seconds},
    )
    assert r.status_code == 422


def test_review_run_of_another_user_is_not_taken_over(client: TestClient, user_id: str) -> None:
    r = client.post("/api/users", json={"name": "Other", "language": "en"})
    other = r.json()["id"]
    client.post(
        f"/api/users/{other}/review-runs/run-x/time",
        json={"set_id": "s", "seconds": 10},
    )
    r = client.post(
        f"/api/users/{user_id}/review-runs/run-x/time",
        json={"set_id": "s", "seconds": 10},
    )
    assert r.status_code == 409


def test_unknown_user_returns_404(client: TestClient) -> None:
    assert client.get("/api/users/nobody/due-reviews").status_code == 404
    assert client.get("/api/users/nobody/review-runs").status_code == 404


def _add_lesson_time(client: TestClient, user_id: str, seconds: int, lesson: str) -> None:
    r = client.post(
        f"/api/users/{user_id}/lesson-progress",
        json={
            "source": "astrapi69/content",
            "set_id": "language-fr-a1",
            "lesson_filename": lesson,
            "time_spent_seconds_delta": seconds,
        },
    )
    assert r.status_code in (200, 201), r.text


def test_a_due_answer_records_the_lesson_time_before_it(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    """The first row's lesson time is where the measured learning time starts."""
    _add_lesson_time(client, user_id, 600, "01-greetings.json")
    _add_lesson_time(client, user_id, 300, "02-numbers.json")
    _record(client, user_id, correct=True)
    clock[0] = T0 + timedelta(days=SRS_SCHEDULE.interval_days(1) + 1)
    _record(client, user_id, correct=True)

    (row,) = _due_reviews(client, user_id)
    assert row["lesson_seconds_before"] == 900


def test_without_lesson_time_the_log_records_zero(
    client: TestClient, user_id: str, clock: list[datetime]
) -> None:
    _record(client, user_id, correct=True)
    clock[0] = T0 + timedelta(days=SRS_SCHEDULE.interval_days(1) + 1)
    _record(client, user_id, correct=True)

    (row,) = _due_reviews(client, user_id)
    assert row["lesson_seconds_before"] == 0
