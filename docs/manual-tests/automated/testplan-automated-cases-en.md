# Test plan: cases checked by a test

You do not have to walk through these cases by hand. For each of them at least
one running test checks everything the case asks for. This page says which test
it is.

- **What it is for**: you look for a number that is missing in the plan, or want
  to know whether something is checked already. The numbers are the same as
  before.
- **What "Test" names**: first the file, after `::` the name of the test in it.
  A name can be a pattern for several cases, then it holds `%s` or `$name`.
- **When a case comes here**: when somebody has read the test against the case
  and nothing is left open. If even a part is open, the case stays in the plan
  ([#4357](https://github.com/astrapi69/adaptive-learner/issues/4357)).
- **What happens when a test disappears**: `python3 scripts/testplan_ids.py
  --check` reports it, in CI as well. The case then gets another test or goes
  back into the plan.

The plan for people starts [here](../testplan-adaptive-learner-en.md).

## Launcher (desktop)

### Port migration: data retention (#2069) (TS-0015)

| TC | What is checked | Test |
|----|----|----|
| TC-0091 | The hint about changing the port links to the matching help page (#2069) | `frontend/src/pages/onboarding/Landing.test.tsx` :: `shows the hint on a self-hosted Dexie origin with a port` |
| TC-0093 | The official web version shows no hint about changing the port (#2069) | `frontend/src/pages/onboarding/Landing.test.tsx` :: `hides the hint on the canonical Dexie deployment (no port)` |

## Exercise types and game mode

### Exercise Types (visual check) (TS-0021)

| TC | What is checked | Test |
|----|----|----|
| TC-0117 | The tiles of a matching exercise have the same height, row by row | `e2e/dexie/exercise-types.spec.ts` :: `TC-0117, TC-0124: matching rows and picture tiles have the same height, however long a label is` |
| TC-0119 | In matching, the left column keeps the lesson order, also in the solution, and only the right one is shuffled (#2882, #2872) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the left column in authored order on every mount (#2882)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `does not pin the first-authored right item to a fixed display position`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the displayed left order in the solve view (#2872)` |
| TC-0120 | The correction of word tiles shows the words with spaces between them | `e2e/dexie/exercise-types.spec.ts` :: `TC-0120, TC-0121: a wrong sentence is corrected with its spaces, a right one stays on the page` |
| TC-0121 | A correctly built sentence stays on the page, with the success message and the next button (#2494) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0120, TC-0121: a wrong sentence is corrected with its spaces, a right one stays on the page` |
| TC-0123 | A chosen wrong option that is close to the answer is wrong, also in the review; one typo is accepted only when typing (#3167) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0123, TC-0925: a chosen near miss is wrong, a typed one is not, and capitals count only where the exercise says so` |
| TC-0124 | The tiles of a picture choice have the same height | `e2e/dexie/exercise-types.spec.ts` :: `TC-0117, TC-0124: matching rows and picture tiles have the same height, however long a label is` |
| TC-0125 | Picture choice, graded quiz and reading comprehension mix their options, keep the order when opened again and grade by content (#2317) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0125: the options are mixed, and keep their order when the exercise is opened again`<br>`frontend/src/components/exercises/renderers/picture-choice/PictureChoiceExercise.test.tsx` :: `does not place the correct tile at the same display position across many exercises`<br>`frontend/src/components/exercises/renderers/picture-choice/PictureChoiceExercise.test.tsx` :: `grades by content, not display position, after shuffling` |
| TC-0126 | Matching mixes the right column, word tiles mix the bank; the order stays while the exercise is open, and grading follows the content (#2371, #2372, #2882) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `does not pin the first-authored right item to a fixed display position`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the left column in authored order on every mount (#2882)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps both column orders stable across re-renders within one mount`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `grades by pair identity, untouched by display order`<br>`frontend/src/components/exercises/renderers/word-tiles/useWordTilesDnd.shuffle.test.ts` :: `does not pin the first solution tile to a fixed display position` |
| TC-0127 | Matching has no hint button; free text, cloze and word tiles keep theirs (#2443) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0127, TC-0128: matching offers no hint; the other types offer one paid hint, the author's words first` |
| TC-0128 | One hint button per exercise: the author's hint first, each step paid with XP, none after the check and none in an exam (#3168) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0127, TC-0128: matching offers no hint; the other types offer one paid hint, the author's words first`<br>`frontend/src/components/exercises/renderers/audio-tiles/AudioTilesExercise.test.tsx` :: `routes the authored hint through the XP button` |
| TC-0129 | The explanation is open after a wrong answer and folded after a right one, follows the setting and never shows in an exam (#2991) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0129: the explanation opens after a wrong answer, folds after a right one, follows the setting and stays out of an exam`<br>`e2e/dexie/exercise-explanation.spec.ts` :: `the review preference hides the explanation live` |
| TC-0130 | Matching in a knowledge set has no translation subtitle and no column titles; a language set keeps them (#2392) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `omits the term/definition subtitle + column labels for a knowledge domain (#2392)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `treats source==target as knowledge and drops the definition label (#2392)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps the direction subtitle for a language exercise (regression, #2392)` |
| TC-0132 | A word wider than its tile wraps inside the frame at 375 px, before and after the check, hyphenated in the language of the content (#3174) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0132: a word wider than its tile wraps inside the frame, before and after the check, in the language of the content` |
| TC-0133 | The difficulty badge shows only when the card has a difficulty, for every exercise type, readable in all themes (#1693) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0133: only an exercise whose card has a difficulty shows the badge, readable in every theme`<br>`frontend/src/components/exercises/shared/ExerciseDifficultyBadge.test.tsx` :: `reproduction: a valid level renders a labelled badge` |
| TC-0912 | A toast during a lesson sits above the footer and closes on a tap (#3235) | `e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `outside a run the container keeps its app-wide shape`<br>`frontend/src/components/feedback/AppToastContainer.test.tsx` :: `keeps the app-wide shape outside a run: bottom-right, no tap-to-close, no lift` |
| TC-0915 | The footer of a phone counts the pairs next to "Check", in the lesson, review, shuffled and endless runs (#3237) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0915, TC-0949: the footer counts the pairs, and pairing again moves or swaps a pair without losing one`<br>`e2e/dexie/exercise-types.spec.ts` :: `TC-0915: the shuffled, endless and review runs count the pairs in the footer too` |
| TC-0925 | Capitals count only in a free-text exercise that asks for them; a typo keeps its tolerance (learn-content-engine#242) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0123, TC-0925: a chosen near miss is wrong, a typed one is not, and capitals count only where the exercise says so`<br>`frontend/src/lib/exercises/grading/free-text-grading.test.ts` :: `with it, a typo in the right case keeps its tolerance` |
| TC-0949 | Tapping a paired tile only selects it; pairing it again moves the pair or swaps two, and no pair is lost (#3237) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0915, TC-0949: the footer counts the pairs, and pairing again moves or swaps a pair without losing one`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `re-pairs from the right column the same way` |

### Test Mode (preview build, #2319) (TS-0022)

| TC | What is checked | Test |
|----|----|----|
| TC-0138 | Test mode can be ended in the banner and is off after leaving the lesson | `frontend/src/components/lesson/testmode/TestModeBanner.test.tsx` :: `exit control calls disable`<br>`frontend/src/hooks/lesson/modes/useTestMode.test.tsx` :: `enables + disables when the build opted in`<br>`frontend/src/hooks/lesson/modes/useTestMode.test.tsx` :: `starts disabled again after remount (no persistence)` |

### Learning Modes (play each once) (TS-0023)

| TC | What is checked | Test |
|----|----|----|
| TC-0140 | The learning mode switch can be reached in the fold-out options area of the lesson (#1628) | `e2e/manual-automation/lesson-modes.spec.ts` :: `the mode toggle is enabled on a fresh lesson (#1027)`<br>`frontend/src/components/lesson/chrome/LessonOptionsPanel.test.tsx` :: `starts collapsed by default (children hidden)` |
| TC-0141 | The options of an own lesson lead into the editor with exactly this lesson loaded; a lesson from a repository has no such entry (#2766) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0141: the options of an own lesson lead into the editor with this lesson loaded`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0142 | Downloaded lessons and analysis lessons offer no editor entry in the options panel (#2766) | `frontend/src/components/lesson/chrome/LessonOptionsBar.test.tsx` :: `offers no editor link for a downloaded lesson (#2766)`<br>`frontend/src/components/lesson/chrome/LessonEditLink.test.tsx` :: `renders nothing for a $label` |
| TC-0143 | A mentor note keeps category and text, opens filled in and can be removed; every step has the button (#2768) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0143: a note is stored with its category, opens filled in and can be removed`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0144 | Mentor notes are still there after a reload and after reopening the lesson (#2768) | `frontend/src/lib/lesson/mentor-notes-store.test.ts` :: `stores a note and reads it back after a 'reload'`<br>`frontend/src/components/lesson/mentor/LessonMentorNote.test.tsx` :: `prefills an existing note and can remove it` |
| TC-0145 | The summary of an own lesson lists the notes with number, category, text, removal and the way into the editor; without notes and for a lesson from a repository the block is missing (#2768) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0145, TC-0147: the summary and the editor list the notes, and a removed note is gone everywhere`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0146 | Downloaded and analysis lessons show no mentor notes (#2768) | `frontend/src/components/lesson/mentor/LessonMentorNote.test.tsx` :: `renders nothing for a $label`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `mounts no mentor-note control for a downloaded lesson (#2768)`<br>`frontend/src/components/lesson/summary/MentorNotesSummary.test.tsx` :: `renders nothing for a non-own set even with a stray note`<br>`frontend/src/components/create-lesson/MentorNotesEditPanel.test.tsx` :: `renders nothing without notes and for non-own sets` |
| TC-0147 | The editor lists the notes above the wizard, and a note removed there is gone in the lesson and the summary (#2769) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0145, TC-0147: the summary and the editor list the notes, and a removed note is gone everywhere` |
| TC-0148 | The AI suggestion for a note: the hint on the own key without one, the text with one, and a message when nothing came back (#2769) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0148: the AI suggestion for a note needs a key, shows the text, and says when nothing came back` |
| TC-0149 | The options button shares the row of the progress bar from 375 px on, and never overlaps it below (#1942) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0149: the options button shares the row of the progress bar` |
| TC-0150 | Exam mode hides the aids, shows the result at the end and gives 1.5x XP (#1007) | `frontend/src/hooks/lesson/modes/useLessonMode.test.tsx` :: `hides the hint button in exam mode but shows it in practice`<br>`frontend/src/hooks/lesson/modes/useLessonMode.test.tsx` :: `hides the word-tiles My-answer / Solution toggle in exam mode`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `exam renders ONE submit-and-advance button, forward-only, and it submits + advances`<br>`frontend/src/components/lesson/summary/LessonSummary.exam.test.tsx` :: `marks a passing run (>= 60%) as passed in exam mode (#1007 Phase 2)`<br>`frontend/src/storage/gamification/lesson-xp-dexie.test.ts` :: `exam mode ignores corrections (first-pass result stands)`<br>`plugins/adaptive-learner-plugin-gamification/tests/test_xp_service.py` :: `test_lesson_xp_exam_multiplier_scales_award` |
| TC-0151 | Timed mode: the countdown bar starts full, shrinks, changes its colour twice and ends the question | `e2e/dexie/learning-modes.spec.ts` :: `TC-0151: the countdown bar shrinks, changes its colour twice and ends the question` |
| TC-0152 | Mistakes again: only the exercises answered wrong come back | `e2e/dexie/learning-modes.spec.ts` :: `TC-0152: the mistakes again brings only the exercises answered wrong` |
| TC-0153 | Reverse mode swaps the matching columns and asks a cloze for another gap; the reversed answer is graded (#4458) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0153: the reverse mode swaps the matching columns and asks for another gap, and grades the reversed answer` |
| TC-0154 | Shuffle mode mixes exercises from different lessons | `frontend/src/lib/shuffle/shuffle-lesson.test.ts` :: `pools exercises from every lesson and drops theory steps`<br>`frontend/src/lib/shuffle/shuffle-lesson.test.ts` :: `never places more than 3 consecutive from the same lesson` |
| TC-0155 | Endless goes on beyond the exercises of the set, and the tally counts along | `e2e/dexie/learning-modes.spec.ts` :: `TC-0155: endless goes on beyond the exercises of the set and counts along` |
| TC-0156 | Endless mode: Enter on the completion screen goes to the dashboard (#1864) | `frontend/src/pages/lesson/EndlessLesson.enter-summary.test.tsx` :: `auto-focuses the sole 'Back to Dashboard' button so Enter exits` |
| TC-0157 | Error replay: Enter on the completion screen returns to the lesson (#1864) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `all-corrected summary auto-focuses the sole 'Back to lesson' button so Enter returns to the lesson (#1864)` |
| TC-0158 | On the summary Enter starts the next lesson and not another card (#1943, #4360) | `frontend/src/components/lesson/summary/LessonSummary.enter.test.tsx` :: `starts the next lesson with the default settings`<br>`e2e/dexie/lesson-complete-on-summary.spec.ts` :: `Enter on the summary starts the next lesson with the default settings (#4360)`<br>`e2e/dexie/lesson-complete-on-summary.spec.ts` :: `going on with Next lesson leaves the finished lesson completed, with XP and in the set view`<br>`frontend/src/components/lesson/summary/NextStepSuggestions.test.tsx` :: `Enter picks the PRIMARY card, not a secondary one` |
| TC-0159 | After the last lesson of a set, Enter on the summary does nothing (#1943) | `frontend/src/components/lesson/summary/NextStepSuggestions.test.tsx` :: `last lesson without a next card: Enter does nothing, no error` |
| TC-0160 | Redoing mistakes asks only the wrong pairs, with at least two pairs on the board (#1874) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so`<br>`frontend/src/lib/lesson/error-replay.test.ts` :: `4 pairs, 1 wrong` |
| TC-0161 | The setting "Retry errors" switches between all pairs and only the wrong ones | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so` |
| TC-0162 | Free text and cloze are asked again only where they were wrong | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so`<br>`frontend/src/lib/lesson/error-replay.test.ts` :: `free-text / cloze pass through unchanged (regression)` |
| TC-0963 | After starting over the summary names the minutes of this run only; the stored learning time keeps every visit (#3747) | `e2e/dexie/learning-modes.spec.ts` :: `TC-0963: the summary names the minutes of this run, the statistics keep the whole time` |

### Game Mode (#2844) (TS-0024)

| TC | What is checked | Test |
|----|----|----|
| TC-0163 | The switch for playful lessons exists and is off at first (#2844) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the section with the toggle off by default`<br>`frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0164 | The game mode details are collapsed and usable only while game mode is on (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `collapses the game details by default and keeps every sub-control mounted`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `disables every detail control and shows the notice while game mode is off`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `enables them without reload when the master is switched on` |
| TC-0165 | At the start of a lesson the game mode hint appears with "Turn on" and a close control (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `shows while playful mode is off and the hint is not dismissed`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `'Turn on' enables the mode, hides the banner, and stops future hints`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the close control dismisses permanently without enabling the mode`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it` |
| TC-0166 | Turning game mode on from the banner enables it, shows a toast and hides the banner (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `'Turn on' enables the mode, hides the banner, and stops future hints`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `reflects an already-enabled playful mode` |
| TC-0167 | A dismissed game mode banner stays away and game mode stays off (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the close control dismisses permanently without enabling the mode`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `renders nothing once dismissed` |
| TC-0168 | In game mode every right answer is praised and a perfect lesson brings confetti, even with the intensity set to subtle (#2844) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0169 | Reduced motion keeps the feedback subtle even in game mode | `frontend/src/lib/feedback/feedbackPref.test.ts` :: `reduced motion still wins over playful mode`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `confetti + milestones allowed for normal/enthusiastic, not subtle`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `subtle never praises a correct answer` |
| TC-0170 | Without game mode the chosen feedback level applies | `frontend/src/lib/feedback/feedbackPref.test.ts` :: `keeps the stored level when playful mode is off`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `uses the stored level when reduced motion is not requested` |

### Learning Spark Mascot (#2849, only with active game mode) (TS-0025)

| TC | What is checked | Test |
|----|----|----|
| TC-0172 | The companion stands next to the progress bar in game mode only and is named for screen readers (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0173 | After a right answer the companion hops with a happy face and comes to rest again (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0174 | After a wrong answer the companion wiggles and says nothing (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0176 | At the end of the lesson the companion is larger, celebrates and praises in a bubble that goes away by itself (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0177 | With reduced motion the face changes and nothing hops or wiggles (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0177: with reduced motion the face changes and nothing moves` |
| TC-0178 | In an exam the companion does not react to right or wrong; it celebrates each quarter of the way, whatever the answers were (#2849, #2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |
| TC-0179 | At 320 px the row next to the progress bar wraps and nothing overlaps or is cut off (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0179: on a phone the row wraps and nothing covers the progress bar` |

### Mascot Variants (#2861, color worlds of Learning Spark) (TS-0026)

| TC | What is checked | Test |
|----|----|----|
| TC-0180 | The game mode details show the companion in five colours with a hint (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0181 | A new learner can choose only the first colour, the others say what they need (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0182 | From level 3 on the second colour can be chosen, and the choice stays after a reload (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0183 | Switching the variant recolours the figure in the open lesson at once (#2861) | `frontend/src/components/lesson/mascot/LessonMascot.test.tsx` :: `re-renders live when the variant changes (#2861)` |
| TC-0184 | Gold costs 250 XP with a second click, is chosen at once and stays (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |

### Game Mode Sounds (#2875) (TS-0027)

| TC | What is checked | Test |
|----|----|----|
| TC-0186 | The switch for the game mode sounds is off at first and has a hint (#2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0187 | The question about sound in game mode appears only until it is answered (#2875) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `offer 'yes' enables sounds; 'later' only dismisses`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `an answered offer never returns` |
| TC-0188 | "Turn on with sound" in the lesson start hint enables game mode and its sounds in one click (#2875) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `enables game mode AND its sounds in one click`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the plain turn-on leaves sounds off` |
| TC-0190 | Without game sounds there is no fanfare or rising pitch, and without global sounds all is silent (#2875) | `frontend/src/lib/audio/sound-effects.test.ts` :: `is a no-op when sounds are disabled`<br>`frontend/src/lib/learning/playful/playfulSoundsPref.test.ts` :: `the gate needs BOTH game mode and its sound flag`<br>`frontend/src/lib/praise/celebration-bus.test.ts` :: `keeps the pitch flat outside game-mode sounds`<br>`frontend/src/lib/praise/celebration-bus.test.ts` :: `plays the fanfare on lesson_complete only with game-mode sounds` |
| TC-0191 | An exam plays no tone for right or wrong; the fanfare at its end stays (#2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |

### Feedback Card: Volume Always Visible + Game Mode Hint (#2957) (TS-0028)

| TC | What is checked | Test |
|----|----|----|
| TC-0192 | Volume, percentage and the test button are visible with the sounds off (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0193 | The volume slider sets the game mode sounds too; with both switches off the test button is silent (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0193: the volume slider sets the game mode's sounds too` |
| TC-0194 | Switching game mode on shows the hint at the feedback intensity at once (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0195 | Switching it off takes the hint away and keeps the chosen intensity (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0196 | With reduced motion both hints are visible, and there is neither praise nor confetti (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |

### Tension Systems: Hearts + Countdown Ring (#2878, opt-in, default off) (TS-0029)

| TC | What is checked | Test |
|----|----|----|
| TC-0197 | Hearts and time ring are off at first; their numbers open with the switch and stay between 1 and 5, and 5 and 120 (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0197: hearts and time ring are off, and their numbers stay in range` |
| TC-0198 | Each wrong answer empties one heart, and the row shakes (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0198, TC-0199: a wrong answer costs a heart, and at zero the learner tries again or leaves` |
| TC-0199 | Without hearts the learner starts again with full hearts or leaves; what was solved is kept (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0198, TC-0199: a wrong answer costs a heart, and at zero the learner tries again or leaves` |
| TC-0200 | Correcting mistakes on the summary costs no heart (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0200: correcting mistakes on the summary costs no heart` |
| TC-0201 | The time ring turns yellow and red, breaks the streak and costs a heart when it runs out, and leaves the exercise open (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0201: the ring runs out, costs a heart and leaves the exercise open` |
| TC-0202 | Neither appears in exam or timed mode; the timed mode keeps its own bar (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0202: neither appears in the ${mode} mode` |
| TC-0203 | Score, stars and progress are the same with and without hearts and ring (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0203: score, stars and progress are the same with and without them` |

### Streak Bonus XP (#2893, default on, only in game mode) (TS-0030)

| TC | What is checked | Test |
|----|----|----|
| TC-0204 | Combo bonus XP starts on and its cap stays between 5 and 20 (#2959, #2893) | `frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `renders the cluster heading and the switch ON by default with the cap enabled at 10`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `disabling persists and disables the cap input`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `clamps the cap on change and persists the clamped value`<br>`frontend/src/lib/learning/playful/playfulComboXpPref.test.ts` :: `clamps the cap: %s` |
| TC-0205 | The summary names the streak bonus, and the shown XP are the ones booked (#2893, #4441) | `e2e/dexie/game-mode.spec.ts` :: `TC-0205, TC-0206: it counts from the third right answer in a row and lands on the account`<br>`e2e/dexie/game-mode.spec.ts` :: `#4441: the day's first lesson shows the XP with the day's bonus` |
| TC-0206 | The bonus counts from the third right answer in a row, also in a new streak after a mistake (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0205, TC-0206: it counts from the third right answer in a row and lands on the account` |
| TC-0207 | A long streak brings no more than the cap (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0207, TC-0208: the cap holds, and without the switch or game mode there is no bonus` |
| TC-0208 | With the switch or game mode off there is no bonus, and the XP are those of the normal mode (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0207, TC-0208: the cap holds, and without the switch or game mode there is no bonus` |
| TC-0209 | An exam earns no streak bonus (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |

### Arcade Mini-Games (#2887, default on, only in game mode) (TS-0031)

| TC | What is checked | Test |
|----|----|----|
| TC-0210 | The arcade starts on and its number fields keep to their limits (#2959, #2887) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with editable snake/memory/simon fields`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the number inputs`<br>`frontend/src/lib/learning/playful/playfulArcadePref.test.ts` :: `clamps: %s` |
| TC-0211 | The dashboard card opens the arcade; with a switch off, card and page name that switch and link to the settings (#2887, #3216) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0211: the dashboard card and the notice name the switch that is off` |
| TC-0212 | Learning memory uses downloaded sets, preselects the last learned one and counts the tries (#2887, #2899) | `frontend/src/pages/arcade/MemoryGame.test.tsx` :: `loads cached sets only and renders two cards per pair`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `preselects the most recently learned cached set, not the first`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `an anonymous run keeps the first cached set`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `revealing a pair locks it and advances the progress`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `matching every pair shows the win message with the try count`<br>`frontend/src/lib/arcade/memory.test.ts` :: `a mismatch stays visible until the next reveal clears it` |
| TC-0213 | Snake costs 200 XP with a second click, stays locked with too few XP and stays open after a reload (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0214 | Snake obeys arrows, letters and swipes; pause holds it, food makes it longer, a wall or the end of the time ends the round, and the best score stays (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0214, TC-0215: arrows, letters and swipes steer, pause holds the clock, food grows, walls and time end the round, the best score stays, no XP` |
| TC-0215 | A won round of Snake gives no XP (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0214, TC-0215: arrows, letters and swipes steer, pause holds the clock, food grows, walls and time end the round, the best score stays, no XP` |
| TC-0216 | With reduced motion neither Snake nor the memory game animates (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0216: with reduced motion neither game moves a card or a field` |

### Arcade: TicTacToe (#2906, 100-XP unlock) (TS-0032)

| TC | What is checked | Test |
|----|----|----|
| TC-0217 | Tic-tac-toe stands between the memory game and Snake and costs 100 XP, or a ticket (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0218 | In tic-tac-toe the app places its O after a short pause and taken cells are locked (#2906) | `frontend/src/pages/arcade/TicTacToeGame.test.tsx` :: `places X, shows the thinking beat, then the AI's O lands`<br>`frontend/src/pages/arcade/TicTacToeGame.test.tsx` :: `occupied cells and the AI turn are disabled` |
| TC-0219 | The app can be beaten, and the winning row is marked (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0219, TC-0220: it can be won, lost and drawn, ends with a restart and gives no XP` |
| TC-0220 | A lost or drawn round ends with a restart, and no round gives XP (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0219, TC-0220: it can be won, lost and drawn, ends with a restart and gives no XP` |

### Arcade: Simon (#2907, 300-XP unlock) (TS-0033)

| TC | What is checked | Test |
|----|----|----|
| TC-0221 | Simon stands after Snake and costs 300 XP, or a ticket (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0222 | The color game first shows the sequence field by field and then enables the fields | `frontend/src/pages/arcade/SimonGame.test.tsx` :: `plays the sequence back, then the right pad wins at the target`<br>`frontend/src/lib/arcade/simon.test.ts` :: `plays a longer sequence pad by pad before the input opens` |
| TC-0223 | A correct input extends the color sequence by one field and replays it | `frontend/src/pages/arcade/SimonGame.test.tsx` :: `a completed round grows the sequence and replays it`<br>`frontend/src/lib/arcade/simon.test.ts` :: `extends the sequence with the injected rand after a full round` |
| TC-0224 | A wrong field ends the round with the reached length, the target length wins, without XP (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0224, TC-0227: a wrong field ends with the reached length, the target length wins, without XP and without movement` |
| TC-0225 | Each field has its own tone with sounds on, and none with sounds off (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0225: each field has its own tone when sounds are on, and none when they are off` |
| TC-0226 | The Simon target length stays between 5 and 15 and is locked without the arcade (#2959) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `clamps and persists the number settings`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the number inputs`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with editable snake/memory/simon fields`<br>`frontend/src/lib/learning/playful/playfulArcadePref.test.ts` :: `clamps: %s` |
| TC-0227 | With reduced motion a field changes without growing (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0224, TC-0227: a wrong field ends with the reached length, the target length wins, without XP and without movement` |

### Blitz Rounds (#2888, default on, only in game mode) (TS-0034)

| TC | What is checked | Test |
|----|----|----|
| TC-0228 | Special rounds start on and the card count stays between 5 and 20 (#2959, #2888) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with an editable card count of 10`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the card-count input`<br>`frontend/src/lib/learning/playful/playfulSpecialRoundsPref.test.ts` :: `clamps the card count: %s` |
| TC-0229 | The flash round is visible but locked until every lesson of the set has a star (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `stays visible-but-locked while the set is unfinished`<br>`frontend/src/lib/flash-round/flash-round.test.ts` :: `stays locked when %s` |
| TC-0230 | The flash round starts with the most missed word and carries its own title; the ring runs out without grading and breaks the streak (#2888) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0230, TC-0231: the flash round starts with the most missed word, its ring runs out without grading, and it leads back to the set`<br>`frontend/src/hooks/lesson/useLessonCountdown.test.tsx` :: `emits exactly ONE wrong-answer celebration on expiry and stops` |
| TC-0231 | The flash round leads back to the set, not to a lesson (#2888) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0230, TC-0231: the flash round starts with the most missed word, its ring runs out without grading, and it leads back to the set` |
| TC-0232 | For a set without mistakes the flash round stays locked and says that everything is perfect (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `a perfect set (no errors) stays disabled with the perfect tooltip` |
| TC-0233 | Without special rounds or without game mode there is no flash round card (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `renders nothing while the game mode is off`<br>`frontend/src/components/content/FlashRoundCard.test.tsx` :: `disappears when the special-rounds switch is off` |
| TC-0234 | A plain error replay shows no countdown ring (#2888) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `a plain replay renders no countdown ring (parity)` |
| TC-0235 | The flash round asks only missed words, of every lesson; a right answer counts where the word was missed, wrong ones never lock the round, and no lesson progress is written (#2888, #4452) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0235: the flash round asks the missed words of every lesson, clears them where they were missed, and never locks itself` |

### Game Tickets (#2889, default on, only in game mode) (TS-0035)

| TC | What is checked | Test |
|----|----|----|
| TC-0236 | Game tickets start on and their maximum stays between 1 and 10 (#2959, #2889) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with an editable cap of 5`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the cap input`<br>`frontend/src/lib/learning/playful/playfulTicketsPref.test.ts` :: `clamps below to 1`<br>`frontend/src/lib/learning/playful/playfulTicketsPref.test.ts` :: `clamps above to 10` |
| TC-0237 | A lesson without a mistake brings a ticket, and "Play now" leads to the arcade (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0238 | With the arcade off there is no ticket and no banner, switched on both return (#3029) | `frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `renders nothing while the arcade switch is off (#3029)`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `the arcade switch round-trips: off hides, on brings it back (#3029)`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `a full-score run banks one ticket and shows the banner` |
| TC-0239 | A perfect run with all hearts brings two tickets (#2889, #2878) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0240 | A streak of 3, 7, 14 or 30 days brings one ticket each with the first lesson of that day, and each only once (#2889, #4443) | `e2e/dexie/game-mode.spec.ts` :: `TC-0240, #4443: the first lesson of the third day in a row brings the streak ticket, once`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `streak milestones bank their tickets alongside the run`<br>`frontend/src/lib/arcade/ticket-rules.test.ts` :: `exposes the fixed milestone ladder` |
| TC-0241 | Tickets stop at the maximum and a blocked milestone is granted later (#2889) | `frontend/src/lib/arcade/ticket-store.test.ts` :: `awardTickets adds up to the cap and reports what was granted`<br>`frontend/src/lib/arcade/ticket-store.test.ts` :: `a milestone blocked by the cap stays available for later` |
| TC-0242 | Opening a completed lesson again brings no ticket, a new perfect run does (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0243 | Correcting mistakes afterwards brings no ticket (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0243, TC-0913: a corrected run earns none, and the summary says why` |
| TC-0244 | A perfect exam brings a ticket too (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0245 | The arcade page and the dashboard card show the ticket count only while tickets are on (#2889) | `frontend/src/pages/arcade/Arcade.test.tsx` :: `shows the ticket balance while the economy is on`<br>`frontend/src/pages/arcade/Arcade.test.tsx` :: `hides the balance when the ticket switch is off`<br>`frontend/src/components/dashboard/ArcadeCard.test.tsx` :: `shows the ticket balance while the economy is on (#2889)`<br>`frontend/src/components/dashboard/ArcadeCard.test.tsx` :: `hides the ticket line when the ticket switch is off (#2889)` |
| TC-0246 | A ticket starts one round of the locked snake game, without a ticket the button is missing | `frontend/src/pages/arcade/Arcade.test.tsx` :: `a ticket plays one round of the locked snake`<br>`frontend/src/pages/arcade/Arcade.test.tsx` :: `no ticket button without a balance` |
| TC-0247 | With the tickets switched off the arcade offers only the purchase with XP and what is already unlocked (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0913 | The summary says why there is no ticket: a mistake, a completed lesson or a full balance; with tickets or arcade off it says nothing (#3216) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0243, TC-0913: a corrected run earns none, and the summary says why` |

### Bonus Lessons (#2890, default on, only in game mode) (TS-0036)

| TC | What is checked | Test |
|----|----|----|
| TC-0249 | The bonus lessons switch is on at first (#2890, #2959) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default` |
| TC-0250 | A bonus lesson stands at the end of the lesson list with a badge | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `sorts the bonus lesson last and locks it while the set is unfinished` |
| TC-0251 | A bonus lesson of an unfinished set is locked and says what it needs (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0252 | With a star in every regular lesson the bonus lesson opens (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0253 | Without the bonus switch or without game mode a bonus lesson is a normal link (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0254 | "Start learning" opens the first regular lesson, never the bonus lesson (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0255 | A bonus lesson that is still locked does not block the flash round (#2888, #2890) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `unlocks with every REGULAR lesson finished despite an untouched bonus file` |

## Settings and creating lessons

### Playful Exercise Renderers (#2876, only with active game mode) (TS-0037)

| TC | What is checked | Test |
|----|----|----|
| TC-0256 | Multiple choice shows tiles in two columns; the picked one pops, a right one hops, a wrong one shakes (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0257 | The picked word hops into the gap, again after a change (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0258 | A new pair pops on both tiles and hops once it is right (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0259 | The same answers give the same score with and without game mode (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0260 | Without game mode there are no tiles and no motion; with reduced motion the tiles stay and stand still (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |

### Juice Package (#2874, only with active game mode) (TS-0038)

| TC | What is checked | Test |
|----|----|----|
| TC-0261 | From two right answers in a row on the streak chip appears and hops with each further one (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0262 | A wrong answer takes the chip away, two right ones bring it back (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0263 | A right answer floats a "+1" that fades, and its check mark hops; a wrong one shakes its cross (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0264 | In a lesson of three steps or more two dots light up at one and two thirds of the way (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0264: two checkpoints light up at one and two thirds of the way` |
| TC-0265 | The summary names the best streak, but only from two in a row on (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0266 | An exam shows neither streak chip nor "+1" (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0267 | Without game mode none of it appears; with reduced motion nothing moves and the "+1" stays invisible (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0267: without game mode there is none of it, and with reduced motion nothing moves` |

### Learning Tab: Five Areas (#2956) (TS-0039)

| TC | What is checked | Test |
|----|----|----|
| TC-0268 | Settings > Learning sorts its cards into five areas, each with a heading and a description | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0269 | Learning tab: Basics holds the learning profile, then additional source languages (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0270 | Learning tab: In the lesson holds five cards in a fixed order (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0271 | Learning tab: Reading aloud and dictation is absent when the browser has no speech support (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `omits the voice cluster without speech support and shows it with window.speechSynthesis stubbed (#2956)`<br>`frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0272 | "After the lesson" holds review, lesson summary and retry errors; the interval schedule, the note on mastered items and the link to the learning method sit in the "Review" card | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0273 | "Motivation and routine" holds game mode, feedback, daily missions, reminders and, last, gamification | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0274 | On a phone the settings do not scroll sideways and tabs and the deep link work (#2956) | `e2e/dexie/no-horizontal-scroll.spec.ts` :: `authenticated pages + settings tabs @ ${width}px`<br>`e2e/dexie/settings-tabs.spec.ts` :: `tabs work at 375px via the hamburger menu (mobile)`<br>`frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores an unknown ?section= value` |

### Game Mode: Summary Card + Details (#2959) (TS-0040)

| TC | What is checked | Test |
|----|----|----|
| TC-0275 | The game mode card shows both switches and counts five of seven extras (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the section with the toggle off by default`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the sound toggle and persists a change`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `the summary line counts the enabled extras`<br>`frontend/src/components/settings/controls/motivation/playful/usePlayfulExtras.test.ts` :: `counts the five ON defaults out of seven detail switches` |
| TC-0276 | The game mode details are folded at first and open into three blocks | `e2e/dexie/settings-sections.spec.ts` :: `TC-0276, TC-0278: the game mode details are folded, and grey while the game mode is off` |
| TC-0277 | The game mode details stay open or closed after a reload (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `remembers the open state across mounts`<br>`frontend/src/components/settings/SettingsDisclosure.test.tsx` :: `persists the open state under the storage key`<br>`frontend/src/components/settings/SettingsDisclosure.test.tsx` :: `reads a persisted open state on mount` |
| TC-0278 | With the game mode off every control in the details is greyed out, and a notice says why | `e2e/dexie/settings-sections.spec.ts` :: `TC-0276, TC-0278: the game mode details are folded, and grey while the game mode is off` |
| TC-0279 | The main switch unlocks the game mode details at once and locks them again (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `toggling persists the pref and dispatches the change event`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `enables them without reload when the master is switched on` |
| TC-0280 | The status line counts a switched-on extra at once (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `the summary line counts the enabled extras` |
| TC-0281 | The notice of the closed arcade leads to "Motivation and routine" in the settings | `e2e/dexie/settings-sections.spec.ts` :: `TC-0281: the notice of the closed arcade leads to the area of the game mode` |

### Share Wizard – Lesson Content Never in GitHub Address (#3839) (TS-0141)

| TC | What is checked | Test |
|----|----|----|
| TC-1010 | Sharing opens the GitHub editor with title and description, without lesson text in the address (#3839) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |
| TC-1011 | Sharing downloads the lesson file and shows how to paste it (#3839) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |

### Daily Plan: Switch and "Start today's unit" (#3852) (TS-0143)

| TC | What is checked | Test |
|----|----|----|
| TC-1018 | The daily plan is off in a new profile and missing from the dashboard (#3852) | `e2e/dexie/daily-plan-start.spec.ts` :: `switch off (default): the dashboard shows no plan card`<br>`frontend/src/components/settings/controls/motivation/GamificationSettingsSection.test.tsx` :: `shows the daily plan switch off by default (#3852)` |
| TC-1019 | The switched-on daily plan shows the daily goal and the planned lesson on the dashboard and stays after a reload (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1019, TC-1024: the switched-on plan stays after a reload and drops a deferred set`<br>`frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans the next lesson of the started set and the due review` |
| TC-1020 | Today's unit starts with the paused lesson even when a shorter one is open (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `starts with the paused lesson, even when a shorter lesson is planned`<br>`e2e/dexie/daily-plan-start.spec.ts` :: `switch on: the start button opens the paused lesson where it stopped` |
| TC-1021 | When no lesson fits the daily goal, the start button is missing and the lessons are listed under "Does not fit today" (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `puts lessons that do not fit into overflow`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `shows no start button when nothing fits today` |
| TC-1022 | A backup brings the switched-on daily plan to an empty browser (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1022, TC-1027: a backup brings the switch and the share of new material to an empty browser` |
| TC-1023 | After a completed lesson the next one of the set is in the daily plan (#3852) | `frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans the next lesson of the started set and the due review`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `plans the next lesson of a started set and starts with it`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `respects already-spent time` |
| TC-1024 | A deferred set leaves the daily plan and comes back once reactivated (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1019, TC-1024: the switched-on plan stays after a reload and drops a deferred set`<br>`frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans no lesson from the set once the learner defers it` |
| TC-1025 | The choice for new material appears only with the daily plan on and starts at automatic (#3852) | `frontend/src/components/settings/controls/motivation/GamificationSettingsSection.test.tsx` :: `offers the share of new material only while the plan is on (#3852)` |
| TC-1026 | With 50% new material the lesson enters the daily plan, with automatic the reviews fill it (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `leaves the lesson for tomorrow when reviews fill the budget automatically`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `plans the lesson when the learner gives new material half the budget`<br>`frontend/src/lib/daily-plan/daily-plan.test.ts` :: `keeps a share of the budget for new lessons that reviews would otherwise fill` |
| TC-1027 | A backup brings the chosen share of new material to an empty browser (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1022, TC-1027: a backup brings the switch and the share of new material to an empty browser` |
| TC-1028 | On a new day the daily missions follow the plan: one lesson and the daily goal in minutes (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1028: on a new day the missions follow the plan`<br>`backend/tests/test_missions_plan_proposal.py` :: `test_proposal_creates_the_day` |
| TC-1029 | With only one daily mission, the lesson mission is the one that stays (#3852) | `frontend/src/lib/missions/plan-missions.test.ts` :: `keeps the learner's mission count, the lesson mission first`<br>`frontend/src/lib/missions/load-todays-missions.test.ts` :: `keeps the learner's mission count` |
| TC-1030 | Without the daily plan the missions are drawn as before (#3852) | `frontend/src/lib/missions/load-todays-missions.test.ts` :: `draws as before when the daily plan is off` |
| TC-1031 | Switching the daily plan on during the day keeps the missions of that day (#3852) | `frontend/src/storage/gamification/missions-dexie.test.ts` :: `a proposal after the draw returns the drawn day`<br>`backend/tests/test_missions_plan_proposal.py` :: `test_a_proposal_after_the_draw_returns_the_drawn_day`<br>`frontend/src/lib/missions/load-todays-missions.test.ts` :: `reads the plan again on the next day` |

### Gamification in Area "Motivation and Routine" (#2962) (TS-0041)

| TC | What is checked | Test |
|----|----|----|
| TC-0282 | The gamification card is the last card of the learning tab, behind a thicker divider, with all its controls | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0283 | The plugins tab shows the installed plugins and the learning repository, no gamification card | `e2e/dexie/settings-sections.spec.ts` :: `TC-0283: the plugins tab shows the installed plugins and the learning repository, no gamification` |
| TC-0284 | The gamification card belongs to the area "Motivation and routine" | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0286 | On a phone the gamification card fits, nothing scrolls sideways | `e2e/dexie/settings-sections.spec.ts` :: `TC-0286, TC-0297: on a phone the chips of the learning tab can be swiped, the bar scrolls away and the gamification card fits` |

### Data Tab: Area Bar + Deep Link (#3122) (TS-0042)

| TC | What is checked | Test |
|----|----|----|
| TC-0287 | Settings > Data has six chips in order; the first one is lit at the top of the page, and each area holds its cards | `e2e/dexie/settings-sections.spec.ts` :: `TC-0287: the data tab has six chips in order, and each area holds its cards` |
| TC-0288 | A chip of the data tab brings its area to the top, also the area above, and adds no step to the history | `e2e/dexie/settings-sections.spec.ts` :: `TC-0288: a chip of the data tab brings its area to the top, also the area above, and adds no step to the history` |
| TC-0289 | On a phone the chips of the data tab can be swiped, and the backup is one tap away | `e2e/dexie/settings-sections.spec.ts` :: `TC-0289: on a phone the chips of the data tab can be swiped and the backup is one tap away` |
| TC-0290 | A link to the danger zone opens the data tab there, with its chip lit, and stays there while the cards above load | `e2e/dexie/settings-sections.spec.ts` :: `TC-0290: a link opens the data tab at the danger zone and stays there, on a phone with its chip in view` |
| TC-0291 | Data tab: a section of the Learning tab in the address is ignored (#3122) | `frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores a Learning section id on the Data tab: no Data chip, no scroll` |
| TC-0292 | The key buttons of the AI tab lead to the key vault | `e2e/dexie/settings-sections.spec.ts` :: `TC-0292: the key buttons of the AI tab lead to the key vault` |
| TC-0293 | On the data tab the lit chip follows the reading, the address does not change | `e2e/dexie/settings-sections.spec.ts` :: `TC-0293: the lit chip of the data tab follows the reading, and the address stays as it is` |

### Learning Tab: Area Bar + Deep Link (#2961) (TS-0043)

| TC | What is checked | Test |
|----|----|----|
| TC-0295 | Settings > Learning has five chips in order; the first one is lit at the top of the page | `e2e/dexie/settings-sections.spec.ts` :: `TC-0295, TC-0302: the learning tab has five chips, the lit one follows the reading, and the address stays as it is` |
| TC-0296 | A chip of the learning tab brings its area to the top, also the area above, and adds no step to the history | `e2e/dexie/settings-sections.spec.ts` :: `TC-0296: a chip of the learning tab brings its area to the top, also the area above, and adds no step to the history` |
| TC-0297 | On a desktop the bar stays right below the header; on a phone it scrolls away and its chips can be swiped | `e2e/dexie/settings-sections.spec.ts` :: `TC-0297: on a desktop the bar stays right below the header`<br>`e2e/dexie/settings-sections.spec.ts` :: `TC-0286, TC-0297: on a phone the chips of the learning tab can be swiped, the bar scrolls away and the gamification card fits` |
| TC-0298 | A link to "Motivation and routine" opens the learning tab there; on a phone its chip is in view | `e2e/dexie/settings-sections.spec.ts` :: `TC-0298: a link opens the learning tab at one area and stays there, on a phone with its chip in view` |
| TC-0299 | Learning tab: an unknown section in the address is ignored (#2961) | `frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores an unknown ?section= value` |
| TC-0300 | Another tab drops the area from the address; the way back lights the first chip and does not jump | `e2e/dexie/settings-sections.spec.ts` :: `TC-0300: another tab drops the area from the address, and the way back does not jump` |
| TC-0301 | The jump glides; with reduced motion it is there at once | `e2e/dexie/settings-sections.spec.ts` :: `TC-0301: the jump glides, and with reduced motion it is there at once` |
| TC-0302 | On the learning tab the lit chip follows the reading, after a chip click too; the address does not change | `e2e/dexie/settings-sections.spec.ts` :: `TC-0295, TC-0302: the learning tab has five chips, the lit one follows the reading, and the address stays as it is` |
| TC-0303 | On the learning tab areas are h2 and cards h3; on tabs without areas the cards are h2 | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |

### Summary Counts Corrections (#2479) (TS-0044)

| TC | What is checked | Test |
|----|----|----|
| TC-0305 | After the correction round the score bar has a filled part for the first try and a hatched part for the corrections, with a legend; stars and message follow the final state | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0306 | The XP of the corrected mistakes are shown and credited once, also after a reload | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0307 | Without a correction the result bar stays in one colour with no legend, stars and message remain (#2479) | `frontend/src/components/lesson/summary/LessonSummary.correction.test.tsx` :: `stays single-segment with first-pass stars when nothing was corrected`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `summary shows no confetti below 3 stars but still shows a message` |
| TC-0308 | An exam keeps score, stars and XP of the first pass after the correction round | `e2e/dexie/correction-round.spec.ts` :: `TC-0308: an exam keeps the result of the first pass` |

### TS-0045 "Why you missed these" shows the question (#2757)

| TC | What is checked | Test |
|----|----|----|
| TC-0311 | Each mistake in the summary shows the question that was asked (#2757) | `frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `shows the question above the answer diff when the lesson resolves it (#2757)`<br>`frontend/src/lib/review/error-question.test.ts` :: `cloze: returns the sentence with the blank`<br>`frontend/src/lib/review/error-question.test.ts` :: `matching: returns the asked pair's left term for a canonical-text element_key` |
| TC-0312 | A wrong pair shows the asked term as the question, never an internal ID (#2757) | `frontend/src/lib/review/error-question.test.ts` :: `matching: resolves an opaque stable_id element_key to the pair's left term, never showing the id`<br>`frontend/src/lib/review/error-question.test.ts` :: `matching: returns the asked pair's left term for a canonical-text element_key`<br>`frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `shows the question above the answer diff when the lesson resolves it (#2757)` |
| TC-0313 | When the question cannot be resolved, the mistake entry appears without a question line (#2757) | `frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `keeps the answer-only rendering when the error's exercise is not in the lesson`<br>`frontend/src/lib/review/error-question.test.ts` :: `returns null when the error's exercise is not in the lesson (evicted content)` |

### An Error Area, Collapsed (#2496) (TS-0046)

| TC | What is checked | Test |
|----|----|----|
| TC-0314 | In the detailed evaluation "Fix your mistakes" is folded and no text field has the focus | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0315 | "Fix now" opens the first drill and puts the focus into its blank | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0316 | "Redo all exercises" in the opened section leads to the failed exercises | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0317 | No card among the next steps repeats the mistakes, and Enter takes the first card | `e2e/dexie/correction-round.spec.ts` :: `TC-0317: no card repeats the mistakes, and Enter takes the first card` |
| TC-0318 | With every mistake corrected the section says so and shows no drill | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0319 | Mistakes no drill can be made of go straight to "Redo all exercises" | `e2e/dexie/correction-round.spec.ts` :: `TC-0319: mistakes no drill can be made of go straight to the exercises` |
| TC-0320 | The mistakes section comes before the next steps by default and can still be reordered (#2570) | `frontend/src/components/lesson/summary/LessonSummary.explanations-position.test.tsx` :: `default order: 'Why you missed these' renders directly above the correction round, which now precedes next_steps as the last content section`<br>`frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `Move-up reorders the list and persists the new order`<br>`frontend/src/components/lesson/summary/LessonSummary.sections.test.tsx` :: `renders the sections in a CUSTOM configured order (correction first)` |

### Correction Round: Result Stays, then Continue (#3125) (TS-0047)

| TC | What is checked | Test |
|----|----|----|
| TC-0321 | A right drill turns its blank green and stays until "Continue" | `e2e/dexie/correction-round.spec.ts` :: `TC-0321, TC-0322: a right drill stays until Continue, and the round can be skipped` |
| TC-0322 | Enter leads from a checked drill to the next one | `e2e/dexie/correction-round.spec.ts` :: `TC-0321, TC-0322: a right drill stays until Continue, and the round can be skipped` |
| TC-0323 | A wrong drill turns its blank red and keeps the solution in view, also with auto-advance on | `e2e/dexie/correction-round.spec.ts` :: `TC-0323: a wrong drill keeps the solution in view, also with auto-advance on` |
| TC-0324 | With auto-advance on, the correction round shows the success bar briefly after a correct answer and then moves on by itself (#3125) | `frontend/src/components/settings/controls/lesson/InteractionControl.test.tsx` :: `flipping the $name toggle persists the new value under $key`<br>`frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `a correct answer auto-advances only with the lesson's auto-advance setting on (#3125)` |
| TC-0325 | After the last correction drill, Continue leads to the completion note with the number of correctly improved elements (#3125) | `frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `completing a cloze calls recordBulk with the attempt + advances`<br>`frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `a wrong answer holds with the reveal and a plain Continue, then moves on (#3125)` |

### New Exercise Types (since v2.2.0, visual + functional) (TS-0048)

| TC | What is checked | Test |
|----|----|----|
| TC-0327 | Multiple choice: selection, feedback and the attempt for spaced review (#1525) | `frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `radio semantics: picking a second option replaces the first`<br>`frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `grades a wrong pick 0/1 and shows verdicts (wrong + missed)`<br>`frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `grades the correct pick 1/1 and emits raw_answer + one attempt` |
| TC-0328 | Matching offers My answers and Solve only after a mistake; a right answer shows neither, in the lesson and in the other runs (#3140) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0328: matching offers the solution only after a mistake, in the lesson and in the other runs` |
| TC-0329 | After a matching check with mistakes there are the views My answers, Corrections and Solve, and Corrections opens first (#3186, #3505, #3233, #3261) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `offers three views and opens on 'Corrections' after a check with mistakes (#3505)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `shows the pairs as the learner formed them in 'My answers', ungraded (#3233)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `the --matching-pair-* palette carries no green (correct) hue (#3261)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `carries the grading in 'Corrections' (#3233)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `shows the correct partner under each mistake in 'Corrections' and switches back`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `'Try again' opens the next check with mistakes on 'Corrections' again (#3505)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the displayed left order in the solve view (#2872)` |
| TC-0330 | The separate corrections view in matching can be switched off and applies at once (#3186) | `frontend/src/components/settings/controls/lesson/MatchingResolveControl.test.tsx` :: `is checked by default (three post-check views)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps the two-view layout with inline corrections when the setting is off`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `follows a live settings change while the exercise is open`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps inline corrections when the mode hides the view toggle (exam)` |
| TC-0331 | Items are sorted into categories; after the check every item and its correction stay inside the column (#2771) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0331, TC-0332: sorted items stay in their column after the check, and the solution sorts them right` |
| TC-0332 | After a mistake the solution shows every category with its right items, and the own hits are marked (#2772) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0331, TC-0332: sorted items stay in their column after the check, and the solution sorts them right`<br>`frontend/src/components/exercises/renderers/categorization/CategorizationExercise.test.tsx` :: `retry from the solve view returns to the interactive grid` |
| TC-0333 | In the error correction exercise the learner finds the wrong word and corrects it (#1579) | `frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `grades right pick + canonical correction as correct with SRS attempt + raw_answer`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `wrong pick marks the picked token wrong and the real error as missed`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `right pick + wrong correction is wrong and shows the canonical solution` |
| TC-0334 | The solution of an error correction shows the wrong word struck out next to the right one (#2803) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0334: the solution of a corrected sentence shows where the mistake was`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `my-answer returns to the graded tokens; retry resets the view` |
| TC-0335 | Reading comprehension shows the text and all of its questions | `frontend/src/components/exercises/renderers/reading-comprehension/ReadingComprehensionExercise.test.tsx` :: `renders prompt, passage, and one control block per question`<br>`frontend/src/components/exercises/renderers/reading-comprehension/ReadingComprehensionExercise.test.tsx` :: `scores per question and reports the SRS fan-out + raw_answer` |
| TC-0336 | Reading comprehension marks the right and the chosen answer with icon and words, readable in all themes (#2633) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0336, TC-0348: a reading text keeps its code and lines, and the right answer is marked readably in every theme` |
| TC-0337 | The graded quiz awards points and shows passed or failed | `frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `full marks: passes, reports points score + per-question SRS + raw_answer`<br>`frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `partial credit: 7/9 points still passes, wrong question shows its solution`<br>`frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `failing quiz: below threshold shows data-result failed` |
| TC-0338 | Dictation plays its clip and tells right, nearly right and wrong apart (#1881) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0338, TC-0342: a clip plays before the answer, and dictation tells a near miss from a wrong one` |
| TC-0339 | An embedded image is shown offline and described in words; an image on another server is refused (#2095) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0339: an embedded image is described offline, and its words stay secret`<br>`frontend/src/lib/exercises/payload/image-description.test.ts` :: `rejects a remote http(s) URL image (offline-first)`<br>`frontend/src/components/exercises/renderers/image-description/ImageDescriptionExercise.test.tsx` :: `never renders a remote URL image (offline-first)` |
| TC-0341 | A sentence is recorded, played back and recorded again; the storage limit removes the oldest recording first (#2841) | `e2e/dexie/speak-and-record.spec.ts` :: `TC-0341: a sentence is recorded, played back and recorded again`<br>`frontend/src/storage/lessons/speech-recordings-dexie.test.ts` :: `evicts the OLDEST row (by recorded_at) once a save exceeds the cap`<br>`frontend/src/components/exercises/renderers/speak-and-record/SpeakAndRecordExercise.test.tsx` :: `clears the eviction message once the learner records again` |
| TC-0342 | The clip of a card plays before a free-text and a matching exercise (#1687) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0338, TC-0342: a clip plays before the answer, and dictation tells a near miss from a wrong one` |
| TC-0343 | Exercises with variables draw new numbers per run, keep them within the run and accept a result within the tolerance, also with a decimal comma (#3109) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0343: an exercise with variables draws new numbers per run, keeps them in the run and accepts a close result` |
| TC-0344 | Steps are ordered by tap, arrow, key and drag, and only the exact order is right (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0344, TC-0345: steps are ordered by tap, arrow and drag, and the result marks every position`<br>`frontend/src/components/exercises/renderers/ordering/OrderingExercise.test.tsx` :: `try-again resets the placed tiles` |
| TC-0345 | The result of an order marks every position and shows the solution after a mistake, not in an exam, wrapped on a phone (#3260) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0344, TC-0345: steps are ordered by tap, arrow and drag, and the result marks every position`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345: long steps wrap inside the result on a phone`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345, TC-0347: an exam shows neither the marks nor the solution` |
| TC-0346 | Code lines need the right place and the right indent, and the indent moves with the line (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0346, TC-0347: code lines need their place and their indent, and the result names what is wrong`<br>`frontend/src/components/exercises/renderers/parsons/ParsonsExercise.test.tsx` :: `try-again resets placement and indents` |
| TC-0347 | The result of a code order names the reason of every wrong line and shows the solution, not in an exam (#3218) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0346, TC-0347: code lines need their place and their indent, and the result names what is wrong`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345, TC-0347: an exam shows neither the marks nor the solution` |
| TC-0348 | A reading text keeps its paragraphs, line breaks and scrollable code (#3217) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0336, TC-0348: a reading text keeps its code and lines, and the right answer is marked readably in every theme` |
| TC-0349 | The zones of an image are hidden until the check; then the right one is green and a wrong choice red (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0349: the zones of an image stay hidden until the check, then the right one is green`<br>`frontend/src/components/exercises/renderers/hotspot/HotspotExercise.test.tsx` :: `try-again clears the selection` |
| TC-0350 | The creator writes an order, code and an image with zones, and Save stays locked until the exercise is complete (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0350, TC-0351: the creator writes an order, code and an image with drawn zones, and saves only what is complete`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when fewer than 2 lines remain` |
| TC-0351 | Zones are drawn on the image as rectangle or circle; leaving the image cancels the drawing (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0350, TC-0351: the creator writes an order, code and an image with drawn zones, and saves only what is complete` |

### Set Rework – Second Run (#2125, EXP-051) (TS-0049)

| TC | What is checked | Test |
|----|----|----|
| TC-0352 | "Work through again" is offered for a finished set only (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0353 | The question before a new run says that the previous one stays, and counts nothing to delete (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0354 | A confirmed new run sets the set back to active, every lesson starts anew, and earlier results stay (#2125, #4508) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0355 | A cancelled new run changes nothing (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0356 | The reviews of a new run start empty; the cards of the first run do not come up (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `the review queue only sees the active run` |
| TC-0357 | Deleting a set with its progress removes all of its runs (#1819) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the planned learner data`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `deleting a set removes all of its runs and rows`<br>`backend/tests/test_set_runs.py` :: `test_deleting_a_set_sweeps_all_runs` |
| TC-0359 | Both runs survive backup, wipe and restore; data without runs counts as the first run (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `legacy rows with no run row read as the active run` |

### Edit as Copy – Fork Downloaded Sets (#2654, EXP-046) (TS-0050)

| TC | What is checked | Test |
|----|----|----|
| TC-0360 | "Edit as copy" is the first entry in the menu of a downloaded set (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0361 | The question before a copy says that the original stays and the copy starts without progress (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0362 | A cancelled copy creates no set (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0363 | A confirmed copy opens in the lesson editor with the content of the original (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0364 | The copy is listed under My Lessons and the original stays as it was (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0365 | A second copy of the same set gets its own id (#2654) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `escalates to -copy-2 when the learner already forked this set once` |

### Fork Provenance – "Own Edit" Badge + "Based on" Credit (#2655, EXP-046) (TS-0051)

| TC | What is checked | Test |
|----|----|----|
| TC-0367 | A set with an author credit that was edited as a copy carries the "Your edit" badge (#2655) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `#2655 — synthesizes attribution from a lesson's contributed_by when the source set has none`<br>`frontend/src/hooks/content/useEditAsCopy.test.ts` :: `forks the set (origin imported, id suffixed -copy like the other fork paths) and hands off to onForked`<br>`frontend/src/lib/content/repo-export.dexie.test.ts` :: `exports no lesson file with the origin marker %s as domain`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |
| TC-0368 | A copy names the author it is based on, as a claim nobody has checked (#2655) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0368: a copy names its author as an unchecked claim` |
| TC-0369 | A copy without an author credit shows the badge but no "Based on" line (#2655) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `forks the set (origin imported, id suffixed -copy like the other fork paths) and hands off to onForked`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the badge without a credit line when a fork carries no attribution` |
| TC-0370 | An own lesson shows neither the copy badge nor a credit line (#2655) | `frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows neither badge nor credit line for a non-forked (own) lesson` |
| TC-0371 | An imported lesson with an author credit shows the badge and the "Based on" line (#2655) | `frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `#2655 — synthesizes attribution from an imported lesson's contributed_by credit`<br>`frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `previews a valid file then imports it with origin 'imported'`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |
| TC-0372 | A copy of a copy keeps the author credit and the chain of origins stays bounded (#2655) | `frontend/src/pages/lesson/CreateLesson.test.tsx` :: `#2655 — Save-as-copy carries the edited set's attribution forward`<br>`frontend/src/lib/content/lesson/fork/fork-provenance.test.ts` :: `bounds an over-long derived_from chain to 8 entries, keeping the origin`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |

### Share Wizard – Hint + Remove for Foreign Credits (#2656, EXP-046) (TS-0052)

| TC | What is checked | Test |
|----|----|----|
| TC-0374 | Sharing your own, never forked lesson shows no notice about a foreign author (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `shows no disclosure when neither the set nor the lesson carries a foreign credit` |
| TC-0375 | Sharing a forked lesson shows a notice naming the author from the set details (#2656, #2655) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `shows a disclosure naming the set-level attribution author` |
| TC-0376 | When the set names no author, the notice on sharing uses the name stored in the lesson (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `falls back to the lesson's contributed_by when the set carries no attribution` |
| TC-0377 | Without clicking "Remove credits" the foreign name stays in the shared content (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `the foreign credit travels with the share by default (silent-travel gap closed by disclosure, not by dropping it)` |
| TC-0378 | Removed credits are gone from the shared file (#2656) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |
| TC-0379 | The own name replaces the name of the original author in the shared file (#2656) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |

### TS-0128 Share Wizard – Level for Sets That Don't Teach a Language (#3356)

| TC | What is checked | Test |
|----|----|----|
| TC-0934 | A knowledge set without a level shows "No level" when sharing and continues without an error (#3356) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `keeps a stored 'none' level as no level and lets the set continue` |
| TC-0935 | A knowledge set may be shared without a level, a language set requires one (#3356) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `lets the author clear the level of a knowledge set and continue`<br>`frontend/src/components/content/share/ShareWizard.test.tsx` :: `blocks Continue when no CEFR level is selected` |

### Progress report as Markdown/PDF in the UI language (#3426) (TS-0129)

| TC | What is checked | Test |
|----|----|----|
| TC-0938 | The progress report as Markdown is written in the language of the interface (#3426) | `e2e/dexie/interface-language.spec.ts` :: `TC-0938, TC-0939: the progress report and a session report are written in the language of the interface` |
| TC-0939 | The printed session report names roles, rating and steps in the language of the interface (#3426) | `e2e/dexie/interface-language.spec.ts` :: `TC-0938, TC-0939: the progress report and a session report are written in the language of the interface`<br>`frontend/src/lib/export/pdf-generator.test.ts` :: `page language %j gives %j` |
| TC-0940 | The German report names the learning steps the way the app does | `frontend/src/lib/export/markdown-renderer.test.ts` :: `labels a step with the catalog's cycle-step label` |

### Import/Export of Lessons/Sets (#1672 / #1681 / #1685 rating) (TS-0053)

| TC | What is checked | Test |
|----|----|----|
| TC-0381 | A lesson file shows title, language, lessons and exercises before the import (#3395) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0382 | A set file shows the right number of lessons before the import (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0383 | Importing a lesson whose name already exists asks instead of overwriting, and the copy gets a new id and a "(copy)" title (#1672) | `frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `asks to overwrite / copy / cancel on a name collision (#1672)`<br>`e2e/dexie/lesson-import-export.spec.ts` :: `round-trip: save-as-file then re-import, with the collision dialog` |
| TC-0384 | Overwriting a set moves the mistakes to the corrected answer (#2592); the import also asks while the list still loads | `e2e/dexie/import-and-share.spec.ts` :: `TC-0384, TC-0386: a corrected answer keeps its mistakes when the set is overwritten, and a copy starts without them`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `asks before it replaces an own set while the list is still loading` |
| TC-0385 | When learning progress cannot be matched safely on overwriting, the app says so (#2592) | `frontend/src/components/content/lessons/ImportLessonModal.carry-over.test.tsx` :: `reports an unresolvable row instead of dropping it in silence`<br>`frontend/src/lib/content/lesson/import-remap.test.ts` :: `reports an uncertain remap instead of staying silent` |
| TC-0386 | A copy starts without progress, and the original keeps its own (#2592) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0384, TC-0386: a corrected answer keeps its mistakes when the set is overwritten, and a copy starts without them` |
| TC-0387 | A set file with a broken lesson imports the good ones and says how many it skipped (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0388 | A set with only broken lessons gives a clear error instead of a crash (#1672) | `frontend/src/lib/content/lesson/fork/lesson-import.test.ts` :: `fails all-or-nothing when every lesson is invalid`<br>`frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `shows a specific error for an invalid file and disables Import` |
| TC-0389 | A file over 5 MiB, cut-off JSON and a broken ZIP are refused with the reason (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0390 | An exported lesson is the same after its import (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0390: an exported lesson is the same after its import` |
| TC-0391 | A lesson made in the app can be saved as a file and read in again (#1672) | `e2e/dexie/lesson-import-export.spec.ts` :: `round-trip: save-as-file then re-import, with the collision dialog` |
| TC-1077 | When the end of a pasted answer is missing or it has a fault, the app says so, offers a message for the AI and takes the corrected answer in the same field (#4370) | `frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `says that a cut off answer is incomplete`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `copies a message with the reason for the AI`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `keeps the field while the learner replaces a broken text` |
| TC-1078 | Several lessons in one pasted answer become one set, each with its own id and in their order (#4370) | `frontend/src/lib/content/lesson/fork/pasted-lesson.test.ts` :: `puts several lessons of one answer into one set, in their order`<br>`frontend/src/lib/content/lesson/fork/pasted-lesson.test.ts` :: `numbers a repeated lesson id, so that no lesson replaces another`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `names every lesson when the answer holds several` |
| TC-1079 | A pasted table goes on to "Import table" with its content, a running text to "Create a lesson" (#4370) | `frontend/src/components/content/ImportActionsPanel.test.tsx` :: `hands a table pasted into Import Lesson to Import table (#4370)`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `hands a pasted running text to Create a lesson (#4370)`<br>`frontend/src/pages/lesson/CreateLesson.book.test.tsx` :: `opens the book path with a text pasted into Import Lesson (#4370)` |

### Create-Lesson Wizard (`/create-lesson`, v2.3.0) (TS-0054)

| TC | What is checked | Test |
|----|----|----|
| TC-0392 | The lesson creator starts with the title; the templates stay folded and name the current choice (#2755) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0392, TC-0397: the title comes first and is required, and the templates stay folded behind it` |
| TC-0393 | A text becomes a lesson: the AI writes its theory in other words and makes the exercises; without a key a note says so (#1745) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0393, TC-0396: a text becomes a lesson in other words, with explanations only when asked for`<br>`e2e/dexie/lesson-creator.spec.ts` :: `book-text path: entry -> paste + book fields -> no-key notice (#1743)` |
| TC-0396 | Explanations are generated only when ticked, for one text and for several chapters, and the tick is not remembered (#2992) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0393, TC-0396: a text becomes a lesson in other words, with explanations only when asked for`<br>`frontend/src/lib/ai/generation/generate-exercises.test.ts` :: `raises the reply cap and forwards the opt-in when explanations are requested (#2992)` |
| TC-0397 | A lesson from a text needs a title before the text step opens (#1946) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0392, TC-0397: the title comes first and is required, and the templates stay folded behind it`<br>`frontend/src/pages/lesson/CreateLesson.book.test.tsx` :: `runs the full book path with a title and saves successfully (regression)` |
| TC-0399 | A text is loaded from an EPUB, Word, text or Markdown file, and a broken or too large one is named (#1927) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0399, TC-0401: the chapters of a file become one lesson each, in the order of the file, without the preface`<br>`frontend/src/lib/content/book-upload/parse-book-file.test.ts` :: `routes .txt files to the text parser (single section)`<br>`frontend/src/lib/content/book-upload/epub-parser.test.ts` :: `parses an EPUB3: spine order, nav-doc titles, block text`<br>`frontend/src/lib/content/book-upload/text-parser.test.ts` :: `returns one whole-text section when no ATX headings exist` |
| TC-0400 | A Word file is split at its headings, German ones included; without headings it is one section (#1927) | `frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `splits at styles.xml-declared outlineLvl-0 headings (English styleIds)`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `detects German localized styleIds (berschrift1) via the regex fallback`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `degrades an unstyled document to one whole-document section`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `rejects a non-zip payload as invalid_docx` |
| TC-0401 | Several chapters become one lesson each, in the order of the file; a failed one is named, and a preface starts unticked (#1949, #2173) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0399, TC-0401: the chapters of a file become one lesson each, in the order of the file, without the preface`<br>`frontend/src/components/create-lesson/book/BookFileUpload.test.tsx` :: `deselects heuristic front/back-matter but keeps it visible + checkable`<br>`e2e/dexie/lesson-creator.spec.ts` :: `book-text path: file upload -> section picker fills the text field (#1927/#1949)`<br>`frontend/src/components/create-lesson/book/BookTextStep.test.tsx` :: `does not batch-generate when no key is set (#1949)`<br>`frontend/src/lib/ai/generation/generate-book-lessons.test.ts` :: `reports progress per section (1-based, with the title)` |
| TC-0405 | An own lesson opens in the creator with its content; it is saved in place or as a copy without progress; a lesson from an analysis leads to its import (#1740, #2201) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0405, TC-0406: a corrected answer is saved into the same lesson and keeps its review card; a copy starts without progress`<br>`frontend/src/hooks/content/set-actions/useSetNavigation.test.ts` :: `editing %s opens the right page` |
| TC-0406 | A corrected answer keeps its review card, in the browser and on the server (#2519) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0405, TC-0406: a corrected answer is saved into the same lesson and keeps its review card; a copy starts without progress`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key` |
| TC-0407 | A generated lesson of core types can be opened again, passes the check of its structure and is saved, also as server mode returns it (#1919) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0407: a generated lesson of core types can be opened again and saved`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `re-building a reopened core lesson validates (no ext_payload error)` |
| TC-0408 | A lesson without cards opens its exercises directly and keeps its text when saved (#1967) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0408, TC-0409: a lesson without cards opens its exercises directly and can be saved with only two`<br>`frontend/src/lib/content/lesson/edit/kept-lesson-parts.test.ts` :: `saves an unchanged lesson with the same steps in the same order`<br>`frontend/src/lib/content/lesson/edit/kept-lesson-parts.test.ts` :: `keep the fields the creator does not show` |
| TC-0409 | A lesson with fewer than five exercises can be edited and saved; opening it changes nothing (#1970) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0408, TC-0409: a lesson without cards opens its exercises directly and can be saved with only two` |
| TC-0410 | The lessons of a set are chosen and saved one at a time; the others and the title of the set stay (#1971) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0410, TC-0411: the lessons of a set are edited one at a time, on the same step, and the others stay`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `a single-lesson set shows no picker`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `saving lesson B preserves the set title and both lessons` |
| TC-0411 | Choosing another lesson keeps the step, also for a lesson without exercises (#2061) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0410, TC-0411: the lessons of a set are edited one at a time, on the same step, and the others stay`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `keeps the review step (step 3) when switching lesson (#2061)`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `switching to a lesson with no exercises stays on the step (#2061)` |
| TC-0412 | A lesson keeps its book when it is edited or copied, and one without a book gets none (#1989) | `frontend/src/pages/lesson/CreateLesson.book-block-preserve.test.tsx` :: `preserves the set-level book block when re-saving an edited book lesson`<br>`frontend/src/pages/lesson/CreateLesson.book-block-preserve.test.tsx` :: `does not fabricate a book block for a lesson that never had one`<br>`frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `preserves the source entry's book block onto the copy (#1989)`<br>`frontend/src/components/lesson/steps/LessonResources.test.tsx` :: `auto-inserts the set book as the first media item (#769)` |
| TC-0413 | Old English instructions are translated when a lesson is edited, and stored only on save (#1860) | `e2e/dexie/prompt-migration.spec.ts` :: `migrates on edit-load, persists only on save`<br>`frontend/src/lib/content/lesson/exercise/legacy-prompt-migration.test.ts` :: `leaves a user-set divergent prompt untouched (even if English)` |
| TC-0414 | Own lessons are combined into a new or an existing set; the originals stay, and mixed languages only warn (#1741) | `e2e/dexie/combine-lessons.spec.ts` :: `select two own lessons -> combine into a new set, originals kept`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `appends to an EXISTING set, keeping its metadata + own lessons`<br>`frontend/src/components/content/lessons/CombineLessonsDialog.test.tsx` :: `blocks confirm until a new-set title is entered`<br>`frontend/src/components/content/lessons/CombineLessonsDialog.test.tsx` :: `shows a non-blocking hint when the selection is mixed` |
| TC-0415 | Same source and target language shows only a hint and does not block saving (#1721, #1730) | `frontend/src/pages/lesson/CreateLesson.test.tsx` :: `shows a non-blocking same-language hint (not an error) when they match`<br>`frontend/src/pages/lesson/CreateLesson.test.tsx` :: `runs a full same-language wizard end to end and saves` |
| TC-0416 | A subject that is no language has one content language and needs no level; the lesson stores it and opens with it again (#1716) | `frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `language domain shows the source/target pair, not a content language`<br>`frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `knowledge domain collapses to a single content language + level`<br>`frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `knowledge domain shows the domain hint, not the same-language hint`<br>`frontend/src/lib/content/lesson/lesson-draft.test.ts` :: `editing the content language mirrors it across the pair (knowledge)`<br>`frontend/src/lib/content/lesson/lesson-draft.test.ts` :: `switching back to language restores a CEFR default when level was cleared`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `leaves no domain field for the default language domain`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `round-trips a stamped domain back into the wizard draft on edit` |
| TC-0417 | The checklist before saving has four rows, and a pair of the same language twice counts as valid (#1929, #3389) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `renders four local checklist rows (the language-pair row restored)`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows the row as passing for a valid pair`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `lists the engine's quality minimums apart from the local rows`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `checkDraft keeps a same-language pair a VALID pair (#1929)` |
| TC-0418 | When the lesson structure check fails, the concrete reason is shown (#1724) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows the concrete reason for a genuine validation failure` |
| TC-0419 | An internal error in the structure check is explained as a problem of the app and can be reported (#2384) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `explains an internal error as an app bug, not bad user content`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `offers a report link carrying the technical detail` |
| TC-0420 | The template cards show readable titles even offline, and the chosen card is marked as selected (#1674, #1756) | `frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `renders readable template titles, not the bare template id`<br>`frontend/src/pages/lesson/CreateLesson.test.tsx` :: `marks the clicked template card as selected (#1756)` |
| TC-0421 | The extension types are written in their own path, saved only when complete, and can be played (#1852, #1887, #2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson`<br>`e2e/dexie/extension-wizard.spec.ts` :: `authors categorization + error-correction and plays them`<br>`frontend/src/components/create-lesson/ExtensionSteps.test.tsx` :: `offers every wizard extension type in the picker (incl. dictation)`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when a category name is blank`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when no accepted correction exists`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when points are not positive` |
| TC-0422 | Dictation is a type of its own in the exercise picker and makes a playable lesson (#1895) | `e2e/dexie/lesson-creator.spec.ts` :: `dictation via the core type picker -> saves + plays (#1895)`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `offers Diktat as a 7th type in the picker`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `a freshly added dictation exercise cannot be saved empty`<br>`e2e/dexie/exercise-manual-mc.spec.ts` :: `manual add opens the editor; incomplete blocks step 4` |
| TC-0423 | The picker offers the extension types as a group of their own, each type once; a chosen one is saved and plays after a reload (#2508, #2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0423: the picker offers the extension types as a group of their own, and one chosen there is kept` |
| TC-0424 | A dictation takes an uploaded clip or a path; a wrong format and a too large file are refused, the clip can be removed and plays from inside the lesson (#1911) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson` |
| TC-0426 | Speak and record needs a sentence but no sound, and the lesson reads it or plays the own clip (#2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `saves with no audio at all — this extension is ungraded, audio is optional`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `shows no conversion control for a non-convertible extension type`<br>`frontend/src/components/exercises/renderers/speak-and-record/SpeakAndRecordExercise.test.tsx` :: `plays the authored reference clip via ListenFirstAudio when present`<br>`e2e/dexie/speak-and-record.spec.ts` :: `TC-0341: a sentence is recorded, played back and recorded again` |
| TC-0428 | The tab bars stay on one line on a phone, upright and turned, every tab is at least 44 px tall, larger from 640 px on, and works by keyboard (#3012) | `e2e/dexie/tab-bars-single-line.spec.ts` :: `TC-0428: tabs are big enough to tap, larger from 640 px on, and work by keyboard` |
| TC-0429 | With an own lesson My Lessons offers a new one, also while combining; on a phone both buttons are at least 44 px tall and leave the heading free (#3007) | `e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0429, TC-0430: My Lessons offers a new lesson, and editing opens as a page of its own` |
| TC-0430 | Create is a tab of the content area; the old address and the dashboard lead there, its place can be changed, and editing stays a page of its own (#3006) | `e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0430: the creator is a tab of its own, every way leads there, and its place can be changed`<br>`e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0430: a custom order from before the tab existed gets it at the end`<br>`e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0429, TC-0430: My Lessons offers a new lesson, and editing opens as a page of its own` |
| TC-0432 | A multiple-choice exercise is switched between one and several right answers, above its options (#1888) | `e2e/dexie/mc-single-multi-toggle.spec.ts` :: `default single = radios; multiple = checkboxes; switch-back collapses`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `shows the mode control BEFORE the first option row (#1888 discoverability)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `opens an existing multi-answer exercise with 'multiple' selected, unchanged` |
| TC-0433 | An explanation is written in the exercise editor, shown after the answer and removed again (#2992) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0433: an explanation is written in the editor and shown after the answer; cleared, it leaves the lesson`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `disables Save with the explanation error on an over-long value`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `round-trips the explanation through Save alongside the payload` |
| TC-0434 | A multiple-choice or word-tile exercise becomes a free-text one and keeps its answer; cancelling undoes it (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `converts word_tiles to free_text, carrying the sentence into accept`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `offers no type control for a non-convertible source` |
| TC-0435 | A dictation or image-description exercise can be converted to free text, and Cancel restores it (#2511) | `frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `swaps the ext editor for the core free_text editor with the answer carried`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `commits the converted free_text exercise on Save`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `Cancel after converting restores the original dictation exercise`<br>`frontend/src/components/create-lesson/ExtensionSteps.test.tsx` :: `does NOT offer the -> free_text conversion in the ext-only flow (EXP-050 #2511)`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `lifts the accepted answers from ext_payload and drops the image` |
| TC-0436 | An error correction or a cloze becomes a free-text exercise; only several blanks ask first (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.convert-announce.test.tsx` :: `converts a single-blank cloze silently (key preserved, no confirm)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `offers no switch for a select-all-that-apply cloze` |
| TC-0437 | A free-text exercise becomes multiple choice or a cloze; what is missing blocks saving until it is filled in (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `seeds wrong options from the free_text distractors`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `is a valid starter cloze and preserves the element key` |
| TC-0438 | A graded quiz becomes a reading comprehension and back (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `reading-comprehension -> graded-quiz: drops passage, weights each question (valid)`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `MOVES the key when an MC question has several correct options` |
| TC-0439 | After a conversion the AI fills only the empty field and only with usable text; without a key the button explains itself and asks nobody (#2511) | `e2e/dexie/exercise-suggestions.spec.ts` :: `TC-0439: the AI fills only what is missing, and only what is usable`<br>`e2e/dexie/exercise-suggestions.spec.ts` :: `TC-0439: without a key the button explains itself and asks nobody at ${width} px` |
| TC-0440 | A word of a card gets a grammatical role, exactly as written, once, from seven roles (#3072, #3087) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0440: a word of a card gets its role, exactly as written and only once` |
| TC-0441 | "Suggest roles" finds articles and prepositions, says so when nothing is found and asks for a check (#3072) | `frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `fills the list with the closed-class matches of the front`<br>`frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `says so instead of writing when nothing is recognised`<br>`frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `warns that suggestions are guesses once rows exist` |
| TC-0926 | The exercise editor lets through exactly what the lesson accepts (#3387) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0926: the editor lets through exactly what the lesson accepts`<br>`frontend/src/lib/content/lesson/edit/exercise-draft-check.test.ts` :: `accepts a from_cards matching without pairs whose cards exist` |
| TC-0928 | One exercise is enough to save a lesson; sharing names what it still needs and opens the share dialog (#3389, #3660) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0928: one exercise is enough to save; sharing names what it still needs`<br>`e2e/dexie/create-lesson-types.spec.ts` :: `TC-0928: with enough exercises and answers the lesson can be shared at once`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows no share rows in edit mode` |
| TC-1017 | A new lesson whose title is taken gets a set of its own, the other set stays as it was (#4023) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-1017: a lesson with a title that is taken gets its own set and leaves the other alone` |

### Card Image Upload (#1763 / #1764) [E2E: `card-image-upload.spec.ts`] (TS-0055)

| TC | What is checked | Test |
|----|----|----|
| TC-0442 | A card takes a picture, shows a small preview and lets go of it again (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `upload -> 64x64 preview -> Remove restores the upload button` |
| TC-0443 | Another file type is refused with a message beside the field (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `unsupported file type shows an inline role=alert error, no crash` |
| TC-0444 | A large picture is scaled down to 512 pixels and 150 KiB; a broken one is refused (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `TC-0444: a large picture is scaled down, and a broken one is refused` |
| TC-0445 | Under "Advanced" the image path of a card can still be typed by hand (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `Advanced asset-path toggle reveals the manual path field`<br>`frontend/src/components/create-lesson/fields/CardImageField.test.tsx` :: `exposes an advanced manual-path fallback that emits the typed path` |
| TC-0446 | An uploaded card picture survives export and import (#1764) | `e2e/dexie/card-image-upload.spec.ts` :: `TC-0446: an uploaded picture survives export and import` |

### Lesson Player UX (v2.3.0) (TS-0056)

| TC | What is checked | Test |
|----|----|----|
| TC-0448 | The pause button sits in the sticky footer and pauses the lesson (#1644, #1642) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, pause glyph: it pauses instead of leaving silently`<br>`frontend/src/components/lesson/chrome/LessonFooterNav.test.tsx` :: `orders the footer Previous -> Pause -> action for a sensible focus flow`<br>`frontend/src/components/lesson/chrome/LessonFooterNav.test.tsx` :: `practice footer stays sticky-bottom and pads with the safe-area utility` |
| TC-0449 | A lesson reloaded after two theory steps opens on the same step (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, reload: the position survives` |
| TC-0450 | The pause button asks even before the first exercise, and the paused lesson is listed on the dashboard (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, pause glyph: it pauses instead of leaving silently`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `Start over in the resume dialog asks before it resets (#3361)`<br>`frontend/src/components/lesson/dialogs/LessonExitDialog.test.tsx` :: `renders three actions when open` |
| TC-0451 | Leaving a lesson through the menu, the logo or the back button lets you go on at the same step later (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `in-app navigation pauses at the last step and the dashboard resumes there`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `a menu entry pauses at the current step (wide layout)`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `the browser back button pauses at the current step`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `a menu entry pauses at the current step (narrow layout)` |
| TC-0452 | With automatic advance a right answer moves on, and going back stays on the step (#1921) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0452: with automatic advance a right answer moves on, and going back stays` |
| TC-0453 | The lesson shows no description above its steps (#1635) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0919, TC-0453: a learner without a profile is offered one, and a lesson does not show its description` |
| TC-0454 | The lesson summary shows exactly one favorite button (#1649) | `e2e/dexie/lesson-summary-favorite.spec.ts` :: `summary renders exactly one favorite button` |
| TC-0455 | The "Skip to content" link becomes visible and readable on the first Tab (#1727) | `e2e/dexie/skip-link-visible.spec.ts` :: `focused link is on-screen, compact, and its label color differs from the background` |
| TC-0917 | Switching to another app and back does not pause the lesson (#3361) | `e2e/dexie/lesson-pause-position.spec.ts` :: `an app switch mid-lesson flushes but does not pause: no resume dialog (#3361)` |
| TC-0918 | "Start over" asks before it resets and only then begins at step 1 again (#3361) | `e2e/dexie/lesson-pause-position.spec.ts` :: `Start over in the resume dialog asks before it resets (#3361)` |
| TC-0919 | A learner without a profile is offered one in the lesson; with a profile the notice is gone (#3364) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0919, TC-0453: a learner without a profile is offered one, and a lesson does not show its description` |
| TC-0930 | A lesson left on an earlier step opens on that step again (#3365) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0930: a lesson left on an earlier step opens on that step again` |

### Invalid lesson: friendly error message (#1808 / #1824) (TS-0057)

| TC | What is checked | Test |
|----|----|----|
| TC-0457 | A lesson whose card ids carry German umlauts loads, in the browser and on the server (#1808) | `frontend/src/lib/content/validation/lesson-schema-validator.test.ts` :: `accepts unicode-lowercase card ids and tags (#1808)`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_unicode_slugs.py` :: `test_lesson_with_umlaut_cards_validates` |
| TC-0458 | A broken lesson shows a friendly message instead of the raw error outside Developer Mode (#1824) | `frontend/src/components/lesson/steps/LessonStatusView.test.tsx` :: `hides the raw error and shows a friendly message outside Dev Mode` |
| TC-0459 | With Developer Mode on, a broken lesson also shows the technical error text (#1824) | `frontend/src/components/lesson/steps/LessonStatusView.test.tsx` :: `appends the raw error in Dev Mode` |

### Diagnosis Probe: Settings Switch + Protocol (#2782) (TS-0058)

| TC | What is checked | Test |
|----|----|----|
| TC-0460 | The tap probe switches on and off at once, without a reload | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0461 | The copied log holds the taps, and the number of events rises | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0462 | The log survives a reload and can be cleared | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0463 | "?vvdiag=1" in the address switches the same probe on | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0464 | With the bar hidden the probe keeps recording | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |

### AI Check: Adopt Suggestions (AIV-07, #3060) (TS-0059)

| TC | What is checked | Test |
|----|----|----|
| TC-0465 | The report of the AI check offers to take over its suggestions for an own set | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0466 | The suggestions stand in a table, all ticked, with the findings that stay manual counted below | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0467 | Only ticked fields change; the set details and the progress stay | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0468 | Undo brings the old values back | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0469 | After taking over, the old report is gone and a new check shows its cost first | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0470 | On a set that is not your own, "Apply suggestions" is disabled and the tooltip names the reason (#3060) | `frontend/src/components/content/quality/AiValidationDialog.test.tsx` :: `keeps the button disabled with the own-set reason on a foreign set` |

### Settings > Plugins: Installed Plugins (#3055) (TS-0060)

| TC | What is checked | Test |
|----|----|----|
| TC-0474 | In browser mode the plugin card shows the desktop notice and requests nothing (#3055) | `frontend/src/components/settings/integrations/PluginLifecycleSection.test.tsx` :: `Dexie mode: keeps the card visible with the desktop-only notice and makes no request` |

### Diagnosis Probe: Mis-tap Marking + Actions (#3043) (TS-0061)

| TC | What is checked | Test |
|----|----|----|
| TC-0475 | The bar has a button to mark a missed tap | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |
| TC-0476 | "Daneben!" marks the last tap in the report without counting as a tap itself (#3043) | `frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `the mis-tap button marks the last tap without counting as a tap (#3043)`<br>`frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `logs the click target and flags a mismatch against the pointerdown target (#3043)`<br>`frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `a tap on the panel itself is not recorded (never pollutes the measurement)` |
| TC-0477 | A tap on an answer and a tap into a field are logged with their target | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |
| TC-0478 | A logged tap names what was under the finger and where header and footer stood | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |

### Sticky Button for Measurement Bar (#2799) (TS-0062)

| TC | What is checked | Test |
|----|----|----|
| TC-0479 | The floating button appears at once at the bottom left | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0480 | The floating button and the switch in the settings show and hide the same bar | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0481 | The floating button moves to the chosen corner at once | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0482 | Taps on the floating button are not recorded | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0483 | The floating button stands above the bottom tab bar | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0484 | When the tap probe is off, the button that toggles the measurement bar is gone too (#2799) | `frontend/src/components/dev/VvPanelToggleFab.test.tsx` :: `renders nothing while the probe is off, even with the fab pref on`<br>`frontend/src/hooks/settings/useViewportDiagnostic.test.ts` :: `setter flips subscribed consumers immediately (no reload)` |

### Menu Position Mobile: Bottom Tab Bar as Option (#2786) (TS-0063)

| TC | What is checked | Test |
|----|----|----|
| TC-0485 | By default there is no bar at the bottom | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0486 | The bottom tab bar appears at once and covers no content | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0487 | The menu at the top keeps working beside the bottom tab bar | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0488 | The bottom bar is hidden in lessons and on landing, onboarding and assessment (#2786) | `frontend/src/components/nav/BottomTabBar.test.tsx` :: `is hidden during an active lesson`<br>`frontend/src/components/nav/BottomTabBar.test.tsx` :: `is hidden on the pre-onboarding funnel` |
| TC-0489 | Back to the top, the bar is gone, also after a reload | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |

## Content and dashboard

### Header on Phone: Menu Button and Logo Stay with Many Badges (#3123) (TS-0064)

| TC | What is checked | Test |
|----|----|----|
| TC-0490 | Menu button and logo keep their width beside all badges on a phone | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width`<br>`e2e/dexie/nav-header-fit.spec.ts` :: `menu button and logo keep their size beside the badges` |
| TC-0491 | On a phone the badges show only the number and still name their meaning | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width`<br>`e2e/dexie/nav-header-fit.spec.ts` :: `badges show only the count on the phone, the full label stays accessible` |
| TC-0492 | No badge is cut off and the page does not scroll sideways | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |
| TC-0493 | From 1280 px the header is one line; the badges show their word from 1536 px | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |
| TC-0924 | Between 769 and 1279 px the menu button replaces the links | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |

### Step Switch on Phone: Anchor Top, Footer Bottom (#3126) (TS-0065)

| TC | What is checked | Test |
|----|----|----|
| TC-0496 | A long step after a short one starts at the top, and its text scrolls to the end | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0496: a long step after a short one starts at the top and scrolls` |
| TC-0497 | With “reduce motion” a step starts at the top at once, without a moving scroll | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0497: with reduced motion each step starts at the top at once` |

### Settings > Data: Cleanup Cards (#2955) (TS-0066)

| TC | What is checked | Test |
|----|----|----|
| TC-0499 | The card for the lesson size stands below the offline cache, the one for paused lessons above the unconnected contents or the danger zone (#2955) | `frontend/src/pages/system/Settings.test.tsx` :: `hosts max lesson size after the cache and paused retention before orphaned data (#2955)` |
| TC-0500 | The Learning tab ends with gamification and no longer holds the two cards (#2955) | `frontend/src/pages/system/Settings.test.tsx` :: `hosts max lesson size after the cache and paused retention before orphaned data (#2955)`<br>`frontend/src/pages/system/Settings.test.tsx` :: `orders the Learning-tab sections causally (profile first, gamification last) (#1459)` |
| TC-0501 | Steps per part and the time for paused lessons keep their value after a reload | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0501, TC-0502: the lesson size and the time for paused lessons keep their value` |
| TC-0502 | The same in browser mode | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0501, TC-0502: the lesson size and the time for paused lessons keep their value` |
| TC-0916 | After the chosen time a paused lesson leaves the dashboard card, but resumes at its step with its answers (#3360) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0916: an old paused lesson leaves the dashboard card but resumes with its answers` |

### Position + Navigation in Set (#2793) (TS-0067)

| TC | What is checked | Test |
|----|----|----|
| TC-0503 | A lesson of a set shows its number and the number of lessons (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |
| TC-0504 | The left arrow opens the previous lesson of the set, the right arrow the next (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |
| TC-0505 | The first lesson has no back arrow, the last one no forward arrow, and the position readout stays (#2793) | `frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `omits the backward link on the first lesson, keeps the readout`<br>`frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `omits the forward link on the last lesson`<br>`frontend/src/lib/lesson/set-position.test.ts` :: `reports index, total and both neighbours on the %s lesson` |
| TC-0506 | After a step to a neighbour the position shows the new number (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |

### Evaluation at Set End (#2792) (TS-0069)

| TC | What is checked | Test |
|----|----|----|
| TC-0511 | The card after the last lesson offers “View review” first and “View set” beside it (section “next steps” switched on) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0512 | The review shows the four figures, the mistakes per lesson and per type, and each weak spot with the wrong answer | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0513 | The set review counts only elements with an uncleared mistake as open (#3166) | `frontend/src/lib/statistics/set-review.test.ts` :: `counts an element as open only while it has an error and is not mastered`<br>`frontend/src/lib/statistics/set-review.test.ts` :: `closes an open element once the SRS marks it mastered`<br>`frontend/src/components/progress/ReviewReport.test.tsx` :: `renders Still open from the aggregate's elementsOpen instead of re-deriving it (#3166)` |
| TC-0514 | “Practise mistakes” leads to the reviews of the set, “Back to the set” to its page | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0516 | The figures of the review in browser mode come from the local database | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |

### Learning Path Set: "Repeat All" Resets Results (#3170) (TS-0070)

| TC | What is checked | Test |
|----|----|----|
| TC-0517 | “Repeat all” appears for a set with results and not for an untouched one (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0518 | The question names the set, the number of lessons, what is reset, what stays and the average so far (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0519 | Cancel or Escape when resetting a set leaves its stars and progress unchanged (#3171) | `frontend/src/components/learning-path/SetDetail.reset.test.tsx` :: `opens the confirmation with the set's current average and does nothing on cancel`<br>`frontend/src/shared/feedback/ConfirmDialog.test.tsx` :: `cancels on Escape and on backdrop click` |
| TC-0520 | Resetting reports success, opens lesson 1 and leaves the set without progress and open mistakes (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0521 | A set marked as completed or deferred is active again after the reset, and “Continue learning” lists it as started once a step is answered (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes`<br>`frontend/src/lib/learning-path/reset-set-results.test.ts` :: `reactivates a set stored as %s, like the restart-set flow` |
| TC-0522 | XP and badges are unchanged after the reset (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0523 | The reset writes to both storages: the browser database and the server interface (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes`<br>`frontend/src/lib/learning-path/reset-set-results.test.ts` :: `deletes exactly the set's rows via learning-data/delete and starts a run via set-runs, nothing else` |

### Set Page: Lesson List + Progress (#2793 Stages 2-3) (TS-0071)

| TC | What is checked | Test |
|----|----|----|
| TC-0524 | The set page lists every lesson with its number (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0525 | The list names how many lessons are completed (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0526 | Completed lessons carry a check mark and their score, the first unfinished one "Continue here" (#2935) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on`<br>`frontend/src/pages/content/SetDeepLink.test.tsx` :: `marks a completed lesson row with a done indicator` |
| TC-0527 | A click on any row opens exactly that lesson, a finished one too (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0528 | The set name in the header of a running lesson leads to the list (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list`<br>`frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `links the set title to the set's lesson list when a route is given (#2793)` |
| TC-0529 | Without any progress the list appears without marks of finished lessons (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0530 | Start learning opens the first unfinished lesson (#2935) | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `resumes at the first unfinished lesson instead of restarting at lesson 1` |
| TC-0531 | When every lesson is completed, Start learning opens lesson 1 again | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `falls back to lesson 1 on Start once every lesson is completed` |

### Summary: All Answers with Question (#2807) (TS-0072)

| TC | What is checked | Test |
|----|----|----|
| TC-0532 | In "View all answers" every row with something to show can be folded, title and score stay visible (#2807) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0533 | The question stands above the answers, also on a partly correct row (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a partially correct row without a text answer still reveals question + solution (#2807)`<br>`e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0534 | A choice exercise shows its question and the correct answer (#2807) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a partially correct row without a text answer still reveals question + solution (#2807)` |
| TC-0535 | For wrong text answers the overview shows the coloured word comparison and your own answer in plain text (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `shows a token diff for a wrong text answer`<br>`frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a row is expandable and reveals the question plus both answers (#2807)`<br>`frontend/src/components/exercises/feedback/DiffHighlight.test.tsx` :: `renders a replace token with user-strike, arrow, and expected` |
| TC-0536 | A fully correct row shows its question but no mistake comparison (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a fully correct row still shows its question - the section promises ALL answers (#2807)` |

### Summary: Detailed Evaluation on Button Press (#3031) (TS-0073)

| TC | What is checked | Test |
|----|----|----|
| TC-0537 | The summary offers the button "Detailed evaluation" (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0538 | A section switched off in Settings is missing from the summary and appears in the detailed evaluation (#3031) | `frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `unchecking a section persists it without changing the order`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows a section the learner switched off in Settings` |
| TC-0539 | In the detailed evaluation "View all answers" is already expanded (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `opens the collapsed answers overview` |
| TC-0540 | The detailed evaluation shows all mistake explanations, even with their toggle off and with more than five mistakes (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows the mistake explanations even with their own toggle off`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `lifts the 5-entry cap on the mistake explanations` |
| TC-0541 | A second click restores the compact evaluation and the switched-off section is gone again (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `returns to the compact view on a second click` |
| TC-0542 | The detailed evaluation does not change the stored sections in Settings (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `leaves the stored section preference untouched`<br>`frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `reflects a stored reordered + disabled config on mount` |
| TC-0543 | The correction round stays collapsed in the detailed evaluation (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `keeps the correction round collapsed - it is a drill, not a report` |
| TC-0544 | The button stays in its place when the view changes (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |

### Summary: Detailed Evaluation Like at Set End (#3124) (TS-0074)

| TC | What is checked | Test |
|----|----|----|
| TC-0545 | The detailed evaluation starts right below the button with "Review" and the lesson title (#3124) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `opens the set-style review of this lesson first in the detailed view` |
| TC-0546 | The review of the lesson shows four figures, the mistakes by type and the weak spots, but no split by lesson (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0547 | After a first run with 3 mistakes in 12 elements the lesson shows 75% mastered and 3 still open (#3166) | `frontend/src/lib/statistics/lesson-review.test.ts` :: `derives open and mastered from this lesson's errors, not the SRS flag alone (#3166)`<br>`frontend/src/lib/statistics/set-review.test.ts` :: `closes an open element once the SRS marks it mastered`<br>`frontend/src/components/progress/ReviewReport.test.tsx` :: `renders the four key figures, the type breakdown and the weak spots under the prefix` |
| TC-0548 | The figures of the lesson match those of the set review (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0549 | "Practise mistakes" in the evaluation leads to the review session of the set (#3124, #3499) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `links into the set's practice session for a learner with a profile` |
| TC-0550 | After a lesson without a mistake "Practise mistakes" is greyed out with its reason; with an open mistake it works (#4332) | `e2e/dexie/practice-action.spec.ts` :: `#4332 - nothing to practise after a run without a mistake at ${width} px`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `keeps the practice link for a mistake still open from an earlier run` |
| TC-0551 | "Compact evaluation" hides the review of the lesson again (#3124, #3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `disappears again with the compact view`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `returns to the compact view on a second click`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `lifts the 5-entry cap on the mistake explanations` |
| TC-0552 | The tooltip of the button names figures, exercise types and weak spots (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |

### Summary: Compact Default, One Screen (#3124) (TS-0075)

| TC | What is checked | Test |
|----|----|----|
| TC-0553 | A fresh install shows result, XP and the ways on, and nothing else (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonSummary.sections.test.tsx` :: `compact default (#3124) — renders result + XP and nothing else configurable` |
| TC-0555 | The detailed evaluation shows every switched-off section, the compact one takes them away again (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0556 | Settings list nine sections with only result and XP ticked; a ticked section stays in the compact view (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0556, TC-0558: a section switched on in Settings stays in the compact view` |
| TC-0557 | A selection of sections saved earlier stays, the mistake review is added above the correction round | `frontend/src/lib/learning/summarySectionsPref.test.ts` :: `sanitize: a pre-#3124 full config gains the mistake review directly above the correction round, ON`<br>`frontend/src/components/lesson/summary/LessonSummary.explanations-position.test.tsx` :: `a pre-#3124 stored config keeps the review directly above the reordered correction round` |
| TC-0558 | With the explanations switched off for the review, "Why you missed these" appears only in the detailed evaluation (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0556, TC-0558: a section switched on in Settings stays in the compact view` |
| TC-0931 | "Fix mistakes" opens the round at its first exercise, counts what is left and disappears when all is corrected (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0931: the button corrects the mistakes from the compact view and counts what is left`<br>`frontend/src/components/lesson/summary/LessonSummary.fix-mistakes.test.tsx` :: `shows neither when the run had no mistakes` |
| TC-0932 | After the round and after "Redo all exercises" a record names corrected and open mistakes; a flash round shows only the score (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0932, TC-0933: the record after the round and the marks in the detailed evaluation tell corrected from open`<br>`frontend/src/pages/lesson/ErrorReplayLesson.correction-summary.test.tsx` :: `keeps the score-only recap without a first pass (a flash round)`<br>`backend/tests/test_element_errors_service.py` :: `test_wrong_then_correct_starts_streak_at_1` |
| TC-0933 | The detailed evaluation marks each mistake as corrected or still open, the compact view marks nothing (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0932, TC-0933: the record after the round and the marks in the detailed evaluation tell corrected from open`<br>`frontend/src/components/lesson/summary/LessonSummary.correction-summary.test.tsx` :: `marks nothing in the compact view`<br>`backend/tests/test_element_errors_service.py` :: `test_wrong_then_correct_starts_streak_at_1` |

### Error Report: Environment and Action Log Only on Demand (#3804) (TS-0136)

| TC | What is checked | Test |
|----|----|----|
| TC-0979 | The error report starts with the error message fixed and surroundings and action history unticked (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked`<br>`frontend/src/utils/notify.integration.test.tsx` :: `calling notify.error invokes toast.error with an element whose button dispatches the custom event` |
| TC-0980 | Without a tick neither the preview nor the GitHub form holds surroundings or actions (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked` |
| TC-0981 | Viewing the action history does not include it in the error report (#3804) | `frontend/src/components/error/ErrorReportDialog.test.tsx` :: `viewing the recorded history does not include it in the report` |
| TC-0982 | Ticked surroundings and actions are in the preview and in the GitHub form (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked` |
| TC-0983 | The JSON file of the error report holds events only when the action history is ticked (#3804) | `frontend/src/components/error/ErrorReportDialog.test.tsx` :: `the JSON download carries the action history only once it is ticked` |

### Share Result as Image (#2813) (TS-0077)

| TC | What is checked | Test |
|----|----|----|
| TC-0562 | “Share image only” hands the share sheet the picture, no text and no link (#2813) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0562: the share sheet gets the picture, no text and no link` |
| TC-0565 | Without a share sheet the picture is saved, and the app says “Image saved” (#2813) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0565: without a share sheet the picture is saved and the app says so` |

### New Tab "Diagnosis & Support" Unites Error Report + Probe (#2789) (TS-0078)

| TC | What is checked | Test |
|----|----|----|
| TC-0567 | “Diagnostics & Support” stands between “Help” and “About” (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0568 | The tab starts with the error report; Developer Mode and the tap probe follow (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0569 | “About” shows version, strand and links, without the error report (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0570 | “General” shows the menu position, without Developer Mode and diagnostics (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0571 | The link with `?tab=diagnostics` opens the tab at once (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |

### Discover + Registry (since v2.2.0) (TS-0079)

| TC | What is checked | Test |
|----|----|----|
| TC-0572 | The source language is a visible choice in Discover, and "All languages" stays after a reload (#1699, #1701) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0572: the source language is a visible choice, and the choice of all languages stays after a reload` |
| TC-0573 | Test sets marked as hidden appear in Discover and My Content only in Developer Mode, with a "Test" badge (#1702, #1706, #4419) | `e2e/dexie/hidden-test-sets.spec.ts` :: `a hidden set is listed with a badge only in Developer Mode`<br>`frontend/src/pages/content/Discover.test.tsx` :: `lists a hidden set with the test badge only in Developer Mode, %s view (#4419)`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `filters a set the manifest marks visibility: hidden out of My Content (#1707)`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `lists a hidden set while Developer Mode is on, without a reload (#4419)` |
| TC-0574 | The link for sharing a set opens its page directly (#1572) | `frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the short link for a set the registry lists (#3819)`<br>`frontend/src/lib/content/placement/share-link.test.ts` :: `appends an optional set slug (#1572)`<br>`frontend/src/pages/content/AddRepo.test.tsx` :: `repo already connected + set → navigates straight to the set, no dialog`<br>`e2e/dexie/set-short-link.spec.ts` :: `shows the set, adds its repo and opens the first lesson` |
| TC-0575 | A recommended content repository can be added with one click (#1511) | `e2e/dexie/recommended-repos.spec.ts` :: `discover, one-click add, rate, browse badge` |
| TC-0576 | The sets of an own repository without a search index are in Discover, with a filter by source (#2562) | `e2e/dexie/own-source-discover.spec.ts` :: `TC-0576: the sets of an own repository without search-index.json are in Discover, with a filter by source` |
| TC-0577 | Sharing as a repository stops at findings on the first click and exports on the second (#2376) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0577, TC-0914: findings stop the first export and carry rule, place and reason; hints stand beside them` |
| TC-0578 | Sharing as a repository numbers the lesson files so they stay in source order, and the success screen says so (#2376) | `frontend/src/components/content/share/ShareAsRepoButton.test.tsx` :: `pushes a clean set with ordering prefixes and says so` |
| TC-0914 | A finding of the engine names rule, place and reason; a hint appears beside it in yellow and never stops the export (#3222) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0577, TC-0914: findings stop the first export and carry rule, place and reason; hints stand beside them`<br>`frontend/src/components/content/share/ShareAsRepoButton.test.tsx` :: `exports a set that only has hints at once and names them (#3222)` |
| TC-1005 | The short link of a set from a repository not added yet shows the set, adds the repository and opens the first lesson (#3819) | `e2e/dexie/set-short-link.spec.ts` :: `TC-1005: shows the set, adds its repo and opens the first lesson` |
| TC-1006 | A set link that cannot be resolved says "Set not found" and mentions the missing connection only when offline (#3819) | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `shows not-found for a registry miss (%s), with the offline hint only offline`<br>`frontend/src/lib/content/repos/shared-link/registry-set-lookup.test.ts` :: `reports unreachable when the repo list itself cannot be read offline`<br>`e2e/dexie/set-short-link.spec.ts` :: `an id no repo carries ends in the not-found state` |
| TC-1007 | Sharing gives the short link when the recipient can open it, otherwise the link to the repository (#3819) | `frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the short link for a set the registry lists (#3819)`<br>`frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the add-repo link for a set outside the registry`<br>`frontend/src/lib/content/placement/resolve-set-share-link.test.ts` :: `falls back to the add-repo link when %s` |
| TC-1008 | A link shared earlier still opens the dialog with the right repository (#3819) | `frontend/src/pages/content/AddRepo.test.tsx` :: `reads %s` |

### Discover Stage 1: Facets, Brands, Empty State (EXP-048, #2320-#2324) (TS-0080)

| TC | What is checked | Test |
|----|----|----|
| TC-0579 | The target language filter shows only matching languages with counts and filters the list (#2322) | `frontend/src/pages/content/Discover.test.tsx` :: `filters by the always-visible target-language facet with counts`<br>`frontend/src/pages/content/Discover.test.tsx` :: `target options are scoped to the active source language and count-sorted` |
| TC-0580 | Machine-made sets carry a badge, hand-written ones do not (#2321) | `frontend/src/pages/content/Discover.test.tsx` :: `surfaces review_status at the END of the chain: badge on a generated card + the Durchsicht facet`<br>`frontend/src/pages/content/Discover.test.tsx` :: `hides the Durchsicht facet when every set is authored (no dead options)`<br>`frontend/src/shared/media/SetDiscoveryCard.test.tsx` :: `shows a neutral review badge for a generated set` |
| TC-0581 | There is no filter for “AI-checked”, the badge on the set stays (#2321) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0582 | Every filter shows as a mark above the list, and its X drops exactly this filter (#2323) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0583 | The subjects carry translated names (#2320) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0583: the subjects have names in the language of the app` |
| TC-0584 | With no results Discover offers computed ways out and a reset of all filters (#2324) | `frontend/src/pages/content/Discover.test.tsx` :: `offers a computed relaxation hint that clears just the blocking facet`<br>`frontend/src/pages/content/Discover.test.tsx` :: `resets every added filter from the empty state, keeping the source language` |
| TC-0585 | An empty library points to adding a source and creating a lesson (#2324) | `frontend/src/pages/content/Discover.test.tsx` :: `points to adding a source / creating a lesson when the library is empty` |
| TC-0586 | On a phone the marks stay in one line to swipe | `e2e/dexie/discover-filters.spec.ts` :: `TC-0586, TC-0615: on a phone the marks stay in one line to swipe, and the folded pairs cost one line` |

### Discover Stage 2: Entries, Source Facet, Language Name Search (EXP-048, #2329-#2331) (TS-0081)

| TC | What is checked | Test |
|----|----|----|
| TC-0588 | “I want to” is always visible and names the count of each of its three entries (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0589 | The first visit starts with “Learn a language”: target language and level, no subject (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0590 | “A subject” shows the subject filter only, and the choice is still there after a reload (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0591 | “Everything” shows both kinds, and another entry drops the filters it hides (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0591: another entry drops the filters it hides` |
| TC-0592 | With two sources there is a filter for the source with a count for each (#2330) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0593 | With an English app “Spanish” finds the sets with a German title (#2329) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0593: the search knows the languages by the names of the app's language` |

### Discover Stage 3: Progressive Rendering (EXP-048, #2333) (TS-0082)

| TC | What is checked | Test |
|----|----|----|
| TC-0596 | Discover loads 24 results at a time and always shows the full count (#2333) | `frontend/src/pages/content/Discover.test.tsx` :: `renders results in batches of 24, extended by Show more, count stays full` |
| TC-0597 | More sets come by the button only, and it is gone after the last batch (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |
| TC-0598 | Another filter, search or order starts at the first batch again (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |
| TC-0599 | The batches work in the cards and in the list (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |

### Discover Stage 3: Typo Tolerance + Search Ranking (EXP-048, #2336) (TS-0083)

| TC | What is checked | Test |
|----|----|----|
| TC-0601 | The search finds a set even with one typo in the search word | `frontend/src/lib/content/repos/discover-index.test.ts` :: `matches a query token with one typo via bounded edit distance`<br>`frontend/src/pages/content/Discover.test.tsx` :: `filters down to a single set on a matching query` |
| TC-0602 | Two typing mistakes in one word find nothing (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |
| TC-0603 | In a word of three letters a typing mistake finds nothing (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |
| TC-0604 | With several search words every word has to match the set | `frontend/src/lib/content/repos/discover-index.test.ts` :: `still requires EVERY query token to match (precision kept)` |
| TC-0605 | Exact hits come before hits with a typing mistake (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |

### Discover Stage 3: Language Pair Selection (collapsible alternative entry) (EXP-048, #2337, #2359) (TS-0084)

| TC | What is checked | Test |
|----|----|----|
| TC-0607 | One folded button offers the language pairs and names their number (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0608 | Unfolded, the pairs stand below their source language with counts, the largest first (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0609 | A pair sets both languages and the entry “Learn a language” (#2337) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0610 | The collapsed button names the chosen language pair, and the choice is marked in the list (#2359) | `frontend/src/components/content/DiscoverPairMatrix.test.tsx` :: `summarizes the active pair on the collapsed trigger when it is present`<br>`frontend/src/pages/content/Discover.storage-modes.test.tsx` :: `offers the language-pair matrix and presets both axes on selection, in this mode (EXP-048 #2337)` |
| TC-0611 | A pair from another source language works too, and that language can be changed afterwards (#2337) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0612 | The "subject area" entry shows no choice of language pairs (#2337) | `frontend/src/components/content/DiscoverPairMatrix.test.tsx` :: `renders nothing in the knowledge entry` |
| TC-0613 | Every language carries flag and name, in the pairs and in both menus (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0613, TC-0614: the languages carry flag and name, and the keys open the pairs and reach them` |
| TC-0614 | Tab, Enter and Space reach, open and close the pairs (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0613, TC-0614: the languages carry flag and name, and the keys open the pairs and reach them` |
| TC-0615 | On a phone the folded pairs cost one line, unfolded less than half of the screen (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0586, TC-0615: on a phone the marks stay in one line to swipe, and the folded pairs cost one line` |

### Set Status Remains (active/deferred/completed, both modes) (TS-0085)

| TC | What is checked | Test |
|----|----|----|
| TC-0617 | A deferred set is still deferred after visiting another page (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0618 | The same over the menu and over the back button of the browser (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0619 | Active, deferred, completed and active again: every status survives leaving the page (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0620 | The status is still there when the app is closed and opened again (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |

### Continue Learning Suggestion: Ranking and Visible Set Completion (#2123, #3020) (TS-0086)

| TC | What is checked | Test |
|----|----|----|
| TC-0622 | A set whose lessons are all finished, in any order, carries the tag “Set completed” with check and stars (#3020, #4461) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0622, TC-0623: a finished set says so and leads back to the last lesson played`<br>`e2e/dexie/continue-learning.spec.ts` :: `TC-0622: a set is finished only when every lesson is, in any order (#4461)` |
| TC-0623 | The row of a finished set leads back to the last lesson played (#3020) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0622, TC-0623: a finished set says so and leads back to the last lesson played` |
| TC-0624 | A started set stands above a completed one in "Continue learning" (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `keeps a still-open set above the finished tag` |
| TC-0625 | Of several completed sets only the most recently finished one is shown | `frontend/src/lib/content/browse/continue-learning.test.ts` :: `tags at most the most recently finished set, never an archive (#3020)`<br>`frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `tags a completed set with no due reviews as finished` |
| TC-0626 | With nothing to continue, "Continue learning" shows an empty state with a link to your own content (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `shows a friendly empty state when showWhenEmpty=true` |
| TC-0627 | A completed set with due reviews leads from the dashboard into the review session (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `surfaces a completed set with due reviews as a review row to /review`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `keeps a completed set as a 'review' suggestion when reviews are due` |
| TC-0628 | A deferred set without due cards does not appear in "Continue learning" (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `drops a deferred set with no due reviews` |
| TC-0629 | A started set is offered for resuming on the dashboard (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `shows a resume row linking to the in-progress lesson` |
| TC-0630 | Due reviews come before started sets, the completed set comes last | `frontend/src/lib/content/browse/continue-learning.test.ts` :: `ranks due-review sets before started sets`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `never lets a completed set lead over a still-open one`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `within a tier, sorts newest-touched first` |

### Continue Learning: Every Row Hidable via X (#3023) (TS-0087)

| TC | What is checked | Test |
|----|----|----|
| TC-0631 | Every kind of row has an X: resume, next lesson, due reviews and finished set (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0631: the rows to resume, for the next lesson and for a finished set have an X`<br>`e2e/dexie/continue-learning.spec.ts` :: `TC-0631: a row for due reviews has an X too` |
| TC-0632 | The X removes the row at once and says that it comes back (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0633 | The row stays away after a reload (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0634 | Hiding a row changes neither the set nor the progress nor the review cards (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0635 | A dismissed row comes back as soon as the set is worked on again (#3023) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `brings a dismissed row back when the set is touched again (#3023)`<br>`frontend/src/lib/content/browse/prefs/continue-dismissed-store.test.ts` :: `shows the row again after newer activity on the set` |
| TC-0636 | With every row hidden the block offers a way to start (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0637 | A hidden row stays hidden after export, deletion of all data and import (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0637: a hidden row stays hidden after export, deletion and import` |
| TC-0638 | On a phone the X is 44 px wide and high, and a tap at its edge does not open the row (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0638: the X is 44 px wide and high and does not open the row` |

### Continue Learning: Step Counter Names Re-entry Point (#3076) (TS-0088)

| TC | What is checked | Test |
|----|----|----|
| TC-0639 | Leaving a lesson of eight steps at step 4 over the menu (#3076) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0639, TC-0641: the row names the step of eight at which the lesson goes on` |
| TC-0640 | The resume row names the step where the lesson continues, not the number of solved exercises (#3076) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `names the step the resume lands on, not the number of graded exercises` |
| TC-0641 | “Resume” lands on the step the row names (#3076) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0639, TC-0641: the row names the step of eight at which the lesson goes on` |

### Complete Lesson Without Button (#3792) (TS-0135)

| TC | What is checked | Test |
|----|----|----|
| TC-0973 | The summary completes the lesson without a button and shows the check mark next to the heading (#3792) | `frontend/src/components/lesson/summary/LessonSummary.markComplete.test.tsx` :: `learner present: neither a completion button nor the hint`<br>`e2e/manual-automation/session2-learning-flow.spec.ts` :: `result screen: copy + save, XP gain, and header badge update` |
| TC-0974 | A played lesson is marked as done in the set view after "Next lesson" (#3792) | `e2e/dexie/lesson-complete-on-summary.spec.ts` :: `going on with Next lesson leaves the finished lesson completed, with XP and in the set view` |
| TC-0975 | The XP on the dashboard rise by the XP the summary shows (#3792) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0975: the XP on the dashboard rise by the XP the summary shows` |
| TC-0976 | Leaving the summary over the logo leaves the lesson completed, neither to resume nor paused (#3792) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0976: leaving the summary over the logo leaves the lesson completed, not paused` |
| TC-0977 | A lesson that is already completed gives no second XP when it is opened again (#3792) | `e2e/dexie/lesson-complete-on-summary.spec.ts` :: `a revisited, already completed lesson is not completed a second time` |
| TC-0978 | Without a learner profile the summary says that nothing is saved (#3792) | `frontend/src/components/lesson/summary/LessonSummary.markComplete.test.tsx` :: `anonymous run: the reason hint is visible and there is no completion button` |

### Update Protection: No Silent Progress Loss on Set Update (#2128) (TS-0089)

| TC | What is checked | Test |
|----|----|----|
| TC-0643 | Mistakes in a set stay as review cards when an answer of the set changes (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once` |
| TC-0644 | An update that costs progress asks first and says how many cards and lessons (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing`<br>`frontend/src/application/content/download-set.test.ts` :: `holds a version that drops a lesson with progress, until the yes` |
| TC-0645 | Keep current version changes nothing, and the update stays on offer (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing` |
| TC-0646 | Update anyway applies the held update (#2128) | `frontend/src/pages/content/held-set-download.test.tsx` :: `downloads and carries the progress over on 'Update anyway'`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `confirmUpdate applies the held update and clears the guard` |
| TC-0647 | A harmless update runs without a prompt (#2128) | `frontend/src/application/content/download-set.test.ts` :: `downloads at once %s`<br>`frontend/src/lib/content/update/assess-set-update.test.ts` :: `does NOT flag a harmless (superset) update`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `a safe update (null impact) downloads straight away` |
| TC-0648 | The daily background sync does not apply an update that costs progress (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0648, TC-0655: the daily background sync holds the set and carries nothing over`<br>`frontend/src/lib/content/repos/content-repos.test.ts` :: `#2128 — holds (does NOT download) a set whose update would orphan progress; safe sets still apply` |
| TC-0649 | The confirmation fits a phone and works by touch (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0649, TC-0658: the question fits the screen and works by touch` |
| TC-0650 | The confirmation lists old and new answer and offers to carry the progress over, ticked (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing` |
| TC-0651 | With the tick, errors and streak move to the corrected answer, and a message gives the number (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key` |
| TC-0652 | Without the tick the update runs and nothing is carried over (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0652: without the tick the update runs and carries nothing over`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `confirmUpdate WITHOUT carry-over re-keys nothing (#2308)` |
| TC-0653 | Cards that cannot be matched with confidence are counted on update and not carried over | `frontend/src/lib/content/update/remap-plan.test.ts` :: `a reorder is uncertain, never mapped (the 135c4442 event)`<br>`frontend/src/lib/content/update/remap-plan.test.ts` :: `a length change with a genuinely lost key is uncertain, not mapped`<br>`frontend/src/components/content/UpdateGuardPlanPanel.test.tsx` :: `names the count it refuses to assign`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `carry-over with an empty certain list touches nothing (#2308)` |
| TC-0654 | A renamed exercise counts, does not show its internal name and keeps its review card | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0654: a renamed exercise counts, stays out of the readable list and keeps its card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_exercise_ids_moves_every_row_of_the_exercise` |
| TC-0655 | The daily background sync carries nothing over (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0648, TC-0655: the daily background sync holds the set and carries nothing over` |
| TC-0656 | Running the update again moves nothing a second time (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_is_idempotent` |
| TC-0658 | On a phone the list of answers stays inside the confirmation, and the tick can be tapped (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0649, TC-0658: the question fits the screen and works by touch` |
| TC-0659 | The confirmation before a set update appears in the language of the app (#2160) | `frontend/src/data/i18n/update-guard-parity.test.ts` :: `${lang} does not fall back to the English text` |
| TC-0660 | A blank that gets its first own identifier keeps its review card, also when its answer is corrected | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0660: a blank that gets its first own id (${name}) keeps its card` |

### Decommissioning: Archived Progress at retired_ids (#2188) (TS-0090)

| TC | What is checked | Test |
|----|----|----|
| TC-0661 | An update with retired exercises shows one notice with their number (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question` |
| TC-0662 | An update that only retires exercises runs without a confirmation (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`frontend/src/lib/content/update/update-impact.test.ts` :: `a retired identity is archived-class, not breaking` |
| TC-0663 | Retired exercises leave the review queue and the number of due elements (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`backend/tests/test_element_errors_router.py` :: `test_archived_rows_leave_the_review_queue` |
| TC-0664 | A second update shows no notice and archives nothing again (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`backend/tests/test_element_errors_router.py` :: `test_archive_retired_is_idempotent` |
| TC-0665 | The notice about exercises removed by the author appears in the language of the app (#2188) | `frontend/src/data/i18n/update-guard-parity.test.ts` :: `${lang} does not fall back to the English text` |

### A Set Its Source No Longer Offers (#4148) (TS-0146)

| TC | What is checked | Test |
|----|----|----|
| TC-1044 | A single notice names sets their source no longer offers (#4148) | `frontend/src/hooks/content/useContentSetsData.test.tsx` :: `tells the learner once about a set its source no longer offers`<br>`frontend/src/lib/content/browse/lifecycle/retired-set-notice.test.ts` :: `counts the sets when there are several`<br>`frontend/src/storage/content/content-loader-retired.test.ts` :: `marks a cached set its answered source no longer lists as retired`<br>`backend/tests/test_content_loader_routes.py` :: `test_list_sets_flags_a_downloaded_set_its_source_dropped` |
| TC-1045 | A set its source dropped stays in the list, plays and keeps progress and review cards (#4148) | `e2e/dexie/set-withdrawn.spec.ts` :: `TC-1045, TC-1048: a withdrawn set stays playable with its progress, and a backup brings it back`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_service.py` :: `test_a_cached_set_its_answered_source_no_longer_lists_is_retired` |
| TC-1046 | The notice about a removed set does not appear again after a reload and a refresh (#4148) | `frontend/src/hooks/content/useContentSetsData.test.tsx` :: `tells the learner once about a set its source no longer offers`<br>`frontend/src/storage/content/retired-sets-noticed.test.ts` :: `keeps what was recorded, and earlier records with it`<br>`frontend/src/lib/content/browse/lifecycle/retired-set-notice.test.ts` :: `leaves out a retired set the learner was told about` |
| TC-1047 | Without a network or with an unreachable source no set counts as removed (#4148) | `frontend/src/storage/content/content-loader-retired.test.ts` :: `retires nothing while the source %s`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_service.py` :: `test_a_source_that_did_not_answer_retires_nothing`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `says nothing when no set is retired` |
| TC-1048 | A backup brings such a set back with lessons and progress, without a second notice (#4148) | `e2e/dexie/set-withdrawn.spec.ts` :: `TC-1045, TC-1048: a withdrawn set stays playable with its progress, and a backup brings it back`<br>`frontend/src/lib/backup/references/contentReferences.test.ts` :: `a retired set (its source answers without listing it)` |
| TC-1049 | The notice about such a set appears in the language of the app (#4148) | `frontend/src/data/i18n/retired-sets-parity.test.ts` :: `%s: both notices are translated and name the set` |

### Restore: Repetition Progress After ja/ko/zh Correction (#2161) (TS-0091)

| TC | What is checked | Test |
|----|----|----|
| TC-0667 | The notice about corrected lessons appears only when old review cards are there (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card` |
| TC-0668 | The notice names the number of affected cards per set and offers a backup (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back` |
| TC-0669 | "Export backup" in the notice saves the same kind of file as Settings and names it (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back` |
| TC-0670 | Relinking says how many cards it moved, and the notice for the set is gone (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key`<br>`e2e/dexie/recovery-notice.spec.ts` :: `an item missed again after the correction keeps its new card, the old one is archived (#4424)` |
| TC-0671 | A second recovery changes nothing and the notice stays away | `frontend/src/lib/content/recovery/jkz-recovery-service.test.ts` :: `restore is a no-op when nothing is applicable (idempotent flow)`<br>`frontend/src/lib/content/recovery/jkz-recovery.test.ts` :: `ignores rows already on the NEW key (nothing to do) and unrelated rows`<br>`frontend/src/components/recovery/RecoveryNotice.test.tsx` :: `renders nothing when no recoverable state is detected` |
| TC-0672 | Cards that fit no exercise any more are named with their number and stay unchanged (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0672, TC-1076: cards the lesson no longer has are counted and left alone` |
| TC-0673 | "Start set fresh" asks first and removes progress and cards of that set only (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0673: starting a set fresh asks first and touches only that set` |
| TC-0674 | After relinking every card keeps its own history, and none is there twice (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_skips_when_target_exists_no_double_map` |
| TC-0675 | A backup from before the relinking brings the old cards and the notice back, and they can be relinked again (#4424) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back`<br>`e2e/dexie/recovery-notice.spec.ts` :: `an item missed again after the correction keeps its new card, the old one is archived (#4424)` |
| TC-0677 | The notice and the result of the recovery appear in the language of the app (#2161) | `frontend/src/data/i18n/recovery-parity.test.ts` :: `${lang} does not fall back to the English text`<br>`frontend/src/components/recovery/RecoveryNotice.test.tsx` :: `names in the %s app the set %s as %s (#4348)` |
| TC-1076 | "Got it" keeps the notice away until more cards are affected (#4365) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0672, TC-1076: cards the lesson no longer has are counted and left alone` |

### Download Visibility (Dexie mode, #1709 / #1719 / #1731) (TS-0093)

| TC | What is checked | Test |
|----|----|----|
| TC-0686 | A deleted set does not come back after a refresh (#1719) | `e2e/dexie/content-delete-refresh.spec.ts` :: `download, delete, refresh: the set stays gone; control set stays` |
| TC-0687 | A set downloaded from a source that is not connected stays under "My content" (#1731) | `e2e/dexie/set-short-link.spec.ts` :: `TC-0687: a set downloaded without adding its repo stays in My content (#1731)`<br>`frontend/src/storage/content/content-loader-dexie.test.ts` :: `surfaces a cached set whose source is not configured (#1731)` |
| TC-0688 | Book recommendations come only from the repositories in the shared registry (#1717) | `frontend/src/lib/content/media/book-recommendations.test.ts` :: `never requests books.yaml from the official repo root (removed in content#149)`<br>`frontend/src/lib/content/media/book-recommendations.test.ts` :: `requests books.yaml ONLY from registry entries flagged books: true, at the pinned ref` |

### Delete Single Lesson (#2064) (TS-0094)

| TC | What is checked | Test |
|----|----|----|
| TC-0690 | "Manage lessons" lists every lesson of an own set with play and delete (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0691 | Before a lesson is deleted, a question names the lesson and warns that it is final (#2064) | `frontend/src/components/content/lessons/DeleteLessonFromSetModal.test.tsx` :: `names the lesson + honest copy + a focused confirm button (a11y)`<br>`frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `keeps identities intact: the delete target still carries the row's filename` |
| TC-0692 | The question before deleting names the real number of review cards of this lesson (#2064) | `frontend/src/components/content/lessons/DeleteLessonFromSetModal.test.tsx` :: `shows the real review-card count when a plan is provided`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opening the dialog plans only the target lesson's data` |
| TC-0693 | Deleting a lesson without the tick removes it, lowers the number of lessons and keeps the others and all progress (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0694 | Deleting a lesson with its progress leaves the other lessons untouched (#2064) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the lesson's progress + cards`<br>`frontend/src/storage/lessons/orphan-data-dexie.test.ts` :: `deletes only the target lesson's cards, keeping sibling lessons`<br>`backend/tests/test_learning_data_delete.py` :: `test_lesson_cards_delete_only_the_target_lesson` |
| TC-0695 | The remaining lessons keep title and order, and a saved link to one still opens it (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0696 | With one lesson left, deleting removes the whole set (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0696: a set with one lesson left is deleted as a whole`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `deletes the whole set when the last lesson is removed` |
| TC-0697 | The question can be answered with the keyboard: the delete button has the focus, Escape and Cancel close it (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0698 | Deleting a lesson works with and without a server (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back`<br>`backend/tests/test_content_loader_routes.py` :: `test_saving_a_user_set_without_two_lessons_removes_only_those`<br>`backend/tests/test_learning_data_delete.py` :: `test_lesson_cards_delete_only_the_target_lesson` |
| TC-0699 | A backup made before brings the deleted lesson back (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |

### Delete Multiple Lessons at Once (#2065) (TS-0095)

| TC | What is checked | Test |
|----|----|----|
| TC-0701 | "Select lessons" shows a checkbox per row and hides the other buttons of the row (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0702 | "Select all" ticks every lesson, a second press clears them, and the number is right (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0703 | The button that deletes several lessons is disabled while nothing is selected (#2065) | `frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `the delete button is disabled while nothing is selected` |
| TC-0704 | Deleting several lessons shows one question that names the count and advises a backup (#2065) | `frontend/src/components/content/lessons/BulkDeleteLessonsModal.test.tsx` :: `names the count, shows the backup hint, and focuses the confirm button (a11y)`<br>`frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `requests the bulk delete with exactly the checked filenames` |
| TC-0705 | The question names the number of review cards across all selected lessons (#2065) | `frontend/src/components/content/lessons/BulkDeleteLessonsModal.test.tsx` :: `shows the aggregated review-card count when a plan is provided`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opening the dialog aggregates the selected lessons' data into one plan` |
| TC-0706 | Without the tick exactly the selected lessons go in one step; the others and all progress stay (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0707 | The remaining lessons keep the order the learner gave them, and links to them still work (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0708 | Deleting several lessons with their progress leaves the rest untouched (#2065) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the aggregated progress + cards in ONE call`<br>`frontend/src/storage/lessons/orphan-data-dexie.test.ts` :: `deletes SEVERAL lessons' progress + cards in one atomic call, keeping a non-selected sibling`<br>`backend/tests/test_learning_data_delete.py` :: `test_bulk_lesson_cards_delete_several_lessons_atomically` |
| TC-0709 | With every lesson selected the question says that the whole set goes, and then it is gone (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0709: ticking every lesson says first that the whole set goes` |
| TC-0710 | The question can be answered with the keyboard, and every checkbox has a name (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0711 | Deleting several lessons works with and without a server (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order`<br>`backend/tests/test_content_loader_routes.py` :: `test_saving_a_user_set_without_two_lessons_removes_only_those`<br>`backend/tests/test_learning_data_delete.py` :: `test_bulk_lesson_cards_delete_several_lessons_atomically` |
| TC-0712 | A backup made before brings the deleted lessons back (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0713 | On a phone the selection and the question work by touch, and nothing sticks out (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0713: select mode and the question work with a finger, nothing overflows` |

### Disconnect Content Repo vs. Delete Progress (#1651 / #1652) (TS-0096)

| TC | What is checked | Test |
|----|----|----|
| TC-0714 | Removing a repository says that the progress is kept (#1651) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `names the non-destructive default: progress kept + restored on reconnect (#1651)` |
| TC-0715 | With the delete box ticked the warning names real counts (#1445) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `opting in shows the real counts + irreversibility and confirms true`<br>`frontend/src/lib/content/browse/lifecycle/orphan-cleanup.test.ts` :: `removes exactly the repo's lessons + its now-orphaned cards` |
| TC-0716 | Disconnecting a source and connecting it again brings the progress back (#1651) | `e2e/dexie/source-disconnect-progress.spec.ts` :: `TC-0716: only disconnecting keeps the progress` |
| TC-0717 | Disconnecting with the tick deletes the progress, also after connecting again (#1652) | `e2e/dexie/source-disconnect-progress.spec.ts` :: `TC-0717: disconnecting with the tick deletes it` |
| TC-0718 | The delete box appears only when there is progress (#1445) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `opting in shows the real counts + irreversibility and confirms true`<br>`frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `hides the delete choice when there is no progress to delete`<br>`frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `hides the delete choice when the store cannot delete locally (API mode)` |

### Recommended Repositories: Buttons per Row (#2558) (TS-0097)

| TC | What is checked | Test |
|----|----|----|
| TC-0719 | Adding one recommendation disables only its own button (#2558) | `frontend/src/components/settings/integrations/ContentRepoSettingsSection.test.tsx` :: `keeps other recommended-repo buttons enabled while one is being added (#2558)` |
| TC-0720 | While a recommended repository is added, its own row shows the progress (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress`<br>`frontend/src/components/settings/integrations/ContentRepoSettingsSection.test.tsx` :: `shows a progress indicator scoped to the recommended repo being added (#2558)` |
| TC-0721 | Two recommended repositories can be added at the same time (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress` |
| TC-0722 | An added repository leaves the list, and the other rows stay as they were (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress` |

### Social Sharing (visual + native) (TS-0098)

| TC | What is checked | Test |
|----|----|----|
| TC-0723 | After a lesson the share button is in the detailed evaluation (#3124) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows the sections the compact default holds back (#3124)`<br>`frontend/src/components/share/ShareResultButton.test.tsx` :: `shows the great-score CTA label` |
| TC-0725 | On the desktop the result is copied to the clipboard, with a message | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0725: on the desktop the result is copied as text` |

### Import a table (#4251) (TS-0147)

| TC | What is checked | Test |
|----|----|----|
| TC-1070 | A table with too few rows is refused, incomplete rows are left out and named, repeated fronts are merged (#4251) | `e2e/dexie/import-table.spec.ts` :: `TC-1070: too few rows are refused, incomplete ones left out, repeated ones merged` |
| TC-1071 | A long table becomes several lessons in table order, a second import a second set (#4251) | `e2e/dexie/import-table.spec.ts` :: `TC-1071: a long table becomes lessons in table order, a second import a second set` |

### Statistics: remembered at due reviews (#4255) (TS-0149)

| TC | What is checked | Test |
|----|----|----|
| TC-1059 | Before a review was due the statistics name no share, also after a second run at once (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1059: nothing is measured before a review was due, also after a second run at once` |
| TC-1060 | Due answers in the review session are measured; one with a hint counts as due but not as remembered (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1060, TC-1061: the review session measures the share, and a backup brings back the same numbers`<br>`e2e/dexie/retention.spec.ts` :: `TC-1059, TC-1060: counts the due answers of a lesson played again four days later` |
| TC-1061 | The rate per hour counts the time of the review, and a backup brings the same three numbers to an empty browser (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1060, TC-1061: the review session measures the share, and a backup brings back the same numbers`<br>`backend/tests/test_retention_log.py` :: `test_log_and_review_time_survive_a_backup_into_a_fresh_install` |

### Exercise editor: preview and cloze with a word bank (#4141, #4278, #3927) (TS-0150)

| TC | What is checked | Test |
|----|----|----|
| TC-1064 | The preview stands beside the exercise editor, follows typing and stores nothing (#4141, #4278) | `e2e/dexie/exercise-preview.spec.ts` :: `TC-1064: side by side, follows the draft, answers without a record` |
| TC-1068 | A cloze with a word bank is made in the wizard and played, also at phone width; wrong answers are checked and survive the switch of the answer mode (#3927) | `e2e/dexie/cloze-answer-mode.spec.ts` :: `TC-1068: a word bank made in the wizard is played with tiles at ${width} px (#3927)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `refuses a word-bank word that is both wrong and accepted`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `lets a word bank do without wrong answers, picking an option not`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `keeps the wrong answers when the author switches back and forth` |

### Import an Anki Deck (#4253) (TS-0156)

| TC | What is checked | Test |
|----|----|----|
| TC-1083 | A file in Anki's current format is refused, with the note to export the deck with "Support older Anki versions" (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1083, TC-1085: the current format is refused with how to export, and a deck without its media loses the picture`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `answers the current format with how to export the deck instead`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `the current format, although it holds a collection.anki2` |
| TC-1084 | A file that is no deck package, or whose deck cannot be read, is refused (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1084: a file that is no deck package is refused`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says when the file is no deck package`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says when the deck inside the package cannot be read`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a ZIP without a collection`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a collection that is no database` |
| TC-1085 | A picture the package does not hold is counted, and the deck can be imported all the same (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1083, TC-1085: the current format is refused with how to export, and a deck without its media loses the picture`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `counts a picture that cannot be taken over and imports without it`<br>`frontend/src/lib/anki/anki-cards.test.ts` :: `names the picture a card uses and reports it while it is missing`<br>`frontend/src/lib/anki/deck-images.test.ts` :: `leaves out a picture the package does not hold` |
| TC-1086 | A deck over 50 MB is refused without the file being read (#4253) | `frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says how large a deck may be, without reading a larger one`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a file over the limit without reading it`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a collection that unpacks to more than the limit` |
| TC-1087 | A set imported from Anki stays one and stays closed for the community: as a copy, in a combined set, after an AI correction and after generated exercises (#4253) | `frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `keeps the copy of an Anki deck an Anki deck (#4253)`<br>`frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `passes the origin %s on to the save`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `keeps a NEW combined set an Anki deck when one source is one`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `keeps %s an Anki deck when lessons are appended`<br>`frontend/src/lib/content/lesson/delete/delete-lesson.test.ts` :: `keeps the origin %s`<br>`frontend/src/lib/content/validation/ai-fix.test.ts` :: `keeps the origin %s`<br>`frontend/src/lib/ai/generation/set-batch-deps.test.ts` :: `keeps the origin %s`<br>`frontend/src/components/content/lessons/UserSetActions.test.tsx` :: `stays visible but disabled, with the reason, for a set imported from Anki`<br>`frontend/src/hooks/content/useContentSharing.share-check-error.test.ts` :: `does not open the share check for it`<br>`frontend/src/storage/content/content-loader-user-sets.test.ts` :: `keeps the origin of a deck imported from Anki (#4253)`<br>`backend/tests/test_content_loader_routes.py` :: `test_save_user_set_stores_every_origin` |

## Devices, server and AI

### PRIO 5: AI Features (requires real API key) (TS-0099)

| TC | What is checked | Test |
|----|----|----|
| TC-0732 | An imported session opens on its own with the first question from the AI (#3806) | `e2e/dexie/import-session-opening-once.spec.ts` :: `a reload, a re-open and a second tab resume the stored conversation without a provider request`<br>`frontend/src/components/session/assistant-ui/AssistantUiThread.opening.test.tsx` :: `opens with an assistant bubble and NEVER a user bubble` |

### Batch Generation "Exercises for All Lessons" (#1896) (TS-0100)

| TC | What is checked | Test |
|----|----|----|
| TC-0735 | The button that generates all exercises is disabled and says why when every lesson already has exercises (#1896) | `e2e/dexie/batch-generate-disabled.spec.ts` :: `disabled when every lesson has exercises, active otherwise` |

### "Ask AI" Button in Lessons (#2693) (TS-0101)

| TC | What is checked | Test |
|----|----|----|
| TC-0741 | The Ask AI switch keeps its state after a reload (#2693) | `frontend/src/pages/system/Settings.test.tsx` :: `initialises from a persisted opt-out`<br>`frontend/src/pages/system/Settings.test.tsx` :: `flipping the toggle persists the new value` |

### AI Key Vault Import (#1765 / #1769) (TS-0102)

| TC | What is checked | Test |
|----|----|----|
| TC-0742 | "Import" in the AI settings jumps to the key import under "Data" (#1765) | `e2e/dexie/key-import-flow.spec.ts` :: `Import button on the AI tab jumps to the Data import block` |

### Cross-App Vault Import (Topos → Adaptive Learner) (#2512) (TS-0103)

| TC | What is checked | Test |
|----|----|----|
| TC-0749 | A wrong passphrase gives a warning and writes no key (#2512) | `frontend/src/components/settings/ai/AiKeyVaultProvider.import.test.tsx` :: `still rejects a wrong passphrase without writing any key` |
| TC-0750 | The key export still carries the format name "adaptive-learner-keys" (#1769) | `e2e/dexie/key-import-flow.spec.ts` :: `paste-import writes the key and the AI tab reflects it without reload` |

### Translated control and screen-reader texts (#3425) (TS-0130)

| TC | What is checked | Test |
|----|----|----|
| TC-0941 | The answer diff is read out in the language of the interface (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0942 | The empty card fields say what belongs in them (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0943 | The Anki page names the card types in the language of the interface (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0944 | The stars on the learning path and the dashboard are read out as "2 of 3 stars" (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0945 | The X button of both share dialogs is called "Close" in the language of the interface (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |

### Page title in the browser tab (#3431) (TS-0131)

| TC | What is checked | Test |
|----|----|----|
| TC-0946 | Every page has its own title in the browser tab (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |
| TC-0947 | The tab title follows a change of the language without a reload (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |
| TC-0948 | Going back in the browser shows the title of each page (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |

### Stop Reading Aloud for This Lesson (#3760) (TS-0132)

| TC | What is checked | Test |
|----|----|----|
| TC-0957 | The X on the player ends read-aloud and switches it off for this lesson (#3760) | `e2e/dexie/lesson-tts.spec.ts` :: `auto-read mode reads each step on display`<br>`frontend/src/hooks/lesson/audio/useLessonAutoRead.test.ts` :: `stops the stream and keeps this lesson quiet without touching the setting` |

### Banner "Add to Home Screen" as Card on Dashboard (#3782) (TS-0134)

| TC | What is checked | Test |
|----|----|----|
| TC-0968 | Start page, onboarding and assessment show no install banner over the buttons on a phone (#3782) | `e2e/dexie/install-prompt-reach.spec.ts` :: `start page: start button and legal links`<br>`e2e/dexie/install-prompt-reach.spec.ts` :: `onboarding: create the project, then both invitation choices`<br>`e2e/dexie/install-prompt-reach.spec.ts` :: `assessment: next question and continue later` |
| TC-0970 | "Reset progress" at the end of the learning settings stays tappable despite the install banner (#3782) | `e2e/dexie/install-prompt-reach.spec.ts` :: `settings, learning: reset progress` |

### "What's New" Hint Window Remains Closable (#2266) (TS-0110)

| TC | What is checked | Test |
|----|----|----|
| TC-0787 | A click inside the What's new card does not close it | `frontend/src/components/pwa/DesktopUpdateHost.test.tsx` :: `keeps a click inside the What's new card from closing it` |

### Content loads nothing from other servers (#3803) (TS-0138)

| TC | What is checked | Test |
|----|----|----|
| TC-0989 | The video card in the summary loads no preview image from YouTube and opens the video in a new tab (#3803) | `e2e/dexie/external-hosts.spec.ts` :: `main surfaces, a lesson with remote images and YouTube resources`<br>`frontend/src/shared/media/ResourceCard.test.tsx` :: `opens the video on YouTube only through the link, in a new tab` |
| TC-0993 | A set with its own images shows them in the picture-choice exercise (#3803) | `e2e/dexie/external-hosts.spec.ts` :: `main surfaces, a lesson with remote images and YouTube resources` |

### LAN sync carries no API keys (#3854) (TS-0140)

| TC | What is checked | Test |
|----|----|----|
| TC-1000 | Syncing over the local network transfers no API keys (#3854) | `frontend/src/storage/sync/sync-secrets.test.ts` :: `pushes user_settings without any API key`<br>`frontend/src/storage/sync/sync-secrets.test.ts` :: `neither pushes nor requests the api_key_backups rollback cache`<br>`backend/tests/test_sync_no_api_keys.py` :: `test_pull_serves_no_api_key` |

### PRIO 10: Selective Data Export – Voice Recordings Category (#2840) (TS-0116)

| TC | What is checked | Test |
|----|----|----|
| TC-1039 | After restoring a backup the setting saved in the backup applies again (#3789) | `frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `returns a setting changed after the backup to the backup's value`<br>`e2e/dexie/backup-user-data-restore-survives-reload.spec.ts` :: `TC-0006, TC-0070: a restored set status is still there after the next app start` |
| TC-1040 | A backup from another device does not overwrite this device's own diagnostics log and its switch (#3789) | `frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `keeps the restoring device's own log and switch`<br>`frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `carries the log and the switch in the export` |

### Photo Buffer on Figure Switch (#2862) (TS-0118)

| TC | What is checked | Test |
|----|----|----|
| TC-0819 | The app asks before replacing an own photo, and cancelling changes nothing | `frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `asks before replacing an uploaded photo and saves only on confirm`<br>`frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `cancel keeps the photo and stashes nothing` |
| TC-0822 | Switching from one figure to another does not ask | `frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `switches figure to figure without asking` |

### Avatar Frame (#2850) (TS-0119)

| TC | What is checked | Test |
|----|----|----|
| TC-0828 | With too little XP the purchase is blocked and nothing is deducted | `frontend/src/components/settings/controls/profile/AvatarFrameControl.test.tsx` :: `an unaffordable XP frame cannot be bought`<br>`frontend/src/storage/gamification/purchases-dexie.test.ts` :: `affordability boundary: %s`<br>`backend/tests/test_xp_purchase_ledger.py` :: `test_affordability_boundary` |

### Repetition: Only Errors, No Endless Round (#3170) (TS-0120)

| TC | What is checked | Test |
|----|----|----|
| TC-0835 | Another review round shows only the elements not played yet and then ends | `frontend/src/hooks/lesson/modes/useReviewLesson.remaining.test.ts` :: `happy path: a capped round leaves the unplayed rest; the next round presents only that rest, then ends`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `#664: subtitle shows '{shown} of {due}' when the pool is capped`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `offers another round when more are still due (#718)`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `hides the another-round offer when nothing else is due (#718)` |
| TC-0836 | Review counts the covered elements and not the exercises (#3170) | `frontend/src/pages/lesson/Review.test.tsx` :: `#3170: the subtitle counts the elements the steps cover, not the steps`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `renders the summary at index past last step`<br>`frontend/src/hooks/lesson/modes/useReviewLesson.remaining.test.ts` :: `repro: 3 cards collapse to 1 matching step; its recording plays all 3 -> remaining 0` |

### Repetition Session on Runner Shell (EXP-052 Slice 1, #3169) (TS-0121)

| TC | What is checked | Test |
|----|----|----|
| TC-0842 | Review: Previous is disabled on the first step and later goes one step back (#3169) | `frontend/src/pages/lesson/Review.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/Review.runner.test.tsx` :: `reproduction + happy path: going back to an answered step locks it and records nothing twice` |
| TC-0846 | Review: going back to an open exercise leaves it answerable (#3169) | `frontend/src/pages/lesson/Review.runner.test.tsx` :: `edge: going back to a step never answered keeps it open` |
| TC-0849 | Review: loading, nothing due, not downloaded and error each show their own screen (#3169) | `frontend/src/pages/lesson/Review.test.tsx` :: `renders the empty state with a back-to-dashboard CTA`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `renders the not-cached state with a goto-content CTA`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j` |

### Shuffle Mode on Runner Shell (EXP-052 Slice 2, #3169) (TS-0122)

| TC | What is checked | Test |
|----|----|----|
| TC-0852 | Shuffle mode: Previous is disabled on the first step and later goes one step back (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: going back to an answered step locks it and records nothing twice` |
| TC-0854 | Shuffle mode: going back to an open exercise leaves it answerable (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `edge: going back to a step never answered keeps it open` |
| TC-0855 | In a shuffle session Enter first checks the answer and then moves on (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `%s: Enter neither checks nor advances` |

### Endless Mode on Runner Shell (EXP-052 Slice 2, #3169) (TS-0123)

| TC | What is checked | Test |
|----|----|----|
| TC-0866 | In endless practice Enter first checks the answer and then brings the next card (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0868 | Endless mode: a card that comes back is open again and counts as a new attempt (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction: a repeated card (same step id) is a fresh, answerable step` |

### Adaptive Lesson on Runner Shell (EXP-052 Slice 3, #3169) (TS-0124)

| TC | What is checked | Test |
|----|----|----|
| TC-0874 | The adaptive lesson starts with the theory page of the lesson the mistakes come from (#3224) | `frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `happy path: the footer on the theory page shows Next, not Check`<br>`frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `happy path: Next leads from the theory page to the first exercise, with Check`<br>`frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `edge: Enter on the theory page moves on to the first exercise`<br>`frontend/src/components/lesson/runner/RunnerStep.test.tsx` :: `reproduction: a theory step renders its content, not the exercise dispatcher`<br>`e2e/dexie/adaptive-lesson.spec.ts` :: `seed errors, then generate + complete the adaptive lesson` |
| TC-0875 | Previous is disabled on the first step and goes one step back afterwards | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice` |
| TC-0876 | In the adaptive lesson Enter first checks the answer and then moves on (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0877 | A step already answered is locked when going back and counts only once | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `free_text reconstructs the answer + result, input locked` |
| TC-0878 | Adaptive lesson: going back to an open exercise leaves it answerable (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `edge: going back before answering keeps the step answerable` |
| TC-0882 | The adaptive lesson shows the right screen for loading, no mistakes, a missing set and a load error | `frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders empty state when the user has no active errors`<br>`frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders error state when storage throws`<br>`frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders not-cached state when setId isn't in user's downloaded sets`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j`<br>`frontend/src/components/lesson/runner/RunnerStatusView.test.tsx` :: `hides the raw error outside Dev Mode`<br>`frontend/src/components/lesson/runner/RunnerStatusView.test.tsx` :: `appends the raw error in Dev Mode` |

### Repeat Errors on Runner Shell (EXP-052 Slice 3, #3169) (TS-0125)

| TC | What is checked | Test |
|----|----|----|
| TC-0885 | Error replay: Previous is disabled on the first step and later goes one step back (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice` |
| TC-0886 | Error replay: an answered exercise stays locked when going back and counts only once (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `free_text reconstructs the answer + result, input locked`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `cloze reconstructs the blanks + result, inputs locked` |
| TC-0887 | Error replay: going back before answering leaves the exercise open (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `edge: going back before answering keeps the step answerable` |
| TC-0888 | Error replay: Enter checks, a second Enter moves on, without an answer nothing happens (#3169) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `Enter checks an answered exercise, then advances (#154)`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0892 | Try again brings only the exercises that are still wrong, answerable again (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `re-opens the still-wrong exercise and keeps a hint revealed in round one`<br>`frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `still-wrong after replay → offers a retry of only the still-wrong` |
| TC-0894 | Error replay without exercises shows an empty notice and the way to the dashboard (#3169, #3203) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `shows the empty state when there's no router state`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j`<br>`frontend/src/components/lesson/runner/policies.test.ts` :: `ErrorReplay reads the existing replay empty text and the lesson's load-failed line` |

### Compact Runner Header on a Phone (#3173, #4098) (TS-0144)

| TC | What is checked | Test |
|----|----|----|
| TC-1036 | On a desktop the practice pages show the full header with title and subtitle and without "Options" (#4098) | `frontend/src/components/lesson/runner/RunnerHeader.test.tsx` :: `renders the back button, the full title and the subtitle under the prefix`<br>`frontend/src/components/lesson/runner/RunnerHeader.test.tsx` :: `renders the full header on a wide desktop viewport`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `renders the transparency block under the title through headerExtra` |

### A2. Mobile scroll-to-error (#2039, visual device check before merge) (TS-0002)

| TC | What is checked | Test |
|----|----|----|
| TC-0008 | A form error above the visible area can be triggered by submitting from the bottom (#2036) | `e2e/dexie/create-lesson-validation-scroll.spec.ts` :: `normal path: invalid Next brings the title + error into view, focused` |
| TC-0009 | After an invalid submit the form scrolls to the first faulty field and focuses it (#2036) | `e2e/dexie/create-lesson-validation-scroll.spec.ts` :: `normal path: invalid Next brings the title + error into view, focused` |

### A5. Wizard step reset (#2061, merged) - short, doable on desktop too (TS-0006)

| TC | What is checked | Test |
|----|----|----|
| TC-0021 | Switching the chapter stays on step 2 and shows the new lesson's exercises (#2061) | `frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `keeps the current step when switching lesson (#2061)` |

### A6. Reorder lessons (#2172, merged) (TS-0007)

| TC | What is checked | Test |
|----|----|----|
| TC-0024 | The first lesson cannot be moved further up and the last cannot be moved further down (#2172) | `frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `disables Up on the first row and Down on the last (edge behaviour)` |

### Leaving Lesson Leads to Set (#2811) (TS-0076)

| TC | What is checked | Test |
|----|----|----|
| TC-0559 | Pausing or abandoning a lesson leads to the set page with the lesson list (#2811, #4432) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0559: ${name} a lesson leads to the set page (#4432)` |
| TC-0560 | Leaving the summary leads to the set page, where the lesson is marked as completed (#2811) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0560: leaving the summary leads to the set page, with the lesson marked as done` |
