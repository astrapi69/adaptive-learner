# Authoring lesson content

This guide describes, step by step, how to set up a new lesson set
for the Adaptive Learner content loader. Anyone who wants to build
a language or topic set - for their own use or as a contribution
to the public content pool - should read it through once before
the first lesson.

## What is a content set?

A **content set** is a versioned bundle of lessons that a user can
download via the set browser page (`/content`). The content-loader
plugin (v1.27.0) handles discovery, download, caching and version
reconciliation in both storage modes.

A set has three levels:

1. **Root manifest** (`manifest.yaml`) - lists every set in the
   repo. Read by the set browser for the source catalog.
2. **Set manifest** (`sets/{set-id}/manifest.yaml`) - sibling of
   the root manifest, lists the lesson files of the specific set.
3. **Lesson files** (`sets/{set-id}/lessons/NN-slug.json`) - one
   JSON file per lesson, validated against the lesson schema on
   every download (see *The schema is the single source of truth*
   below).

The sets shipped with Adaptive Learner live in the separate
content repo [`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
(checked out as a sibling checkout `../adaptive-learner-content` and
bundled offline into the GitHub Pages build via
`frontend/scripts/copy-bundled-content.mjs`) and serve well as a
template. The current size of the library (lesson / set / domain
counts, the per-set table, and the active domains) is the
CONTENT-STATS block in the project [`README.md`](https://github.com/astrapi69/adaptive-learner#readme) -
that block is the single source of truth, generated from a fresh
content checkout, so this guide does not duplicate the numbers.

## The schema is the single source of truth (EXP-039)

The lesson/exercise format has **one canonical definition**: the
lesson JSON Schema shipped by the
[learn-content-engine](https://github.com/astrapi69/learn-content-engine)
npm package (immutable per published release). Inside this app the
**structural** Pydantic layer in the content-loader plugin
(`adaptive_learner_content_loader.schema`) is **regenerated** from that
mirror (`scripts/generate_pydantic_models.py`); the semantic
cross-field rules are not re-implemented in the app, they are the engine's
(`learn-content-engine/rules`), run at authoring time and in the frontend
before a user set is saved. `make sync-schema` refreshes the
mirror and re-emits the derived artefacts, and byte-parity gates prove
`schema/*.json` equals the pinned engine release. The places that used to
drift can no longer:

- `schema/lesson.schema.json` (+ siblings) - the machine-readable
  JSON Schema (Draft 2020-12). Reference it from a lesson `.json`
  via a top-level `"$schema"` key to get IDE autocomplete and
  inline validation.
  Public address (for an AI that cannot read this repository): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- `schema/quality-rules.json` - the shared quality minimums (e.g.
  exercise counts, free-text accept counts), mirrored from the
  engine. The client-side content validator reads the same numbers
  straight from the engine package (`QUALITY_MINIMUMS`), not from a
  second hand-kept copy.
- The [Lesson format reference](lesson-format-reference.md) MkDocs
  page is generated, in every help language (**do not hand-edit
  it**); it follows the engine mirror, so re-run `make sync-schema`
  after a re-pin. The frontend TypeScript lesson types are not
  generated: they come straight from the `learn-content-engine`
  package.

A drift gate (`make sync-schema-check`, part of `release-test`,
plus `backend/tests/test_lesson_schema_drift.py` in `make test`;
the backend CI also checks the Pydantic layer on every PR that
touches the backend or a plugin with `generate_pydantic_models.py --check`)
fails if any generated artefact diverges from the pinned engine mirror. The chain
closure is the app-vs-engine byte-parity gate: `make
engine-parity-check` (`scripts/check_engine_schema_parity.py`), the
offline pin `engine-schema-parity.test.ts`, and the pin-coherence
test `engine-pin.test.ts` (`frontend/package.json` dependency ==
`schema/engine-version.txt`). The content repos mirror **the pinned
engine release** (not this repo) and validate against that mirror in
their own CI.

**Format-change procedure (schema authority in the engine):** a
change to the lesson format starts in the engine, or is ratified
there - engine PR + npm release first; then this app bumps the engine
pin (`frontend/package.json` + `schema/engine-version.txt`) and re-runs
`make sync-schema`, which refreshes the mirror and regenerates the
structural Pydantic layer (a new semantic rule ships in the engine, the
app does not copy it); then the content repos re-pin `engine-version.txt`. A hand-edit to
the mirror (or a stale pin) turns the byte-parity gates red; the
forgotten step is visible, never silent drift.

## Language pairs (v1.44.0)

Every content set declares the language PAIR it teaches:

- **`target_language`** - what the learner LEARNS (e.g. `fr`).
- **`source_language`** - what the learner already SPEAKS, i.e.
  the language in which the card **`back`** fields, **`notes`** and
  the **theory** text are written (e.g. `de`).

This is exactly what makes "French for English speakers" a
*different* set from "French for German speakers": same target
(`fr`), different source language (`en` vs. `de`), different
explanation language. A learner only sees sets whose
`source_language` matches a language they speak (app language plus
optional additional languages in Settings → Learning).

Set IDs encode the pair as `{target}-{level}-from-{source}`
(e.g. `fr-a1-from-de`), and every set declares a **`path`** that
points to its source-language directory (`sets/de/fr-a1`). A set
also carries **`title`** (in the source language, what the learner
reads) and **`title_native`** (in the target language, as a
secondary title).

Both codes are BCP 47 language tags in canonical form: the shortest
code (`de`, `pt-BR`), three letters for languages without a
two-letter code (`gsw`, `yue`, `fil`). A tag that is not well-formed
(`de_DE`, empty) is an error (`E-LANG-TAG`); a non-canonical spelling
(`EN`, `deu`) is a warning (`W-LANG-TAG-CANONICAL`). For a language
set (`domain` absent or `language`) the engine warns when
`source_language` equals `target_language` or `title_native` is
missing (`W-LANG-PAIR-SAME`, `W-SET-TITLE-NATIVE`); the app's share
check blocks both. A set of another domain needs neither.
Sets before v1.2 without these
fields still load: the old `language` key is accepted as
`target_language`, and `source_language` falls back to `en`.

## Directory layout

The tree is organized by SOURCE LANGUAGE, then target+level:

```
my-content-repo/
  manifest.yaml               # Root: lists every set (with path + pair)
  sets/
    de/                       # Source language: German
      fr-a1/                  # Target French, level A1  -> ID fr-a1-from-de
        manifest.yaml         # Set: lists the lessons
        lessons/
          01-begruessung.json
          ...
        assets/               # optional images / audio
    en/                       # Source language: English
      fr-a1/                  # -> ID fr-a1-from-en
        ...
```

### Search index (`search-index.json`)

Content discovery and search (the *Discover* surface) is driven by
a lean `search-index.json` published at the repo root (~4 KB,
metadata only - no card content). The official content repo
provides it, and the app fetches the indices of every configured
repo client-side (CORS-safe, cached in localStorage with a 24 h
stale-while-revalidate TTL) so a learner can FIND a set before
downloading it. Each entry advertises the set's `id`, `name`,
`description`, `source_language` / `target_language`, `level`,
`domain`, `lesson_count`, `card_count`, `tags`, an `ai_validated`
flag, a `trust_level`, an optional companion `book`, and an
`updated_at` timestamp. Keep it in sync with the set manifests; a
PR to the official repo regenerates it.

## Bonus lessons (app convention)

A lesson file whose name starts with `bonus-` (for example
`bonus-deep-dive.json`) is a **bonus lesson**. This is an app-side
naming convention - the lesson file itself follows the normal lesson
schema, nothing changes in the engine or the manifest.

What the app does with it:

- The set page sorts bonus lessons to the end of the lesson list and
  shows them with a "Bonus" badge.
- While the learner's game mode (and its bonus switch) is on, a bonus
  lesson is visible but locked until every regular lesson of the set
  is completed with at least one star; the unlock condition is shown
  as a tooltip.
- With the game mode off, a bonus lesson behaves like any other
  lesson - the gate is game-mode dramaturgy, never a content wall.
- Bonus lessons never count toward unlock conditions themselves: the
  set's flash round and the bonus unlock both look at the regular
  lessons only.

Authoring guidance: keep bonus lessons genuinely optional (extra
depth, curiosities, a harder challenge) - the set must stay complete
without them.

## Manifest format

The manifest field schema (the root `manifest.yaml` that lists the
repo's sets, with every required and optional field) lives in the
engine reference:
[learn-content-engine, Manifest format](https://github.com/astrapi69/learn-content-engine/blob/main/docs/lesson-format.md#manifest-format).
The field list is deliberately not repeated here: the engine's strict
schema (unknown fields are rejected) validates every manifest, and the
engine reference is its single authoritative description. Author the language-pair fields
(`target_language` / `source_language`) as described under
[Language pairs](#language-pairs-v1440); the pre-v1.2 `language` alias
still loads but is discouraged for new sets.

The optional **`visibility`** field (engine 0.14.0+, `visible` when
absent) is a **display hint** for consumer apps: `visibility: hidden`
asks the app not to surface the set to learners - meant for
reference/conformance fixtures that must stay in the repo for engine
validation but are not learner content. The app filters hidden sets
out of the browse and discover surfaces (even when already cached);
the engine still validates them. There is no app-side hidden-set
list to maintain.

App-specific loader behaviour to keep in mind:

- The set manifest lists every lesson file under `metadata.lessons`,
  and the content loader iterates that list **in the given order**:
  the file names on disk are irrelevant, only the manifest order
  counts:

  ```yaml
  metadata:
    lessons:
      - 01-intro.json
      - 02-articles.json
      - ...
  ```

- A set's optional `evaluation` block
  ([engine reference](https://github.com/astrapi69/learn-content-engine/blob/main/docs/lesson-format.md#evaluation))
  takes effect in the app only in **exam mode**: there it replaces
  the learner's own pass threshold and grades the same first pass
  by its scheme (`percent`, `pass_fail` or `grades`), its `title`
  replaces the "Exam result" heading, `report: detailed` opens the
  detailed evaluation, and the star rating is not shown. Practice
  and the other modes ignore the block.

## Lesson schema

Each lesson is a single JSON file: top-level metadata (`id`, `title`,
`description`, `estimated_minutes`), a list of **cards** (the smallest
learnable units - stable ids, front/back pairs, Markdown `notes`,
`tags` for the SRS) and a list of **steps**, each either a THEORY step
(a Markdown `body`, optionally an `example_url` link or inline
`examples`) or an EXERCISE step (exactly one exercise).

The complete, field-by-field format reference - every field, every
exercise type, every cloze mode, with JSON examples that are validated
by the engine's test suite - lives in the **engine reference**:

- [learn-content-engine - `docs/lesson-format.md`](https://github.com/astrapi69/learn-content-engine/blob/main/docs/lesson-format.md) <!-- doc-ref-exempt: a learn-content-engine path, linked to that repository -->
  - the canonical lesson-format reference for authors and third-party
  validators (no app checkout needed)
- the machine-readable schema bundled with every engine release:
  `import schema from "learn-content-engine/schema/lesson.schema.json"`
- the in-app twin: the generated
  [Lesson format reference](lesson-format-reference.md)

The engine's bundled schema is byte-identical to this repo's generated
`schema/lesson.schema.json` (enforced by `make engine-parity-check`),
so "validates against the engine" and "validates in the app" are the
same statement.

## Which exercise type for which learning goal

Pick the exercise type by the **learning goal**, not by variety. Word-by-word
exact-match grading - a whole-sentence `word_tiles`, or a full-sentence
`free_text` - fails for **free production**: a concept can be phrased many
correct ways, so a content-correct learner gets marked wrong word by word. That
is the most demotivating moment an authored lesson can produce. Match the type
to the goal instead:

| Learning goal | Right type |
|---|---|
| A fact with one answer | `cloze` (a blank) |
| Recognise a concept | multiple choice (`cloze` in `select` mode) / `matching` |
| Define a concept | `cloze` with key-term blanks |
| Free explanation / transfer / comparison | no exact-match type yet - use `cloze` / multiple choice for now; self-assessment is planned |
| Sentence with one unambiguous word order (language learning) | `word_tiles` |

Rule of thumb: reserve `word_tiles` for sentences whose word order is genuinely
unique (a translation drill), and author definitions and facts as `cloze` (or
multiple choice via `cloze` `select` mode). Never put a free-form definition
into `word_tiles` or full-sentence `free_text` - there is no fair exact-match
grading for it. Full analysis: see EXP-041
(`docs/explorations/EXP-041-aufgabentyp-eignung-und-faire-bewertung.md`).

## Exercise type catalog (status)

One reference of every exercise type: what ships, what is expressible without
a new type, what is a candidate, and what is deliberately excluded. The
canonical model is **not** extended on spec - a type ships only with its
renderer (the `SUPPORTED_EXERCISE_TYPES` registry must equal the
`ExerciseType` enum; a parity test enforces it, the lesson learned from the
v1.4-preview / `picture_choice` cases). New types are added on concrete content
demand via the [Adding a new exercise type](adding-exercise-type.md) recipe.

### Implemented (the `ExerciseType` enum)

| Type | For what (learning goal, EXP-041) | Note |
|------|-----------------------------------|------|
| `matching` | Recognise / pair concepts | Drag-pair, ≥ 3 pairs. |
| `picture_choice` | Recognise from a real **image** | ≥ 2 images, exactly one correct. Not for text MC. |
| `free_text` | Produce a short, fact-shaped answer | Exact-match, then Levenshtein ≤ 1. |
| `word_tiles` | One unambiguous word order (language) | Tiles shuffled; `accept_orderings` for variants. |
| `cloze` (`type`) | A fact with one answer | One `<input>` per blank. |
| `cloze` (`select`) | Single multiple choice (legacy vehicle) | Renders as tappable buttons (#1342). `accept[0]` correct + `distractors`. |
| `cloze` (`tiles`) | Practise a sentence pattern, blanks from a word bank | A tap fills the next blank. Bank: each blank's `accept[0]` + `distractors` (#3927). |
| `cloze` (`multiselect`) | "Select all that apply" (legacy vehicle) | Exact-set match over `accept` (all correct) + `distractors` (#1195). |
| `multiple_choice` | **Native text multiple choice** (schema v1.6, #1525) | `options` (`{text, correct?}`, unique texts) + `multiple`. Single = exactly one correct; multi = exact-set match, no partial credit. |

Since schema v1.6 there is a native `multiple_choice` type. It **coexists**
with the `cloze` `select`/`multiselect` vehicle (EXP-036 §4.3, #890) - existing
cloze-based MC stays valid, nothing is deprecated. Prefer `multiple_choice` for
new text-MC content: correctness is a per-option flag, so the
accept/distractor-disjointness pitfall cannot happen. See
[Multiple Choice authoring](#multiple-choice-authoring).

### Extension tier (the `ext:` namespace)

Beyond the closed core enum there are exercise types in the
`ext:<vendor>-<name>` namespace. They are structurally opaque to the core
schema: a lesson using them declares them in `requires_extensions`, and
the payload is validated by the registered extension, never by the core
schema. The mechanism is described in the engine reference
[learn-content-engine - `docs/extensions.md`](https://github.com/astrapi69/learn-content-engine/blob/main/docs/extensions.md). <!-- doc-ref-exempt: a learn-content-engine path, linked to that repository -->
The app has adopted twelve extension types (`SUPPORTED_EXT_EXERCISE_TYPES` in
the `ExerciseDispatcher`; a parity gate keeps dispatcher and load guard in
sync, so everything loadable is renderable):

| Type | For what | Payload (`ext_payload`) | Adopted |
|------|----------|-------------------------|---------|
| `ext:al-categorization` | Sort terms into groups | `categories: [{name, items[]}]`, at least 2 buckets | #1591 (first extension type, inventory #1579) |
| `ext:al-error-correction` | Correct a faulty text | `tokens[]` + `error_index` + `accept[]` | #1593 |
| `ext:al-reading-comprehension` | Reading comprehension (passage + questions) | `passage` + `questions[]` (each a `multiple_choice` / `free_text` sub-question) | #1603 |
| `ext:al-graded-quiz` | Graded quiz | `questions[]` (each with `points`) + optional `pass_threshold` | #1616; the demo reference set is hidden from Discover / My Content (#1702) |
| `ext:al-dictation` | Audio dictation (listen, then transcribe) | `audio` (an `assets/` clip or a data URI embedded via the editor upload, #1911) + `accept[]` (tolerant transcription match) | #1881 (fifth adoption) |
| `ext:al-image-description` | Describe an image (image + free-text description) | `image` (an `assets/` path or an embedded data URI) + `accept[]` (tolerant description match) | #2095 (sixth adoption) |
| `ext:al-speak-and-record` | Speak and record (listen/reveal a sentence, record yourself) | `sentence` + optional `audio` (reference clip; falls back to speech synthesis without one) | engine#68 idea 3 (seventh adoption; deliberately UNGRADED - no correct/incorrect, no SRS row) |
| `ext:al-audio-choice` | Gapped sentence with audio options (listen, pick the word that fits) | `sentence` (with a `___` gap) + `options[]` (each `audio` + optional `is_correct: "true"`, exactly one correct) | engine#68 idea 1 (eighth adoption; no `label` on an option by design - a visible word would spoil the listening exercise) |
| `ext:al-audio-tiles` | Build a translation from word tiles, by ear | `audio` (source language) + `tiles[]` (target language) + optional `accept_orderings[][]` | engine#68 idea 2 (ninth adoption; reuses the same tile mechanic as `word_tiles`, just with audio instead of a visible source sentence) |
| `ext:al-ordering` | Put steps into the right order | `items[]` in the correct order (at least 2, no duplicates) | #3110 |
| `ext:al-parsons` | Put code lines into the right order and indentation | `lines[]` (each `code` + `indent`, 0-based) in the correct order + optional `language` for highlighting | #3110; repeated lines are allowed |
| `ext:al-hotspot` | Tap the right spot in an image | `src` (an `assets/` path) + `zones[]` (`rect` or `circle`, coordinates in percent of the image; at least 2, exactly one with `is_correct: "true"`) | #3110 |

**Two authoring paths.** Extension exercises can be authored (a) directly as
content-repo JSON (the canonical path, described in the engine reference), or
(b) in the app. The Lesson Creator gained an **extension-authoring wizard**
(#1852), reached from the *Advanced exercise types* template on step 1, that
covers ten of the twelve types (#1859 categorization + error-correction, #1865
reading-comprehension + graded-quiz, #1887 dictation, #2095 image
description, #2817 speak-and-record, #3110 ordering, parsons and hotspot). Dictation is also reachable from the core exercise-type picker
on step 3, behind a generalized `requires_extensions` gate (#1895).
**`ext:al-audio-choice` and `ext:al-audio-tiles` are not in the wizard**: only
content-repo JSON (path a) can author them. Either path emits the same lesson JSON and sets
`requires_extensions` (versioned, e.g. `ext:al-dictation@1`).

#### Example per extension type

Each block is the exercise object as it appears in a lesson `.json`; the
type-specific data lives under `ext_payload`. The canonical field reference
is the engine's `docs/extensions.md`. <!-- doc-ref-exempt: a learn-content-engine path, linked to that repository -->

```json
{
  "type": "ext:al-categorization",
  "prompt": "Sort each word into fruit or vegetable.",
  "ext_payload": {
    "categories": [
      {"name": "Fruit", "items": ["apple", "banana"]},
      {"name": "Vegetable", "items": ["carrot", "potato"]}
    ]
  }
}
```

```json
{
  "type": "ext:al-error-correction",
  "prompt": "One word is wrong. Correct it.",
  "ext_payload": {
    "tokens": ["The", "two", "child", "are", "playing"],
    "error_index": 2,
    "accept": ["children"]
  }
}
```

```json
{
  "type": "ext:al-reading-comprehension",
  "prompt": "Read the text and answer.",
  "ext_payload": {
    "passage": "Marie is sitting in a café. She orders a coffee and reads a book.",
    "questions": [
      {
        "prompt": "Where is Marie?",
        "type": "multiple_choice",
        "options": [
          {"text": "In a café", "correct": true},
          {"text": "At home"},
          {"text": "At the station"}
        ]
      }
    ]
  }
}
```

```json
{
  "type": "ext:al-graded-quiz",
  "prompt": "Greetings quiz.",
  "ext_payload": {
    "pass_threshold": 60,
    "questions": [
      {
        "prompt": "How do you say 'hello' in French?",
        "type": "multiple_choice",
        "points": 1,
        "options": [
          {"text": "Bonjour", "correct": true},
          {"text": "Merci"},
          {"text": "Au revoir"}
        ]
      }
    ]
  }
}
```

```json
{
  "type": "ext:al-dictation",
  "prompt": "Listen and type what you hear.",
  "ext_payload": {
    "audio": "assets/audio/comment-ca-va.mp3",
    "accept": ["Comment ça va ?", "Comment ca va"]
  }
}
```

```json
{
  "type": "ext:al-image-description",
  "prompt": "Look at the image and describe it.",
  "ext_payload": {
    "image": "assets/images/mouse.jpg",
    "accept": ["mouse", "a mouse"]
  }
}
```

```json
{
  "type": "ext:al-speak-and-record",
  "prompt": "Listen to the sentence, reveal it, then record yourself saying it.",
  "ext_payload": {
    "sentence": "Je suis ici.",
    "audio": "assets/audio/je-suis-ici.mp3"
  }
}
```

`audio` is optional on `ext:al-speak-and-record`: when absent, the app reads
the `sentence` text aloud via speech synthesis instead of playing an authored
clip. No `accept` field - the exercise is ungraded, there is nothing to check
the recording against.

```json
{
  "type": "ext:al-audio-choice",
  "prompt": "Listen to the words and pick the one that fits.",
  "ext_payload": {
    "sentence": "Je ___ ici.",
    "options": [
      {"audio": "assets/audio/suis.mp3", "is_correct": "true"},
      {"audio": "assets/audio/es.mp3"},
      {"audio": "assets/audio/sommes.mp3"}
    ]
  }
}
```

```json
{
  "type": "ext:al-audio-tiles",
  "prompt": "Listen to the sentence, then build the translation.",
  "ext_payload": {
    "audio": "assets/audio/je-suis-ici.mp3",
    "tiles": ["Je", "suis", "ici"]
  }
}
```

```json
{
  "type": "ext:al-ordering",
  "prompt": "Put the steps of making tea into the right order.",
  "ext_payload": {
    "items": ["Boil the water", "Pour it over the tea", "Let it steep", "Take the tea out"]
  }
}
```

```json
{
  "type": "ext:al-parsons",
  "prompt": "Arrange the code so that it prints 0, 1 and 2.",
  "ext_payload": {
    "language": "python",
    "lines": [
      {"code": "for n in range(3):", "indent": 0},
      {"code": "print(n)", "indent": 1}
    ]
  }
}
```

```json
{
  "type": "ext:al-hotspot",
  "prompt": "Tap Paris.",
  "ext_payload": {
    "src": "assets/images/europe.png",
    "zones": [
      {"shape": "circle", "coords": {"cx": 40, "cy": 55, "radius": 5}, "is_correct": "true"},
      {"shape": "rect", "coords": {"x": 60, "y": 20, "width": 15, "height": 10}}
    ]
  }
}
```

Neither type carries a visible word next to the audio by design - on
`ext:al-audio-choice` a `label` on an option would spoil the exercise the same
way alt-text would spoil `ext:al-image-description`. Their `assets/` paths
resolve through the same `useAsset` chain as any other audio clip; an
embedded `data:audio/…` URI works the same way.

### Lesson-wizard availability

Playable (a renderer exists), generatable (the AI mix can produce it) and
manually addable (you add and edit one by hand in step 3) are three different
things. All six core types are playable AND generatable: the type picker in
the create-lesson wizard (`ALL_TYPES` in `ExerciseGenerator.tsx`) offers every
core type, and every step-3 exercise is inline-editable and reorderable, with
a manual **+ Add exercise** button (#1849, #1853).

| Type | Playable | Generatable (AI mix) | Manually addable (step 3) |
|------|----------|----------------------|---------------------------|
| `matching` | yes | yes | yes |
| `free_text` | yes | yes | yes |
| `cloze` | yes | yes | yes |
| `word_tiles` | yes | yes | yes |
| `picture_choice` | yes | yes | yes |
| `multiple_choice` | yes | yes (#1853; single/multi mode control #1888) | yes |
| `ext:al-dictation` | yes | no | yes, via the core picker (#1895) or the extension wizard (#1887) |
| `ext:al-categorization` | yes | no | via the extension wizard (#1859) |
| `ext:al-error-correction` | yes | no | via the extension wizard (#1859) |
| `ext:al-reading-comprehension` | yes | no | via the extension wizard (#1865) |
| `ext:al-graded-quiz` | yes | no | via the extension wizard (#1865) |
| `ext:al-image-description` | yes | no | via the extension wizard (#2095) |
| `ext:al-speak-and-record` | yes | no | via the extension wizard (#2817) |
| `ext:al-audio-choice` | yes | no | no - not yet in the wizard (adaptive-learner#2817); content-repo JSON only |
| `ext:al-audio-tiles` | yes | no | no - not yet in the wizard (adaptive-learner#2817); content-repo JSON only |
| `ext:al-ordering` | yes | no | via the extension wizard (#3110) |
| `ext:al-parsons` | yes | no | via the extension wizard (#3110) |
| `ext:al-hotspot` | yes | no | via the extension wizard (#3110) |

Extension types are authored in the extension wizard or as content-repo
JSON, never mixed into the core AI generation. `ext:al-audio-choice` and
`ext:al-audio-tiles` can only be authored as content-repo JSON.

**Listen-first is a mode, not a type.** Since #1687 (decision #1600,
option A) `free_text` and `matching` exercises can carry an audio-first
element (listen first, then answer). The exercise's type does not change.
Option B of the same decision, a dictation type, shipped as the
`ext:al-dictation` extension (#1881), documented in the extension tier above.

### The Lesson Creator as an authoring tool

The in-app Lesson Creator (`/create-lesson`) is a full authoring surface, not
only an AI-generate button:

- **Every step-3 exercise is editable in place.** Each generated or added
  exercise opens in an inline editor (all six core types, plus the extension
  editors); reorder by drag, delete, or regenerate the whole mix (#1845).
- **Add an exercise by hand.** The **+ Add exercise** button picks a type and
  appends an empty exercise straight into the inline editor, so you can author
  without any AI generation (#1849, #1853). The picker lists the six core types
  plus dictation (#1895).
- **The example sentence drives generation.** A card (step 2) can carry an
  optional **example sentence**. It is what enables `cloze` and `word_tiles`
  generation for that card (for cloze, the sentence must contain the card's
  front term so it can be blanked out), and a card image enables
  `picture_choice`. Without them those types are silently skipped, and step 3
  explains which selected type produced nothing (#1847, #1848).

### Expressible without a new type (conventions, not types)

| Concept | How |
|---------|-----|
| True/False, Yes/No | Two-option `multiple_choice` (or a two-option `cloze` `select`) |
| Dropdown / radio / checkbox | Presentation of `multiple_choice` / cloze select - not separate types |

### Planned if needed (candidates - NOT a commitment)

| Candidate | Near | When |
|-----------|------|------|
| Ordering / sorting | `word_tiles` | Only on concrete content demand, then via the recipe. |
| Number field (numeric compare) | `free_text` | Only on concrete content demand, then via the recipe. |

### Deliberately excluded

| Excluded | Why (one line) |
|----------|----------------|
| Essay / long text / drawing / formula / peer review / free self-assessment | Not binary SRS-gradable; self-assessment deferred (#1268). |
| Audio / video / file upload | Storage + infrastructure; conflicts with offline-first. Two named exceptions: short authored audio clips (dictation, image-description, and `ext:al-audio-choice`'s options / `ext:al-audio-tiles`'s sentence audio) that the exercise editor embeds into the lesson as a data URI or that ship as an `assets/` file in the content repo, and `ext:al-speak-and-record`'s own learner recording (`MediaRecorder`, stored per-user in Dexie or the backend, NOT embedded in the lesson itself) - with an explicitly measured storage footprint (24kbps bitrate cap; adaptive-learner#2818 tracks the still-open total-volume question). |
| Hotspot / simulation / memory / crossword | Build effort without SRS value (a later, separate decision if ever). |
| Matrix / Likert / slider | Survey types, not learning types. |
| Date / time pickers | Form types, not learning types. |

### Video content: link it, don't ship it

Native video (and audio) upload is deliberately excluded (see the table
above): storing media assets locally conflicts with the offline-first
storage limits. The recommended pattern delivers the same learning value
without shipping a single byte of video - link the video externally and
build a reading-comprehension exercise on its transcript.

**1. Link the video as companion media.** Add it to the lesson's
`resources[]` (a `LessonResource`, EXP-029) so it renders in the lesson's
*Explore further* ("Vertiefe das Thema") section. A YouTube clip uses
`type: "youtube"`:

```json
"resources": [
  {
    "type": "youtube",
    "title": "Se présenter en français (A1)",
    "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
    "language": "fr",
    "level": "A1",
    "free": true
  }
]
```

**2. Assess understanding with the transcript.** Add an
`ext:al-reading-comprehension` exercise whose `passage` is the video's
transcript (or a self-contained excerpt from it), with the comprehension
questions over it:

```json
{
  "type": "ext:al-reading-comprehension",
  "prompt": "Watch the video, then answer.",
  "ext_payload": {
    "passage": "Bonjour ! Je m'appelle Camille. J'ai vingt-cinq ans et j'habite à Lyon. Je suis étudiante et j'aime la musique.",
    "questions": [
      {
        "prompt": "Où habite Camille ?",
        "type": "multiple_choice",
        "options": [
          {"text": "À Lyon", "correct": true},
          {"text": "À Paris"},
          {"text": "À Marseille"}
        ]
      }
    ]
  }
}
```

The exercise is fully offline and SRS-graded like any other; the video is
optional enrichment reached through *Explore further*, so a learner with
no connectivity still gets the transcript-based comprehension.

**The transcript pays for itself twice.** A transcript (or captions) is
already the accessibility baseline any video should carry for WCAG. Here
that same transcript becomes the `passage` of the comprehension exercise:
one artefact, two uses, accessibility compliance and a gradable exercise
from the same source.

## Exercise type reference

The per-type field reference - `matching`, `picture_choice`,
`free_text`, `word_tiles`, `multiple_choice` and `cloze` with its
`type` / `select` / `multiselect` modes: required fields, JSON examples and the semantic
rules (cloze `___` markers == `blanks`, `card_ids` referential
integrity, multiselect accept/distractor disjointness, picture-choice
exactly-one-correct) - lives in the engine reference:
[learn-content-engine - `docs/lesson-format.md`](https://github.com/astrapi69/learn-content-engine/blob/main/docs/lesson-format.md). <!-- doc-ref-exempt: a learn-content-engine path, linked to that repository -->
Every JSON example there is extracted and validated by the engine's
test suite, so the reference cannot rot. The app-specific authoring
conventions below stay here.

### Multiple Choice authoring

**Preferred (schema v1.6+, #1525): the native `multiple_choice` type.**
Options carry their own `correct` flag, so there are no separate
accept/distractor lists to keep disjoint. `multiple: false` (default) is
single choice (exactly one correct); `multiple: true` is "select all
that apply" (exact-set grading, no partial credit):

```json
{
  "id": "ex-capital",
  "type": "multiple_choice",
  "prompt": "What is the capital of France?",
  "card_ids": ["card-paris"],
  "options": [
    {"text": "Paris", "correct": true},
    {"text": "Berlin"},
    {"text": "Madrid"},
    {"text": "Rome"}
  ]
}
```

**Legacy vehicle (still fully valid - coexistence, nothing deprecated):**
before v1.6, text MC was authored as `cloze` `select` mode (EXP-036
§4.3, #890). A single-answer question is a one-blank cloze: the
`sentence` (ending in `___`) is the question, the blank's `accept[0]` is
the correct option, and `distractors` are the wrong options. Example:
`"sentence": "The capital of France is ___."`,
`"blanks": [{"accept": ["Paris"]}]`, `"cloze_mode": "select"`,
`"distractors": ["Berlin", "Madrid", "Rome"]`.

You can also put the whole question in `prompt` and use a bare
`"sentence": "___"` - the renderer shows a `<select>` of the correct
answer + distractors, grades the pick, gives feedback and feeds the SRS:

```json
{
  "id": "ex-hook-state",
  "type": "cloze",
  "prompt": "Which hook manages local state in a function component?",
  "card_ids": ["card-usestate"],
  "sentence": "___",
  "blanks": [{"accept": ["useState"]}],
  "cloze_mode": "select",
  "distractors": ["useEffect", "useContext", "useRef"]
}
```

> **Never author text multiple choice as `picture_choice`.** That type is
> for real image assets only; for text options it renders placeholder
> tiles, not a usable control (cf.
> astrapi69/adaptive-learner-content-test#10). Text MC is
> `multiple_choice` (preferred) or `cloze` `select` mode, as above.

**"Select all that apply"** (two or more correct answers, e.g. a
driving-licence exam question) uses `cloze_mode: "multiselect"`:

```json
{
  "type": "cloze",
  "cloze_mode": "multiselect",
  "sentence": "Which cities are in Germany?",
  "accept": ["Berlin", "Hamburg"],
  "distractors": ["Vienna", "Zurich"]
}
```

**Word bank** (a pattern drill) uses `cloze_mode: "tiles"`: the bank
holds the first `accept` entry of every blank plus the `distractors`. A
distractor must not be an accepted answer of any blank; without
distractors the task is only about the order:

```json
{
  "type": "cloze",
  "cloze_mode": "tiles",
  "examples": [{"content": "Ich gehe heute ins Museum."}],
  "sentence": "Wir ___ am Samstag ___ Kino.",
  "blanks": [{"accept": ["gehen"]}, {"accept": ["ins"]}],
  "distractors": ["geht", "in die"]
}
```

**Multiple blanks per cloze** are supported: each `___` in the
sentence is mapped in order to the next entry in `blanks`. Each
blank can have its own hint + placeholder + accept list. The
element SRS fans out one ElementAttempt per blank - someone who
fills blank A fluently but constantly misses blank B gets
blank-granular mastery tracking.

**Token roles on cards (Phase 52I / v1.35.0)** - optional card
metadata that lets the cloze generator at runtime (review sessions
+ the end-of-lesson correction round) choose a semantically
meaningful blank:

```json
{
  "id": "art-un",
  "front": "un chat",
  "back": "eine Katze",
  "tags": ["article"],
  "token_roles": [
    {"token": "un", "role": "article"}
  ]
}
```

Closed enum of roles: `article` / `verb` / `noun` /
`adjective` / `preposition` / `gender_marker` / `tense_marker`.
Adding a role is a minor schema version bump - do not extend it
inline.

## Non-Latin scripts: transliteration convention

Binding rules for sets whose target language uses a non-Latin script
(Japanese, Chinese, Korean, Greek, Hindi, ...). Established and applied
in the content repo - precedents:
[content#90](https://github.com/astrapi69/adaptive-learner-content/issues/90),
[content#91](https://github.com/astrapi69/adaptive-learner-content/issues/91);
remaining-gap sweeps:
[content#106](https://github.com/astrapi69/adaptive-learner-content/issues/106),
[content#107](https://github.com/astrapi69/adaptive-learner-content/issues/107).

**1. Direction rule.** Transliteration is only for the non-Latin
**target** language when the source language writes Latin script
(de→ja, de→zh, de→ko, ...). A non-Latin **source** language with a
Latin-script target (hi→en, el→fr) gets no transliteration - the
learner already reads their own script.

**2. Format.** Round parentheses directly after the original:
こんにちは (konnichiwa). In theory steps always; in options and
prompts only where it is harmless (see the non-betrayal rule).

**3. Non-betrayal rule (the core).** The transliteration must never
give away the solution. Script-reading tasks, tone recognition,
`word_tiles` tiles and cloze sentence contexts stay WITHOUT
transliteration on the queried element; meaning tasks get it. When in
doubt, leave it out.

- Positive example (meaning matching, content#91): the matching pair
  `{"left": "妈 (mā)", "right": "Mama / Mutter"}` - the queried
  knowledge is the meaning, so the reading aid betrays nothing.
- Negative example (script reading, content#91): the
  `ko-a1/01-hangul-lesen` script-reading exercises stay without
  transliteration, because the romanization IS the answer
  (character → sound); `가 (ga)` in the prompt would hand the
  learner the solution.

**4. Standard romanization per language, consistent within a set:**
Japanese Hepburn, Chinese Pinyin WITH tone marks, Korean Revised
Romanization, Greek/Hindi a common simplified transliteration. Never
mix systems inside one set.

**5. Typing tasks** (`free_text` / cloze `type` mode): `accept[0]` is
the canonical romanized form; additionally accept common variants -
Japanese: Kunrei spellings (si/ti/tu/hu/zi, e.g. `konnitiwa` next to
`konnichiwa`); Chinese: toneless Pinyin (`nihao` next to `nǐ hǎo`);
Korean: widespread alternatives (e.g. `annyeong haseyo`). Memory
hook: **an exercise must never fail on the learner's keyboard.**
Precedent (IME blocker, content#107): a cloze that accepted only 가
was unsolvable without a Korean IME - the romanized `ga` had to be
accepted as well.

Which type carries which learning goal: see the
[exercise type catalog](#exercise-type-catalog-status).

## Exercise direction (v1.46.0 / EXP-018)

Every exercise accepts an optional `direction` field that
specifies in which direction the learner practices the card:

- `target_to_source` (default) - RECEPTIVE: the target language is
  shown, the source language is recognized (easier).
- `source_to_target` - PRODUCTIVE: the source language is shown,
  the target language is produced (harder).
- `both` / `random` - leaves the choice of a concrete direction
  per attempt to the renderer / adaptive generator.

```json
{
  "type": "matching",
  "direction": "source_to_target",
  "card_ids": ["bonjour"],
  "pairs": [{ "left": "Bonjour", "right": "Guten Tag" }]
}
```

The field is additive - the schema stays at version 1.2, and
lessons without `direction` behave exactly as before (receptive).
The SRS tracks mastery per direction: a receptively mastered card
is not yet productively mastered. Cloze exercises are
context-bound and ignore `direction`. For a difficulty
progression, keep early lessons receptive and introduce
`source_to_target` in later lessons (which is exactly what the
bundled pilot content does).

### Annotations for the adaptive lesson generator (v1.36.0+)

The adaptive lesson generator from Phase 53
(`/adaptive-lesson/:setId`, F-114) recombines the existing
exercises to target the learner's specific weaknesses. The
generator works without additional annotations, but two fields
make it considerably smarter:

1. **Broader `token_roles` coverage on cards.** The generator uses
   `token_roles` to:
   - Choose semantically sensible blanks when generating cloze
     variants from mistakes (already in v1.35.0)
   - Classify mistakes as `article_gender` / `verb_conjugation`,
     for the "focus area" chips on the Dashboard (53E)
   - Find ALTERNATIVE exercises that test the same element when
     the original exercise was wrong (53D variation logic - finds
     candidates whose card has a matching `token_roles` entry)

   Add a `token_roles` entry to EVERY card that teaches a distinct
   grammatical unit (article, conjugated verb forms,
   gender-marked nouns). Cost: one extra JSON entry per card;
   benefit: considerably richer adaptive generation.

2. **Card tags like `tags: ["article", "masculine"]`** are read by
   the mistake classifier as a fallback when `token_roles` is
   missing. They do not replace `token_roles` - they are a cheap
   halfway annotation.

What we do NOT need yet (deferred to a future schema bump):

- `related_cards` cross-references between cards from different
  lessons
- Difficulty ratings per exercise (the generator currently
  estimates difficulty from `exercise.type`)
- Per-card example sentences in `notes`, parsable as alternative
  cloze contexts (the cloze generator uses `front` exclusively)

Rule of thumb: add `token_roles` to every card that teaches a
grammatical token. This is by far the most impactful authoring
habit for the adaptive system.

## Assets (images a set ships with) - v1.37.0+

Picture-choice exercises and card cover images come from two
sources:
1. **Author asset files**, declared in the set manifest and
   shipped alongside the lesson JSON
2. **Placeholder SVGs**, generated at runtime when no asset
   exists (color swatches for color words, large numerals for
   numbers, avatar style for everything else)

If you publish a set without assets, picture-choice still works -
the placeholder SVG generator covers colors + numbers
automatically and falls back to a deterministic avatar for
everything else.

**Images in Markdown.** The app renders theory text, explanations
and AI replies, among others, as Markdown. An image embedded there
as a `data:` URI is shown directly. An image from another server,
for example `raw.githubusercontent.com` or an image website,
appears as a link with an image icon and its alt text and loads
only after a click, in a new tab, so give such images a meaningful
alt text; an image that must always be visible belongs in an
exercise or card image backed by the asset files below. YouTube
entries in `resources[]` show a video icon instead of a thumbnail;
the video opens on YouTube only on a click.

### Directory layout

Within the set directory, assets live under `assets/`:

```
sets/
  language-fr-a1/
    manifest.yaml
    lessons/
      01-greetings.json
      02-numbers.json
      ...
    assets/
      img/
        chat.png
        chien.png
        oiseau.png
```

### Manifest declaration

Every asset must be declared in the set manifest, so the
downloader knows what to fetch:

```yaml
sets:
  - id: language-fr-a1
    title: French A1
    language: fr
    level: A1
    version: '1.0.0'
    lesson_count: 10
    assets:
      - path: img/chat.png
        size_kb: 45
      - path: img/chien.png
        size_kb: 38
```

The `path` is relative to the set's `assets/` directory (NOT to
the lesson JSON). In the lesson JSON, picture-choice exercises
reference assets WITH the `assets/` prefix:

```json
{
  "type": "picture_choice",
  "prompt": "Welches ist 'chat'?",
  "images": [
    {"src": "assets/img/chat.png", "label": "Katze", "is_correct": "true"},
    {"src": "assets/img/chien.png", "label": "Hund"}
  ]
}
```

The frontend strips the `assets/` prefix automatically when
calling the asset resolver, so the lesson JSON stays in the form
intuitive to authors.

### Size + format limits

- **Per-asset limit**: 500 KiB. The manifest validator rejects
  assets whose declared `size_kb` exceeds this limit. The
  downloader also rejects assets whose actual byte size exceeds
  the declaration by more than 10% - keeps the manifest honest.
- **Per-set soft limit**: 10 MiB total size. The validator warns
  but does not reject.
- **Accepted formats**: `.png` / `.jpg` / `.jpeg` / `.webp` /
  `.svg`. No GIF (animated content distracts), no BMP (no
  compression). For photos, prefer WebP - considerably smaller
  than PNG at comparable quality. For icons + diagrams, prefer
  SVG - scales cleanly + tiny file size.

### Size recommendations

Picture-choice tiles are rendered up to a maximum of 150x150 px on
desktop and 100x100 px on mobile (`object-fit: contain`). Source
images at 300x300 px give the best result on Retina screens
without unnecessary data demand. PNGs over 150 KiB rarely look
better than a well-compressed WebP of half the size.

### When the runtime placeholder is enough

Three lesson types where the runtime placeholder is so good that
author images add no learning benefit:

- **Color lessons** (`rouge` / `rojo` / `rot` / `red`): the
  placeholder generator produces a colored hex tile matching the
  color name. Author tiles are redundant.
- **Number lessons** (`7` / `42` / `1492`): the placeholder
  renders the digits large + centered. Author images would only
  make sense for non-Arabic numeral systems.
- **Abstract concepts** without an obvious visual representation
  (`patience`, `liberté`): the avatar placeholder provides a clear
  visual anchor without forcing a contentious icon choice.

For everything else (animals, objects, food, places, body parts)
author images measurably help recognition + recall.

## Quality checklist

Check before the PR for a new lesson:

- [ ] **3-5 theory steps** + **8-12 exercises** per lesson
- [ ] **At least 3 exercise types** represented (matching, picture-choice, free-text, word-tiles or cloze - cloze since v1.35.0)
- [ ] **Theory steps ≤ 200 words** per step
- [ ] **Free-text exercises**: ≥ 3 accept variants + ≥ 3 distractors
- [ ] **Word tiles**: ≥ 3 tiles per exercise
- [ ] **estimated_minutes**: 10-15 (realistic, not idealized)
- [ ] **Distractors are wrong-but-plausible** - semantically related, never random
- [ ] **Card notes** provide real added value (pronunciation, false friends, exception flag)
- [ ] **Progressive structure**: later concepts build on earlier ones in the same set
- [ ] **Cultural accuracy**: real language use, not just textbook phrases
- [ ] **Schema validation**: the lesson loads cleanly via `dict_to_lesson()` (see Local testing)
- [ ] **Card ID integrity**: every `exercise.card_ids[i]` exists in the lesson's `cards[]`
- [ ] **Language pair**: `target_language` + `source_language` set (BCP 47, canonical; for language sets different and with `title_native`)

## Validation (two layers, v1.44.0)

Content is secured by two validation layers with the SAME checks:

1. **In the app, before sharing.** When sharing via *My Lessons →
   Share with Community*, a rule-based check runs first (always,
   without AI). It enforces the **minimums** below; a set below
   them cannot be shared. If it passes and an AI key is
   configured, the learner can OPTIONALLY start a supplementary AI
   check (translation accuracy, distractor plausibility, grammar,
   level, cultural sensitivity, naturalness). The AI step is never
   automatic, requires explicit consent (the lesson content is
   sent to the configured provider) and never blocks sharing - the
   rule-based check is the gate.
2. **In the content repo's CI.** A pull request to
   `astrapi69/adaptive-learner-content` runs its own
   `scripts/validate_content.py` (structure against the vendored, <!-- doc-ref-exempt: a path in the content repositories -->
   engine-pinned schema mirror + quality minimums) plus an
   engine-conformance gate (`learn-content-engine` `validate()` over
   every lesson), so a manual PR cannot bypass the gate.

**Quality minimums (hard gate):** ≥ 5 exercises per lesson, ≥ 2
exercise types, ≥ 1 theory step, free-text ≥ 2 accepted answers +
distractors, matching ≥ 3 pairs, picture-choice with distractors,
no empty card fronts/backs and (for non-Latin source scripts) card
backs in the source script. These are minimums, not goals - the
checklist above asks for more.

### Set-wide AI content check (optional)

Besides the share-time check, a downloaded set can be reviewed
set-wide via *Check with AI*. This is fully optional and uses the
**provider + model** the learner has configured (Anthropic /
OpenAI / Gemini); the cards are sent in batches to that provider
for review. The flow shows a cost estimate, runs with a progress
bar + cancel, and produces a **per-card report** that is cached in
the browser and can be exported as **Markdown** (with a line
recording which provider + model ran the check). When the report
passes, the set earns an **"AI-Checked" badge** backed by a
content hash + a signature, so a later edit to the cards
invalidates the badge until the set is re-checked. The AI check is
never a gate - it is advisory provenance, not a publishing
requirement.

## Local testing

The content loader's schema validator runs as part of `make test`.
To validate a single lesson by hand:

```bash
cd plugins/adaptive-learner-plugin-content-loader
poetry run python -c "
import json, sys
from adaptive_learner_content_loader.schema import dict_to_lesson
path = '../adaptive-learner-content/sets/en/fr-a1/lessons/01-greetings.json'
with open(path) as f:
    lesson = dict_to_lesson(json.load(f))
print(f'OK: {lesson.id} - {len(lesson.cards)} Cards, {len(lesson.steps)} Steps')
"
```

To validate all lessons of a content repo at once - with the content
repo's validator (the same script its CI runs on every PR):

```bash
cd ../adaptive-learner-content
python3 scripts/validate_content.py
```

It finds every set under `sets/{source}/{target-level}/` and checks the
schema plus the quality minimums (≥5 exercises, ≥2 exercise types, ≥1
theory step, free-text accepts + distractors, matching pairs, no empty
cards, card-ID integrity). New lessons are detected automatically - no
test change needed.

## PR workflow

Once your set is ready:

1. Open a PR against the main repo (for sets that should ship with
   the app), OR
2. Create your own content repo under your GitHub account and
   configure the content loader via
   `backend/config/plugins/content-loader.yaml` (under
   `default_sources`).

The content loader supports any public GitHub repo as a source.
Private repos need a personal access token, set via the
three-layer key management
(`~/.config/adaptive_learner/secrets.yaml`).

## Common pitfalls

**Card ID references**: Every `card_ids` entry in an exercise must
exist in the lesson's `cards[]`. If you copy an exercise between
lessons and forget to bring along the associated card, validation
fails.

**Slug-safe IDs**: All IDs (lesson, card, step, exercise) must
match `^[a-z0-9]+(-[a-z0-9]+)*$`. No underscores, no apostrophes,
no uppercase letters, no leading/trailing hyphens.

**`is_correct: "true"`**: It is a string, not a JSON boolean. The
schema explicitly requires `"true"`, because the picture_choice
fields are internally modeled as dict[str, str].

**Extra fields**: Every model has `extra="forbid"`. An
undocumented field leads to the rejection of the entire lesson.
Stick to the documented fields.

**Theory body**: Theory steps need a non-empty `body` field
(Markdown). Exercise steps must not carry a `body` - use the
exercise's `prompt` instead.

## Reference: the bundled sets

Adaptive Learner ships a sizeable library across several domains
(languages, programming, psychology, AI, technology - see the
README CONTENT-STATS block for the live counts + the full
per-set table). A few good canonical references in the
`adaptive-learner-content` repo:

- `sets/en/fr-a1/` - French A1 for English speakers;
  `sets/de/fr-a1/` is the German-source counterpart.
- `sets/en/es-a1/` + `sets/de/es-a1/` - Spanish A1 (one per source
  language).
- The "Python - Grundlagen" set under `sets/de/` is a
  `domain: programming` example (German source == target), useful
  as a non-language reference.

They all follow the conventions described in this guide. Reading
through a complete lesson is the fastest way to internalize the
structure.

---

## Path to community contribution (v1.42.0)

> **Step-by-step walkthrough with screenshots:**
> [Create a lesson in the app, step by step](https://medium.com/@asterios-raptis/create-a-lesson-in-the-app-step-by-step-dadd6927829f)
> (Medium) walks through the in-app Lesson Creator end to end, from the
> first card to sharing the finished lesson.

You do not have to create lessons from scratch by hand. The
fastest way to contribute is to **create and share a lesson in the
app**:

1. Import a chat and analyze it, then **Save as offline lesson**
   (or finish an adaptive lesson and **Save this lesson?**). The
   lesson appears under **My Lessons** in the set browser.
2. In "My Lessons", click **Export as content set** to download a
   content set as `.zip` (manifest + lessons). Exports contain
   the lesson content, but no progress and no error history;
   whatever is in the lesson goes with it, including personal
   details such as an author name you gave (see
   [My Lessons](../user-guide/my-lessons.md)).
3. Click **Share with Community** to open a pre-filled **pull
   request** in the content repository - the lesson JSON is
   committed at the correct path in the tree, no `.zip` attachment
   needed. With a GitHub token under Settings > Integrations, a
   single lesson's pull request is opened by the app itself;
   without one, GitHub's editor or upload page takes you through it
   (see [My Lessons](../user-guide/my-lessons.md#export-and-share)).
4. The repo's CI validates the PR automatically; a maintainer
   reviews the lesson, brings the manifest (id, title, language,
   level, tags) in line with the conventions above and merges it
   under `sets/`. After the merge, everyone can download it from
   the set browser.

This is the social path: the review is **manual** (a maintainer
curates every addition - nothing is published automatically), and
the whole flow needs only GitHub. Generated lessons are already
validated against the schema, so a contributed lesson usually only
needs a bit of manifest polishing.

## Share wizard, variations and author credit (Phase 64)

Sharing a lesson from **My Lessons** opens a four-step wizard
instead of jumping straight to GitHub:

1. **Preview + placement.** The app computes exactly where the
   lesson lands in the tree (`sets/{source}/{target}-{level}/`) and
   an auto-numbered file name (`{nn}-{slug}.json`, the next number
   after the existing lessons). A brand-new pair + level shows
   *"New set! You're the first."* This step also confirms the
   title, the languages and the level. A language set needs a
   CEFR level (A1-C2). A set that does not teach a language can
   choose *"No level (not a language course)"* and is shared
   without a level.
2. **Duplicate scan.** The lesson is compared with the lessons
   already present in this path (card and exercise overlap -
   advisory, never blocking). If something similar exists, you
   can:
   - **Share as a variation** - the lesson is marked with
     `variation_of: "{original_id}"` plus an optional
     `variation_note` ("How does your version differ?").
   - **Suggest only the new exercises** (for near-duplicates) -
     the wizard extracts exactly the exercises that the original
     lacks, along with the associated cards, as a supplement
     variation.
3. **Quality summary.** The findings of the rule-based validator
   (plus the optional AI check); warnings are shown but never
   block.
4. **Share + celebrate.** One click opens the GitHub pull request
   (file editor for small lessons, upload page for large ones),
   and the app thanks you with a small celebration.

### Variation and credit fields (schema 1.3, all optional)

```json
{
  "variation_of": "10-passe-compose",
  "variation_note": "Mehr Übungen zur Angleichung",
  "contributed_by": "Maria S.",
  "contributed_at": "2026-06-01T14:30:00Z"
}
```

All four are additive and optional; lessons without them behave
exactly as before. `contributed_by` is set when the author enables
the credit on sharing (a *"Your name (optional)"* field, remembered
locally for next time). If present, the viewer shows a subtle line
*"Contributed by {name}"* below the title, and the pull request
body lists the author in its metadata table.

### Contribution history and gaps

Shared lessons are remembered locally (no account needed) under
**My Contributions** with a counter and a *Community Contributor*
distinction from five shared lessons on. The set browser also
shows **Missing Lessons** - encouraging suggestions for the next
CEFR level of an existing pair or a target language that exists for
one source language but is missing for another ("Can you help?").

---

## Related pages

- [Creating lessons - overview](../content-creation/overview.md) - getting started + the in-app Lesson Creator
- [Book recommendations](../content-creation/books.md) - maintaining `books.yaml` per domain
- [Multiple content repositories](../features/content-repos.md) - connect your own repo
- [Create a lesson in the app, step by step](https://medium.com/@asterios-raptis/create-a-lesson-in-the-app-step-by-step-dadd6927829f) - external Medium walkthrough with screenshots
