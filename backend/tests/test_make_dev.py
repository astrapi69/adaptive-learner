"""``make dev`` says "Backend ready" only about the backend it started (#4352).

The real target runs in a throwaway tree. Only the tools it starts are
stand-ins: ``poetry`` is a small server that behaves as each case needs,
``bun`` leaves a mark that the frontend was started.
"""

from __future__ import annotations

import os
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
from collections.abc import Callable, Iterator
from dataclasses import dataclass
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
READY = "Backend ready"

POETRY = f"""#!{sys.executable} -I
import os, sys, time
from http.server import BaseHTTPRequestHandler, HTTPServer

if sys.argv[1] != "run":
    sys.exit(0)
with open(os.environ["STUB_DIR"] + "/backend.pid", "w") as pid_file:
    pid_file.write(str(os.getpid()))
mode = os.environ["STUB_BACKEND"]
if mode == "ends":
    sys.exit("stub backend ended")
if mode == "silent":
    time.sleep(120)

class Health(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200 if self.path == "/api/health" else 404)
        self.end_headers()
    def log_message(self, *args):
        pass

port = int(sys.argv[sys.argv.index("--port") + 1])
HTTPServer(("127.0.0.1", port), Health).serve_forever()
"""

BUN = """#!/bin/sh
touch "$STUB_DIR/frontend-started"
exit "${STUB_FRONTEND_EXIT:-0}"
"""


@dataclass
class DevRun:
    """What one ``make dev`` left behind."""

    exit_code: int
    output: str
    frontend_started: bool
    backend_pid: int | None

    def backend_is_alive(self) -> bool:
        if self.backend_pid is None:
            return False
        try:
            os.kill(self.backend_pid, 0)
        except ProcessLookupError:
            return False
        return True


@pytest.fixture
def port() -> int:
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return int(probe.getsockname()[1])


@pytest.fixture
def make_dev(tmp_path: Path, port: int) -> Iterator[Callable[..., DevRun]]:
    tree = tmp_path / "tree"
    stubs = tmp_path / "stubs"
    for directory in (tree / "backend", tree / "frontend", stubs):
        directory.mkdir(parents=True)
    shutil.copy(REPO_ROOT / "Makefile", tree)
    shutil.copytree(REPO_ROOT / "scripts", tree / "scripts")
    (tree / "secret.env").write_text("export ADAPTIVE_LEARNER_SECRET_KEY=stub\n")
    for name, body in (("poetry", POETRY), ("bun", BUN)):
        (stubs / name).write_text(body)
        (stubs / name).chmod(0o755)
    groups: list[int] = []

    def run(backend: str, *, wait: int = 20, frontend_exit: int = 0) -> DevRun:
        log = tmp_path / "make.log"
        env = {
            **{name: value for name, value in os.environ.items() if name != "MAKEFLAGS"},
            "PATH": f"{stubs}{os.pathsep}{os.environ['PATH']}",
            "STUB_DIR": str(stubs),
            "STUB_BACKEND": backend,
            "STUB_FRONTEND_EXIT": str(frontend_exit),
            "DEV_BACKEND_TIMEOUT": str(wait),
        }
        with log.open("w") as output:
            process = subprocess.Popen(
                [
                    "make",
                    "dev",
                    f"BACKEND_PORT={port}",
                    "ADAPTIVE_LEARNER_DEV_SECRET_FILE=secret.env",
                ],
                cwd=tree,
                env=env,
                stdout=output,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )
            groups.append(process.pid)
            exit_code = process.wait(timeout=60)
        pid_file = stubs / "backend.pid"
        return DevRun(
            exit_code=exit_code,
            output=log.read_text(),
            frontend_started=(stubs / "frontend-started").exists(),
            backend_pid=int(pid_file.read_text()) if pid_file.exists() else None,
        )

    yield run
    for group in groups:
        try:
            os.killpg(group, signal.SIGKILL)
        except ProcessLookupError:
            continue


@pytest.fixture
def other_server(port: int) -> Iterator[HTTPServer]:
    """A server that already answers on the backend's port."""

    class Health(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            self.send_response(200)
            self.end_headers()

        def log_message(self, format: str, *args: object) -> None:
            return None

    server = HTTPServer(("127.0.0.1", port), Health)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield server
    server.shutdown()
    server.server_close()


def test_ready_and_frontend_when_the_backend_answers(make_dev: Callable[..., DevRun]) -> None:
    run = make_dev("answers")
    assert run.exit_code == 0, run.output
    assert READY in run.output
    assert run.frontend_started


def test_stops_when_another_server_holds_the_port(
    make_dev: Callable[..., DevRun], other_server: HTTPServer, port: int
) -> None:
    run = make_dev("answers")
    assert READY not in run.output
    assert run.exit_code != 0
    assert not run.frontend_started
    assert f"port {port} is already in use" in run.output


def test_waits_for_a_server_that_is_just_stopping(
    make_dev: Callable[..., DevRun], other_server: HTTPServer
) -> None:
    def stop() -> None:
        other_server.shutdown()
        other_server.server_close()

    threading.Timer(1.5, stop).start()
    run = make_dev("answers")
    assert run.exit_code == 0, run.output
    assert READY in run.output


@pytest.mark.parametrize(
    ("backend", "reason"),
    [
        ("ends", "ended before it was ready"),
        ("silent", "did not answer within 2 seconds"),
    ],
    ids=["backend ends at once", "backend never answers"],
)
def test_stops_when_its_backend_does_not_come_up(
    make_dev: Callable[..., DevRun], backend: str, reason: str
) -> None:
    run = make_dev(backend, wait=2)
    assert READY not in run.output
    assert run.exit_code != 0
    assert not run.frontend_started
    assert reason in run.output
    assert not run.backend_is_alive()


def test_leaves_no_backend_behind_when_the_frontend_fails(
    make_dev: Callable[..., DevRun],
) -> None:
    run = make_dev("answers", frontend_exit=3)
    deadline = time.monotonic() + 5
    while run.backend_is_alive() and time.monotonic() < deadline:
        time.sleep(0.1)
    assert run.exit_code != 0
    assert not run.backend_is_alive()
