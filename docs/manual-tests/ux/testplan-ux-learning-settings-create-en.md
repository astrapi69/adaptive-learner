# Testplan: Learning — Settings, Navigation, Summary, Create-Lesson — PRIO 4

- **PRIO**: 4
- **Issues**: #2956, #2959, #2962, #3122, #2961, #2479, #2757, #2496, #3125, #2125, #2654, #2655, #2656, #3356, #3839, #1672, #1681, #1685, #2755, #1745, #2510, #2522, #2992, #1946, #2036, #1927, #1949, #2353, #2355, #2356, #1740, #2519, #1919, #1967, #1970, #1971, #2061, #1989, #1860, #1741, #1721, #1730, #1716, #1929, #1724, #2384, #1674, #1756, #1852, #1887, #2817, #1895, #2508, #1911, #2095, #2817, #3002, #3012, #3007, #3006, #2904, #3001, #3081, #2985, #3092, #3339, #3355, #1888, #2992, #3387, #3389, #2511, #3072, #1763, #1764, #1644, #3075, #3364, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #3425, #3426, #3431, #4023, #4141
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | iPhone (iOS PWA/standalone) + desktop/Ubuntu |
| Version | Current `develop` or latest release |
| Content | Downloaded sets with progress, own lessons, sets with progress |
| Game mode | Must be activatable in Settings → Learning → Game mode (for some sections) |

## 2. Setup Before the First Test Case

1. Open the app.
2. Have at least one downloaded set with progress available.
3. Enable game mode in Settings → Learning → Game mode (if needed).

## 3. Test Cases

### TS-0039 Learning Tab: Five Areas (#2956)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0268 | Settings > Learning: the cards sit in five labelled areas, each with a small uppercase heading and a description line underneath, in this order: "Basics" (Who is learning, and in which languages.), "In the lesson" (How exercises behave while you answer.), "Reading aloud and dictation" (Voices, speed, microphone and pronunciation practice.), "After the lesson" (Review sessions, the lesson summary and retrying mistakes.), "Motivation and routine" (Game mode, feedback, daily missions and reminders.) | | | |
| TC-0269 | Basics | Learning profile, then Additional source languages | | |
| TC-0270 | In the lesson: Lesson mode, Hints, Interaction, then Preferred exercise direction and Matching exercise (Hints and Interaction come BEFORE direction and solve) | | | |
| TC-0271 | Reading aloud and dictation: only the "Voice" card; in a browser without Web Speech support (neither synthesis nor recognition) the whole area is absent, heading included, and "After the lesson" follows "In the lesson" directly | | | |
| TC-0272 | After the lesson: Review, Lesson summary, Retry errors. "Spaced repetition" is no longer a card of its own but the last block inside the "Review" card (under a divider, smaller heading): the interval schedule (correct answers in a row against days until the next review), the note on when an item counts as mastered, and the link to the learning method | | | |
| TC-0273 | Motivation and routine: Game Mode, Feedback, Daily Missions, Reminders (last card of the tab) | | | |
| TC-0274 | Phone (375 px wide): area headings and descriptions wrap, nothing scrolls horizontally; switching tabs and the ?tab=learning deep link work as before | | | |

### TS-0040 Game Mode: Summary Card + Details (#2959)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0275 | Settings > Learning > Game Mode: the card shows the "Playful lessons" switch, the game mode sounds and, below them, the status line "N of 7 extras on" (fresh state: "5 of 7") | | | |
| TC-0276 | "Game mode details" is collapsed by default (button with a chevron, the hint "Hearts, countdown, arcade, special rounds, tickets, bonus lessons, streak XP and mascot." underneath); unfolding shows the three blocks "Tension", "Arcade and rewards" and "XP and mascot" | | | |
| TC-0277 | Leave it unfolded and reload the page: the fold stays open; leave it collapsed and reload: it stays collapsed (both storage modes, localStorage) | | | |
| TC-0278 | Game mode OFF, details unfolded: every switch, every number input and the mascot buttons are greyed out; the notice "Turn on "Playful lessons" to change these options." sits at the top of the fold | | | |
| TC-0279 | Switch "Playful lessons" on: the notice disappears and the detail switches become usable without a reload; number inputs still follow their own switch (e.g. "Hearts per lesson" stays locked while "Hearts (lives)" is off); switching off again locks everything without a reload | | | |
| TC-0280 | Flip one detail switch (e.g. hearts on): the status line counts along immediately ("6 of 7 extras on") | | | |
| TC-0281 | Arcade notice page (/arcade with the arcade or game mode off): the link into the settings lands on the Learning tab's "Motivation and routine" area (chip active, area on screen, see #2961) | | | |

### TS-0041 Gamification in Area "Motivation and Routine" (#2962)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0282 | Settings > Learning > "Motivation and routine": the "Gamification" card (XP notifications, badge notifications, "View all badges", weekend mode, "Daily learning goal" with its progress ring, "Daily plan on the dashboard" and "New material in the plan", "Reset progress") is the LAST card of the tab, right behind "Reminders", set apart by a thicker divider with extra space above it | | | |
| TC-0283 | Settings > Plugins: the "Installed plugins" card (#3055) and, below it, the "Learning Repository" card; no Gamification card any more | | | |
| TC-0284 | Section bar, chip "Motivation and routine": the jump lands on the area heading, and the Gamification card belongs to the area (under the same heading) | | | |
| TC-0285 | "View all badges" still opens the badge gallery; "Reset progress" still asks twice; weekend mode persists (reload) - in both storage modes | | | |
| TC-0286 | Phone (375 px): the card and the divider wrap cleanly, nothing scrolls horizontally | | | |

### TS-0143 Daily Plan: Switch and "Start today's unit" (#3852)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1018 | New profile (switch never used), open the dashboard; then Settings > Learning > "Motivation and routine" | No "Daily plan" card on the dashboard; the switch "Daily plan on the dashboard" is off | | |
| TC-1019 | Turn the switch on, go to the dashboard, reload the page | The "Daily plan" card appears with the daily budget and the planned lessons and reviews, and stays after the reload - in both storage modes | | |
| TC-1020 | Leave a longer lesson midway (it then shows under "Continue learning"), keep a shorter started lesson open, click "Start today's unit" on the dashboard | The paused lesson opens, not the shorter one | | |
| TC-1021 | Daily goal at 5 minutes, only lessons longer than 5 minutes started | No "Start today's unit" button; the lessons are listed under "Does not fit today" | | |
| TC-1022 | Switch on, export a backup, clear the browser data, import the backup | The switch is on again and the card appears | | |
| TC-1023 | Switch on, daily goal 30 minutes, complete a lesson in a set, go to the dashboard | The next lesson of that set is in the daily plan (under "Does not fit today" when it is longer than the remaining budget) | | |
| TC-1024 | "Defer" the set from the previous step under Content, go to the dashboard | No lesson of that set is in the daily plan any more; after "Reactivate" it is back | | |
| TC-1025 | Switch off: no "New material in the plan" choice below the switch; turn the switch on | The "New material in the plan" choice appears with "Automatic: shortest items first" selected and the levels 25%, 50%, 75% | | |
| TC-1026 | Daily goal 10 minutes, many due reviews and one started lesson of about 5 minutes; set the choice to "Automatic", then to "50% new material", going to the dashboard each time | With "Automatic" the reviews fill the plan and the lesson is under "Does not fit today"; with 50% the lesson is in the plan beside fewer reviews | | |
| TC-1027 | Choose "75% new material", export a backup, clear the browser data, import the backup | The choice is at 75% again | | |
| TC-1028 | Daily plan on, daily goal 15 minutes, one started lesson of about 5 minutes; on a new day open the dashboard first | The daily missions follow the plan: "Complete a lesson" and "Learn 15 minutes" - in both storage modes | | |
| TC-1029 | As in the previous step, but with the mission count under Daily Missions at 1 | Only "Complete a lesson" | | |
| TC-1030 | Daily plan off, open the dashboard on a new day | The missions are drawn as before; the plan plays no part | | |
| TC-1031 | Daily plan off, open the dashboard (the day's missions are set), then turn the daily plan on and go to the dashboard | The day's missions stay as they are; from the next day on they follow the plan | | |

### TS-0042 Data Tab: Area Bar + Deep Link (#3122)

> Same mechanism as Learning Tab (#2961, #2966), over six Data Tab areas in fixed #1451 order.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0287 | Settings > Data: above the first area sits a row of chips "Sources", "Sync", "Offline content", "Backup and export", "Housekeeping", "Danger zone" (in this order, `settings-subnav-sources` … `settings-subnav-danger`). With no selection no chip is highlighted; every area carries a heading and a description, the cards below are unchanged (content repos and registry under Sources; cache and lesson size under Offline content; backup, identity, key vault, export under Backup; retention and orphaned data under Housekeeping; Delete everything as the last card, set apart) | | | |
| TC-0288 | Click the "Backup and export" chip: the page scrolls to the area, the heading sits clear of the header (desktop: clear of header AND bar), the chip is highlighted, the address ends in `?tab=data&section=backup`, the back button does NOT return to the previous chip | | | |
| TC-0289 | Phone (375 px): the chip row can be swiped sideways, no horizontal page scroll; the backup is one tap away instead of several screen heights of scrolling | | | |
| TC-0290 | Open the deep link `/settings?tab=data&section=danger` in a new tab: the Data tab is open, the danger zone on screen, its chip highlighted | | | |
| TC-0291 | Open `/settings?tab=data&section=review` (a Learning area): the Data tab opens at the top, no Data chip highlighted, no error | | | |
| TC-0292 | Jump from the AI tab "Export keys" / "Import keys" (#1183, #1765): still lands on the key vault inside "Backup and export"; the bar does not disturb the jump | | | |
| TC-0293 | With no selection scroll slowly: the highlighted chip follows the area whose heading is at the top of the screen; the address does NOT change | | | |
| TC-0294 | Both storage modes (API + Dexie): bar and deep link behave the same; in Dexie mode the "Sync" area shows the notice "Sync is not available yet." | | | |

### TS-0043 Learning Tab: Area Bar + Deep Link (#2961)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0295 | Settings > Learning: above the first area sits a row of chips "Basics", "In the lesson", "Reading aloud and dictation", "After the lesson", "Motivation and routine" (in this order; without Web Speech support the "Reading aloud and dictation" chip is absent). With no selection no chip is highlighted | | | |
| TC-0296 | Click the "After the lesson" chip: the page scrolls to the "After the lesson" area, the area heading sits clear of the header (desktop: clear of header AND bar), the chip is highlighted, the address ends in `?tab=learning&section=review`, and the browser back button does NOT return to the previous chip (no new history entry) | | | |
| TC-0297 | Desktop (>= 768 px): keep scrolling down - the bar stays visible right below the app header and covers no text. Phone (375 px): the bar scrolls away with the page, the chip row can be swiped sideways, nothing scrolls horizontally at page level | | | |
| TC-0298 | Open the deep link `/settings?tab=learning&section=motivation` in a new tab: the Learning tab is open, the "Motivation and routine" area on screen, its chip highlighted; on the phone the active chip is visible in the row (the row was scrolled to it) | | | |
| TC-0299 | Open `/settings?tab=learning&section=nonsense`: the tab opens at the top, no chip highlighted, no error | | | |
| TC-0300 | With an active area switch to another tab (e.g. Data): the address carries only `?tab=data`; back on Learning: no chip highlighted, no scroll movement | | | |
| TC-0301 | System setting "reduce motion" on: the jump happens without animation (instant), otherwise smoothly | | | |
| TC-0302 | With no selection scroll slowly through the tab (#2966): the highlighted chip follows the area whose heading is at the top of the screen (Basics -> In the lesson -> ... -> Motivation and routine); after a chip click the clicked chip stays highlighted until its area is on screen, then follows the scrolling again. The address does NOT change while scrolling | | | |
| TC-0303 | Heading hierarchy (#2966, screen reader / browser outline): on the Learning tab the area headings are h2 and the card titles inside are h3; on the other tabs the card titles stay h2 | | | |
| TC-0304 | Both storage modes (API + Dexie): bar and deep link behave the same | | | |

### TS-0044 Summary Counts Corrections (#2479)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0305 | Play a lesson with several wrong answers, then fix them in the end-of-lesson correction round. The score bar shows two segments: what was right on the first try (solid fill) and what was fixed after correcting (hatched), with a legend "N on the first try" / "N after correcting". | | | |
| TC-0306 | Stars, message and the "+N XP" follow the final state: fixing every mistake earns full stars and "Perfect score!", not "1 of 3 stars" / "Good start". The credited XP matches the number shown. | | | |
| TC-0307 | Without a correction round the bar stays a single solid segment (no empty second segment, no legend); stars + message unchanged. | | | |
| TC-0308 | Exam mode: the result does NOT follow the correction - an exam result is the first pass (single-segment bar, stars + XP unchanged). | | | |
| TC-0309 | Accessibility: the two bar segments are distinguishable without colour (hatch + legend) - check in BOTH light and dark themes. | | | |
| TC-0310 | iOS PWA/Standalone: same check on the icon added to the home screen (the report came from there). Bar, stars, message and XP show the final state after correction. | | | |

### TS-0045 "Why you missed these" shows the question (#2757)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0311 | Play a lesson with at least one wrongly answered element (explanations enabled in Settings > Learning). In the "Why you missed these" section, each answer comparison carries a "Question:" line above it showing what was asked (the exercise prompt, the sentence with "___" for cloze, the asked term for matching) - not just "Your answer" / "Correct". | | | |
| TC-0312 | Matching exercise with one wrong pair: the question shown is the asked term (the pair's left side), never an internal ID. | | | |
| TC-0313 | When the question cannot be resolved (e.g. the content was updated in the meantime), the entry renders as before without a question line - no error, no empty line. | | | |

### TS-0046 An Error Area, Collapsed (#2496)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0314 | Play a lesson with at least one mistake. On the summary the "Fix your mistakes (N)" section appears COLLAPSED: NO text field has focus, NO keyboard pops up (check on a phone - that was the report). The score stays visible. | | | |
| TC-0315 | Tap "Fix now" -> the section expands, the first correction drill (cloze) appears and NOW takes focus (the keyboard may open here - it is the user's deliberate action). | | | |
| TC-0316 | Inside the expanded section there is a secondary "Redo all exercises (N)" action -> goes to the error-replay page with the real failed exercises. | | | |
| TC-0317 | The "What's next?" cards no longer contain a separate "Retry errors" card (folded into the one section). Enter still activates the primary forward card (Next lesson / Adaptive / Review), never the collapsed mistakes section. | | | |
| TC-0318 | When every mistake is already corrected, the section shows a short success note ("All errors corrected!") instead of a drill. | | | |
| TC-0319 | #2570: only non-cloze-able mistakes (no cloze can be generated) - the section shows "Repeat your mistakes" DIRECTLY, with "These can't be practiced as a quick drill - redo the exercises instead." + the "Redo all exercises (N)" button. NO "Fix now" intermediate step that would only expand into nothing. | | | |
| TC-0320 | #2570 placement: the mistakes section sits BEFORE the "What's next?" cards (Next lesson / Adaptive / ...) in the default order, not after - fix your own mistakes first, then decide where to go next. Still freely reorderable via Settings. | | | |

### TS-0047 Correction Round: Result Stays, then Continue (#3125)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0321 | Finish a lesson with at least two mistakes, press "Fix now", fill the first blank CORRECTLY and check: the blank turns green, "All correct!" appears, below it the green success bar with "Continue". The round does NOT move on by itself (auto-advance in Settings > Learning off) | | | |
| TC-0322 | Press "Continue" (or Enter): now the next drill appears (counter "2 / N") | | | |
| TC-0323 | Fill a blank WRONGLY and check: the blank turns red, "0 of 1 correct", My answer / Solution stay visible, below them a plain "Continue" button; no auto-advance, not even with auto-advance on | | | |
| TC-0324 | Settings > Learning > auto-advance on, round again: after a CORRECT answer the success bar stays briefly (as in the lesson) and the round moves on by itself | | | |
| TC-0325 | After the last drill "Continue" leads to the completion note ("Correction round complete", N elements improved); the number matches the correct answers | | | |
| TC-0326 | Skipping stays possible at any time; the comparison with the previous run (#983) is unchanged | | | |

### TS-0048 New Exercise Types (since v2.2.0, visual + functional)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0327 | multiple_choice | Selection, feedback, SRS attempt | | |
| TC-0328 | matching solve toggle (#3140): after a not-fully-correct check the "My answers" / "Solve" toggle is there; on a fully-correct answer NO toggle appears - in the lesson only "Continue", in the review session and the endless, shuffle, adaptive and error-replay lessons only the graded columns | | | |
| TC-0329 | matching corrections view (#3186): after a not-fully-correct check there are three buttons "My answers" / "Corrections" / "Solve". "Corrections" is active (#3505). "My answers" shows your pairs exactly as you formed them (numbered, colour-coded pair badges), with NO grading: no green/red, no green pair colour either (#3261), no "Your answer" or "Correct answer" row (#3233). "Corrections" shows the graded grid (green/red, "Your answer") plus the correct answer under each mistake, "Solve" shows the solution. "Try again" and a new check start in "Corrections" again | | | |
| TC-0330 | matching corrections setting (#3186): Settings > Learning > card "Matching exercise" > "Corrections as a separate view" is on by default. Off: only two buttons "My answers" / "Solve", the correct answer sits directly under each mistake. Toggling applies at once to an open exercise. In exam mode (no toggle) the correct answer always sits directly under the mistake | | | |
| TC-0331 | ext:al-categorization: assign categories, readable resolution; after "Check answer" the verdict chips including the red correction category stay INSIDE their column (no bleeding into the neighbor column, #2771) - the correction sits on its own line under the item | | | |
| TC-0332 | ext:al-categorization solve toggle (#2772): after a not-fully-correct check, the "My answers" / "Solve" toggle appears next to the result line (like the pairs exercise). "Solve" shows every category with its correct items; items you had placed correctly yourself are tinted green with a check mark. "My answers" returns to the graded view, "Try again" resets to the interactive view. On a fully-correct answer NO toggle appears (only "Continue") | | | |
| TC-0333 | ext:al-error-correction: find + correct errors | | | |
| TC-0334 | ext:al-error-correction solve view (#2803): after a wrong check, the "My answer" / "Solution" toggle appears next to the result line (like pairs/categories). "Solution" renders the sentence as word tiles: the wrong word struck through in red with an X, the canonical correction right beside it in green with a check mark - you see WHERE in the sentence the error sat. "My answer" returns to the graded view (incl. the solution line); "Try again" resets to the interactive view. On a correct answer NO toggle appears | | | |
| TC-0335 | ext:al-reading-comprehension | Text + questions | | |
| TC-0336 | ext:al-reading-comprehension resolution (#2633): after "Check answers" the correct multiple-choice option is highlighted GREEN — with a check icon and a text badge, never by color alone. If you picked it yourself it reads "Correct"; if you picked wrong, the right option reads "Correct answer" (green, dashed border) and your own pick reads "Wrong" (red). For free-text questions the solution line renders in the green tint with a check instead of as grey body text. Same color language as the pairs (matching). Check across all 12 themes: the text stays readable on the tint. | | | |
| TC-0337 | ext:al-graded-quiz: grading + result display | | | |
| TC-0338 | ext:al-dictation (#1881): "Listen first" plays the clip, type the transcription; correct / near-miss ("Almost!") / wrong shows the solution; a lesson with `requires_extensions: ["ext:al-dictation@1"]` loads (not refused by the guard) | | | |
| TC-0339 | ext:al-image-description (#2095): the image is shown, type a free-text description; correct / near-miss ("Almost!") / wrong shows the solution; a lesson with `requires_extensions: ["ext:al-image-description@1"]` loads (not refused by the guard). An embedded image renders WITHOUT a network connection (offline-first); a lesson whose image is a remote `http(s)://` URL is refused by the guard. Read-aloud: the prompt gets a speaker button (the instruction is spoken, never the answer). a11y note: this type is visually gated by design (the answer IS the image description) — a screen reader hears a neutral image label, not the solution. | | | |
| TC-0340 | ext:al-speak-and-record (engine#68 idea 3): the sentence is read aloud via TTS (falls back to speech synthesis when no authored `audio` is present; with `audio` the authored clip plays instead); "Show text" reveals the sentence only after clicking; "Record" requests the microphone - test a REAL recording on a device with a microphone, the automated suite can only mock MediaRecorder. After recording: a playback player appears, "Done" becomes clickable. Re-recording overwrites the previous clip (no history). Revisiting the step replays the last saved clip automatically; a lesson with `requires_extensions: ["ext:al-speak-and-record@1"]` loads (not refused by the guard). Deliberately UNGRADED: no correct/incorrect state, no SRS row after completion (unlike every other exercise type). Microphone access denied yields a friendly error, no crash. No microphone present disables/hides the record button accordingly, no crash. | | | |
| TC-0341 | **Storage cap + eviction (#2841):** recordings are auto-evicted oldest-first once total storage crosses a cap - practically unreachable in normal use (~170 max-length recordings needed), so only the regression check applies here: the normal record flow (record -> playback -> re-record) keeps working unchanged. The eviction logic itself is covered by automated tests (`speech-recordings-dexie.test.ts`), not manually verified. If the "Your previous recording was removed…" message ever appears: no crash, "Record again" works normally and the message clears afterwards. | | | |
| TC-0342 | Listen-first audio (#1687): audio button on free_text + matching plays, grading unaffected | | | |
| TC-0343 | Parametric exercises (#3109, schema v1.14): a free_text exercise declaring `variables` shows CONCRETE numbers in its prompt (no `{{name}}` braces visible anywhere), a different draw on each fresh attempt of the same lesson; typing the exact computed answer is accepted, and a numeric answer close to it (within the authored tolerance) is ALSO accepted even when the text differs (e.g. "10.3" accepted for a computed "10" with tolerance 0.5) - a clearly wrong number is rejected. Revisiting an already-completed step shows the SAME numbers the learner originally saw, not a fresh draw. A lesson with NO `variables` (e.g. content teaching Jinja2 templating) keeps any literal `{{ ... }}` in its text untouched. | | | |
| TC-0344 | ext:al-ordering (#3110): steps shown as shuffled draggable tiles; tap a scrambled tile to place it, tap a placed tile to return it, drag (or the ◀ ▶ arrows / arrow keys) to reorder. Check accepts ONLY the exact authored order — one swap is wrong. Try again resets the placement; a lesson with `requires_extensions: ["ext:al-ordering@1"]` loads (not refused by the guard). | | | |
| TC-0345 | ext:al-ordering review (#3260): after Check, "Your answer" shows the submitted order, numbered, each step with a green check or a red X. A wrong answer adds the "Solution" below with the right order; a correct answer shows no solution. The wrong-answer line reads "Not quite - the order is not right yet." (no prompt to retry). Exam mode shows no breakdown. On a phone (narrow width) long steps stay readable and wrap. | | | |
| TC-0346 | ext:al-parsons (#3110): code lines shown as shuffled draggable tiles (monospace), same tap/drag reorder as ordering, PLUS a per-tile indent stepper (- / depth / +). Check requires BOTH the right sequence AND the right indent per line — a right sequence at the wrong depth is wrong. The indent stays with a tile when it is dragged elsewhere. Try again resets placement AND every indent back to 0; a lesson with `requires_extensions: ["ext:al-parsons@1"]` loads (not refused by the guard). | | | |
| TC-0347 | ext:al-parsons review (#3218): after Check, "Your answer" shows the submitted code at the chosen indent, each line with a green check or a red X; wrong lines name the reason ("Wrong position" or "Indent 0, expected 2"). A wrong answer adds the "Solution" below with the right order and indent; a correct answer shows no solution. Exam mode shows no breakdown. | | | |
| TC-0348 | ext:al-reading-comprehension passage (#3217): a passage with a fenced code block (```) shows the code on multiple lines, indented, in monospace and horizontally scrollable for long lines; paragraphs and single line breaks in the passage are kept. | | | |
| TC-0349 | ext:al-hotspot (#3110): an image with invisible clickable zones — click the right spot. Before Check, no zone outline or fill is visible (the answer is never revealed early). Check highlights the correct zone green; a wrong pick highlights red. Rect and circle zones both hit-test correctly, including a click right on a zone's edge. Try again clears the selection; a lesson with `requires_extensions: ["ext:al-hotspot@1"]` loads (not refused by the guard). | | | |
| TC-0350 | Extension-wizard authoring (#3110): in the Lesson Creator's extension-exercise editor, author one exercise of each new type — ordering (add/remove steps), parsons (type/paste code in the textarea; the line list preview reflects the derived indent), and hotspot (pick/upload an image, add a zone, set its shape + 0-100 coordinates, mark exactly one zone correct). Save is disabled with an inline hint until the payload is valid (e.g. fewer than 2 items, or zero/more-than-one correct hotspot zone). | | | |
| TC-0351 | Hotspot drag-to-draw zone canvas (#3110): once an image is picked, a "Draw a zone on the image" canvas appears above the numeric zone list. Choose Rectangle or Circle, then drag on the image — a dashed preview follows the drag and, on release, a new zone is added with the drawn position/size (visible immediately in the numeric fields below for fine-tuning). Dragging off the image and releasing there cancels the draw (no zone added). The existing zones render on the canvas too (the correct one visually distinct), so the whole layout is visible while drawing more. | | | |

### TS-0049 Set Rework – Second Run (#2125, EXP-051)

> Location: My Content (`/content?tab=my`), the three-dot menu of a set with
> status **Completed**. A new run keeps the first one for later analysis
> instead of overwriting or resetting it.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0352 | Mark a set **Completed** -> the three-dot menu shows **"Work through again"** (NOT present for active/deferred sets) | | | |
| TC-0353 | Click it -> a **simple** confirmation ("a new run starts from scratch, the previous one is kept"), with NO counted deletion figures | | | |
| TC-0354 | Confirm -> toast "A new run has started …", the set flips back to **Active**, no error, no data loss | | | |
| TC-0355 | Cancel -> nothing happens, the status stays Completed | | | |
| TC-0356 | After restarting, answer a previously-learned exercise wrong -> the review queue fills **fresh** (cold scheduling; the first run's cards do NOT appear as overdue) | | | |
| TC-0357 | Delete the set (with "delete progress") -> ALL of the set's runs are gone, no orphan rows | | | |
| TC-0358 | Check BOTH: desktop/server (API mode) AND iOS PWA / GitHub Pages (Dexie mode) - the flow must work in BOTH modes | | | |
| TC-0359 | Backup round-trip: Export -> wipe -> Import; the runs (incl. the completed first one) survive the import. An older backup with no run data imports as the implicit run 1 (no crash) | | | |

### TS-0050 Edit as Copy – Fork Downloaded Sets (#2654, EXP-046)

> Location: My Content (`/content`), the three-dot menu of a DOWNLOADED
> (foreign) set - not shown on your own "My Lessons" sets, which already
> have a direct "Edit".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0360 | Open a downloaded set -> the three-dot menu shows **"Edit as a copy"** as the FIRST entry | | | |
| TC-0361 | Click it -> a confirmation dialog: notes that the original stays unchanged and remains downloadable, PLUS the progress note ("A copy starts without learning progress …") | | | |
| TC-0362 | Cancel in the dialog -> nothing happens, no new set is created | | | |
| TC-0363 | Confirm -> toast "Saved as your own copy", the app switches automatically into the lesson editor, PRE-FILLED with the original's content | | | |
| TC-0364 | The new copy then shows up under "My Lessons"; the original stays unchanged among the downloaded sets with its status unchanged and remains downloadable | | | |
| TC-0365 | Edit the same source as a copy a second time -> the second copy gets its OWN, collision-free id (e.g. `...-copy-2`), never overwriting the first copy | | | |
| TC-0366 | Check BOTH: desktop/server (API mode) AND iOS PWA / GitHub Pages (Dexie mode) - the fork must work in BOTH modes | | | |

### TS-0051 Fork Provenance – "Own Edit" Badge + "Based on" Credit (#2655, EXP-046)

> Location: Import tab (`/content?tab=import`), "My Lessons" section - every
> forked copy (whether created via "Edit as a copy", "Import a lesson", or
> "Save as a copy" in the lesson editor).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0367 | Fork a downloaded set that has a visible author credit on one of its lessons (e.g. "Contributed by …") via "Edit as a copy" -> the new copy shows up under "My Lessons" WITH the **"Your edit"** badge next to its title | | | |
| TC-0368 | Below it, a compact **"Based on {author}"** line appears - hovering the line shows a tooltip stating that credits are self-declared and not verified (NO checkmark, NO "verified" badge) | | | |
| TC-0369 | Fork a set with NO author credit at all -> the "Your edit" badge still appears, but NO "Based on" line (nothing to credit) | | | |
| TC-0370 | A SELF-authored lesson under "My Lessons" that was never forked (no prior import/copy step) shows NEITHER the badge NOR a credit line | | | |
| TC-0371 | Same flow via "Import a lesson" (import a shared `.json` carrying an author credit) -> the same two indicators appear | | | |
| TC-0372 | Same flow via "Save as a copy" in the lesson editor (save an already-forked own lesson as a copy again) -> the new copy still carries the same "based on" credit (the chain does not grow unbounded) | | | |
| TC-0373 | Check BOTH: desktop/server (API mode) AND iOS PWA / GitHub Pages (Dexie mode) - the badge + credit line must appear in BOTH modes | | | |

### TS-0052 Share Wizard – Hint + Remove for Foreign Credits (#2656, EXP-046)

> Location: `ShareWizard` step 1, directly below the existing "Your name
> (optional)" block. Precondition for a visible foreign credit: a forked
> lesson carrying a "based on" credit (#2655) or an imported lesson whose
> `contributed_by` is already set before the wizard opens.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0374 | Share a self-authored, never-forked lesson -> NO foreign-credit hint appears (nothing to disclose) | | | |
| TC-0375 | Share a forked lesson with set-level attribution (#2655) -> the hint "This content credits {author}. Their name travels when you share, you can remove it." appears, WITH the name from the attribution | | | |
| TC-0376 | Share an imported lesson with `contributed_by` set but no set-level attribution -> the same hint, with the name from `contributed_by` | | | |
| TC-0377 | Share WITHOUT clicking "Remove credits" -> the foreign credit travels with the shared content (default behavior, now visible instead of silent) | | | |
| TC-0378 | Click "Remove credits" -> the button disappears, a "Credits removed." confirmation appears; sharing afterwards -> the name no longer appears in the shared content (the structural `variation_of` link stays untouched) | | | |
| TC-0379 | Enter your own name AND enable "Show name", WITHOUT removing the foreign credit -> YOUR OWN name wins in the shared content, the foreign-credit hint stays visible but gets overwritten on share (no double credit) | | | |
| TC-0380 | Check BOTH: desktop/server (API mode) AND iOS PWA / GitHub Pages (Dexie mode) - the hint + removal button must work in BOTH modes | | | |

### TS-0128 Share Wizard – Level for Sets That Don't Teach a Language (#3356)

> Where: Share wizard step 1, the "Level" select. A knowledge set is one
> with the same source and target language or with a knowledge domain
> (such as `knowledge`, `psychology`).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0934 | Share a knowledge set whose stored level is "none" -> the select shows "No level (not a language course)", no error, "Continue" is enabled (before: an estimated CEFR level) | | | |
| TC-0935 | For a knowledge set, choose "No level (not a language course)" -> no error, "Continue" stays enabled; for a language set the same entry still reads "Select a level…" and blocks "Continue" with "Choose a CEFR level (A1-C2)." | | | |

### TS-0141 Share Wizard – Lesson Content Never in GitHub Address (#3839)

> Where: share wizard step 4, without a GitHub token under Settings >
> Integrations. A small lesson of your own (one card, one theory step).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1010 | Press "Share": GitHub opens the file editor at the right path, title and description are filled in, the content field of the editor is empty; the address bar holds `filename`, `message` and `description`, but no `value` and no text from the lesson | | | |
| TC-1011 | The same action downloads the lesson file; the wizard shows the instructions for pasting the file's content and the button "Copy pull-request description" | | | |

### TS-0129 Progress report as Markdown/PDF in the UI language (#3426)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0938 | UI language French (or Japanese), Settings > Data > Export, download the progress report as Markdown: title, sections and table headers are in French (e.g. "Progression", "Projets"), not English | | | |
| TC-0939 | Same with the session detail and PDF (print dialog): roles, rating and step evaluations in the UI language | | | |
| TC-0940 | UI language German: the step names in the report match the app's (e.g. "Eingabe" instead of "Input") | | | |

### TS-0130 Translated control and screen-reader texts (#3425)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0941 | Lesson with a free-text exercise, type a wrong answer on purpose (leave out one word, swap another), screen reader on (VoiceOver / NVDA / TalkBack): the answer diff reads "Missing: <word>" and "You wrote <word>, expected <word>" in the UI language (German: "Fehlt:", "Geschrieben: ..., erwartet: ..."); visually the diff looks unchanged | | | |
| TC-0942 | Create lesson > Cards: the empty fields show "Word or phrase" and "Meaning" instead of "Bonjour" / "Guten Tag" | | | |
| TC-0943 | Anki page, edit a card: the type select offers "Basic" and "Cloze" (German: "Einfach", "Lückentext") | | | |
| TC-0944 | Learning path and the dashboard "Continue" card: the screen reader reads the stars as "2 of 3 stars" instead of "2/3" | | | |
| TC-0945 | Share wizard and "Share as repository": the screen reader names the X button "Close" in the UI language (German: "Schließen") | | | |

### TS-0131 Page title in the browser tab (#3431)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0946 | Click through Dashboard, Learning Path, Content, Settings and a lesson: the tab title reads "<page name> - Adaptive Learner" each time (e.g. "Settings - Adaptive Learner", "Lesson - Adaptive Learner"); the landing page shows only "Adaptive Learner" | | | |
| TC-0947 | Settings > General, UI language to German: the tab title switches to "Einstellungen - Adaptive Learner" without a reload | | | |
| TC-0948 | Browser history (long-press the back button): the entries carry different page names instead of one identical title | | | |

### TS-0053 Import/Export of Lessons/Sets (#1672 / #1681 / #1685 rating)

> Location: My Content (`/content?tab=my`) → "Import a lesson" modal +
> per-card "Export" / "Export as set"; accepts `.json` (a single lesson)
> + `.zip` (a whole set = `manifest.yaml` + `lessons/`).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0381 | Import a `.json` lesson: preview shows title · language · N lessons · M exercises BEFORE confirming. The language is the lesson's own (an es/de lesson shows ES), not EN across the board (#3395). | | | |
| TC-0382 | Import a `.zip` set: preview + correct lesson count | | | |
| TC-0383 | Name collision: three-way dialog appears (Overwrite / Import as copy / Cancel), NO silent overwrite; "Import as copy" creates a fresh id + "(copy)" title | | | |
| TC-0384 | **#2592 Overwrite carries the learning progress across:** create a set with your own lesson, answer one exercise wrongly (so an error/review row exists), export the set, correct ONE answer text in the exported file (e.g. a typo in `free_text.accept[0]`), re-import → collision dialog → "Overwrite". Expected: a toast "Carried over N review card(s)", and the error history still shows the row (with its old error count) under the NEW answer text — not as a fresh row and not gone. Before this fix the row was orphaned silently. | | | |
| TC-0385 | **#2592 an unresolvable case is reported, not silent:** same setup, but DELETE an exercise in the file (so positions shift) → "Overwrite". Expected: an info toast "… could not be confidently matched", no silent loss | | | |
| TC-0386 | **#2592 "Import as copy" is untouched:** same flow but choose "Import as copy" → the original keeps its progress AND review cards, the copy starts without either | | | |
| TC-0387 | Partial import (ZIP with broken lessons): valid ones import, warning "N lesson(s) skipped" is shown | | | |
| TC-0388 | Set with ONLY broken lessons | Clean error, no crash | | |
| TC-0389 | Size guard: a file > 5 MiB is refused BEFORE parsing with a friendly message; malformed JSON/ZIP names the reason, no crash | | | |
| TC-0390 | Round-trip: export a lesson → re-import → identical in My Content | | | |
| TC-0391 | Create-Lesson "Save as file": the save step offers a file download of the just-created lesson (canonical JSON) | | | |

### TS-0054 Create-Lesson Wizard (`/create-lesson`, v2.3.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0392 | **Step-1 order + template disclosure (#2755):** In step 1 the required **Title field comes first** (right under the heading, focused). The template picker behind it is a disclosure "Start from a template", **collapsed by default**; the collapsed row shows the current pick ("· Blank Lesson" is preselected). Opening it shows the four template cards plus "Knowledge lesson from text" and "Advanced exercise types"; picking a card marks it pressed and the collapsed row then shows the new pick. | | | |
| TC-0393 | **Book-text path (#1745):** Step 1 → open the template disclosure → the "Knowledge lesson from text" card (below the template grid) starts a 3-step flow (Metadata → Book text → Review); paste text + Generate → the AI rephrases theory in its own words + generates exercises; WITHOUT an AI key: friendly notice, no crash; "Next" only after a successful generation | | | |
| TC-0394 | **Exercise-type selection in the assistant (#2510):** In the book-text step, **above the textbook textarea** (between the file/sections area and the textarea, #2522) there is an "Exercise types" selector with three groups: **Standard types** (Matching, Free text, Cloze, Word tiles, Multiple choice) are pre-selected; **Extension types** (Categorization, Error correction, Reading comprehension, Graded quiz) are opt-in; **"Not generatable from text"** (Picture choice, Image description, Dictation) are greyed out/disabled with a one-line reason ("Images and audio cannot be generated from text … add later in the editor"). Doing nothing yields today's behaviour. Deselect all but one → the last one stays selected and the "At least one exercise type must stay selected." hint appears (not silent). An opted-in type is still selected on the next run (remembered). Generate → only the selected types come out; a selected type the text did not yield is listed by name under "These selected types did not come out of the text:" (not silently fewer). **iOS standalone (PWA, Dexie mode):** the selector costs little height (three compact, wrapping groups), is tappable, and the remembered selection survives a reload. **Accessible:** the greyed fields carry a label + `aria-describedby` to the reason. | | | |
| TC-0395 | **Order of the type selection (#2522):** The selector sits **above** the textbook textarea, not below it (see what was detected, choose the types, then paste). **iOS standalone (PWA, small device):** on opening the book-text step the textarea is reachable **without scrolling** - the selector does not push it below the fold; after pasting a chapter the user need not scroll back up to find the types. DOM order matches the visible order (no axe regression). | | | |
| TC-0396 | **Generate explanations in the assistant (#2992):** In the book-text step, right below the exercise-type selector, there is the checkbox "Generate explanations (shown after the answer)" with the cost hint. It is **unchecked** EVERY time the step opens (deliberately not remembered, it costs AI output). Generate unchecked → the produced exercises carry NO `explanation` field (the explanation field in the inline editor is empty). Generate checked → cloze, word-tiles, free-text, multiple-choice and error-correction exercises carry a Markdown explanation (rule, word for word, further examples; in the text's language), matching carries none; play the lesson and see the "Explanation" panel after an answer (#2991). Check both paths: a single pasted text AND a file upload with several sections (batch). | | | |
| TC-0397 | **Title required in the book-text path (#1946):** Step 1 WITHOUT a title → click the "Knowledge lesson from text" card → stays on step 1 with the friendly "A title is required." message (NOT the book-text step, NOT the raw schema error on save); with a title → the book-text step opens normally and saving succeeds | | | |
| TC-0398 | **[MOBILE] Title warning is scrolled into view (#2036):** iPhone / narrow viewport, step 1 WITHOUT a title, scroll down to the Next button (the title field is off-screen above) → press Next: the view scrolls to the title field, the field takes focus and is marked invalid (red border), and the "A title is required." message is in view (NO dead-end / no missing reaction). Applies to all three entries: Next (card path), the "Knowledge lesson from text" card (book) and the "Extensions" card (extension). Desktop regression: if the field is already visible there is no scroll jump | | | |
| TC-0399 | **File upload in the book-text step (#1927):** "Load from file (EPUB, DOCX, TXT, MD)" button above the text field; pick an EPUB → a section list appears (checkboxes, title + character count); Markdown file → split at headings; TXT without headings → one section; broken / oversized file (> 20 MiB) → clear error message, no crash; the rights hint mentions uploading | | | |
| TC-0400 | **DOCX upload (#1927, phase 2b):** a Word file with heading styles (including German Word, "Ueberschrift 1") → chapters are detected and offered as a list; a Word file WITHOUT heading styles (only bold-formatted "headings") → ONE whole-document section, the text still lands editable in the field; a broken .docx → clear error message, no crash | | | |
| TC-0401 | **Multi-select + exclusion heuristic + batch (#1949):** upload a file with several sections INCLUDING a preface / glossary / table of contents → typical non-learning-content sections are UNCHECKED by default, yet still visible and manually checkable (a hint line explains it); EXACTLY ONE section selected → the "Insert into text field" button fills the text field (with existing text: a "Replace" confirmation dialog), preview shown, then the normal single generation (regression); MULTIPLE sections selected → the "Generate N lessons" button starts batch generation with a progress indicator ("Generating lesson 2 of 5 …") → one lesson per section, order = document order (not selection order); Review shows "N lesson(s)" + the title list; Save → one set with N lessons; if a single generation fails, the others continue and the summary reports "X of N" + the failed sections; with no AI key → key hint, no batch | | | |
| TC-0402 | **AI exercise generation produces multiple_choice (#2353):** generate a knowledge lesson from text/book text (with an AI key) whose theory has clear factual questions with several answer options (e.g. "Which of these modules belong to X?") → the "Generated exercises" preview shows, at least occasionally, a **"Multiple choice"** chip alongside matching/cloze/free-text/word-tiles; the saved lesson plays the MC exercise (single-choice radios, or "select all that apply" checkboxes), feedback + SRS work like the other types. Regression: the other five types still get generated | | | |
| TC-0403 | **AI exercise generation produces text extensions (#2355):** generate a book-text lesson (with an AI key) from non-fiction whose theory suits extensions structurally (a longer passage with several follow-up questions, terms that group into categories, a statement with one wrong word) → the "Generated exercises" preview shows, occasionally, chips for **"Reading comprehension" / "Categorization" / "Error correction" / "Graded quiz"**; after saving, the lesson LOADS with no "unsupported extension" error (it declares `requires_extensions`) and the extension exercises play correctly in the lesson runner (passage + sub-questions, bucket sort, token fix, scored quiz with a pass threshold). IMPORTANT: at most ONE reading-comprehension and ONE graded quiz per lesson; the core types still dominate. Regression: a core-only lesson declares NO requires_extensions | | | |
| TC-0404 | **Book path no longer offers picture-choice + set type variety (#2356):** generate a multi-section book upload (several lessons) → NONE of the generated lessons contains a **picture-choice** exercise (the book path has no images, so the type is not offered at all instead of being dropped later); ACROSS the lessons of the set, more than four distinct exercise types appear (not just cloze/matching/free-text/word-tiles). Regression: the single book path and the set exercise-generation still produce valid lessons | | | |
| TC-0405 | **Edit a lesson (#1740):** My Content → an OWN lesson's card → pencil/Edit → wizard opens pre-filled; Review shows "Save changes" (overwrites the same id, progress kept) + "Save as a copy"; foreign-repo lessons show NO Edit; analysis lessons route to the import page. **#2201:** "Save as a copy" (and the import-collision "Import as copy") both show a note that a copy starts WITHOUT learning progress, while the original keeps its progress and review cards | | | |
| TC-0406 | **A review card survives an answer-text correction (#2519):** create/save an own lesson with a free_text exercise → practice it until a review card exists for that exercise (the review queue shows it) → edit the lesson, fix a typo in the accepted answer (e.g. "Merci" → "Merci !"), save. Expected: a toast "Carried over {N} review card(s) for the changed answer." appears, the review card survives (no silent loss of the error/SRS history). Applies to BOTH storage modes (API + Dexie) | | | |
| TC-0407 | **Reopen a plain (no-extension) lesson stays saveable (#1919):** create a lesson via Auto-generate (only the six CORE types, no extension exercise), Save locally → reopen via Edit → step to Review: the "Valid lesson structure" check is GREEN and "Save changes" works (previously it failed with "ext_payload must be object" in API/server mode) | | | |
| TC-0408 | **Edit a book-text lesson (#1967):** create a lesson via "Knowledge lesson from text" (the book-text path — theory + generated exercises, NO vocabulary cards), Save locally → reopen via "Edit lesson" → "Next" goes STRAIGHT to the exercise editor with the actually generated exercises (NOT the empty vocabulary-card editor, which previously blocked the Next button); the 3-step flow is Metadata → Exercises → Review; Review has NO "At least 4 cards" row and "Save changes" is enabled; after saving, theory + exercise steps are preserved. Regression: a normal card lesson (Vocabulary list) AND an extension lesson still open correctly for editing | | | |
| TC-0409 | **Edit a small book-text lesson (< 5 exercises) (#1970):** a book-text lesson whose generator produced only a few exercises (e.g. 4, because word-tiles/picture-choice/multiple-choice were skipped for lack of example sentences/images), Save locally → reopen via "Edit lesson" → ALL saved exercises are shown; "Next" is NOT blocked by "5 exercises needed" and "Save changes" is enabled (the minimum count is a create-time requirement, never re-imposed when editing an already-valid lesson); the misleading "word-tiles/picture-choice/multiple-choice produced no exercises" hint + the generate config do NOT appear in edit (no cards to generate from). IMPORTANT: opening Edit does NOT change the stored file (no auto-save); no exercises are lost | | | |
| TC-0410 | **Edit a multi-lesson set (lesson picker) (#1971):** a set that holds MORE THAN ONE lesson (e.g. a book-text upload with multi-section select → one lesson per section), reopen via "Edit lesson" → a **lesson picker** (dropdown of all lessons in the set) appears at the top; the first lesson is pre-selected with its exercises shown. Pick another lesson → its theory/exercises load (previously unreachable). With unsaved changes, switching prompts a confirm dialog ("Switch lesson?"). Edit one lesson + Save → only that lesson is replaced, the others survive, and the SET title/level/languages are NOT changed (not overwritten by the edited lesson's title). Regression: a set with a single lesson shows NO picker | | | |
| TC-0411 | **Switching lesson keeps the step (#2061):** open a multi-lesson set via "Edit lesson", navigate to **step 2 (exercises)** (exercise list visible) → pick a DIFFERENT lesson in the "Lesson in this set" dropdown → the wizard STAYS on step 2, only the exercise list switches to the chosen lesson (previously: it fell back to step 1 and "Next" had to be pressed again). Same on step 3 (review): the step is preserved. Edge cases: switching to a lesson with NO exercises shows an empty list with no crash and no fall-back; with unsaved changes the "Switch lesson?" confirm dialog still appears first. Verify on Desktop + iOS standalone | | | |
| TC-0412 | **Book reference survives editing (#1989):** create a lesson via the book-text wizard WITH the "book (optional)" fields filled in (title, author, URL, ISBN/ASIN) + Save → the lesson's "Vertiefe das Thema" section shows the book reference. Reopen via "Edit lesson", change something, Save → the book reference is STILL there (previously it vanished after the first edit). It survives across MULTIPLE edit cycles; "Save as a copy" also keeps the book reference. Regression: a lesson WITHOUT a book gets NO forced empty book object on edit | | | |
| TC-0413 | **Migrate legacy English prompts on edit (#1860):** open a pre-#1855 legacy lesson (exercise instructions hardcoded in English, e.g. "Match each word with its translation.") via "Edit a lesson" → the affected instructions appear in the UI language automatically + a subtle, dismissible notice at the top ("... automatically translated to your language"). ONLY for the EXACT old default: a prompt the user deliberately set differently (even if coincidentally English) stays unchanged. Leave the editor WITHOUT saving → the original in Dexie is unchanged (no silent write); only saving (overwrite / save-as-copy) persists the migrated version | | | |
| TC-0414 | **Combine lessons (#1741):** [E2E: `combine-lessons.spec.ts`] My Content → "Combine into a set" toggle → checkbox selection (own sets only) → "Combine" dialog: New set (title required) vs. add to an existing set; originals are kept; mixed languages/levels → non-blocking warning | | | |
| TC-0415 | **Same-language hint (#1721/#1730):** source == target shows a neutral hint, does NOT block "Next"; Save enables once the checklist passes | | | |
| TC-0416 | **Content-domain selector in Step 1 (#1716):** Step 1 shows a "Domain" field. Default "Language" → source/target languages + CEFR level are shown (as before). Choosing a knowledge domain (e.g. "Psychology", "Programming", "Knowledge") collapses the pair to a single "Content language" (source == target), the level gains a "No level" option, and a hint explains knowledge content. Changing the content language keeps source and target equal. Switching back to "Language" splits the pair again and restores the level to A1 (if it was "No level"). Save → the lesson carries the chosen domain (`domain: psychology` …); a language lesson carries NO `domain` field. Editing a saved knowledge lesson reopens with the right domain + content language | | | |
| TC-0417 | **Language-pair check row (#1929):** Review shows FOUR checklist rows for local save (title, "Language pair is valid", ≥4 cards, valid structure; the exercise and type minimums sit under "Needed for sharing" since #3389). "Language pair is valid" is green once BOTH source and target are supported codes — a same-language pair (de → de) is VALID (no "source != target" gate) | | | |
| TC-0418 | **Structure-check reason (#1724):** a failing "Valid lesson structure" check names a concrete reason, not just a ✗ | | | |
| TC-0419 | **Internal structure error (#2384):** when the "Valid lesson structure" check fails with an INTERNAL error (e.g. `(0 , T.default) is not a function`), the message explains it is a problem in the app, NOT the lesson, gives a reload/retry path and a "Report this problem" link — instead of framing the technical string as invalid user content | | | |
| TC-0420 | **Template titles (#1674/#1756):** template cards show readable titles (even offline) + a pressed/selected state | | | |
| TC-0421 | **Advanced exercise types / extension wizard (#1852, #1887, #2817):** Step 1 → the "Advanced exercise types" card starts a dedicated 3-step flow (author → review → save) with a non-blocking notice that these types are advanced. Step 2: "Add extension exercise" offers seven types — **categorization**, **error correction**, **reading comprehension**, **graded quiz**, **dictation**, **image description**, **speak & record**. Each opens the inline editor with type-specific fields; Save is disabled until the shipped validator passes (categorization: ≥2 named buckets with items; error correction: ≥2 words + a marked error + a correction; reading comprehension: a passage + ≥1 complete question; graded quiz: ≥1 question with positive points; dictation: a non-empty audio path + ≥1 accepted transcription; image description: a non-empty image + ≥1 accepted answer; speak & record: a non-empty sentence, the audio reference is optional — ungraded, no "convert to free text" path). Reading comprehension + graded quiz: per question toggle multiple-choice ⇄ free-text, MC options with a correct checkbox, graded quiz additionally points + partial credit + a pass threshold. Dictation (#1887): a typed `assets/audio/...` path (no upload in v1) + the accepted-transcriptions list. Review shows the count; "Save locally" → the saved lesson is **playable** (each type renders + is answerable); the set JSON carries `requires_extensions: ["ext:al-...@1"]` | | | |
| TC-0422 | **Dictation in the core type picker (#1895):** Main wizard (card-based), Step 3 "Generate exercises" → "Add exercise" opens the "Choose an exercise type" picker. Beside the six core types (Matching, Free text, Cloze, Word tiles, Picture choice, Multiple choice) a **seventh option "Dictation"** appears. Click → a dictation exercise is appended and opens straight in the **same** editor as the extension wizard (audio path + accepted transcriptions), gated by the **same** validator (empty audio path / no transcription → Save disabled; an incomplete dictation also blocks "Next" to Step 4). After saving: the stored lesson **carries `requires_extensions: ["ext:al-dictation@1"]`** (whether added via the core picker OR the extension wizard) and is playable. **Regression:** the existing extension-wizard path for dictation still works unchanged | | | |
| TC-0423 | **Extension types in the core picker (#2508):** Main wizard (card-based), Step 3 "Generate exercises" → "Add exercise" opens the "Choose an exercise type" picker. Below the standard types (six core types + Dictation) a second, labelled group **"Extension types"** now appears with Categorization, Error correction, Reading comprehension, Graded quiz, Image description and **Speak & record** (#2817; Dictation is **not** shown twice). Click one of these → an extension exercise is appended and opens straight in the extension editor. Image description is **selectable** here (the image is added in the editor). "Save locally" → the stored lesson carries `requires_extensions: ["ext:al-...@1"]` and is playable. **iOS standalone (PWA added to the home screen, Dexie mode):** the picker opens, both groups are visible and tappable, the chosen extension exercise is saved and renders after a reload. **Regression:** the separate extension wizard still works unchanged | | | |
| TC-0424 | **Dictation audio upload (#1911, Slice 3):** In the dictation editor (core picker OR extension wizard) the audio field shows an **"Upload audio"** button above a **"…assets/audio/clip.mp3"** path input. Click Upload → a file picker offers MP3/OGG/WAV. Pick a real clip → an inline **audio player + "Remove"** appear (the path box stays blank; the base64 blob is not shown), and the accept-transcriptions list still works. Save the lesson, play it: **"Listen first" plays the uploaded clip** in the lesson (both storage modes, no assets folder needed — the clip rides in the lesson JSON as a data URI, surviving export/import). **Remove** clears it. **Regression:** typing an `assets/audio/…` path still works as the alternative (no upload). **Errors:** a too-large file (> 2 MB) OR a wrong format (e.g. `.mp4`) shows a clear inline error and does not crash; nothing is stored | | | |
| TC-0425 | **Image-description authoring (#2095):** In the extension wizard pick **image description**. The editor shows an **"Upload image"** button (labelled "Image to describe", NOT "(optional)"), a visible size-budget hint ("compressed and embedded, max ~150 KB / 512 px, remote links not allowed"), and an **"Accepted answers"** list. Upload a real JPG/PNG/WebP → inline preview + "Remove" appear; the image is compressed to a data URI (no assets folder needed). Save is disabled until there is an image AND ≥1 accepted answer. Save the lesson, play it: the **image is shown**, type a description, correct / near-miss / wrong shows the solution. **Offline:** turn off the network and reload — the embedded image STILL renders (it rides in the lesson JSON, not a remote URL). **Errors:** an image that cannot be shrunk under the budget shows a clear inline error, nothing is stored. **iOS standalone (MANDATORY):** on an installed iOS PWA, author an image-description lesson with an uploaded photo, Export the backup (`.alb`), reinstall/wipe, Import → open the lesson: the image + accepted answers are intact and the image displays with no network (proves the embedded image survives the iOS IndexedDB + backup round-trip, the known eviction-risk surface) | | | |
| TC-0426 | **Speak & record authoring (#2817):** In the extension wizard (Step 1 → "Advanced exercise types") OR the core picker (Step 3, second group "Extension types") pick **"Speak & record"**. The editor shows a text field **"Sentence to speak"** and, below it, the (reused) audio field from the dictation editor ("Upload audio" + a typed path, both optional). Save is disabled while the sentence is empty; saving **with no audio at all is allowed** (the exercise is deliberately ungraded — no "convert"/type-conversion control appears, unlike dictation/image description). Save the lesson, open it in the viewer: the lesson loads **without `E-EXT-UNSUPPORTED`**, the renderer appears (a speaker button reads the sentence aloud, "Show text" reveals it, a record control lets the learner record themselves). With an uploaded reference clip: the player plays that clip instead of on-device TTS. The saved lesson carries `requires_extensions: ["ext:al-speak-and-record@1"]`. **Regression:** dictation + image description still work unchanged, including their "→ free text" conversion control (only speak & record omits it, by design) | | | |
| TC-0427 | **Keyboard pre-reveal (#3002, touch devices only):** in a lesson, tap a free-text or cloze field sitting in the LOWER half of the screen. On focus the page IMMEDIATELY scrolls the field into the upper third (the app's own scroll, no whole-layout jump), the keyboard opens below it, the field stays visible. Then: tap other elements while the field keeps focus - taps land on the visible target (no 1-2 line offset, the #1569 core). A field already sitting HIGH is NOT moved on focus; checkboxes/radios/dropdowns trigger no scroll. Desktop (mouse): no scroll on focus | | | |
| TC-0428 | **Tab bars stay on one line on phones (#3012):** on a real phone in portrait, open **Content**, **Progress** and **Dashboard** in turn. Each tab bar sits on **one** line, no label is clipped or squeezed, every tab is at least 44px tall to tap. Before this, the Content bar wrapped onto two lines on narrow phones (375px and below) unnoticed. **Tablet/desktop comparison:** there the tabs are set larger and padded wider than on the phone; the switch is at 640px window width (shrink the desktop window and watch it flip). **Selection and keyboard:** exactly one tab is marked active, Tab reaches every tab, Enter switches it, the address carries the tab (`?tab=`). **iOS standalone:** launched from the home screen the same holds; after rotating to landscape and back the bar stays on one line and does not jump. | | | |
| TC-0429 | **Create button in "My Lessons" (#3007):** Precondition: at least one own lesson exists (otherwise the section is not shown at all). Open Content → Import → in the **My Lessons** section head, next to "Combine into a set", there is a **"Create New Lesson"** button. Click → the lesson wizard opens. The button stays visible while the combine multi-select mode is active. On a phone: both head buttons are at least 44px tall and wrap cleanly, the heading stays readable. **iOS standalone:** launched from the home screen the button behaves the same, the wizard opens in the same view without browser chrome. | | | |
| TC-0430 | **"Create" tab in the content hub (#3006):** open `/content` → the tab bar shows **four** tabs: Discover, My content, Import, **Create**. Click Create → the lesson wizard appears in the tab, the address reads `/content?tab=create`. **Old address:** open `/create-lesson` directly → it redirects to `/content?tab=create` and the wizard is there (no 404, no duplicated page). **The edit deep link stays standalone:** choose "Edit" on one of your own lessons → `/create-lesson/edit/...` opens the pre-filled wizard as its own page, NOT inside the tab. **Other entry points:** the "Create new lesson" button on the Dashboard and the link in Discover still reach the wizard. **In the Import tab** the "Create new lesson" button is gone (the tab replaces it); the four remaining actions (Import lesson, Import chat, Anki export, Learning path) are unchanged. **Order:** Settings → General → content tab order lists Create as well and can move it; the new order applies without a reload. Anyone who had set a custom order before this version finds Create at the end of the list, the other three unchanged. **Phone (#3006 on the bar from #3012):** on a real phone in portrait, check whether the four tabs fit on ONE line. Measured in the container (Chromium, German labels) they need 337.1px with the compact bar and fit from 375px device width up; without it they needed 451.7px and fitted on no phone at all. On a very narrow device (320px, first-generation iPhone SE) the bar still wraps onto two lines - that is the defined fallback, not a defect. If it wraps on a device at 375px or wider, REPORT it: the measurement then does not hold, and the remedy is a separate decision. **iOS standalone:** launch the app from the home screen (no browser chrome), open `/content` → the same tab bar, clicking Create switches the tab without a page change, and the back gesture does not leave the app. Then remove the app from the app switcher and relaunch → the last selected tab is not "frozen"; `/content` starts on the first configured tab again. | | | |
| TC-0431 | **Header updates badge (#2904):** an installed content set has a newer version (e.g. tap "Update available" on a set in the content browser OR bump the set's manifest version in the test repo). Reload/reopen the app: **without** visiting `/content`, a header badge ("N updates") appears next to the reviews badge, linking to `/content?tab=my`. Click → lands on the **My content** tab (#2998: regardless of the tab order configured under Settings → General, even when Import or Discover comes first), the affected set shows **"Update available"** in its row (matches the badge's count). **Apply all (#3001):** press the header button **"Refresh"** (`content-refresh`) → the list is reloaded AND every set showing "Update available" is updated one after the other; the button stays disabled until the run is over, then ONE summary toast "N sets updated." (no per-set toast). With nothing pending: toast "All sets are up to date.", no download. A breaking update (#2128, progress affected) is NOT applied by the bulk run: info toast "Held back because your progress would be affected: <set title>. Confirm each update with the set's Update button." (#3081: names EVERY held set by title, several separated by commas, and stays until dismissed via its X), the set keeps "Update available" and is confirmed individually via its row button. **List view (#3081):** in the list view (toggle at the top right of the list) the set's row shows the "Update available" marker and a download-icon button (`content-list-set-<id>-update-button`, tooltip "Update"); on a phone (below 640 px) marker and button drop as one group to their own line under the title (right-aligned, #3092), the title keeps the width it has without an update; a click opens the same #2128 guard dialog as the card button for a breaking update, otherwise the update is applied directly; up-to-date sets show neither marker nor button. **After applying (#2985):** apply the update(s) on `/content` (header button, row button, or sync the repo source) → the badge's count drops **immediately, without a reload**; once every update is applied the badge disappears (held breaking updates keep counting until decided manually - that is correct). **No update available:** the badge does **not** appear (no empty pill in the header). **Error tolerance:** turn off the network at app launch → no crash, no error toast, the header renders normally (the badge simply stays hidden — it is supplementary chrome, never a blocking load state) | | | |
| TC-0432 | **Multiple-choice single/multi mode control (#1888):** [E2E: `mc-single-multi-toggle.spec.ts`] In the MC inline editor (Step 3, `ExerciseEditor`) the mode control ("How many answers are correct?") is a segmented control **at the very top, before the first option row**. A new MC exercise (AI-generated OR manually added) defaults to **"Allow one answer"**, option markers are radios (exactly one correct). Switching to **"Allow multiple answers"** → markers become checkboxes, two correct are possible, and the saved exercise is **playable** with multi-select. Switching back to "Allow one answer" → pruned to exactly one correct. An existing MC exercise with a set `multiple` value opens **unchanged** in its original state. | | | |
| TC-0433 | **Explanation in the inline editor (#2992):** In the inline editor of every exercise (Step 3, `ExerciseEditor` AND `ExtensionExerciseEditor`), below the type-specific fields, there is the Markdown textarea **"Explanation after the answer (optional, Markdown)"** with a hint line and the counter "n / 2000 characters". While the field is empty an **"Insert template"** button is offered: one click fills in the skeleton (**Rule**, **Word for word**, **Further examples**, **Typical mistake**) and the button disappears. Type a text, save, reopen the row → the text is there (trimmed); save the lesson and play it → after the answer the "Explanation" panel shows the rendered Markdown (#2991). Clear the field completely and save → the saved exercise carries NO `explanation` field (no empty string in the JSON). More than 2000 characters cannot be typed (maxlength); a loaded exercise with a longer explanation shows "The explanation is too long …" and Save stays disabled until it is shortened. | | | |
| TC-1064 | **Preview beside the exercise editor, desktop (#4141):** Desktop browser, window at least 1024 px wide. Step 3 (exercises) of a new or edited lesson → "Edit" on a core exercise (e.g. free text or multiple choice) → the fields stand on the left, the **Preview** on the right shows the exercise as the learner sees it. Change the question → after a short moment the preview shows the new question, and the cursor stays in the editor: type on after the pause, the text still lands in the question (#4278). Clear the question → instead of the exercise, "The preview appears once the exercise fields are complete." shows. Answer in the preview and reveal a hint → there is feedback, but the XP in the header stays the same and nothing new appears in review. Save and Cancel stand below both columns. | | | |
| TC-1065 | **[MOBILE] Editor/Preview switch (#4141):** iPhone or narrow viewport (below 1024 px). Edit the same exercise → above the fields stand the buttons **Editor** and **Preview**, Editor is selected. Tap **Preview** → the fields disappear, the exercise shows. Back to **Editor** → the fields still show the changes typed before (nothing was lost). The buttons are easy to tap (at least 44 px tall). | | | |
| TC-1068 | **Choose how a cloze is answered (#3927):** Step 3 (exercises) → "Add exercise" → Cloze. Below the answers stands "How do learners answer?" with Type, Pick an option and Word bank; Type is selected. "Pick an option": Save needs at least one wrong answer. "Word bank": Save works without one. Enter an accepted answer as a wrong one too → a message, Save is blocked. Switch between the forms → the wrong answers are kept. Save the lesson and play it → the exercise appears in the chosen form. On a phone: the three buttons are easy to hit. | | | |
| TC-1069 | **[MOBILE] Choosing an option does not move the page (#4320):** Scroll down in Settings > General and tap several themes; then, in the lesson wizard, switch a multiple-choice exercise between "Allow one answer" and "Allow multiple answers". The header stays reachable, no empty area appears at the bottom, and the page keeps scrolling normally. | | | |
| TC-0926 | **Inline editor follows the engine's rules (#3387):** In the inline editor (step 3), reduce a matching to **one** complete pair → Save is enabled and the exercise is saved with that one pair. With no complete pair Save stays blocked with "Add at least one complete pair". Repeat a left term in another case (`un` / `UN`) → blocked with the note that each term may appear only once. A cloze in "choice" mode without a distractor → blocked with "A choice gap needs at least one distractor". Open a forked set with a `from_cards` matching (e.g. `psych-rhetorik`, lesson 1) and edit that exercise → Save is enabled (it used to stay blocked). In every case: what the editor lets you save also saves as a lesson. | | | |
| TC-0928 | **Local save checks validity, sharing the engine's minimums (#3389):** New lesson with 5 cards; in step 3 generate or keep only **one** matching → the hint reads "Sharing needs at least 5 exercises" and "Next" is enabled. With zero exercises "Next" blocks with "Generate at least one exercise to continue." Step 4 lists three rows under "Needed for sharing" (at least 5 exercises, at least 2 exercise types, every exercise has enough answers or pairs). "Save locally" is enabled, "Save and share" disabled. With the generator (matching + free text, 10 exercises) the third row is red while a free-text exercise has only one accepted answer; after a second answer on each it turns green and "Save and share" is enabled. Clicking it opens My content with the share wizard for exactly this lesson (#3660), which reports no minimum. Editing a saved lesson shows no share rows. | | | |
| TC-0434 | **Convert exercise type -> free text (EXP-050 Stage 1, #2511):** In the inline editor (Step 3, `ExerciseEditor`) of a **Word tiles** or **Multiple choice** exercise, a **"Exercise type"** select at the top lists the current type plus **"Free text"**. Switching to "Free text": the fields change to the free-text editor with the **accepted answer pre-filled** (word tiles: the joined tile sentence; MC: the correct option, wrong options move into the distractors). Save and play it as a free-text exercise. For other exercise types (free text, matching, cloze, picture choice) **no** select appears. Expectation: the converted exercise keeps the learner's progress (same answer key), and Cancel discards the conversion. | | | |
| TC-0435 | **Convert an extension exercise -> free text (EXP-050 Stage 1, #2511):** **Edit an existing lesson that contains a Dictation or Image-description exercise** (not the "add extension exercises" flow). In that row's inline editor the same **"Exercise type"** select offers **"Free text"**. Switching to "Free text": the editor **swaps to the free-text editor** with the accepted transcriptions/answers **pre-filled** as accepted answers (the audio/image is dropped). Save -> the lesson now holds a free-text exercise. **Cancel** after switching **restores the original dictation / image-description exercise**. Note: the "add extension exercises" flow (`ExtensionSteps`) does **not** show the select (a core type is not valid there). | | | |
| TC-0436 | **Convert error-correction + cloze -> free text (EXP-050 Stage 2, #2511):** While editing an existing lesson: - An **error-correction** exercise (`ext:al-error-correction`) shows the same "Exercise type" select; choosing "Free text" pre-fills the accepted correction, **no prompt** (key-preserving). - A **cloze** (select/type mode) with **exactly one blank**: choosing "Free text" pre-fills, **no prompt**. - A **cloze with several blanks**: choosing "Free text" pops a **confirmation dialog** ("Convert exercise type?", danger style) because only the first answer is kept and the review history for the others is not carried over. **Confirm** converts (first blank as the free-text answer); **Cancel** leaves the cloze unchanged. - A **multiselect cloze** shows **no** select (not offered). | | | |
| TC-0437 | **Convert free text -> multiple choice / cloze (EXP-050 Stage 3, #2511):** While editing an existing lesson, open a **free-text** exercise. The "Exercise type" select now offers **"Multiple choice"** and **"Cloze"**. - **-> Multiple choice:** the accepted answer becomes the **correct option**; if the free-text exercise has distractors they fill the wrong options (valid right away). Without distractors, **one empty option** remains and **Save is blocked** until a second, distinct option is added (the validator hint shows). No prompt (key-preserving). - **-> Cloze:** produces a one-blank cloze (`___`) with the answer in the blank, valid immediately; expand the sentence around the blank and save. - Expectation: `id`/`stable_id` unchanged, progress preserved (same answer key). | | | |
| TC-0438 | **Convert graded quiz <-> reading comprehension (EXP-050 Stage 3b, #2511):** While editing an existing lesson (a row in the `ExerciseGenerator`, not the "add extension exercises" flow): - **Graded quiz -> Reading comprehension:** pick "Reading comprehension" in the "Exercise type" select -> the editor **stays the extension editor**, the questions carry over, but the **passage is empty** and **Save is blocked** until you type one. (Per-question points are dropped.) - **Reading comprehension -> Graded quiz:** pick "Graded quiz" -> the passage is dropped, each question gets **1 point** (valid at once), pass threshold 60%. - Edge: if a multiple-choice question has **several correct** options, the danger confirmation dialog appears (key moves); otherwise no prompt. | | | |
| TC-0439 | **Suggest empty fields after a conversion with AI (EXP-050 Stage 4, #2511):** After a conversion (Stage 3), fill the now-empty target field via AI. The button appears **only while the field is empty** (for multiple choice: while fewer than three wrong options exist). - **Multiple choice -> "Suggest wrong answers with AI":** the correct answer is left untouched; the AI fills the missing wrong options. Options already typed and the correct answer are **never overwritten**. Suggestions equal to the answer, too short, or duplicates are dropped ("rather one fewer"); if nothing survives, a hint to add a wrong answer by hand appears. - **Cloze -> "Suggest a sentence with AI":** only while the sentence is still the bare `___` placeholder -> the AI returns an example sentence with the answer shown as `___`. The button then disappears. - **Reading comprehension -> "Suggest a passage with AI":** only with an empty passage and at least one question -> the AI writes a passage for the questions. - **Without your own AI key (BYOK):** the button is greyed but tappable; tap/focus shows a hint linking to **AI settings** and fires **no** AI request. - Each button carries a note that these are AI drafts to review and edit before saving. (Visual check: desktop + mobile.) | | | |
| TC-0440 | **Annotate token roles (#3072):** In step 2 add a card (front "der Hund in dem Garten", back "the dog in the garden"), then open "Edit" on its row. Below the image field sits "Token roles (optional)". Check in order: (a) type a word that does NOT appear in the front exactly like that (e.g. "Katze") -> "Add role" stays disabled and the message below says the word does not appear. Same for the wrong casing ("der" when the front starts with "Der"). (b) Type the word exactly as it appears, pick a role in the select, "Add role" -> the row appears with word and role name. (c) Add the same word again -> the message says it is already annotated. (d) The select offers EXACTLY seven roles (article, noun, verb, adjective, preposition, gender marker, tense marker) and no free-text field. (e) Save, reopen the card for editing -> the annotations are still there. (f) Phone width (below 769 px, #3087): the add-row stacks (word field full width, select full width, "Add role" below), nothing overflows the card; from tablet width up it stays one line and the word field fills the remaining space. | | | |
| TC-0441 | **Suggest roles (#3072):** In the same row click "Suggest roles". On a German front carrying articles and prepositions the list fills ("der Hund in dem Garten" gives der = article, in = preposition, dem = article). Nouns and verbs are NOT suggested, which is deliberate. On a front without such words (e.g. "Hund läuft") the hint appears saying no word was recognised and the list stays empty. Below the list the note says suggestions are guesses and every row wants checking. | | | |
| TC-1017 | New lesson with colliding set ID (#4023) | My Content → "Create new lesson": choose a title whose title-derived set ID already belongs to an own set (e.g. two non-Latin titles that used to yield the same ID) → "Save locally". Expectation: a fresh, non-colliding ID is assigned (e.g. "...-copy"); the existing set is NOT replaced and stays unchanged. Applies to both storage modes (API + Dexie). | | |

### TS-0055 Card Image Upload (#1763 / #1764) [E2E: `card-image-upload.spec.ts`]

> Location: Create-Lesson Step 2 (card editor), in the add-card form +
> each card row (`CardImageField`).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0442 | "Image (optional)" field with an "Upload image" button; after upload a 64x64 preview + "Remove" | | | |
| TC-0443 | Only JPEG / PNG / WebP accepted; other type → inline error (role=alert), no crash | | | |
| TC-0444 | Large file is downscaled (≤512px edge, ~150 KiB cap); undecodable file → error instead of crash | | | |
| TC-0445 | "Advanced: use an asset path" keeps the manual `img/…png` field (for repo-published sets) | | | |
| TC-0446 | Round-trip: a card with an uploaded image → export → re-import → image preserved | | | |
| TC-0447 | Known limitation: uploaded data-URI images are NOT yet rendered in a played picture_choice exercise (engine `src` cap) | | | |

### TS-0056 Lesson Player UX (v2.3.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0448 | Pause button now lives in the sticky footer (#1644), pausing works from there | | | |
| TC-0449 | Position before the first exercise (#3075): open a lesson, page through two theory steps only, answer NO exercise, reload the page -> the resume dialog appears and "Continue" lands on the step that was open (before: restart at step 1 without a dialog) | | | |
| TC-0450 | Pause button before the first exercise (#3075): as above, then press the pause button in the footer -> the Continue/Pause/Abandon dialog appears (before: left the lesson silently); "Pause" -> the lesson is listed on the dashboard under "Paused lessons" | | | |
| TC-0919 | Without a learner profile (#3364): in a private window without onboarding, open a lesson -> at the top a notice says a learner profile is needed to save progress, with the link "Create a learner profile" leading to onboarding; with a profile the notice is absent | | | |
| TC-0451 | Leaving through the app navigation (#3075): answer one exercise, then move two theory steps further, then leave through the menu (hamburger -> "Settings"), the logo or the browser's back button -> the lesson is listed under "Paused lessons"; "Resume" there opens the resume dialog and lands on the theory step you were on (not on the exercise before it); on the phone the same through the menu drawer [E2E: `lesson-pause-position.spec.ts`] | | | |
| TC-0917 | Switching apps mid-lesson (#3361): answer one exercise, lock the phone or switch to another app or tab and come back -> NO "Resume lesson?" dialog, the lesson goes on at the same step; afterwards the Dashboard does not list it under "Paused lessons" | | | |
| TC-0918 | "Start over" in the resume dialog (#3361): open a paused lesson, press "Start over" -> the question "Start over from the beginning?" appears; "Back to options" returns to the choice and nothing is reset; press "Start over" again and "Start over" in the question -> the lesson begins at step 1 | | | |
| TC-0930 | Going back behind an exercise (#3365): play a lesson past its second exercise, press "Back" to a theory step before it and leave the lesson through the logo -> on the dashboard, in the "Continue learning" card, press "Resume", then "Resume" in the dialog -> the lesson opens exactly that theory step (before: the step after the last exercise) | | | |
| TC-0452 | Auto-advance + "Back" (#1921): with "Advance automatically" (Settings -> Learning) ON, answer an exercise correctly so the app jumps to the next step by itself -> then click "Back": the previous (already-solved) exercise STAYS and does NOT jump forward again; the "Continue" button is still clickable | | | |
| TC-0453 | Title area slimmed down, no more in-lesson description (#1635) | | | |
| TC-0454 | Lesson summary shows only ONE favorite button (#1649) [E2E: `lesson-summary-favorite.spec.ts`] | | | |
| TC-0455 | Skip-to-content link visible when tabbing from the top (#1727, a11y) | | | |
| TC-0456 | **[MOBILE/VoiceOver, non-blocking] Select fields are announced with a name (#2037):** turn on iOS VoiceOver, open `/create-lesson` step 1 and swipe across the select fields (domain, language(s), level): VoiceOver announces the VISIBLE label plus the chosen value for each (e.g. "Level, A1, combo box") - NOT just the value, and not an unnamed "button". Same in the Share wizard and the chat-import language pickers. Automated coverage via axe (`select-a11y.spec.ts`); this item is the real-screen-reader cross-check in the next iOS session | | | |

### TS-0057 Invalid lesson: friendly error message (#1808 / #1824)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0457 | German umlaut cards (`währung`, `präsenz`) load correctly (the app accepts unicode-lowercase card ids/tags, #1808) | | | |
| TC-0458 | An actually broken lesson shows OUTSIDE Developer Mode a friendly message ("… invalid or corrupted data … contact the author"), NOT the raw error dump (#1824) | | | |
| TC-0459 | With Developer Mode ON (Settings): the technical detail text is appended again | | | |

### TS-0058 Diagnosis Probe: Settings Switch + Protocol (#2782)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0460 | Settings > Diagnostics & Support: enable the "Tap & viewport probe" toggle - the measurement bar appears IMMEDIATELY at the top (no reload); disabling removes it immediately | | | |
| TC-0461 | With the probe on: tap anywhere, then "Copy protocol" in Settings - the clipboard holds the entry (a line with `tap` and `deltaY=`); the counter next to it shows > 0 recorded events | | | |
| TC-0462 | Reload the page: the counter is preserved (the protocol survives reloads); "Clear protocol" resets it to 0 | | | |
| TC-0463 | Appending `?vvdiag=1` to the URL enables the same probe; the Settings toggle then shows ON (one shared flag) | | | |
| TC-0464 | "Show measurement bar" OFF: the bar disappears immediately and the header/menu are reachable again - but new taps still raise the protocol counter (recording continues invisibly, #2785) | | | |

### TS-0059 AI Check: Adopt Suggestions (AIV-07, #3060)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0465 | Browser mode with a configured AI key, an own lesson (Content > My content) with a deliberate mistake on a card (e.g. "casa" instead of "la casa"); run "Check with AI": the report lists the card and the footer carries the "Apply suggestions" button | | | |
| TC-0466 | "Apply suggestions": a table with lesson, card, field, "Current" and "Suggestion", every row ticked; below it the number of findings without an applicable value (if any); the confirm button counts "N fields in M cards" | | | |
| TC-0467 | Untick one row, confirm: only the ticked fields change (open the lesson or check in the editor), the set's title, languages, level and description stay; toast "N fields applied"; the lesson's progress is kept | | | |
| TC-0468 | In the result, "Undo the last apply": the fields carry the old value again, toast "Apply undone."; the undo button disappears | | | |
| TC-0469 | Close the dialog and open "Check with AI" again: no cached report any more, the cost estimate shows (the report was dropped after the apply) | | | |
| TC-0470 | Downloaded set (not your own): "Apply suggestions" is disabled with the tooltip "Only for your own lessons." | | | |

### TS-0060 Settings > Plugins: Installed Plugins (#3055)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0471 | Desktop app (API mode), Settings > Plugins: at the top the "Installed plugins" card with one row per loaded plugin, sorted by name: name, version, source ("Package") and the activation time formatted in the app language; below it the unchanged "Learning Repository" card | | | |
| TC-0472 | Right after opening, "Reading plugins…" shows briefly, then the list; with the backend running there is no error and no toast | | | |
| TC-0473 | Stop the backend, reload the tab: the card shows the line "Could not read the plugin status: …" and a toast carries the same message; the "Learning Repository" card stays visible | | | |
| TC-0474 | Browser mode (GitHub Pages / Dexie): the card stays visible with the notice "Only available with the desktop app."; DevTools > Network shows no request to /api/plugins/health | | | |
| TC-0936 | "Learning Repository" card, fresh install: the "Repositories directory" field is empty, below it reads "Leave empty for the default: repos in the data directory (see About)", no fixed Linux path; at 375 px the hint wraps instead of being cut off (#3451) | | | |
| TC-0937 | Desktop app, git persistence on, field left empty, saved, then "Persist to git" on the Learning Repository page: toast "Persisted to git: <commit>"; on disk the folder "repos/<project id>/" with README.md sits below the data directory that Settings > About shows; a custom path entered in the field still wins | | | |

### TS-0061 Diagnosis Probe: Mis-tap Marking + Actions (#3043)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0475 | Probe ON, measurement bar visible: next to "Werte kopieren" and "Details" the bar shows the button "Daneben!" | | | |
| TC-0476 | Tap anywhere, then tap "Daneben!", then "Details": the report has a section `actions (newest first)` with a `mark` line whose `target=` names the element just tapped; the tap counter ("N Tipps") did NOT increase because of the button | | | |
| TC-0477 | On a lesson page tap an answer tile: the `actions` section gains a `click` line with `target=`, `downTarget=` and `mismatch=0`; tapping a text field additionally adds a `focus` line with `top=`/`bottom=`/`vis=` | | | |
| TC-0478 | The bar's last tap line additionally carries `hit=`, `above1=`, `above2=`, `pageY=`, `screenY=`, `hdrTop=`, `ftrBot=`, `room=` and `focusTop=`/`focusBot=`/`focusVis=`; "Copy protocol" in Settings yields the same fields plus the `click`/`focus`/`mark` entries | | | |

### TS-0062 Sticky Button for Measurement Bar (#2799)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0479 | Settings > Diagnostics & Support: enable "Sticky button for the measurement bar" (the probe must be ON) - a round floating button appears IMMEDIATELY at the bottom left | | | |
| TC-0480 | Tap the button: the measurement bar disappears (exactly like "Show measurement bar" OFF); tap again: it reappears - the Settings "Show measurement bar" toggle mirrors every tap (one shared flag) | | | |
| TC-0481 | The position choice (4 corners) appears under the toggle: pick "Top right" - the button jumps to that corner immediately; default is "Bottom left" | | | |
| TC-0482 | Taps ON the button do NOT enter the diagnostics protocol (the counter in Settings stays put while toggling) | | | |
| TC-0483 | With the bottom tab bar active (#2786): the button in a bottom corner floats ABOVE the tab bar, covering no tabs | | | |
| TC-0484 | Probe OFF: the button disappears with it (without the probe there is no bar to toggle) | | | |

### TS-0063 Menu Position Mobile: Bottom Tab Bar as Option (#2786)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0485 | Settings > General > Interface: "Menu position (mobile)" is "Top (menu button)" (default) - NO bottom bar | | | |
| TC-0486 | Pick "Bottom (tab bar)": the bar appears IMMEDIATELY at the bottom (Learn/Content/Learning Path/Progress/More); content is not hidden behind it (bottom scroll reserve) | | | |
| TC-0487 | With the bottom bar: the top hamburger menu still works | | | |
| TC-0488 | During an active lesson and on Landing/Onboarding/Assessment the bar stays hidden (the lesson footer keeps the bottom edge) | | | |
| TC-0489 | Back to "Top": the bar disappears immediately; the choice survives a reload | | | |

### TS-0064 Header on Phone: Menu Button and Logo Stay with Many Badges (#3123)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0490 | Phone (375 and 430 px wide, e.g. iPhone 14 Pro Max) with due reviews, one available set update and XP: open the Dashboard. The menu button top left keeps its full width (no thin sliver) and the logo next to it is visible | | | |
| TC-0491 | On the phone the badges show only the number next to the icon ("718" instead of "718 due", "1" instead of "1 updates"); the tooltip and the screen-reader name still carry the full text | | | |
| TC-0492 | When the badges no longer fit beside the menu button and the logo they wrap right-aligned onto a second line; nothing is cut off and the page does not scroll sideways | | | |
| TC-0493 | Desktop from 1280 px: the header stays a single line, also at 1280 px with reviews due (#3339): both badge icons at full size, the XP badge on two lines ("Level 2" / "100 XP"). Below 1536 px the badges show only the number, from 1536 px the full text | | | |
| TC-0924 | Tablet and narrow laptop (between 769 and 1279 px, e.g. 1024 px or an iPad in landscape, #3355): a menu button at the top instead of the link row; the menu opens the navigation as a drop-down list, nothing runs past the right edge and the page does not scroll sideways | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 2: Settings, navigation, summary, Create-Lesson).*
