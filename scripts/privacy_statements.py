"""Every statement about data leaving the device is one the owner approved (#3830).

``verify_docs_privacy_promises.py`` (#3812, #3829) fails on phrasings known
to be false. A list of phrasings gives precision only: a false promise in new
words passes, and it did twice. This check turns the question around. It
finds every sentence that says anything about data being sent, uploaded,
transferred, stored, kept on the device or leaving it, about a server or a
third party, in the language the text is written in, and holds each one
against ``scripts/privacy_statements.yaml``:

* ``approved``: sentences the owner reviewed, each with the ``basis`` it
  rests on (a section of the privacy policy);
* ``unreviewed``: the sentences found when the check was introduced
  (2026-12-23), reviewed in batches. The list only shrinks: its length may
  not exceed ``unreviewed_ceiling``, and an entry the texts no longer contain
  fails until it is removed.

A sentence in neither list fails: it is a new statement nobody has approved.

Scope (owner decision 2026-12-23, #3830 option 3): the surfaces that address
the learner. ``sources()`` and ``HELP_SECTIONS`` name what is read;
``EXCLUDED`` names, with the reason, what is not. What makes a sentence a
statement is ``privacy_lexicon.py``.

Keys are the sentence text with Markdown markup, link targets and runs of
whitespace normalised, so rewrapping a paragraph or moving a link keeps the
key, while any change of wording makes it a new statement. Stdlib and PyYAML.

Usage::

    python3 scripts/privacy_statements.py --list unreviewed   # review list with places
    python3 scripts/privacy_statements.py --list unknown      # what fails, with places
    python3 scripts/privacy_statements.py --prune             # drop entries no text holds
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from collections.abc import Iterator, Sequence
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Protocol

import yaml
from privacy_lexicon import LEXICONS, is_statement, markdown_prose, normalize, split_sentences

CHECK = "privacy-statements"
ISSUE = "#3830"
ALLOWLIST_REL = "scripts/privacy_statements.yaml"

# --- what is read --------------------------------------------------------------

HELP_SECTIONS = (
    "index.md",
    "user-guide/",
    "legal/",
    "features/",
    "content-creation/",
    "install/",
    "concept/",
)
EXCLUDED = {
    "docs/help/<lang>/developer/, api/, architecture/": (
        "contributor documentation: 'server' and 'stored' describe the architecture, "
        "they promise the learner nothing"
    ),
    "docs/help/<lang>/changelog.md and the historical docs": (
        "records of what was true when they were written (as in privacy-promises)"
    ),
    "docs/** outside docs/help": "development, policy and audit documents, not shipped to learners",
    "frontend/src/data/i18n/**/*.json, frontend/src/data/help/*.json": (
        "generated copies of the backend catalogs and glossary, held equal by the i18n and "
        "help sync tests"
    ),
    "frontend/src/**/*.ts(x) t() fallbacks": (
        "English fallbacks of catalog keys; the English catalog is read"
    ),
    "root Markdown other than README.md and README-de.md": (
        "CONTRIBUTING, SECURITY, DONATE, CLAUDE, STATUS, BOARD address contributors"
    ),
}

# --- surfaces -------------------------------------------------------------------


@dataclass(frozen=True)
class Source:
    """One file to read: its surface, its language, and whether it is Markdown or YAML."""

    surface: str
    lang: str
    path: Path
    kind: str  # "markdown", "catalog", "glossary"


def _help_pages(repo: Path) -> list[Source]:
    sources = []
    for lang_dir in sorted((repo / "docs/help").iterdir()):
        if lang_dir.name not in LEXICONS or not lang_dir.is_dir():
            continue
        for path in sorted(lang_dir.rglob("*.md")):
            rel = path.relative_to(lang_dir).as_posix()
            if rel == "index.md" or any(
                section.endswith("/") and rel.startswith(section) for section in HELP_SECTIONS
            ):
                sources.append(Source("help pages", lang_dir.name, path, "markdown"))
    return sources


def sources(repo: Path) -> dict[str, list[Source]]:
    """Every file read, per surface; an empty surface is a FAIL (#2287)."""
    catalogs = [
        Source("catalogs", path.stem, path, "catalog")
        for path in sorted((repo / "backend/config/i18n").glob("*.yaml"))
        if path.stem in LEXICONS
    ]
    glossary = [
        Source("glossary", path.name.split(".")[-2], path, "glossary")
        for path in sorted((repo / "backend/config/help").glob("*.yaml"))
        if path.name.split(".")[-2] in LEXICONS
    ]
    readmes = [
        Source("READMEs", lang, repo / name, "markdown")
        for name, lang in (("README.md", "en"), ("README-de.md", "de"))
        if (repo / name).is_file()
    ]
    return {
        "catalogs": catalogs,
        "glossary": glossary,
        "help pages": _help_pages(repo),
        "READMEs": readmes,
    }


def _leaves(node: Any, path: str = "") -> Iterator[tuple[str, str]]:
    """``(key path, string)`` for every string leaf of a parsed YAML document."""
    if isinstance(node, dict):
        for key, value in node.items():
            yield from _leaves(value, f"{path}.{key}" if path else str(key))
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from _leaves(value, f"{path}[{index}]")
    elif isinstance(node, str):
        yield path, node


_GLOSSARY_SKIP = re.compile(r"(?:^|\.)(?:key|category|language|docs_slug|related\[\d+\])$")


def _units(source: Source) -> Iterator[tuple[str, str, bool]]:
    """``(place suffix, text, is_markdown)`` for the readable units of one source."""
    text = source.path.read_text(encoding="utf-8")
    if source.kind == "markdown":
        yield "", text, True
        return
    for key, value in _leaves(yaml.safe_load(text)):
        if source.kind == "glossary" and _GLOSSARY_SKIP.search(key):
            continue
        yield f" {key}", value, source.kind == "glossary"


@dataclass
class Found:
    """One statement: its language, its key, and every place it occurs."""

    lang: str
    key: str
    places: list[str] = field(default_factory=list)


def find_statements(repo: Path) -> tuple[dict[tuple[str, str], Found], dict[str, int]]:
    """Every statement in scope, keyed ``(lang, key)``, and the file count per surface."""
    found: dict[tuple[str, str], Found] = {}
    counts: dict[str, int] = {}
    for surface, items in sources(repo).items():
        counts[surface] = len(items)
        for source in items:
            rel = source.path.relative_to(repo).as_posix()
            for suffix, text, markdown in _units(source):
                prose = markdown_prose(text) if markdown else text
                for line, sentence in split_sentences(prose):
                    if not is_statement(sentence, source.lang):
                        continue
                    key = normalize(sentence)
                    if not key:
                        continue
                    place = f"{rel}:{line}" if source.kind == "markdown" else f"{rel}{suffix}"
                    entry = found.setdefault((source.lang, key), Found(source.lang, key))
                    entry.places.append(place)
    return found, counts


# --- the allowlist --------------------------------------------------------------


class AllowlistError(Exception):
    """The allowlist is missing or cannot be used."""


@dataclass
class Allowlist:
    """The approved and the unreviewed statements, per language."""

    ceiling: int
    approved: dict[tuple[str, str], str]
    unreviewed: set[tuple[str, str]]
    duplicates: list[tuple[str, str]]
    missing_basis: list[tuple[str, str]]


def load_allowlist(path: Path) -> Allowlist:
    """Read ``scripts/privacy_statements.yaml``.

    Raises:
        AllowlistError: the file is missing, unreadable or not shaped as documented.
    """
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except (OSError, yaml.YAMLError) as exc:
        raise AllowlistError(f"cannot read {path.name}: {exc}") from exc
    if not isinstance(data, dict) or not isinstance(data.get("unreviewed_ceiling"), int):
        raise AllowlistError(f"{path.name}: no integer unreviewed_ceiling")
    languages = data.get("statements")
    if not isinstance(languages, dict):
        raise AllowlistError(f"{path.name}: no statements mapping")
    approved: dict[tuple[str, str], str] = {}
    unreviewed: set[tuple[str, str]] = set()
    duplicates: list[tuple[str, str]] = []
    missing_basis: list[tuple[str, str]] = []
    for lang, lists in languages.items():
        if lang not in LEXICONS or not isinstance(lists, dict):
            raise AllowlistError(f"{path.name}: statements.{lang} is not a known language")
        for item in lists.get("approved") or []:
            if not isinstance(item, dict) or not isinstance(item.get("text"), str):
                raise AllowlistError(f"{path.name}: statements.{lang}.approved holds a non-entry")
            entry = (lang, item["text"])
            if entry in approved:
                duplicates.append(entry)
            basis = item.get("basis")
            if not isinstance(basis, str) or not basis.strip():
                missing_basis.append(entry)
            approved[entry] = basis or ""
        for text in lists.get("unreviewed") or []:
            if not isinstance(text, str):
                raise AllowlistError(
                    f"{path.name}: statements.{lang}.unreviewed holds a non-string"
                )
            entry = (lang, text)
            if entry in unreviewed or entry in approved:
                duplicates.append(entry)
            unreviewed.add(entry)
    return Allowlist(data["unreviewed_ceiling"], approved, unreviewed, duplicates, missing_basis)


@dataclass
class Verdict:
    """What the comparison of the texts with the allowlist found."""

    unknown: list[Found]
    stale: list[tuple[str, str, str]]  # (lang, text, list name)
    over_ceiling: int
    problems: list[str]


def compare(found: dict[tuple[str, str], Found], allowlist: Allowlist) -> Verdict:
    """Statements in neither list, entries no text holds, and a grown unreviewed list."""
    unknown = [
        entry
        for key, entry in sorted(found.items())
        if key not in allowlist.approved and key not in allowlist.unreviewed
    ]
    stale = [
        (lang, text, "approved")
        for lang, text in sorted(allowlist.approved)
        if (lang, text) not in found
    ]
    stale += [
        (lang, text, "unreviewed")
        for lang, text in sorted(allowlist.unreviewed)
        if (lang, text) not in found
    ]
    problems = [f'duplicate entry ({lang}): "{text}"' for lang, text in allowlist.duplicates]
    problems += [
        f'approved without a basis ({lang}): "{text}"' for lang, text in allowlist.missing_basis
    ]
    over = max(0, len(allowlist.unreviewed) - allowlist.ceiling)
    return Verdict(unknown, stale, over, problems)


_HEADER = """\
# Statements about the learner's data in the texts the learner reads (#3830).
#
# Checked by scripts/privacy_statements.py, which says what counts as a
# statement and which texts it reads. A statement in neither list fails.
#
# - approved: reviewed by the owner. An entry moves here from unreviewed, by
#   hand and only on the owner's word, with the basis it rests on (the
#   section of the privacy policy that makes it true).
# - unreviewed: the statements found on 2026-12-23, when the check began.
#   This list only shrinks: unreviewed_ceiling caps its length, and
#   `python3 scripts/privacy_statements.py --prune` drops entries no text
#   holds any more and lowers the ceiling with them.
#
# Keys are the sentence with Markdown markup, link targets and whitespace
# normalised: rewrapping keeps an entry, any change of wording does not.
"""


def write_allowlist(
    path: Path, approved: dict[tuple[str, str], str], unreviewed: set[tuple[str, str]]
) -> None:
    """Write the allowlist sorted by language and text, with the ceiling at its length."""
    statements: dict[str, dict[str, list[Any]]] = {}
    for lang in sorted({lang for lang, _ in approved} | {lang for lang, _ in unreviewed}):
        statements[lang] = {
            "approved": [
                {"text": text, "basis": basis}
                for (entry_lang, text), basis in sorted(approved.items())
                if entry_lang == lang
            ],
            "unreviewed": sorted(text for entry_lang, text in unreviewed if entry_lang == lang),
        }
    body = yaml.safe_dump(
        {"unreviewed_ceiling": len(unreviewed), "statements": statements},
        allow_unicode=True,
        sort_keys=False,
        width=10**9,
    )
    path.write_text(_HEADER + "\n" + body, encoding="utf-8")


# --- the check ------------------------------------------------------------------


class _Report(Protocol):
    def fail(self, check: str, message: str, fixed: bool = False) -> None: ...

    def note(self, message: str) -> None: ...


def _report_verdict(report: _Report, verdict: Verdict) -> None:
    for entry in verdict.unknown:
        report.fail(
            CHECK,
            f"{entry.places[0]}: a statement about the learner's data ({entry.lang}) that "
            f'{ALLOWLIST_REL} does not hold: "{entry.key}". Reword it to an approved statement, '
            f"or add it under approved with its basis on the owner's word ({ISSUE})",
        )
    for lang, text, name in verdict.stale:
        report.fail(
            CHECK,
            f'{ALLOWLIST_REL}: no text holds the {name} entry ({lang}) "{text}" any more; '
            "run `python3 scripts/privacy_statements.py --prune`",
        )
    if verdict.over_ceiling:
        report.fail(
            CHECK,
            f"{ALLOWLIST_REL}: {verdict.over_ceiling} unreviewed entries over "
            "unreviewed_ceiling; the unreviewed list only shrinks, a new statement goes "
            f"under approved ({ISSUE})",
        )
    for problem in verdict.problems:
        report.fail(CHECK, f"{ALLOWLIST_REL}: {problem}")


def check_privacy_statements(report: _Report, repo: Path) -> None:
    """FAIL on a statement about the learner's data that the allowlist does not hold."""
    try:
        found, counts = find_statements(repo)
        allowlist = load_allowlist(repo / ALLOWLIST_REL)
    except (OSError, yaml.YAMLError, AllowlistError) as exc:
        report.fail(CHECK, f"cannot check: {exc} (basis missing; #2287)")
        return
    for surface, count in counts.items():
        if not count:
            report.fail(CHECK, f"{surface}: no files found to check (basis missing; #2287)")
    if not found:
        report.fail(
            CHECK, f"no statement found in {sum(counts.values())} files: the detector reads nothing"
        )
    _report_verdict(report, compare(found, allowlist))
    files = ", ".join(f"{surface} {count}" for surface, count in counts.items())
    report.note(
        f"{CHECK}: {len(found)} statements in {sum(counts.values())} files ({files}); "
        f"allowlist: {len(allowlist.approved)} approved, {len(allowlist.unreviewed)} "
        f"unreviewed (ceiling {allowlist.ceiling}); out of scope: {', '.join(EXCLUDED)}"
    )


# --- command line ---------------------------------------------------------------


class _PrintReport:
    def __init__(self) -> None:
        self.failed = 0

    def fail(self, check: str, message: str, fixed: bool = False) -> None:
        self.failed += 1
        print(f"FAIL [{check}] {message}")

    def note(self, message: str) -> None:
        print(message)


def _git_root() -> Path | None:
    """The repo root from the working directory, never from ``__file__`` (worktrees)."""
    out = subprocess.run(
        ["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=False
    )
    return Path(out.stdout.strip()) if out.returncode == 0 else None


def _list(found: dict[tuple[str, str], Found], allowlist: Allowlist, which: str) -> None:
    if which == "unknown":
        entries = compare(found, allowlist).unknown
    else:
        entries = [found[key] for key in sorted(allowlist.unreviewed) if key in found]
    for entry in entries:
        print(f'[{entry.lang}] "{entry.key}"')
        for place in entry.places:
            print(f"    {place}")
    print(f"{len(entries)} {which} statements")


def main(argv: Sequence[str] | None = None) -> int:
    """Check, list, prune, or seed the allowlist; exit 1 on a finding, 2 when it cannot check."""
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--list", choices=("unreviewed", "unknown"))
    action.add_argument("--prune", action="store_true", help="drop entries no text holds")
    action.add_argument("--seed", action="store_true", help="write a new allowlist, all unreviewed")
    parser.add_argument("--root", type=Path, help="repository root (default: git top level)")
    opts = parser.parse_args(argv)
    repo = opts.root or _git_root()
    if repo is None:
        print(f"{CHECK}: FAIL-CLOSED: not inside a git checkout and no --root given")
        return 2
    path = repo / ALLOWLIST_REL
    if opts.seed:
        if path.exists():
            print(f"{CHECK}: {ALLOWLIST_REL} exists; --seed only starts a new list")
            return 1
        write_allowlist(path, {}, set(find_statements(repo)[0]))
        return 0
    if not opts.list and not opts.prune:
        report = _PrintReport()
        check_privacy_statements(report, repo)
        return 1 if report.failed else 0
    found, _ = find_statements(repo)
    allowlist = load_allowlist(path)
    if opts.list:
        _list(found, allowlist, opts.list)
        return 0
    approved = {key: basis for key, basis in allowlist.approved.items() if key in found}
    write_allowlist(path, approved, {key for key in allowlist.unreviewed if key in found})
    return 0


if __name__ == "__main__":
    sys.exit(main())
