"""The XP of mistakes fixed after a lesson (#4485).

A lesson's XP are credited when it is completed, before the correction
round. The summary showed the XP of the corrected result, the account kept
those of the first pass.
"""

from __future__ import annotations

from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app

LESSON = {"source": "owner/repo", "set_id": "fr-a1", "lesson_filename": "01.json"}


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def _post(client: TestClient, path: str, body: Any) -> Any:
    response = client.post(path, json=body)
    assert response.status_code in (200, 201), response.text
    return response.json()


def _user(client: TestClient) -> str:
    return _post(client, "/api/users", {"name": "Tester", "language": "en"})["id"]


def _xp(client: TestClient, user_id: str) -> int:
    return client.get(f"/api/plugins/gamification/xp/{user_id}").json()["total_xp"]


def _answer(client: TestClient, user_id: str, word: str, correct: bool) -> None:
    _post(
        client,
        f"/api/users/{user_id}/element-errors",
        {
            "attempts": [
                {
                    "set_id": LESSON["set_id"],
                    "lesson_id": LESSON["lesson_filename"],
                    "exercise_id": f"ex-{word}",
                    "element_key": word,
                    "element_type": "vocabulary",
                    "user_answer": word if correct else "x",
                    "correct_answer": word,
                    "correct": correct,
                }
            ]
        },
    )


def _play(client: TestClient, user_id: str, answers: dict[str, bool], mode: str) -> None:
    path = f"/api/users/{user_id}/lesson-progress"
    _post(client, path, {**LESSON, "lesson_mode": mode, "mark_restarted": True})
    for word, correct in answers.items():
        step = {"step_id": word, "correct": int(correct), "total": 1}
        _post(client, path, {**LESSON, "lesson_mode": mode, "step_result": step})
        _answer(client, user_id, word, correct)
    _post(client, path, {**LESSON, "lesson_mode": mode, "mark_completed": True})


def _credit(client: TestClient, user_id: str) -> int:
    path = f"/api/plugins/gamification/xp/{user_id}/lesson-corrections"
    return _post(client, path, LESSON)["total_xp"]


def test_fixed_mistakes_are_credited_once(client: TestClient) -> None:
    user_id = _user(client)
    _play(client, user_id, {"a": True, "b": False, "c": False}, "practice")
    first_pass = _xp(client, user_id)
    assert _credit(client, user_id) == first_pass, "nothing is fixed yet"

    _answer(client, user_id, "b", True)
    _answer(client, user_id, "c", True)
    corrected = _credit(client, user_id)
    # Three stars instead of none, with the 1.25 of the first learning day;
    # 38 + 37 is the 75 a corrected run is worth.
    assert (first_pass, corrected) == (38, 75)
    assert _credit(client, user_id) == corrected
    assert _xp(client, user_id) == corrected


def test_an_exam_keeps_its_first_pass(client: TestClient) -> None:
    user_id = _user(client)
    _play(client, user_id, {"a": True, "b": False}, "exam")
    first_pass = _xp(client, user_id)
    _answer(client, user_id, "b", True)
    assert _credit(client, user_id) == first_pass


def test_a_word_fixed_in_an_earlier_run_excuses_no_new_mistake(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from adaptive_learner_gamification import xp_service

    monkeypatch.setattr(xp_service, "_RUN_START_TOLERANCE", xp_service.timedelta(0))
    user_id = _user(client)
    _play(client, user_id, {"a": False, "b": True}, "practice")
    _answer(client, user_id, "a", True)
    before = _credit(client, user_id)
    _play(client, user_id, {"a": True, "b": False}, "practice")
    # One of two right is one star: (30 + 10) * 1.25, not the three of a
    # corrected run.
    assert _credit(client, user_id) - before == 50


def test_a_row_without_credited_stars_is_left_alone(client: TestClient) -> None:
    from app.database import SessionLocal
    from app.models import LessonProgress

    user_id = _user(client)
    _play(client, user_id, {"a": False}, "practice")
    with SessionLocal() as db:
        db.query(LessonProgress).filter_by(user_id=user_id).update({"xp_stars": None})
        db.commit()
    before = _xp(client, user_id)
    _answer(client, user_id, "a", True)
    assert _credit(client, user_id) == before


def test_an_unknown_lesson_credits_nothing(client: TestClient) -> None:
    user_id = _user(client)
    assert _credit(client, user_id) == 0
