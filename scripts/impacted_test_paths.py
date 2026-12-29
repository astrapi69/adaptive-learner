"""The repository paths a backend test names, and which tests a change needs (#4291).

``pytest --testmon`` knows a test's Python imports, not the files it reads.
Many backend tests read files outside ``backend/`` and ``plugins/`` (compose
files, workflows, frontend sources, help pages), directly or through a script
they run. This module reads those paths from the source: every path-like
string and every ``ROOT / "a" / "b"`` chain of the test, of the test modules it
imports, and of the scripts they run or import, transitively. Where a script
opens files that a page of the repository names, that page counts too.

Static on purpose: the selection runs before the backend is installed, so it
uses the standard library only. It names too many tests rather than too few: a
test that names a script counts with every path that script names, whether or
not the test runs the script on the real tree.

Example::

    index = PathIndex.build(Path("backend/tests"), Path("scripts"))
    index.tests_for(["docker-compose.prod.yml"])  # {"test_compose_bind_address.py", ...}
"""

from __future__ import annotations

import ast
import re
from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

SCRIPT_SUFFIXES = (".py", ".sh", ".mjs")
_DOCUMENTED = (ast.Module, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)
_NAMED_TESTS = ("testplan_modules.py", "docs/manual-tests/automated", re.compile(r"`([^`]+)` :: `"))
"""A script, the pages it reads, and how a page names the test files it opens (#4294)."""
_ROOT_GLOB = re.compile(r"\*\.\w+")


def _text(node: ast.AST) -> str | None:
    """The string of a literal; the values of an f-string become ``*``."""
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    if isinstance(node, ast.JoinedStr):
        return "".join(v.value if isinstance(v, ast.Constant) else "*" for v in node.values)
    return None


def _is_join(node: ast.AST) -> bool:
    return isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div)


def _chain(node: ast.AST, constants: dict[str, str]) -> str:
    """The path a ``/`` chain spells; an unknown base (``REPO_ROOT``) is empty."""
    if _is_join(node):
        left, right = _chain(node.left, constants), _chain(node.right, constants) or "*"
        return f"{left}/{right}" if left else right
    if isinstance(node, ast.Name):
        return constants.get(node.id, "")
    if isinstance(node, ast.Call) and len(node.args) == 1:
        called = node.func.id if isinstance(node.func, ast.Name) else ""
        return _text(node.args[0]) or "" if called == "Path" else ""
    return _text(node) or ""


def _docstrings(tree: ast.AST) -> set[int]:
    return {
        id(node.body[0].value)
        for node in ast.walk(tree)
        if isinstance(node, _DOCUMENTED) and node.body and isinstance(node.body[0], ast.Expr)
    }


def _path_constants(tree: ast.Module) -> tuple[dict[str, str], set[int]]:
    """Module constants spelling a path, and those only used as a base.

    ``FRONTEND = REPO / "frontend"`` used only in ``FRONTEND / "index.html"``
    is no read of all of ``frontend/``.
    """
    constants: dict[str, str] = {}
    values: dict[str, ast.AST] = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and _is_join(node.value):
            target = node.targets[0]
            if isinstance(target, ast.Name):
                constants[target.id] = _chain(node.value, constants)
                values[target.id] = node.value
    joined = [node.left for node in ast.walk(tree) if _is_join(node)]
    bases = {id(node) for node in joined}
    extended = {node.id for node in joined if isinstance(node, ast.Name)}
    read = {
        node.id
        for node in ast.walk(tree)
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load) and id(node) not in bases
    }
    return constants, {id(value) for name, value in values.items() if name in extended - read}


def _normalized(text: str) -> str:
    return re.sub(r"^(?:\.{1,2}/)+", "", text.strip()).strip("/")


def _is_candidate(name: str) -> bool:
    """False for what matches anything or nothing: ``*``, ``l*``, ``*.*``."""
    if not re.search(r"\w", name) or re.search(r"\s", name) or len(name) > 200:
        return False
    if "*" not in name or _ROOT_GLOB.fullmatch(name):
        return True
    stem = re.sub(r"\.\w+$", "", name)
    return bool(re.search(r"\w{2,}", stem) and re.search(r"[/.]", name))


def python_names(source: str) -> set[str]:
    """The path-like strings of a Python file, docstrings left out."""
    tree = ast.parse(source)
    constants, base_only = _path_constants(tree)
    skipped = _docstrings(tree)
    inner = {
        id(child)
        for node in ast.walk(tree)
        if _is_join(node)
        for child in ast.walk(node)
        if child is not node
    }
    names: set[str] = set()
    for node in ast.walk(tree):
        if id(node) in inner or id(node) in skipped or id(node) in base_only:
            continue
        spelled = _chain(node, constants) if _is_join(node) else _text(node)
        if spelled:
            names.add("Makefile" if spelled == "make" else _normalized(spelled))
    return {name for name in names if _is_candidate(name)}


def shell_names(source: str) -> set[str]:
    """The path-like words of a shell or Node script, ``#`` lines left out."""
    code = re.sub(r"(?m)^\s*#.*$", "", source)
    words = (_normalized(word) for word in re.findall(r"[\w.*\-/]+", code))
    return {word for word in words if re.search(r"[/.]", word) and _is_candidate(word)}


def names_of(path: Path) -> set[str]:
    source = path.read_text(encoding="utf-8")
    return python_names(source) if path.suffix == ".py" else shell_names(source)


def glob_pattern(name: str) -> re.Pattern[str]:
    """The changed paths a name with ``*`` means.

    ``*.md`` alone means the files at the repository root: a glob below a
    directory comes with that directory's own name.
    """
    if _ROOT_GLOB.fullmatch(name):
        return re.compile(rf"[^/]*{re.escape(name[1:])}")
    body = ".*".join(re.escape(part) for part in re.split(r"\*+", name))
    prefix = r"(?:.*/)?" if re.search(r"\.\w+$", name) else ""
    return re.compile(rf"{prefix}{body}(?:/.*)?")


def spellings(path: str) -> set[str]:
    """The names without ``*`` that mean ``path``.

    The path itself, each directory above it, and each ending of it, because a
    test often spells only the part below a directory it was handed. An ending
    without a dot is left out: ``src`` would mean every ``src/``.
    """
    parts = path.split("/")
    above = {"/".join(parts[:end]) for end in range(1, len(parts) + 1)}
    endings = {"/".join(parts[start:]) for start in range(1, len(parts))}
    return above | (endings if "." in parts[-1] else set())


def _names_from_pages(repo: Path) -> dict[str, set[str]]:
    """The paths a script opens because a page names them."""
    script, pages, reference = _NAMED_TESTS
    return {
        script: {
            path
            for page in (repo / pages).glob("*.md")
            for path in reference.findall(page.read_text(encoding="utf-8"))
        }
    }


def _imported_test_modules(source: str, tests_dir: Path) -> list[Path]:
    """The files of ``tests_dir`` a test imports: a helper or another test."""
    modules = {
        node.module.removeprefix("tests.")
        for node in ast.walk(ast.parse(source))
        if isinstance(node, ast.ImportFrom) and node.module
    }
    return [path for name in sorted(modules) if (path := tests_dir / f"{name}.py").is_file()]


def _script_names(source: str, suffix: str) -> set[str]:
    """The words of a source that can name a script, comments left out."""
    if suffix != ".py":
        return set(re.findall(r"[\w.\-]+", re.sub(r"(?m)^\s*#.*$", "", source)))
    tree = ast.parse(source)
    skipped = _docstrings(tree)
    words: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            words.update(f"{alias.name}.py" for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            words.add(f"{node.module}.py")
        elif id(node) not in skipped and (text := _text(node)):
            words.update(re.findall(r"[\w.\-]+", text))
            words.add(f"{text}.py")  # _load("verify_docs")
    return words


@dataclass
class PathIndex:
    """Which tests name which path."""

    tests_by_name: dict[str, set[str]]

    @classmethod
    def build(cls, tests_dir: Path, scripts_dir: Path) -> PathIndex:
        """Read every test and every script once."""
        scripts = {
            path.name: path
            for path in sorted(scripts_dir.rglob("*"))
            if path.is_file() and path.suffix in SCRIPT_SUFFIXES
        }
        edges = {
            name: _script_names(path.read_text(encoding="utf-8"), path.suffix) & scripts.keys()
            for name, path in scripts.items()
        }
        names = {
            name: names_of(path) | {path.relative_to(scripts_dir.parent).as_posix()}
            for name, path in scripts.items()
        }
        for name, paths in _names_from_pages(scripts_dir.parent).items():
            if name in names:
                names[name] |= paths
        by_name: dict[str, set[str]] = defaultdict(set)
        for test in sorted(tests_dir.glob("test_*.py")):
            source = test.read_text(encoding="utf-8")
            found: set[str] = set()
            run: set[str] = set()
            for module in (test, *_imported_test_modules(source, tests_dir)):
                text = module.read_text(encoding="utf-8")
                found |= python_names(text)
                run |= _script_names(text, ".py")
            for script in _closure(run & scripts.keys(), edges):
                found |= names[script]
            for name in found:
                by_name[name].add(test.name)
        return cls(dict(by_name))

    @cached_property
    def _globs(self) -> list[tuple[re.Pattern[str], set[str]]]:
        return [(glob_pattern(n), tests) for n, tests in self.tests_by_name.items() if "*" in n]

    def tests_naming(self, path: str) -> set[str]:
        """The names of the tests that spell exactly this path."""
        return self.tests_by_name.get(path, set())

    def tests_for(self, changed: Iterable[str]) -> set[str]:
        """The names of the tests that name one of the changed paths."""
        selected: set[str] = set()
        for path in changed:
            for name in spellings(path):
                selected |= self.tests_naming(name)
            for pattern, tests in self._globs:
                if not tests <= selected and pattern.fullmatch(path):
                    selected |= tests
        return selected


def _closure(start: Iterable[str], edges: dict[str, set[str]]) -> set[str]:
    seen: set[str] = set()
    queue = list(start)
    while queue:
        name = queue.pop()
        if name not in seen:
            seen.add(name)
            queue.extend(edges[name])
    return seen
