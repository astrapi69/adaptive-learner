"""The install and start scripts print the address the app answers on (#4384).

The port is published by ``docker-compose.prod.yml``; the scripts look it up on
their own, because they print it. Each test runs the lookup of the real script
against a real ``.env``, and one compares the result with Compose itself.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
COMPOSE = REPO_ROOT / "docker-compose.prod.yml"
ENV_EXAMPLE = REPO_ROOT / ".env.example"
PORT_KEY = "ADAPTIVE_LEARNER_PUBLIC_PORT"

SCRIPTS = [
    "install.sh",
    "install.sh.template",
    "start.sh",
    "install.ps1",
    "install.ps1.template",
]

FRESH = ENV_EXAMPLE.read_text(encoding="utf-8")
ENV_FILES = {
    "fresh": (FRESH, "8501"),
    "changed": (FRESH.replace(f"{PORT_KEY}=8501", f"{PORT_KEY}=8600"), "8600"),
    "without-entry": ("ADAPTIVE_LEARNER_PORT=18001\n", "8501"),
    "empty-entry": (f"{PORT_KEY}=\n", "8501"),
    "quoted": (f'{PORT_KEY}="8600"\n', "8600"),
    "with-comment": (f"{PORT_KEY}=8600 # port 2\n", "8600"),
    "windows-line-ends": (f"{PORT_KEY}=8600\r\n", "8600"),
    "entered-twice": (f"{PORT_KEY}=8501\n{PORT_KEY}=8600\n", "8600"),
}


def _port_lookup(script: str) -> str:
    text = (REPO_ROOT / script).read_text(encoding="utf-8")
    block = re.search(
        r"^# --- Read port from \.env ---\n(.*?)^# --- Build and start ---",
        text,
        flags=re.M | re.S,
    )
    assert block, f"{script}: port lookup not found - the scan is broken"
    return block.group(1)


def _clean_env(extra: dict[str, str] | None = None) -> dict[str, str]:
    kept = {k: v for k, v in os.environ.items() if not k.startswith("ADAPTIVE_LEARNER_")}
    return kept | (extra or {})


def _printed_port(script: str, workdir: Path, extra: dict[str, str] | None = None) -> str:
    if ".ps1" in script:
        shell = shutil.which("pwsh")
        if shell is None:
            pytest.skip("pwsh unavailable")
        command = [shell, "-NoProfile", "-Command"]
        source = f"$ErrorActionPreference = 'Stop'\n{_port_lookup(script)}\nWrite-Output $port"
    else:
        command = ["bash", "-c"]
        source = f'set -e\n{_port_lookup(script)}\necho "$PORT"'
    run = subprocess.run(
        [*command, source],
        capture_output=True,
        text=True,
        cwd=workdir,
        env=_clean_env(extra),
        check=False,
    )
    assert run.returncode == 0, run.stderr
    return run.stdout.strip()


@pytest.mark.parametrize("script", SCRIPTS)
@pytest.mark.parametrize("env_file", ENV_FILES)
def test_the_script_prints_the_published_port(script: str, env_file: str, tmp_path: Path) -> None:
    content, expected = ENV_FILES[env_file]
    (tmp_path / ".env").write_bytes(content.encode("utf-8"))
    assert _printed_port(script, tmp_path) == expected


@pytest.mark.parametrize("script", SCRIPTS)
def test_a_port_set_in_the_shell_wins_as_it_does_in_compose(script: str, tmp_path: Path) -> None:
    (tmp_path / ".env").write_text(FRESH, encoding="utf-8")
    assert _printed_port(script, tmp_path, {PORT_KEY: "8700"}) == "8700"


@pytest.mark.skipif(shutil.which("docker") is None, reason="docker CLI unavailable")
@pytest.mark.parametrize("env_file", ENV_FILES)
def test_compose_publishes_the_expected_port(env_file: str, tmp_path: Path) -> None:
    """The expected values above are Compose's, not an assumption about it."""
    content, expected = ENV_FILES[env_file]
    dotenv = tmp_path / ".env"
    dotenv.write_bytes(content.encode("utf-8"))
    run = subprocess.run(
        ["docker", "compose", "--env-file", str(dotenv), "-f", str(COMPOSE), "config"],
        capture_output=True,
        text=True,
        cwd=tmp_path,
        env=_clean_env(),
        check=False,
    )
    assert run.returncode == 0, run.stderr
    assert re.findall(r'published: "(\d+)"', run.stdout) == [expected]
