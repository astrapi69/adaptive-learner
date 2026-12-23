"""No package is installed twice unless the baseline already holds it (#3776).

A package present in two versions in ``frontend/bun.lock`` broke the editor
twice (``prosemirror-model``: #2227, #3704) and surfaced a third time only
because a lock diff was read by hand (``rolldown``, #3775). Nothing reported
it. This check reads the lock and fails in two stages (owner decision
2026-12-23 in #3776):

1. **Never twice.** A package matching ``NEVER_TWICE`` (editor, React, i18n,
   Dexie, the Radix UI kit) shares state with its own second copy; any second
   version fails, naming every version and what requests it. These names may
   not appear in the baseline.
2. **No new duplicates.** Every other package with more than one version is
   in ``frontend/.duplicate-packages-baseline.json``, name to number of
   versions. A package that becomes duplicated, or gains a further version,
   fails. The list only shrinks: a package that has fewer versions than the
   baseline says fails until ``--update-baseline`` lowers it, and that flag
   refuses to raise anything.

Usage::

    python3 scripts/check_duplicate_packages.py                    # the check
    python3 scripts/check_duplicate_packages.py --update-baseline  # bank a fall

Exit codes: 0 clean, 1 a finding, 2 cannot check (lock or baseline missing
or unreadable). Stdlib only, so it runs before any install.
"""

from __future__ import annotations

import argparse
import fnmatch
import json
import re
import sys
from collections.abc import Sequence
from dataclasses import dataclass, field
from pathlib import Path

CHECK = "duplicate-packages"
ISSUE = "#3776"
LOCK_REL = "frontend/bun.lock"
BASELINE_REL = "frontend/.duplicate-packages-baseline.json"
NEVER_TWICE = (
    "prosemirror-*",
    "@tiptap/*",
    "react",
    "react-dom",
    "i18next",
    "react-i18next",
    "dexie",
    "@radix-ui/*",
)
APP = "the app (frontend/package.json)"


class CannotCheck(Exception):
    """The lock or the baseline is missing or cannot be read."""


@dataclass
class Lock:
    """The packages of a ``bun.lock``: install path to name, version and dependencies."""

    packages: dict[str, tuple[str, str, set[str]]]
    root_dependencies: set[str]
    versions: dict[str, dict[str, list[str]]] = field(default_factory=dict)

    def __post_init__(self) -> None:
        for path, (name, version, _) in self.packages.items():
            self.versions.setdefault(name, {}).setdefault(version, []).append(path)


_TRAILING_COMMA = re.compile(r",(\s*[}\]])")


def _split_ident(ident: str) -> tuple[str, str]:
    """``("@tiptap/pm", "3.35.2")`` from ``"@tiptap/pm@3.35.2"``."""
    at = ident.rfind("@")
    if at <= 0:
        raise CannotCheck(f"package without a version: {ident!r}")
    return ident[:at], ident[at + 1 :]


def parse_lock(text: str) -> Lock:
    """Read a ``bun.lock`` (JSON with trailing commas)."""
    try:
        data = json.loads(_TRAILING_COMMA.sub(r"\1", text))
    except json.JSONDecodeError as exc:
        raise CannotCheck(f"{LOCK_REL} is not readable: {exc}") from exc
    raw = data.get("packages") if isinstance(data, dict) else None
    if not isinstance(raw, dict) or not raw:
        raise CannotCheck(f"{LOCK_REL} lists no packages")
    packages: dict[str, tuple[str, str, set[str]]] = {}
    for path, entry in raw.items():
        if not isinstance(entry, list) or not entry or not isinstance(entry[0], str):
            raise CannotCheck(f"{LOCK_REL}: entry {path!r} is not shaped as a package")
        name, version = _split_ident(entry[0])
        meta = next((item for item in entry[1:] if isinstance(item, dict)), {})
        deps = set(meta.get("dependencies", {})) | set(meta.get("optionalDependencies", {}))
        packages[path] = (name, version, deps)
    root = data.get("workspaces", {}).get("", {})
    root_deps = set(root.get("dependencies", {})) | set(root.get("devDependencies", {}))
    return Lock(packages, root_deps)


def _segments(path: str) -> list[str]:
    """The package names an install path is made of: ``a/@s/b/c`` is ``[a, @s/b, c]``."""
    parts, names = path.split("/"), []
    while parts:
        part = parts.pop(0)
        names.append(f"{part}/{parts.pop(0)}" if part.startswith("@") and parts else part)
    return names


def _resolve(lock: Lock, parent: str, name: str) -> str | None:
    """The install path ``name`` resolves to from ``parent``, as Node resolution walks up."""
    segments = _segments(parent)
    while True:
        candidate = "/".join([*segments, name])
        if candidate in lock.packages:
            return candidate
        if not segments:
            return None
        segments.pop()


def requesters(lock: Lock, name: str, version: str) -> list[str]:
    """The packages (and the app) whose dependency on ``name`` resolves to ``version``."""
    paths = set(lock.versions.get(name, {}).get(version, []))
    found = {APP} if name in lock.root_dependencies and name in paths else set()
    for parent, (parent_name, _, deps) in lock.packages.items():
        if name in deps and _resolve(lock, parent, name) in paths:
            found.add(parent_name)
    return sorted(found)


def never_twice(name: str) -> bool:
    """True for a package whose second copy breaks shared state."""
    return any(fnmatch.fnmatchcase(name, pattern) for pattern in NEVER_TWICE)


def _version_key(version: str) -> tuple[object, ...]:
    return tuple(int(part) if part.isdigit() else part for part in re.split(r"[.+-]", version))


def describe(lock: Lock, name: str) -> str:
    """``1.12.0 (requested by a, b), 1.12.7 (requested by c)``."""
    parts = []
    for version in sorted(lock.versions[name], key=_version_key):
        who = ", ".join(requesters(lock, name, version)) or "nothing found"
        parts.append(f"{version} (requested by {who})")
    return ", ".join(parts)


def duplicates(lock: Lock) -> dict[str, int]:
    """Every package name with more than one version, to its number of versions."""
    return {name: len(v) for name, v in sorted(lock.versions.items()) if len(v) > 1}


def load_baseline(path: Path) -> dict[str, int]:
    """Read the baseline: ``{"duplicates": {name: number of versions}}``."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise CannotCheck(f"{BASELINE_REL} is not readable: {exc}") from exc
    entries = data.get("duplicates") if isinstance(data, dict) else None
    if not isinstance(entries, dict) or not all(
        isinstance(count, int) and count > 1 for count in entries.values()
    ):
        raise CannotCheck(f"{BASELINE_REL}: no duplicates mapping of name to a count above 1")
    return entries


def findings(lock: Lock, baseline: dict[str, int]) -> list[str]:
    """What the lock breaks, against the baseline."""
    current = duplicates(lock)
    found = []
    for name in current:
        if never_twice(name):
            found.append(
                f"{name} is installed in {current[name]} versions and may be installed once: "
                f"{describe(lock, name)}. Dedupe it (an overrides entry in frontend/package.json) "
                f"({ISSUE})"
            )
        elif name not in baseline or current[name] > baseline[name]:
            was = baseline.get(name, 1)
            found.append(
                f"{name} is installed in {current[name]} versions, the baseline holds {was}: "
                f"{describe(lock, name)}. Dedupe it; the baseline only shrinks ({ISSUE})"
            )
    for name, count in sorted(baseline.items()):
        if never_twice(name):
            found.append(f"{BASELINE_REL} holds {name}, which may never be installed twice")
        elif current.get(name, 1) < count:
            found.append(
                f"{name} now has {current.get(name, 1)} versions, the baseline holds {count}: "
                "lower it with `python3 scripts/check_duplicate_packages.py --update-baseline`"
            )
    return found


def write_baseline(path: Path, entries: dict[str, int]) -> None:
    """Write the baseline, sorted, with what it is for."""
    data = {
        "_about": (
            "Packages installed in more than one version, to their number of versions. "
            "Checked by scripts/check_duplicate_packages.py (#3776); the list only shrinks."
        ),
        "duplicates": dict(sorted(entries.items())),
    }
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def _update(lock: Lock, path: Path) -> int:
    current = {name: n for name, n in duplicates(lock).items() if not never_twice(name)}
    baseline = load_baseline(path)
    grown = sorted(name for name, n in current.items() if n > baseline.get(name, 1))
    if grown:
        print(f"{CHECK}: the baseline only shrinks; these grew: {', '.join(grown)}")
        return 1
    write_baseline(path, current)
    print(f"{CHECK}: baseline {len(baseline)} -> {len(current)} packages")
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    """Run the check, or lower the baseline; see the module docstring."""
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("--root", type=Path, default=Path.cwd(), help="repository root")
    parser.add_argument("--update-baseline", action="store_true", help="lower the baseline")
    opts = parser.parse_args(argv)
    lock_path, baseline_path = opts.root / LOCK_REL, opts.root / BASELINE_REL
    try:
        try:
            lock = parse_lock(lock_path.read_text(encoding="utf-8"))
        except OSError as exc:
            raise CannotCheck(f"{LOCK_REL} is not readable: {exc}") from exc
        if opts.update_baseline:
            return _update(lock, baseline_path)
        result = findings(lock, load_baseline(baseline_path))
    except CannotCheck as exc:
        print(f"{CHECK}: FAIL-CLOSED: {exc}")
        return 2
    for finding in result:
        print(f"FAIL [{CHECK}] {finding}")
    print(
        f"{CHECK}: {len(lock.versions)} packages, {len(lock.packages)} installed copies, "
        f"{len(duplicates(lock))} in more than one version; never-twice patterns: "
        f"{', '.join(NEVER_TWICE)}"
    )
    return 1 if result else 0


if __name__ == "__main__":
    sys.exit(main())
