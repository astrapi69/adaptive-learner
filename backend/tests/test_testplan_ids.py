"""#3274 / #3279 - every manual test-plan case and suite carries a permanent ID.

`scripts/testplan_ids.py` assigns (`--assign`) and checks (`--check`) the
IDs. The tests follow the gate contract (quality-checks.md "Gate test
contract", #2083):

1. it detects each violation class,
2. it passes on a clean tree,
3. it fails CLOSED when its own basis is missing,
4. it reports WHAT it measured,
5. its number means the same thing on every run.

The assignment tests pin the append-only rule: a new case takes the next
free number, a deleted case never returns its number, and DE and EN get
the same ID for the same case even when their section order differs.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))

import testplan_ids  # noqa: E402
from testplan_ids import (  # noqa: E402
    DE_REL,
    EN_REL,
    LAUNCHER_REL,
    REFERENCE_REL,
    REGISTER_REL,
    assign,
    check,
    parse_plan,
)

# Section ORDER differs between DE and EN on purpose - the real plans do the
# same, so positional pairing would link the wrong cases.
DE_PLAN = """# Testplan

### Erster Abschnitt (#1111)
- [ ] Erster Punkt (#2222)
- [ ] Zweiter Punkt
      mit Fortsetzungszeile

### Zweiter Abschnitt
- [ ] Dritter Punkt (#3333)
"""

EN_PLAN = """# Test plan

### Second section
- [ ] Third item (#3333)

### First section (#1111)
- [ ] First item (#2222)
- [ ] Second item
      with a continuation line
"""

SINGLE_PLAN = """# Plan

## State 1
- [ ] One
- [ ] Two
"""

EMPTY_REGISTER = {
    prefix: {"highest": 0, "retired": []}
    for spec in testplan_ids.PLANS
    for prefix in (spec.prefix, spec.suite_prefix)
}


def _write(root: Path, rel: Path, body: str) -> None:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(body, encoding="utf-8")


def _tree(
    root: Path,
    de: str | None = DE_PLAN,
    en: str | None = EN_PLAN,
    register: dict | None = None,
) -> Path:
    for rel, body in ((DE_REL, de), (EN_REL, en)):
        if body is not None:
            _write(root, rel, body)
    for spec in testplan_ids.PLANS[1:]:
        _write(root, spec.files[0], SINGLE_PLAN)
    _write(root, REGISTER_REL, json.dumps(register or EMPTY_REGISTER))
    return root


def _assigned(root: Path) -> Path:
    """A clean tree: build it, then let the script number it."""
    outcome = assign(_tree(root))
    assert not outcome.unresolved, outcome.unresolved
    return root


def _read(root: Path, rel: Path) -> str:
    return (root / rel).read_text(encoding="utf-8")


def _edit(root: Path, rel: Path, old: str, new: str) -> None:
    text = _read(root, rel)
    assert old in text, old
    _write(root, rel, text.replace(old, new, 1))


def _joined(root: Path) -> str:
    return "\n".join(check(root).findings)


# --- assignment ------------------------------------------------------------


class TestAssign:
    def test_de_and_en_get_the_same_id_for_the_same_case(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        de, en = _read(root, DE_REL), _read(root, EN_REL)
        assert "- [ ] TC-0001 Erster Punkt (#2222)" in de
        assert "- [ ] TC-0001 First item (#2222)" in en
        assert "- [ ] TC-0002 Zweiter Punkt" in de
        assert "- [ ] TC-0002 Second item" in en
        assert "- [ ] TC-0003 Dritter Punkt (#3333)" in de
        assert "- [ ] TC-0003 Third item (#3333)" in en

    def test_single_plans_get_their_own_prefix_and_number_space(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        assert "- [ ] RTC-0001 One" in _read(root, REFERENCE_REL)
        assert "- [ ] LTC-0002 Two" in _read(root, LAUNCHER_REL)

    def test_register_records_the_highest_number(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        register = json.loads(_read(root, REGISTER_REL))
        assert register["TC"] == {"highest": 3, "retired": []}
        assert register["RTC"]["highest"] == 2

    def test_only_the_id_is_inserted_nothing_else_changes(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        stripped = _read(root, DE_REL)
        for label in ("TC-0001 ", "TC-0002 ", "TC-0003 ", "TS-0001 ", "TS-0002 "):
            stripped = stripped.replace(label, "")
        assert stripped == DE_PLAN

    def test_second_run_is_a_no_op(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        before = {rel: _read(root, rel) for rel in (DE_REL, EN_REL, REGISTER_REL)}
        outcome = assign(root)
        assert outcome.assigned == 0
        assert {rel: _read(root, rel) for rel in before} == before

    def test_new_case_mid_document_takes_the_next_free_number(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "- [ ] TC-0002 Zweiter", "- [ ] Neu (#4444)\n- [ ] TC-0002 Zweiter")
        _edit(root, EN_REL, "- [ ] TC-0002 Second", "- [ ] New (#4444)\n- [ ] TC-0002 Second")
        assign(root)
        assert "- [ ] TC-0004 Neu (#4444)" in _read(root, DE_REL)
        assert "- [ ] TC-0004 New (#4444)" in _read(root, EN_REL)

    def test_deleted_number_is_retired_and_never_reused(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "- [ ] TC-0003 Dritter Punkt (#3333)\n", "- [ ] Ersatz\n")
        _edit(root, EN_REL, "- [ ] TC-0003 Third item (#3333)\n", "- [ ] Replacement\n")
        assign(root)
        register = json.loads(_read(root, REGISTER_REL))
        assert register["TC"] == {"highest": 4, "retired": [3]}
        assert "- [ ] TC-0004 Ersatz" in _read(root, DE_REL)
        assert check(root).findings == []

    def test_differing_order_inside_a_section_is_refused_not_guessed(self, tmp_path: Path) -> None:
        """Positional pairing inside a section would link two different cases."""
        de = DE_PLAN.replace("- [ ] Zweiter Punkt", "- [ ] Zweiter Punkt (#5555)")
        en = EN_PLAN.replace(
            "- [ ] First item (#2222)\n- [ ] Second item\n      with a continuation line\n",
            "- [ ] Second item (#5555)\n- [ ] First item (#2222)\n",
        )
        outcome = assign(_tree(tmp_path, de=de, en=en))
        assert outcome.unresolved
        assert "Erster Punkt" in _read(tmp_path, DE_REL)
        assert "TC-" not in _read(tmp_path, DE_REL).split("### Erster")[1].split("###")[0]

    def test_hand_decided_pairs_resolve_a_reordered_section(self, tmp_path: Path) -> None:
        de = DE_PLAN.replace("- [ ] Zweiter Punkt", "- [ ] Zweiter Punkt (#5555)")
        en = EN_PLAN.replace(
            "- [ ] First item (#2222)\n- [ ] Second item\n      with a continuation line\n",
            "- [ ] Second item (#5555)\n- [ ] First item (#2222)\n",
        )
        root = _tree(tmp_path, de=de, en=en)
        de_lines = {b.refs: b.line_no for b in parse_plan(DE_REL, de).boxes}
        en_lines = {b.refs: b.line_no for b in parse_plan(EN_REL, en).boxes}
        manual = {de_lines[r]: en_lines[r] for r in (("2222",), ("5555",))}
        outcome = assign(root, manual)
        assert not outcome.unresolved
        assert outcome.by_hand == 2
        assert "- [ ] TC-0001 First item (#2222)" in _read(root, EN_REL)
        assert "- [ ] TC-0002 Second item (#5555)" in _read(root, EN_REL)
        assert check(root).findings == []

    def test_section_with_different_counts_is_refused(self, tmp_path: Path) -> None:
        en = EN_PLAN.replace("- [ ] Second item\n      with a continuation line\n", "")
        outcome = assign(_tree(tmp_path, en=en))
        assert any("Erster Abschnitt" in item for item in outcome.unresolved)


class TestCheckedBoxes:
    def test_a_checked_box_is_a_case_and_gets_an_id(self, tmp_path: Path) -> None:
        """The device checklists tick boxes off; a ticked case keeps being a case."""
        root = _tree(tmp_path)
        _write(
            root,
            testplan_ids.DEVICE_CHECK_REL,
            "# Liste\n\n## Block\n- [x] Erledigt\n- [ ] Offen\n",
        )
        assign(root)
        text = _read(root, testplan_ids.DEVICE_CHECK_REL)
        assert "## GTS-0001 Block" in text
        assert "- [x] GTC-0001 Erledigt" in text
        assert "- [ ] GTC-0002 Offen" in text
        assert check(root).findings == []


class TestAssignSuites:
    """#3279: every heading that directly holds checkboxes is a suite with an ID."""

    def test_de_and_en_suites_share_the_id_despite_different_order(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        de, en = _read(root, DE_REL), _read(root, EN_REL)
        assert "### TS-0001 Erster Abschnitt (#1111)" in de
        assert "### TS-0001 First section (#1111)" in en
        assert "### TS-0002 Zweiter Abschnitt" in de
        assert "### TS-0002 Second section" in en

    def test_grouping_headings_without_cases_get_no_id(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        assert _read(root, DE_REL).startswith("# Testplan\n")
        assert "## LTS-" not in _read(root, LAUNCHER_REL).split("\n")[0]
        assert "# Plan\n" in _read(root, LAUNCHER_REL)

    def test_single_plans_get_their_own_suite_prefix(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        assert "## RTS-0001 State 1" in _read(root, REFERENCE_REL)
        assert "## LTS-0001 State 1" in _read(root, LAUNCHER_REL)

    def test_register_records_the_suite_highest(self, tmp_path: Path) -> None:
        register = json.loads(_read(_assigned(tmp_path), REGISTER_REL))
        assert register["TS"] == {"highest": 2, "retired": []}
        assert register["LTS"]["highest"] == 1

    def test_new_suite_takes_the_next_free_number(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _write(root, DE_REL, _read(root, DE_REL) + "\n### Neu\n- [ ] Neuer Punkt (#4444)\n")
        _write(root, EN_REL, _read(root, EN_REL) + "\n### New\n- [ ] New item (#4444)\n")
        assign(root)
        assert "### TS-0003 Neu" in _read(root, DE_REL)
        assert "### TS-0003 New" in _read(root, EN_REL)
        assert check(root).findings == []

    def test_deleted_suite_is_retired(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(
            root, DE_REL, "### TS-0002 Zweiter Abschnitt\n- [ ] TC-0003 Dritter Punkt (#3333)\n", ""
        )
        _edit(root, EN_REL, "### TS-0002 Second section\n- [ ] TC-0003 Third item (#3333)\n", "")
        outcome = assign(root)
        assert {"TS-0002", "TC-0003"} <= set(outcome.retired_now)
        assert json.loads(_read(root, REGISTER_REL))["TS"] == {"highest": 2, "retired": [2]}
        assert check(root).findings == []

    def test_one_sided_suite_id_is_restored_from_the_other_side(self, tmp_path: Path) -> None:
        """Suites pair through their case IDs, so copying is not a guess."""
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "### TS-0002 Second section", "### Second section")
        outcome = assign(root)
        assert outcome.suites_assigned == 0
        assert "### TS-0002 Second section" in _read(root, EN_REL)


# --- 1. the check detects each violation class -----------------------------


class TestDetectsTheViolation:
    def test_checkbox_without_id_names_file_and_line(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "- [ ] TC-0003 Dritter", "- [ ] Dritter")
        joined = _joined(root)
        assert f"{DE_REL}:9: checkbox without an ID" in joined

    def test_duplicate_id_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "TC-0003 Dritter", "TC-0001 Dritter")
        assert "TC-0001 used twice" in _joined(root)

    def test_id_only_in_de_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "TC-0003 Third", "TC-0009 Third")
        joined = _joined(root)
        assert f"TC-0003 exists only in {DE_REL}" in joined

    def test_section_count_drift_names_the_section(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "- [ ] TC-0002 Second item\n      with a continuation line\n", "")
        joined = _joined(root)
        assert "section '### TS-0001 Erster Abschnitt (#1111)'" in joined
        assert "has 2 checkpoint(s)" in joined

    def test_id_above_register_limit_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "TC-0003 Dritter", "TC-0099 Dritter")
        _edit(root, EN_REL, "TC-0003 Third", "TC-0099 Third")
        assert "TC-0099 is above the register limit" in _joined(root)

    def test_reused_retired_number_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        register = json.loads(_read(root, REGISTER_REL))
        register["TC"] = {"highest": 3, "retired": [3]}
        _write(root, REGISTER_REL, json.dumps(register))
        assert "TC-0003 is retired" in _joined(root)

    def test_silently_deleted_case_fails_until_retired(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "- [ ] TC-0003 Dritter Punkt (#3333)\n", "")
        _edit(root, EN_REL, "- [ ] TC-0003 Third item (#3333)\n", "")
        assert "TC-0003 is in the register range but in no plan" in _joined(root)

    def test_same_id_on_different_cases_is_caught_by_references(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "TC-0001 First item (#2222)", "TC-0002 First item (#2222)")
        _edit(root, EN_REL, "TC-0002 Second item", "TC-0001 Second item")
        assert "the ID may name two different cases" in _joined(root)

    def test_suite_heading_without_id_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "### TS-0002 Zweiter", "### Zweiter")
        assert f"{DE_REL}:8: suite heading without an ID" in _joined(root)

    def test_duplicate_suite_id_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, DE_REL, "### TS-0002 Zweiter", "### TS-0001 Zweiter")
        assert "TS-0001 used twice" in _joined(root)

    def test_suite_id_only_in_de_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "### TS-0002 Second", "### TS-0009 Second")
        assert f"TS-0002 exists only in {DE_REL}" in _joined(root)

    def test_swapped_suite_ids_fail(self, tmp_path: Path) -> None:
        """The suite that holds the same cases must carry the same suite ID."""
        root = _assigned(tmp_path)
        _edit(root, EN_REL, "### TS-0002 Second", "### TS-000X Second")
        _edit(root, EN_REL, "### TS-0001 First", "### TS-0002 First")
        _edit(root, EN_REL, "### TS-000X Second", "### TS-0001 Second")
        assert "holds the same cases as EN suite" in _joined(root)

    def test_suite_id_on_a_heading_without_cases_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, LAUNCHER_REL, "# Plan", "# LTS-0001 Plan")
        joined = _joined(root)
        assert "sits on a heading without checkpoints" in joined

    def test_checkbox_before_the_first_heading_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _write(root, LAUNCHER_REL, "- [ ] LTC-0003 Stray\n" + _read(root, LAUNCHER_REL))
        assert "checkbox before the first heading" in _joined(root)

    def test_wrong_prefix_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _edit(root, LAUNCHER_REL, "LTC-0001 One", "RTC-0001 One")
        assert "wrong prefix" in _joined(root)


# --- 2. it passes on a clean tree ------------------------------------------


class TestIndexOnlyPair:
    """#4053: since the split (#4037) the DE/EN main plan is an index of the
    modular plan files. Its TC/TS IDs live in their tables, so the pair holds
    no checkpoint; ``check`` reads the modules instead (#4056)."""

    INDEX_DE = "# Testplan\n\n## Modulare Testplan-Dateien\n\n- [Lernen](ux/lernen.md)\n"
    INDEX_EN = "# Test plan\n\n## Modular test plan files\n\n- [Learning](ux/learning-en.md)\n"

    def _index_tree(self, root: Path) -> Path:
        register = json.loads(json.dumps(EMPTY_REGISTER))
        register["TC"] = {"highest": 5, "retired": [2]}
        register["TS"] = {"highest": 3, "retired": []}
        return _tree(root, de=self.INDEX_DE, en=self.INDEX_EN, register=register)

    def test_check_of_an_index_pair_without_modules_fails_closed(self, tmp_path: Path) -> None:
        """#4056: an index with nothing behind it is a missing basis, not a pass."""
        root = self._index_tree(tmp_path)
        assign(root)
        findings = "\n".join(check(root, ("TC",)).findings)
        assert "no module pair" in findings
        assert "basis missing" in findings

    def test_assign_leaves_an_index_only_pair_and_its_register_alone(
        self, tmp_path: Path
    ) -> None:
        root = self._index_tree(tmp_path)
        outcome = assign(root)
        register = json.loads(_read(root, REGISTER_REL))
        assert register["TC"] == {"highest": 5, "retired": [2]}
        assert register["TS"] == {"highest": 3, "retired": []}
        assert [n for n in outcome.retired_now if n.startswith(("TC-", "TS-"))] == []
        assert _read(root, DE_REL) == self.INDEX_DE
        assert _read(root, EN_REL) == self.INDEX_EN

    def test_assign_still_numbers_the_other_plans(self, tmp_path: Path) -> None:
        root = self._index_tree(tmp_path)
        assign(root)
        assert "- [ ] RTC-0001 One" in _read(root, REFERENCE_REL)


MODULE_DE_REL = Path("docs") / "manual-tests" / "ux" / "testplan-demo.md"
MODULE_EN_REL = Path("docs") / "manual-tests" / "ux" / "testplan-demo-en.md"
TEMPLATE_REL = Path("docs") / "manual-tests" / "templates" / "testplan-template.md"

MODULE_DE = """# Testplan: Demo

### TS-0001 Erste Suite

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|----|----|----|----|
| TC-0001 | Erster Schritt | | | |
| TC-0002 | Zweiter Schritt | | | |

### TS-0002 Zweite Suite

> Hinweis zur Suite, nennt TC-0001 nur als Verweis.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|----|----|----|----|
| TC-0003 | Dritter Schritt | | | |
"""

MODULE_EN = """# Test plan: Demo

### TS-0001 First suite

| TC | Step | Expected Result | OK | BUG |
|----|----|----|----|----|
| TC-0001 | First step | | | |
| TC-0002 | Second step | | | |

### TS-0002 Second suite

> A note on the suite, naming TC-0001 only as a reference.

| TC | Step | Expected Result | OK | BUG |
|----|----|----|----|----|
| TC-0003 | Third step | | | |
"""

TEMPLATE = """# Testplan: [TITEL]

### TS-XXXX Suite-Name

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|----|----|----|----|
| TC-XXXX | Was zu tun ist. | Was danach zu sehen ist. | | |
"""


class TestModulePairs:
    """#4056: since the split (#4037) the TC/TS IDs live in the table rows and
    suite headings of the modular plan files under ``docs/manual-tests/*/``.
    The main pair is an index; the modules are the ID space."""

    def _module_tree(
        self,
        root: Path,
        de: str | None = MODULE_DE,
        en: str | None = MODULE_EN,
    ) -> Path:
        register = json.loads(json.dumps(EMPTY_REGISTER))
        register["TC"] = {"highest": 3, "retired": []}
        register["TS"] = {"highest": 2, "retired": []}
        _tree(
            root,
            de=TestIndexOnlyPair.INDEX_DE,
            en=TestIndexOnlyPair.INDEX_EN,
            register=register,
        )
        for rel, body in ((MODULE_DE_REL, de), (MODULE_EN_REL, en), (TEMPLATE_REL, TEMPLATE)):
            if body is not None:
                _write(root, rel, body)
        return root

    def _findings(self, root: Path) -> str:
        return "\n".join(check(root, ("TC",)).findings)

    def _with_new_rows(self, root: Path) -> Path:
        _edit(
            root,
            MODULE_DE_REL,
            "| TC-0003 | Dritter",
            "| TC-XXXX | Vierter | | | |\n| TC-0003 | Dritter",
        )
        _edit(
            root,
            MODULE_EN_REL,
            "| TC-0003 | Third",
            "| TC-XXXX | Fourth | | | |\n| TC-0003 | Third",
        )
        return root

    # 2. a clean tree passes; the template and the mentions in prose count for nothing

    def test_a_clean_module_pair_passes(self, tmp_path: Path) -> None:
        assert check(self._module_tree(tmp_path), ("TC",)).findings == []

    # 1. each violation class

    def test_a_row_id_used_twice_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(root, MODULE_DE_REL, "| TC-0003 |", "| TC-0002 |")
        _edit(root, MODULE_EN_REL, "| TC-0003 |", "| TC-0002 |")
        findings = self._findings(root)
        assert "TC-0002 used twice" in findings
        assert "TC-0003 is in the register range but in no plan" in findings

    def test_an_id_only_in_one_language_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(root, MODULE_EN_REL, "| TC-0003 | Third step | | | |\n", "")
        assert "TC-0003 exists only in docs/manual-tests/ux/testplan-demo.md" in self._findings(
            root
        )

    def test_a_case_defined_by_a_heading_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(root, MODULE_DE_REL, "| TC-0003 | Dritter Schritt | | | |\n", "")
        _edit(root, MODULE_DE_REL, "> Hinweis", "#### TC-0003 Dritter Schritt\n\n> Hinweis")
        assert "TC-0003 is defined outside a table row" in self._findings(root)

    def test_a_suite_id_used_twice_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(root, MODULE_DE_REL, "### TS-0002 Zweite", "### TS-0001 Zweite")
        _edit(root, MODULE_EN_REL, "### TS-0002 Second", "### TS-0001 Second")
        assert "TS-0001 used twice" in self._findings(root)

    def test_an_id_above_the_register_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(root, MODULE_DE_REL, "| TC-0003 |", "| TC-0009 |")
        _edit(root, MODULE_EN_REL, "| TC-0003 |", "| TC-0009 |")
        assert "TC-0009 is above the register limit" in self._findings(root)

    def test_a_row_without_a_number_fails(self, tmp_path: Path) -> None:
        root = self._with_new_rows(self._module_tree(tmp_path))
        assert "TC-XXXX has no number yet" in self._findings(root)

    # 3. it fails closed

    def test_missing_module_files_fail_closed(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path, de=None, en=None)
        assert "no module pair" in self._findings(root)

    def test_a_module_without_its_twin_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path, en=None)
        assert "has no English twin testplan-demo-en.md" in self._findings(root)

    def test_a_module_without_a_case_row_fails(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path, de="# Testplan\n", en="# Test plan\n")
        assert "holds no '| TC-NNNN |' row" in self._findings(root)

    # 4. it reports what it measured

    def test_the_notes_name_what_the_modules_hold(self, tmp_path: Path) -> None:
        notes = check(self._module_tree(tmp_path), ("TC",)).notes
        assert "testplan-ids TC modules: 1 pair(s), de 3 / en 3 rows, 3 distinct IDs" in "\n".join(
            notes
        ), notes
        assert any(
            n.startswith("testplan-ids TS modules: 1 pair(s), de 2 / en 2 suites") for n in notes
        )

    # assign writes the placeholders

    def test_assign_numbers_a_new_row_in_both_languages(self, tmp_path: Path) -> None:
        root = self._with_new_rows(self._module_tree(tmp_path))
        outcome = assign(root)
        assert outcome.unresolved == []
        assert "| TC-0004 | Vierter |" in _read(root, MODULE_DE_REL)
        assert "| TC-0004 | Fourth |" in _read(root, MODULE_EN_REL)
        assert json.loads(_read(root, REGISTER_REL))["TC"]["highest"] == 4
        assert "| TC-XXXX |" in _read(root, TEMPLATE_REL)
        assert check(root, ("TC",)).findings == []

    def test_assign_refuses_placeholders_that_do_not_pair(self, tmp_path: Path) -> None:
        root = self._module_tree(tmp_path)
        _edit(
            root,
            MODULE_DE_REL,
            "| TC-0003 | Dritter",
            "| TC-XXXX | Neu | | | |\n| TC-0003 | Dritter",
        )
        outcome = assign(root)
        assert any("placeholder" in item for item in outcome.unresolved)
        assert "| TC-XXXX | Neu |" in _read(root, MODULE_DE_REL)
        assert json.loads(_read(root, REGISTER_REL))["TC"]["highest"] == 3


class TestAutomatedCases:
    """#4357: a case on the ``automated`` page points to a test that is there."""

    TEST_REL = Path("frontend") / "src" / "demo.test.tsx"
    REF = "`frontend/src/demo.test.tsx` :: `opens a \\| closes`"

    def _tree(self, root: Path, de_ref: str = REF, en_ref: str = REF) -> Path:
        register = json.loads(json.dumps(EMPTY_REGISTER))
        register["TC"] = {"highest": 3, "retired": [2, 3]}
        _tree(
            root,
            de=TestIndexOnlyPair.INDEX_DE,
            en=TestIndexOnlyPair.INDEX_EN,
            register=register,
        )
        folder = Path("docs") / "manual-tests" / "automated"
        _write(root, folder / "testplan-demo.md", f"# Seite\n\n| TC-0001 | Fall | {de_ref} |\n")
        _write(root, folder / "testplan-demo-en.md", f"# Page\n\n| TC-0001 | Case | {en_ref} |\n")
        _write(root, self.TEST_REL, 'it("opens a | closes", () => {});\n')
        return root

    def test_a_reference_to_an_existing_test_passes_and_is_counted(self, tmp_path: Path) -> None:
        result = check(self._tree(tmp_path), ("TC",))
        assert result.findings == []
        assert "testplan-ids automated cases: 1 test reference(s) in 1 file(s)" in result.notes

    def test_a_renamed_test_fails(self, tmp_path: Path) -> None:
        root = self._tree(tmp_path)
        _write(root, self.TEST_REL, 'it("opens", () => {});\n')
        assert "TC-0001 names the test 'opens a | closes', which is not in" in "\n".join(
            check(root, ("TC",)).findings
        )

    def test_a_deleted_test_file_fails(self, tmp_path: Path) -> None:
        root = self._tree(tmp_path)
        (root / self.TEST_REL).unlink()
        assert "frontend/src/demo.test.tsx, which is gone" in "\n".join(
            check(root, ("TC",)).findings
        )

    def test_a_case_without_a_test_fails(self, tmp_path: Path) -> None:
        root = self._tree(tmp_path, de_ref="-", en_ref="-")
        assert "TC-0001 names no test" in "\n".join(check(root, ("TC",)).findings)

    def test_different_tests_per_language_fail(self, tmp_path: Path) -> None:
        root = self._tree(tmp_path, en_ref="`frontend/src/demo.test.tsx` :: `opens`")
        assert "TC-0001 names different tests" in "\n".join(check(root, ("TC",)).findings)

    def _suite_tree(self, root: Path, de_title: str, en_title: str) -> Path:
        self._tree(root)
        register = json.loads(_read(root, REGISTER_REL))
        register["TS"] = {"highest": 1, "retired": []}
        _write(root, REGISTER_REL, json.dumps(register))
        folder = Path("docs") / "manual-tests" / "automated"
        for name, title in (("testplan-demo.md", de_title), ("testplan-demo-en.md", en_title)):
            _write(root, folder / name, f"# P\n\n### {title}\n\n| TC-0001 | Fall | {self.REF} |\n")
        return root

    def test_a_suite_whose_cases_are_all_automated_is_not_a_gap(self, tmp_path: Path) -> None:
        root = self._suite_tree(tmp_path, "Suche (#7) (TS-0001)", "Search (#7) (TS-0001)")
        assert check(root, ("TC",)).findings == []

    @pytest.mark.parametrize(
        ("de_title", "en_title", "message"),
        [
            ("Suche", "Search", "TS-0001 is in the register range but in no plan"),
            ("Suche TS-0001 alt", "Search TS-0001 old", "TS-0001 is in the register range"),
            ("Suche (TS-0001)", "Search", "TS-0001 heads cases only in"),
            ("Suche (TS-0009)", "Search (TS-0009)", "TS-0009 is above the register limit"),
        ],
        ids=["not-named", "a-mention", "one-language", "unknown-number"],
    )
    def test_an_automated_suite_heading_is_held_to_the_same_rules(
        self, tmp_path: Path, de_title: str, en_title: str, message: str
    ) -> None:
        root = self._suite_tree(tmp_path, de_title, en_title)
        assert message in "\n".join(check(root, ("TC",)).findings)


class TestPassesOnACleanTree:
    def test_assigned_fixture_is_clean(self, tmp_path: Path) -> None:
        assert check(_assigned(tmp_path)).findings == []

    def test_the_shipped_plans_are_clean(self) -> None:
        result = check()
        assert result.findings == [], result.findings[:10]


# --- 3. it fails closed when its basis is missing --------------------------


class TestFailsClosed:
    def test_missing_register_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        (root / REGISTER_REL).unlink()
        assert "no ID register" in _joined(root)

    def test_malformed_register_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _write(root, REGISTER_REL, json.dumps({"TC": {"highest": "many"}}))
        assert "needs an int 'highest'" in _joined(root)

    def test_missing_plan_fails(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        (root / EN_REL).unlink()
        assert "not found" in _joined(root)

    def test_empty_plan_fails_instead_of_passing_vacuously(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        _write(root, LAUNCHER_REL, "# Plan\n")
        assert "vacuously" in _joined(root)


# --- 4. it reports what it measured ----------------------------------------


class TestReportsWhatItMeasured:
    def test_notes_carry_counts_per_id_space(self, tmp_path: Path) -> None:
        notes = check(_assigned(tmp_path)).notes
        assert any(
            n.startswith("testplan-ids TC:") and "3 distinct IDs" in n and "TC-0003" in n
            for n in notes
        ), notes
        assert any(
            n.startswith("testplan-ids TS:") and "2 suites" in n and "TS-0002" in n for n in notes
        ), notes
        assert any(n.startswith("testplan-ids LTC:") for n in notes)


# --- 5. its number means the same thing everywhere -------------------------


class TestTheNumberIsStable:
    def test_two_runs_agree(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        first, second = check(root), check(root)
        assert first.notes == second.notes
        assert first.findings == second.findings == []


# --- CLI -------------------------------------------------------------------


class TestCli:
    def test_check_exit_codes(self, tmp_path: Path) -> None:
        root = _assigned(tmp_path)
        assert testplan_ids.main(["--check", "--root", str(root)]) == 0
        _edit(root, DE_REL, "- [ ] TC-0003 Dritter", "- [ ] Dritter")
        assert testplan_ids.main(["--check", "--root", str(root)]) == 1

    @pytest.mark.parametrize("flag", ["--assign", "--check"])
    def test_missing_register_is_not_green(self, tmp_path: Path, flag: str) -> None:
        root = _tree(tmp_path)
        (root / REGISTER_REL).unlink()
        assert testplan_ids.main([flag, "--root", str(root)]) != 0
