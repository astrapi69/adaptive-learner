"""Who has taken an issue on the status board (#3889).

An agent takes an issue with the labels ``status:in-progress`` and
``agent:<name>`` and gives it back by removing them, at any time and without
a pull request. ``status_board.py`` shows the claim in BOARD.md "In progress"
and reads it back from the committed board, so its check can tell a changed
claim (no finding) from every other difference. Pure functions over labels
and text.
"""

from __future__ import annotations

import re

IN_PROGRESS_LABEL = "status:in-progress"
AGENT_LABEL_PREFIX = "agent:"
UNKNOWN_AGENT = "unknown"

IN_PROGRESS_SECTION_RE = re.compile(r"^## In progress\n(.*?)^---$", re.MULTILINE | re.DOTALL)
IN_PROGRESS_ROW_RE = re.compile(
    r"^\| ([^|]+) \| \[#(\d+)\]\([^)]*\) \| [^|]* \| ([^|]*) \|", re.MULTILINE
)
LABEL_ONLY_RE = re.compile(r"^<!-- by label only: (.*) -->$", re.MULTILINE)


def without_claims(labels: tuple[str, ...]) -> tuple[str, ...]:
    """Return ``labels`` without those that say that, or by whom, work is under way."""
    return tuple(
        label
        for label in labels
        if label != IN_PROGRESS_LABEL and not label.startswith(AGENT_LABEL_PREFIX)
    )


def agents_of(labels: tuple[str, ...]) -> tuple[str, ...]:
    """Return the names of every ``agent:<name>`` label, sorted."""
    return tuple(
        sorted(
            label.removeprefix(AGENT_LABEL_PREFIX)
            for label in labels
            if label.startswith(AGENT_LABEL_PREFIX)
        )
    )


def label_only_note(keys: list[str]) -> str:
    """Name the rows that only the label puts In progress, invisibly in the page.

    The table cannot tell them from the rows of an open pull request, and
    ``stated_claims`` has to: only the label may change without a finding.
    """
    return f"\n\n<!-- by label only: {', '.join(keys)} -->" if keys else ""


def stated_claims(board: str) -> dict[str, tuple[str, ...]]:
    """Read back which claim labels a written BOARD.md was rendered from."""
    section = IN_PROGRESS_SECTION_RE.search(board)
    if section is None:
        return {}
    note = LABEL_ONLY_RE.search(section.group(1))
    by_label = set(note.group(1).split(", ")) if note else set()
    claims = {}
    for repo, number, agents in IN_PROGRESS_ROW_RE.findall(section.group(1)):
        key = f"{repo}#{number}"
        names = [] if agents == UNKNOWN_AGENT else agents.split(", ")
        labels = [f"{AGENT_LABEL_PREFIX}{name}" for name in names]
        claims[key] = tuple(labels + ([IN_PROGRESS_LABEL] if key in by_label else []))
    return claims
