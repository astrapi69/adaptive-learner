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

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0117 | Matching: pairs SAME height (no visual offset) | | | |
| TC-0118 | Matching: "Resolve" animation looks good (test all 4 effects) | | | |
| TC-0119 | Matching: left column ALWAYS in lesson order (#2882), only the right column is shuffled; on "Resolve" the left column keeps its order (no jumping, #2872), each row shows the correct partner on the right, number badges run 1..n | | | |
| TC-0120 | Word Tiles: correction READABLE (spaces, not "TheBrainforgets...") | | | |
| TC-0121 | Word Tiles: on a CORRECT answer the built sentence stays visible (#2494): assemble a sentence correctly and check it. The composed sentence remains shown (all green) afterwards and does NOT disappear; the success message ("Correct!") and the Continue button appear below it. iOS PWA/Standalone: run the same check on the web app icon added to the home screen. | | | |
| TC-0122 | Free Text: correction READABLE | Token diff understandable | | |
| TC-0912 | A toast during a run sits ABOVE the footer, not on it (#3235): on a phone (375 px) start a lesson and tap Turn on in the "Try game mode" hint. Expected: the success toast appears ABOVE the footer with Check/Next, the buttons stay uncovered and tappable; a tap on the toast (not only on its X) closes it. Counter-check outside a run (e.g. the dashboard): toasts appear at the bottom edge as before. | | | |
| TC-0123 | Cloze, select mode (#3167): pick a distractor -> graded wrong. Open a cloze exercise with word choices whose distractors are very close to the answer (e.g. alc-programming, react-grundlagen, lesson 02 "JSX", question "Wie bettet man in JSX den Wert einer Variablen name in den Text ein?"). Pick the wrong option `<p>Hallo $name</p>` and check: result "0 of 1 correct", the picked option red, the correct option `<p>Hallo {name}</p>` green. Then pick the correct option: "All correct!". Cross-check, type mode: in a typed cloze ONE typo is still graded correct (the tolerance applies to typed answers only). Review: the same exercise in a review session, pick the wrong option -> wrong; the exercise is NOT marked mastered afterwards. | | | |
| TC-1067 | **Play a cloze with a word bank ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>With a word bank the words stand below the sentence, and you tap them into the blanks.<br>You need: the file [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json), once on a computer, once on a phone. The lesson is in German; the words to tap are given below.<br>1. Open "Content" > "Import" > "Import Lesson", choose the file and press "Import".<br>2. Press "Play" on "Wohin gehst du?" under "My Lessons".<br>3. Tap "geht" first, then "ins".<br>4. Tap the first blank.<br>5. Tap "gehen" and press "Check".<br>6. Press "Next". In the second sentence tap "die" first, then "der" (in lower case), and press "Check". | step 1: Before you import, the window says "Wohin gehst du? · DE · 1 lessons · 2 exercises".<br>step 2: Below two examples stands the sentence "Wir … am Samstag … Kino." with two empty blanks, and below it five words in mixed order: gehen, geht, gehst, ins, in die. "Check" is greyed out.<br>step 3: Each word jumps into the next empty blank and fades below. "Check" can be pressed now.<br>step 4: "geht" is free again, the blank is empty and "Check" is greyed out.<br>step 5: "All correct!" Both blanks are green.<br>step 6: The second sentence is "… Mann und … Sohn lesen." The first blank turns red, the second green.<br>Automated: `e2e/dexie/cloze-tiles.spec.ts` (steps 3 to 6 at three window widths), `e2e/dexie/lesson-import-export.spec.ts` (the import).<br>Manual only: whether words and blanks are easy to hit on a real phone and nothing runs off the side. | | |
| TC-0925 | Free text with case (learn-content-engine#242): only exercises that ask for it grade case. In the set English A1 (for German speakers), lesson 03 "Artikel und Pronomen", open the exercise "Übersetze 'Ich bin Anna.' (Achte auf das große 'I'!)" and type `i am Anna` -> wrong, with the "Almost!" hint and the solution `I am Anna`. `I am Ana` (one typo, right capitals) -> correct. `I am Anna` -> correct. Counter-check: answer another free text exercise without that requirement all in lower case -> still correct. | | | |
| TC-0124 | Picture Choice: tiles SAME height | | | |
| TC-0125 | Answer order shuffled (#2317): open a picture_choice exercise across several lessons - the correct tile is NOT always in the same slot (previously always first). Within ONE session the order stays stable (no jump when re-viewing the same exercise). A correct tap still scores correct, a wrong one wrong (grading + review progress are content-based, not position-based). Same for the options in ext:al-graded-quiz and ext:al-reading-comprehension. iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0126 | Matching + word tiles shuffled (#2371, #2372): open a matching exercise several times (different exercises/visits) - the first left entry does NOT consistently pair with the last right one (previously a near-constant reversed order); both columns are shuffled independently. In word tiles the first solution word is NOT consistently at the end of the tile bar. Within ONE exercise view the order stays stable. Correct pairs/sentences still score correct (grading is content-based, not position-based). iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0127 | Matching: NO hint button (#2443, replaces #2390): open a matching exercise. There is NO "Show a hint" button above the columns, and no XP is deducted for one. Reason: in a matching exercise every word of both columns is already fully on screen, so a first-letter hint reveals nothing. For free-text/cloze/word-tiles the hint button stays as before. iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0128 | One hint affordance per exercise (#3168): open a cloze, a free-text and a word-tiles exercise whose content carries an authored hint (field `hint`, e.g. French A1 lesson 1: free-text "It starts with M.", word-tiles "Literally 'until the re-seeing' ...", cloze "Daytime greeting, starts with B."). Before checking there is EXACTLY ONE hint surface: the "Show a hint −5 XP" button above the input. Below the options or the input there is NO "Need a hint?" link any more. The first hint click shows the authored hint verbatim and deducts XP (the header badge flashes red); further clicks show the generated stages (length, first letter or first tile), each again for XP. Without an authored hint the button keeps the generated stages as before. After "Check" no hint surface is visible. In exam mode the authored hint does not appear either (no hints in exam mode). Repeat in the review session and in the audio-tiles exercise (extension type). iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0129 | Explanation after the answer (#2991): open an exercise whose content carries an explanation (the `explanation` field, e.g. the fixture `e2e/fixtures/explanation-post-answer.lesson.json` through a connected test repository). Before checking, NO explanation is visible. Answer wrong and check: the "Explanation" box appears below the exercise, EXPANDED, with rendered Markdown (bold "Rule", the word-by-word list, the examples). Answer the next exercise correctly: the box appears COLLAPSED with a "Why?" button; a click opens it, "Hide explanation" closes it again. An exercise WITHOUT an explanation shows no box. Settings > Learning > Review > "Show explanations" off: the box disappears at once, also inside the running lesson; on brings it back. In exam mode it never appears. No XP is deducted. iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0130 | Matching: no wrong subtitle/column labels on knowledge sets (#2392): open a matching exercise from a KNOWLEDGE set (non-language domain, or source == target, e.g. senses to organs). NO subtitle "Match each term with its definition" appears; the columns carry NO "Term"/"Definition" label, only the "A"/"B" badges and their content. A real LANGUAGE exercise is unchanged (language names or Term/Translation + the direction hint stay visible). iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0131 | Matching: the preamble no longer eats the screen (#2391/#2444/#2453): open a matching exercise on a SMALL device (iPhone). The "How it works" button sits at the TOP in the button row under the title, right next to "Re-read theory" (#2453) — when a theory chapter precedes this step. Without a preceding theory "Re-read theory" is absent and "How it works" sits alone in the same row (consistent position). It is NO LONGER on the instruction row ("Connect the pairs …", #2453 corrects #2444). At 375px it fits without an ugly wrap. The operating manual ("Select an item on the left …") and the "A → B" hint live BEHIND that button (collapsed on open; tap to expand/collapse); on expand the content wraps cleanly onto the next line at full width. The progress counter ("2 / 5 paired") is at the TOP by the prompt and, while pairing, mirrored in the sticky footer directly left of "Check" (#3237); after checking both disappear and the score shows in the footer (#2445). The second column is reachable without long scrolling. A11y: the button is keyboard-operable and the content stays reachable for screen readers even when collapsed (native <details>). iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0915 | Matching, footer counter mirror (#3237): on a phone pair two tiles so the columns push the top counter out of view; the sticky footer shows "2 / 5 paired" directly left of "Check" and counts along with every pair; it is absent on theory steps, after "Check" and on the summary, and the same in the review / shuffle / endless runners | | | |
| TC-0949 | Matching, re-pairing instead of undoing (#3237): tapping a paired tile only selects it (selection ring), the counter stays; then tap a tile in the other column: if it is free, the pair moves there; if it is paired, the two pairs swap partners. The counter never drops, and a full board stays full. The same when starting in the right column; Ctrl/Cmd+Z still undoes the last pair | | | |
| TC-0132 | Matching: long words wrap inside the tile (#3174): open a matching exercise whose word is wider than the tile on a NARROW device (iPhone, 375px), e.g. alc-psychology "Sprachebenen zuordnen" with "kleinste bedeutungsunterscheidende Lauteinheit". The long word is hyphenated or, failing that, wrapped without a hyphen and stays ENTIRELY inside the tile border; no text runs past the right edge and the page does not scroll horizontally. After checking, the same holds for the "Your answer" / "Correct answer" lines and for the Solve view. Hyphenation follows the language of the CONTENT (set language), not the UI language: the tile columns carry a `lang` attribute with the target or source language (switching the UI language does not move the break points). The same applies to multiple-choice options, word tiles and picture-choice captions. iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen. | | | |
| TC-0133 | Difficulty indicator (#1693): an exercise whose card(s) carry an authored `difficulty` (1-5) shows a small badge above the exercise with a tier word (Easy/Medium/Hard) + a 5-dot meter. Cards WITHOUT `difficulty` (the whole legacy corpus) show NO badge (exercise looks as before). Applies to every exercise type (Matching/Cloze/Free-Text/ Word-Tiles/Picture-Choice/Multiple-Choice + ext types). Badge reads cleanly in all 6 themes (token-backed). Transparency only - it changes neither ordering nor scoring. | | | |

### TS-0022 Test Mode (preview build, #2319)

> Only relevant if build is made with `VITE_TEST_MODE=true` (preview delivery). In regular build the mode does not exist.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0134 | Activate via the hidden gesture: six quick taps on the progress bar at the top of a running lesson. The test-mode banner then appears ("Answers are not graded and no progress is saved"). | | | |
| TC-0135 | Not accidentally triggerable: single or slow taps on the progress bar do NOT activate the mode. | | | |
| TC-0136 | Every answer counts as correct: a deliberately WRONG choice/input (choice, free text, matching) is shown as correct; the lesson can be clicked all the way through without knowing the content. | | | |
| TC-0137 | No progress: after clicking through in test mode the lesson shows NO progress, and no review cards or error counters were created (check the dashboard / review). | | | |
| TC-0138 | Exit: "Exit test mode" in the banner switches it off; leaving the lesson resets the mode (re-entering starts without test mode). | | | |
| TC-0139 | iOS PWA/Standalone: repeat the check on the web-app icon added to the Home Screen (gesture by tap, banner visible, click-through works). | | | |

### TS-0023 Learning Modes (play each once)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0140 | Mode toggle reachable in the collapsible options panel (since #1628 it lives behind the panel, no longer directly visible) | | | |
| TC-0141 | Options panel of an OWN lesson (created, imported, or an "Edit as a copy" fork): entry "Edit this lesson in the editor" visible; clicking lands in the editor with exactly this set and lesson preloaded (#2766) | | | |
| TC-0142 | Options panel of a DOWNLOADED lesson and of an analysis lesson: NO editor entry (#2766) | | | |
| TC-0143 | Mentor note (own lesson): below every step the "Mentor note" button; save category + text, reopening shows the note prefilled, removing deletes it (#2768) | | | |
| TC-0144 | Mentor notes survive a reload and re-entering the lesson (localStorage store, identical in both storage modes) (#2768) | | | |
| TC-0145 | Summary of an own lesson with notes: "Mentor notes (n)" block with category, text, per-row removal, and the editor link; without notes and on non-own lessons the block does not appear (#2768) | | | |
| TC-0146 | Downloaded/analysis lesson | No mentor note UI anywhere (#2768) | | |
| TC-0147 | Editor of an own lesson with mentor notes: panel "Mentor notes for this lesson (n)" above the wizard; removing a note updates the panel, the runner and the summary (#2769) | | | |
| TC-0148 | "AI suggestion" per note: with a configured key a short text proposal appears; without a key the BYOK hint; an empty reply shows the "nothing usable" message (#2769) | | | |
| TC-0149 | "Options" button sits in the SAME ROW as the progress indicator ("Step n of m"), not below it (desktop: bar on the left, button beside it on the right; mobile: tightly packed or a clean wrap, no overlap) (#1942) | | | |
| TC-0150 | Exam mode: no hints, result at the end, 1.5x XP | | | |
| TC-0955 | Exam mode with the set's evaluation block (#3736, #3740): connect the repo `astrapi69/adaptive-learner-content-test`, default mode Exam, own pass threshold 80%. Pilot lesson (`evaluation-pilot-from-de`) with 7 of 10 correct: **Passed**, heading "Hauptstadt-Prüfung", note "Evaluated by this set's own rules, not your own pass threshold", mark "(pass ≥ 60%)"; **no stars** and no star message (such as "Good start - keep going!"), the score bar stays. Control lesson (`evaluation-pilot-control-from-de`) with 7 of 10: **Not passed** against your own 80%, no note, stars and message as before. The same pilot lesson in practice mode: no exam card, stars and summary as before. Resume case (#3742): start the pilot lesson in practice mode (a few answers), leave it, set the default mode to Exam, open the lesson again: the dialog says "This run was started in another mode ...", **no "Continue"**, only "Start over"; after starting over the first question shows "Exam: you only see at the end whether an answer was right ...", and 7 of 10 correct gives **Passed**. The reverse (exam started, opened in practice mode) offers no "Continue" either. An exam is one sitting (#3750): start an exam, answer one question, leave, open it again in exam mode: the dialog says "A started exam cannot be continued ...", no "Continue"; after starting over only this sitting's answers count (all correct gives 10 of 10). After "Start over" or "Retry exam" the mode can be chosen again until the first question is answered (#3746). Under the pass threshold in Settings it says "Sets with their own pass mark use that mark instead." | | | |
| TC-0151 | Timed mode: countdown bar visible, color transition | | | |
| TC-0152 | Error mode: only error cards (after at least 1 error) | | | |
| TC-0153 | Reverse: matching columns swapped | | | |
| TC-0154 | Shuffle: cards mixed from different lessons | | | |
| TC-0155 | Endless: no session end, statistics keep running | | | |
| TC-0156 | Endless completion ("Practice session complete!"): Enter (without a click) triggers "Back to Dashboard" (#1864, button auto-focused) | | | |
| TC-0157 | Error-replay completion ("All errors corrected!"): Enter (without a click) triggers "Back to lesson" (#1864); clicking the button still works | | | |
| TC-0158 | Lesson summary ("You finished: ..."): with a next lesson available, Enter (without a click) triggers the PRIMARY card "Next Lesson -> Start" - not a secondary card (e.g. "Review"); clicking the buttons still works (#1943) | | | |
| TC-0963 | Time in the summary (#3747): play a lesson for a few minutes, leave, reopen it, choose "Start over" and finish quickly: the summary shows only the minutes of this run, not the sum of all visits. Statistics still count the whole study time | | | |
| TC-0159 | Last lesson of a set (no "Next Lesson"): on the summary, Enter does nothing wrong - no error, no navigation to a non-existent lesson (#1943) | | | |
| TC-0160 | Retry errors for matching (#1874): play a matching exercise with a mix of correct/wrong pairs, open "Retry errors" -> only the wrong pairs appear (not all). With a single wrong pair, correct pairs are added as distractors (min. 2 pairs so there is something to match) | | | |
| TC-0161 | "Retry errors" setting (Settings -> Learning): switch to "Replay the whole set" -> the next "Retry errors" shows ALL pairs; switch back to "Only show errors" (default) -> only the wrong ones again | | | |
| TC-0162 | Regression, other types: free-text/cloze in "Retry errors" still show only the wrong elements | | | |

### TS-0024 Game Mode (#2844)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0163 | Settings -> Learning: "Game Mode" section with the "Playful lessons" switch, default off | | | |
| TC-0164 | Preparation for every detail step in this section (#2959): Settings > Learning > Game Mode > unfold "Game mode details" (collapsed by default); the detail switches are only usable while game mode is on, so switch "Playful lessons" on first | | | |
| TC-0165 | Lesson start (first step, game mode off, hint never dismissed): "Try game mode" banner with "Turn on" and a close control | | | |
| TC-0166 | "Turn on" in the banner: success toast, banner disappears, the Settings switch is on afterwards | | | |
| TC-0167 | Closing the banner ("Don't show again"): banner disappears and does not come back on the next lesson; game mode stays off | | | |
| TC-0168 | Game mode on: praise phrase on EVERY correct answer (not just periodically), confetti/milestone overlays allowed, regardless of the configured feedback intensity | | | |
| TC-0169 | Game mode on + reduced motion in the system: feedback stays subtle (reduced motion wins) | | | |
| TC-0170 | Game mode off: behaviour unchanged (feedback intensity applies as before) | | | |
| TC-0171 | Toggling takes effect without a reload (change event) and behaves identically in both storage modes (localStorage) | | | |

#### TS-0025 Learning Spark Mascot (#2849, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0172 | Game mode on, open a lesson: small flame figure next to the progress bar (tooltip/screen reader: "Your learning companion"); game mode off: no figure, row unchanged | | | |
| TC-0173 | Correct answer: the figure cheers briefly (hop, happy eyes) and returns to its resting pose | | | |
| TC-0174 | Wrong answer: the figure encourages (wiggle, surprised look), no praise text at the figure (the praise line under the exercise stays as before) | | | |
| TC-0175 | Milestone during the lesson (level-up, streak, badge): the figure celebrates (star eyes + sparkles); the milestone overlay still appears undisturbed at the top center | | | |
| TC-0176 | Lesson completion: the figure grows, celebrates, and shows ONE localized praise phrase as a speech bubble; the bubble dismisses itself | | | |
| TC-0177 | Reduced motion in the system: poses still change (expression), but without hop/wiggle animation | | | |
| TC-0178 | Exam mode + game mode: no per-answer reactions (no immediate feedback); the figure stays resting until completion | | | |
| TC-0179 | Narrow viewport (mobile): the figure does not crowd out the progress bar; the row wraps cleanly | | | |

#### TS-0026 Mascot Variants (#2861, color worlds of Learning Spark)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0180 | Settings -> Learning -> Game mode -> details (unfolded, see the preparation step #2959), "XP and mascot" block: the "Mascot variant" row with five mini figures (Spark, Ocean, Forest, Ghost, Gold) plus a hint text | | | |
| TC-0181 | Fresh account (level 1, no badges, 0 XP): only Spark selectable; Ocean "From level 3", Forest "From level 7", Ghost "Needs the badge: First session", Gold with a "250 XP" button (disabled while XP is insufficient) | | | |
| TC-0182 | At level 3+: Ocean clickable; the choice survives a reload (highlight ring on the selected variant) | | | |
| TC-0183 | With a lesson open (game mode on), switch the variant: the flame figure next to the progress bar recolors immediately, no reload | | | |
| TC-0184 | Gold purchase with enough XP: first click shows "Confirm", the second deducts 250 XP (the header XP badge updates), the variant is selected and permanently unlocked | | | |
| TC-0185 | Backup round-trip: export -> wipe -> import restores selected and purchased variants (both storage modes) | | | |

#### TS-0027 Game Mode Sounds (#2875)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0186 | Settings -> Learning -> Game mode: below the mode switch, the "Game mode sounds" switch (default off) with a hint text | | | |
| TC-0187 | Turn game mode on without ever answering the sound question: the "Play with sound?" offer with "Yes, sounds on" / "Later"; "Yes" enables the sounds, "Later" does not - both make the offer disappear permanently | | | |
| TC-0188 | Lesson-start banner (game mode off, never dismissed): next to "Turn on", the "Turn on with sound" button - enables mode AND sounds in one click | | | |
| TC-0189 | Sounds on, global sounds OFF: a correct answer plays a tone (audibly rising with the streak), a wrong answer a low thud, a checkpoint jingle on crossing, a fanfare on lesson completion; volume follows the existing slider | | | |
| TC-0190 | Game mode sounds OFF and global sounds OFF: everything silent; global sounds ON behave as before (no game-mode fanfare, no streak rise outside game mode) | | | |
| TC-0191 | Exam mode + game mode + sounds: no per-answer tone (no immediate feedback); the completion fanfare stays allowed | | | |

#### TS-0028 Feedback Card: Volume Always Visible + Game Mode Hint (#2957)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0192 | Settings -> Learning -> Feedback: the "Sounds" switch is OFF, yet the volume slider, the percentage readout and the "Test" button are visible; below the slider the hint "Also applies to the game-mode sounds." | | | |
| TC-0193 | Sounds OFF, game-mode sounds ON: move the slider, play a lesson in game mode - the game-mode tones follow the new volume; sounds OFF + game-mode sounds OFF: "Test" stays silent | | | |
| TC-0194 | Turn game mode on (Settings -> Learning -> Game mode): below the three intensity options the hint "Game mode is on, so feedback is always enthusiastic regardless of this setting." appears IMMEDIATELY, no reload | | | |
| TC-0195 | Turn game mode off again: the hint disappears immediately; the selected intensity stays marked unchanged | | | |
| TC-0196 | Game mode on + reduced motion in the system: both hints (reduced motion + game mode) are visible; feedback stays subtle (reduced motion wins) | | | |

#### TS-0029 Tension Systems: Hearts + Countdown Ring (#2878, opt-in, default off)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0197 | Settings > Learning > Game Mode > details ("Tension" block, preparation step #2959): the "Hearts (lives)" and "Countdown ring" switches are OFF by default; the number inputs (hearts per lesson, seconds per exercise) only become editable after enabling their switch and clamp to 1-5 / 5-120 | | | |
| TC-0198 | Hearts on + game mode on: the hearts row appears next to the streak chip (filled); every wrong answer empties one heart with a short shake | | | |
| TC-0199 | At 0 hearts: a friendly "Out of hearts!" dialog offers "Try again" (restarts the lesson, hearts refilled) and "Leave lesson" (back to the overview); nothing solved is lost | | | |
| TC-0200 | Correction round on the summary: fixing mistakes costs NO hearts (the row is hidden there) | | | |
| TC-0201 | Countdown ring on: a small ring runs per exercise (green > yellow > red, pulse in the last 5 seconds); expiry breaks the streak, costs a heart (if on) and plays the wrong tone - but the exercise stays open and normally solvable, nothing is auto-submitted; the ring pauses after checking | | | |
| TC-0202 | Exam mode and timed mode: neither hearts nor ring appear (the timed mode keeps its own time bar) | | | |
| TC-0203 | Grading unchanged: score, stars and progress are identical with and without the tension systems | | | |

#### TS-0030 Streak Bonus XP (#2893, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0204 | Settings > Learning > Game Mode > details ("XP and mascot" block, preparation step #2959): the "Streak bonus XP" switch is ON by default; the "Bonus XP cap per lesson" number input is editable, clamps to 5-20 (default 10) and is disabled while the switch is off | | | |
| TC-0205 | Game mode on, play a lesson with a streak of at least 3 correct answers in a row: the summary shows a green "+N XP" next to "Best streak: N"; the displayed lesson XP include the bonus, and reaching the summary credits exactly the same value (dashboard XP rise by the displayed sum) | | | |
| TC-0206 | The bonus counts from the THIRD streak answer (+1 per further correct answer in a row); a wrong answer stops the growth, a new streak from 3 keeps counting | | | |
| TC-0207 | Cap: with the cap at 5 and a long streak, the summary shows at most "+5 XP" | | | |
| TC-0208 | Switch off OR game mode off: no "+N XP" on the summary, XP are identical to normal mode | | | |
| TC-0209 | Exam mode: no streak bonus (the exam multiplier is unchanged) | | | |

#### TS-0031 Arcade Mini-Games (#2887, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0210 | Settings > Learning > Game Mode > details ("Arcade and rewards" block, preparation step #2959): the "Arcade" switch is ON by default; the "Snake round length" (30-120, default 60) and "Memory pairs" (4-12, default 8) number inputs clamp and are disabled while the switch is off | | | |
| TC-0211 | Game mode on: the arcade card appears on the dashboard; "To the arcade" opens the game list. Game mode on and arcade switch off: the card stays, without the button, with a notice naming the arcade switch and a link to the settings (#3216 point 2). Game mode off: no arcade card at all. Visiting /arcade directly shows a notice naming the switch that is off (game mode off, or game mode on and arcade switch off), with a link to the settings (#3216) | | | |
| TC-0212 | Learn Memory (free): the set picker lists downloaded sets only and is preselected with the most recently learned set (#2899), not the first in the list; without any progress the first set stays preselected; the board has two cards per pair (term and translation from real lesson cards); a matched pair stays open, a mismatch counts a try and folds away on the next reveal; finding every pair shows the win message with the try count | | | |
| TC-0213 | Snake (locked): the game card offers "Unlock for 200 XP"; with too little XP the button is disabled (tooltip); the purchase takes TWO clicks (confirm text), deducts 200 XP (header XP drops) and Snake stays playable permanently (survives a reload and rides the backup) | | | |
| TC-0214 | Playing Snake: arrow keys/WASD AND swipe gestures steer; pause halts clock and snake; food grows the snake (+1 point); wall or own body ends the round; the round clock running out shows the result (won from 5 points); the local best score is display-only | | | |
| TC-0215 | Games award NO XP (header XP unchanged after a won round) | | | |
| TC-0216 | Reduced motion in the system: no flip/flash effects in either game | | | |

#### TS-0032 Arcade: TicTacToe (#2906, 100-XP unlock)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0217 | Arcade game list: Tic-Tac-Toe appears between Learn Memory and Snake, locked behind "Unlock for 100 XP" (two-step confirm as with Snake); a ticket plays one round without the purchase | | | |
| TC-0218 | A round: clicking places X, a short "the app is thinking" beat, then the app places O; occupied cells and the thinking beat are disabled | | | |
| TC-0219 | The AI is beatable: it does not block every winning chance - over a few rounds you can win (three in a row highlighted, friendly win message) | | | |
| TC-0220 | Losing and a draw end friendly with "Restart"; the game awards no XP | | | |

#### TS-0033 Arcade: Simon (#2907, 300-XP unlock)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0221 | Arcade game list: Simon appears after Snake, locked behind "Unlock for 300 XP" (two-step confirm); a ticket plays one round without the purchase | | | |
| TC-0222 | A round: the app shows the color sequence field by field (status "Watch the sequence"), then the four fields become active ("Your turn"); during playback they are disabled | | | |
| TC-0223 | A correct input extends the sequence by one field and replays it; the round label counts "Sequence {n} of {m}" up | | | |
| TC-0224 | A wrong input ends friendly with the reached length and "Restart"; reaching the target length wins the round; the game awards no XP | | | |
| TC-0225 | Sounds: with the sounds or game-mode-sounds switch on, each field plays its own tone (playback and input); without the opt-in the game stays silent and fully playable | | | |
| TC-0226 | Settings > Learning > Game Mode > details ("Arcade and rewards" block, preparation step #2959): the "Simon target length" number input clamps to 5-15 (default 8) and is disabled while the arcade is off | | | |
| TC-0227 | Reduced motion in the system: fields only change state (ring/brightness), no flash/scale effect | | | |

#### TS-0034 Blitz Rounds (#2888, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0228 | Settings > Learning > Game Mode > details ("Arcade and rewards" block, preparation step #2959): the "Special rounds" switch is ON by default; the "Flash-round cards" number input clamps to 5-20 (default 10) and is disabled while the switch is off | | | |
| TC-0229 | Set overview (/content/set/...) with game mode on: the flash-round card appears; while not every lesson of the set is completed with at least one star, the start button is disabled with the unlock-condition tooltip | | | |
| TC-0230 | Set finished (every lesson with at least one star) and error cards present: starting opens the flash round - title "Flash round: {set}", the countdown ring runs per exercise (expiry breaks the streak, nothing is auto-submitted), the exercises come from the set's most error-prone cards | | | |
| TC-0231 | The flash round's back button returns to the set overview (not to a lesson) | | | |
| TC-0232 | Perfect set (no error cards): the start button stays disabled with the perfect tooltip | | | |
| TC-0233 | Special-rounds switch off OR game mode off: the flash-round card disappears entirely | | | |
| TC-0234 | A plain "Retry errors" from a lesson summary: unchanged, NO countdown ring | | | |
| TC-0235 | Scoring/SRS: the flash round writes no lesson progress; corrected error cards only advance the SRS state, as in retry errors | | | |

#### TS-0035 Game Tickets (#2889, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0236 | Settings > Learning > Game Mode > details ("Arcade and rewards" block, preparation step #2959): the "Game tickets" switch is ON by default; the "Maximum tickets" number input clamps to 1-10 (default 5) and is disabled while the switch is off | | | |
| TC-0237 | Finishing a lesson with a perfect score: the summary shows the ticket banner ("Reward unlocked ...") with a "Play now" button leading to the arcade | | | |
| TC-0238 | Arcade switch off (#3029): the same lesson finished with a perfect score shows NEITHER the banner nor "Play now" in the summary, and no ticket is banked; arcade switch back on and another new lesson finished perfectly: banner and button are back | | | |
| TC-0239 | Hearts active (#2878) and a run finished without losing one: one more ticket (perfect score + all hearts = 2 tickets) | | | |
| TC-0240 | Streak milestones (3/7/14/30 days): reaching one grants a bonus ticket, each milestone only once | | | |
| TC-0241 | Cap: no more tickets than the maximum can be saved up; a milestone blocked by the cap is granted later once a slot is free | | | |
| TC-0242 | Revisiting the summary of an already-completed lesson: NO new ticket (no farming); "Practice again" with a fresh perfect run earns normally | | | |
| TC-0913 | Ticket and arcade switches on, a lesson with one mistake: instead of the banner the summary shows the line "No ticket this time" with the rule (no mistakes or all hearts); revisiting a completed lesson says "already completed", a full balance names the maximum; with the ticket or the arcade switch off no such line appears (#3216) | | | |
| TC-0243 | The correction round and retry-errors award no tickets; a run corrected after the fact never counts as a perfect score | | | |
| TC-0244 | Exam mode: a perfect score earns the ticket by the same rule | | | |
| TC-0245 | The arcade page and the dashboard arcade card show the balance ("Tickets: N"); the line disappears while the ticket switch is off | | | |
| TC-0246 | A locked game (snake without the XP purchase) with a balance: the "Play one round with a ticket" button starts one round and deducts exactly one ticket; without a balance the button is absent | | | |
| TC-0247 | Ticket switch off: the arcade offers only the XP purchase / existing unlocks | | | |
| TC-0248 | Backup export > wipe > import: the ticket balance survives the round-trip (localStorage snapshot) | | | |

#### TS-0036 Bonus Lessons (#2890, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0249 | Settings > Learning > Game Mode > details ("Arcade and rewards" block, preparation step #2959): the "Bonus lessons" switch is ON by default | | | |
| TC-0250 | A set with a bonus- lesson file (filename starts with "bonus-"): the set page shows the bonus lesson at the END of the list with a "Bonus" badge, even when the file would sort first alphabetically | | | |
| TC-0251 | Game mode on, set unfinished: the bonus row is locked (lock icon, no link); the tooltip names the condition (every regular lesson with at least one star) | | | |
| TC-0252 | Every regular lesson completed with at least one star: the bonus row becomes a normal link and opens the lesson | | | |
| TC-0253 | Bonus switch off OR game mode off: the bonus lesson is a normal link (only the badge stays) - no content is withheld | | | |
| TC-0254 | "Start learning" on the set page opens the first REGULAR lesson, never the bonus file | | | |
| TC-0255 | Flash round (#2888): a still-locked bonus lesson does NOT block the flash-round unlock (only regular lessons count) | | | |

#### TS-0037 Playful Exercise Renderers (#2876, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0256 | Multiple-choice exercise: the answers render as large tiles (two columns from tablet width); the chosen tile pops briefly and gets an accent border; after checking, the correctly chosen tile hops and a wrongly chosen one shakes | | | |
| TC-0257 | Cloze with word choices: the tapped word "jumps" into the blank in the sentence with a small hop; changing the pick replays the hop with the new word | | | |
| TC-0258 | Matching exercise: a freshly formed pair "snaps" together with a pop on both tiles; after checking, correct pairs hop briefly; tapping a pair selects it for re-pairing (#3237), as in the classic mode | | | |
| TC-0259 | Behaviour unchanged: selection, checking, score and resolution are identical to normal mode in all three exercise types | | | |
| TC-0260 | Game mode off: classic lists/chips/tiles without the game look; reduced motion in the system: the shapes stay, all hop/pop animations are suppressed | | | |

#### TS-0038 Juice Package (#2874, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0261 | Play a lesson, two correct answers in a row: the streak chip (flame + "x2") appears next to the progress bar and hops on every further correct answer ("x3", "x4", ...) | | | |
| TC-0262 | Wrong answer: the chip disappears (streak broken); the next two correct answers rebuild it | | | |
| TC-0263 | Correct answer: a "+1" floats off the check mark and fades; the check hops briefly; on a wrong answer the X shakes | | | |
| TC-0264 | Lesson with at least 3 steps: two checkpoint dots at 1/3 and 2/3 on the progress bar; crossing one lights it up in the accent color (small pop) | | | |
| TC-0265 | Summary: instead of the live chip, "Best streak: N" is shown (from streak 2; no chip without a real streak) | | | |
| TC-0266 | Exam mode + game mode: no chip, no "+1", no per-answer checkpoint celebration (no immediate feedback) | | | |
| TC-0267 | Game mode off: none of this appears; reduced motion in the system: chip/dots render without animation, the "+1" stays invisible (pure motion decoration) | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 1: Exercise types, test mode, learning modes, game mode).*
