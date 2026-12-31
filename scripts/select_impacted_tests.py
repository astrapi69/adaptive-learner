#!/usr/bin/env python3
"""Name the backend tests a pull request needs beyond testmon (#3250, #4291).

``pytest --testmon`` builds its dependency graph from Python coverage of
``backend/app`` and ``backend/tests`` only. A change anywhere else selects no
test there, although backend tests drive scripts as subprocesses, load the
plugins through PluginForge, and read compose files, workflows, frontend
sources and help pages. CI ran such pushes with "no tests ran" (run
36006903648), and develop turned red after a green pull request (#4291).
This selects those tests by what their source names:

- a changed file outside ``backend/`` and ``plugins/``: the tests that name
  its path, directly or through a script they run (``impacted_test_paths.py``);
- a changed script, in addition (#3922): the tests naming it or a script that
  imports it, and the tests that spell only the ``scripts/`` directory. A
  script nothing names falls back to every test naming ``scripts/``;
- a change under ``plugins/``: every test that names a plugin.

Runs before the backend is installed, so it uses the standard library only.
Input is a file with every changed path, NUL-separated (``git diff
--name-only -z``). Prints one test file name per line; the counts go to
stderr. An empty answer is an answer: no backend test reads what changed. Any
exit other than 0 means "not computed", and the caller runs the full suite.

Usage::

    git diff --name-only --no-renames -z origin/develop...HEAD > changed
    python3 scripts/select_impacted_tests.py --changed-files changed
"""

from __future__ import annotations

import argparse
import functools
import re
import sys
from pathlib import Path

from impacted_test_paths import PathIndex

AREA_PATTERNS: dict[str, re.Pattern[str]] = {
    "scripts": re.compile(r"(?<![A-Za-z0-9_])scripts(?![A-Za-z0-9_])"),
    "plugins": re.compile(r"adaptive_learner_[a-z0-9_]+|(?<![A-Za-z0-9_])plugins(?![A-Za-z0-9_])"),
}

_AREAS_AND_BACKEND = ("backend", *AREA_PATTERNS)
SELF_TEST = "test_select_impacted_tests.py"  # it reads every script of the real tree


def select(tests_dir: Path, area: str) -> list[str]:
    """Test files under ``tests_dir`` whose source names the area."""
    pattern = AREA_PATTERNS[area]
    return sorted(
        path.as_posix()
        for path in tests_dir.glob("test_*.py")
        if pattern.search(path.read_text(encoding="utf-8"))
    )


@functools.cache
def _import_pattern(stem: str) -> re.Pattern[str]:
    """Matches a line that imports the script module ``stem``."""
    name = re.escape(stem)
    return re.compile(rf"(?m)^\s*(?:from\s+{name}\s+import\b|import\s+{name}\b)")


@functools.cache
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


def _of_area(area: str, files: list[str]) -> set[str]:
    """The names of an area's tests; an area no test names is a finding (#2083)."""
    if not files:
        raise ValueError(f"no test names {area}/ - refusing to run nothing")
    return {Path(test).name for test in files}


def select_for_pull_request(
    tests_dir: Path, scripts_dir: Path, changed: list[str], index: PathIndex | None = None
) -> list[str]:
    """File names of the tests testmon cannot select for these paths.

    A changed script counts by its exact path: a directory a script merely
    walks (``scripts/``) would pull in the tests of every script driving it.
    A caller asking for many paths passes the ``index`` it built once.

    Raises:
        ValueError: when a changed area is named by no test at all.
    """
    index = index or PathIndex.build(tests_dir, scripts_dir)
    tops = {Path(path).parts[0] for path in changed}
    outside = [path for path in changed if Path(path).parts[0] not in _AREAS_AND_BACKEND]
    selected = index.tests_for(outside)
    if "scripts" in tops:
        selected |= _of_area("scripts", select_for_changes(tests_dir, scripts_dir, changed))
        selected |= {SELF_TEST} & {test.name for test in tests_dir.glob("test_*.py")}
        for path in changed:
            selected |= index.tests_naming(path)
    if "plugins" in tops:
        selected |= _of_area("plugins", select(tests_dir, "plugins"))
    return sorted(selected)


def _read_changed(changed_file: Path) -> list[str]:
    changed = [path for path in changed_file.read_text(encoding="utf-8").split("\0") if path]
    if not changed:
        raise ValueError(f"{changed_file} names no changed path - refusing to guess")
    return changed


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument(
        "--changed-files",
        type=Path,
        required=True,
        help="file with every changed repo path, NUL-separated",
    )
    parser.add_argument("--tests-dir", type=Path, default=Path("backend/tests"))
    parser.add_argument("--scripts-dir", type=Path, default=Path("scripts"))
    args = parser.parse_args()
    if not any(args.tests_dir.glob("test_*.py")):
        print(f"no test file under {args.tests_dir} - nothing to select from", file=sys.stderr)
        return 1
    try:
        changed = _read_changed(args.changed_files)
        names = select_for_pull_request(args.tests_dir, args.scripts_dir, changed)
    except (OSError, ValueError, SyntaxError) as error:
        print(f"selection not computed: {error}", file=sys.stderr)
        return 1
    odd = [name for name in names if not re.fullmatch(r"test_\w+\.py", name, re.ASCII)]
    if odd:
        print(f"unexpected test file names {odd} - refusing to pass them on", file=sys.stderr)
        return 1
    print(f"{len(changed)} changed paths, {len(names)} test files read them", file=sys.stderr)
    if names:
        print("\n".join(names))
    return 0


if __name__ == "__main__":
    sys.exit(main())
