# Manual test plan, waves 2 and 3: what the tests do not cover (#4357)

Measured on 2026-12-29 on develop `2311dba3f`, by the method of
`manual-testplan-wave1-2026-12-29.md`: 75 cases whose test had a different name
or no path (wave 2) and 42 cases newer than the classification of 2026-10-31
(wave 3). Three reviewers read the tests, eight verdicts were read again. No
verdict was proven by breaking the code.

- 52 are covered in full (18 of them new cases) and moved to
  `docs/manual-tests/automated/testplan-automated-cases.md`.
- 52 are covered in part and the rest could be automated (group A).
- 7 are covered in part and the rest needs a person (group H).
- 6 had an outdated text. TC-0082, TC-0099, TC-0100 and TC-0657 are retired,
  because the app no longer does what they describe. TC-0086 and TC-0126 stay
  with a corrected text.

Of the outdated cases of wave 1, TC-0447 is retired (uploaded pictures are shown
today) and TC-0273 and TC-0500 have a corrected text.

## What is missing, per case

| TC | Group | What the tests leave open |
|---|---|---|
| TC-0082 | outdated | The case should go: launcher/launcher.json sets deployment_mode "image", so today the launcher downloads a finished image and never builds one. |
| TC-0086 | outdated | Only the text is outdated: in the pinned docker-app-launcher 0.28.0 ui_model.port_editable keeps the field editable in every state except without Docker, and "Apply port" changes the port of a running app. |
| TC-0099 | outdated | The text is outdated: uninstall in docker-app-launcher 0.28.0 lists "Remove image" with the name and no size (_uninstall_images), sizes appear only in the separate cleanup action, so the case should go here or move there. |
| TC-0100 | outdated | The text is outdated: uninstall in docker-app-launcher 0.28.0 ends with "Uninstall complete. Your data is preserved."; the summary with count and freed space belongs to the cleanup action (cleanup_done), so the case should go here or move there. |
| TC-0126 | outdated | Only the text is outdated and the case should stay: since #2882 the left matching column keeps its authored order and only the right column and the word tiles are shuffled, while the text still says both columns are shuffled; the iOS home-screen check needs a person. |
| TC-0152 | A | The parts are tested alone and the browser test only plays the run to its summary, so nothing asserts that a run after a mix of right and wrong answers contains only missed elements; the case also calls it a mode, while the app offers it as the "Train errors" button. |
| TC-0161 | A | The setting and the narrowing rule are tested separately; no test shows that the replay started from the lesson summary follows the stored setting, in either direction. |
| TC-0168 | A | Only the rule functions are tested; no test renders the praise after an answer, or the confetti, with game mode on and a lower stored intensity. |
| TC-0172 | A | Only the figure alone is tested: no test shows it beside the progress bar of a lesson, and its label is checked for being present, not for the wording. |
| TC-0182 | A | Unlocking, choosing and storing are tested, but no test opens the picker again with a stored choice and checks that it is marked, nor the ring itself. |
| TC-0195 | A | The disappearing hint is tested, but no assertion checks that the chosen intensity is still marked afterwards. |
| TC-0196 | A | Each hint is tested alone and the precedence of reduced motion is tested, but no test has both hints visible at the same time. |
| TC-0197 | A | Defaults, limits and the unlocked hearts field are asserted, but the test never checks that the seconds field becomes usable after the countdown is switched on. |
| TC-0217 | A | Lock, price and ticket round are tested, but the place in the list is not (the test on the price ladder compares only prices) and the two-step confirmation is tested only on snake. |
| TC-0221 | A | Lock, price and ticket round are tested, but the place after snake is not (the test on the price ladder compares only prices) and the two-step confirmation is tested only on snake. |
| TC-0237 | A | The banner is tested only on its own; no test finishes a lesson with a full score and finds the banner on the summary. |
| TC-0253 | A | The page test covers only game mode off and asserts only the link; the badge in that state and the page with only the bonus switch off are not asserted. |
| TC-0258 | A | The snap and the re-pairing are tested, but the hop is asserted on one left tile only, not on the right tile and not that wrong pairs stay still. |
| TC-0264 | A | The two dots and their reached state are asserted, but not their positions, the accent colour or the pop. |
| TC-0265 | A | The chip is tested with a best streak of 5 and of 1 only, so the start at 2 is not asserted. |
| TC-0276 | A | The collapsed state and the block headings are asserted, but the hint text of the real card is not; the disclosure test uses dummy texts. |
| TC-0278 | A | The locked controls and the presence of the notice are asserted, but not its wording, its place at the top or the lock on every mascot button. |
| TC-0283 | A | The absence of the gamification card is asserted, but no behaviour test finds the installed plugins card on the tab or checks its order; only a screenshot baseline shows that. |
| TC-0286 | H | The absence of horizontal scroll at 375 px is asserted for every settings tab; that the card and the divider wrap cleanly is a judgement by eye, the visual baseline only stores a state. |
| TC-0295 | A | The row is only rendered without speech support (four chips, none active); with speech support the five chips are checked only as a constant list, and the visible chip labels are never asserted. |
| TC-0319 | A | The direct replay link and the missing expand step are asserted; the heading, the hint that these cannot be practiced as a quick drill and the label "Redo all exercises (N)" with its count are not. |
| TC-0332 | A | Toggle, solution, way back and retry are asserted; the green tint and the check mark on correctly placed items are not, only a data attribute, nor is the remaining "Continue" on a fully correct answer. |
| TC-0334 | A | Toggle, struck-through word, correction text, way back and retry are asserted; the red colour with X, the green colour with check mark, the position right beside the wrong word and the solution line after returning are not. |
| TC-0336 | A | The verdict attributes, the badge "Correct answer", the green solution line and the text contrast on the tints are asserted; the badges "Correct" and "Wrong", the check icons, the dashed border and the tint of the options are not. |
| TC-0341 | H | Eviction, its message and the overwriting are asserted, but the exercise test replaces the record button and the storage with mocks; real recording and audible playback need a device with a microphone and an ear. |
| TC-0343 | A | Concrete numbers, tolerance, rejection, replay on revisit and untouched braces are asserted; that a fresh attempt of the same lesson draws different numbers is not, the browser test pins one instance and the unit tests mock Math.random. |
| TC-0382 | A | The parser returns the lessons of the ZIP and the browser test sees the preview element; no test reads the lesson count in the preview text. |
| TC-0386 | A | With storage mocked, the tests assert a new set ID and no access to the review rows; no test reads progress and review cards of the original and the copy after the import. |
| TC-0387 | A | Import of the valid lesson and the visible warning are asserted; the number N in the warning text is read by no test. |
| TC-0390 | A | The parsed file equals the exported lesson and the browser round trip adds a list entry; no test compares the stored lesson after the import with the exported one. |
| TC-0607 | A | Collapsed state, label and count are asserted, but the position above the list is only visible in a screenshot baseline and no test asserts it. |
| TC-0655 | A | The held update is asserted (with assessSetUpdate mocked), but no test asserts that the automatic sync carries no progress over; the text should also say that sets without a loss are updated. |
| TC-0657 | outdated | The case should go: UpdateGuardDialog.tsx and UpdateGuardPlanPanel.tsx show no backup hint, and today the update is simply confirmed or declined. |
| TC-0765 | A | Of the drawer links only Settings is measured at 44px, the other links are not; the text is also outdated, because the bottom tab bar is back as an opt-in setting since #2786 (off by default). |
| TC-0963 | A | Both stores, the summary time and the statistics total are tested, but no test shows that choosing "Start over" on the lesson page resets the run time. |
| TC-0966 | A | Reset progress is proven, but on the Content page the last set is already installed in the test, so its Download button is never tapped, only Open and Actions. |
| TC-1005 | A | Everything is asserted except the level shown on the card. |
| TC-1009 | H | The update store is a fake, so reloading the same address in an older installed app and the set appearing afterwards are not proven. |
| TC-1010 | H | The address with exactly filename, message and description, its path and its title are asserted; that the real GitHub editor opens there with filled title and description and an empty content field needs GitHub and a signed-in person. |
| TC-1011 | A | Instructions and copy button are asserted, but the download is a mock (the injected downloadLesson); the share browser test never waits for a real download or checks the file. |
| TC-1012 | A | No test asserts that the description of the sync area ends in "in preparation"; button, reason, tooltip, host, port and missing QR code are asserted. |
| TC-1013 | A | The test asserts only the word "Sync" and the absence of "desktop app", not the sentence "Sync is not available yet." itself. |
| TC-1017 | A | The save call gets a fresh "-copy" ID, but listSets and saveUserSet are mocks; no test reads the existing set afterwards, in either storage mode. |
| TC-1019 | A | Storing the switch, the card after a reload (browser storage, value set directly) and the plan data in both modes are asserted separately; the budget line on the card is asserted by no test, and none goes from the switch to the card, least of all in server mode. |
| TC-1022 | A | Only the snapshot functions are tested (capture, clear, apply); no test sends the switch through an exported backup file and the real import, or sees the card afterwards. |
| TC-1024 | A | The deferred set is left out in both storage modes and on the card; that its lessons return to the plan after "Reactivate" is asserted by no test. |
| TC-1027 | A | Only the snapshot functions are tested (capture, clear, apply); no test sends the choice through an exported backup file and the real import. |
| TC-1028 | A | The proposal of both missions and its storage in both modes are asserted, but the mission tests mock loadDailyPlan and never check that the daily goal from the settings is passed to it; the mission "Learn 15 minutes" is never seen on the card. |
| TC-1032 | A | No browser test measures that Back (left) and Options (right) really sit on one line at phone width. |
| TC-1033 | A | Opening and closing are asserted, but no test checks that the arrow on the button changes with the state. |
| TC-1034 | A | The compact header is tested only with a placeholder block and the real block only at desktop width, so no test opens an adaptive lesson at phone width. |
| TC-1035 | H | The keyboard is only simulated in the tests, so the one-line layout and the input staying in view with a real phone keyboard are missing. |
| TC-1037 | H | The markup is asserted (one heading, panel title hidden from screen readers), but what VoiceOver really reads needs a person with an iPhone. |
| TC-1038 | A | Not asserted are closing by X or Escape, a started answer being kept and the counters staying unchanged; the exercise itself (ExerciseDispatcher) is mocked. |
| TC-1041 | A | The full-backup test mocks exportPortableBackup, the function that adds the three blocks, and no test opens the real files of both buttons and compares their blocks. |
| TC-1042 | H | The choice of the voice is asserted with a fake voice list, but hearing the real voice from the theory button needs a person. |
| TC-1043 | A | The theory and Read all tests mock useHasVoiceFor, so no test opens a lesson with a voice list that lacks its language and checks all three places together. |
| TC-1045 | A | Only the set staying in the list is asserted; opening and playing it and the unchanged progress and review cards are missing. |
| TC-1048 | A | Only the record of the notice in the backup is asserted; no test exports, wipes and imports a removed set and checks its lessons, its progress and the missing second notice. |
| TC-1049 | A | The unit test uses only the English fallback text and the parity test only proves that the keys exist and are filled, so no test shows the notice in German, Japanese or Greek. |
