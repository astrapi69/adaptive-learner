# AI content check

Adaptive Learner can **optionally have an AI review** a downloaded
lesson set (EXP-033). The AI scans the set's cards for translation,
grammar and level issues and reports what it finds - it never
blocks anything, it only advises. Separately, repositories carry a
**trust level** you can read at a glance.

<!-- TODO: Screenshot - Content Browser, set card with the "Check with AI" button + "AI-checked" badge -->

---

## Repository trust levels

Under **Content > My content**, in Grid view, a set from a repository
you connected carries a badge with its trust. The badge names no level
number. It speaks to **provenance**, not to content quality:

- **Unverified** (trust 0). A newly connected repo whose automatic check
  has not (yet) passed.
- **Validated** (trust 1). The repo contains at least one lesson and no
  executable code. The check re-runs on every sync.
- **Official** (trust 3). A curated repo from the official
  recommendation list.
- **Private**. A repo you added with its own access token.

Sets from the official repository carry no such badge, only **Bundled**
or **GitHub**.

Community ratings (Trust 2) and a central index are not yet
implemented.

---

## Prerequisites for the AI check

The AI check calls an AI provider directly from the browser. You
need:

- a **stored API key** (Settings > AI) for one of the
  providers (Anthropic, OpenAI or Gemini);
- **browser mode** (Dexie) - the check runs browser-direct;
- a **downloaded set** (the check works on the locally cached
  cards).

Without a key the button is visible but disabled; its tooltip says that
you need to configure a provider in Settings.

**What is sent:** The check sends your AI provider the set's cards (for
each card its id, front, back and notes) together with the set's source
language, target language and level; your profile and your learning
progress are not part of it. In addition, as with every AI request,
your AI provider receives, among other things, your IP address and your
API key. The dialog says so before it starts and links the
[privacy policy](../legal/privacy.md).

> **Cost:** the check spends tokens on your own provider account
> and is billed at that provider's rates. Before it starts, the
> dialog shows a **cost estimate** you must confirm.

---

## Check a set - step by step

1. Open **Content > My content** and switch to **Grid view**; the list
   view has no check button.
2. On a downloaded set, click **"Check with AI"**.
3. The dialog shows a **cost estimate**. Confirm it to start the
   run.
4. The cards are checked in **batches**; a progress bar tracks it,
   and you can **cancel** at any time.
5. At the end you get a **per-card report**: only cards with a
   finding are listed, each with the lesson it belongs to and the
   AI's note.

There is a short **cooldown** between two runs (about one minute)
so you don't get billed twice by accident.

---

## Apply suggestions (your own sets)

You check your own sets under **Content > Import**, in **My Lessons**:
every set there carries the same **Check with AI** button. For a set you
created yourself, the report carries the **Apply suggestions** button.
It opens a table with one row per suggestion that names a card field
(front, back, notes): lesson, card, field, the current value and the
suggested value. Every row is ticked; untick what is an explanation
rather than a value. Findings without an applicable value are only
counted, never written. The confirm button names the number of fields
and cards it changes.

Writing uses the same path as the editor: the whole set with all its
lessons, so title, languages, level and description stay, card ids do
not change and your learning progress is kept. The previous values are
saved and **Undo the last apply** restores them. After an apply the
stored report is out of date and dropped; re-check the set when you want
a fresh result. For downloaded sets the button is disabled with a note
that it only applies to your own lessons.

## Report, cache and the "AI-checked" badge

- **Cached.** The report is stored locally (IndexedDB) and shown
  again next time without paying again. It carries a content hash
  + a signature, so a changed set suggests a fresh check.
- **Exportable.** You can download the report as **Markdown** -
  handy for pasting into a lesson revision or an issue.
- **Badge.** A checked set shows an **AI-checked** badge in Grid view so
  you can see a check exists.

The AI is **advisory**: it highlights possible problems but never
prevents you from learning, editing or sharing a set. The call is
yours.

---

For how this works behind the scenes, see the developer docs on
[AI integration](../developer/ai-integration.md).
