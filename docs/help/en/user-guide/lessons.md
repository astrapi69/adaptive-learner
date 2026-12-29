# Content lessons and reviews

A **content lesson** is a small, handcrafted learning unit
(usually 5-10 minutes) downloaded from a public lesson set. It
runs in its own viewer, not in the AI chat session. After the
lesson, the app remembers exactly which words, pairs or phrases
you answered incorrectly, and schedules them for a focused review
session later.

Lessons are an **alternative learning path** that needs no AI API
key - ideal for trying out the app or for content where curated
material works better than free chat.

---

## Where lessons come from

Lessons live in **content sets** - small bundles published in
public GitHub repos. The **set browser** at `/content` lists every
available set; click one to download it. The set is cached locally
(in the filesystem when running with a backend, in IndexedDB in
browser-only mode), so you can learn offline after the first
download.

If a source stops offering a set you have downloaded, the set stays
in your content with your progress, and you can keep learning with
it; the app tells you once. Only a source that answered counts: while
a source is offline or cannot be reached, nothing changes. A backup
keeps such a set in full, because it can no longer be downloaded.

When you download a new version of a set, the author may have changed
exercises you are already learning. If that would cost you progress, the
app asks first: it says how many review cards and saved lessons no
longer match. **Carry over what still matches** keeps the progress that
can be assigned with confidence, **Keep current version** leaves
everything as it is, and **Update anyway** downloads the new version.
Automatic updates hold such a set back until you confirm it with the
set's **Update** button.

The bundled library keeps growing across multiple content
languages and domains; the set browser shows the current
inventory. Every release adds more - see the
[set repo](https://github.com/astrapi69/adaptive-learner-content)
for the current catalog.

---

## Lesson modes

You can play a single lesson - or a whole set - in different
**modes**. A mode you pick in a lesson applies to that lesson; your
default mode is set in the settings (see below). The mode is stored on
the attempt, so progress and statistics know how you practised:

- **Practice** - the relaxed default. Every learning aid stays on:
  hints, the theory recap, auto-read, and the solution reveal.
- **Exam** - retrieval under realistic conditions. Hints, theory
  recap, auto-read, and the solution reveal are hidden; feedback is
  delayed to the end, where you get a dedicated **result view** with
  a **pass/fail verdict** against a configurable **pass threshold**
  and **50% more XP** than in practice, whether you pass or not. If
  the set brings its own evaluation rules, the exam uses them
  instead of your pass threshold: pass/fail at the set's mark, a
  grade, or a percent with a recommended mark. The result view then
  says that the set's rules were applied. Before the first answer a
  notice reminds you that you only see at the end whether an answer
  was right, and that you cannot go back.
- **Timed** - a countdown per exercise. Difficulty is
  selectable: **Relaxed** (2× time), **Normal**, or **Fast**
  (0.7× time). When time runs out the answer locks; at the end you
  get timing stats (answered in time, average / fastest / slowest).
- **Train errors** - replays only the
  exercises you previously got wrong. The entry point is gated and
  appears once you have mistakes to train.
- **Reverse** - flips the exercise direction (e.g. produce instead
  of recognise). Exercise types that cannot be reversed are shown in
  their original format.
- **Shuffle** - interleaves and shuffles the order so you
  cannot rely on pure muscle memory.
- **Endless** - keeps serving exercises continuously for an
  open-ended practice run.

Under **Settings > Learning > Lesson mode** you set the **default
mode** (Practice, Exam or Timed), the exam pass threshold and the
timed difficulty.

---

## The lesson flow

Open a set, choose a lesson, and the **lesson viewer** guides you
step by step through each card and exercise:

1. **Cards** present material to read. Click "Next" when you are
   ready.
2. **Exercises** test what you remembered. The core types:
   - **Matching** - tap a tile, then its partner in the other
     column (word ↔ translation); you can start from either side.
     Both tiles of
     a found pair share a **distinct color** and a **number
     badge**, so the pairing is recognizable in a colorblind-safe
     way (not by color alone), and resolving a pair plays a short
     **animation** so the link is easy to follow. To change a
     pair, tap a paired tile and then its new partner: the pair
     moves. If the new partner is already paired, the two pairs
     swap partners, so the pair count never drops. A tap alone
     never dissolves a pair; **Ctrl/Cmd+Z** undoes the last pair
     you formed.
   - **Picture choice** - pick the image that matches the prompt.
   - **Free text** - type the answer.
   - **Word tiles** - assemble a sentence from tiles.
   - **Cloze** - fill the gaps in a sentence (also generated
     specifically from your mistakes, see below).
   - **Multiple choice** - pick one or (depending on the task)
     several correct answers.

   On top of these, a set can ship **extension types**:
   categorization, error correction, reading comprehension,
   graded quiz, and **audio dictation** (listen, then
   transcribe).

If an exercise carries an author-assigned **difficulty**, a small
badge names the tier (**Easy / Medium / Hard**). It is pure
transparency: you can see why the adaptive generator may surface
a card earlier or more often - the badge never changes scoring or
ordering.

A **cloze** gap comes in four flavours: *type* the answer,
*select* one option from a list, fill the gaps from a
[word bank](#word-bank), or - when several answers are
correct - **"select all that apply"** (a multi-select / checkbox
gap that is only marked right when you pick exactly the correct
set, no more and no fewer). The multi-answer variant lets authors
write questions like *"Which of these are prime? 2, 4, 5, 9"*
without a separate "multiple choice" exercise type.
When you build a lesson yourself, you choose between typing, picking
an option and the word bank in the exercise editor, and enter the
wrong answers there.

A progress bar at the top tracks how far you are in the lesson.
You can stop at any time - your progress is saved per step and
resumes where you left off. The exception is the exam: a started
exam only counts when taken in one sitting, so reopening it starts
it over. A run started in another mode does not continue as an
exam either, and an exam run does not continue as practice; the
lesson starts over instead. You can still change the mode until
the run's first answer.

### Cloze with a word bank {#word-bank}

A **word bank** is a choice of ready-made words below a sentence with
blanks. Instead of typing the answer, you place the right word in each
blank. There are often more words than blanks: the rest are wrong and
stay where they are.

| Part | Example |
|---|---|
| Sentence | `We ___ to the cinema ___ Saturday.` |
| Word bank | `goes`, `on`, `go`, `in` |
| Correct | We **go** to the cinema **on** Saturday. |

How to answer:

1. Tap a word. It fills the next empty blank and fades in the word bank.
2. If it does not fit, tap the filled blank: the word goes back to the
   word bank.
3. When every blank is filled, tap **Check**. Correct blanks turn green,
   wrong ones red.

With the keyboard, press **Tab** to reach a word and **Enter** to place
it.

With **word tiles** you build the whole sentence from tiles. With a word
bank the sentence is already there and only the blanks are open.

To build such an exercise yourself, see
[Create a cloze with a word bank](../content-creation/overview.md#word-bank-exercise).

### Enter shortcut

You can operate the whole lesson via the keyboard: **Enter**
checks an answered exercise and then advances to the next step;
free-text and cloze fields submit on Enter (no newline). Controls
that need Enter themselves keep priority. The shortcut is
toggleable in **Settings → Learning** (on by default) and also
applies in Error Replay ("Repeat mistakes").

### Example and theory links

- **View example:** A theory step can carry an optional link to a
  detailed example, shown as a "View example" button.
- **Re-read theory:** An exercise shows a subtle link to the
  nearest preceding theory; from there, "Back to exercise" returns
  you to the task. This lets you look up a rule without losing your
  thread.

### Read-aloud in a lesson

Theory steps can be read aloud: with the step's read-aloud button, with
**"Read all"** or, with **"Auto read-aloud"** in the lesson options, on
every step by itself. While it speaks, a small player offers pause/play
and the previous and next step. The **X** ends read-aloud for this
lesson; with "Auto read-aloud" on, the next lesson reads aloud again. To
switch it off for good, use the **"Auto read-aloud"** toggle.

If your device and browser have no voice for the lesson's language, the
read-aloud buttons are disabled and say **"No voice available for ..."**.
Install a voice for that language in your operating system's settings,
then reload the app.

### The summary

When the last exercise is complete, the **lesson summary**
appears:

- A **star rating from 0-3** based on your result:
  - **3 stars** ≥ 90% correct
  - **2 stars** ≥ 75%
  - **1 star** ≥ 50%
  - **0 stars** below 50%

  In an exam with the set's own evaluation rules there is no star
  rating; the set's verdict applies.
- An **exercise-by-exercise breakdown** (the answers overview in the
  detailed evaluation) that shows which exercises you passed and which
  contained mistakes (with the correct answer for the wrong ones).
- **"Fix mistakes (N)"** while mistakes of this run are open (see the
  correction round below).
- **Next lesson**, **Practice again** and **Back to content browser**
  as buttons, so the next action is one click away.

If you get 3 stars on the first attempt, a small celebration
animation plays. (If you have the OS setting "reduce motion"
enabled, the animation respects that.)

### Configuring the summary

You choose which sections the end-of-lesson summary shows and in
which order, under **Settings → Learning**. The sections are:
Result and statistics, XP reward, Favorites hint, Share result,
Answers overview, Result export, "Why you missed these", the
correction round, and Next-step suggestions. Only Result and XP
reward are on by default: the compact view that fits one phone
screen. Everything else opens with the **"Detailed evaluation"**
button directly under the heading, without changing the setting. The
"continue" actions stay visible at all times.

### Exporting the result

In the **Detailed evaluation** the summary offers **"Copy result"**
and **"Save as file"**. Both produce a **Markdown report** with your
score, a mistake-by-mistake breakdown (your answer + the correct
answer) and the still-weak areas. The report is suitable for pasting
into an AI assistant that can help you specifically. The export is a
pure builder with no backend and works in both storage modes.

---

## Element-level error tracking

Every wrong answer in every exercise type writes a row that points
to the **specific element you missed** - the single word, pair or
phrase. The app does NOT just remember "you scored 6/10 in lesson
3"; it remembers "you particularly struggled with *bonjour* and
*merci*".

When you answer the same element correctly **3 times in a row**,
it is marked as **mastered** - and removed from the review queue.
If you later answer a mastered element incorrectly, it **slips
back** into the queue. A missed mastery is a forgotten mastery.

---

## The review queue

When you have one or more elements that need a review, the
**review card** appears on the Dashboard. It shows:

- How many elements are due
- How many are **overdue** (past the scheduled review date)
- **Open review session**, which opens a focused mini session, and
  **Quick review**, the same with at most 5 elements

The scheduling uses three bands, based on how often you answered
the element correctly in a row:

| Correct streak | Next review |
|---|---|
| 0 | 1 day later |
| 1 | 3 days later |
| 2 | 7 days later |
| 3 (mastered) | removed from the queue |

Within the queue, the entries sort themselves: **overdue first**,
then by **error count descending**, then by **most recent error
first**. This way the elements you struggle with most rise to the
top.

### Exam-mode bonus

Answering an element correctly in **Exam mode** is stronger
evidence of retention than getting it right in relaxed practice -
you recalled it under pressure, without immediate feedback. So an
exam-passed element earns a **longer next-review interval** than the
same correct answer would in practice mode. (It is the mirror image
of using a hint, which *shortens* the interval.) The boost applies
in both storage modes, so browser-only learners get the same
scheduling.

---

## Review sessions

A review session at `/review/:setId` synthesizes a **mini lesson
on the fly** from the top entries of your queue. Mixed
strategy:

- If you originally missed a word in a **matching** or **picture
  choice** exercise, you do exactly that exercise again (with a
  fresh shuffle - no pure muscle memory).
- If you missed something in **free text** or **word tiles**, the
  review tries to generate a **cloze** exercise that targets
  exactly the missed word. The same knowledge in a different form
  - flexibility is trained, not just repeating a specific exercise
  format.
- If no clean cloze can be built for an element (e.g. when the
  original prompt did not contain the answer in the sentence), the
  review silently replays the original exercise. You never get a
  broken or empty step.

Every step of a review comes from one of your lessons. When that
lesson has a theory part before the exercise, the step shows
**"Re-read theory"**: it opens that lesson's theory, with the
lesson's title, in a dialog. Close it and you are back at the same
step, with your answer and your progress unchanged.

When you complete a review session, the same scoring + stars +
element-tracking machinery runs. Master 50 elements through
reviews and you earn the **Review Master** badge.

## End-of-lesson correction round

When you finish a lesson with mistakes, the compact summary shows
**"Fix mistakes (N)"** right above the continue actions, where N is the
number of this run's mistakes that are still open. It opens the
**correction round** straight at the first drill and changes no
setting. In the **detailed evaluation**, or when you tick the section
under **Settings → Learning → Lesson summary**, the round sits in the
summary as **"Fix your mistakes"** and opens with **"Fix now"**. It
takes up to five specific mistakes from this lesson and offers each as
a fresh cloze that targets exactly the missed word / missed article.

- **Skippable at any time.** The continue actions stay visible - the
  correction round is voluntary practice, not a gate.
- **Appears only when there is something to correct.** Lessons with a
  perfect score skip it entirely. If the mistakes cannot be reshaped
  into a clean cloze (rare), the section is called **"Repeat your
  mistakes"** and you redo the missed exercises there.
- **Each completed cloze counts toward mastery.** The correction
  round writes the same element-tracking records as the main
  lesson; your streak on those elements moves toward the
  3-correct mastery threshold.

At the end, a brief "{n} elements improved" line appears, so you
see the effect of your extra practice.

After the round, or as soon as one of this run's mistakes is corrected,
**"Your corrections"** appears below it: "First try: X of Y correct",
"N of M corrected" and every mistake with its status (**Corrected** /
**Still open**), your first answer next to the correct one and, while
it is open, the exercise's explanation. The end of **"Retry Errors"**
shows the same overview when you opened it from the summary. The
compact summary shows "N of M corrected" once anything is corrected;
when all mistakes are corrected, the "Fix mistakes (N)" button goes
away. In the **detailed evaluation**, the answers overview and "Why you
missed these" mark every mistake **Corrected** or **Still open**; a
corrected mistake stays listed there.

## Visual diff feedback

Wrong free-text and word-tile answers now
show a **token-level diff** between your input and the canonical
answer. Three colors, never color alone:

- **Red strikethrough** - what you wrote and did not belong (with
  an × marker for colorblind users).
- **Green** - what the canonical answer contains and you missed
  (with a + marker).
- **Yellow** with an arrow → - a slightly wrong word, shown as
  `your-word` → `expected`.

Screen readers read each mark as a sentence in your UI language, such
as "Extra: …", "Missing: …" or "You wrote …, expected …", and skip the
visible symbols.

The same diff appears in the lesson summary in each exercise's
breakdown - for every free-text or word-tile answer whose user
input the storage knows.

---

## XP and badges

Every completed lesson earns XP by a star formula:

- **30 XP** base
- **+10 XP per star** earned (0 → 0, 1 → +10, 2 → +20, 3 → +30)
- **+20 XP bonus** if you get 3 stars on the first attempt (every
  step with attempts = 1, no retries)
- The same **daily streak multiplier** as chat sessions (+25% per
  consecutive day, capped at 7 days)

Four new badges unlock around lessons:

- **First lesson** - complete your first content lesson.
- **10 lessons completed** - complete 10 content lessons.
- **3-star streak** - get three lessons in a row with 3 stars.
- **Review Master** - master 50 elements through spaced
  repetition.

Lesson completions also count toward your **daily streak**, so
learning with content lessons fills the heatmap the same way chat
sessions do.

---

## Storage modes

Lessons work in **both** storage modes - API (backend) and Dexie
(browser-only / GitHub Pages). Element-level error tracking and
SRS scheduling run identically against IndexedDB in browser-only
mode, so users visiting the public GitHub Pages site get the full
review loop without a backend.

The gamification is aligned too: in browser-only
mode you earn **the same XP and lesson badges** for completed
lessons as in server mode - the star, streak and badge logic is
ported to TypeScript and pinned against identical golden values.
There is no longer any feature difference between the modes on
lesson completion.

---

## Privacy

All lesson progress, element-error rows, review-queue states and
scheduling data are stored: in local mode in your browser
(IndexedDB), in API mode in the database of the backend the app is
connected to; whoever runs that backend has access to it. Lesson
progress and voice recordings made offline in API mode wait in your
browser until they are transferred (see
[Backup](../features/backup.md)).
Others get parts of them only when a feature needs them. One
example is the AI chat session: lessons themselves use no AI, but
an AI chat session sends your AI provider, among other things, your
completed lessons with their results and your recent mistakes, each
with your answer, the correct answer and the number of times you
made it. A session from an imported chat sends that chat's analysis
and history instead of your progress. The
[privacy policy](../legal/privacy.md) describes when which data
goes to others.
