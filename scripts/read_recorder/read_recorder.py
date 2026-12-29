"""Record which repository files each backend test file opens (#4294).

A pytest plugin around ``sys.addaudithook``: every read-only ``open`` below
the repository root is written down with the test file that was running or
being collected. ``sitecustomize.py`` beside this file installs the same hook
in the Python processes a test starts, so the reads of a script that runs as a
subprocess count too. ``scripts/report_unknown_reads.py`` compares the
recording with what ``select_impacted_tests.py`` names.

Opt-in through the environment, never active in a normal run::

    cd backend
    EXTERNAL_READS_ROOT=$PWD/.. EXTERNAL_READS_OUT=/tmp/reads \\
        PYTHONPATH=../scripts/read_recorder poetry run pytest tests/ -p read_recorder

What it does not see: reads by programs other than Python (git, make, bash,
node), a child started with ``-I`` or with its own ``PYTHONPATH``, and a
directory that is only listed. A file that is only copied (``shutil``) does
not count, so what a test reads in its copy is not seen either. A file read once per process (a cached loader,
an imported script) counts for the first test that reads it. A read in a
session-wide conftest fixture belongs to no test and is only counted.
"""

from __future__ import annotations

import os
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

import pytest
from read_recorder_hook import TEST_VARIABLE, collected

_WIDER_THAN_A_FILE = ("session", "package")


@contextmanager
def _reading_for(test: str) -> Iterator[None]:
    """Attribute the reads inside the block to ``test``; empty means to none."""
    before = os.environ.get(TEST_VARIABLE, "")
    os.environ[TEST_VARIABLE] = test
    try:
        yield
    finally:
        os.environ[TEST_VARIABLE] = before


@pytest.hookimpl(wrapper=True)
def pytest_make_collect_report(collector: pytest.Collector) -> Iterator[None]:
    """A module constant reads its file while the module is collected."""
    if not isinstance(collector, pytest.Module):
        return (yield)
    collected.add(collector.path.name)
    with _reading_for(collector.path.name):
        return (yield)


@pytest.hookimpl(wrapper=True)
def pytest_runtest_protocol(item: pytest.Item) -> Iterator[None]:
    with _reading_for(item.path.name):
        return (yield)


@pytest.hookimpl(wrapper=True)
def pytest_fixture_setup(fixturedef: pytest.FixtureDef[Any]) -> Iterator[None]:
    """A session-wide fixture of a conftest runs for all tests, not for the first."""
    if fixturedef.scope not in _WIDER_THAN_A_FILE or fixturedef.baseid.endswith(".py"):
        return (yield)
    with _reading_for(""):
        return (yield)
