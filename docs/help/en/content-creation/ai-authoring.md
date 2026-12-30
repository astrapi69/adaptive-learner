# Create lessons with an AI

A chat AI can write a lesson for you, but only if it knows the lesson format. Most chat AIs can read public web addresses and nothing else, so a file path inside this repository does not help them. This page lists the public addresses to hand over, a prompt you can copy, and how to check the result before you use it.

---

## Which public links to give the AI

Paste these addresses into the chat:

- **Format guide** (field-by-field summary of the lesson file): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (the machine-readable definition, final authority on field names and types): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Example lesson** (a small, valid lesson to copy the shape from): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

If the AI cannot open links, paste the content of the three files into the chat instead.

## Generation prompt

Copy the prompt, replace the words in square brackets and send it:

```text
You write one lesson for the learning app Adaptive Learner.
First read these three public files and follow them exactly:
1. Format guide: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Example lesson: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Task: write one lesson about [TOPIC] for learners who speak [LANGUAGE OF THE EXPLANATIONS]. Level: [LEVEL]. Domain: [language, or the subject area]. For a language lesson, the language being learned is [TARGET LANGUAGE].

Rules:
- Answer with one JSON file only, in a single code block, without text around it.
- The file must be valid against the JSON Schema. Use no key that the schema does not define.
- The required top-level fields are `id`, `title` and `steps`. Add `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` and `cards` as the format guide describes.
- All ids are short kebab-case slugs, unique within their kind. The lesson `id` matches the file name without `.json`.
- At least one theory step with a Markdown `body`, and at least five exercises of at least two different types.
- Every `card_ids` entry names a card that exists in `cards`.
- `free_text` has at least two accepted answers, `matching` at least three pairs, `multiple_choice` at least two options with exactly one correct option.
- Do not add `stable_id` fields and no `$schema` key.
- Write real characters (ä, é, ñ, ß), never ASCII substitutes.
- For a language lesson, the learned language and the explanation language must differ.
- State only facts you are sure of. If you are unsure, leave the item out.
```

## Check the result before you use it

- Read the lesson yourself. An AI can invent facts or accept only one of several correct answers; you are responsible for the content.
- The app checks the format when you import the lesson (see below). Before you publish lessons as a set, also copy the [content template](https://github.com/astrapi69/adaptive-learner-content-template), put the file into a set and run `make validate` (structure and schema) and `make lint` (the engine's rules and quality minimums). Both are described in its [getting started guide](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md). <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Optionally let a second AI review the lesson with the template's [review prompt](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md); it checks content and wording, not only structure.

## Use the lesson in the app

1. Copy the AI's whole answer. Text before and after the code block does not matter.
2. In the app, open **Import** (`/import`), click **Import Lesson** and then **Paste from the clipboard**. If the browser does not allow that, tap into the field, paste the text there and click **Check**. A saved `.json` or `.txt` file can be chosen instead.
3. The app checks the text against the lesson format before it saves anything. If it fits, a preview shows the title, the language and the number of exercises; click **Import**. **Open lesson** then starts it. It also stands under **My Lessons** on the same page, ready to play and to edit in the Lesson Creator.

If the text does not fit the format, the app shows **Cannot be imported** with a technical description of the first problem it found, for example a missing field or an exercise that names a card the lesson does not have. If the end of the answer is missing, it says that the answer is incomplete. Click **Copy the message for the AI**, paste the message into the chat, and put the corrected answer into the same field. If you already imported a lesson with this title, the app asks whether to **Overwrite** it or **Import as copy**.

If the answer holds several lessons, the app imports them together as one set. Under **My Lessons** you can combine several of your lessons into one set, see [My Lessons](../user-guide/my-lessons.md). To offer lessons to others as a set to download, put them into your own content repository, see [Multiple content repositories](../features/content-repos.md).

## Related pages

- [Import lessons](importing.md) - the way from the AI to the app step by step, with a complete example
- [My Lessons](../user-guide/my-lessons.md) - import, play, edit and combine your own lessons
- [Creating lessons - overview](overview.md)
- [Authoring lesson content (developer)](../developer/authoring-content.md) - schema details, assets, code and formula cards
- [Multiple content repositories](../features/content-repos.md) - connect your own repository
