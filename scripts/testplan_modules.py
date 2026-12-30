#!/usr/bin/env python3
"""Case and suite IDs of the modular manual test plan files (#4056).

Since the split (#4037) the main DE/EN pair that ``testplan_ids.py`` reads is
an index; its case and suite IDs live in the module pairs
``docs/manual-tests/<group>/<name>.md`` and ``<name>-en.md``. There one table
row ``| TC-NNNN | ... |`` defines a case and one heading ``### TS-NNNN ...`` a
suite; an ID anywhere else (prose, a quote, a heading's tail) is a mention. A
placeholder ``TC-XXXX`` / ``TS-XXXX`` marks a new case or suite for
``--assign``. The template folder is not a plan.

The folder ``automated`` holds the cases that a running test covers in full
(#4357). Each row names its tests as `` `path` :: `name` ``, joined by
``<br>``; a file or a name that is gone is a finding, so the page cannot
outlive the tests it points to. A heading there ends in the suite it takes its
cases from, ``### Title (TS-NNNN)``; a suite whose cases all moved lives on in
that heading alone.

``testplan_ids.check`` and ``testplan_ids.assign`` call this module when a plan
pair is such an index; it has no command line of its own. Stdlib only, like
``testplan_ids.py``.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

from testplan_ids import (
    _FENCE_RE,
    AssignOutcome,
    PlanSpec,
    Result,
    _check_register_bounds,
    _highest,
    _retired,
    format_id,
)

MODULES_REL = Path("docs") / "manual-tests"
_MODULE_SKIP_DIRS = frozenset({"templates"})
AUTOMATED_DIR = "automated"
_TEST_REF_RE = re.compile(r"`(?P<path>[^`]+)` :: `(?P<name>[^`]+)`")
_ROW_RE = re.compile(r"^\| (?P<prefix>[A-Z]+)-(?P<num>\d+|X+) \|")
_ID_HEADING_RE = re.compile(r"^(?P<hashes>#{1,6}) (?P<prefix>[A-Z]+)-(?P<num>\d+|X+)(?=\s|$)")
_AUTOMATED_SUITE_RE = re.compile(r"^#{1,6} .*\((?P<prefix>[A-Z]+)-(?P<num>\d+)\)\s*$")
_BOLD_ITEM_RE = re.compile(r"^\d+\. \*\*(?P<prefix>[A-Z]+)-(?P<num>\d+)\*\*")


@dataclass
class ModuleEntry:
    """One ID definition in a module file; ``number`` is None for a placeholder."""

    prefix: str
    number: int | None
    line_no: int

    @property
    def label(self) -> str:
        return f"{self.prefix}-{'XXXX' if self.number is None else f'{self.number:04d}'}"


@dataclass
class ModuleFile:
    path: Path
    lines: list[str]
    rows: list[ModuleEntry] = field(default_factory=list)
    suites: list[ModuleEntry] = field(default_factory=list)
    stray: list[ModuleEntry] = field(default_factory=list)


def parse_module(path: Path, text: str, spec: PlanSpec) -> ModuleFile:
    """Collect the row, suite-heading and misplaced case definitions of a module."""
    module = ModuleFile(path=path, lines=text.splitlines(keepends=True))
    fenced = False
    for line_no, line in enumerate(module.lines, start=1):
        if _FENCE_RE.match(line):
            fenced = not fenced
            continue
        if fenced:
            continue
        match = _ROW_RE.match(line) or _ID_HEADING_RE.match(line) or _BOLD_ITEM_RE.match(line)
        if match is None:
            continue
        number = None if match["num"].startswith("X") else int(match["num"])
        entry = ModuleEntry(match["prefix"], number, line_no)
        if match.re is _ROW_RE:
            module.rows.append(entry)
        elif match["prefix"] == spec.prefix:
            module.stray.append(entry)
        elif match.re is _ID_HEADING_RE:
            module.suites.append(entry)
    return module


def _module_pairs(root: Path, spec: PlanSpec) -> tuple[list[tuple[ModuleFile, ...]], list[str]]:
    """Every ``<name>.md`` / ``<name>-en.md`` pair under the module folders."""
    findings: list[str] = []
    pairs: list[tuple[ModuleFile, ...]] = []
    files = sorted(
        path
        for path in (root / MODULES_REL).glob("*/*.md")
        if path.parent.name not in _MODULE_SKIP_DIRS
    )
    names = {path.relative_to(root) for path in files}
    for path in files:
        rel = path.relative_to(root)
        if rel.name.endswith("-en.md"):
            if rel.with_name(rel.name[: -len("-en.md")] + ".md") not in names:
                findings.append(f"{rel} has no German twin")
            continue
        twin = rel.with_name(rel.stem + "-en.md")
        if twin not in names:
            findings.append(f"{rel} has no English twin {twin.name}")
            continue
        pairs.append(
            tuple(
                parse_module(r, (root / r).read_text(encoding="utf-8"), spec) for r in (rel, twin)
            )
        )
    return pairs, findings


def _check_module_entries(
    prefix: str,
    pairs: list[tuple[ModuleFile, ...]],
    attr: str,
    result: Result,
) -> tuple[dict[int, str], dict[int, str]]:
    """Each ID once per language, of this prefix, and DE and EN of a pair alike."""
    seen: tuple[dict[int, str], dict[int, str]] = ({}, {})
    for pair in pairs:
        numbers: list[set[int]] = []
        for side, module in enumerate(pair):
            mine: set[int] = set()
            for entry in getattr(module, attr):
                where = f"{module.path}:{entry.line_no}"
                if entry.prefix != prefix:
                    result.findings.append(
                        f"{where}: ID {entry.label} has the wrong prefix here (expected {prefix}-)"
                    )
                elif entry.number is None:
                    result.findings.append(
                        f"{where}: {entry.label} has no number yet - run scripts/testplan_ids.py "
                        "--assign"
                    )
                elif entry.number in seen[side]:
                    result.findings.append(
                        f"{where}: {entry.label} used twice (first at {seen[side][entry.number]})"
                    )
                else:
                    seen[side][entry.number] = where
                    mine.add(entry.number)
            numbers.append(mine)
        de, en = pair
        for number in sorted(numbers[0] - numbers[1]):
            result.findings.append(
                f"{format_id(prefix, number)} exists only in {de.path}, not in {en.path}"
            )
        for number in sorted(numbers[1] - numbers[0]):
            result.findings.append(
                f"{format_id(prefix, number)} exists only in {en.path}, not in {de.path}"
            )
    return seen


def _test_references(module: ModuleFile) -> dict[str, list[tuple[str, str]]]:
    """The (path, name) pairs each case row of an ``automated`` module names."""
    return {
        entry.label: [
            (match["path"], match["name"].replace("\\|", "|"))
            for match in _TEST_REF_RE.finditer(module.lines[entry.line_no - 1])
        ]
        for entry in module.rows
    }


def _check_test_references(root: Path, pairs: list[tuple[ModuleFile, ...]], result: Result) -> None:
    """Every case of an ``automated`` module names a test that is really there."""
    sources: dict[str, str | None] = {}
    checked = 0
    for de, en in (p for p in pairs if p[0].path.parent.name == AUTOMATED_DIR):
        de_refs, en_refs = _test_references(de), _test_references(en)
        for label, refs in de_refs.items():
            if not refs:
                result.findings.append(f"{de.path}: {label} names no test (`path` :: `name`)")
            if label in en_refs and en_refs[label] != refs:
                result.findings.append(f"{label} names different tests in {de.path} and {en.path}")
            for path, name in refs:
                if path not in sources:
                    file = root / path
                    sources[path] = file.read_text(encoding="utf-8") if file.is_file() else None
                source = sources[path]
                checked += 1
                if source is None:
                    result.findings.append(f"{de.path}: {label} names {path}, which is gone")
                elif name not in source:
                    result.findings.append(
                        f"{de.path}: {label} names the test '{name}', which is not in {path}"
                    )
    if checked:
        result.notes.append(
            f"testplan-ids automated cases: {checked} test reference(s) in {len(sources)} file(s)"
        )


def _automated_suites(pairs: list[tuple[ModuleFile, ...]], prefix: str, result: Result) -> set[int]:
    """The suites the headings of the ``automated`` modules name, alike in DE and EN."""
    present: set[int] = set()
    for pair in (p for p in pairs if p[0].path.parent.name == AUTOMATED_DIR):
        de, en = (
            {
                int(match["num"])
                for match in map(_AUTOMATED_SUITE_RE.match, module.lines)
                if match and match["prefix"] == prefix
            }
            for module in pair
        )
        for number in sorted(de ^ en):
            only = pair[0] if number in de else pair[1]
            result.findings.append(
                f"{format_id(prefix, number)} heads cases only in {only.path}, not in its twin"
            )
        present |= de | en
    return present


def check_modules(root: Path, spec: PlanSpec, register: dict[str, dict[str, object]]) -> Result:
    """Check the case and suite IDs of the module pairs that an index pair points to.

    Fails closed: no module pair, a module without a single case row or a file
    without its twin is a finding, never a quiet pass.
    """
    result = Result()
    pairs, problems = _module_pairs(root, spec)
    result.findings.extend(problems)
    if not pairs:
        result.findings.append(
            f"no module pair under {MODULES_REL}/*/ - the main plan is an index, so the "
            f"{spec.prefix}/{spec.suite_prefix} IDs cannot be checked (basis missing)"
        )
        return result
    for module in (m for pair in pairs for m in pair):
        if not module.rows:
            result.findings.append(
                f"{module.path} holds no '| {spec.prefix}-NNNN |' row - an empty module "
                "would pass vacuously (basis missing)"
            )
        for entry in module.stray:
            result.findings.append(
                f"{module.path}:{entry.line_no}: {entry.label} is defined outside a table "
                f"row - a case is one row '| {spec.prefix}-NNNN | ... |'"
            )
    _check_test_references(root, pairs, result)
    for prefix, attr in ((spec.prefix, "rows"), (spec.suite_prefix, "suites")):
        de_seen, en_seen = _check_module_entries(prefix, pairs, attr, result)
        present = set(de_seen) | set(en_seen)
        if prefix == spec.suite_prefix:
            present |= _automated_suites(pairs, prefix, result)
        _check_register_bounds(prefix, present, register, result)
        result.notes.append(
            f"testplan-ids {prefix} modules: {len(pairs)} pair(s), de {len(de_seen)} / "
            f"en {len(en_seen)} {attr}, {len(present)} distinct IDs, register highest "
            f"{format_id(prefix, _highest(register, prefix))}, "
            f"{len(_retired(register, prefix))} retired"
        )
    return result


def _number_placeholders(
    pair: tuple[ModuleFile, ...], attr: str, prefix: str, counter: list[int], out: AssignOutcome
) -> int:
    """Give the n-th placeholder of DE and of EN the same next free number."""
    slots = [[e for e in getattr(m, attr) if e.number is None and e.prefix == prefix] for m in pair]
    if len(slots[0]) != len(slots[1]):
        out.unresolved.append(
            f"{pair[0].path} has {len(slots[0])} and {pair[1].path} {len(slots[1])} "
            f"{prefix}-XXXX placeholder(s) - give them the same count, nothing assigned"
        )
        return 0
    for de_entry, en_entry in zip(*slots, strict=True):
        counter[0] += 1
        for module, entry in ((pair[0], de_entry), (pair[1], en_entry)):
            index = entry.line_no - 1
            module.lines[index] = module.lines[index].replace(
                f"{prefix}-XXXX", format_id(prefix, counter[0]), 1
            )
            entry.number = counter[0]
    return len(slots[0])


def assign_modules(
    root: Path, spec: PlanSpec, register: dict[str, dict[str, object]], out: AssignOutcome
) -> None:
    """Number the placeholder rows and suite headings of the module pairs.

    Gaps are not retired here: the check names an unretired gap, and a gap in
    the modules is far more often a dropped case (#4055) than a deleted one,
    so it is restored or retired by a human, not by the writer.
    """
    pairs, problems = _module_pairs(root, spec)
    if problems or not pairs:
        out.unresolved.extend(problems or [f"no module pair under {MODULES_REL}/*/"])
        return
    for prefix, attr in ((spec.prefix, "rows"), (spec.suite_prefix, "suites")):
        counter = [_highest(register, prefix)]
        count = sum(_number_placeholders(pair, attr, prefix, counter, out) for pair in pairs)
        if attr == "rows":
            out.assigned += count
        else:
            out.suites_assigned += count
        register[prefix]["highest"] = counter[0]
    for module in (m for pair in pairs for m in pair):
        (root / module.path).write_text("".join(module.lines), encoding="utf-8", newline="")
