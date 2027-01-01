#!/usr/bin/env python3
"""Write the Anki packages the import tests read (#4253).

The packages come from Anki's own exporter, so the tests read what Anki
writes and not what this repository believes it writes. The notes are
written for this purpose and hold no third-party content.

Three packages are written:

- ``legacy.apkg``: the export with "Support older Anki versions" on
  (``collection.anki21``, a placeholder ``collection.anki2``, a JSON media
  map). The import reads this one.
- ``current.apkg``: the default export (``collection.anki21b``, compressed).
  The import recognises it and refuses it.
- ``legacy-no-media.apkg``: the legacy export without media.

The script needs the ``anki`` package of PyPI and is not part of the
project's environments. Run it in a throwaway environment::

    python3 -m venv /tmp/anki-venv
    /tmp/anki-venv/bin/pip install anki==26.11
    /tmp/anki-venv/bin/python scripts/make_anki_fixtures.py

It prints the Anki version; write it into ``e2e/fixtures/README.md``, which
describes the packages.
"""

from __future__ import annotations

import base64
import sys
import tempfile
from pathlib import Path

from anki.buildinfo import version as anki_version
from anki.collection import Collection, DeckIdLimit, ExportAnkiPackageOptions

FIXTURE_DIR = Path(__file__).resolve().parent.parent / "e2e" / "fixtures" / "import-anki"

# A 2x2 red PNG: small, and a real image the card-image reader accepts.
CASA_PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGP4z8DAAMJgCgAd"
    "/AH/o+ELNQAAAABJRU5ErkJggg=="
)

BASIC_NOTES: list[tuple[str, str, str]] = [
    ("hola", "hallo", "saludo"),
    ("<b>gracias</b>", "danke", ""),
    ("la casa<br>(sustantivo)", '<div>das Haus</div><img src="casa.png">', ""),
    ("buenos d&iacute;as", "guten&nbsp;Morgen [sound:hola.mp3]", "saludo ma\u00f1ana"),
    ("adi\u00f3s", "auf Wiedersehen", ""),
    ("por favor", "bitte", ""),
]

REVERSED_NOTES: list[tuple[str, str]] = [
    ("el perro", "der Hund"),
    ("el gato", "die Katze"),
]

CLOZE_NOTES: list[tuple[str, str]] = [
    ("La capital de Espa\u00f1a es {{c1::Madrid}}.", "geograf\u00eda"),
    ("{{c1::Barcelona::ciudad}} est\u00e1 en {{c2::Catalu\u00f1a}}.", ""),
    ("Yo {{c1::hablo}} espa\u00f1ol.", "<i>hablar</i>"),
]


def add_vocabulary_notetype(col: Collection) -> dict:
    """A note type as shared vocabulary decks have: the first field is a
    running number no card shows, so the front is not the first field."""
    models = col.models
    notetype = models.new("Vocabulary")
    for name in ("Nr", "Word", "Meaning", "Example"):
        models.add_field(notetype, models.new_field(name))
    template = models.new_template("Card 1")
    template["qfmt"] = "{{Word}}"
    template["afmt"] = "{{FrontSide}}<hr id=answer>{{Meaning}}<br>{{Example}}"
    models.add_template(notetype, template)
    models.add(notetype)
    return models.by_name("Vocabulary")


def fill(col: Collection) -> int:
    """Add the notes to a sub-deck and return the parent deck's id."""
    parent = col.decks.id("Spanisch Grundwortschatz")
    child = col.decks.id("Spanisch Grundwortschatz::Lektion 1")
    assert parent is not None and child is not None

    basic = col.models.by_name("Basic")
    for front, back, tags in BASIC_NOTES:
        note = col.new_note(basic)
        note["Front"], note["Back"] = front, back
        note.tags = tags.split()
        col.add_note(note, child)

    reversed_type = col.models.by_name("Basic (and reversed card)")
    for front, back in REVERSED_NOTES:
        note = col.new_note(reversed_type)
        note["Front"], note["Back"] = front, back
        col.add_note(note, child)

    cloze = col.models.by_name("Cloze")
    for text, extra in CLOZE_NOTES:
        note = col.new_note(cloze)
        note["Text"], note["Back Extra"] = text, extra
        col.add_note(note, parent)

    optional = col.models.by_name("Basic (optional reversed card)")
    note = col.new_note(optional)
    note["Front"], note["Back"], note["Add Reverse"] = "el pan", "das Brot", "y"
    col.add_note(note, child)

    vocabulary = add_vocabulary_notetype(col)
    note = col.new_note(vocabulary)
    note["Nr"], note["Word"], note["Meaning"] = "7", "la mesa", "der Tisch"
    note["Example"] = "El libro est\u00e1 en la mesa."
    col.add_note(note, parent)

    col.media.write_data("casa.png", CASA_PNG)
    col.media.write_data("hola.mp3", b"ID3 not a real recording")
    return parent


def export(col: Collection, deck_id: int, name: str, *, legacy: bool, media: bool) -> None:
    out_path = FIXTURE_DIR / name
    out_path.unlink(missing_ok=True)
    count = col.export_anki_package(
        out_path=str(out_path),
        options=ExportAnkiPackageOptions(
            with_scheduling=False,
            with_deck_configs=False,
            with_media=media,
            legacy=legacy,
        ),
        limit=DeckIdLimit(deck_id),
    )
    print(f"{name}: {count} notes, {out_path.stat().st_size} bytes")


def main() -> int:
    FIXTURE_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as work:
        col = Collection(str(Path(work) / "collection.anki2"))
        try:
            deck_id = fill(col)
            export(col, deck_id, "legacy.apkg", legacy=True, media=True)
            export(col, deck_id, "current.apkg", legacy=False, media=True)
            export(col, deck_id, "legacy-no-media.apkg", legacy=True, media=False)
        finally:
            col.close()
    print(f"written with anki {anki_version}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
