#!/usr/bin/env python3
"""Name the backend tests that exercise scripts/ or plugins/ (#3250).

``pytest --testmon`` builds its dependency graph from Python coverage of
``backend/app`` and ``backend/tests`` only, so a PR that changes a file
under ``scripts/`` or ``plugins/`` selects no test on a selective run,
although backend tests drive those scripts as subprocesses and load the
plugins through PluginForge. CI ran such pushes with "no tests ran" (run
36006903648). This selects those tests by what their source names, the
way testmon never can: a test that reaches into ``scripts/`` spells the
directory (``REPO / "scripts"``, ``../scripts/x.py``), a test that loads
a plugin imports ``adaptive_learner_<name>`` or spells ``plugins/``.

Given the changed paths (``--changed-json``, the JSON list the CI step
gets from ``dorny/paths-filter``), the scripts area narrows to the changed
scripts (#3922): the tests naming a changed script, by file name
(``status_board.py``, ``check-css-size.sh``) or as an imported module
(``import status_board``); the tests of every script that imports a
changed one, transitively; and the tests that spell only the directory,
which no change can be matched against. A changed script that neither it
nor any importer is named by a test falls back to every test naming
``scripts/`` and says so: over-selection stays the safe side.

Prints one test path per line on stdout; the counts go to stderr. Exits 1
when an area selects nothing (fail closed, #2083): a change to an area no
test names is a finding, not a pass.

Usage::

    python3 scripts/select_impacted_tests.py scripts
    python3 scripts/select_impacted_tests.py scripts --changed-json '["scripts/x.py"]'
    python3 scripts/select_impacted_tests.py scripts plugins --tests-dir backend/tests
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

AREA_PATTERNS: dict[str, re.Pattern[str]] = {
    "scripts": re.compile(r"(?<![A-Za-z0-9_])scripts(?![A-Za-z0-9_])"),
    "plugins": re.compile(r"adaptive_learner_[a-z0-9_]+|(?<![A-Za-z0-9_])plugins(?![A-Za-z0-9_])"),
}


def select(tests_dir: Path, area: str) -> list[str]:
    """Test files under ``tests_dir`` whose source names the area."""
    pattern = AREA_PATTERNS[area]
    return sorted(
        path.as_posix()
        for path in tests_dir.glob("test_*.py")
        if pattern.search(path.read_text(encoding="utf-8"))
    )


def _import_pattern(stem: str) -> re.Pattern[str]:
    """Matches a line that imports the script module ``stem``."""
    name = re.escape(stem)
    return re.compile(rf"(?m)^\s*(?:from\s+{name}\s+import\b|import\s+{name}\b)")


def names_script(source: str, script: Path) -> bool:
    """True when ``source`` names ``script`` by file name or imports it.

    Example::

        names_script('SCRIPT = REPO / "scripts" / "a.py"', Path("scripts/a.py"))  # True
    """
    file_name = re.escape(script.name)
    if re.search(rf"(?<![A-Za-z0-9_.-]){file_name}(?![A-Za-z0-9_])", source):
        return True
    return script.suffix == ".py" and _import_pattern(script.stem).search(source) is not None


def _script_files(scripts_dir: Path) -> list[Path]:
    return sorted(
        path
        for path in scripts_dir.rglob("*")
        if path.is_file() and "__pycache__" not in path.parts
    )


def affected_scripts(changed: list[Path], scripts_dir: Path) -> list[Path]:
    """The changed scripts plus every script importing one, transitively."""
    modules = {path: path.read_text(encoding="utf-8") for path in scripts_dir.rglob("*.py")}
    seen: set[Path] = set()
    queue = list(changed)
    while queue:
        script = queue.pop()
        if script in seen:
            continue
        seen.add(script)
        if script.suffix != ".py":
            continue
        pattern = _import_pattern(script.stem)
        queue.extend(
            path for path, text in modules.items() if path != script and pattern.search(text)
        )
    return sorted(seen)


def select_for_changes(tests_dir: Path, scripts_dir: Path, changed: list[str]) -> list[str]:
    """The tests a change to the given ``scripts/`` paths needs (#3922)."""
    area_files = select(tests_dir, "scripts")
    sources = {test: Path(test).read_text(encoding="utf-8") for test in area_files}
    all_scripts = _script_files(scripts_dir)
    directory_only = [
        test for test in area_files if not any(names_script(sources[test], s) for s in all_scripts)
    ]
    changed_scripts = [
        scripts_dir.parent / path for path in changed if Path(path).parts[:1] == ("scripts",)
    ]
    if not changed_scripts:
        print(
            "no changed path under scripts/ given - selecting every test naming scripts/",
            file=sys.stderr,
        )
        return area_files
    selected = set(directory_only)
    for script in affected_scripts(changed_scripts, scripts_dir):
        selected.update(test for test in area_files if names_script(sources[test], script))
    for script in changed_scripts:
        covering = affected_scripts([script], scripts_dir)
        if not any(names_script(sources[t], s) for t in area_files for s in covering):
            rel = script.relative_to(scripts_dir.parent).as_posix()
            print(
                f"no test names {rel} or a script importing it - "
                "selecting every test naming scripts/",
                file=sys.stderr,
            )
            return area_files
    print(
        f"{len(directory_only)} of them name only the scripts/ directory and always run",
        file=sys.stderr,
    )
    return sorted(selected)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("areas", nargs="+", choices=sorted(AREA_PATTERNS))
    parser.add_argument("--tests-dir", default="tests", help="the backend tests directory")
    parser.add_argument(
        "--scripts-dir",
        help="the scripts directory (default: scripts/ beside the tests' backend/)",
    )
    parser.add_argument(
        "--changed-json",
        help="JSON list of the changed repo paths; narrows the scripts area (#3922)",
    )
    args = parser.parse_args()
    tests_dir = Path(args.tests_dir)
    if not tests_dir.is_dir():
        print(f"{tests_dir} is not a directory - nothing to select from", file=sys.stderr)
        return 1
    changed: list[str] | None = None
    if args.changed_json is not None and args.changed_json.strip():
        try:
            changed = json.loads(args.changed_json)
        except json.JSONDecodeError as error:
            print(f"--changed-json is not JSON ({error}) - refusing to guess", file=sys.stderr)
            return 1
        if not isinstance(changed, list) or not all(isinstance(p, str) for p in changed):
            print("--changed-json must be a list of paths - refusing to guess", file=sys.stderr)
            return 1
    scripts_dir = (
        Path(args.scripts_dir) if args.scripts_dir else tests_dir.resolve().parents[1] / "scripts"
    )
    selected: list[str] = []
    for area in dict.fromkeys(args.areas):
        if area == "scripts" and changed is not None:
            files = select_for_changes(tests_dir, scripts_dir, changed)
        else:
            files = select(tests_dir, area)
        print(f"impacted tests: {len(files)} files name {area}/", file=sys.stderr)
        if not files:
            print(
                f"no test under {tests_dir} names {area}/ - refusing to run nothing",
                file=sys.stderr,
            )
            return 1
        selected.extend(f for f in files if f not in selected)
    print("\n".join(selected))
    return 0


if __name__ == "__main__":
    sys.exit(main())
