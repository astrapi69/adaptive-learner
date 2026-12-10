# Testplan: Learning — Settings, Navigation, Summary, Create-Lesson — PRIO 4

- **PRIO**: 4
- **Issues**: #2956, #2959, #2962, #3122, #2961, #2479, #2757, #2496, #3125, #2125, #2654, #2655, #2656, #3356, #3839, #1672, #1681, #1685, #2755, #1745, #2510, #2522, #2992, #1946, #2036, #1927, #1949, #2353, #2355, #2356, #1740, #2519, #1919, #1967, #1970, #1971, #2061, #1989, #1860, #1741, #1721, #1730, #1716, #1929, #1724, #2384, #1674, #1756, #1852, #1887, #2817, #1895, #2508, #1911, #2095, #2817, #3002, #3012, #3007, #3006, #2904, #3001, #3081, #2985, #3092, #3339, #3355, #1888, #2992, #3387, #3389, #2511, #3072, #1763, #1764, #1644, #3075, #3364, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #3425, #3426, #3431, #4023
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
| TC-0268 | Settings → Learning: cards stand in five labeled areas | Each with uppercase heading and description line below, in order: "Basics" (Who learns, and in which languages.), "In the Lesson" (How exercises behave when answering.), "Reading Aloud and Dictation" (Voices, tempo, microphone and pronunciation exercise.), "After the Lesson" (Repetitions, summary and error correction.), "Motivation and Routine" (Game mode, feedback, daily missions and reminders.) | | |
| TC-0269 | Basics | Learning profile, then Additional source languages | | |
| TC-0270 | In the Lesson | Lesson mode, tips, interaction, then Preferred exercise direction and Matching exercise (Tips and interaction BEFORE direction and resolution) | | |
| TC-0271 | Reading Aloud and Dictation | Only "Speech output" card; in browser without Web Speech support (neither reading aloud nor speech recognition) entire area missing incl. heading, and "After the Lesson" follows directly on "In the Lesson" | | |
| TC-0272 | After the Lesson | Repetition, Summary per lesson, Repeat errors. "Spaced repetition" no longer own card, but last block in card "Repetition" (below separator line, smaller heading): interval plan (correct answers in a row vs days until next repetition), hint from when an element counts as mastered, link to learning method | | |
| TC-0273 | Motivation and Routine | Game mode, feedback, daily missions, reminders (last card of tab) | | |
| TC-0274 | Phone (375 px wide) | Area headings and descriptions wrap, nothing scrolls horizontally; Tab switch and deep link `?tab=learning` work as before | | |

### TS-0040 Game Mode: Summary Card + Details (#2959)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0275 | Settings → Learning → Game mode | Card shows switch "Playful lessons", game mode sounds and below status line "N of 7 extras on" (fresh state: "5 of 7") | | |
| TC-0276 | "Game mode details" default collapsed | (Button with arrow, below hint "Hearts, countdown, arcade, special rounds, tickets, bonus lessons, streak XP and mascot."); Expanding shows three blocks "Tension", "Arcade and Rewards" and "XP and Mascot" | | |
| TC-0277 | Leave expanded and reload page | Area stays expanded; leave collapsed and reload: stays collapsed (both storage modes, localStorage) | | |
| TC-0278 | Game mode OFF, details expanded | Every switch, number field and mascot buttons grayed out; top of area shows hint "Enable 'Playful lessons' to change these options." | | |
| TC-0279 | Enable "Playful lessons" | Hint disappears and detail switches become operable without reload; number fields follow their own switch (e.g. "Hearts per lesson" stays locked as long as "Hearts (lives)" off); switching off again locks everything without reload | | |
| TC-0280 | Toggle a detail switch (e.g. hearts on) | Status line counts up immediately ("6 of 7 extras on") | | |
| TC-0281 | Arcade hint page (/arcade with Arcade off or Game mode off) | Settings link lands on Learning tab in area "Motivation and Routine" (chip active, area in view, see #2961) | | |

### TS-0041 Gamification in Area "Motivation and Routine" (#2962)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0282 | Settings → Learning → "Motivation and Routine" | Card "Gamification" (XP notifications, badge notifications, "Show all badges", Weekend mode, Daily session goal, "Reset progress") is LAST card of tab, directly behind "Reminders", optically separated by thicker divider with spacing above | | |
| TC-0283 | Settings → Plugins | Card "Installed Plugins" (#3055) and below card "Learning Repository"; no Gamification card anymore | | |
| TC-0284 | Area bar, chip "Motivation and Routine" | Jump lands on area heading, Gamification card belongs to area (under same heading) | | |
| TC-0285 | "Show all badges" still opens badge gallery; "Reset progress" still asks twice; Weekend mode saves (reload) – in both storage modes | | | |
| TC-0286 | Phone (375 px) | Card and divider wrap cleanly, nothing scrolls horizontally | | |

### TS-0042 Data Tab: Area Bar + Deep Link (#3122)

> Same mechanism as Learning Tab (#2961, #2966), over six Data Tab areas in fixed #1451 order.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0287 | Settings → Data: above first area a row with chips "Sources", "Synchronisation", "Offline Content", "Backup and Export", "Cleanup", "Danger Zone" (in this order, `settings-subnav-sources` … `settings-subnav-danger`) | Without selection no chip highlighted; every area carries heading and description, cards below unchanged (Content repos and Registry under Sources; Cache and lesson size under Offline Content; Backup, Identity, Key Vault, Export under Backup; Retention and orphaned data under Cleanup; Delete everything as last card, further set apart) | | |
| TC-0288 | Click chip "Backup and Export" | Page scrolls to area, heading free under header (Desktop: under header AND bar), chip highlighted, address ends on `?tab=data&section=backup`, Back button does NOT return to previous chip | | |
| TC-0289 | Phone (375 px) | Chip row swipeable sideways, no horizontal page scroll; backup reachable with one tap instead of several screen heights scrolling | | |
| TC-0290 | Deep link `/settings?tab=data&section=danger` in new tab | Data tab open, Danger Zone in view, chip highlighted | | |
| TC-0291 | `/settings?tab=data&section=review` (a Learning area) open | Data tab opens at top, no Data chip highlighted, no error | | |
| TC-0292 | Jump from AI tab "Export key" / "Import key" (#1183, #1765) | Lands on Key Vault in area "Backup and Export"; bar does not disturb jump | | |
| TC-0293 | Without selection slowly scroll | Highlighted chip follows area whose heading is at top of view; address does NOT change meanwhile | | |
| TC-0294 | Both storage modes (API + Dexie) | Bar and deep link identical; in Dexie mode area "Synchronisation" shows hint "Sync not available yet." | | |

### TS-0043 Learning Tab: Area Bar + Deep Link (#2961)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0295 | Settings → Learning: above first area a row with chips "Basics", "In the Lesson", "Reading Aloud and Dictation", "After the Lesson", "Motivation and Routine" (in this order; without Web Speech support chip "Reading Aloud and Dictation" missing) | Without selection no chip highlighted | | |
| TC-0296 | Click chip "After the Lesson" | Page scrolls to area "After the Lesson", area heading free under header (Desktop: under header AND bar), chip highlighted, address ends on `?tab=learning&section=review` and browser Back button does NOT lead to previous chip (no new history entry) | | |
| TC-0297 | Desktop (>= 768 px): scroll further down | Bar stays directly under app header visible and covers no text. Phone (375 px): bar scrolls away with page, chip row swipeable sideways, nothing scrolls horizontally on page level | | |
| TC-0298 | Deep link `/settings?tab=learning&section=motivation` in new tab | Learning tab open, area "Motivation and Routine" in view, chip highlighted; on phone active chip visible in row (row scrolled there) | | |
| TC-0299 | `/settings?tab=learning&section=unsinn` open | Tab opens at top, no chip highlighted, no error | | |
| TC-0300 | With active area switch to another tab (e.g. Data) | Address carries only `?tab=data`; back on Learning: no chip highlighted, no scroll movement | | |
| TC-0301 | System setting "Reduce motion" active | Jump occurs without animation (immediate), otherwise smooth | | |
| TC-0302 | Without selection slowly scroll through tab (#2966) | Highlighted chip follows area whose heading is currently at top of view (Basics -> In the Lesson -> ... -> Motivation and Routine); after chip click clicked chip stays highlighted until area is in view, then follows scrolling again. Address does NOT change when scrolling | | |
| TC-0303 | Heading hierarchy (#2966, screen reader / browser outline) | In Learning tab area headings are h2 and card titles within are h3; on other tabs card titles remain h2 | | |
| TC-0304 | Both storage modes (API + Dexie) | Bar and deep link behave identically | | |

### TS-0044 Summary Counts Corrections (#2479)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0305 | Play a lesson with several wrong answers, then fix errors in correction round at end | Score bar shows two sections: what was right at once (fully filled) and what was added after correction (hatched), with legend "N at once" / "N after correction" | | |
| TC-0306 | Stars, message and "+N XP" follow final state | Who fixes all errors gets full stars and "Full points!", not "1 of 3 stars" / "Good start". Credited XP corresponds to displayed number | | |
| TC-0307 | Without correction round bar stays monochrome | No empty second section, no legend; stars + message as before | | |
| TC-0308 | Exam mode | Final state does NOT follow correction – an exam result is the first attempt (bar monochrome, stars + XP unchanged) | | |
| TC-0309 | Accessibility | Both bar sections distinguishable also without color (hatching + legend) – check in light AND dark design | | |
| TC-0310 | iOS PWA/standalone | Same check on home screen symbol (finding came from there). Bar, stars, message and XP show final state after correction | | |

### TS-0045 "Why you missed these" shows the question (#2757)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0311 | Play a lesson with at least one wrongly answered element (explanations active in Settings → Learning) | In area "Why you missed these" above every answer comparison line "Question:" with what was asked (task text, for cloze sentence with "___", for matching the queried term) – not just "Your answer" / "Correct" | | |
| TC-0312 | Matching exercise with one wrong pair | As question appears the queried term (left side of pair), never an internal ID | | |
| TC-0313 | Question cannot be determined (e.g. content meanwhile updated) | Entry appears as before without question line – no error, no empty line | | |

### TS-0046 An Error Area, Collapsed (#2496)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0314 | Play a lesson with at least one error | On summary area "Fix errors (N)" appears COLLAPSED: NO text field focused, NO keyboard pops up (check on phone – that was the finding). Score remains visible | | |
| TC-0315 | Tap "Fix now" | Area opens, first correction exercise (cloze) appears and gets FOCUS now (keyboard may now open – conscious user action) | | |
| TC-0316 | Within opened area there is secondary action "Repeat all exercises (N)" | Leads to error repeat page with real failed exercises | | |
| TC-0317 | In "Next steps" cards NO own "Repeat errors" card anymore | Merged into one area). Enter still activates primary forward card (Next lesson / Adaptive / Repetition), never the collapsed error area | | |
| TC-0318 | If all errors already corrected | Area shows short success message ("All errors corrected!") instead of an exercise | | |
| TC-0319 | #2570: Only non-cloze-capable errors (no cloze generatable) | Area shows DIRECTLY "Repeat your errors" with hint "This cannot be displayed as a quick exercise – instead repeat the exercises." + button "Repeat all exercises (N)". NO "Fix now" intermediate step that only opens into emptiness | | |
| TC-0320 | #2570 Placement | Error area stands in standard order BEFORE "Next steps" cards (Next lesson / Adaptive / ...), not after – first fix own errors, then decide how to continue. Remains freely sortable via Settings | | |

### TS-0047 Correction Round: Result Stays, then Continue (#3125)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0321 | Finish lesson with at least two errors, press "Fix now", fill first gap CORRECTLY and check | Gap becomes green, "All correct!" appears, below green success bar with "Continue". Round does NOT jump on by itself (Auto-continue in Settings → Learning off) | | |
| TC-0322 | Press "Continue" (or Enter) | Now comes next exercise (counter "2 / N") | | |
| TC-0323 | Fill one gap WRONG and check | Gap becomes red, "0 of 1 correct", My answer / Solution remain visible, below plain "Continue" button; no auto-continue, also not with auto-continue on | | |
| TC-0324 | Settings → Learning > Auto-continue on, round again | After a CORRECT answer success bar stays briefly (as in lesson) and round continues on its own | | |
| TC-0325 | After last exercise "Continue" leads to completion message ("Correction round completed", N elements improved) | Number matches correct answers | | |
| TC-0326 | Skipping always possible; comparison with previous round (#983) unchanged | | | |

### TS-0048 New Exercise Types (since v2.2.0, visual + functional)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0327 | multiple_choice | Selection, feedback, SRS attempt | | |
| TC-0328 | Matching Resolve toggle (#3140) | After not completely correct check toggle "My answers" / "Resolve" appears; on completely correct answer NO toggle – in lesson only "Continue", in review session, endless, shuffle, adaptive and error-repeat lesson only evaluated columns | | |
| TC-0329 | Matching Correction view (#3186) | After not completely correct check three buttons "My answers" / "Correction" / "Resolve". "Correction" active (#3505). "My answers" shows pairs exactly as formed (numbered, colored pair markings), WITHOUT evaluation: no green/red, no green pair color (#3261), no line "Your answer" or "Correct answer" (#3233). "Correction" shows evaluated grid (green/red, "Your answer") plus under each error the correct answer, "Resolve" the solution. "Try again" and re-checking start again in "Correction" | | |
| TC-0330 | Matching Correction setting (#3186) | Settings → Learning > card "Matching exercise" > "Correction as own view" default on. Off: only two buttons "My answers" / "Resolve", correct answer directly under each error. Switching works immediately on open exercise. In exam mode (no toggle) correct answer always directly under error | | |
| TC-0331 | ext:al-categorization | Assign categories, resolution readable; after "Check answer" verdict chips with red correction category stay WITHIN their column (no overflow into neighbor column, #2771) – correction stands on own line under element | | |
| TC-0332 | ext:al-categorization Resolve toggle (#2772) | After not completely correct check next to result line appears toggle "My answers" / "Resolve" (as with pairs). "Resolve" shows every category with correct elements; even correctly assigned elements green tinted with checkmark. "My answers" returns to evaluated view, "Try again" sets back to interactive view. On completely correct answer NO toggle appears (only "Continue") | | |
| TC-0333 | ext:al-error-correction | Find errors + correct | | |
| TC-0334 | ext:al-error-correction Resolution (#2803) | After wrong check next to result line appears toggle "My answer" / "Resolution" (as with pairs/categories). "Resolution" shows sentence as word tiles: wrong word red struck through with X, directly beside correct correction green with checkmark – see WHERE in sentence error was. "My answer" returns to evaluated view (incl. solution line); "Try again" sets back to interactive view. On correct answer NO toggle appears | | |
| TC-0335 | ext:al-reading-comprehension | Text + questions | | |
| TC-0336 | ext:al-reading-comprehension Resolution (#2633) | After "Check answers" correct multiple-choice option highlighted GREEN – with checkmark and text badge, not color alone. If chosen yourself, stands "Correct"; if chose wrong, correct option carries "Correct answer" (green, dashed frame) and own choice "Wrong" (red). For free-text questions solution line appears green tinted with checkmark instead of gray flowing text. Same color language as with pairs (Matching). Check all 12 themes: text remains readable on tinting | | |
| TC-0337 | ext:al-graded-quiz | Evaluation + result display | | |
| TC-0338 | ext:al-dictation (#1881) | "Listen first" plays clip, type transcription; correct / almost ("Almost!") / wrong shows solution; a lesson with `requires_extensions: ["ext:al-dictation@1"]` loads (not rejected by guard) | | |
| TC-0339 | ext:al-image-description (#2095) | Image shown, type free-text description; correct / almost ("Almost!") / wrong shows solution; a lesson with `requires_extensions: ["ext:al-image-description@1"]` loads (not rejected by guard). Embedded image shown WITHOUT network (offline-first); a lesson with removed `http(s)://` image URL rejected by guard. Reading aloud: prompt has speaker button (instruction read aloud, never the answer). a11y note: this type is deliberately visually prerequisite (the answer IS the image description) – screen reader hears neutral image label, not solution | | |
| TC-0340 | ext:al-speak-and-record (engine#68 Idea 3) | Sentence read aloud via TTS (without authorized `audio` falls back to speech synthesis, with `audio` authentic clip plays); "Show text" covers sentence only after click; "Record" requests microphone – REAL recording on device with microphone test, automated suite can only mock MediaRecorder. After recording: playback player appears, "Done" clickable. Record again overwrites previous clip (no history). Revisit step → last saved clip plays automatically; a lesson with `requires_extensions: ["ext:al-speak-and-record@1"]` loads (not rejected by guard). Deliberately UNGRADED: no "right/wrong", no SRS line after completion (unlike every other task type). Microphone access denied → friendly error message, no crash. No microphone present → record button disabled/hidden, no crash | | |
| TC-0341 | Storage cap + displacement (#2841) | Recordings automatically displaced from total volume (oldest first) – practically unreachable in normal use (~170 max-length recordings needed), here only regression check: normal recording flow (record → playback → record again) works unchanged. Displacement logic itself covered by automated tests (`speech-recordings-dexie.test.ts`), not manually checked. If message "Your previous recording was removed…" appears: no crash, "Record again" works normally and message disappears afterwards | | |
| TC-0342 | Listen-first audio (#1687) | Audio button on free_text + matching plays back, grading unaffected | | |
| TC-0343 | Parametric tasks (#3109, Schema v1.14) | A free_text task with `variables` shows CONCRETE numbers in prompt (no `{{name}}` brackets visible), at each fresh run of same lesson a different draw; exactly calculated answer accepted, and a number CLOSE to answer (within authorized tolerance) also accepted even if text differs (e.g. "10,3" accepted for calculated "10" with tolerance 0.5) – clearly wrong number rejected. An already completed step shows same numbers on revisit as first time, no new draw. A lesson WITHOUT `variables` (e.g. content teaching Jinja2 templating) leaves every literal `{{ ... }}` in text untouched | | |
| TC-0344 | ext:al-ordering (#3110) | Steps as scrambled, draggable tiles; tap scrambled tile places it, tap placed tile returns it, drag (or ◀ ▶ arrows / arrow keys) sorts. "Check" accepts ONLY exactly authorized order – a swap is wrong. "Try again" resets placement; a lesson with `requires_extensions: ["ext:al-ordering@1"]` loads (not rejected by guard) | | |
| TC-0345 | ext:al-ordering Evaluation (#3260) | After "Check" under "Your answer" submitted order appears, numbered, every step with green check or red X. On wrong answer below follows "Solution" with correct order; on correct answer no solution. Error message "Not quite – order not yet correct." (no request to repeat). In exam mode no breakdown. Also on phone (narrow width) long steps remain readable wrapped | | |
| TC-0346 | ext:al-parsons (#3110) | Code lines as scrambled, draggable tiles (monospace), same tap/drag reordering as ordering, PLUS an indentation stepper per tile (- / depth / +). "Check" requires BOTH correct order AND correct indentation per line – correct order in wrong depth is wrong. Indentation stays with tile when moved elsewhere. "Try again" resets placement AND every indentation to 0; a lesson with `requires_extensions: ["ext:al-parsons@1"]` loads (not rejected by guard) | | |
| TC-0347 | ext:al-parsons Evaluation (#3218) | After "Check" under "Your answer" submitted code in chosen indentation, every line with green check or red X; wrong lines name reason ("Wrong position" vs "Indentation 0, expected 2"). On wrong answer below follows "Solution" with correct order and indentation; on correct answer no solution. In exam mode no breakdown | | |
| TC-0348 | ext:al-reading-comprehension Reading text (#3217) | A reading text with code block (``` fence) shows code multi-line, indented, monospace and long lines horizontally scrollable; paragraphs and simple line breaks in reading text preserved | | |
| TC-0349 | ext:al-hotspot (#3110) | An image with invisible clickable zones – click right spot. Before "Check" no outline and no fill of a zone visible (answer never prematurely revealed). "Check" highlights correct zone green; wrong choice marked red. Rectangle and circle zones both hit correctly, also on a click exactly on zone edge. "Try again" clears selection; a lesson with `requires_extensions: ["ext:al-hotspot@1"]` loads (not rejected by guard) | | |
| TC-0350 | Creation in Extension Assistant (#3110) | In editor for extension tasks of lesson creator create one task of each new type – ordering (add/remove steps), parsons (type/paste code into text field; line list mirrors derived indentation), and hotspot (select/upload image, add zone, set its shape + 0–100 coordinates, mark exactly one zone as correct). "Save" disabled with inline hint until payload valid (e.g. fewer than 2 elements, or null/more than one correct hotspot zone) | | |
| TC-0351 | Hotspot drawing surface for drawing zones (#3110) | Once image selected, appears above numeric zone list a surface "Draw zone on image". Select rectangle or circle, then drag on image – dashed preview follows drag and on release new zone with drawn position/size created (immediately visible in numeric fields below for fine-tuning). If image area left during drag and released there, drawing aborted (no zone added). Existing zones also shown on surface (correct one optically set), so entire arrangement visible when continuing to draw | | |

### TS-0049 Set Rework – Second Run (#2125, EXP-051)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0352 | Mark a set as **Completed** → in three-dot menu appears **"Rework"** (not present for active/deferred sets) | | | |
| TC-0353 | Click → **simple** confirmation ("A new run starts from scratch, the previous one remains preserved") WITHOUT counted deletion amounts | | | |
| TC-0354 | Confirm → Toast "A new run was started …", set stands again on **Active**, NO error, no data loss | | | |
| TC-0355 | Cancel → nothing happens, status stays Completed | | | |
| TC-0356 | After restart answer a previously learned exercise wrongly → repetition queue fills **fresh** (cold planning; cards from first run do NOT appear as due) | | | |
| TC-0357 | Delete set (with "Delete progress") → ALL runs of set disappear, no orphaned rows | | | |
| TC-0358 | Check both: Desktop/Server (API mode) AND iOS PWA/GitHub Pages (Dexie mode) – flow must work in BOTH modes | | | |
| TC-0359 | Backup roundtrip: Export → Wipe → Import; runs (incl. completed first) survive import. An older backup without run data imports as implicit run 1 (no crash) | | |

### TS-0050 Edit as Copy – Fork Downloaded Sets (#2654, EXP-046)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0360 | Open a downloaded set → in three-dot menu as FIRST entry appears **"Edit as copy"** | Not for own "My Lessons" sets, they have directly "Edit". | | |
| TC-0361 | Click → Confirmation dialog: hint that original remains unchanged and still downloadable, PLUS progress hint ("A copy starts without learning progress …") | | | |
| TC-0362 | Cancel in dialog → nothing happens, no new set created | | | |
| TC-0363 | Confirm → Toast "Saved as own copy", app automatically switches to lesson editor, PRE-FILLED with original content | | | |
| TC-0364 | New copy then appears under "My Lessons"; original remains unchanged under downloaded sets with unchanged status and still downloadable | | | |
| TC-0365 | Fork same source a second time as copy → second copy gets its OWN collision-free ID (e.g. `...-copy-2`), no overwriting of first copy | | | |
| TC-0366 | Check both: Desktop/Server (API mode) AND iOS PWA/GitHub Pages (Dexie mode) – fork must work in BOTH modes | | | |

### TS-0051 Fork Provenance – "Own Edit" Badge + "Based on" Credit (#2655, EXP-046)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0367 | Fork a downloaded set (with visible author credit in a lesson, e.g. "Contributed by …") per "Edit as copy" → new copy appears under "My Lessons" WITH badge **"Own edit"** next to title | | | |
| TC-0368 | Below it a compact line **"Based on {Author}"** – mouseover/tooltip on line shows hint that declarations are self-declared and not verified (NO checkmark, NO "verified" badge) | | | |
| TC-0369 | Fork a set WITHOUT any author credit → badge "Own edit" appears, but NO "Based on" line (nothing to credit) | | | |
| TC-0370 | A SELF-created, never forked lesson ("My Lessons" without previous import/copy step) shows NEITHER badge NOR credit line | | | |
| TC-0371 | Same flow via "Import lesson" (import a shared `.json` with author credit) → same two displays | | | |
| TC-0372 | Same flow via "Save as copy" in lesson editor (an already forked own lesson saved again as copy) → new copy continues to carry same "based on" credit (chain does not grow endlessly) | | | |
| TC-0373 | Check both: Desktop/Server (API mode) AND iOS PWA/GitHub Pages (Dexie mode) – badge + credit line must appear in BOTH modes | | | |

### TS-0052 Share Wizard – Hint + Remove for Foreign Credits (#2656, EXP-046)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0374 | Share an own, never forked lesson → NO foreign credit hint appears (nothing to report) | | | |
| TC-0375 | Share a forked lesson with set attribution (#2655) → hint "This content names {Author} as originator. The name travels with sharing, you can remove it." appears, WITH the name from attribution | | | |
| TC-0376 | Share an imported lesson with set `contributed_by` but without set attribution → same hint, with name from `contributed_by` | | | |
| TC-0377 | Share WITHOUT clicking "Remove credits" → foreign credit travels in shared content (standard behavior, now visible instead of silent) | | | |
| TC-0378 | Click "Remove credits" → button disappears, confirmation "Credits removed." appears; then share → name does NOT appear anymore in shared content (structural `variation_of` remains untouched) | | | |
| TC-0379 | Enter own name AND activate "Show name", WITHOUT removing foreign credits → own name wins in shared content, foreign credit hint remains visible but is overwritten during sharing (no double credit) | | | |
| TC-0380 | Check both: Desktop/Server (API mode) AND iOS PWA/GitHub Pages (Dexie mode) – hint + remove button must work in BOTH modes | | | |

### TS-0128 Share Wizard – Level for Sets That Don't Teach a Language (#3356)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0934 | Share a knowledge set with stored level "none" → selection shows "No level (no language course)", no error, "Continue" active (before: an estimated CEFR level) | | | |
| TC-0935 | Choose "No level (no language course)" for a knowledge set → no error, "Continue" remains active; for a language set same entry continues to read "Choose level…" and blocks "Continue" with "Please choose a CEFR level (A1-C2)." | | | |

### TS-0141 Share Wizard – Lesson Content Never in GitHub Address (#3839)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1010 | Press "Share": GitHub opens file editor at correct path, title and description prefilled, editor content field EMPTY; address bar contains `filename`, `message` and `description`, but no `value` and no lesson text | | | |
| TC-1011 | Same action downloads lesson file; wizard shows instruction for pasting file content and button "Copy PR description" | | | |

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

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0381 | Import of a `.json` lesson | Preview shows Title · Language · N lessons · M exercises BEFORE confirming. Language is that of lesson (an es/de lesson shows ES), not blanket EN (#3395). | | |
| TC-0382 | Import of a `.zip` set | Preview + correct lesson count | | |
| TC-0383 | Name collision | Three-way dialog appears (Overwrite / Import as copy / Cancel), NO silent overwriting; "As copy" creates new id + "(Copy)" title | | |
| TC-0384 | #2592 Overwrite carries learning progress | Create set with own lesson, answer one exercise wrongly (creates error/repetition row), export set, in exported file correct ONE answer text (e.g. typo in `free_text.accept[0]`), re-import → collision dialog → "Overwrite". Expectation: Toast "N review card(s) transferred", and error history continues to show row (with old error counter) under NEW answer text – not as fresh row and not disappeared. Previously row silently orphaned. | | |
| TC-0385 | #2592 uncertain case reports instead of silence | Same exercise, but in file DELETE an exercise (positions shift) → "Overwrite". Expectation: hint toast "… could not be assigned unambiguously", no silent loss | | |
| TC-0386 | #2592 "As copy" untouched | Same flow, but "Import as copy" → original keeps progress AND review cards, copy starts without both | | |
| TC-0387 | Partial import (ZIP with broken lessons) | Valid ones imported, warning "N lesson(s) skipped" displayed | | |
| TC-0388 | Set with ONLY broken lessons | Clean error, no crash | | |
| TC-0389 | Size guard | File > 5 MiB rejected BEFORE parsing; broken JSON/ZIP names reason, no crash | | |
| TC-0390 | Round-trip | Export lesson → re-import → identical in My Content | | |
| TC-0391 | Create-Lesson "Save as file" | Save step offers file download of just created lesson (canonical JSON) | | |

### TS-0054 Create-Lesson Wizard (`/create-lesson`, v2.3.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0392 | Step-1 order + template expander (#2755) | In step 1 stands mandatory field **Title first** (directly under heading, focus in it). Template selection behind as expander "Start from template" default **collapsed**; collapsed line shows current choice ("· Empty lesson" preselected). Expanding shows four template cards plus "Knowledge lesson from text" and "Advanced task types"; choosing a card marks it pressed and collapsed line then shows new choice. | | |
| TC-0393 | Book text path (#1745) | Step 1 → open template expander → card "Knowledge lesson from text" (under template selection) starts 3-step flow (Metadata → Book text → Review); insert text + Generate → AI formulates theory in own words + generates exercises; WITHOUT AI key: friendly hint, no crash; "Continue" only after successful generation | | |
| TC-0394 | Task type selection in wizard (#2510) | In book text step stands **before text field** (between file/section area and textbook text field, #2522) a selection "Task types" with three groups: **Standard types** (Matching, Free text, Cloze, Word tiles, Multiple Choice) preselected; **Extension types** (Categorization, Error correction, Reading comprehension, Graded quiz) addable; **"Not generatable from text"** (Picture choice, Image description, Dictation) grayed/deactivated with one-sentence justification ("From text images or audio cannot be generated … addable later in editor"). Changing nothing = today's behavior. Deselect everything except one type → last stays and hint "At least one task type must remain." appears (not silently). A chosen-added type remains chosen next run (remembered). Generate → only chosen types arise; a chosen type that did not arise from text is listed under "These chosen types did not arise from text:" (not silently fewer). **iOS standalone (PWA, Dexie mode):** selection costs little height (three compact wrapping groups), tappable, remembered selection survives reload. **Accessibility:** grayed fields carry label + `aria-describedby` to justification. | | |
| TC-0395 | Order of type selection (#2522) | Selection stands **above** textbook text field, not below (first see what was recognized, then choose types, then insert text). **iOS standalone (PWA, small device):** when opening book text step text field **without scrolling** reachable – selection does not push it below fold; inserting a chapter then no need to scroll up to find types. DOM order matches visible (no axe regression). | | |
| TC-0396 | Generate explanations in wizard (#2992) | In book text step directly under task type selection stands checkbox "Generate explanations (shown after answer)" with hint to extra effort. At EVERY opening of step **unchecked** (consciously not remembered, because AI output costs). Unchecked generate → generated exercises carry NO field `explanation` (inline editor explanation field empty). Checked generate → cloze, word tiles, free text, multiple choice and error correction exercises carry Markdown explanation (Rule, Word by word, further examples; in text language); Matching carries none; play lesson and after answer see box "Explanation" (#2991). Check both paths: Single text AND file upload with multiple sections (batch). | | |
| TC-0397 | Title mandatory field in book text path (#1946) | Step 1 WITHOUT title → click card "Knowledge lesson from text" → stays on step 1 with friendly hint "A title is required." (NOT book text step, NOT raw schema error on save); with title → book text step opens normally and saving succeeds | | |
| TC-0398 | **[MOBILE] Title warning scrolled into view (#2036)** | iPhone / narrow viewport, step 1 WITHOUT title, scroll down to Continue button (title field above out of viewport) → press Continue: view scrolls to title field, field gets focus and marked invalid (red frame), hint "A title is required." in viewport (NO dead end, no missing reaction). Applies to all three entries: Continue (card path), card "Knowledge lesson from text" (book) and card "Extensions" (extension). Desktop regression: if field already visible, no scroll jump | | |
| TC-0399 | File upload in book text step (#1927) | Button "Load from file (EPUB, DOCX, TXT, MD)" above text field; choose EPUB → section list appears (checkboxes, title + char count); Markdown file → split at headings; TXT without headings → one section; broken/too large file (> 20 MiB) → clear error message, no crash; rights hint mentions upload | | |
| TC-0400 | DOCX upload (#1927, Phase 2b) | Word file with heading styles (also German Word "Überschrift 1") → chapters recognized and offered as list; Word file WITHOUT styles (only bold formatted "headings") → ONE section "Entire document", text nonetheless editable in field; broken .docx → clear error message, no crash | | |
| TC-0401 | Multi-selection + exclusion heuristic + batch (#1949) | Upload file with multiple sections INCL. foreword/glossary/table of contents → typical non-learning-content sections default DESELECTED, but still visible and manually checkable (hint line explains it); EXACTLY ONE section chosen → button "Take over into text field" fills text field (with existing text: confirmation dialog "Replace"), preview visible, then normal single generation (regression); SEVERAL sections chosen → button "Generate N lessons" starts batch generation with progress display ("Lesson 2 of 5 …") → one lesson per section, order = document order (not selection order); Review shows "N lesson(s)" + title list; Save → one set with N lessons; if single generation fails, others continue, summary names "X of N" + failed sections; without AI key → key hint, no batch | | |
| TC-0402 | AI exercise generation creates multiple-choice (#2353) | Generate a knowledge lesson from text/book text with AI key whose theory contains clear factual questions with multiple answer options (e.g. "Which of these modules belong to X?") → in preview "Generated exercises" at least occasionally appears chip **"Multiple-Choice"** next to Matching/Cloze/Free text/Word tiles; saved lesson plays MC exercise (single-choice radio or "Select all that apply" checkboxes), feedback + SRS work as with other types. Regression: other five types still arise | | |
| TC-0403 | AI exercise generation creates text extensions (#2355) | Generate a book text lesson with AI key from a factual text whose theory structurally suits extensions (a longer text section with several follow-up questions, terms sortable into categories, a statement with a wrong word) → in preview "Generated exercises" occasionally appear chips **"Reading comprehension" / "Categorization" / "Error correction" / "Graded quiz"**; after saving lesson LOADS without "unsupported extension" error (lesson declares `requires_extensions`) and extension exercises play correctly in lesson runner (Passage + sub-questions, matching, token correction, graded quiz with pass threshold). IMPORTANT: at most ONE reading comprehension and ONE graded quiz per lesson; core types still dominate. Regression: a pure core-types lesson declares NO `requires_extensions` | | |
| TC-0404 | Book path no longer offers picture choice + set type variety (#2356) | Generate multi-section book upload (multiple lessons) → NONE of generated lessons contains a **Picture choice** exercise (in book path no image material, type not offered anymore instead of discarded later); OVER lessons of set more than four different task types arise (not only cloze/matching/free_text/word_tiles). Regression: single book path and set exercise generation still create valid lessons | | |
| TC-0405 | Edit lesson (#1740) | My Content → card of OWN lesson → pencil/Edit → wizard opens prefilled; Review shows "Save changes" (overwrites same id, progress stays) + "Save as copy"; foreign repo lessons show NO Edit; analysis lessons lead to import page. **#2201:** "Save as copy" (and import collision "Import as copy") show hint that a copy starts WITHOUT learning progress, while original keeps progress and review cards | | |
| TC-0406 | Repetition card survives answer correction (#2519) | Create/save own lesson with a free-text exercise → practice until a repetition card exists for this exercise (repetition queue shows it) → edit lesson, correct typo in accepted answer (e.g. "Merci" → "Merci !"), save. Expectation: Toast "{N} repetition card(s) for changed answer adopted." appears, repetition card stays (no silent loss of error/SRS history). Applies to BOTH storage modes (API + Dexie) | | |
| TC-0407 | Simple lesson (without extension) remains savable (#1919) | Create a lesson via Auto-generate (only six CORE types, no extension exercise), save locally → reopen via Edit → click through to Review: check "Valid lesson structure" is GREEN and "Save changes" works (previously failed with "ext_payload must be object" in API/server mode) | | |
| TC-0408 | Edit book text lesson (#1967) | Create a lesson via "Knowledge lesson from text" (book text path) (theory + generated exercises, NO vocab cards), save locally → reopen via "Edit lesson" → "Continue" leads DIRECTLY to exercise editor with actually generated exercises (NOT empty vocab card editor that previously blocked Continue button); 3-step flow is Metadata → Exercises → Review; Review has NO "At least 4 cards" line and "Save changes" is active; after saving theory and exercise steps remain. Regression: a normal card lesson (vocab list) AND an extension lesson still open correctly for editing | | |
| TC-0409 | Small book text lesson (< 5 exercises) edit (#1970) | A book text lesson where generator created only few exercises (e.g. 4, because word tiles/picture choice/multiple choice skipped due to missing example sentences/images), save locally → reopen via "Edit lesson" → ALL saved exercises displayed; "Continue" NOT blocked by "5 exercises needed" and "Save changes" active (minimum applies only to new creation, not editing an already valid lesson); misleading hint "Word tiles/Picture choice/Multiple choice yielded no exercises" + generation area do NOT appear in editing (no cards to generate). IMPORTANT: Opening edit does NOT change saved file (no auto-save); no exercises lost | | |
| TC-0410 | Edit set with multiple lessons (lesson selection, #1971) | A set containing MULTIPLE lessons (e.g. book text upload with multi-section selection → one lesson per section), open via "Edit lesson" → at top appears a **Lesson selection** (dropdown with all lessons of set); first lesson preselected and its exercises visible. Choose another lesson → its theory/exercises loaded (previously unreachable). With unsaved changes before switch appears confirmation dialog ("Switch lesson?"). Edit one lesson + save → ONLY this lesson replaced, others remain, and SET title/level/languages do NOT change (not overwritten by title of edited lesson). Regression: a set with only ONE lesson shows NO lesson selection | | |
| TC-0411 | Lesson switch keeps step (#2061) | Open a set with multiple lessons via "Edit lesson", navigate to **Step 2 (Exercises)** (exercise list visible) → in dropdown "Lesson in this set" choose ANOTHER lesson → wizard STAYS on Step 2, only exercise list switches to chosen lesson (previously: jump back to step 1, "Continue" had to be pressed again). Same on Step 3 (Review): step retained. Edge cases: switch to lesson WITHOUT exercises shows empty list without crash and without jump back; with unsaved changes "Switch lesson?" confirmation still appears first. Desktop + iOS standalone check | | |
| TC-0412 | Book reference preserved on edit (#1989) | Create a lesson via book text wizard WITH filled "Book reference (optional)" (title, author, URL, ISBN/ASIN) + save → in lesson appears under "Deepen topic" book reference. Then open via "Edit lesson", change something, save → book reference STILL present (previously: disappeared after first edit). Over MULTIPLE edit cycles remains; "Save as copy" also takes book reference. Regression: a lesson WITHOUT book reference gets NO empty book object forced on edit | | |
| TC-0413 | Old English prompts migrate on edit (#1860) | Open a PRE-#1855 legacy lesson (exercise instructions fixed English, e.g. "Match each word with its translation.") via "Edit lesson" → affected instructions automatically appear in UI language + subtle dismissable hint above ("… automatically transferred to your language"). ONLY for EXACT old default: a user consciously set different prompt (also accidentally English) remains unchanged. Leave editor without saving → original in Dexie unchanged (no silent write); only Save (Overwrite/As copy) writes migrated version permanently | | |
| TC-0414 | Combine lessons (#1741) | [E2E: `combine-lessons.spec.ts`] My Content → "Combine into set" toggle → checkbox selection (own sets only) → "Combine" dialog: New set (title mandatory) vs. to existing set; originals preserved; mixed languages/levels → non-blocking warning | | |
| TC-0415 | Same-language hint (#1721/#1730) | Source == Target shows neutral hint, does NOT block "Continue"; Save becomes active as soon as checklist fits | | |
| TC-0416 | Content domain selection in step 1 (#1716) | Step 1 shows field "Area" (Domain). Default "Language" → source/target language + GER level shown (as before). Choose a knowledge domain (e.g. "Psychology", "Programming", "Knowledge") → language pair collapses to ONE "Content language" (source == target), level additionally offers "No level", and a hint explains knowledge content. Change content language → source and target remain equal. Back to "Language" → pair separated again and level falls back to A1 (if it was "No level"). Save → lesson carries chosen domain (`domain: psychology` …); a language lesson carries NO `domain` field. Editing a saved knowledge lesson reopens with correct domain + content language | | |
| TC-0417 | Language pair checkpoint (#1929) | Review shows FOUR checklist points for local save (Title, "Language pair valid", ≥4 cards, valid structure; exercise/type minima since #3389 under "Needed for sharing"). "Language pair valid" is green as soon as source AND target language are supported codes – a same-language pair (de → de) is VALID (no "source != target" gate) | | |
| TC-0418 | Structure check reason (#1724) | Failed "Valid lesson structure" check names a concrete reason, not just ✗ | | |
| TC-0419 | Internal structure error (#2384) | If "Valid lesson structure" check fails with an INTERNAL error (e.g. `(0 , T.default) is not a function`), message explains it is an app problem and NOT a lesson problem, names a reload/retry path and offers a "Report problem" link – instead of presenting technical string as invalid user structure | | |
| TC-0420 | Template titles (#1674/#1756) | Template cards show readable titles (also offline) + pressed/selected state | | |
| TC-0421 | Advanced task types / Extension wizard (#1852, #1887, #2817) | Step 1 → card "Advanced task types" starts own 3-step flow (Authors → Review → Save) with non-blocking hint that these types are advanced. Step 2: "Add extension exercise" offers seven types – **Categorization**, **Error correction**, **Reading comprehension**, **Graded quiz**, **Dictation**, **Image description**, **Speak & Record**. Each type opens inline editor with matching fields; save disabled until shipped validator met (Categorization: ≥2 named buckets with items; Error correction: ≥2 words + marked error + correction; Reading comprehension: text + ≥1 complete question; Graded quiz: ≥1 question with positive points; Dictation: non-empty audio path + ≥1 accepted transcription; Image description: non-empty image + ≥1 accepted answer; Speak & Record: non-empty sentence, audio reference optional – ungraded, no "Take over into free text" path). Reading comprehension + Graded quiz: per question toggle Multiple-Choice ⇄ Free text, MC options with correct checkmark, Graded quiz additionally points + partial points + pass threshold. Dictation (#1887): a typed `assets/audio/...` path (no upload in v1) + list of accepted transcriptions. Review shows count; "Save locally" → saved lesson **playable** (every type renders + is answerable); set JSON carries `requires_extensions: ["ext:al-...@1"]` | | |
| TC-0422 | Dictation in core type picker (#1895) | Main wizard (card-based), Step 3 "Generate exercise" → "Add exercise" opens picker "Choose exercise type". Beside six core types (Matching, Free text, Cloze, Word tiles, Picture choice, Multiple Choice) appears as **seventh option "Dictation"**. Click → a dictation exercise appended and opens directly in **same** editor as extension wizard (audio path + accepted transcriptions), gated through **same** validator (empty audio path / no transcription → save disabled; incomplete dictation also blocks "Continue" after step 4). After saving: saved lesson **carries `requires_extensions: ["ext:al-dictation@1"]`** (whether via core picker OR extension wizard) and is playable. **Regression:** existing extension wizard path for dictation works unchanged | | |
| TC-0423 | Extension types in core picker (#2508) | Main wizard (card-based), Step 3 "Generate exercise" → "Add exercise" opens "Choose exercise type". Under standard types (six core types + dictation) now appears second labeled group **"Extension types"** with Categorization, Error correction, Reading comprehension, Graded quiz, Image description and **Speak & Record** (#2817; Dictation does **not** appear twice). Click on one → extension exercise appended and opens directly in extension editor. Image description here **selectable** (image added in editor). "Save locally" → saved lesson carries `requires_extensions: ["ext:al-...@1"]` and is playable. **iOS standalone (added to home screen PWA, Dexie mode):** picker opens, both groups visible and tappable, chosen extension exercise saved and renders after reload. **Regression:** separate extension wizard works unchanged | | |
| TC-0424 | Dictation audio upload (#1911, Slice 3) | In dictation editor (core picker OR extension wizard) audio field shows an **"Upload audio"** button above a **"…assets/audio/clip.mp3"** path input field. Click Upload → file dialog offers MP3/OGG/WAV. Choose real clip → embedded **audio player + "Remove"** appear (path field remains empty; base64 blob not shown), list of accepted transcriptions continues working. Save lesson, play: **"Listen first" plays uploaded clip** in lesson (both storage modes, without assets folder – clip travels as Data-URI in lesson JSON and survives export/import). **Remove** deletes it. **Regression:** typed `assets/audio/…` path works as alternative (no upload). **Error:** too large file (> 2 MB) OR wrong format (e.g. `.mp4`) shows clear inline error and does not crash; nothing saved | | |
| TC-0425 | Image description authoring (#2095) | In extension wizard choose **Image description**. Editor shows **"Upload image"** button (label "Image to describe", NOT "(optional)"), visible size hint ("compressed and embedded, max. ~150 KB / 512 px, external links not allowed") and list **"Accepted answers"**. Upload real JPG/PNG/WebP → inline preview + "Remove" appear; image compressed as Data-URI (no assets folder needed). Save disabled until image AND ≥1 accepted answer. Save lesson, play: **image is shown**, type description, correct / almost / wrong shows solution. **Offline:** switch off network and reload – embedded image still shown (travels in lesson JSON, no remote URL). **Error:** an image not shrinkable under budget shows clear inline error, nothing saved. **iOS standalone (MANDATORY):** in installed iOS PWA create an image description lesson with uploaded photo, backup export (`.alb`), reinstall/delete, import → open lesson: image + accepted answers intact and image shown without network (proves embedded image survives iOS IndexedDB + backup round-trip, the known displacement risk area) | | |
| TC-0426 | Speak & Record authoring (#2817) | In extension wizard (step 1 → "Advanced task types") OR in core picker (step 3, second group "Extension types") choose **Speak & Record**. Editor shows text field **Sentence to speak** and below (reused) audio field from dictation editor ("Upload audio" + typed path, both optional). Save disabled while sentence empty; saving **without any audio is allowed** (exercise deliberately ungraded – no "Take over"/convert path appears, unlike dictation/image description). Save lesson, open in viewer: lesson loads **without `E-EXT-UNSUPPORTED`**, renderer appears (speaker button reads sentence aloud, "Show text" covers it, recording control lets learner record themselves). With uploaded reference clip: player plays own clip instead of device TTS. Saved lesson carries `requires_extensions: ["ext:al-speak-and-record@1"]`. **Regression:** Dictation + Image description work unchanged, especially their "→ free text" conversion remains visible (only at Speak & Record it is missing, by design) | | |
| TC-0427 | Keyboard pre-reveal (#3002, touch devices only) | In a lesson tap a free text or cloze field in LOWER screen half. On focus page scrolls field IMMEDIATELY into upper third (own app scroll, no whole-layout jump), keyboard opens below, field stays visible. Afterwards: tap other elements while field focused – taps land on visible target (no 1-2 line offset, that's #1569 core). A field already at TOP is NOT moved on focus; checkboxes/radios/dropdowns trigger no scroll. Desktop (mouse): no scroll on focus | | |
| TC-0428 | Tab bars one line on phone (#3012) | On real phone in portrait open **Contents**, **Progress** and **Dashboard** in turn. Each tab bar stands in **one** line, no label cut off or cramped, every tab at least 44px tappable. Previously content bar broke into two lines unnoticed on narrow devices (375px and below). **Tablet/Desktop comparison:** there tabs larger and more padded than on phone; switch at 640px window width (shrink desktop window and watch switchover). **Selection and keyboard:** exactly one tab active, Tab reaches every tab, Enter switches it, address carries tab (`?tab=`). **iOS standalone:** started from home screen same applies; after rotating landscape and back bar stays one line and does not jump | | |
| TC-0429 | Create button in "My Lessons" (#3007) | Prerequisite: at least one own lesson exists (otherwise section not shown). Contents → Import open → in section **My Lessons** beside "Combine into set" button **"Create new lesson"**. Click → lesson wizard opens. Button remains visible while multi-selection for combining is active. On phone: both header buttons at least 44px high and wrap cleanly, title remains readable. **iOS standalone:** started from home screen button behaves same, wizard opens in same view without browser bar | | |
| TC-0430 | "Create" tab in Content Hub (#3006) | Open `/content` → tab bar shows **four** tabs: Discover, My Content, Import, **Create**. Click Create → lesson wizard appears in tab, address `/content?tab=create`. **Old address:** call `/create-lesson` directly → redirects to `/content?tab=create`, wizard there (no 404, no duplicate page). **Edit deep link remains standalone:** for own lesson choose "Edit" → `/create-lesson/edit/...` opens prefilled wizard as own page, NOT in tab. **Other entries:** "Create new lesson" button on dashboard and link in Discover still lead to wizard. **In Import tab** button "Create new lesson" no longer there (tab replaces it); remaining four actions (Import lesson, Import chat, Anki export, Learning path) unchanged. **Order:** Settings → General → Order of content tabs also lists Create and can move it; new order applies without reload. Who set own order before this version finds Create at end of list, remaining three unchanged. **Phone (#3006 on bar from #3012):** on real phone in portrait check if four tabs fit in ONE line. Measured in container (Chromium, German labels) they need 337.1px with compact bar and fit from 375px device width; without it they needed 451.7px and fit on no phone. On very narrow device (320px, iPhone SE first gen) bar still breaks into two lines – that's defined escape, no error. If it breaks on device from 375px, that's to be REPORTED: then measurement doesn't hold, and countermeasure is own decision. **iOS standalone:** start app from home screen (without browser bar), open `/content` → same tab bar, click Create switches tab without page change, and Back gesture does not leave app. Then remove app from app switcher and restart → last chosen tab not "frozen", `/content` starts again on first configured tab | | |
| TC-0431 | Update badge in header (#2904) | An installed content set has a newer version (e.g. in content browser tap "Update available" on a set OR raise set manifest version in test repo). Reload/reopen app: **without** visiting `/content` an **Update badge** ("N updates") appears beside repetition badge in header with link to `/content?tab=my`. Click → lands on tab **My Content** (#2998: regardless of tab order configured in Settings → General, even if Import or Discover first), affected set shows there **"Update available"** in row (matching badge value). **Apply all (#3001):** press header button **"Update"** (`content-refresh`) → list reloaded AND every set with "Update available" updated one after another; button stays disabled until end, then ONE collective toast "N sets updated." (no toast per set). Without pending updates: toast "All sets up to date.", no download. A breaking update (#2128, progress affected) is NOT applied: hint toast "Withheld because your progress would be affected: <Set Title>. Confirm each update via the set's update button." (#3081: names EVERY withheld set by title, multiple comma-separated, and remains until closed via X), set keeps "Update available" and individually confirmed via row button. **List view (#3081):** in list view (toggle right above list) set row shows marker "Update available" and download icon button (`content-list-set-<id>-update-button`, tooltip "Update"); on phone (under 640 px) marker and button slide into own line under title (right-aligned, #3092), title keeps same width as without update; click opens same #2128 protection dialog as tile button, otherwise directly updates; current sets show neither marker nor button. **After applying (#2985):** perform update(s) on `/content` (header button, row button or repo source sync) → badge counter drops **immediately without reload**; when all updates applied, badge disappears (withheld breaking updates keep counting until manually decided – that's correct). **No update available:** badge appears **not** (no empty pill in header). **Fault tolerance:** switch off network at app start → no crash, no error toast, header renders normally (badge simply invisible, it's accompanying chrome, no blocking load state) | | |
| TC-0432 | Multiple-choice single/multi toggle (#1888) | [E2E: `mc-single-multi-toggle.spec.ts`] In MC inline editor (step 3, `ExerciseEditor`) mode switch ("How many answers correct?") as segmented control **at very top, before first option row**. New MC exercise (AI-generated OR manually created): default **"Allow one answer"**, option markers are radios (exactly one correct). Switch to **"Allow multiple answers"** → markers become checkboxes, two correct possible, saved exercise playable with multi-selection. Back to "One answer" → reduced to exactly one correct. An existing MC exercise with set `multiple` value opens **unchanged** in original state | | |
| TC-0433 | Explanation in inline editor (#2992) | In inline editor of every exercise (step 3, `ExerciseEditor` AND `ExtensionExerciseEditor`) under type-specific fields stands Markdown text field **"Explanation after answer (optional, Markdown)"** with hint line and char counter "n / 2000 chars". As long as field empty, button **"Insert template"**: click fills scaffold (**Rule**, **Word by word**, **Further examples**, **Typical error**) and button disappears. Type text, save, reopen line → text (trimmed) there; save lesson and play → after answer box "Explanation" with rendered Markdown appears (#2991). Completely empty field and save → saved exercise carries NO `explanation` field (no empty string in JSON). More than 2000 chars not typable (maxlength); loaded exercise with longer explanation shows "Explanation is too long …" and save locked until shortened | | |
| TC-0926 | Inline editor follows engine rules (#3387) | In inline editor (step 3) reduce a matching to **one** complete pair → save active and exercise saved with this one pair. Without complete pair save locked with "Add at least one complete pair". Repeat a left term in other spelling (`un` / `UN`) → locked with hint every term may occur only once. A cloze in mode "Selection" without distractor → locked with "A selection gap needs at least one distractor". Open a forked set with a `from_cards` matching (e.g. `psych-rhetorik`, lesson 1) and edit its exercise → save active (previously permanently locked). In every case: what editor allows saving, also allows saving as lesson | | |
| TC-0928 | Local save checks validity, sharing checks engine minima (#3389) | New lesson with 5 cards, in step 3 only **one** matching created or kept → hint reads "At least 5 exercises needed for sharing", and "Continue" active. With zero exercises "Continue" blocked with "Create at least one exercise to continue." In step 4 under "Needed for sharing" three lines (at least 5 exercises, at least 2 exercise types, every exercise has enough answers or pairs). "Save locally" active, "Save and share" locked. With generator (matching + free text, 10 exercises) third line red as long as one free text exercise has only one accepted answer; after second answer for each it turns green and "Save and share" active. Click opens "My Content" with share wizard for exactly this lesson (#3660); it reports no minimum error. When editing a saved lesson there are no sharing lines | | |
| TC-0434 | Convert task type → free text (EXP-050 Stage 1, #2511) | In inline editor (step 3, `ExerciseEditor`) of a **Word tiles** or **Multiple choice** exercise stands top field **"Task type"** with current type and alternative **"Free text"**. Switch to "Free text": fields switch to free text editor, **accepted answer prefilled** (word tiles: assembled tile row; MC: correct option, wrong options move to distractors). Save and play exercise as free text. For other exercise types (free text, matching, cloze, picture choice) **no** selection field appears. Expectation: learning progress of converted exercise preserved (same answer key), cancel discards conversion | | |
| TC-0435 | Convert extension task → free text (EXP-050 Stage 1, #2511) | Edit an **existing lesson with a dictation or image description exercise** (not pure "Add extension task" flow). In inline editor of dictation/image description line same selection field **"Task type"** with alternative **"Free text"**. Switch to "Free text": editor **switches to free text editor**, accepted transcriptions/answers prefilled as accepted answers (audio/image omitted). Save → lesson now contains a free text exercise. **Cancel** after switching restores **original dictation/image description exercise**. Important: In pure "Add extension tasks" flow (`ExtensionSteps`) selection field does **not** appear (there a core type is not valid) | | |
| TC-0436 | Convert error correction + cloze → free text (EXP-050 Stage 2, #2511) | When editing an existing lesson: - An **error correction** exercise (`ext:al-error-correction`) carries same "Task type" selection field; choose "Free text" → accepted correction prefilled as answer, **no follow-up question** (key-preserving). - A **cloze** (cloze, selection/type mode) with **exactly one gap**: choose "Free text" → prefilled, **no follow-up question**. - A **cloze with multiple gaps**: choose "Free text" → **confirmation dialog appears** ("Convert task type?", red), because only first answer retained and learning progress of others not carried over. **Confirm** converts (first gap as free text answer), **Cancel** leaves cloze unchanged. - A **multiselect cloze** carries **no** selection field (not offered) | | |
| TC-0437 | Convert free text → multiple choice / cloze (EXP-050 Stage 3, #2511) | When editing an existing lesson open a **free text** exercise. The "Task type" selection field now offers **"Multiple Choice"** and **"Cloze"**. - **→ Multiple Choice:** accepted answer becomes **correct option**; if free text has distractors, they fill wrong options (then directly valid). Without distractors stands **one empty option** and **"Save" locked** until second different option entered (validator hint appears). No follow-up question (key-preserving). - **→ Cloze:** creates one-gap cloze (`___`) with answer in gap, directly valid; supplement sentence around gap and save. - Expectation: `id`/`stable_id` unchanged, learning progress preserved (same answer key). | | |
| TC-0438 | Convert graded quiz ↔ reading comprehension (EXP-050 Stage 3b, #2511) | When editing existing lesson (line in `ExerciseGenerator`, not pure "Add extension task" flow): - **Graded quiz → Reading comprehension:** choose "Reading comprehension" in "Task type" field → editor **remains extension editor**, questions remain, but **passage empty** and **"Save" locked** until text entered. (Points per question omitted.) - **Reading comprehension → Graded quiz:** choose "Graded quiz" → passage omitted, each question gets **1 point** (directly valid), pass threshold 60 %. - Edge case: if a multiple-choice question has **multiple correct** options, red confirmation dialog appears (key moves); otherwise no follow-up question. | | |
| TC-0439 | Suggest empty fields via AI after conversion (EXP-050 Stage 4, #2511) | After a conversion (stage 3) fill empty target field via AI. Button appears **only while field empty** (at multiple choice: while fewer than three wrong options present). - **Multiple choice → "Suggest wrong answers via AI":** correct answer untouched; AI adds missing wrong options. Already typed options and correct answer **never overwritten**. Suggestions equal to answer, too short or duplicates discarded ("rather one less"); if nothing remains, hint to add wrong answer manually. - **Cloze → "Suggest sentence via AI":** only if sentence still bare placeholder `___` → AI delivers example sentence where answer appears as `___`. Afterwards button gone. - **Reading comprehension → "Suggest reading text via AI":** only at empty passage and at least one question → AI writes reading text for questions. - **Without own AI key (BYOK):** button grayed but tappable; tap/focus shows hint with link to **AI settings** and triggers **no** AI request. - Under each button hint that they are AI drafts to check/adapt before saving. (Visual check: desktop + mobile.) | | |
| TC-0440 | Annotate token roles (#3072) | Step 2, create a card (e.g. front "der Hund in dem Garten", back "the dog in the garden"), then on line "Edit" open. Under image field stands "Token roles (optional)". Check in sequence: (a) Type a word NOT exactly on front (e.g. "Katze") → "Add" stays gray and below appears message word does not occur like that. Same for wrong case ("der" instead of "Der", if front starts capital). (b) Type word exactly like front, choose role in dropdown, "Add" → line appears with word and role name. (c) Same word again → message it is already annotated. (d) Dropdown offers EXACTLY seven roles (Article, Noun, Verb, Adjective, Preposition, Gender marker, Tense marker) and no free text field. (e) Save, reopen card for edit → annotations still there. (f) Phone width (under 769 px, #3087): input line stacked (word field full width, dropdown full width, "Add" below), nothing sticks out of card; from tablet width stays one line and word field fills remaining space | | |
| TC-0441 | Suggest roles (#3072) | In same line click "Suggest roles". For German front with articles/prepositions list fills (at "der Hund in dem Garten": der = Article, in = Preposition, dem = Article). Nouns and verbs NOT suggested, intentional. For front without such words (e.g. "Hund läuft") instead hint no word recognized, list remains empty. Under list hint suggestions are guessed and every line must be checked. | | |
| TC-1017 | New lesson with colliding set ID (#4023) | My Content → "Create new lesson": choose a title whose title-derived set ID already belongs to an own set (e.g. two non-Latin titles that used to yield the same ID) → "Save locally". Expectation: a fresh, non-colliding ID is assigned (e.g. "...-copy"); the existing set is NOT replaced and stays unchanged. Applies to both storage modes (API + Dexie). | | |

### TS-0055 Card Image Upload (#1763 / #1764) [E2E: `card-image-upload.spec.ts`]

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0442 | Field "Image (optional)" with "Upload image" button; after upload 64x64 preview + "Remove" | | | |
| TC-0443 | Only JPEG / PNG / WebP accepted; other type → inline error (role=alert), no crash | | | |
| TC-0444 | Large file downscaled (≤512px edge, ~150 KiB cap); undecodable file → error instead of crash | | | |
| TC-0445 | "Advanced: Use asset path" keeps manual `img/…png` field (for repo-published sets) | | | |
| TC-0446 | Round-trip: card with uploaded image → export → re-import → image retained | | | |
| TC-0447 | Known limit: uploaded data-URI images still NOT rendered in played picture_choice exercise (engine `src` cap) | | | |

### TS-0056 Lesson Player UX (v2.3.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0448 | Pause button now in sticky footer (#1644), pausing works from there | | | |
| TC-0449 | Position before first exercise (#3075): open lesson, click through two theory steps only, answer NO exercise, reload page → Resume dialog appears, "Continue" lands on last open step (previously: restart at step 1 without dialog) | | | |
| TC-0450 | Pause button before first exercise (#3075): as above, then press pause button in footer → Continue/Pause/Abort dialog appears (previously: left lesson silently); "Pause" → lesson stands on dashboard under "Paused lessons" | | | |
| TC-0919 | Without learning profile (#3364): in private window without onboarding open a lesson → top stands "Create learning profile to save your progress" with link "Create learning profile" leading to onboarding; with profile hint missing | | | |
| TC-0451 | Leave via app navigation (#3075): answer one exercise, then two theory steps further, then leave via menu (Hamburger → "Settings"), logo or browser back → lesson stands under "Paused lessons"; "Continue" there opens resume dialog and lands on theory step where you were (not on exercise before); on phone same via menu drawer [E2E: `lesson-pause-position.spec.ts`] | | | |
| TC-0917 | App switch mid-lesson (#3361): answer one exercise, lock phone or switch to another app/tab and return → NO dialog "Continue lesson?", lesson continues at same step; on dashboard afterwards NOT under "Paused lessons" | | | |
| TC-0918 | "Restart" in resume dialog (#3361): open paused lesson, "Restart" → follow-up "Start from beginning?" appears; "Back to options" returns to selection, nothing reset; again "Restart" and in follow-up "Restart" → lesson begins at step 1 | | | |
| TC-0930 | Scroll back behind an exercise (#3365): play lesson past second exercise, then with "Back" go to theory step before and leave lesson via logo → on dashboard in card "Continue learning" on "Continue", in dialog "Continue" → lesson opens exactly this theory step (previously: step after last exercise) | | | |
| TC-0452 | Auto-continue + "Back" (#1921): Setting "Auto-continue" (Settings → Learning) ON → answer one exercise correctly, app jumps automatically to next task → then click "Back": previous (already solved) task remains and does NOT immediately jump forward again; "Continue" button remains clickable | | | |
| TC-0453 | Title area slimmer, no in-lesson description anymore (#1635) | | | |
| TC-0454 | Lesson summary shows only ONE favorite button (#1649) [E2E: `lesson-summary-favorite.spec.ts`] | | | |
| TC-0455 | Skip-to-content link visible when tabbing from top (#1727, a11y) | | | |
| TC-0456 | **[MOBILE/VoiceOver, non-blocking] Selection fields announced named (#2037)** | Enable iOS VoiceOver, open `/create-lesson` step 1 and swipe over selection fields (domain, language(s), level): VoiceOver says respective VISIBLE label plus chosen value (e.g. "Level, A1, selection field") – NOT just value and not "Button" without name. Same in share wizard and chat import language choosers. Automated covered via axe (`select-a11y.spec.ts`); this point is counter-probe with real screen reader in next iOS session | | |

### TS-0057 Invalid lesson: friendly error message (#1808 / #1824)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0457 | German umlaut cards (`währung`, `präsenz`) load correctly | App accepts Unicode lowercase letters in card ids/tags, #1808 | | |
| TC-0458 | A truly broken lesson shows OUTSIDE dev mode a friendly message ("… invalid or damaged data … contact author"), NOT raw error dump (#1824) | | | |
| TC-0459 | With dev mode ON (Settings): technical detail text appears again appended | | | |

### TS-0058 Diagnosis Probe: Settings Switch + Protocol (#2782)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0460 | Settings → Diagnosis & Support: switch "Tap and viewport probe" on – measurement bar appears IMMEDIATELY at top (without reload); off removes it immediately | | | |
| TC-0461 | With active probe: tap somewhere, then in settings "Copy protocol" – clipboard contains entry (line with `tap` and `deltaY=`); counter beside shows > 0 recorded events | | | |
| TC-0462 | Reload page: counter remains (protocol survives reload); "Clear protocol" sets to 0 | | | |
| TC-0463 | `?vvdiag=1` appended to URL activates same probe; settings switch then shows ON (shared flag) | | | |
| TC-0464 | "Show measurement bar" OFF: bar disappears immediately, header/menu free again – but new taps still increase protocol counter (recording continues invisibly, #2785) | | | |

### TS-0059 AI Check: Adopt Suggestions (AIV-07, #3060)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0465 | Browser mode with configured AI key, own lesson (Contents > My Lessons) with deliberate error on a card (e.g. "casa" instead of "la casa"); run "Check with AI": report lists card, footer carries button "Adopt suggestions" | | | |
| TC-0466 | "Adopt suggestions": a table with lesson, card, field, "Current" and "Suggestion", each row checked; below number of hints without adoptable value (if present); confirm button counts "N fields in M cards" | | | |
| TC-0467 | Check one row, confirm: only checked fields change (open lesson or check in editor), title, languages, level and description of set remain; toast "N fields adopted"; lesson progress preserved | | | |
| TC-0468 | In result "Undo last adoption": fields carry old value again, toast "Adoption undone."; undo button disappears | | | |
| TC-0469 | Close dialog and open "Check with AI" again: no cached report anymore, cost estimate appears (report discarded after adoption) | | | |
| TC-0470 | Downloaded set (not own): "Adopt suggestions" disabled with tooltip "Own lessons only." | | | |

### TS-0060 Settings > Plugins: Installed Plugins (#3055)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0471 | Desktop app (API mode), Settings → Plugins: top card "Installed Plugins" with one line per loaded plugin, alphabetically: Name, Version, Source ("Package") and activation time formatted in app language; below unchanged card "Learning Repository" | | | |
| TC-0472 | Right after opening briefly "Plugins are being read…", then list; with running backend no error, no toast | | | |
| TC-0473 | Stop backend, reload tab: card shows line "Plugin status could not be read: …" and toast carries same message; card "Learning Repository" remains visible | | | |
| TC-0474 | Browser mode (GitHub Pages / Dexie): card remains visible with hint "Only available with desktop app."; DevTools > Network shows no call to /api/plugins/health | | | |
| TC-0936 | Card "Learning Repository", fresh install: field "Repository directory" empty, below stands "Leave empty for default: repos in data directory (see About)", no fixed Linux path; at 375 px hint wraps instead of cut off (#3451) | | | |
| TC-0937 | Desktop app, Git persistence on, field left empty, save, on learning repository page "Save in Git": Toast "Saved in Git: <Commit>"; on disk folder "repos/<Project-ID>/" with README.md under data directory shown by Settings > About; an entered own path still wins | | |

### TS-0061 Diagnosis Probe: Mis-tap Marking + Actions (#3043)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0475 | Probe ON, measurement bar visible: bar shows next to "Copy values" and "Details" button "Off target!" | | | |
| TC-0476 | Tap somewhere, then tap "Off target!", then "Details": report has section `actions (newest first)` with a `mark` line whose `target=` names just tapped element; tap counter ("N taps") NOT increased by button | | | |
| TC-0477 | On lesson page tap an answer tile: `actions` section gets `click` line with `target=`, `downTarget=` and `mismatch=0`; tap a text field additionally yields `focus` line with `top=`/`bottom=`/`vis=` | | | |
| TC-0478 | Last tap line of bar additionally carries `hit=`, `above1=`, `above2=`, `pageY=`, `screenY=`, `hdrTop=`, `ftrBot=`, `room=` and `focusTop=`/`focusBot=`/`focusVis=`; in settings "Copy protocol" delivers same fields plus `click`/`focus`/`mark` entries | | | |

### TS-0062 Sticky Button for Measurement Bar (#2799)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0479 | Settings → Diagnosis & Support: switch "Sticky button for measurement bar" on (probe must be ON) – a round floating button appears IMMEDIATELY bottom left | | | |
| TC-0480 | Tap button: measurement bar disappears (exactly like "Show measurement bar" OFF); tap again: it reappears – settings switch "Show measurement bar" mirrors every tap (shared flag) | | | |
| TC-0481 | Under switch appears position choice (4 corners): choose "Top right" – button jumps immediately to corner; default "Bottom left" | | | |
| TC-0482 | Taps ON button do NOT appear in diagnosis protocol (counter in settings stays when toggling) | | | |
| TC-0483 | With active bottom tab bar (#2786): button in bottom corner floats ABOVE tab bar, covers no tabs | | | |
| TC-0484 | Probe OFF: button disappears with (without probe no bar to toggle) | | | |

### TS-0063 Menu Position Mobile: Bottom Tab Bar as Option (#2786)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0485 | Settings → General > UI: "Menu position (mobile)" stands on "Top (menu button)" (standard) – NO bottom bar | | | |
| TC-0486 | Choose "Bottom (tab bar)": bar appears IMMEDIATELY at bottom (Learning/Contents/Learning path/Progress/More); content not covered by it (scroll reserve at bottom) | | | |
| TC-0487 | With bottom bar: hamburger menu at top still works | | | |
| TC-0488 | In a running lesson and on landing/onboarding/assessment bar remains hidden (lesson footer keeps bottom edge) | | | |
| TC-0489 | Back to "Top": bar disappears immediately; setting survives reload | | |

### TS-0064 Header on Phone: Menu Button and Logo Stay with Many Badges (#3123)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0490 | Phone (375 and 430 px wide, e.g. iPhone 14 Pro Max) with due repetitions, available set update and XP: open dashboard. Menu button top left has full width (no narrow stroke) and logo beside it visible | | | |
| TC-0491 | Badges on phone show only number beside symbol ("718" instead of "718 due", "1" instead of "1 updates"); tooltip / reading aloud still names full text | | | |
| TC-0492 | If badges don't fit next to menu button and logo, they wrap right-aligned into second line; nothing cut off, page no horizontal scroll | | | |
| TC-0493 | Desktop from 1280 px: header one line, also at 1280 px with due repetitions (#3339): both badge symbols full size, XP display two-line ("Level 2" / "100 XP"). Under 1536 px badges show only number, from 1536 px full text | | |
| TC-0924 | Tablet and narrow laptop (between 769 and 1279 px, e.g. 1024 px or iPad landscape, #3355): top menu button instead of link bar; menu opens navigation as dropdown list, nothing protrudes beyond right edge, page no horizontal scroll | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 2: Settings, navigation, summary, Create-Lesson).*
