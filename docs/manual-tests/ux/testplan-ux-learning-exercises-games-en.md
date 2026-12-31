# Testplan: Learning — Exercise Types, Test Mode, Learning Modes, Game Mode — PRIO 4

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 4
- **Issues**: #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #1628, #2766, #2768, #2769, #1942, #3736, #3740, #3742, #3750, #3746, #1864, #1943, #1874, #2844, #2959, #2849, #2861, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874, #3927
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

> This section and the next one are for the older test cases. A test case that starts with "You need" names
> everything itself, and one run in the preview is enough.

| What | Details |
|------|---------|
| Device | iPhone (iOS PWA/standalone) + desktop/Ubuntu |
| Version | Current `develop` or latest release |
| Content | Official content sets for various exercise types (Matching, Word Tiles, Free Text, Cloze, Picture Choice, Multiple Choice) |
| Game mode | Must be activatable in Settings → Learning → Game mode |

## 2. Setup Before the First Test Case

1. Open the app.
2. Download a set with various exercise types.
3. Enable game mode in Settings → Learning → Game mode (for game mode tests).

## 3. Test Cases

### TS-0021 Exercise Types (visual check)

> TC-0117, TC-0119, TC-0120, TC-0121, TC-0123, TC-0124, TC-0125, TC-0126, TC-0127, TC-0128, TC-0129, TC-0130, TC-0132, TC-0133, TC-0912, TC-0915, TC-0925, TC-0949 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0118 | **The four effects when a matching exercise is solved**<br>You need: the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Open "Content" > "Import" > "Import table", import the file and press "Play" at the set.<br>2. Go to the first exercise called "Match each word with its translation.", make several wrong pairs and press "Check".<br>3. Press "Solve" and watch.<br>4. Under "Settings" > "Learning" > "Matching exercise" choose the next "Solve animation" and repeat from step 2 with another matching exercise until "Slide", "Color", "Connect" and "Stack" have each had a turn. | after 3: With every effect you see which words belong together. The movement is calm, nothing jumps or covers the text.<br>Automated: `frontend/src/components/exercises/renderers/matching/MatchingResolution.test.tsx` (all four effects appear).<br>By hand only: whether it looks good. | | |
| TC-0122 | **The correction of a typed answer can be understood**<br>You need: the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Open "Content" > "Import" > "Import table", import the file and press "Play" at the set.<br>2. Go to an exercise with an input field, enter `wrong` and press "Check".<br>3. Press "Solution". | after 2: You see without an explanation what was too much in your answer and what was missing.<br>after 3: The right answer is there.<br>Automated: `frontend/src/components/exercises/renderers/free-text/FreeTextExercise.test.tsx` (the correction appears).<br>By hand only: whether a learner understands it. | | |
| TC-1067 | **Play a cloze with a word bank ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>With a word bank the words stand below the sentence, and you tap them into the blanks.<br>You need: the file [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json), once on a computer, once on a phone. The lesson is in German; the words to tap are given below.<br>1. Open "Content" > "Import" > "Import Lesson", choose the file and press "Import", then "Close".<br>2. Press "Play" on "Wohin gehst du?" under "My Lessons".<br>3. Tap "geht" first, then "ins".<br>4. Tap the first blank.<br>5. Tap "gehen" and press "Check".<br>6. Press "Next". In the second sentence tap "die" first, then "der" (in lower case), and press "Check". | step 1: Before you import, the window says "Wohin gehst du? · DE · 1 lessons · 2 exercises".<br>step 2: Below two examples stands the sentence "Wir … am Samstag … Kino." with two empty blanks, and below it five words in mixed order: gehen, geht, gehst, ins, in die. "Check" is greyed out.<br>step 3: Each word jumps into the next empty blank and fades below. "Check" can be pressed now.<br>step 4: "geht" is free again, the blank is empty and "Check" is greyed out.<br>step 5: "All correct!" Both blanks are green.<br>step 6: The second sentence is "… Mann und … Sohn lesen." The first blank turns red, the second green.<br>Automated: `e2e/dexie/cloze-tiles.spec.ts` (steps 3 to 6 at three window widths), `e2e/dexie/lesson-import-export.spec.ts` (the import).<br>Manual only: whether words and blanks are easy to hit on a real phone and nothing runs off the side. | | |
| TC-0131 | **As of 2026-12-31:** at 375 and 390 px "How it works" still stands one line below "Re-read theory", from 430 px beside it. Matching: the preamble no longer eats the screen (#2391/#2444/#2453): open a matching exercise on a SMALL device (iPhone). The "How it works" button sits at the TOP in the button row under the title, right next to "Re-read theory" (#2453) — when a theory chapter precedes this step. Without a preceding theory "Re-read theory" is absent and "How it works" sits alone in the same row (consistent position). It is NO LONGER on the instruction row ("Connect the pairs …", #2453 corrects #2444). At 375px it fits without an ugly wrap. The operating manual ("Select an item on the left …") and the "A → B" hint live BEHIND that button (collapsed on open; tap to expand/collapse); on expand the content wraps cleanly onto the next line at full width. The progress counter ("2 / 5 paired") is at the TOP by the prompt and, while pairing, mirrored in the sticky footer directly left of "Check" (#3237); after checking both disappear and the score shows in the footer (#2445). The second column is reachable without long scrolling. A11y: the button is keyboard-operable and the content stays reachable for screen readers even when collapsed (native <details>). iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |

### TS-0022 Test Mode (preview build, #2319)

> TC-0138 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Test mode only exists in a build with `VITE_TEST_MODE=true`. Neither the published app nor the preview is built that way (as of 2026-12-30), so these cases cannot be run there.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0134 | Activate via the hidden gesture: six quick taps on the progress bar at the top of a running lesson. The test-mode banner then appears ("Answers are not graded and no progress is saved"). | | | |
| TC-0135 | Not accidentally triggerable: single or slow taps on the progress bar do NOT activate the mode. | | | |
| TC-0136 | Every answer counts as correct: a deliberately WRONG choice/input (choice, free text, matching) is shown as correct; the lesson can be clicked all the way through without knowing the content. | | | |
| TC-0137 | No progress: after clicking through in test mode the lesson shows NO progress, and no review cards or error counters were created (check the dashboard / review). | | | |

### TS-0023 Learning Modes (play each once)

> TC-0140, TC-0142, TC-0144, TC-0146, TC-0150, TC-0154, TC-0156, TC-0157, TC-0158, TC-0159, TC-0160, TC-0161, TC-0162 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0141 | Options panel of an OWN lesson (created, imported, or an "Edit as a copy" fork): entry "Edit this lesson in the editor" visible; clicking lands in the editor with exactly this set and lesson preloaded (#2766) | | | |
| TC-0143 | Mentor note (own lesson): below every step the "Mentor note" button; save category + text, reopening shows the note prefilled, removing deletes it (#2768) | | | |
| TC-0145 | Summary of an own lesson with notes: "Mentor notes (n)" block with category, text, per-row removal, and the editor link; without notes and on non-own lessons the block does not appear (#2768) | | | |
| TC-0147 | Editor of an own lesson with mentor notes: panel "Mentor notes for this lesson (n)" above the wizard; removing a note updates the panel, the runner and the summary (#2769) | | | |
| TC-0148 | "AI suggestion" per note: with a configured key a short text proposal appears; without a key the BYOK hint; an empty reply shows the "nothing usable" message (#2769) | | | |
| TC-0149 | "Options" button sits in the SAME ROW as the progress indicator ("Step n of m"), not below it (desktop: bar on the left, button beside it on the right; mobile: tightly packed or a clean wrap, no overlap) (#1942) | | | |
| TC-0955 | Exam mode with the set's evaluation block (#3736, #3740): turn on Developer Mode (both sets are hidden, #4419), connect the repo `astrapi69/adaptive-learner-content-test`, default mode Exam, own pass threshold 80%. Pilot lesson (`evaluation-pilot-from-de`) with 7 of 10 correct: **Passed**, heading "Hauptstadt-Prüfung", note "Evaluated by this set's own rules, not your own pass threshold", mark "(pass ≥ 60%)"; **no stars** and no star message (such as "Good start - keep going!"), the score bar stays. Control lesson (`evaluation-pilot-control-from-de`) with 7 of 10: **Not passed** against your own 80%, no note, stars and message as before. The same pilot lesson in practice mode: no exam card, stars and summary as before. Resume case (#3742): start the pilot lesson in practice mode (a few answers), leave it, set the default mode to Exam, open the lesson again: the dialog says "This run was started in another mode ...", **no "Continue"**, only "Start over"; after starting over the first question shows "Exam: you only see at the end whether an answer was right ...", and 7 of 10 correct gives **Passed**. The reverse (exam started, opened in practice mode) offers no "Continue" either. An exam is one sitting (#3750): start an exam, answer one question, leave, open it again in exam mode: the dialog says "A started exam cannot be continued ...", no "Continue"; after starting over only this sitting's answers count (all correct gives 10 of 10). After "Start over" or "Retry exam" the mode can be chosen again until the first question is answered (#3746). Under the pass threshold in Settings it says "Sets with their own pass mark use that mark instead." | | | |
| TC-0151 | Timed mode: countdown bar visible, color transition | | | |
| TC-0152 | Error mode: only error cards (after at least 1 error) | | | |
| TC-0153 | Reverse: matching columns swapped. **As of 2026-12-31:** the columns are not swapped | | | |
| TC-0155 | Endless: no session end, statistics keep running | | | |
| TC-0963 | Time in the summary (#3747): play a lesson for a few minutes, leave, reopen it, choose "Start over" and finish quickly: the summary shows only the minutes of this run, not the sum of all visits. Statistics still count the whole study time | | | |

### TS-0024 Game Mode (#2844)

> TC-0163, TC-0164, TC-0165, TC-0166, TC-0167, TC-0168, TC-0169, TC-0170 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0171 | Toggling takes effect without a reload (change event) and behaves identically in both storage modes (localStorage) | | | |

#### TS-0025 Learning Spark Mascot (#2849, only with active game mode)

> TC-0172, TC-0173, TC-0174, TC-0176, TC-0177, TC-0178, TC-0179 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0175 | Milestone during the lesson (level-up, streak, badge): the figure celebrates (star eyes + sparkles); the milestone overlay still appears undisturbed at the top center | | | |

#### TS-0026 Mascot Variants (#2861, color worlds of Learning Spark)

> TC-0180 to TC-0184 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0185 | Backup round-trip: export -> wipe -> import restores selected and purchased variants (both storage modes) | | | |

#### TS-0027 Game Mode Sounds (#2875)

> TC-0186, TC-0187, TC-0188, TC-0190, TC-0191 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0189 | Sounds on, global sounds OFF: a correct answer plays a tone (audibly rising with the streak), a wrong answer a low thud, a checkpoint jingle on crossing, a fanfare on lesson completion; volume follows the existing slider | | | |

#### TS-0035 Game Tickets (#2889, default on, only in game mode)

> TC-0236 to TC-0247, TC-0913 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0248 | Backup export > wipe > import: the ticket balance survives the round-trip (localStorage snapshot) | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 1: Exercise types, test mode, learning modes, game mode).*
