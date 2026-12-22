"""Backend layer boundaries, pinned by import scans (#4175, family rule DC-035).

The domain stays free of the web framework and the storage technology and
reaches each only through an adapter (architecture.md: services throw
domain errors and carry no HTTP concepts; routers reach the database only
through a repository, EXP-024). Without a test the clean state erodes one
import at a time, so two scans hold it:

- no module under ``backend/app/services`` imports ``fastapi`` or
  ``starlette``;
- no module under ``backend/app/routers`` imports ``sqlalchemy``, apart from
  the crossings in ``ROUTER_SQLALCHEMY_ALLOWED``. That list only shrinks:
  the scan must find exactly it, so a fixed crossing fails until its entry
  goes, and a new one fails until it is fixed.

Gate contract (quality-checks.md, #2083): the scan reports how many modules
it read and fails on fewer than a floor, so a moved or empty tree never
reads as clean; the detection is proven on seeded sources.
"""

from __future__ import annotations

import ast
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]

WEB_FRAMEWORK = frozenset({"fastapi", "starlette"})

ROUTER_SQLALCHEMY_ALLOWED: dict[str, str] = {
    "backend/app/routers/sync.py": (
        "the pairing endpoints take the request Session through Depends(get_db); "
        "they predate the repository pattern (EXP-024) and have no repository yet"
    ),
}


def imported_roots(source: str) -> set[str]:
    """Top-level package names a module imports; relative imports are skipped.

    Args:
        source: Python source text.

    Returns:
        The first dotted segment of every absolute ``import`` / ``from`` target.
    """
    roots: set[str] = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            roots.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            roots.add(node.module.split(".")[0])
    return roots


def _modules(tree: str, floor: int) -> list[Path]:
    """Every ``*.py`` under ``tree``; fails when fewer than ``floor`` are found."""
    files = sorted((REPO_ROOT / tree).rglob("*.py"))
    assert len(files) >= floor, f"only {len(files)} modules under {tree}; the scan cannot vouch"
    return files


def _importing(files: list[Path], packages: frozenset[str]) -> set[str]:
    return {
        path.relative_to(REPO_ROOT).as_posix()
        for path in files
        if imported_roots(path.read_text(encoding="utf-8")) & packages
    }


def test_services_import_no_web_framework() -> None:
    files = _modules("backend/app/services", floor=30)
    crossings = _importing(files, WEB_FRAMEWORK)
    assert crossings == set(), f"{len(files)} service modules scanned"


def test_routers_import_sqlalchemy_only_where_listed() -> None:
    files = _modules("backend/app/routers", floor=15)
    crossings = _importing(files, frozenset({"sqlalchemy"}))
    assert crossings == set(ROUTER_SQLALCHEMY_ALLOWED), (
        f"{len(files)} router modules scanned; a new crossing is fixed, "
        "a fixed one leaves ROUTER_SQLALCHEMY_ALLOWED"
    )


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ("import fastapi\n", {"fastapi"}),
        ("from starlette.requests import Request\n", {"starlette"}),
        ("from sqlalchemy.orm import Session\n", {"sqlalchemy"}),
        ("import os, fastapi.routing\n", {"os", "fastapi"}),
        ("from . import sibling\nfrom ..models import User\n", set()),
        ("# import fastapi\ntext = 'from sqlalchemy import x'\n", set()),
    ],
    ids=[
        "plain-import",
        "from-import",
        "from-submodule",
        "several-in-one",
        "relative-imports-skipped",
        "comment-and-string-ignored",
    ],
)
def test_imported_roots_reads_the_syntax_tree(source: str, expected: set[str]) -> None:
    assert imported_roots(source) == expected


def test_a_seeded_crossing_is_found(tmp_path: Path) -> None:
    clean = tmp_path / "clean.py"
    clean.write_text("from app.exceptions import NotFoundError\n", encoding="utf-8")
    crossing = tmp_path / "crossing.py"
    crossing.write_text("from fastapi import Request\n", encoding="utf-8")
    found = {
        path.name
        for path in (clean, crossing)
        if imported_roots(path.read_text(encoding="utf-8")) & WEB_FRAMEWORK
    }
    assert found == {"crossing.py"}


def test_an_empty_tree_fails_closed() -> None:
    with pytest.raises(AssertionError, match="the scan cannot vouch"):
        _modules("backend/app/no-such-tree", floor=1)
