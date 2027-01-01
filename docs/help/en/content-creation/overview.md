# Creating lessons - overview

Adaptive Learner thrives on content. You can build your own
lessons - directly in the app or as a file in the content-repo
format - and share them with the community. This page gives the
overview; the detailed format specifics are in the linked sources.

---

## Two ways to create lessons

### 1. In the app: the Lesson Creator

The **Lesson Creator** at `/create-lesson` is a 4-step wizard
(Metadata → Card Editor → Exercise Editor → Save/Share) and
needs **no AI key**:

- Order cards via drag-and-drop or **import from CSV**; cards can
  carry an **uploaded image**.
- The metadata step offers a **knowledge-domain** selector (e.g.
  language, programming, psychology, dog training, traffic
  knowledge).
- **Auto-generate** exercises from the cards or **edit them fully
  yourself** in step 3: every core exercise type can be created,
  changed, and added manually - including native **multiple
  choice** with a prominent **single/multi selection** toggle.
- While you edit an exercise, a **Preview** stands beside it: the
  exercise as learners see it, and you can try it out. On narrow
  screens such as a phone, **Editor** and **Preview** switch between
  the two. The preview saves nothing and earns no XP.
- **Dictation** (audio dictation) is available right in the
  exercise-type picker; upload the audio clip as a file (embedded
  in the lesson) or type an asset path. The lesson is
  automatically marked as extension-dependent.
- The **extension-authoring wizard** builds ten of the twelve extension exercise
  types (categorization, error correction, reading comprehension, graded
  quiz, dictation, image description, speak & record, ordering, Parsons,
  hotspot). For reading comprehension the AI can suggest a text:
  **Suggest a passage with AI**.
- **Templates** (Blank / Vocabulary / Grammar / Conversation) and
  **draft auto-save**.
- **Preview** in the real lesson viewer before saving.
- **Save locally** or **Save and share**. Saving locally only needs a
  valid lesson (title, valid language pair, at least 4 cards for a new
  card lesson, valid structure); one exercise is enough, and the lesson
  is playable right away. Save and share saves and opens the share
  wizard. For that the lesson must also meet the content engine's
  minimums, for example enough exercises and exercise types and enough
  answers or pairs in every exercise. The **"Review and save"** step
  lists them with the current numbers under **"Needed for sharing"**.

Entry points exist in the Content Browser and on the Dashboard.

#### Create a cloze with a word bank {#word-bank-exercise}

In a cloze with a **word bank**, learners place ready-made words in the
blanks of a sentence instead of typing them
([how the exercise looks in a lesson](../user-guide/lessons.md#word-bank)).
This suits sentence patterns, for example a verb form and a preposition.
The steps build this example:

| Part | Example |
|---|---|
| Sentence | `We ___ to the cinema ___ Saturday.` |
| Correct answers | Blank 1 `go`, blank 2 `on` |
| Wrong answers | `goes`, `in` |

1. **Start a lesson:** Open **Content > Create**. Enter a title in step 1,
   add at least 4 vocabulary cards in step 2, and move on with **Next**
   each time.
2. **Add the exercise:** In step 3, tap **Add exercise** and then
   **Cloze**.
3. **Task and sentence:** Under **Question / prompt**, write what to do,
   for example `Fill in the right words.` The **Sentence** field takes the
   whole sentence. Where a word should be missing, type three underscores:
   `We ___ to the cinema ___ Saturday.`
4. **Correct answers:** A field appears for every blank. Enter `go` for
   **Blank 1** and tap **Add**, then `on` for **Blank 2** and **Add**
   again.
5. **Choose the word bank:** Under **How do learners answer?**, tap
   **Word bank**.
6. **Wrong answers:** Below that, add the words that do not fit: `goes`
   and `in`.
7. **Try it and save:** You can already solve the exercise in the
   **Preview**. Then tap **Save** and **Next**. In the last step you save
   the whole lesson; **Play lesson** starts it right away.

Good to know:

- **What the word bank holds:** the first correct answer of every blank
  and all wrong answers, shuffled. If two blanks have the same first
  answer, the word appears twice.
- **Wrong answers are optional.** Without them only the order of the words
  is left to find, and the exercise becomes easy.
- **No word can be both.** If a wrong answer is also entered as correct
  for a blank, the editor says so and **Save** stays disabled.
- **Two words that may swap places:** For `I like ___ and ___.`, enter
  both words for both blanks, but a different one first in each: `apples`,
  then `pears` for blank 1, `pears`, then `apples` for blank 2. Both are
  then in the word bank, and both orders count as correct.
- **Change an existing cloze:** Open it in step 3 with the pencil (**Edit
  exercise**) and choose **Word bank**. Automatically generated clozes
  start with **Type**.

If you write lessons as a file, the word bank is `cloze_mode: "tiles"`
there, see
[Authoring lesson content (developer)](../developer/authoring-content.md).

#### Import a table {#import-table}

If your vocabulary is already in Excel, LibreOffice or Google Sheets,
you do not need the wizard: **Content > Import > Import table** turns a
pasted table or a CSV/TSV file straight into finished lessons under
**My Lessons**, without an AI key.

- One card per row. The columns can be in any order: **front, back,
  example sentence, image, notes**. When the first row carries these
  names the app assigns them itself; you can change every assignment.
- **Example sentences** become fill-in-the-blank and word-order
  exercises when the learned word appears in the sentence, **images**
  become picture-choice exercises.
- The image column holds **file names** (`house.png`). You choose the
  image files in the same dialog; web addresses are not loaded.
- Rows with the same front become **one card** that accepts all its
  translations.
- A table needs at least 4 cards. Long tables are split into several
  lessons of at most 10 cards.

#### Import an Anki deck {#import-anki}

If you already learn with Anki, you can bring a deck along: **Content >
Import > Import Anki deck** turns a deck package (`.apkg`) straight into
finished lessons under **My Lessons**, without an AI key.

- In Anki, export the deck as an `.apkg` file with **"Support older
  Anki versions"** switched on, and with its media when the cards have
  pictures. Anki's current package format cannot be read yet; the
  dialog says so and names this option.
- **Front and back** are the fields that the first card of each note
  type shows. Further fields become the example sentence or the notes.
- **Cloze notes** (`{{c1::Madrid}}`) become one card per gap, in
  lessons of their own with fill-in-the-blank exercises.
- **Pictures** (JPEG, PNG, WebP) become card images. **Audio** is not
  imported.
- Notes with the same front become **one card** that accepts all its
  translations. Notes with an empty side or an overlong text, and cloze
  notes whose gap cannot be asked, such as image occlusion, are left
  out; the dialog says how many.
- A deck needs at least 4 cards, and the file may have up to 50 MB.
  Long decks are split into several lessons of at most 10 cards.
- The set is marked **from Anki** under My Lessons and cannot be shared
  with the community: a deck is often someone else's work.

#### Knowledge lesson from text (book mode) {#book-mode}

The fifth template card, **"Knowledge lesson from text"**, starts a
dedicated 3-step flow (Metadata → Book text → Review): paste one
section (e.g. a chapter) of your textbook - the AI rewrites it **in
its own words** as theory steps (never a copy) and generates
matching exercises that link back to their theory step. Optional
book metadata (title, author, URL, ISBN/ASIN) can be attached; it
is preserved when you later edit the lesson.

Instead of pasting text you can also **upload a book file**
(EPUB, DOCX, TXT, or Markdown, up to 20 MiB). The file is parsed
entirely **in the browser** - nothing is uploaded - and the
detected chapters appear as a **checkbox list**. Sections that
look like front or back matter (preface, glossary, index, …) are
**unchecked by default** by a heuristic, but stay visible and
selectable:

- **One section selected** - it is inserted into the text field
  (with a preview; a non-empty field asks first).
- **Several sections selected** - **batch generation** creates
  **one lesson per section** and saves them together as a
  multi-lesson set.

When **editing** a multi-lesson set, a **lesson picker** asks
which lesson to open; book-text lessons open the exercise editor
directly.

Unlike the card-based path, this mode requires a **configured AI
key**. Only paste text you have the rights to, or that is intended
for personal use.

### 2. As a file: the content-repo format

A lesson is a JSON file in a **content set**. Sets live in public
GitHub repos and follow a fixed directory tree
(`sets/{source-language}/{target-language-level}/`). The
authoritative guides live in the content repository:

- **Getting started:**
  [`docs/GETTING-STARTED.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/GETTING-STARTED.md)
- **Lesson format:**
  [`docs/LESSON-FORMAT.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/LESSON-FORMAT.md)

A ready-made **starter kit** to study and copy is
[`astrapi69/adaptive-learner-content-test`](https://github.com/astrapi69/adaptive-learner-content-test).

---

## Token roles: better cloze exercises

While editing a card you can mark individual words of the front with
their grammatical role: article, noun, verb, adjective, preposition,
gender marker or tense marker.

The benefit shows up in the exercises. Without annotations a cloze
exercise picks its blank by position; with them it picks a word whose
role matches the mistake, and draws the distractors from that same role.
An arbitrary blank becomes one that practises what actually went wrong.

Two rules apply:

- The word must appear in the front **exactly** like that, same casing.
  Otherwise the exercise cannot find it later and the annotation would
  have no effect, so the editor refuses such an entry.
- A card carries at most ten roles.

**Suggest roles** fills the list for you, but only with articles and
prepositions. Those word classes are countable, so a match is a lookup
rather than a guess. Nouns, verbs and adjectives are deliberately not
suggested: a wrongly assigned role would be worse than none, because the
exercise would then draw its distractors from the wrong word class. You
add those yourself, and every suggestion can be changed or removed.

---

## Sharing via pull request

Sharing a lesson creates a real **pull request** (fork → commit →
PR). The app automatically suggests the correct path and a
numbered file name and detects duplicates/variations. The content
repo's **validation pipeline** checks every submitted lesson on
each PR (schema, language pair, quality minimums), so only clean
content makes it into the catalog. Optionally there is an
AI-assisted content review; it never blocks sharing.

---

## Related pages

- [Import lessons](importing.md) - every import way with examples: AI lesson,
  vocabulary table, a received lesson
- [Create lessons with an AI](ai-authoring.md) - public links and a prompt for briefing a chat AI
- [Authoring lesson content (developer)](../developer/authoring-content.md) - schema details, assets, code/formula cards
- [Book recommendations](books.md) - maintaining `books.yaml`
- [Multiple content repositories](../features/content-repos.md) - connect your own repo
