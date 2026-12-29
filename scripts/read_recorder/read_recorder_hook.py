"""The audit hook of the read recorder (#4294), standard library only.

It also runs in the child processes of a test, whose Python may have no
pytest; ``read_recorder.py`` is the pytest side and says what is recorded.
"""

from __future__ import annotations

import atexit
import json
import os
import sys
import uuid
from pathlib import Path
from typing import Any

ROOT_VARIABLE = "EXTERNAL_READS_ROOT"
OUT_VARIABLE = "EXTERNAL_READS_OUT"
TEST_VARIABLE = "EXTERNAL_READS_TEST"
"""The running test file; in the environment, so a child process inherits it."""

collected: set[str] = set()
"""The test files this process collected; empty in a child process."""

_reads: set[tuple[str, str]] = set()
_copying: set[str] = set()


def _absolute(path: Any) -> str:
    """The path of an audit event; empty when it names no file."""
    try:
        return os.path.abspath(os.fsdecode(path))
    except (OSError, TypeError, ValueError):
        return ""


def _record_open(prefix: str, event: str, args: tuple[Any, ...]) -> None:
    """Keep a read-only open below ``prefix``; an audit hook must not raise.

    ``shutil`` announces a copy right before it opens the source: that one
    open looks at no content and is left out.
    """
    if event == "shutil.copyfile":
        _copying.add(_absolute(args[0]))
        return
    if event != "open" or isinstance(args[0], int):
        return
    path, _, flags = args
    if (flags or 0) & os.O_ACCMODE != os.O_RDONLY:
        return
    absolute = _absolute(path)
    if absolute in _copying:
        _copying.discard(absolute)
        return
    if absolute.startswith(prefix):
        _reads.add((os.environ.get(TEST_VARIABLE, ""), absolute[len(prefix) :]))


def _write(out: Path) -> None:
    """One file per process, written at its exit."""
    recording = {"collected": sorted(collected), "reads": sorted(_reads)}
    if any(recording.values()):
        out.mkdir(parents=True, exist_ok=True)
        text = json.dumps(recording)
        (out / f"{uuid.uuid4().hex}.json").write_text(text, encoding="utf-8")


def install() -> None:
    """Start recording when root and target are set; otherwise do nothing."""
    root, out = os.environ.get(ROOT_VARIABLE), os.environ.get(OUT_VARIABLE)
    if not root or not out:
        return
    prefix = os.path.join(os.path.abspath(root), "")
    sys.addaudithook(lambda event, args: _record_open(prefix, event, args))
    atexit.register(_write, Path(os.path.abspath(out)))
