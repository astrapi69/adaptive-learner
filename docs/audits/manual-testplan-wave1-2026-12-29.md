# Manual test plan, wave 1: what the tests do not cover (#4357)

Measured on 2026-12-29 on develop `74da53eae`. The classification of 2026-10-31
(`manual-testplan-measurement-2026-10-31.md`) called 284 cases covered by a test
whose file and name still exist. Six reviewers read those tests against the
cases, and nine verdicts were spot-checked.

- 179 cases are covered in full. They are on the page
  `docs/manual-tests/automated/testplan-automated-cases.md`.
- 105 stay in the plan: 101 are covered in part, 3 have an outdated text, and
  TC-0469 is only pieced together from three tests.

The verdicts come from reading. Where a sentence calls something a defect, it
has not been reproduced unless it says so.

## What is missing, per case

| TC | What the tests leave open |
|---|---|
| TC-0120 | The test finds both words in the solution view, which would also pass for a glued "Aurevoir"; the visible gap between the tiles is not asserted. |
| TC-0121 | The sentence, its correct marking, the success block and Continue are asserted in a simulated DOM; the required repeat in the installed iOS web app needs a real device. |
| TC-0127 | The required repeat in the installed iOS web app needs a device, and the absence is only checked for one test id that no code renders any more. |
| TC-0130 | Both knowledge cases and the unchanged language case are asserted in a simulated DOM; the required repeat in the installed iOS web app needs a real device. |
| TC-0143 | Saving, prefilling and removing are asserted, but the control on the lesson page only for the first (theory) step, not below every step. |
| TC-0158 | Only the card component is tested on its own; it is off in the compact default since #3124, and nothing else on the summary binds Enter, so the case fails there with default settings. |
| TC-0160 | The trimming function is tested on its own; no test plays a matching exercise with mixed answers and checks the pairs shown on the retry page. |
| TC-0162 | The test named for free text and cloze uses only a free text exercise; what a cloze with several gaps shows on retry is not asserted, and the code replays it whole. |
| TC-0171 | The live update is asserted, but no test runs the switch in both storage modes; that they agree only follows from the code using localStorage. |
| TC-0180 | Despite its title the first test checks four figures, not the gold one, and no test asserts the hint text; the drawn figures need an eye. |
| TC-0186 | The default-off switch is asserted, but neither its hint text nor its place below the mode switch. |
| TC-0192 | With sounds off the volume row, hint and Test button are asserted, but the slider and percentage only after sounds were switched on. |
| TC-0194 | The test renders with game mode already on and only checks live removal; the live appearance after switching it on is not asserted. |
| TC-0207 | The cap calculation and the chip are tested separately with hand-set values; no test plays a long streak and checks the bonus on the summary. |
| TC-0208 | The bonus calculation returns 0 and an empty chip shows no text, but that the credited XP equal those of normal mode is not asserted. |
| TC-0211 | All switch states and notices are asserted, but no test clicks "To the arcade" and checks that the game list opens. |
| TC-0231 | The page test supplies the return address by hand, and no test asserts that the flash round card passes the set overview as that address. |
| TC-0251 | The locked state, the missing link and the tooltip are asserted, the lock icon is not. |
| TC-0252 | The test only checks that the row has some link; neither its target nor the opened bonus lesson is asserted. |
| TC-0273 | Outdated text. Since #2962 the Gamification card follows Reminders as the last card, see frontend/src/pages/system/settings/tabs/LearningPanel.tsx; the order of the four named cards is still asserted. |
| TC-0282 | The position and the daily goal and plan controls are asserted, but no test found asserts the notification switches, the badge overview button, weekend mode or the reset button. |
| TC-0303 | No test checks the card levels on the other real tabs, and the case is outdated for the Data tab, whose cards sit in clusters (DataPanel.tsx) and are therefore h3. |
| TC-0308 | Score, stars and the single segment are asserted, but the unchanged XP is not checked in exam mode by any test. |
| TC-0317 | Enter is asserted only for a primary Next lesson card; Adaptive or Review as the primary card is never activated by Enter in a test. |
| TC-0318 | The missing drill is asserted, but not the text: the element it checks also carries the ordinary "N elements improved" note. |
| TC-0321 | The held result and Continue are asserted right after checking with one mistake only; the green color, the text "All correct!" and that nothing moves on after the delay are not. |
| TC-0322 | The move to the second drill is asserted only after a wrong answer and by an internal index; the visible counter "2 / N" and Enter leading to a second drill are not. |
| TC-0326 | Skip is only clicked on the first, unanswered drill (not after a check or on a later drill), and no test skips a round and then looks at the comparison. |
| TC-0363 | Fork and routing are asserted, but the toast only as some success message, and the prefill test checks just the title of a separate fixture, not the content of the copy. |
| TC-0384 | The moved row and the message with the count are asserted, but no test looks at the error history the user sees afterwards. |
| TC-0397 | The block, the opening with a title and the save are asserted, but only the presence of the error element is checked, not its wording. |
| TC-0405 | No test found asserts that foreign-repo cards in My Content show no Edit or that the copy note says the original keeps its progress and review cards. |
| TC-0407 | Only the lesson builder is tested, with matching and free text; the green check on the review step, the save itself and the other core types are not asserted for a reloaded lesson. |
| TC-0411 | All wizard behaviour is asserted, but the check in the installed iOS app needs a real device. |
| TC-0413 | Migration, notice and overwrite are asserted; that "Save as copy" writes the migrated instructions is not. |
| TC-0414 | Missing: that the mixed-selection warning does not block confirming, and that only own sets offer checkboxes. |
| TC-0432 | Missing: playing an exercise that was switched to several answers in the editor and saved; only a ready-made one is played. |
| TC-0433 | Template, counter, trimming and clearing are asserted, but not reopening the row and playing an authored lesson as one path, nor the wording of the too-long message or the length block in the extension editor. |
| TC-0437 | Conversion, seeding and the blocked Save are asserted, but not the visible validator hint, that no confirmation appears, or that id and stable_id stay the same for these two directions. |
| TC-0442 | Upload, preview and Remove are asserted, but no assertion measures the 64x64 size the title names. |
| TC-0446 | The test exports and parses a hand-built lesson; that an uploaded image reaches the exported lesson and that it is still there after saving the import is not asserted. |
| TC-0447 | Outdated text. The limitation is gone: PictureChoiceExercise.tsx uses a choice.src that starts with "data:" directly as the image source, and schema/lesson.schema.json allows inline data URIs since schema 1.8. |
| TC-0453 | The absence test only looks for the test id "lesson-description", which no code renders any more; it never checks that the description text of its fixture is missing. |
| TC-0460 | Despite its title the test calls the setter directly; no running test renders the settings page or clicks its checkbox. |
| TC-0463 | The address and the shared stored flag are asserted, but no running test renders the settings switch and checks that it shows ON. |
| TC-0464 | Hidden recording is asserted in the log, but the settings switch, the bar disappearing live and the counter shown in the settings are not. |
| TC-0467 | Ticked-only changes and the set fields are asserted, but no test asserts that the lesson progress survives (only card ids are kept) or that the toast appears (only the inline result text is read). |
| TC-0469 | Together the tests assert that applying deletes the cached report of this set, that the deleted report no longer reads back, and that a dialog without a cached report opens on the cost estimate; the reopening itself is not one walk. |
| TC-0472 | Loading and then the list are asserted against a mock, but the absence of an error and a toast is not, and the page is not tested against a running backend. |
| TC-0475 | The test finds the button by its test id only; the label "Daneben!" and its place next to the other two buttons are not asserted. |
| TC-0477 | Only the mismatch=1 case is asserted, not mismatch=0 for a normal tap on an answer tile, and the focus entry is read from the log and not from the report. |
| TC-0482 | The test uses a stand-in button and checks only the pointer press for tap entries; the click it triggers and the counter in the settings are not asserted. |
| TC-0499 | The test page has no disconnected content, so the place directly above that card is not proven. |
| TC-0500 | Outdated text. Since #2962 the tab ends with Gamification, see frontend/src/pages/system/settings/tabs/LearningPanel.tsx; that both cards are gone from the tab is still asserted. |
| TC-0517 | Presence and absence of the button are asserted, but not its label or its place next to "Train errors": the fixture has no errors, so that button is not on screen. |
| TC-0543 | The test uses a stub and only bans props named detailed, open and defaultOpen, not initiallyExpanded, the prop that really opens the round since #3575; the phone keyboard also needs a device. |
| TC-0553 | Visible and hidden sections, score, time, XP and the fix button are asserted, but not that "Fix mistakes (N)" sits above the navigation buttons. |
| TC-0555 | All sections are asserted to appear, but on the way back only the review and the export are checked to vanish, not favourite, share, explanations, correction and next steps. |
| TC-0556 | Rows, order, defaults and an enabled section in the summary are asserted, but ticking a row on in the settings is not: the control test only unticks one. |
| TC-0589 | Language sets, the level filter and the hidden domain filter are asserted, but the visible target language filter is only tested with the preset switched off. |
| TC-0636 | The empty state is asserted only after a fresh mount, not directly after dismissing the last row, and its wording is not compared. |
| TC-0652 | The box and the handler are tested apart; no test unticks the box in the dialog, confirms, and sees that nothing is carried over. |
| TC-0656 | The repeated carry-over is asserted in both storage modes, but not a second confirmation in the interface without an error message. |
| TC-0663 | Leaving the queue is asserted in both storage modes, but the displayed number is tested only with a mocked queue without retired elements. |
| TC-0667 | The condition is asserted on the component and the service, but no test shows that the Dashboard renders the notice. |
| TC-0668 | The count is asserted for a single set only, and the backup test only clicks the button; the recommendation text is not asserted. |
| TC-0672 | The count shown to the learner comes from a mocked result; no test restores a mixed set, and when every card is unmappable the notice renders nothing, so no count is reported. |
| TC-0674 | Strict matching and no double mapping are asserted, but when the target exists the old row stays in place, so the absence of orphaned rows is not proven. |
| TC-0687 | The storage still lists the set, but no test found asserts that My Content shows it. |
| TC-0695 | Only the ids and their order are asserted; no test checks the lesson titles or opens a surviving lesson by its link after the delete. |
| TC-0696 | Only the call to the mocked set deletion is asserted, not that the set leaves the My Content list. |
| TC-0707 | The order of the surviving ids is asserted, but no test opens a surviving lesson by its link after the delete. |
| TC-0745 | Only the paste import is asserted; no test imports the key from a file. |
| TC-0747 | The Topos envelope is only pasted as text; choosing an .alk file through the file input is not tested. |
| TC-0748 | The key is asserted to be stored under gemini and not google, but no test shows Gemini as configured on the AI settings tab after this import. |
| TC-0781 | The absence after the reload is checked before the version check can have finished, so a returning banner could go unnoticed. |
| TC-0805 | Only the German addresses are asserted on the page, and the new tab only for the legal notice, so English, the position and the link texts stay open. |
| TC-0806 | Both targets are asserted; the new tab of the privacy link and the labels of the two rows are not. |
| TC-0809 | Only the unchecked speech recordings box is asserted; the "Media" group and the four preselected categories are not. |
| TC-0837 | Default, saving and restoring are asserted, but the position under "Questions per review" is not, although the first test title says so. |
| TC-0839 | The rule is asserted for both values passed in by hand; no test shows that the switch in the settings reaches the learning path. |
| TC-0843 | The shortcut-off case is tested only without an answer, where Enter would do nothing anyway. |
| TC-0860 | The status screens are checked with a mocked status only; no test makes the real shuffle mode detect a set that is not downloaded or a failed load. |
| TC-0863 | Stat line, button order and the missing Previous are asserted, but no test found asserts the check icon on the Check button. |
| TC-0864 | The label Resume, the wording of the notice and the kept input text itself are not asserted. |
| TC-0871 | The status screens are checked with a mocked status only; no test makes the real endless mode detect a set that is not downloaded or a failed load. |
| TC-0913 | The missing reason line is asserted only with the arcade switch off, not with the ticket switch off, and the "No ticket this time" and "all hearts" wording is not asserted. |
| TC-0917 | The switch is only simulated; a locked real phone, an answered exercise before it and the dashboard list are not checked. |
| TC-0919 | Link target and absence with a profile are asserted, but the notice text only against /profile/i, which the link label alone satisfies, and the page test shows it at the summary, not when a lesson is opened. |
| TC-0925 | The four grading results are asserted on a fixture, but not that the real English A1 lesson 03 declares the case rule, nor that the solution "I am Anna" is shown. |
| TC-0941 | The German and English hidden sentences are asserted, but real speech from VoiceOver, NVDA or TalkBack and the unchanged look need a device and an eye. |
| TC-0946 | The title component is tested on its own; no test reads the title in the running app or checks learning path, content and lesson titles. |
| TC-0947 | The language is switched to German through a test button; the switch to English in Settings of the running app is not checked. |
| TC-0948 | Different titles per page are asserted, but the history menu of the browser needs a look by eye. |
| TC-0949 | The swap of two full pairs is only tested starting from the left column, and the only undo test (session8, Ctrl+Z) skips itself when the lesson reaches no matching exercise. |
| TC-0958 | The test compares the spoken count right after the click on Next without waiting for the new step, so late speech would go unnoticed. |
| TC-0978 | The hint is asserted as visible, but no test checks its wording. |
| TC-0979 | The boxes are asserted for the dialog without the settings entry only, and no running test opens it through the settings button or checks the boxes after "Report Issue" in a toast. |
| TC-0980 | The GitHub form is asserted, but no test checks the preview for a missing environment section or in the untouched state. |
| TC-0982 | The environment section is not checked in the preview, and of its contents only the version line is asserted, not browser, operating system and route. |
| TC-0990 | Link, text and missing request are asserted for theory, explanation and AI reply; the image icon on the link is not. |
| TC-0991 | The test inserts HTML through an editor command instead of a real paste event and checks the missing image source, not the network. |
| TC-0992 | The canvas component is asserted with a given address, but typing it into the "use an asset path" field, the image icon and the absence of a network request on this page are not. |
| TC-1001 | The stored keys are asserted on both sides, but not real AI answers or the display in the AI settings on two devices. |
| TC-1002 | The conflict data is asserted to be free of keys, but no test runs Smart Merge and inspects the request to the provider. |
