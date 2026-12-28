# Référence du format de leçon

> **Généré** à partir du miroir canonique du schéma `learn-content-engine` (`schema/lesson.schema.json`, un miroir octet par octet de la version épinglée du moteur) via `make sync-schema` (EXP-039). La couche structurelle Pydantic de l'application est régénérée depuis ce miroir ; seuls les validateurs sémantiques sont écrits à la main. Ne pas modifier à la main ; un changement de format commence dans le moteur, puis l'épinglage est relevé et le générateur est relancé.

Version du schéma : **1.25** (JSON Schema 2020-12). Le schéma lisible par machine se trouve dans `schema/lesson.schema.json`. Pour l'autocomplétion et la validation pendant la saisie, associez-le dans votre éditeur (dans VS Code via `json.schemas`). N'ajoutez pas de clé `"$schema"` dans un `.json` de leçon : le schéma n'accepte aucune clé qu'il ne définit pas (`additionalProperties: false`), donc le validateur et l'import de leçons de l'application refusent un tel fichier.

Les descriptions de champs ci-dessous proviennent mot pour mot des définitions des modèles (en anglais).


## Modèles

### `Lesson`

One lesson in a content set (Phase 43 / 2B-lesson).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `cards` | `Card[]` | no | - |
| `contributed_at` | `string | null` | no | - |
| `contributed_by` | `string | null` | no | - |
| `description` | `string | null` | no | - |
| `domain` | `string | null` | no | - |
| `estimated_minutes` | `number` | no | min=1, max=240 |
| `id` | `SlugId` | yes | - |
| `length_justification` | `string | null` | no | - |
| `purpose` | `"practice" | "bridge" | "quiz"` | no | - |
| `requires_extensions` | `string[]` | no | - |
| `resources` | `LessonResource[] | null` | no | - |
| `source_language` | `string | null` | no | - |
| `steps` | `LessonStep[]` | yes | minItems=1 |
| `target_language` | `string | null` | no | - |
| `title` | `string` | yes | minLen=1, maxLen=200 |
| `variation_note` | `string | null` | no | - |
| `variation_of` | `string | null` | no | - |


### `Card`

The smallest learnable unit (Phase 43 / 2B-lesson).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `audio` | `string | null` | no | - |
| `back` | `string` | yes | minLen=1, maxLen=500 |
| `code_language` | `string | null` | no | - |
| `code_snippet` | `string | null` | no | - |
| `difficulty` | `number | null` | no | - |
| `expected_output` | `string | null` | no | - |
| `front` | `string` | yes | minLen=1, maxLen=500 |
| `hint` | `string | null` | no | - |
| `id` | `SlugId` | yes | - |
| `image` | `string | null` | no | - |
| `media_type` | `"text" | "code" | "formula" | "diagram" | null` | no | - |
| `notes` | `string | null` | no | - |
| `stable_id` | `string | null` | no | - |
| `tags` | `SlugId[]` | no | maxItems=20 |
| `token_roles` | `CardTokenRole[] | null` | no | - |


### `CardTokenRole`

One ``token → role`` annotation on a card.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `role` | `TokenRole` | yes | - |
| `token` | `string` | yes | minLen=1, maxLen=120 |


### `ClozeBlank`

One blank inside a cloze exercise's ``sentence`` (Phase 52D / v1.35.0 / P-127).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `accept` | `string[]` | yes | minItems=1 |
| `hint` | `string | null` | no | - |
| `placeholder` | `string | null` | no | - |
| `stable_id` | `SlugId | null` | no | - |


### `Exercise`

One exercise step. Type-tagged via ``type``.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `accept` | `string[] | null` | no | - |
| `accept_orderings` | `number[][] | null` | no | - |
| `blanks` | `ClozeBlank[] | null` | no | - |
| `card_ids` | `string[]` | no | maxItems=50 |
| `case_sensitive` | `boolean` | no | - |
| `cloze_mode` | `"type" | "select" | "multiselect" | "tiles" | null` | no | - |
| `direction` | `"source_to_target" | "target_to_source" | "both" | "random"` | no | - |
| `distractors` | `string[]` | no | maxItems=20 |
| `examples` | `InlineExample[] | null` | no | - |
| `explanation` | `string | null` | no | - |
| `ext_payload` | `object` | no | - |
| `from_cards` | `boolean` | no | - |
| `hint` | `string | null` | no | - |
| `id` | `SlugId` | yes | - |
| `images` | `PictureImage[] | null` | no | - |
| `multiple` | `boolean` | no | - |
| `options` | `MultipleChoiceOption[] | null` | no | - |
| `pairs` | `Pair[] | null` | no | - |
| `prompt` | `string` | yes | minLen=1, maxLen=1000 |
| `sentence` | `string | null` | no | - |
| `stable_id` | `string | null` | no | - |
| `tiles` | `string[] | null` | no | - |
| `type` | `ExerciseType | ExtExerciseType` | yes | - |
| `variables` | `ExerciseVariable[] | null` | no | - |


### `ExerciseType` (enum)

`matching` · `picture_choice` · `free_text` · `word_tiles` · `cloze` · `multiple_choice`

### `ExerciseVariable`

One variable of a parametric exercise (schema v1.14, engine#151). SAMPLED when it carries ``min`` and ``max`` (optional ``step``; integers when ``step`` is absent, else multiples of ``step`` from ``min``): the consumer draws a value per attempt. COMPUTED when it carries ``expression`` (arithmetic over variables declared EARLIER in the same ``variables`` list: decimal numbers, names, ``+ - * /``, parentheses, unary minus): the consumer evaluates it after sampling. Exactly one of the two shapes (semantic rule E-VAR-KIND). ``tolerance`` is the absolute tolerance a consumer applies when this variable's value is an accepted answer. Any string field of the exercise may reference a variable as ``{{name}}``; the consumer substitutes every occurrence before rendering and grading. The engine validates the contract and offers the sampling and evaluation as pure helpers, ``resolveExerciseVariables`` and ``evaluateExpression`` (engine#220), which a consumer may call; the random source is a parameter.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `expression` | `string` | no | minLen=1, maxLen=200 |
| `max` | `number` | no | - |
| `min` | `number` | no | - |
| `name` | `string` | yes | maxLen=32 |
| `step` | `number` | no | - |
| `tolerance` | `number` | no | min=0 |


### `InlineExample`

One inline worked example on a theory step or exercise (schema v1.5).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `content` | `string` | yes | minLen=1, maxLen=5000 |
| `language` | `string | null` | no | - |
| `title` | `string | null` | no | - |


### `LessonResource`

One lesson-level supplementary-media entry (EXP-029 / MED-05).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `author` | `string | null` | no | - |
| `description` | `string | null` | no | - |
| `duration` | `string | null` | no | - |
| `free` | `boolean | null` | no | - |
| `language` | `string | null` | no | - |
| `level` | `string | null` | no | - |
| `partnership` | `boolean | null` | no | - |
| `tags` | `string[] | null` | no | - |
| `title` | `string` | yes | minLen=1, maxLen=300 |
| `type` | `string` | yes | minLen=1, maxLen=40 |
| `url` | `string` | yes | minLen=1, maxLen=2000 |


### `LessonStep`

One step in the lesson sequence.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `body` | `string | null` | no | - |
| `example_label` | `string | null` | no | - |
| `example_url` | `string | null` | no | - |
| `examples` | `InlineExample[] | null` | no | - |
| `exercise` | `Exercise | null` | no | - |
| `id` | `SlugId` | yes | - |
| `review_lesson_id` | `string | null` | no | - |
| `theory_ref` | `string | null` | no | - |
| `title` | `string | null` | no | - |
| `type` | `StepType` | yes | - |


### `MultipleChoiceOption`

One answer option in a MULTIPLE_CHOICE exercise (schema v1.6).

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `correct` | `boolean` | no | - |
| `stable_id` | `SlugId | null` | no | - |
| `text` | `string` | yes | minLen=1, maxLen=500 |


### `Pair`

One left↔right pair in a MATCHING exercise.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `left` | `string` | yes | minLen=1, maxLen=500 |
| `right` | `string` | yes | minLen=1, maxLen=500 |
| `stable_id` | `SlugId | null` | no | - |


### `PictureImage`

One image option in a PICTURE_CHOICE exercise.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `is_correct` | `string | null` | no | - |
| `label` | `string` | yes | minLen=1, maxLen=500 |
| `src` | `string | string` | yes | - |


### `StepType` (enum)

`theory` · `exercise`

### `TokenRole` (enum)

`article` · `verb` · `noun` · `adjective` · `preposition` · `gender_marker` · `tense_marker`
