# Import lessons

You do not have to build lessons card by card. Under **Content > Import** you bring in finished lessons: written by a chat AI, received from someone else, or made from a vocabulary list. This page shows every way with an example you can try right away.

---

## Which way fits?

| You have | Use | AI key needed? |
|---|---|---|
| A lesson from a chat AI (ChatGPT, Claude, Gemini ...) | [Import Lesson](#ai-lesson) | No |
| A vocabulary list, also one from a chat AI | [Import table](#ai-table) | No |
| A lesson or a set you received from someone | [Import Lesson](#received-lesson) | No |
| A deck from Anki (`.apkg`) | [Import Anki deck](overview.md#import-anki) | No |
| A conversation with a chat AI | [Quick Analysis](#conversation) | Yes |
| A longer text, such as a book chapter | [Knowledge lesson from text](overview.md#book-mode) | Yes |
| An invitation code from your coach | **Redeem an invitation code** on the same page | No |

"AI key" means a key stored in the app. For the first three ways you use the chat AI on its own website or in its own app, and the import itself runs without AI.

**Not sure?** For vocabulary, take the table: it is short, easy to check, and the app builds the exercises. Take the complete lesson when you want explanations and exercises of your own choosing.

---

## Example 1: a lesson from a chat AI {#ai-lesson}

### Step 1: ask the AI

Copy this prompt into the chat and replace the words in square brackets. Then paste the example lesson below it, so the AI sees the format:

```text
Write one lesson for the learning app Adaptive Learner.
Topic: [ORDERING IN A CAFÉ]
I speak: [ENGLISH]. I am learning: [SPANISH]. Level: [A1].

Use exactly the format of the example lesson below: the same field names, no others.
- 8 cards, one theory step and at least five exercises of different types.
- Every card_ids entry names a card that exists under cards.
- A matching exercise has at least three pairs, a free_text exercise at least two accepted answers.
- Write the explanations in the language I speak.
- Answer with the complete JSON in one code block.

Example lesson:
```

The example lesson. You can also import it as it is, to try the steps:

```json
{
  "id": "at-the-cafe",
  "title": "At the café",
  "description": "Order a drink and ask for the bill in Spanish.",
  "domain": "language",
  "source_language": "en",
  "target_language": "es",
  "estimated_minutes": 8,
  "cards": [
    { "id": "cafe", "front": "el café", "back": "the coffee" },
    { "id": "agua", "front": "el agua", "back": "the water" },
    { "id": "cuenta", "front": "la cuenta", "back": "the bill" },
    { "id": "quisiera", "front": "quisiera", "back": "I would like" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Ordering politely",
      "body": "**Quisiera** means *I would like* and is more polite than *quiero* (I want).\n\n- Quisiera un café. = I would like a coffee.\n- La cuenta, por favor. = The bill, please."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Match the words",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Match each Spanish word to its meaning.",
        "card_ids": ["cafe", "agua", "cuenta"],
        "pairs": [
          { "left": "el café", "right": "the coffee" },
          { "left": "el agua", "right": "the water" },
          { "left": "la cuenta", "right": "the bill" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Fill the gap",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Ask for the bill.",
        "sentence": "La ___, por favor.",
        "blanks": [{ "accept": ["cuenta"] }],
        "card_ids": ["cuenta"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Translate",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "Translate: I would like a coffee.",
        "accept": ["Quisiera un café.", "Quisiera un café"],
        "card_ids": ["quisiera", "cafe"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Choose",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "Which word means \"the water\"?",
        "options": [
          { "text": "el agua", "correct": true },
          { "text": "el café" },
          { "text": "la cuenta" }
        ],
        "card_ids": ["agua"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Build the sentence",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Build: I would like the bill.",
        "tiles": ["Quisiera", "la", "cuenta"],
        "card_ids": ["quisiera", "cuenta"]
      }
    }
  ]
}
```

A more detailed prompt with links to the full format description is under [Create lessons with an AI](ai-authoring.md).

### Step 2: copy the answer

Copy the AI's whole answer. Text before and after the code block does not matter.

### Step 3: import it

1. Open **Content > Import** and click **Import Lesson**.
2. Click **Paste from the clipboard**; the app checks the text right away. If the browser does not allow reading the clipboard, tap into the field, paste the text there and click **Check**. A saved `.json` or `.txt` file can be chosen instead.
3. The app checks the text before it saves anything. For the example it shows: `At the café · ES · Lessons: 1 · Exercises: 5`.
4. Click **Import**. **Open lesson** starts the lesson. The lesson now stands under **My Lessons** on the same page. **Play** starts it, **Edit** opens it in the Lesson Creator.

Read the lesson once before you learn with it. An AI can make mistakes, and the app checks only the format, not whether the content is right.

### When the app says "Cannot be imported"

The message names the first problem. Click **Copy the message for the AI**, paste it into the same chat, and put the corrected answer into the field in the app again.

| The message says | What to do |
|---|---|
| The answer is incomplete. | The answer broke off. Ask the AI for the complete lesson, or for a shorter one. |
| This looks like a table, not a finished lesson. | You pasted a table. Click **Continue in Import table**. |
| This is running text, not a finished lesson. | You pasted running text. **Continue in Create a lesson** has the AI in the app make a lesson of it, which needs an AI key. Or ask the chat AI for the JSON. |
| `invalid JSON: ...` | The text breaks the format at one place, for example a missing comma. Give the AI the message. |
| `exercise references unknown card 'cuentas'` | An exercise names a card that is not under `cards`. Give the AI the message. |
| Another field name or path, such as `/steps/1/exercise/...` | A field is missing or wrong at that place. `/steps/1` is the second step; counting starts at 0. Give the AI the message. |

If you import a corrected lesson under the same title, the app asks: **Overwrite** replaces the first version, **Import as copy** keeps both. The copy starts without learning progress.

---

## Example 2: a vocabulary list from a chat AI {#ai-table}

This is the quickest way, and it needs no file: the table is pasted directly.

### Step 1: ask the AI

```text
Give me 12 Spanish words about the café for level A1 as a table to copy.
- First line: Front;Back;Example sentence
- One word per line, columns separated by semicolons, no other table format.
- Front: the Spanish word with its article. Back: the English meaning.
- The example sentence contains exactly the word from the first column.
- No semicolons inside the texts, no numbering, no blank lines.
```

The answer then looks like this. You can copy these lines to try it:

```text
Front;Back;Example sentence
el café;the coffee;Quisiera un café.
el agua;the water;El agua está fría.
la cuenta;the bill;La cuenta, por favor.
la mesa;the table;La mesa está libre.
la leche;the milk;La leche es para el café.
```

### Step 2: paste it

1. Open **Content > Import** and click **Import table**.
2. Paste the lines into **Paste the table**, without the backticks of the code block.
3. Under **What is in the columns?** the app assigns the columns itself, because the first line names them. Check it. You can change every assignment.
4. Below it says what will come of it, here `Cards: 5 · Lessons: 1`.
5. Enter a **Lesson title**, choose **Language learned**, **Your language** and **Level**, and click **Import**.

The app builds the exercises from the cards. The example sentences become fill-in-the-blank and word-order exercises.

### When it does not fit

- **All the text is in one column.** The AI wrote its table with vertical bars (`| café | coffee |`). The app does not read that. Ask: "The same table again, separated by semicolons."
- **"A lesson needs at least 4 cards."** Ask for more words, or check the columns.
- **"Rows left out"** - in these rows the front or the back is missing.

Tables from Excel, LibreOffice and Google Sheets work the same way: select the cells, copy, paste. How images, repeated words and long lists are handled is described under [Import a table](overview.md#import-table).

---

## Example 3: a lesson you received {#received-lesson}

Another learner passes on a lesson with **Export**, **Export as set** or **Send** (see [My Lessons](../user-guide/my-lessons.md)). You get a `.json`, `.zip` or `.txt` file.

1. Save the file. Do not unpack a `.zip`.
2. Open **Content > Import**, click **Import Lesson** and choose the file. If you got the lesson as text, paste it.
3. Check the preview and click **Import**.

If single lessons of a set do not fit the format, the app says how many it skipped and imports the others.

---

## A conversation with a chat AI {#conversation}

If you have already learned something in a chat, the app can make a lesson out of the conversation. This needs an AI key.

1. Open **Content > Import**. Paste the conversation under **Quick Analysis** and click **Analyze**, or upload an exported chat under **Upload a file** and analyze it on the page that opens.
2. The analysis sends the conversation to your AI provider. Look at the result and click **Save as Offline Lesson**.

More about it under [My Lessons](../user-guide/my-lessons.md).

---

## Related pages

- [Create lessons with an AI](ai-authoring.md) - the detailed prompt and how to check the result
- [Creating lessons - overview](overview.md) - the Lesson Creator and the table import in detail
- [My Lessons](../user-guide/my-lessons.md) - play, edit, combine and export
