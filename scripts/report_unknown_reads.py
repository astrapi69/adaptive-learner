#!/usr/bin/env python3
"""Report the files a backend test opens and a pull request does not know (#4294).

``select_impacted_tests.py`` finds the reader of a changed file by the paths a
test spells. A path built in a way it does not see stays unknown until a green
pull request turns develop red (#4291). This compares the selection with what
the tests of one full run really opened (``read_recorder/``): each pair of a
test and a tracked file outside ``backend/`` and ``plugins/`` that the
selection does not know is a finding.

A night-shift report, not a merge gate (#575). Exit codes: 0 measured, with or
without findings (the workflow files them in one issue); 2 no measurement: no
recording, a test file that is missing from it, or no read outside
``backend/`` and ``plugins/`` at all. The recorder names its own limits.

Usage::

    python3 scripts/report_unknown_reads.py --recording /tmp/reads \\
        --body body.md --summary summary.json
"""

from __future__ import annotations

import argparse
import contextlib
import io
import json
import subprocess
import sys
from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path

from impacted_test_paths import PathIndex
from select_impacted_tests import select_for_pull_request

EXIT_FAIL_CLOSED = 2
MARKER = "<!-- unknown-reads-report (#4294) -->"
KNOWN_TO_THE_SELECTION = ("backend", "plugins")
"""testmon and the plugin area cover these; the comparison leaves them out."""

SHOWN_PER_TEST = 10

REMEDY = (
    "**What to do.** Spell the path in the test, as one string or as a "
    '`ROOT / "a" / "b"` chain, or teach `scripts/impacted_test_paths.py` the '
    "form it does not read. Then add the pair to "
    "`backend/tests/external_reads.json`."
)


class RecordingError(Exception):
    """The recording is no basis for a comparison."""


@dataclass
class Recording:
    """What one recorded run opened, limited to tracked files of interest."""

    collected: set[str]
    tests_by_path: dict[str, set[str]]
    without_test: set[str]


def tracked_files(repo: Path) -> set[str]:
    listing = subprocess.run(
        ["git", "ls-files", "-z"], cwd=repo, capture_output=True, text=True, check=True
    )
    return {path for path in listing.stdout.split("\0") if path}


def read_recording(directory: Path, tracked: Iterable[str]) -> Recording:
    """Merge the files of all processes of the run."""
    external = {path for path in tracked if path.split("/")[0] not in KNOWN_TO_THE_SELECTION}
    collected: set[str] = set()
    tests_by_path: dict[str, set[str]] = defaultdict(set)
    without_test: set[str] = set()
    for part in sorted(directory.glob("*.json")):
        recorded = json.loads(part.read_text(encoding="utf-8"))
        collected.update(recorded["collected"])
        for test, path in recorded["reads"]:
            if path not in external:
                continue
            if test:
                tests_by_path[path].add(test)
            else:
                without_test.add(path)
    return Recording(collected, dict(tests_by_path), without_test)


def require_complete(recording: Recording, tests_dir: Path) -> None:
    """Raise unless every test file was collected and something was read."""
    expected = {path.name for path in tests_dir.glob("test_*.py")}
    if not expected:
        raise RecordingError(f"no test file under {tests_dir}")
    missing = sorted(expected - recording.collected)
    if missing:
        raise RecordingError(
            f"{len(missing)} of {len(expected)} test files are not in the recording: {missing[:5]}"
        )
    if not recording.tests_by_path:
        raise RecordingError("the recording holds no read outside backend/ and plugins/")


def unknown_reads(recording: Recording, repo: Path) -> dict[str, list[str]]:
    """The paths each test opened without being selected for a change to them."""
    tests_dir, scripts_dir = repo / "backend" / "tests", repo / "scripts"
    index = PathIndex.build(tests_dir, scripts_dir)
    unknown: dict[str, list[str]] = defaultdict(list)
    for path, tests in sorted(recording.tests_by_path.items()):
        with contextlib.redirect_stderr(io.StringIO()):
            selected = select_for_pull_request(tests_dir, scripts_dir, [path], index)
        for test in tests - set(selected):
            unknown[test].append(path)
    return dict(sorted(unknown.items()))


def measured_line(recording: Recording, unknown: dict[str, list[str]]) -> str:
    pairs = sum(len(tests) for tests in recording.tests_by_path.values())
    return (
        f"{len(recording.collected)} test files recorded, "
        f"{len(recording.tests_by_path)} files outside backend/ and plugins/ opened in "
        f"{pairs} pairs, {sum(map(len, unknown.values()))} pairs unknown to the selection, "
        f"{len(recording.without_test)} files read outside any test"
    )


def render(recording: Recording, unknown: dict[str, list[str]]) -> str:
    lines = [f"Measured: {measured_line(recording, unknown)}.", ""]
    if not unknown:
        return "\n".join([*lines, "The selection knows every recorded read.", ""])
    lines += [
        "A pull request that changes one of these files does not run the test that "
        "opens it (`scripts/select_impacted_tests.py`), so it can merge green and turn "
        "develop red.",
        "",
    ]
    for test, paths in unknown.items():
        shown = ", ".join(f"`{path}`" for path in paths[:SHOWN_PER_TEST])
        more = f" and {len(paths) - SHOWN_PER_TEST} more" if len(paths) > SHOWN_PER_TEST else ""
        lines.append(f"- `{test}` ({len(paths)}): {shown}{more}")
    return "\n".join([*lines, "", REMEDY, ""])


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--recording", type=Path, required=True, help="EXTERNAL_READS_OUT")
    parser.add_argument("--repo", type=Path, default=Path("."))
    parser.add_argument("--body", type=Path, required=True, help="Markdown for the issue")
    parser.add_argument("--summary", type=Path, required=True, help="JSON with the pairs")
    args = parser.parse_args()
    try:
        recording = read_recording(args.recording, tracked_files(args.repo))
        require_complete(recording, args.repo / "backend" / "tests")
        unknown = unknown_reads(recording, args.repo)
    except (RecordingError, OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        print(f"no measurement: {error}", file=sys.stderr)
        return EXIT_FAIL_CLOSED
    args.body.write_text(f"{render(recording, unknown)}\n{MARKER}\n", encoding="utf-8")
    count = sum(map(len, unknown.values()))
    args.summary.write_text(
        json.dumps({"unknown": count, "tests": unknown}, indent=2), encoding="utf-8"
    )
    print(measured_line(recording, unknown))
    return 0


if __name__ == "__main__":
    sys.exit(main())
