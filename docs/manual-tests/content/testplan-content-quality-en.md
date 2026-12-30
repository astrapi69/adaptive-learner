# Testplan: Content Quality (Native Speaker Sample) — PRIO 3

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 3
- **Issues**: #2355, #2364
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | Any (desktop, iPhone, Ubuntu) – domain knowledge required |
| Version | Current `develop` or latest release |
| Content | Official content sets (DE-EN A1/B1, AI beginner DE, Ansible QE, Japanese A1, Korean A1, Chinese A1, Italian A1, Portuguese-BR A1) |
| Note | Requires domain knowledge. Not automatable. |

## 2. Setup Before the First Test Case

1. Open the app.
2. Download the relevant content sets (if not already present).
3. No further preparation needed.

## 3. Test Cases

### TS-0020 Content Quality (Native Speaker Sample)

> This needs expert knowledge: whoever does not know the language or the subject leaves the case out.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0108 | **English B1 (for German speakers): is the content right?**<br>You need: someone who speaks German and English well. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Englisch B1` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The translations are right, and the English sentences sound natural. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0109 | **AI for beginners: is the content right?**<br>You need: someone who knows AI and reads German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", choose "A subject" at "I want to", search for `KI für Einsteiger` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The technical terms are right, and a beginner understands the explanations. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0110 | **Ansible basics: is the content right?**<br>You need: someone who works with Ansible and reads German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", choose "A subject" at "I want to", search for `Ansible-Grundlagen` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The commands and the syntax work like this in reality too. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0111 | **Japanese A1 (for German speakers): is the content right?**<br>You need: someone who knows Japanese and German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Japanisch A1` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The characters, the spelling in Latin letters and the translations are right. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0112 | **Korean A1 (for German speakers): is the content right?**<br>You need: someone who knows Korean and German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Koreanisch A1` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The characters, the spelling in Latin letters and the translations are right. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0113 | **Chinese A1 (for German speakers): is the content right?**<br>You need: someone who knows Chinese and German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Chinesisch A1` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The characters, the spelling with the tone marks and the translations are right. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0114 | **Italian A1 (for German speakers): is the content right?**<br>You need: someone who knows Italian and German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Italienisch A1` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The grammar and the translations are right. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0115 | **Portuguese (Brazilian) A1 (for German speakers): is the content right?**<br>You need: someone who knows Brazilian Portuguese and German. The set explains in German, so set the language of the app to German; the English names of the buttons are given here.<br>1. Open "Content" > "Discover", search for `Portugiesisch` and download the set.<br>2. Open "Learning Path", press "All sets" and the set, and play three lessons: one from the beginning, one from the middle, one from the end.<br>3. Answer each exercise from your own knowledge before you press "Check". | after 3: The sentences are what people say in Brazil, and the translations are right. A right answer that the app counts as wrong is a mistake too.<br>If you find a mistake, note the lesson and the step.<br>Automated: the content repository checks how the files are built, not what they say.<br>By hand only: whether it is right. | | |
| TC-0116 | **Exercises from a book text make sense ([#2355](https://github.com/astrapi69/adaptive-learner/issues/2355))**<br>You need: your own AI key, saved under "Settings" > "AI", and the file [`six-methods.md`](../../help/en/concept/six-methods.md). The call costs a few cents at the AI provider.<br>1. Open "Content" > "Create", enter `Methods` at "Title", open "Start from a template" and choose "Knowledge lesson from text".<br>2. Press "Load from file" and choose the file.<br>3. Press "Generate 9 lessons", wait and save the lessons.<br>4. Play three of the lessons to the end. | after 2: "Detected sections" shows nine sections.<br>after 4: Every lesson opens without an error message. Every question can be answered from the text and has only one sensible solution. In an error correction the marked word is really wrong.<br>after 4: Across the lessons there are more than four kinds of exercises, and no picture choice among them.<br>Automated: `frontend/src/lib/ai/generation/generate-book-lessons.test.ts` and `frontend/src/lib/ai/generation/extension-cards.test.ts` (the way from the text to the lesson with a simulated AI).<br>By hand only: whether the exercises of a real AI make sense. | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 3).*
