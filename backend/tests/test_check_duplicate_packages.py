"""No package is installed twice unless the baseline already holds it (#3776).

``prosemirror-model`` in two versions broke the editor twice (#2227, #3704);
``rolldown`` surfaced a third time only because a lock diff was read by hand
(#3775). The tests pin both stages of the check: the never-twice packages
fail at a second version, naming every version and what requests it; every
other duplicate is held by a baseline that only shrinks. And the gate
contract (#2083): it fails closed, and it says what it measured.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))

from check_duplicate_packages import (  # noqa: E402
    APP,
    BASELINE_REL,
    LOCK_REL,
    CannotCheck,
    duplicates,
    findings,
    load_baseline,
    main,
    never_twice,
    parse_lock,
    requesters,
    write_baseline,
)


def _entry(ident: str, deps: dict[str, str] | None = None) -> str:
    meta = json.dumps({"dependencies": deps}) if deps else "{}"
    return f'["{ident}", "", {meta}, "sha512-x"]'


def _lock(packages: dict[str, str], root: dict[str, str] | None = None) -> str:
    """A ``bun.lock`` as Bun writes it: one package per line, trailing commas."""
    lines = [
        "{",
        '  "lockfileVersion": 1,',
        '  "workspaces": {',
        '    "": {',
        '      "name": "app",',
        f'      "dependencies": {json.dumps(root or {})},',
        "    },",
        "  },",
        '  "packages": {',
    ]
    lines += [f'    "{path}": {value},' for path, value in packages.items()]
    lines += ["  },", "}", ""]
    return "\n".join(lines)


# The #2227 state: prosemirror-view needs a newer prosemirror-model than the rest.
EDITOR_2227 = {
    "prosemirror-model": _entry("prosemirror-model@1.25.9"),
    "prosemirror-state": _entry("prosemirror-state@1.4.3", {"prosemirror-model": "^1.0.0"}),
    "prosemirror-view": _entry("prosemirror-view@1.40.0", {"prosemirror-model": "^1.25.11"}),
    "prosemirror-view/prosemirror-model": _entry("prosemirror-model@1.25.11"),
    "@tiptap/pm": _entry("@tiptap/pm@3.35.2", {"prosemirror-view": "^1.40.0"}),
}


def test_parses_scoped_names_and_nested_install_paths() -> None:
    lock = parse_lock(_lock(EDITOR_2227, {"@tiptap/pm": "^3.35.2"}))
    assert lock.versions["prosemirror-model"] == {
        "1.25.9": ["prosemirror-model"],
        "1.25.11": ["prosemirror-view/prosemirror-model"],
    }
    assert lock.versions["@tiptap/pm"] == {"3.35.2": ["@tiptap/pm"]}
    assert duplicates(lock) == {"prosemirror-model": 2}


def test_a_requester_resolves_its_own_nested_copy_first() -> None:
    lock = parse_lock(_lock(EDITOR_2227))
    assert requesters(lock, "prosemirror-model", "1.25.9") == ["prosemirror-state"]
    assert requesters(lock, "prosemirror-model", "1.25.11") == ["prosemirror-view"]


def test_a_nested_package_resolves_up_through_a_scoped_parent() -> None:
    packages = {
        "@s/a": _entry("@s/a@1.0.0", {"b": "^1"}),
        "@s/a/b": _entry("b@1.0.0", {"c": "^2"}),
        "@s/a/c": _entry("c@2.0.0"),
        "c": _entry("c@1.0.0"),
        "d": _entry("d@1.0.0", {"c": "^1"}),
    }
    lock = parse_lock(_lock(packages, {"c": "^1"}))
    assert requesters(lock, "c", "2.0.0") == ["b"]
    assert requesters(lock, "c", "1.0.0") == sorted([APP, "d"])


@pytest.mark.parametrize(
    "name",
    [
        "prosemirror-model",
        "prosemirror-transform",
        "@tiptap/core",
        "react",
        "react-dom",
        "i18next",
        "react-i18next",
        "dexie",
        "@radix-ui/react-dialog",
    ],
)
def test_never_twice_covers_the_shared_state_packages(name: str) -> None:
    assert never_twice(name)


@pytest.mark.parametrize("name", ["react-is", "@types/react", "dexie-react-hooks", "rolldown"])
def test_never_twice_leaves_lookalikes_to_the_baseline(name: str) -> None:
    assert not never_twice(name)


def test_the_2227_state_fails_naming_both_versions_and_their_requesters() -> None:
    result = findings(parse_lock(_lock(EDITOR_2227)), {})
    assert len(result) == 1
    message = result[0]
    assert message.startswith(
        "prosemirror-model is installed in 2 versions and may be installed once"
    )
    assert "1.25.9 (requested by prosemirror-state)" in message
    assert "1.25.11 (requested by prosemirror-view)" in message
    assert "#3776" in message


def test_a_never_twice_package_cannot_be_held_by_the_baseline() -> None:
    result = findings(parse_lock(_lock(EDITOR_2227)), {"prosemirror-model": 2})
    assert any("may be installed once" in item for item in result)
    assert any("may never be installed twice" in item for item in result)


ROLLDOWN = {
    "rolldown": _entry("rolldown@1.2.4"),
    "vite": _entry("vite@8.0.0", {"rolldown": "^1.2.13"}),
    "vite/rolldown": _entry("rolldown@1.2.13"),
}


@pytest.mark.parametrize(
    ("packages", "baseline", "expected"),
    [
        (ROLLDOWN, {"rolldown": 2}, []),
        (ROLLDOWN, {}, ["rolldown is installed in 2 versions, the baseline holds 1"]),
        (
            {
                **ROLLDOWN,
                "x": _entry("x@1.0.0", {"rolldown": "1.3.0"}),
                "x/rolldown": _entry("rolldown@1.3.0"),
            },
            {"rolldown": 2},
            ["rolldown is installed in 3 versions, the baseline holds 2"],
        ),
        (
            {"rolldown": _entry("rolldown@1.2.13")},
            {"rolldown": 2},
            ["rolldown now has 1 versions, the baseline holds 2"],
        ),
    ],
    ids=["held", "new-duplicate", "further-version", "collapsed"],
)
def test_the_baseline_holds_todays_duplicates_and_only_shrinks(
    packages: dict[str, str], baseline: dict[str, int], expected: list[str]
) -> None:
    result = findings(parse_lock(_lock(packages)), baseline)
    assert [item.split(":")[0] for item in result] == expected


# --- the command line on a tree -------------------------------------------------


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def _repo(tmp_path: Path, packages: dict[str, str], baseline: dict[str, int]) -> Path:
    _write(tmp_path / LOCK_REL, _lock(packages))
    write_baseline(tmp_path / BASELINE_REL, baseline)
    return tmp_path


def test_reports_what_it_measured(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["--root", str(_repo(tmp_path, ROLLDOWN, {"rolldown": 2}))]) == 0
    out = capsys.readouterr().out
    assert "2 packages, 3 installed copies, 1 in more than one version" in out
    assert "prosemirror-*" in out


def test_a_finding_exits_one(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["--root", str(_repo(tmp_path, EDITOR_2227, {}))]) == 1
    assert "FAIL [duplicate-packages] prosemirror-model" in capsys.readouterr().out


@pytest.mark.parametrize(
    ("lock", "baseline"),
    [
        (None, '{"duplicates": {}}'),
        ("{ not json", '{"duplicates": {}}'),
        ('{"packages": {}}', '{"duplicates": {}}'),
        (_lock(ROLLDOWN), None),
        (_lock(ROLLDOWN), '{"duplicates": {"rolldown": 1}}'),
        (_lock(ROLLDOWN), "[]"),
    ],
    ids=["no-lock", "unreadable-lock", "no-packages", "no-baseline", "count-of-one", "not-a-map"],
)
def test_fails_closed_when_its_basis_is_missing(
    tmp_path: Path, lock: str | None, baseline: str | None
) -> None:
    if lock is not None:
        _write(tmp_path / LOCK_REL, lock)
    if baseline is not None:
        _write(tmp_path / BASELINE_REL, baseline)
    assert main(["--root", str(tmp_path)]) == 2


def test_update_lowers_the_baseline_and_never_raises_it(tmp_path: Path) -> None:
    repo = _repo(tmp_path, {"rolldown": _entry("rolldown@1.2.13")}, {"rolldown": 2, "ajv": 2})
    assert main(["--root", str(repo), "--update-baseline"]) == 0
    assert load_baseline(repo / BASELINE_REL) == {}
    _write(repo / LOCK_REL, _lock(ROLLDOWN))
    assert main(["--root", str(repo), "--update-baseline"]) == 1
    assert load_baseline(repo / BASELINE_REL) == {}


def test_load_baseline_rejects_a_count_of_one(tmp_path: Path) -> None:
    _write(tmp_path / "b.json", '{"duplicates": {"x": 1}}')
    with pytest.raises(CannotCheck):
        load_baseline(tmp_path / "b.json")


# --- the shipped lock -----------------------------------------------------------


def test_the_shipped_lock_passes_against_the_shipped_baseline() -> None:
    lock = parse_lock((REPO / LOCK_REL).read_text(encoding="utf-8"))
    assert findings(lock, load_baseline(REPO / BASELINE_REL)) == []


def test_the_shipped_baseline_is_in_the_form_the_tool_writes(tmp_path: Path) -> None:
    baseline = load_baseline(REPO / BASELINE_REL)
    write_baseline(tmp_path / "b.json", baseline)
    shipped = (REPO / BASELINE_REL).read_text(encoding="utf-8")
    assert (tmp_path / "b.json").read_text(encoding="utf-8") == shipped
