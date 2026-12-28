"""Every statement about the learner's data is one the owner approved (#3830).

``privacy-promises`` (#3812, #3829) knows false promises by their wording, so
a false promise in new words passes. ``privacy-statements`` finds every
sentence that says anything about data being sent, stored, kept or leaving
the device, in the language it is written in, and holds it against
``scripts/privacy_statements.yaml``.

The tests pin: the detector finds every probe of the phrasing gate, false
and true alike (recall over both tables of #3812/#3829); its false friends
stay out; the allowlist key ignores wrapping and markup; a new statement
fails with its place; the list only shrinks; and the check fails closed and
says what it measured (gate contract, #2083).
"""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))

from privacy_lexicon import (  # noqa: E402
    LEXICONS,
    PERSONAL,
    is_statement,
    markdown_prose,
    normalize,
    split_sentences,
)
from privacy_statements import (  # noqa: E402
    ALLOWLIST_REL,
    CHECK,
    Allowlist,
    AllowlistError,
    Found,
    check_privacy_statements,
    compare,
    find_statements,
    load_allowlist,
    main,
    write_allowlist,
)

from tests.test_verify_docs_privacy_promises import LEGITIMATE, PROMISES  # noqa: E402

CATALOG_LANGS = sorted(p.stem for p in (REPO / "backend/config/i18n").glob("*.yaml"))
HELP_LANGS = sorted(
    p.name for p in (REPO / "docs/help").iterdir() if p.is_dir() and p.name != "assets"
)


class _Report:
    def __init__(self) -> None:
        self.fails: list[str] = []
        self.notes: list[str] = []

    def fail(self, check: str, message: str, fixed: bool = False) -> None:
        assert check == CHECK
        self.fails.append(message)

    def note(self, message: str) -> None:
        self.notes.append(message)


def _found_in(text: str, lang: str) -> bool:
    return any(is_statement(sentence, lang) for _, sentence in split_sentences(text))


# --- the detector ---------------------------------------------------------------


@pytest.mark.parametrize(
    ("lang", "text"),
    [(lang, text) for lang, _, text in PROMISES],
    ids=[f"promise-{lang}-{name}" for lang, name, _ in PROMISES],
)
def test_finds_every_false_promise_of_the_phrasing_gate(lang: str, text: str) -> None:
    assert _found_in(text, lang)


@pytest.mark.parametrize(
    ("lang", "text"),
    [(lang, text) for lang, _, text in LEGITIMATE],
    ids=[f"legitimate-{lang}-{name}" for lang, name, _ in LEGITIMATE],
)
def test_finds_every_true_statement_of_the_phrasing_gate(lang: str, text: str) -> None:
    """A true statement is still a statement: the owner approves it, the detector finds it."""
    assert _found_in(text, lang)


def test_the_lexicon_covers_every_catalog_and_help_language() -> None:
    assert CATALOG_LANGS and HELP_LANGS, "no catalogs or help languages found"
    assert sorted(LEXICONS) == CATALOG_LANGS
    assert sorted(PERSONAL) == CATALOG_LANGS
    assert set(HELP_LANGS) <= set(LEXICONS)


@pytest.mark.parametrize(
    ("lang", "text"),
    [
        ("en", "Share this lesson with a friend."),
        ("en", "Save your progress before you leave the lesson."),
        ("de", "Die Lektion wurde gespeichert."),
        ("el", "Η αποστολή της ημέρας είναι έτοιμη."),
        ("tr", "Ders yükleniyor."),
        ("tr", "Dosya içe aktarıldı."),
        ("pt", "A lição foi carregada."),
        ("ko", "세트를 파일로 내보내기 합니다."),
        ("ja", "レッスンを保存しました。"),
        ("fr", "Enregistre ta leçon."),
        ("es", "Guarda la lección."),
        ("hi", "पाठ सहेजें।"),
        ("id", "Simpan pelajaran."),
    ],
    ids=[
        "en-share",
        "en-save-without-place",
        "de-saved-without-place",
        "el-mission",
        "tr-loading",
        "tr-imported",
        "pt-loaded",
        "ko-export",
        "ja-saved-without-place",
        "fr-saved-without-place",
        "es-saved-without-place",
        "hi-saved-without-place",
        "id-saved-without-place",
    ],
)
def test_a_false_friend_is_no_statement(lang: str, text: str) -> None:
    assert not is_statement(text, lang)


@pytest.mark.parametrize(
    ("lang", "text"),
    [
        ("en", "Your answers stay on this device."),
        ("de", "Deine Daten bleiben in deinem Browser."),
        ("de", "Nichts geht an Dritte."),
        ("el", "Τα δεδομένα σου μένουν στη συσκευή σου."),
        ("tr", "Veriler sunucuya gönderilmez."),
        ("pt", "Nada é carregado para um servidor."),
        ("ko", "데이터는 서버로 전송되지 않습니다."),
        ("ja", "データはこの端末に保存されます。"),
        ("fr", "Tes données restent dans ton navigateur."),
        ("es", "Tus datos se quedan en tu navegador."),
        ("hi", "आपका डेटा इस डिवाइस पर रहता है।"),
        ("id", "Data tetap di perangkat Anda."),
    ],
    ids=["en", "de-stay", "de-third", "el", "tr", "pt", "ko", "ja", "fr", "es", "hi", "id"],
)
def test_a_stay_or_store_word_counts_together_with_a_place(lang: str, text: str) -> None:
    assert is_statement(text, lang)


def test_the_key_ignores_wrapping_markup_link_targets_and_attributes() -> None:
    plain = "Your data stays on this device."
    assert normalize("Your **data** stays\n  on this [device](legal/privacy.md).") == plain
    assert normalize("- Your data stays on this device. {#local}") == plain
    assert normalize("Your data stays on this device.") != normalize("Your data stays here.")


def test_sentences_carry_the_line_they_start_on() -> None:
    text = "# Title\n\nFirst one. Second\nwraps here.\n\nThird"
    assert [(line, sentence.split()[0]) for line, sentence in split_sentences(text)] == [
        (1, "#"),
        (3, "First"),
        (3, "Second"),
        (6, "Third"),
    ]


def test_code_and_comments_are_no_prose_and_keep_their_lines() -> None:
    page = "a\n```\nsent to a server\n```\n<!-- uploaded -->\n`server` b\n"
    prose = markdown_prose(page)
    assert prose.count("\n") == page.count("\n")
    assert "server" not in prose and "uploaded" not in prose


# --- the allowlist --------------------------------------------------------------


def _allowlist(
    approved: dict[tuple[str, str], str] | None = None,
    unreviewed: set[tuple[str, str]] | None = None,
    ceiling: int | None = None,
) -> Allowlist:
    approved = approved or {}
    unreviewed = unreviewed or set()
    return Allowlist(len(unreviewed) if ceiling is None else ceiling, approved, unreviewed, [], [])


def _found(*keys: tuple[str, str]) -> dict[tuple[str, str], Found]:
    return {key: Found(key[0], key[1], [f"docs/help/{key[0]}/x.md:1"]) for key in keys}


def test_compare_is_clean_when_every_statement_is_listed() -> None:
    verdict = compare(
        _found(("en", "a"), ("de", "b")),
        _allowlist({("en", "a"): "privacy.md, local mode"}, {("de", "b")}),
    )
    assert (verdict.unknown, verdict.stale, verdict.over_ceiling, verdict.problems) == (
        [],
        [],
        0,
        [],
    )


@pytest.mark.parametrize(
    ("found", "allowlist", "unknown", "stale", "over"),
    [
        (_found(("en", "new")), _allowlist(), ["new"], [], 0),
        (_found(), _allowlist({("en", "gone"): "basis"}), [], [("en", "gone", "approved")], 0),
        (_found(), _allowlist(None, {("ja", "gone")}), [], [("ja", "gone", "unreviewed")], 0),
        (
            _found(("en", "a"), ("en", "b")),
            _allowlist(None, {("en", "a"), ("en", "b")}, 1),
            [],
            [],
            1,
        ),
    ],
    ids=["unknown", "stale-approved", "stale-unreviewed", "over-ceiling"],
)
def test_compare_finds(
    found: dict[tuple[str, str], Found],
    allowlist: Allowlist,
    unknown: list[str],
    stale: list[tuple[str, str, str]],
    over: int,
) -> None:
    verdict = compare(found, allowlist)
    assert [entry.key for entry in verdict.unknown] == unknown
    assert verdict.stale == stale
    assert verdict.over_ceiling == over


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_load_reports_duplicates_and_an_approved_entry_without_basis(tmp_path: Path) -> None:
    path = tmp_path / "list.yaml"
    _write(
        path,
        "unreviewed_ceiling: 1\nstatements:\n  en:\n    approved:\n"
        "    - {text: a, basis: privacy.md}\n    - {text: b}\n    unreviewed:\n    - a\n",
    )
    allowlist = load_allowlist(path)
    assert allowlist.duplicates == [("en", "a")]
    assert allowlist.missing_basis == [("en", "b")]
    problems = compare(_found(("en", "a"), ("en", "b")), allowlist).problems
    assert problems == ['duplicate entry (en): "a"', 'approved without a basis (en): "b"']


@pytest.mark.parametrize(
    "text",
    [
        None,
        "statements: {}\n",
        "unreviewed_ceiling: 0\n",
        "unreviewed_ceiling: 0\nstatements:\n  xx: {unreviewed: []}\n",
        "unreviewed_ceiling: 0\nstatements:\n  en: {approved: [a]}\n",
        "unreviewed_ceiling: 0\nstatements:\n  en: {unreviewed: [{a: b}]}\n",
    ],
    ids=["missing", "no-ceiling", "no-statements", "unknown-language", "bare-approved", "odd"],
)
def test_an_unusable_allowlist_is_an_error(tmp_path: Path, text: str | None) -> None:
    path = tmp_path / "list.yaml"
    if text is not None:
        _write(path, text)
    with pytest.raises(AllowlistError):
        load_allowlist(path)


# --- the check on a tree --------------------------------------------------------

STATEMENT_EN = "Your answers stay on this device."


def _repo(tmp_path: Path) -> Path:
    """A tree with one file in every surface and an allowlist that holds its statements."""
    _write(tmp_path / "backend/config/i18n/en.yaml", f"privacy:\n  note: {STATEMENT_EN}\n")
    _write(
        tmp_path / "backend/config/help/concepts.en.yaml",
        "category: concepts\nlanguage: en\nentries:\n  - key: local\n"
        "    short: Nothing is uploaded.\n",
    )
    _write(
        tmp_path / "docs/help/en/user-guide/faq.md",
        "# FAQ\n\nThe app sends your cards to your AI provider.\n",
    )
    _write(tmp_path / "README.md", "# App\n\nNo account, no server of ours.\n")
    found, _ = find_statements(tmp_path)
    (tmp_path / ALLOWLIST_REL).parent.mkdir(parents=True, exist_ok=True)
    write_allowlist(tmp_path / ALLOWLIST_REL, {}, set(found))
    return tmp_path


def test_passes_a_listed_tree_and_reports_what_it_measured(tmp_path: Path) -> None:
    report = _Report()
    check_privacy_statements(report, _repo(tmp_path))
    assert report.fails == []
    note = next(note for note in report.notes if note.startswith(CHECK))
    assert "4 statements in 4 files" in note
    assert "catalogs 1" in note and "glossary 1" in note and "help pages 1" in note
    assert "READMEs 1" in note and "0 approved, 4 unreviewed (ceiling 4)" in note
    assert "out of scope" in note


@pytest.mark.parametrize(
    ("rel", "text", "place"),
    [
        (
            "docs/help/en/user-guide/faq.md",
            "# FAQ\n\nThe app sends your cards to your AI provider.\n\n"
            "Nothing ever leaves\nyour browser.\n",
            "docs/help/en/user-guide/faq.md:5",
        ),
        (
            "backend/config/i18n/en.yaml",
            f"privacy:\n  note: {STATEMENT_EN}\n  more: Nothing leaves your browser.\n",
            "backend/config/i18n/en.yaml privacy.more",
        ),
        ("docs/help/de/legal/privacy.md", "Alles bleibt in deinem Browser.\n", None),
        ("README-de.md", "Kein Server des Betreibers.\n", "README-de.md:1"),
    ],
    ids=["help-page", "catalog", "new-language", "readme-de"],
)
def test_a_new_statement_fails_with_its_place(
    tmp_path: Path, rel: str, text: str, place: str | None
) -> None:
    repo = _repo(tmp_path)
    _write(repo / rel, text)
    report = _Report()
    check_privacy_statements(report, repo)
    assert len(report.fails) == 1, report.fails
    assert report.fails[0].startswith(f"{place or rel + ':1'}:")
    assert ALLOWLIST_REL in report.fails[0] and "#3830" in report.fails[0]


@pytest.mark.parametrize(
    "rel",
    [
        "docs/help/en/developer/storage.md",
        "docs/help/en/api/sync.md",
        "docs/help/en/architecture/overview.md",
        "docs/help/en/changelog.md",
        "docs/development/privacy.md",
        "CONTRIBUTING.md",
    ],
)
def test_a_surface_out_of_scope_is_not_read(tmp_path: Path, rel: str) -> None:
    repo = _repo(tmp_path)
    _write(repo / rel, "Everything is sent to our server.\n")
    report = _Report()
    check_privacy_statements(report, repo)
    assert report.fails == []


def test_an_entry_no_text_holds_fails_until_pruned(tmp_path: Path) -> None:
    repo = _repo(tmp_path)
    _write(repo / "README.md", "# App\n")
    report = _Report()
    check_privacy_statements(report, repo)
    assert len(report.fails) == 1 and "--prune" in report.fails[0]
    assert main(["--prune", "--root", str(repo)]) == 0
    allowlist = load_allowlist(repo / ALLOWLIST_REL)
    assert allowlist.ceiling == len(allowlist.unreviewed) == 3
    report = _Report()
    check_privacy_statements(report, repo)
    assert report.fails == []


def test_the_unreviewed_list_may_not_grow(tmp_path: Path) -> None:
    repo = _repo(tmp_path)
    _write(repo / "docs/help/en/install/docker.md", "Your data stays on your computer.\n")
    path = repo / ALLOWLIST_REL
    text = path.read_text(encoding="utf-8")
    path.write_text(
        text.replace(
            "    unreviewed:\n", "    unreviewed:\n    - Your data stays on your computer.\n"
        ),
        encoding="utf-8",
    )
    report = _Report()
    check_privacy_statements(report, repo)
    assert len(report.fails) == 1 and "only shrinks" in report.fails[0]


@pytest.mark.parametrize(
    "missing",
    [
        "backend/config/i18n/en.yaml",
        "backend/config/help/concepts.en.yaml",
        "docs/help/en/user-guide/faq.md",
        "README.md",
        ALLOWLIST_REL,
    ],
    ids=["catalogs", "glossary", "help-pages", "readmes", "allowlist"],
)
def test_fails_closed_when_its_basis_is_missing(tmp_path: Path, missing: str) -> None:
    repo = _repo(tmp_path)
    (repo / missing).unlink()
    report = _Report()
    check_privacy_statements(report, repo)
    assert any("basis missing" in fail for fail in report.fails), report.fails


def test_fails_closed_when_it_finds_no_statement_at_all(tmp_path: Path) -> None:
    repo = _repo(tmp_path)
    _write(repo / "backend/config/i18n/en.yaml", "privacy:\n  note: A lesson.\n")
    _write(repo / "backend/config/help/concepts.en.yaml", "entries:\n  - short: A set.\n")
    _write(repo / "docs/help/en/user-guide/faq.md", "# FAQ\n")
    _write(repo / "README.md", "# App\n")
    write_allowlist(repo / ALLOWLIST_REL, {}, set())
    report = _Report()
    check_privacy_statements(report, repo)
    assert any("reads nothing" in fail for fail in report.fails), report.fails


def test_the_command_line_exits_one_on_a_finding_and_seeds_only_a_new_list(
    tmp_path: Path,
) -> None:
    repo = _repo(tmp_path)
    assert main(["--root", str(repo)]) == 0
    assert main(["--seed", "--root", str(repo)]) == 1
    _write(repo / "docs/help/en/features/sync.md", "Nothing is sent to a server.\n")
    assert main(["--root", str(repo)]) == 1


# --- the shipped tree -----------------------------------------------------------


def test_the_shipped_tree_holds_only_listed_statements() -> None:
    report = _Report()
    check_privacy_statements(report, REPO)
    assert report.fails == []


def test_the_shipped_allowlist_is_in_the_form_the_tool_writes(tmp_path: Path) -> None:
    """Sorted, with the header: a hand edit that breaks the form shows in review."""
    allowlist = load_allowlist(REPO / ALLOWLIST_REL)
    rewritten = tmp_path / "list.yaml"
    write_allowlist(rewritten, allowlist.approved, allowlist.unreviewed)
    shipped = (REPO / ALLOWLIST_REL).read_text(encoding="utf-8")
    if allowlist.ceiling != len(allowlist.unreviewed):
        pytest.fail("unreviewed_ceiling differs from the list's length: run --prune")
    assert rewritten.read_text(encoding="utf-8") == shipped
