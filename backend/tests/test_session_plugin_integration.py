"""Phase 3-C integration: session plugin under app.main.app.

Covers the 4-route lifecycle (start → message → rate → end), the
``create_session_prompt`` + ``recommend_method_switch`` hook
dispatch through the production PluginManager, and the
``on_session_complete`` fan-out the /end handler fires.
"""

from __future__ import annotations

import json
import socket
from unittest.mock import patch

import pluggy
import pytest
from fastapi.testclient import TestClient

from app.main import app, manager
from app.openapi_metadata import iter_api_routes

hookimpl = pluggy.HookimplMarker("adaptive_learner.plugins")

_LOOPBACK_HOSTS = frozenset({"localhost", "127.0.0.1", "::1"})


class _OutboundCallBlockedError(OSError):
    """Raised in place of a real DNS lookup or connect to a remote host."""


@pytest.fixture(autouse=True)
def _no_outbound_network(monkeypatch):
    """Fail any test in this module that reaches for a non-loopback host.

    DNS lookups and connects to remote hosts raise
    :class:`_OutboundCallBlockedError`. That exception alone is not
    enough: the step evaluator and the provider plugins deliberately
    swallow provider errors, so a blocked call would still leave the
    test green. Every attempt is therefore recorded and the test fails
    at teardown, naming the host it tried to reach (#3152).
    """
    attempts: list[str] = []
    real_getaddrinfo = socket.getaddrinfo
    real_connect = socket.socket.connect

    def _guarded_getaddrinfo(host, port, *args, **kwargs):
        host_name = host.decode() if isinstance(host, bytes) else host
        if host_name is not None and host_name not in _LOOPBACK_HOSTS:
            attempts.append(f"{host_name}:{port}")
            raise _OutboundCallBlockedError(f"outbound DNS lookup blocked: {host_name}:{port}")
        return real_getaddrinfo(host, port, *args, **kwargs)

    def _guarded_connect(sock, address):
        if isinstance(address, tuple) and address[0] not in _LOOPBACK_HOSTS:
            attempts.append(f"{address[0]}:{address[1]}")
            raise _OutboundCallBlockedError(f"outbound connect blocked: {address[0]}")
        return real_connect(sock, address)

    monkeypatch.setattr(socket, "getaddrinfo", _guarded_getaddrinfo)
    monkeypatch.setattr(socket.socket, "connect", _guarded_connect)
    yield
    if attempts:
        pytest.fail(
            "test made a real outbound network call to "
            f"{', '.join(sorted(set(attempts)))}; mock the provider call instead (#3152)",
            pytrace=False,
        )


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def _make_user_and_project(client: TestClient) -> tuple[str, str]:
    u = client.post("/api/users", json={"name": "Learner"})
    user_id = u.json()["id"]
    p = client.post(
        f"/api/users/{user_id}/projects",
        json={
            "topic": "Adaptive learning",
            "goal": "Find my method.",
            "timeframe": "4 weeks",
            "daily_minutes": 30,
        },
    )
    return user_id, p.json()["id"]


# --- Plugin wiring ---------------------------------------------------------


def test_plugin_is_active(client: TestClient):
    active = {p.name for p in manager.get_active_plugins()}
    assert "session" in active


def test_router_exposes_four_paths(client: TestClient):
    paths = {r.path for r in iter_api_routes(app)}
    assert "/api/plugins/session/start" in paths
    assert "/api/plugins/session/{session_id}/message" in paths
    assert "/api/plugins/session/{session_id}/rate" in paths
    assert "/api/plugins/session/{session_id}/end" in paths


# --- POST /start -----------------------------------------------------------


def test_start_creates_session_with_default_method(client: TestClient):
    _, project_id = _make_user_and_project(client)
    resp = client.post("/api/plugins/session/start", json={"project_id": project_id})
    assert resp.status_code == 201, resp.text
    body = resp.json()
    assert body["session"]["project_id"] == project_id
    assert body["session"]["status"] == "active"
    assert body["session"]["cycle_step"] == 1
    # No profile yet => fallback to deductive.
    assert body["session"]["method"] == "deductive"
    assert isinstance(body["system_prompt"], str)
    assert len(body["system_prompt"]) > 0


def test_start_uses_explicit_method_when_supplied(client: TestClient):
    _, project_id = _make_user_and_project(client)
    resp = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "method": "dialogic", "cycle_step": 3},
    )
    body = resp.json()
    assert body["session"]["method"] == "dialogic"
    assert body["session"]["cycle_step"] == 3


def test_start_uses_dominant_method_from_profile(client: TestClient):
    """When a LearningProfile exists, /start seeds the session with
    its dominant method (whatever that ends up being for this
    fixture) instead of the static "deductive" fallback."""
    _, project_id = _make_user_and_project(client)
    questions = client.get("/api/plugins/assessment/questions?lang=en").json()
    # Pick the first answer of each question — deterministic shape
    # the profile dominant method can be looked up against.
    answers = [{"question_id": q["id"], "answer_id": q["answers"][0]["id"]} for q in questions]
    profile = client.post(
        "/api/plugins/assessment/evaluate",
        json={"project_id": project_id, "answers": answers},
    ).json()
    expected_method = profile["dominant_method"]

    resp = client.post("/api/plugins/session/start", json={"project_id": project_id})
    # The session method matches whatever the profile said is dominant —
    # confirms the profile-driven path is firing (not the static
    # "deductive" fallback path).
    assert resp.json()["session"]["method"] == expected_method


def test_start_unknown_project_404(client: TestClient):
    resp = client.post("/api/plugins/session/start", json={"project_id": "no-such"})
    assert resp.status_code == 404


def test_start_rejects_invalid_cycle_step_422(client: TestClient):
    _, project_id = _make_user_and_project(client)
    resp = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "cycle_step": 99},
    )
    assert resp.status_code == 422


def test_start_includes_project_topic_in_prompt(client: TestClient):
    _, project_id = _make_user_and_project(client)
    resp = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "lang": "de"},
    )
    prompt = resp.json()["system_prompt"]
    assert "Adaptive learning" in prompt
    assert "Lernprojekt" in prompt  # German shell


# --- POST /{id}/message ---------------------------------------------------


def test_message_stores_user_message(client: TestClient):
    """v0.2.0: POST /message returns a composite with the saved
    user message + an optional assistant reply. With no API key
    configured in this test fixture, ``assistant_message`` is
    ``None`` and ``ai_error`` explains why."""
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "What's a class?"},
    )
    assert resp.status_code == 201, resp.text
    body = resp.json()
    assert body["user_message"]["session_id"] == sess_id
    assert body["user_message"]["role"] == "user"
    assert body["user_message"]["content"] == "What's a class?"
    # No API key in this fixture -> AI step is skipped; the user
    # message is still persisted.
    assert body["assistant_message"] is None
    assert isinstance(body["ai_error"], str)


def test_message_stores_assistant_message(client: TestClient):
    """role=assistant writes bypass the AI step (no recursion) and
    just persist the message; the composite still wraps it under
    ``user_message`` so the route's return contract stays stable.
    """
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "assistant", "content": "A class is..."},
    )
    body = resp.json()
    assert body["user_message"]["role"] == "assistant"
    assert body["user_message"]["content"] == "A class is..."
    assert body["assistant_message"] is None
    # role != user => no AI step, no ai_error either.
    assert body["ai_error"] is None


def test_message_rejects_unknown_session_404(client: TestClient):
    resp = client.post(
        "/api/plugins/session/no-such/message",
        json={"role": "user", "content": "x"},
    )
    assert resp.status_code == 404


def test_message_rejects_empty_content_422(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": ""},
    )
    assert resp.status_code == 422


def test_message_rejected_on_closed_session(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(f"/api/plugins/session/{sess_id}/end")
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "Late"},
    )
    assert resp.status_code == 400
    assert "completed" in resp.json()["detail"]


# --- POST /{id}/message/stream (v1.6.0 / Phase 19) -------------------------


def _parse_sse(raw: str) -> list[dict]:
    """Parse the SSE wire bytes into a list of ``{event, data}``
    dicts. Each frame is ``event: <name>\\ndata: <json>\\n\\n``.
    """
    events: list[dict] = []
    for frame in raw.strip().split("\n\n"):
        if not frame.strip():
            continue
        event_name = ""
        data_payload = ""
        for line in frame.splitlines():
            if line.startswith("event:"):
                event_name = line[len("event:") :].strip()
            elif line.startswith("data:"):
                data_payload = line[len("data:") :].strip()
        events.append({"event": event_name, "data": json.loads(data_payload)})
    return events


def test_stream_emits_setup_error_when_no_provider_configured(client: TestClient):
    """No active API key configured in this fixture. The setup
    chain bails before the AI dispatch and emits start + done
    with ai_error set, all inside the SSE wire (no HTTP 4xx)."""
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message/stream",
        json={"role": "user", "content": "Hi"},
    )
    assert resp.status_code == 200, resp.text
    assert resp.headers["content-type"].startswith("text/event-stream")
    events = _parse_sse(resp.text)
    assert [e["event"] for e in events] == ["start", "done"]
    assert events[0]["data"]["user_message"]["content"] == "Hi"
    # No API key -> ai_error explains why.
    done = events[1]["data"]
    assert done["assistant_message"] is None
    assert "API key" in done["ai_error"]


def test_stream_keeps_the_sent_turn_on_record_when_no_provider_answers(client: TestClient):
    """#3806: the session page sends an imported chat's AI opening only while
    ``GET /messages`` lists no turn besides the system prompt, so the sent
    opening is the record that keeps a reload from sending it again. It must
    be on record even when no provider ever answers: the stream route stores
    the user turn before it resolves a key or calls a provider."""
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    opening = "hidden opening trigger"
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message/stream",
        json={"role": "user", "content": opening},
    )
    assert resp.status_code == 200, resp.text
    assert _parse_sse(resp.text)[-1]["data"]["assistant_message"] is None

    listed = client.get(f"/api/plugins/session/{sess_id}/messages").json()
    assert [(m["role"], m["content"]) for m in listed if m["role"] != "system"] == [
        ("user", opening)
    ]


def test_stream_rejects_non_user_role_400(client: TestClient):
    """role=assistant writes only work on POST /message, not the
    stream variant (streaming AI input is the whole point)."""
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message/stream",
        json={"role": "assistant", "content": "x"},
    )
    assert resp.status_code == 400
    assert "user" in resp.json()["detail"].lower()


def test_stream_rejects_unknown_session_404(client: TestClient):
    resp = client.post(
        "/api/plugins/session/no-such/message/stream",
        json={"role": "user", "content": "x"},
    )
    assert resp.status_code == 404


def test_stream_rejected_on_closed_session(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(f"/api/plugins/session/{sess_id}/end")
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message/stream",
        json={"role": "user", "content": "Late"},
    )
    assert resp.status_code == 400


def test_stream_yields_chunks_and_persists_assistant(client: TestClient):
    """End-to-end happy path: with the streaming hook patched to
    yield three chunks, the SSE wire carries start + 3x chunk +
    done. The assistant message is persisted with the concatenated
    full text."""
    user_id, project_id = _make_user_and_project(client)
    # Set an API key so the route doesn't bail on the setup path.
    client.post(
        f"/api/settings/{user_id}/api-key",
        json={"provider": "anthropic", "key": "sk-test"},
    )
    # Use the project's user as the active provider holder.
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "method": "deductive"},
    ).json()["session"]["id"]

    async def fake_stream(messages, model, api_key, **kwargs):  # noqa: ARG001
        for delta in ["Hi", " there", "!"]:
            yield delta

    # Patch both the streaming hook AND the evaluator's underlying
    # sync ai_complete so the post-stream eval/transition path
    # doesn't try to hit a real provider.
    with (
        patch("adaptive_learner_ai_anthropic.plugin._stream", side_effect=fake_stream),
        patch(
            "adaptive_learner_ai_anthropic.plugin._complete",
            return_value='{"advance":false,"confidence":0.5,"reason":"x","suggested_step":1}',
        ),
    ):
        resp = client.post(
            f"/api/plugins/session/{sess_id}/message/stream",
            json={"role": "user", "content": "ping"},
        )
    assert resp.status_code == 200, resp.text
    events = _parse_sse(resp.text)
    names = [e["event"] for e in events]
    assert names[0] == "start"
    assert names[-1] == "done"
    chunks = [e["data"]["delta"] for e in events if e["event"] == "chunk"]
    assert chunks == ["Hi", " there", "!"]
    done = events[-1]["data"]
    assert done["assistant_message"]["content"] == "Hi there!"
    assert done["ai_error"] is None
    # Timing metrics arrive in done.timings (Phase 18E shape).
    timings = done["timings"]
    assert timings["learning_ms"] is not None
    assert timings["total_ms"] is not None


def test_stream_falls_back_to_async_when_no_stream_hook_implements(
    client: TestClient,
):
    """When no plugin claims the streaming hook (every provider
    returns None for the given model), the route falls back to
    ``call_ai_complete_async`` and emits the full string as one
    chunk so the client doesn't have to branch."""
    user_id, project_id = _make_user_and_project(client)
    client.post(
        f"/api/settings/{user_id}/api-key",
        json={"provider": "anthropic", "key": "sk-test"},
    )
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id},
    ).json()["session"]["id"]

    # Patch ``call_ai_complete_stream`` at its definition module so
    # the route's import-time-bound reference resolves to our async
    # ``None``-returning stub. The route then falls back to
    # ``call_ai_complete_async`` which routes through the real
    # anthropic plugin's ``ai_complete``; we patch ``_complete`` so
    # that delegation returns a canned string instead of hitting
    # the wire.
    async def fake_call_stream(**kwargs):  # noqa: ARG001
        return None

    with (
        patch(
            "adaptive_learner_session.ai_orchestration.call_ai_complete_stream",
            side_effect=fake_call_stream,
        ),
        patch(
            "adaptive_learner_ai_anthropic.plugin._complete",
            return_value="full non-streamed answer",
        ),
    ):
        resp = client.post(
            f"/api/plugins/session/{sess_id}/message/stream",
            json={"role": "user", "content": "ping"},
        )
    assert resp.status_code == 200, resp.text
    events = _parse_sse(resp.text)
    chunks = [e["data"]["delta"] for e in events if e["event"] == "chunk"]
    # Fallback emits the full string as one chunk.
    assert chunks == ["full non-streamed answer"]
    done = events[-1]["data"]
    assert done["assistant_message"]["content"] == "full non-streamed answer"


# --- POST /{id}/rate -------------------------------------------------------


def test_rate_persists_rating(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/rate",
        json={"understanding": 4, "stress": 2, "method_fit": 5, "notes": "good"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["understanding"] == 4
    assert body["stress"] == 2
    assert body["method_fit"] == 5
    assert body["notes"] == "good"


def test_rate_rejects_out_of_range_422(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/rate",
        json={"understanding": 10, "stress": 3, "method_fit": 3},
    )
    assert resp.status_code == 422


# --- POST /{id}/end --------------------------------------------------------


def test_end_marks_session_completed(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(f"/api/plugins/session/{sess_id}/end")
    assert resp.status_code == 200
    body = resp.json()
    assert body["session"]["status"] == "completed"
    assert body["session"]["ended_at"] is not None


def test_end_is_idempotent(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    first = client.post(f"/api/plugins/session/{sess_id}/end").json()
    second = client.post(f"/api/plugins/session/{sess_id}/end").json()
    assert first["session"]["status"] == "completed"
    assert second["session"]["status"] == "completed"
    assert first["session"]["ended_at"] == second["session"]["ended_at"]


def test_end_fires_on_session_complete_hook(client: TestClient):
    """Register a transient subscriber, end a session, observe the
    call. Cleans up after itself so other tests stay isolated."""

    class _Spy:
        name = "_test-on-complete-spy"
        calls: list[tuple[dict, dict]] = []

        @hookimpl
        def on_session_complete(self, session, rating):
            type(self).calls.append((session, rating))

    spy = _Spy()
    spy.calls.clear()
    manager._pm.register(spy)
    try:
        _, project_id = _make_user_and_project(client)
        sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
            "session"
        ]["id"]
        client.post(
            f"/api/plugins/session/{sess_id}/rate",
            json={"understanding": 3, "stress": 3, "method_fit": 3},
        )
        client.post(f"/api/plugins/session/{sess_id}/end")
        assert len(spy.calls) == 1
        session_arg, rating_arg = spy.calls[0]
        assert session_arg["id"] == sess_id
        assert session_arg["status"] == "completed"
        assert rating_arg["understanding"] == 3
    finally:
        manager._pm.unregister(spy)


def test_end_swallows_hook_subscriber_exceptions(client: TestClient):
    """The hookspec contract: subscriber errors MUST NOT roll back
    the session close. The /end handler logs + continues."""

    class _Boom:
        name = "_test-boom-spy"

        @hookimpl
        def on_session_complete(self, session, rating):
            raise RuntimeError("intentional test failure")

    boom = _Boom()
    manager._pm.register(boom)
    try:
        _, project_id = _make_user_and_project(client)
        sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
            "session"
        ]["id"]
        resp = client.post(f"/api/plugins/session/{sess_id}/end")
        assert resp.status_code == 200
        assert resp.json()["session"]["status"] == "completed"
    finally:
        manager._pm.unregister(boom)


# --- Hook dispatch (firstresult + list-mode) ------------------------------


def test_create_session_prompt_hook_dispatches(client: TestClient):
    """firstresult=True: session plugin is the only implementer →
    its result wins."""
    result = manager._pm.hook.create_session_prompt(
        project={"topic": "Python", "goal": "classes"},
        profile={"deductive": 0.8},
        method="deductive",
        step=1,
        lang="en",
    )
    assert isinstance(result, str)
    assert "Python" in result


def test_create_session_prompt_returns_none_on_invalid_method(client: TestClient):
    result = manager._pm.hook.create_session_prompt(
        project={"topic": "x", "goal": "y"},
        profile={},
        method="telekinesis",
        step=1,
        lang="en",
    )
    assert result is None


def test_recommend_method_switch_dispatches(client: TestClient):
    results = manager._pm.hook.recommend_method_switch(
        project_id="p1",
        current_method="deductive",
        recent_ratings=[{"understanding": 3, "stress": 5}] * 3,
        profile={},
    )
    # List-mode: one plugin -> one entry (not None for stagnant+stressed).
    assert len(results) == 1
    assert results[0] is not None
    assert results[0]["from_method"] == "deductive"
    assert results[0]["to_method"] != "deductive"


def test_recommend_method_switch_returns_none_on_improving(client: TestClient):
    results = manager._pm.hook.recommend_method_switch(
        project_id="p1",
        current_method="deductive",
        recent_ratings=[
            {"understanding": 2, "stress": 5},
            {"understanding": 3, "stress": 5},
            {"understanding": 5, "stress": 5},
        ],
        profile={},
    )
    # pluggy strips None from list-mode dispatch — a None-returning
    # plugin contributes nothing to the result list. With session
    # as the only registered impl, "no recommendation" looks like
    # an empty list, not [None].
    assert results == []


# --- v0.2.0: AI orchestration through POST /message -----------------------


@pytest.fixture()
def mock_ai_plugin():
    """Register a stub ai_complete hookimpl that the test can
    configure at runtime. The hookimpl method on the class is
    decorated at definition time; pluggy resolves the bound
    method when it dispatches, so the indirection through
    ``self.reply`` / ``self.raise_on_call`` is what lets tests
    swap behaviour after the fixture yields.

    Yields the plugin instance; auto-unregisters on teardown.
    """

    class _FakeAi:
        name = "fake-ai"
        api_version = "1"
        reply: str | None = "Hello from FakeAI."
        raise_on_call: BaseException | None = None

        @hookimpl(tryfirst=True)
        def ai_complete(self, messages, model, api_key):
            del messages, model, api_key
            if self.raise_on_call is not None:
                raise self.raise_on_call
            return self.reply

    plugin = _FakeAi()
    manager._pm.register(plugin)
    try:
        yield plugin
    finally:
        manager._pm.unregister(plugin)


def _seed_api_key(client: TestClient, user_id: str, provider: str = "anthropic") -> None:
    """Helper: POST a fake API key for the user so the AI orchestration
    can find a credential. The crypto service stores the encrypted
    form; the route decrypts on read. The actual key string never
    leaves the test process — the fake plugin ignores it."""
    resp = client.post(
        f"/api/settings/{user_id}/api-key",
        json={"provider": provider, "key": "sk-fake-test-key"},
    )
    assert resp.status_code == 200, resp.text


def test_message_orchestrates_ai_and_persists_assistant_reply(client: TestClient, mock_ai_plugin):
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]

    mock_ai_plugin.reply = "Inheritance lets a class reuse another class."
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "Explain inheritance."},
    )
    assert resp.status_code == 201, resp.text
    body = resp.json()
    assert body["user_message"]["content"] == "Explain inheritance."
    assert body["assistant_message"] is not None
    assert body["assistant_message"]["role"] == "assistant"
    assert body["assistant_message"]["content"] == ("Inheritance lets a class reuse another class.")
    assert body["ai_error"] is None
    # v0.4.0: the response carries the updated LearningSession
    # so the frontend can drive CycleProgress without a fetch.
    assert "session" in body
    assert body["session"]["id"] == sess_id
    # The successful round-trip advanced cycle_step from the
    # /start default of 1 to 2.
    assert body["session"]["cycle_step"] == 2


def test_message_returns_ai_error_when_no_api_key(client: TestClient, mock_ai_plugin):
    """No key seeded -> route returns the user message + an
    ai_error explaining the gap. The mock plugin is registered
    but never reached because the route short-circuits before
    firing the hook."""
    _user_id, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "Hello?"},
    )
    body = resp.json()
    assert body["user_message"]["content"] == "Hello?"
    assert body["assistant_message"] is None
    assert "No API key" in body["ai_error"]


def test_message_returns_ai_error_when_plugin_raises(client: TestClient, mock_ai_plugin):
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]

    mock_ai_plugin.raise_on_call = RuntimeError("provider down")

    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "Will this fail gracefully?"},
    )
    body = resp.json()
    assert body["user_message"]["content"] == "Will this fail gracefully?"
    assert body["assistant_message"] is None
    assert "provider down" in body["ai_error"]


def test_message_returns_ai_error_when_no_provider_matches(client: TestClient):
    """No mock plugin registered, so the production ai-anthropic
    plugin claims the default claude-* model. A provider failure
    inside it is wrapped as ``ExternalServiceError("anthropic", ...)``
    and the route surfaces it as ``ai_error``.

    The failure is simulated at the SDK boundary
    (``adaptive_learner_ai_anthropic.plugin._complete``) instead of
    letting the real SDK fail against the network with the fake key
    (#3152)."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    with patch(
        "adaptive_learner_ai_anthropic.plugin._complete",
        side_effect=ConnectionError("simulated network failure"),
    ):
        resp = client.post(
            f"/api/plugins/session/{sess_id}/message",
            json={"role": "user", "content": "Trigger the provider error path."},
        )
    body = resp.json()
    assert body["assistant_message"] is None
    assert "anthropic: simulated network failure" in body["ai_error"]


def test_start_persists_system_prompt_as_first_session_message(client: TestClient):
    """v0.2.0 contract: /start saves the system prompt as the
    first SessionMessage so subsequent /message calls see it
    in chronological history without the frontend re-posting."""
    from app.database import SessionLocal
    from app.models import SessionMessage

    _, project_id = _make_user_and_project(client)
    out = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()
    sess_id = out["session"]["id"]
    prompt = out["system_prompt"]

    db = SessionLocal()
    try:
        rows = db.query(SessionMessage).filter(SessionMessage.session_id == sess_id).all()
        assert len(rows) == 1
        assert rows[0].role == "system"
        assert rows[0].content == prompt
    finally:
        db.close()


# --- v0.2.0: GET /switch-recommendation/{id} ------------------------------


def test_switch_recommendation_returns_false_on_no_history(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.get(f"/api/plugins/session/switch-recommendation/{sess_id}")
    assert resp.status_code == 200
    body = resp.json()
    # No ratings yet: stagnation detector says no recommendation.
    assert body["recommended"] is False


def test_switch_recommendation_recommends_after_stagnant_ratings(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    # Three low-understanding / high-stress ratings -> stagnation
    # detected; switching.recommend returns a non-empty dict.
    for _ in range(3):
        client.post(
            f"/api/plugins/session/{sess_id}/rate",
            json={"understanding": 2, "stress": 5, "method_fit": 2},
        )
    resp = client.get(f"/api/plugins/session/switch-recommendation/{sess_id}")
    body = resp.json()
    assert body["recommended"] is True
    assert body["to_method"] is not None
    assert isinstance(body["reason"], str)


def _set_profile(user_id: str, project_id: str, **weights: float) -> None:
    from app.database import SessionLocal
    from app.models import LearningProfile

    db = SessionLocal()
    try:
        db.add(LearningProfile(user_id=user_id, project_id=project_id, **weights))
        db.commit()
    finally:
        db.close()


@pytest.mark.parametrize(
    ("weights", "rated_methods", "expected"),
    [
        ({"deductive": 0.9, "dialogic": 0.8, "contextual": 0.6}, ["deductive"] * 3, "dialogic"),
        (
            {"deductive": 0.9, "dialogic": 0.8, "contextual": 0.6},
            ["dialogic", "deductive", "deductive"],
            "contextual",
        ),
        (None, ["deductive"] * 3, "inductive"),
        (None, ["inductive", "deductive", "deductive"], "error_based"),
    ],
    ids=["strongest", "strongest-not-recent", "no-profile", "no-profile-not-recent"],
)
def test_switch_recommendation_follows_the_profile(
    client: TestClient,
    weights: dict[str, float] | None,
    rated_methods: list[str],
    expected: str,
):
    """#4387 - the strongest method of the profile that is neither the current
    one nor recently used; the fixed order only without a profile."""
    user_id, project_id = _make_user_and_project(client)
    if weights is not None:
        _set_profile(user_id, project_id, **weights)
    for method in rated_methods:
        sess_id = client.post(
            "/api/plugins/session/start", json={"project_id": project_id, "method": method}
        ).json()["session"]["id"]
        client.post(
            f"/api/plugins/session/{sess_id}/rate",
            json={"understanding": 2, "stress": 5, "method_fit": 2},
        )
    body = client.get(f"/api/plugins/session/switch-recommendation/{sess_id}").json()
    assert body["to_method"] == expected


def test_switch_recommendation_404_on_unknown_session(client: TestClient):
    resp = client.get("/api/plugins/session/switch-recommendation/no-such")
    assert resp.status_code == 404


# --- v0.2.0: POST /{id}/switch -------------------------------------------


def test_switch_records_audit_row_and_updates_session(client: TestClient):
    """Accepting a method-switch suggestion records a MethodSwitch
    row (project-scoped audit) AND flips the session's method.
    The session stays active so the conversation continues with
    the new method on the next /message."""
    from app.database import SessionLocal
    from app.models import LearningSession, MethodSwitch

    _, project_id = _make_user_and_project(client)
    sess = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "method": "deductive"},
    ).json()["session"]
    assert sess["method"] == "deductive"

    resp = client.post(
        f"/api/plugins/session/{sess['id']}/switch",
        json={"to_method": "dialogic", "reason": "Stress too high."},
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["method"] == "dialogic"
    assert body["status"] == "active"

    db = SessionLocal()
    try:
        # MethodSwitch row exists with the expected metadata.
        switches = db.query(MethodSwitch).filter(MethodSwitch.project_id == project_id).all()
        assert len(switches) == 1
        assert switches[0].from_method == "deductive"
        assert switches[0].to_method == "dialogic"
        assert switches[0].reason == "Stress too high."

        # Session row's method column was updated in place.
        sess_row = db.get(LearningSession, sess["id"])
        assert sess_row.method == "dialogic"
        assert sess_row.status == "active"
    finally:
        db.close()


def test_switch_is_idempotent_for_same_method(client: TestClient):
    """Re-accepting the current method writes NO MethodSwitch row
    (defensive guard against a double-click on the banner)."""
    from app.database import SessionLocal
    from app.models import MethodSwitch

    _, project_id = _make_user_and_project(client)
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "method": "deductive"},
    ).json()["session"]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/switch",
        json={"to_method": "deductive", "reason": "tap-tap"},
    )
    assert resp.status_code == 200
    assert resp.json()["method"] == "deductive"

    db = SessionLocal()
    try:
        switches = db.query(MethodSwitch).filter(MethodSwitch.project_id == project_id).all()
        assert len(switches) == 0
    finally:
        db.close()


def test_switch_rejects_on_closed_session(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(f"/api/plugins/session/{sess_id}/end")
    resp = client.post(
        f"/api/plugins/session/{sess_id}/switch",
        json={"to_method": "dialogic", "reason": "Late switch"},
    )
    assert resp.status_code == 400


def test_switch_404_on_unknown_session(client: TestClient):
    resp = client.post(
        "/api/plugins/session/no-such/switch",
        json={"to_method": "dialogic", "reason": "x"},
    )
    assert resp.status_code == 404


def test_switch_422_on_unknown_method(client: TestClient):
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/switch",
        json={"to_method": "telekinesis", "reason": "lol"},
    )
    assert resp.status_code == 422


# --- v0.4.0: Cycle-step advance through POST /message --------------------


def test_cycle_step_advances_on_successful_round_trip(client: TestClient, mock_ai_plugin):
    """Each /message call that produces a successful AI reply
    bumps cycle_step by 1, persisted on the LearningSession row
    AND surfaced in the response's ``session`` field."""
    from app.database import SessionLocal
    from app.models import LearningSession

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    mock_ai_plugin.reply = "Anything."

    # Fire three successful round-trips; cycle should walk 1 -> 4.
    for expected_step in (2, 3, 4):
        resp = client.post(
            f"/api/plugins/session/{sess_id}/message",
            json={"role": "user", "content": "Question."},
        )
        body = resp.json()
        assert body["session"]["cycle_step"] == expected_step

    # Verify persistence: DB row carries the same value as the
    # last response (no in-memory-only state).
    db = SessionLocal()
    try:
        row = db.get(LearningSession, sess_id)
        assert row.cycle_step == 4
    finally:
        db.close()


def test_cycle_step_caps_at_max(client: TestClient, mock_ai_plugin):
    """Step 7 is terminal — additional successful round-trips
    keep the session there (no wraparound to step 1)."""
    from app.database import SessionLocal
    from app.models import LearningSession

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id)
    # Start the session already at step 6 so one round-trip
    # walks it to 7, and a second round-trip should keep it at 7.
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "cycle_step": 6},
    ).json()["session"]["id"]
    mock_ai_plugin.reply = "AI reply."

    first = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    ).json()
    assert first["session"]["cycle_step"] == 7
    second = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "y"},
    ).json()
    assert second["session"]["cycle_step"] == 7  # capped, not 8 or rolled to 1

    db = SessionLocal()
    try:
        assert db.get(LearningSession, sess_id).cycle_step == 7
    finally:
        db.close()


def test_cycle_step_does_not_advance_when_ai_errors_no_api_key(client: TestClient):
    """No API key configured -> ai_error is set, assistant_message
    is null, the user message is persisted, but cycle_step stays
    put. The 'failed turn' isn't real progress through the
    learning cycle."""
    _user_id, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["assistant_message"] is None
    assert body["ai_error"] is not None
    assert body["session"]["cycle_step"] == 1  # unchanged


def test_cycle_step_does_not_advance_when_plugin_raises(client: TestClient, mock_ai_plugin):
    """SDK / network exception path: route catches, returns the
    user message + ai_error, but does NOT advance cycle_step."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    mock_ai_plugin.raise_on_call = RuntimeError("provider down")

    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["assistant_message"] is None
    assert "provider down" in body["ai_error"]
    assert body["session"]["cycle_step"] == 1


def test_cycle_step_does_not_advance_for_non_user_role(client: TestClient):
    """role=assistant / role=system writes bypass the AI step;
    they also bypass the cycle-step advance. Pin against a
    future bug where external integrations that post raw
    assistant messages would silently progress the cycle."""
    _user_id, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "assistant", "content": "Out-of-band reply."},
    )
    body = resp.json()
    assert body["assistant_message"] is None
    assert body["ai_error"] is None
    assert body["session"]["cycle_step"] == 1  # unchanged


# --- v0.4.0: model_override is passed to ai_complete -----------------------


def _patch_call_ai_complete(monkeypatch, captured: dict[str, object]):
    """Replace ``ai_orchestration.call_ai_complete`` with a capturing
    stub. Both routes.py and the test see the same module, so the
    monkeypatch reaches the live import.

    The step evaluator imports ``call_ai_complete`` by name, so its
    local reference is stubbed as well (same as ``_dual_call_patch``).
    Without that the evaluator call reached the real Anthropic SDK with
    the fake key (#3152). Its stub returns non-JSON, so the evaluator
    takes the deterministic fallback, and only the learning call's
    model lands in ``captured``.
    """
    from adaptive_learner_session import ai_orchestration as _aio
    from adaptive_learner_session import step_evaluator as _se

    def _capture(*, pm, messages, model, api_key, max_tokens=None):  # noqa: ARG001
        captured["model"] = model
        return "captured-reply"

    def _evaluator_stub(*, pm, messages, model, api_key, max_tokens=None):  # noqa: ARG001
        return "captured-reply"

    monkeypatch.setattr(_aio, "call_ai_complete", _capture)
    monkeypatch.setattr(_se, "call_ai_complete", _evaluator_stub)


def test_message_uses_model_override_when_set(client: TestClient, monkeypatch):
    """When UserSettings.model_override_anthropic is set, the
    /message handler must pass THAT model string to the
    ai_complete hook — not the default from
    app.services.ai_caller.DEFAULT_MODELS."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    resp = client.patch(
        f"/api/settings/{user_id}",
        json={"model_override_anthropic": "claude-sonnet-4-20250514"},
    )
    assert resp.status_code == 200

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "ping"},
    )
    assert resp.status_code == 201, resp.text
    assert captured["model"] == "claude-sonnet-4-20250514"


def test_message_falls_back_to_default_when_no_override(client: TestClient, monkeypatch):
    """Without any override, the model passed to ai_complete is
    the default from app.services.ai_caller.DEFAULT_MODELS."""
    from app.services.ai_caller import DEFAULT_MODELS

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "ping"},
    )
    assert captured["model"] == DEFAULT_MODELS["anthropic"]


def test_message_override_for_inactive_provider_is_ignored(client: TestClient, monkeypatch):
    """A user can set overrides for all three providers, but
    only the override for the CURRENTLY ACTIVE provider is
    consulted at /message time. Pin: an openai override does
    not bleed into an anthropic conversation."""
    from app.services.ai_caller import DEFAULT_MODELS

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    # User stays on anthropic but sets an openai override.
    client.patch(
        f"/api/settings/{user_id}",
        json={"model_override_openai": "gpt-4o"},
    )

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "ping"},
    )
    # The default for anthropic is still used because anthropic
    # has no override set — only openai does.
    assert captured["model"] == DEFAULT_MODELS["anthropic"]


# --- v0.5.0: dual-prompt step evaluation (Phase 8B) -----------------------
#
# These tests monkeypatch ``call_ai_complete`` so the LEARNING call
# returns a plain assistant reply but the EVALUATOR call returns a
# structured JSON verdict. The two are distinguished by the system
# prompt in ``messages[0]["content"]`` — only the evaluator's system
# prompt starts with the canonical "You are an assessment co-pilot"
# anchor.


def _dual_call_patch(monkeypatch, *, learning: str, evaluation: str):
    """Replace ``call_ai_complete`` so the learning + evaluation
    calls return different canned strings."""
    from adaptive_learner_session import ai_orchestration as _aio

    def _capture(*, pm, messages, model, api_key, max_tokens=None):  # noqa: ARG001
        sys_msg = messages[0]["content"] if messages else ""
        if "assessment co-pilot" in sys_msg:
            return evaluation
        return learning

    monkeypatch.setattr(_aio, "call_ai_complete", _capture)
    # The evaluator imports call_ai_complete by name from
    # ai_orchestration — also monkeypatch the step_evaluator's local
    # ref.
    from adaptive_learner_session import step_evaluator as _se

    monkeypatch.setattr(_se, "call_ai_complete", _capture)


def test_dual_call_response_carries_step_evaluation(client: TestClient, monkeypatch):
    """When step_evaluation is enabled (the default), the /message
    response carries the new ``step_evaluation`` field."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(
        monkeypatch,
        learning="Here is your lesson.",
        evaluation=json.dumps(
            {
                "advance": True,
                "confidence": 0.9,
                "reason": "Learner produced a concrete example.",
                "suggested_step": 2,
            }
        ),
    )
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "Let me try."},
    )
    body = resp.json()
    assert "step_evaluation" in body
    se = body["step_evaluation"]
    assert se is not None
    assert se["advance"] is True
    assert se["confidence"] == 0.9
    assert se["reason"] == "Learner produced a concrete example."
    assert se["suggested_step"] == 2
    assert se["from_step"] == 1
    assert se["applied"] is True
    assert se["fallback_used"] is False
    assert body["session"]["cycle_step"] == 2


def test_high_confidence_advance_applies(client: TestClient, monkeypatch):
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {
                "advance": True,
                "confidence": 0.95,
                "reason": "Strong signal.",
                "suggested_step": 2,
            }
        ),
    )
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["step_evaluation"]["applied"] is True
    assert body["session"]["cycle_step"] == 2


def test_low_confidence_advance_does_NOT_apply(client: TestClient, monkeypatch):
    """advance=True but confidence < 0.7 → stay on current step."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {
                "advance": True,
                "confidence": 0.4,
                "reason": "Mixed signal.",
                "suggested_step": 2,
            }
        ),
    )
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["step_evaluation"]["applied"] is False
    # The suggestion was 2 but we stayed at 1.
    assert body["step_evaluation"]["suggested_step"] == 2
    assert body["session"]["cycle_step"] == 1


def test_explicit_advance_false_does_NOT_apply(client: TestClient, monkeypatch):
    """advance=False overrides confidence — even high-confidence
    'don't advance' keeps the learner on the current step."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {
                "advance": False,
                "confidence": 0.95,
                "reason": "Not yet — re-attempt first.",
                "suggested_step": 1,
            }
        ),
    )
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["step_evaluation"]["applied"] is False
    assert body["session"]["cycle_step"] == 1


def test_skip_ahead_with_high_confidence(client: TestClient, monkeypatch):
    """Phase 8 spec: evaluator may skip forward (1→3) when the
    learner clearly already grasps the input step."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {
                "advance": True,
                "confidence": 0.92,
                "reason": "Already understood; skipping ahead.",
                "suggested_step": 4,
            }
        ),
    )
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["step_evaluation"]["from_step"] == 1
    assert body["step_evaluation"]["suggested_step"] == 4
    assert body["step_evaluation"]["applied"] is True
    assert body["session"]["cycle_step"] == 4


def test_backward_transition_when_confidence_high(client: TestClient, monkeypatch):
    """Phase 8 Q4: backward transitions are allowed. Evaluator
    decides the learner needs to re-attempt at step 2 even though
    the session is at step 4."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "cycle_step": 4},
    ).json()["session"]["id"]
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {
                "advance": True,
                "confidence": 0.85,
                "reason": "Misunderstood — back to attempt.",
                "suggested_step": 2,
            }
        ),
    )
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    assert body["step_evaluation"]["from_step"] == 4
    assert body["step_evaluation"]["suggested_step"] == 2
    assert body["step_evaluation"]["applied"] is True
    assert body["session"]["cycle_step"] == 2


def test_evaluator_garbage_falls_back_to_plus_one(client: TestClient, monkeypatch):
    """If the AI returns non-JSON, the evaluator's deterministic
    fallback kicks in (+1 advance, v0.4.x compat)."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    _dual_call_patch(monkeypatch, learning="ok", evaluation="this is not json")
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    se = body["step_evaluation"]
    assert se["fallback_used"] is True
    # Fallback applies regardless of threshold — v0.4.x compat.
    assert se["applied"] is True
    assert body["session"]["cycle_step"] == 2


def test_step_seven_fallback_stays_at_seven(client: TestClient, monkeypatch):
    """At step 7 the fallback returns advance=False so the cycle
    caps cleanly. Phase 8 Q2 — no auto-loop to step 1 in v0.5.0."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    sess_id = client.post(
        "/api/plugins/session/start",
        json={"project_id": project_id, "cycle_step": 7},
    ).json()["session"]["id"]
    _dual_call_patch(monkeypatch, learning="ok", evaluation="not json")
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    se = body["step_evaluation"]
    assert se["fallback_used"] is True
    assert se["applied"] is False
    assert body["session"]["cycle_step"] == 7


def test_step_evaluation_disabled_falls_back_to_v04x_advance(
    client: TestClient, monkeypatch, tmp_path
):
    """With step_evaluation.enabled=false the route bypasses the
    second AI call entirely and applies the v0.4.x deterministic
    +1. The response carries step_evaluation=null in that case."""
    # Override the session plugin's config via the user-overlay
    # path — that path is consulted by read_plugin_config_merged.
    from app import config_overlay

    # Stub the project plugin path to point at a tmp file with
    # enabled=false. Cleanest minimal patch — no real disk write
    # to a shared location.
    overlay_path = tmp_path / "session.yaml"
    overlay_path.write_text("step_evaluation:\n  enabled: false\n", encoding="utf-8")
    monkeypatch.setattr(config_overlay, "_project_plugin_path", lambda name: overlay_path)

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    # Even if the evaluator WOULD return valid JSON, it's never
    # called in disabled mode — the learning call still fires
    # and the route takes the v0.4.x +1 path.
    _dual_call_patch(
        monkeypatch,
        learning="ok",
        evaluation=json.dumps(
            {"advance": False, "confidence": 0.99, "reason": "no", "suggested_step": 1}
        ),
    )
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    body = resp.json()
    # No step_evaluation in the response when disabled.
    assert body.get("step_evaluation") is None
    # Deterministic +1 still happened (v0.4.x behaviour).
    assert body["session"]["cycle_step"] == 2


def test_evaluator_max_tokens_caps_at_256_by_default(client: TestClient, monkeypatch):
    """The evaluator call is fired with max_tokens=256 by default
    (Phase 8B spec) while the learning call uses the provider's
    default (None). Pin the two distinct caps so a future refactor
    doesn't silently merge them."""
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    seen: list[tuple[str, int | None]] = []

    from adaptive_learner_session import ai_orchestration as _aio
    from adaptive_learner_session import step_evaluator as _se

    def _capture(*, pm, messages, model, api_key, max_tokens=None):  # noqa: ARG001
        sys_msg = messages[0]["content"] if messages else ""
        kind = "evaluator" if "assessment co-pilot" in sys_msg else "learning"
        seen.append((kind, max_tokens))
        if kind == "evaluator":
            return json.dumps(
                {
                    "advance": True,
                    "confidence": 0.9,
                    "reason": "ok",
                    "suggested_step": 2,
                }
            )
        return "ok"

    monkeypatch.setattr(_aio, "call_ai_complete", _capture)
    monkeypatch.setattr(_se, "call_ai_complete", _capture)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "x"},
    )
    assert ("learning", None) in seen
    assert ("evaluator", 256) in seen


# --- v1.11.0 / Phase 24D: model validation on session start ----------------


def test_message_no_warning_when_cache_empty(client: TestClient, monkeypatch):
    """If model_discovery has no cached list for the (provider, key)
    pair, the route must NOT warn — it just proceeds with the
    requested model. Validation is opt-in. The autouse conftest fixture
    empties the cache before every test (#3437)."""
    from app.services import model_discovery

    assert model_discovery._cache == {}
    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    client.patch(
        f"/api/settings/{user_id}",
        json={"model_override_anthropic": "claude-deprecated-xyz"},
    )

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "hi"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["model_warning"] is None
    # The original (unknown) model is still used because validation
    # is skipped when no cache exists.
    assert captured["model"] == "claude-deprecated-xyz"


def test_message_warns_and_falls_back_when_model_not_in_cache(client: TestClient, monkeypatch):
    """When a list IS cached AND the requested override is NOT in it,
    the route falls back to app.services.ai_caller.DEFAULT_MODELS and
    sets model_warning."""
    from app.schemas import AIProvider
    from app.services import model_discovery
    from app.services.ai_caller import DEFAULT_MODELS

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    client.patch(
        f"/api/settings/{user_id}",
        json={"model_override_anthropic": "claude-renamed-old-model"},
    )

    # Seed the cache so validation has something to compare against.
    valid_models = [
        model_discovery.ModelInfo(
            id="claude-opus-4-20250514",
            name="Claude Opus 4",
            context_window=200000,
        ),
        model_discovery.ModelInfo(
            id="claude-sonnet-4-20250514",
            name="Claude Sonnet 4",
            context_window=200000,
        ),
        model_discovery.ModelInfo(
            id=DEFAULT_MODELS["anthropic"],
            name="Claude Haiku 4.5",
            context_window=200000,
        ),
    ]
    # Directly poke the cache via the public API: a get_cached_models
    # round-trip after a fetch would require a network mock, but the
    # router's only contract with the cache is that get_cached_models
    # returns a list. Force-populate via the internal helper.
    model_discovery._cache_put(AIProvider.ANTHROPIC, "sk-fake-test-key", valid_models)
    assert model_discovery.get_cached_models(AIProvider.ANTHROPIC, "sk-fake-test-key") is not None

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "hi"},
    )
    assert resp.status_code == 201, resp.text
    body = resp.json()
    assert body["model_warning"] is not None
    assert "claude-renamed-old-model" in body["model_warning"]
    # Fell back to the default model.
    assert captured["model"] == DEFAULT_MODELS["anthropic"]


def test_message_no_warning_when_model_in_cache(client: TestClient, monkeypatch):
    """When the cached list contains the requested model, no warning
    and no fallback happen."""
    from app.schemas import AIProvider
    from app.services import model_discovery

    user_id, project_id = _make_user_and_project(client)
    _seed_api_key(client, user_id, provider="anthropic")
    client.patch(
        f"/api/settings/{user_id}",
        json={"model_override_anthropic": "claude-opus-4-20250514"},
    )

    model_discovery._cache_put(
        AIProvider.ANTHROPIC,
        "sk-fake-test-key",
        [
            model_discovery.ModelInfo(
                id="claude-opus-4-20250514",
                name="Claude Opus 4",
                context_window=200000,
            ),
        ],
    )

    captured: dict[str, object] = {}
    _patch_call_ai_complete(monkeypatch, captured)

    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    resp = client.post(
        f"/api/plugins/session/{sess_id}/message",
        json={"role": "user", "content": "hi"},
    )
    body = resp.json()
    assert body["model_warning"] is None
    assert captured["model"] == "claude-opus-4-20250514"


def _rate_in_time_order(client: TestClient, sess_id: str, understanding: list[int]) -> None:
    """Post ratings, then give them strictly increasing created_at so the
    route's recency order is deterministic."""
    from datetime import UTC, datetime, timedelta

    from app.database import SessionLocal
    from app.models import SessionRating

    for u in understanding:
        client.post(
            f"/api/plugins/session/{sess_id}/rate",
            json={"understanding": u, "stress": 5, "method_fit": 2},
        )
    db = SessionLocal()
    try:
        rows = db.query(SessionRating).filter(SessionRating.session_id == sess_id).all()
        rows.sort(key=lambda r: (r.created_at, r.id))
        # Match rows to the posted order by understanding sequence.
        base = datetime(2026, 9, 1, tzinfo=UTC)
        by_value: dict[int, list] = {}
        for r in rows:
            by_value.setdefault(r.understanding, []).append(r)
        for i, u in enumerate(understanding):
            by_value[u].pop(0).created_at = base + timedelta(minutes=i)
        db.commit()
    finally:
        db.close()


@pytest.mark.parametrize(
    ("understanding", "recommended"),
    [([2, 2, 2, 4, 5], False), ([5, 4, 3, 3, 3], True)],
    ids=["recovering-latest-three", "flat-latest-three"],
)
def test_switch_recommendation_reads_the_latest_three_ratings_oldest_first(
    client: TestClient, understanding: list[int], recommended: bool
):
    """#3396 - the rule looks at the LATEST three ratings in time order. The
    route passed the last five newest-first, so the rule read the three
    oldest, reversed."""
    _, project_id = _make_user_and_project(client)
    sess_id = client.post("/api/plugins/session/start", json={"project_id": project_id}).json()[
        "session"
    ]["id"]
    _rate_in_time_order(client, sess_id, understanding)
    body = client.get(f"/api/plugins/session/switch-recommendation/{sess_id}").json()
    assert body["recommended"] is recommended
