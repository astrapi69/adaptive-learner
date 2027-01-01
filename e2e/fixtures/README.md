# E2E fixtures

Binary/text fixtures consumed by the Playwright specs. Some of them are
also the sample files a tester loads by hand: the test plan names them
(`docs/manual-tests/`). Keep this directory small; reviewers need to
understand each byte on disk.

## import-table/

Sample tables for "Import a table" (#4251), used by
`dexie/import-table.spec.ts` and by the test plan cases for the table
import. English words for German speakers, hand-written, semicolon
separated with CRLF line ends, the way a German Excel writes a CSV.
`.gitattributes` keeps their bytes: the encoding is what they test.

| File | Content | What it shows |
|---|---|---|
| `wohnen.csv` | 5 cards, columns in mixed order (image, back, front, example, notes), UTF-8 with BOM | mapping by header, all six exercise types |
| `wohnen-windows.csv` | the same table in Windows-1252 | umlauts of a CSV saved by Excel on Windows |
| `grenzen.csv` | a front twice (`house`), a row without a back (`window`) | merged and left out rows |
| `drei-karten.csv` | 3 cards | too few cards for a lesson |
| `zahlen-1-bis-25.csv` | the numbers 1 to 25 | a long table becomes three lessons in table order |
| `haus.png`, `fenster.png` | two drawn pictures, 240 x 240 | the image column of the `wohnen` tables |

## import-anki/

Deck packages for "Import Anki deck" (#4253), used by
`dexie/import-anki.spec.ts`, by the unit tests of `frontend/src/lib/anki/`
and by the test plan cases for the Anki import. Anki's own exporter wrote
them (the `anki` package 26.11 of PyPI, through
`scripts/make_anki_fixtures.py`), so the import is tested against what Anki
writes. Spanish words for German speakers, written for this purpose: 13
notes in the deck "Spanisch Grundwortschatz" and its subdeck "Lektion 1", of
the note types Basic, Basic (and reversed card), Basic (optional reversed
card), Cloze and an own type "Vocabulary" whose first field is a running
number. Two media files: `casa.png` (2 x 2 pixels) on one note and
`hola.mp3` (24 bytes, no real recording) on another.

| File | Content | What it shows |
|---|---|---|
| `legacy.apkg` | exported with "Support older Anki versions" on: `collection.anki21`, a JSON media map, both media files | the export the import reads: 10 word cards and 4 cloze cards in two lessons, one note with audio |
| `current.apkg` | the default export: `collection.anki21b`, compressed | the current format, recognised and refused with a note on how to export |
| `legacy-no-media.apkg` | the legacy export without its media | a picture the package does not hold is counted and left out |

## backup/

Sample backups of an invented learner, Bea, loaded by hand in the backup
module of the test plan. `bea.alb` is a real export of the app in the
browser (format 1.12.0, #4145): one lesson of her own, "Wohnen", made from
`import-table/wohnen.csv` with its two pictures and played to the end. Her
language is taken out, so that a restore keeps the language of the tester's
app. The files hold no key and no address. The other files are `bea.alb`
with one change in its `data.json`:

| File | Change | What it shows |
|---|---|---|
| `bea-neueres-format.alb` | `version` 1.99.0 and a block `zukunft` | a newer format with a part this version skips (#3827) |
| `bea-neueres-format-ohne-zusatz.alb` | `version` 1.99.0 | a newer format this version reads completely |
| `bea-zu-neues-format.alb` | `version` 2.0.0 | refused, the format is too new |
| `bea-unlesbares-format.alb` | `version` `abc` | refused, the format cannot be read |
| `bea-set-geaendert.alb` | progress in a lesson that French A1 no longer has, and French A1 by name | a set held back because its new version would hit progress |
| `bea-quelle-nicht-verbunden.alb` | a set of `astrapi69/alc-psychology` by name | a set whose source is not connected |
| `bea-japanisch.alb` | three review cards with the old answers of Japanese A1, lesson 1 | the note about corrected lessons (#2171) |

## explanation-post-answer.lesson.json

Reference lesson for the post-answer `explanation` field (engine schema
1.13, #2991): one theory step, one multiple_choice exercise WITH an
authored Markdown explanation (rule, word-by-word gloss, examples,
typical mistake), one WITHOUT. Hand-written, Spanish A1 for German
speakers. Served through a page.route-mocked content repo by
`dexie/exercise-explanation.spec.ts` and the feature screenshot
`exercise-explanation/falsche-antwort`.

## matching-long-word.lesson.json

Reference lesson for a matching tile whose word is wider than the tile
(#3174): the "Sprachebenen zuordnen" pairs of alc-psychology lesson 32
(`sets/de/psych-intro/lessons/32-kognition-vertieft.json`), the content the
bug was reported from. The right tile "kleinste bedeutungsunterscheidende
Lauteinheit" carries a 25-character word that overflows a 375px tile
unless it hyphenates or wraps. One theory step, one matching exercise,
domain `psychology` (German on both sides). Served through a
page.route-mocked content repo by the feature screenshots
`matching-animation/matching-long-word` and
`matching-animation/matching-long-word-resolved`.

## ordering-review.lesson.json

Reference lesson for the ordering review after a wrong answer (#3260):
the "Der Ablauf eines Absendens" step of alc-programming React 19 lesson 01
(`sets/de/react-19/lessons/01-actions-useactionstate.json`), one
`ext:al-ordering` exercise with five steps, declared in the lesson's own
`requires_extensions` (the root and set manifests carry none, as in the real repo).
One theory step, one ordering exercise, domain
`programming` (German on both sides). The bundled set has no ordering
exercise. Served through a page.route-mocked content repo by the feature
screenshot `ordering-review/falsche-reihenfolge`, which places the first
two steps swapped and checks in practice mode.

## remote-media.lesson.json

Reference lesson for content from another server (#3803): one theory step
with a Markdown image from `example.com`, one multiple_choice exercise, and
`resources` with a YouTube video and an article. The app loads none of it:
the image renders as a link, the video card shows a local placeholder.
Hand-written, German knowledge content. Served through a page.route-mocked
content repo by the feature screenshots `content-privacy/bild-als-link` and
`content-privacy/video-karte`.

## evaluation-pilot-control.lesson.json

The control lesson of the evaluation pilot, byte-identical to
`sets/de/evaluation-pilot-control/lessons/01-hauptstadt-quiz-kontrolle.json`
in `adaptive-learner-content-test`: ten capitals, six multiple_choice and
four select clozes. e7 (Sweden) and e8 (Norway) carry each other's answer
as a distractor, the case of #3752. Served through a page.route-mocked
content repo by `webkit/select-cloze-tap.spec.ts`.

## cloze-tiles.lesson.json

Reference lesson for a cloze with a word bank (`cloze_mode: "tiles"`,
#3927): a pattern drill with two worked examples, then a sentence whose
two blanks take the same word in different case. Hand-written, German.
Served through a page.route-mocked content repo by
`dexie/cloze-tiles.spec.ts` and the feature screenshots, and imported by
hand in test plan case TC-1067.

## multiple-choice-device-check.lesson.json

Reference lesson for the native `multiple_choice` type: two theory steps,
two single choice questions, one with several right answers, two select
clozes. Own wording in the style of a driving test, German. Played by
`dexie/multiple-choice-device-check.spec.ts`.

## theory-only-batch.lesson.json

A lesson without exercises, so that the batch generation button stays
active (#1896). Used by `dexie/batch-generate-disabled.spec.ts`.

## mixed-set.zip

A set with one valid lesson and one broken lesson file: the import keeps
the valid one and reports the other as skipped. Used by
`dexie/lesson-import-export.spec.ts`.
