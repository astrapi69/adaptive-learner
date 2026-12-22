"""The pinned Bun reads both lockfiles, asked of Bun itself (#3780).

``scripts/check_bun_reads_lockfiles.sh`` runs ``bun pm hash`` on each lock and
fails on the ones Bun refuses. These tests run the script as CI does, against
a stand-in ``bun`` that reads the ``lockfileVersion`` of the lock in its
working directory and accepts only the versions listed in ``FAKE_BUN_READS``.
What the real Bun reads is measured on every CI run by the script's own
self-test; here the script's logic is pinned: the cause in the message, the
fail-closed self-test, and the count of what it read.

The CI wiring is pinned too: the step sits in the required ``Frontend Tests``
job, after Bun is set up, with no ``if:``, so a pull request that changes only
``e2e/bun.lock`` is read as well.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "check_bun_reads_lockfiles.sh"
CI = REPO / ".github" / "workflows" / "ci.yml"
STEP_NAME = "The pinned Bun reads both lockfiles (#3780)"

FAKE_BUN = """#!/usr/bin/env bash
if [ "$1" = "--version" ]; then echo 1.4.2; exit 0; fi
if [ "$1" = "pm" ] && [ "$2" = "hash" ]; then
    v=$(grep -oE '"lockfileVersion":[[:space:]]*[0-9]+' bun.lock | grep -oE '[0-9]+$')
    case " $FAKE_BUN_READS " in
        *" $v "*) echo deadbeef; exit 0 ;;
    esac
    echo "error: UnknownLockfileVersion $v" >&2
    exit 1
fi
exit 3
"""

TOOLS = ("bash", "cat", "cp", "grep", "head", "mkdir", "mktemp", "rm", "sed", "tr", "env")


@pytest.fixture
def path_dir(tmp_path: Path) -> Path:
    """A PATH holding only the tools the script uses, plus the stand-in Bun."""
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    for tool in TOOLS:
        found = shutil.which(tool)
        assert found, f"{tool} is needed to run the script"
        (bin_dir / tool).symlink_to(found)
    bun = bin_dir / "bun"
    bun.write_text(FAKE_BUN, encoding="utf-8")
    bun.chmod(0o755)
    return bin_dir


def _project(root: Path, name: str, lockfile_version: int) -> Path:
    project = root / name
    project.mkdir()
    (project / "package.json").write_text('{"name": "%s"}\n' % name, encoding="utf-8")
    (project / "bun.lock").write_text(
        '{\n  "lockfileVersion": %d,\n  "workspaces": {},\n}\n' % lockfile_version,
        encoding="utf-8",
    )
    return project


def _run(path_dir: Path, reads: str, *dirs: Path | str) -> subprocess.CompletedProcess[str]:
    env = {"PATH": str(path_dir), "FAKE_BUN_READS": reads, "TMPDIR": str(path_dir.parent)}
    return subprocess.run(
        ["bash", str(SCRIPT), *map(str, dirs)],
        capture_output=True,
        text=True,
        env=env,
        check=False,
    )


def test_passes_and_names_every_lock_it_read(path_dir: Path, tmp_path: Path) -> None:
    front = _project(tmp_path, "frontend", 3)
    e2e = _project(tmp_path, "e2e", 2)

    result = _run(path_dir, "1 2 3", front, e2e)

    assert result.returncode == 0, result.stdout + result.stderr
    assert f"Bun 1.4.2 reads {front}/bun.lock (lockfileVersion 3)" in result.stdout
    assert f"Bun 1.4.2 reads {e2e}/bun.lock (lockfileVersion 2)" in result.stdout
    assert "checked 2 lockfile(s) with Bun 1.4.2" in result.stdout


def test_a_lock_bun_cannot_read_fails_with_its_cause(path_dir: Path, tmp_path: Path) -> None:
    front = _project(tmp_path, "frontend", 1)
    e2e = _project(tmp_path, "e2e", 3)

    # Bun 1.3 reads only lockfileVersion 1 (measured 2026-10-16).
    result = _run(path_dir, "1", front, e2e)

    lock = f"{e2e}/bun.lock"
    assert result.returncode == 1
    assert f"::error file={lock}::Bun 1.4.2 cannot read {lock} (lockfileVersion 3)" in result.stdout
    assert "UnknownLockfileVersion 3" in result.stdout
    assert f"Bun 1.4.2 reads {front}/bun.lock" in result.stdout


def test_fails_closed_when_bun_accepts_the_seeded_unreadable_lock(
    path_dir: Path, tmp_path: Path
) -> None:
    front = _project(tmp_path, "frontend", 3)

    result = _run(path_dir, "1 2 3 4", front)

    assert result.returncode == 2
    assert "accepted a lock with lockfileVersion 4" in result.stdout
    assert "checked" not in result.stdout


def test_fails_closed_when_bun_cannot_read_even_an_unchanged_copy(
    path_dir: Path, tmp_path: Path
) -> None:
    front = _project(tmp_path, "frontend", 3)

    result = _run(path_dir, "", front)

    assert result.returncode == 2
    assert "cannot read an unchanged copy" in result.stdout


@pytest.mark.parametrize(
    ("case", "expected"),
    [
        ("no directory given", "usage:"),
        ("bun not on PATH", "bun is not on PATH"),
    ],
    ids=["no-arguments", "no-bun"],
)
def test_cannot_run_is_exit_2(path_dir: Path, tmp_path: Path, case: str, expected: str) -> None:
    front = _project(tmp_path, "frontend", 3)
    if case == "bun not on PATH":
        (path_dir / "bun").unlink()
        result = _run(path_dir, "1 2 3", front)
    else:
        result = _run(path_dir, "1 2 3")

    assert result.returncode == 2
    assert expected in result.stdout + result.stderr


def test_a_missing_lock_fails(path_dir: Path, tmp_path: Path) -> None:
    front = _project(tmp_path, "frontend", 3)
    empty = tmp_path / "e2e"
    empty.mkdir()

    result = _run(path_dir, "1 2 3", front, empty)

    assert result.returncode == 1
    assert f"::error file={empty}/bun.lock::" in result.stdout


def _frontend_steps() -> list[dict[str, object]]:
    workflow = yaml.safe_load(CI.read_text(encoding="utf-8"))
    return workflow["jobs"]["frontend-tests"]["steps"]


def test_ci_runs_the_check_unconditionally_after_bun_is_set_up() -> None:
    steps = _frontend_steps()
    names = [str(step.get("name", step.get("uses", ""))) for step in steps]
    assert STEP_NAME in names, f"{STEP_NAME!r} is not a step of frontend-tests"
    index = names.index(STEP_NAME)
    step = steps[index]

    assert "if" not in step, "the lockfile check must run on every pull request"
    assert step["run"] == "bash scripts/check_bun_reads_lockfiles.sh frontend e2e"
    setup = next(
        i for i, s in enumerate(steps) if str(s.get("uses", "")).startswith("oven-sh/setup-bun@")
    )
    assert setup < index, "the check needs the pinned Bun, so it runs after setup-bun"
    assert (REPO / "frontend" / "bun.lock").is_file() and (REPO / "e2e" / "bun.lock").is_file()


def test_frontend_tests_is_a_required_check_name() -> None:
    workflow = yaml.safe_load(CI.read_text(encoding="utf-8"))
    assert workflow["jobs"]["frontend-tests"]["name"] == "Frontend Tests", (
        "branch protection requires the context 'Frontend Tests'; renaming the job "
        "would leave the lockfile check outside the required checks"
    )
