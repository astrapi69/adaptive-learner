# Testplan: Learning — Content Hub, Discover, Dashboard, Diagnosis & Support — PRIO 4

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 4
- **Issues**: #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4148, #4249, #4276, #4255, #4251
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

> This section and the next one are for the older test cases. A test case that starts with "You need" names
> everything itself, and one run in the preview is enough.

| What | Details |
|------|---------|
| Device | iPhone (iOS PWA/standalone) + desktop/Ubuntu |
| Version | Current `develop` or latest release |
| Content | Downloaded sets with progress, own lessons, content repos |
| Storage modes | BOTH must be checked (API + Dexie), logic is mode-independent |

## 2. Setup Before the First Test Case

1. Open the app.
2. Have at least one downloaded set with progress available.
3. Have a content repo connected (if applicable).

## 3. Test Cases

### TS-0065 Step Switch on Phone: Anchor Top, Footer Bottom (#3126)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0494 | **[MOBILE] After a long text the exercise starts at the top ([#3126](https://github.com/astrapi69/adaptive-learner/issues/3126))**<br>You need: an iPhone and the set "French A2 - Elementary" ("Content" > "Discover" > "Download").<br>1. Open "Learning Path", tap "All sets" and the set, then the lesson "Review and text production".<br>2. Scroll every text to the very bottom and tap "Next" until the first exercise comes. Do not swipe.<br>3. Hold the iPhone sideways and upright again. | after 2: The heading of the exercise is at the top, "Check" at the bottom edge. There is no empty area in between.<br>after 3: After each turn you see the beginning of the exercise again and "Check" at the bottom.<br>Automated: `e2e/dexie/lesson-step-reanchor.spec.ts` and `e2e/dexie/lesson-rotation.spec.ts` (both in a browser on a computer).<br>By hand only: Safari on a real iPhone, where the fault appeared. | | |
| TC-0496 | The same from a short onto a long step: the anchor is at the top, the content scrolls normally | | | |
| TC-0497 | With "Reduce motion" in the system: the jump happens without animation, same result | | | |

### TS-0066 Settings > Data: Cleanup Cards (#2955)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0499 | Settings > Data: the "Maximum lesson size" card sits directly below "Offline cache"; the "Paused lessons on the Dashboard" card sits directly above "Disconnected content" (with no disconnected content, directly above the danger zone) | | | |
| TC-0500 | Settings > Learning ends with "Gamification"; neither card is there any more | | | |
| TC-0501 | Set "Steps per part" to 15, reload the page: the value stays 15; set "Hide paused lessons older than" to "60 days", reload: the choice stays "60 days" | | | |
| TC-0502 | Repeat both in browser mode (Settings > Data > storage mode): same behaviour | | | |
| TC-0916 | Set the window to "7 days": a lesson paused more than 7 days ago is missing from the paused-lessons card on the Dashboard, but it is not abandoned: opened, it resumes at its position with its answers (#3360; backdate the pause via the device date or a backup file) | | | |

### TS-0067 Position + Navigation in Set (#2793)

> TC-0505 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0503 | Inside a lesson from a set, the header shows "Lesson N of M" with the correct number | | | |
| TC-0504 | The left arrow opens the PREVIOUS lesson of the set; the right arrow the next one | | | |
| TC-0506 | After jumping, the readout shows the new position | | | |
| TC-0507 | For a standalone lesson without a set (e.g. an own lesson) the position row is absent entirely | | | |

### TS-0068 First Display: No Language Mix (#2796)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0508 | Reload the app with a German UI (clear the cache): landing page, navigation, install hint, update banner and offline notice are German immediately - no English text, no raw key like `landing.intro` | | | |
| TC-0509 | Same in airplane mode / offline: the strings stay German (the first paint needs no network) | | | |
| TC-0510 | Update banner: "Was ist neu?", "Release-Seite", "Später" carry readable labels (not empty, sufficient contrast) | | | |

### TS-0069 Evaluation at Set End (#2792)

> TC-0513 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0511 | Finish the last lesson of a set: the completion card offers "View review" as the first action, "View Set" beside it | | | |
| TC-0512 | The review shows four headline figures (total mistakes, mastered percentage, still open, time spent) and below them mistakes per lesson, per exercise type, and the biggest weak spots with your own wrong answer next to the correct one | | | |
| TC-0514 | "Practise mistakes" leads into the set's review session, "Back to the set" to the set page | | | |
| TC-0515 | **Set without a mistake (#4332):** finish every lesson of a set without a mistake (pick a short set), then press "View review" on the completion card. "Total mistakes" and "Still open" read 0. "Practise mistakes" is visible but greyed out and cannot be pressed; next to it stands "No open mistakes right now.". "Back to the set" works. Automated: `e2e/dexie/practice-action.spec.ts`; a screen reader reading out the reason is manual only | | | |
| TC-0516 | Check both in browser mode (no server) - the figures come from the local database there | | | |

### TS-0070 Learning Path Set: "Repeat All" Resets Results (#3170)

> TC-0519 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0517 | Open the learning path and expand a set with results: the action bar shows "Repeat everything" (`set-reset-results-<id>`) next to "Train errors"; a never-started set does not show the button | | | |
| TC-0518 | Press it: the confirmation "Reset all results?" names the set title, the number of lessons with results, that score, stars and study time are reset, that the previous run's mistakes stay as history and that XP and badges are unchanged; below it "Average so far: N%" (for a set without a scored lesson "No average yet.") | | | |
| TC-0520 | "Reset and start over": success toast, lesson 1 of the set opens; back on the learning path the set shows no stars and no progress, "Train errors" is gone (new run, as with "Work through again") | | | |
| TC-0521 | A set marked "Completed" or "Deferred" in My Content is listed under "Active" again after the reset (status filter in My Content); the dashboard's "Continue Learning" shows it as a started set again, not as done | | | |
| TC-0522 | Dashboard: XP and badges are unchanged after the reset | | | |
| TC-0523 | Check both: desktop app (API mode) and browser mode without a server (Dexie) - the reset writes to both stores | | | |

### TS-0071 Set Page: Lesson List + Progress (#2793 Stages 2-3)

> TC-0530, TC-0531 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0524 | Open a set page (/content/set/<id> or via a shared link): below the set details, ALL lessons are listed with their number | | | |
| TC-0525 | The list header shows "{x} of {y} lessons completed" | | | |
| TC-0526 | Completed lessons show a green checkmark plus their score; the first unfinished one carries the "Continue here" marker (#2935) | | | |
| TC-0527 | Clicking any row opens exactly that lesson - including one far back in the set | | | |
| TC-0528 | Inside a running lesson the set name in the header is clickable and leads to that same list | | | |
| TC-0529 | With no recorded progress the list still appears, just without markers | | | |

### TS-0072 Summary: All Answers with Question (#2807)

> TC-0535, TC-0536 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0532 | Finish a lesson, open "View all answers" (the "Answers overview" section switched on in Settings, or "Detailed evaluation" pressed, #3124): every row with something to show is expandable (title + score stay visible) | | | |
| TC-0533 | Expanded, the QUESTION sits above the answers - including on a partially correct row like "2 / 3", which previously showed nothing | | | |
| TC-0534 | Choice/matching exercises (no text answer) show question and correct answer | | | |

### TS-0073 Summary: Detailed Evaluation on Button Press (#3031)

> TC-0538, TC-0539, TC-0540, TC-0541, TC-0542 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0537 | Finish a lesson: the "Detailed evaluation" button sits directly under the heading | | | |
| TC-0543 | The correction round stays collapsed in the detailed view too (no keyboard pops up on the phone) | | | |
| TC-0544 | Toggling keeps the button in place, the page does not jump | | | |

### TS-0074 Summary: Detailed Evaluation Like at Set End (#3124)

> TC-0545, TC-0547, TC-0549, TC-0551 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0546 | Below it four key figures (Total mistakes, Mastered, Still open, Time spent), "Mistakes per exercise type" and "Biggest weak spots" with the own wrong answer struck through next to the correct one; "Mistakes per lesson" is NOT there (it is a single lesson) | | | |
| TC-0548 | The numbers match the set review (Content > set > "Open review") for the same lesson | | | |
| TC-0550 | **Lesson without a mistake (#4332):** finish a lesson in which no mistake was ever made, answering everything correctly; then press "Detailed evaluation". "Total mistakes" and "Still open" read 0. "Practise mistakes" is visible but greyed out and cannot be pressed; next to it stands "No open mistakes right now.". Cross-check: repeat the same lesson and answer one exercise wrongly, the button is active again. Automated: `e2e/dexie/practice-action.spec.ts` (no mistake), `LessonSummary.detailed.test.tsx` (open mistake) | | | |
| TC-0552 | The button's tooltip names key figures, exercise types and weak spots | | | |

### TS-0075 Summary: Compact Default, One Screen (#3124)

> TC-0557 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0553 | Fresh install (or Settings > Learning > "Lesson summary" with only "Result and statistics" and "XP reward" ticked): finish a lesson - the summary shows stars, score, time, "+N XP" and directly below "Next lesson", "Practice again" and "Back"; no favorites hint, no sharing, no answers overview, no export, no "Why you missed these", no correction round, no next-step cards (if the run had mistakes, only the "Fix mistakes (N)" button sits above them, #3575) | | | |
| TC-0554 | On a phone (portrait): everything down to the continue buttons is visible without scrolling | | | |
| TC-0555 | "Detailed evaluation": the set-style review and every switched-off section appear (favorite, share, all answers expanded, export, "Why you missed these", fix mistakes, next steps); "Compact evaluation" takes them away again | | | |
| TC-0556 | Settings > Learning > "Lesson summary": nine rows, "Why you missed these" sits directly above the correction-round row; only Result and XP are ticked; tick a row (e.g. Next-step suggestions), finish a lesson: the section is part of the compact view for good | | | |
| TC-0558 | "Why you missed these" ticked but "Explanations after the answer" (Review) off: the block is missing from the compact view and only appears in the detailed evaluation | | | |
| TC-0931 | **Fix mistakes from the compact view (#3575):** compact default, finish a lesson with two exercises answered wrong: "Fix mistakes (2)" sits above the continue buttons without any section ticked in Settings. Tap it: the correction round opens directly on the first exercise (no second click on "Fix now"), the button disappears. Solve one correctly, reload or finish the lesson again: "1 of 2 corrected" and "Fix mistakes (1)". All corrected: only "2 of 2 corrected", no button. A lesson without mistakes: neither button nor line. On a phone (375 px) without horizontal scrolling | | | |
| TC-0932 | **Correction summary after correcting (#3575):** finish a lesson with two mistakes (one a free-text exercise with its own explanation), tap "Fix mistakes" and finish the correction round, one right and one wrong: below the round, "Your corrections" appears with "First try: x of y correct", "1 of 2 corrected" and both mistakes; the corrected one carries "Corrected", the open one "Still open" with your own wrong answer, the correct answer and the exercise's explanation. Then "Redo all exercises" to the end: below "Back to lesson" the same summary shows the new state. A set's flash round ends with the score only. Both in API and browser mode, on a phone (375 px) without horizontal scrolling | | | |
| TC-0933 | **Marks in the detailed evaluation (#3575):** finish a lesson with two mistakes, correct one of them (correction round or Retry errors), then open "Detailed evaluation": in the answers overview every wrongly answered exercise carries "Corrected" or "Still open", exercises answered right carry no mark. In "Why you missed these" the open mistake shows "Still open", the corrected one stays in the list with its question, first answer, correct answer and "Corrected". The compact view shows none of these marks. Both in API and browser mode, on a phone (375 px) without horizontal scrolling | | | |

> Note for all steps of this plan that use export, sharing, favorite, all answers, "Why you missed these", fix errors or next-steps cards: enable the section in settings beforehand or press "Detailed evaluation" (#3124).

### TS-0076 Leaving Lesson Leads to Set (#2811)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0559 | Pause and leave a set lesson: the app lands on the SET page with the lesson list, not on "My content" | | | |
| TC-0560 | "Exit" after the summary: the set page too - the lesson just finished is marked completed there | | | |
| TC-0561 | A lesson without a set (own lesson, standalone import) still lands on "My content" | | | |

### TS-0077 Share Result as Image (#2813)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0562 | After a lesson press "Share image only" next to "Share": the share sheet opens WITH the result card and WITHOUT text or link | | | |
| TC-0563 | **[MOBILE] Share the result as a picture on Facebook ([#2813](https://github.com/astrapi69/adaptive-learner/issues/2813))**<br>You need: a phone with the Facebook app and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Under "Settings" > "Learning" > "Lesson summary", switch on "Share result". It is off by default.<br>2. Open "Content" > "Import" > "Import table", import the file and tap "Play" at the set, and finish the lesson.<br>3. Tap "Share image only" and close the phone's selection without choosing anything.<br>4. Tap "Share image only" again, choose Facebook and look at the post before you send or discard it. | after 3: Nothing else happens. There is no new picture in the downloads folder.<br>after 4: The post contains a picture with the name of the lesson, the stars and the percentage, not the general picture of the app. Everything on it is easy to read, nothing is cut off.<br>Automated: `frontend/src/lib/share/share-image.test.ts` (only the picture goes to the phone, cancelling saves nothing).<br>By hand only: what Facebook makes of it and whether the picture looks good. | | |
| TC-0565 | On desktop (no share sheet): the image downloads, toast "Image saved" | | | |

### TS-0078 New Tab "Diagnosis & Support" Unites Error Report + Probe (#2789)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0567 | Settings > Info: between "Help" and "About" there is now "Diagnostics & Support" | | | |
| TC-0568 | It shows the Support section first ("Create error report", formerly under "About"), then the Diagnostics section with Developer Mode (formerly under "General > Interface") and the tap/viewport probe (formerly under "General > Diagnostics") | | | |
| TC-0569 | "About" still shows version, strand and links, but no Support button anymore | | | |
| TC-0570 | "General" still shows the menu position, but no Developer Mode toggle and no Diagnostics section anymore | | | |
| TC-0571 | The direct link `?tab=diagnostics` opens the tab immediately | | | |

### TS-0136 Error Report: Environment and Action Log Only on Demand (#3804)

> TC-0981, TC-0983 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0979 | Settings > Diagnostics & Support > "Create error report": "Error message and stacktrace" is ticked and locked, "Environment info" and "Action history" are NOT ticked; the same after "Report Issue" in an error toast | | | |
| TC-0980 | Without ticking anything: "Show preview" shows neither "## Environment" nor "## Action history", and the issue form that "Open on GitHub" opens contains neither section | | | |
| TC-0982 | "Action history" ticked: preview and GitHub form contain "## Action history"; "Environment info" ticked: both contain "## Environment" (version, browser, OS, route) | | | |

### TS-0079 Discover + Registry (since v2.2.0)

> TC-0573, TC-0574, TC-1006, TC-1007, TC-1008, TC-0575, TC-0578 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0572 | Source-language filter as a visible chip on first view (no longer hidden behind "Filter"), "All languages" persists across reload (#1699/#1701) | | | |
| TC-1005 | Short set link for a set of a recommended repository not added yet (#3819): open `/content/set/ki-einsteiger-from-de` in a fresh profile - the card shows the title, level, lesson count and "From the repository KI", plus the note that starting adds the repository; "Add & start" connects the repository, downloads the set and opens the first lesson; afterwards the repository is listed under Settings → Data | | | |
| TC-1009 | Short set link in an out-of-date app (#3819): in the installed app (browser mode) on an older build while a newer one is deployed, open a set link that build cannot resolve - below "Set not found", "A new version is available" appears with "Update", also when the update banner was closed with "Later" before; "Update" reloads the same address and the set appears; with a current app or the device offline the note does not appear | | | |
| TC-0576 | Manifest fallback for own repos without a search-index.json (#2562): connect your own repo via Settings → Data → "Add a repository" that was NEVER built with the engine generator (no search-index.json at its root) - its sets still appear in Discover; once more than one source contributes, the "Source" filter appears (previously missing when only one source contributed) | | | |
| TC-0577 | "Share as repository" (#2376): a set with quality issues (e.g. a matching exercise with a duplicate left value) is NOT pushed on the first click - the issue list appears and the button flips to "Export anyway"; only the second click exports | | | |
| TC-0914 | "Share as repository" (#3222): a set whose lesson breaks an engine rule the app has no dedicated wording for (e.g. a multiple-choice exercise with TWO options marked correct) lists the finding with the rule id (E-MC-ONE-CORRECT), the JSON path and the engine's message; a lint (e.g. an unused card, W-CARD-UNUSED) appears yellow and does not block the share | | | |
| TC-0929 | **Share a set as a GitHub repository of your own ([#3403](https://github.com/astrapi69/adaptive-learner/issues/3403))**<br>You need: a GitHub account, a GitHub token with the permission `repo` and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv). The repository is created anew at GitHub, delete it there afterwards.<br>1. Under "Settings" > "Integrations", enter the token and press "Test" and "Save".<br>2. Open "Content" > "Import" > "Import table" and import the file.<br>3. Press "Share as repository" at the set, enter `YOUR-NAME/test-numbers`, choose "Public" and press "Export".<br>4. In a new private window set the app up, enter the address `https://github.com/YOUR-NAME/test-numbers` under "Settings" > "Data" > "Sources" and press "Add repository".<br>5. Open "Content" > "Discover", choose "Everything" at "I want to", search for the set, download it and open every lesson. | after 3: "Your set was pushed to the repository."<br>after 5: The set is there, and every lesson opens without an error message.<br>Automated: `frontend/src/lib/content/repo-export.test.ts` (how the repository is built).<br>By hand only: the whole way through the real GitHub. | | |

### TS-0147 Import a table (#4251)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-1062 | **Paste a table from Excel, LibreOffice or Google Sheets ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>You need: a spreadsheet program and the files [`wohnen.csv`](../../../e2e/fixtures/import-table/wohnen.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) and [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png). The table teaches English to German speakers, so its column names are German.<br>1. Open `wohnen.csv` in the spreadsheet program. LibreOffice asks for the separator: tick the semicolon. In Google Sheets: "File" > "Import" > "Upload".<br>2. Select all filled cells including the first row and copy them (Ctrl+C, on a Mac Cmd+C).<br>3. In the app, open "Content" > "Import" > "Import table", click into the field "Paste the table" and paste (Ctrl+V, on a Mac Cmd+V).<br>4. Choose both pictures at "Choose the image files named in the table".<br>5. Enter `Wohnen` as "Lesson title". Set "Language learned" to "English" and "Your language" to "German". Press "Import".<br>6. Press "Play" on "Wohnen" under "My Lessons" and play to the end. Wrong answers are fine. | step 3: "The first row holds the column names" is ticked. Every column is assigned correctly: Bild to "Image (file name)", Rückseite to "Back (your language)", Vorderseite to "Front (learned)", Beispielsatz to "Example sentence", Notizen to "Notes". Below stand "Cards: 5 · Lessons: 1" and "Images without a file: 2".<br>step 4: The note "Images without a file" is gone.<br>step 5: The message "Table imported. The lessons are in My Lessons." appears, and "Wohnen" stands in the list.<br>step 6: After the title come 10 tasks: 1 matching, 2 translations, 2 clozes, 2 times words to put in order, 2 times a picture to pick (house and window are visible), 1 multiple choice. At the end stands "You finished: Wohnen".<br>Automated: `e2e/dexie/import-table.spec.ts` (the whole way with the same table), `frontend/src/lib/content/lesson/table/table-import.test.ts` (assigning the columns).<br>Manual only: copying from a real spreadsheet program. The test puts the cells into the field itself. | | |
| TC-1063 | **CSV file from Excel on Windows ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>You need: the files [`wohnen-windows.csv`](../../../e2e/fixtures/import-table/wohnen-windows.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) and [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png). For step 4 also Excel on Windows.<br>1. Open "Content" > "Import" > "Import table" and choose `wohnen-windows.csv` at "Or choose a CSV or TSV file".<br>2. Choose both pictures as in TC-1062, set "Language learned" to "English" and "Your language" to "German" and press "Import".<br>3. Press "Play" on "wohnen-windows" under "My Lessons", then "Next" once.<br>4. If you have Excel on Windows: save a table with the columns "Front" and "Back" and at least 4 rows with special characters as "CSV (Comma delimited)" and repeat steps 1 to 3 with it, without pictures. | step 1: The second column is called "Rückseite", with a correct ü. The file name already stands as "Lesson title": "wohnen-windows".<br>step 3: The matching task shows "Tür", "Küche" and "Stühle", without question marks or wrong characters.<br>step 4: All special characters are right here too.<br>Automated: `e2e/dexie/import-table.spec.ts` (steps 1 to 3 with the same file).<br>Manual only: step 4. The sample file is rebuilt, no Excel saved it. | | |
| TC-1070 | **A table with too few, incomplete and repeated rows ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>You need: the files [`drei-karten.csv`](../../../e2e/fixtures/import-table/drei-karten.csv) and [`grenzen.csv`](../../../e2e/fixtures/import-table/grenzen.csv).<br>1. Open "Content" > "Import" > "Import table" and choose `drei-karten.csv` at "Or choose a CSV or TSV file".<br>2. Close the window with the X at the top right, open it again and choose `grenzen.csv`.<br>3. Set "Language learned" to "English" and "Your language" to "German" and press "Import". Press "Play" on "grenzen" under "My Lessons" and go on to "Translate: house" (step 3 of 10). Type `Gebäude` there and press "Check". | step 1: "A lesson needs at least 4 cards." stands there, and "Import" cannot be pressed.<br>step 2: Below stand "Cards: 4 · Lessons: 1", "Rows left out: 1" (window has no translation) and "Rows with a repeated front: 1" (house stands in the table twice).<br>step 3: "Correct!" Both translations are accepted for house, Haus and Gebäude.<br>Automated: `e2e/dexie/import-table.spec.ts` (with the same files), `frontend/src/lib/content/lesson/table/table-import.test.ts` (the counting).<br>Manual only: nothing, a spot check is enough. | | |
| TC-1071 | **A long table becomes several lessons ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>You need: the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Open "Content" > "Import" > "Import table" and choose the file at "Or choose a CSV or TSV file".<br>2. Press "Import".<br>3. Press "Manage lessons" on "zahlen-1-bis-25" under "My Lessons".<br>4. Reload the page and look again.<br>5. Repeat steps 1 and 2. | step 1: "Cards: 25 · Lessons: 3".<br>step 2: "zahlen-1-bis-25" stands under "My Lessons", with "3 lessons".<br>steps 3 and 4: Three lessons in this order: "zahlen-1-bis-25 - Part 1", "zahlen-1-bis-25 - Part 2", "zahlen-1-bis-25 - Part 3".<br>step 5: A second entry "zahlen-1-bis-25" is added, the first one is still there.<br>Automated: `e2e/dexie/import-table.spec.ts` (with the same file).<br>Manual only: nothing, a spot check is enough. | | |

### TS-0148 Send your own set (#4249, #4276)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-1057 | **Send an own set from an iPhone ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>You need: an iPhone (Safari or the installed app), a second device and an own set under "My Lessons". None there? Create one with TC-1071 (steps 1 and 2).<br>1. Open "Content" > "Import" and tap "Send" on your own set under "My Lessons".<br>2. Choose a mail app or a messenger in the share sheet and send the file to yourself.<br>3. Save the file on the second device. If a Mac then holds only a folder, Safari has unpacked it: use Chrome or Firefox there. Then open "Content" > "Import" > "Import Lesson" in the app there, choose the file and press "Import", then "Close".<br>4. Tap "Send" on the iPhone once more and close the share sheet without choosing anything. | step 1: The iPhone's share sheet opens with a file whose name ends in `-set.zip`.<br>step 3: The set stands under "My Lessons", with the same title and all lessons.<br>step 4: Nothing happens: no download, no message.<br>Automated: `e2e/dexie/send-set.spec.ts` (which file the share sheet gets), `frontend/src/lib/share/share-file.test.ts` (closing without a choice).<br>Manual only: the real share sheet and the arrival on the second device. The test browser has no share sheet. | | |
| TC-1066 | **Send an own set from Android ([#4276](https://github.com/astrapi69/adaptive-learner/issues/4276))**<br>You need: an Android phone with Chrome and Brave (or Edge), a second device and an own set under "My Lessons". None there? Create one with TC-1071 (steps 1 and 2).<br>1. In Chrome, open "Content" > "Import" and tap "Send" on your own set under "My Lessons".<br>2. Choose a mail app or a messenger in the share sheet and send the file to yourself.<br>3. Save the file on the second device. Open "Content" > "Import" > "Import Lesson" in the app there, choose the file and press "Import", then "Close".<br>4. Tap "Send" on the phone once more and close the share sheet without choosing anything.<br>5. Open the app in Brave, create an own set there and repeat step 1. | step 1: Android's share sheet opens with a file whose name ends in `-set.txt`. Chrome does not pass ZIP files on, hence the ending `.txt`.<br>step 3: The set stands under "My Lessons", with the same title, the same language (the letters before the number of lessons) and all lessons.<br>step 4: Nothing happens: no download, no message.<br>step 5: The same result as in step 1.<br>Automated: `e2e/dexie/send-set.spec.ts` (the file and reading it in again), `frontend/src/lib/share/share-file.test.ts` (closing without a choice).<br>Manual only: the real share sheet in both browsers and the arrival on the second device. | | |
| TC-1058 | **"Send" in a browser without a share sheet ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>You need: Firefox on a computer and an own set under "My Lessons". None there? Create one with TC-1071 (steps 1 and 2).<br>1. Open "Content" > "Import" and look at the button "Send" under "My Lessons".<br>2. Point the mouse at "Send" and wait two seconds.<br>3. Click "Send". | step 1: "Send" is there, but greyed out.<br>step 2: A hint appears: "This browser cannot open the share menu for files. Use Export instead."<br>step 3: Nothing happens.<br>Automated: `e2e/dexie/send-set.spec.ts` (the button is greyed out, and the pointer hits the button with the hint text).<br>Manual only: whether the hint really appears when you point at the button. The browser draws the hint, the test cannot see it. | | |

### TS-0149 Statistics: remembered at due reviews (#4255)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-1059 | **Share remembered while nothing was due yet ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>You need: a fresh private window and an own set, for example the one from TC-1062.<br>1. Open "Progress" > "Statistics" and find the card "Remembered at due reviews".<br>2. Press "Play" on your own set under "Content" > "Import" and play to the end. Then look again as in step 1.<br>3. Press "Play" on the same set once more under "Content" > "Import". The summary of the last time opens: press "Practice again" there and play to the end again at once. Then look again. | steps 1, 2 and 3: Every time the card says "No answer to a due review yet.", followed by a note that starts with "Approximation:". There is no percentage, because what you have only just practised is not due yet.<br>Automated: `e2e/dexie/retention.spec.ts` (step 2), `frontend/src/pages/dashboard/RetentionCard.test.tsx` (the texts of the card).<br>Manual only: nothing, a spot check is enough. | | |
| TC-1060 | **Answer a due review: the share is measured ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>You need: a device whose date you may change, a fresh private window and the set "Wohnen" (TC-1062, steps 1 to 5).<br>1. Play "Wohnen". Type `x` on purpose at the two tasks "Translate: …" and answer everything else correctly. The answers stand in `wohnen.csv`. Leave out the correction round offered at the end.<br>2. Leave the private window open. Switch the automatic time off in the settings of the device and set the date 4 days ahead. Not possible? Wait 24 hours.<br>3. Open "Dashboard" in the app and reload the page. Press "Open review session" in the card "Due for review".<br>4. Answer the first task correctly, "Check", "Next".<br>5. At the second one press "Show a hint" first, then answer correctly, "Check", "Finish lesson".<br>6. Open "Progress" > "Statistics".<br>7. Set the time of the device back to automatic. | step 3: An orange sign with a 2 stands in the top bar, and "2 element(s) due for review" in the card. Only the tasks answered wrongly come back, the correct ones do not.<br>step 5: "2 of 2 corrected (100%)".<br>step 6: The card "Remembered at due reviews" shows "50%", "1 of 2 due answers correct, without a hint" and "… remembered answers per hour of learning". The note below now starts with "Measured:". The answer with a hint counts as due, but not as remembered.<br>If you made more mistakes in step 1, there are more tasks and other numbers: the second number is always the number of tasks answered.<br>Automated: `e2e/dexie/retention.spec.ts` (due answers while playing a lesson), `frontend/src/lib/statistics/retention-log.test.ts` (an answer with a hint, the rate per hour).<br>Manual only: the way through "Open review session". No browser test covers it yet. | | |
| TC-1061 | **Learning time and backup of the measured share ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>You need: the same as for TC-1060.<br>1. Run TC-1060 up to step 6, but wait one minute before "Check" in step 4. Write down all three numbers of the card "Remembered at due reviews". Set the time back to automatic only at the very end.<br>2. Open "Settings" > "Data" and press "Create Backup" under "Backup". Chrome and Edge ask where to save the file. Other browsers put it into the downloads folder.<br>3. Close all private windows, open a new one and load the app.<br>4. Press "Start your learning journey" > "Restore from existing backup" and choose the file. Its name ends in `.alb`.<br>5. Open "Progress" > "Statistics". | step 1: The rate per hour of learning is 60 at most. One remembered answer in one minute makes 60 an hour; without the wait it would be several hundred.<br>step 3: The app is empty and shows the start page.<br>step 4: The Dashboard opens with the message "Backup restored. Welcome back!"<br>step 5: The same three numbers as in step 1.<br>Automated: `frontend/src/lib/statistics/retention-log.test.ts` (learning time), `e2e/dexie/backup-every-table-roundtrip.spec.ts` (backup in the browser), `backend/tests/test_retention_log.py` (backup in server mode).<br>Manual only: whether the card shows the same numbers after the restore. | | |

### TS-0080 Discover Stage 1: Facets, Brands, Empty State (EXP-048, #2320-#2324)

> TC-0579, TC-0580, TC-0584, TC-0585 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Discover (`/content?tab=discover`). Test in BOTH storage modes
> (API + Dexie); the facets read the search index and are mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0581 | The "AI-checked" facet is gone; the AI badge on the entry stays (#2321) | | | |
| TC-0582 | Active restrictions (level, domain, trust, review, search) appear as removable marks above the list; clicking a mark's X clears exactly that restriction (#2323) | | | |
| TC-0583 | Domain names are translated (Dog training, Technology, Software, Philosophy, Traffic knowledge instead of raw identifiers) (#2320) | | | |
| TC-0586 | Phone (narrow width): the marks row stays ONE horizontally-scrollable line, never wraps, and does not eat half the height | | | |
| TC-0587 | **[MOBILE] "Discover" in the app on the home screen ([#2322](https://github.com/astrapi69/adaptive-learner/issues/2322))**<br>You need: an iPhone with the app on the home screen (TC-0762).<br>1. In the app open "Content" > "Discover", tap "I want to" and choose "Everything".<br>2. Tap "Language", then "Target language", and choose "French" there.<br>3. Tap the button "English → French" below and choose another pair at "English".<br>4. Set "Target language" to "All target languages", scroll to the very bottom and tap "Show more" if it is there.<br>5. Switch airplane mode on and search for `Frensh`, with this typing mistake.<br>6. Close the app completely and open it again. | after 1 to 3: Every selection opens above the list, and by scrolling you reach its last entry. Every button can be hit at the first try.<br>after 4: More sets are added, and you stay at the same place.<br>after 5: The French sets appear without a network too.<br>after 6: "I want to" still shows your last choice.<br>Automated: `frontend/src/lib/content/repos/discover-index.test.ts` (search, typing mistakes and filters).<br>By hand only: the installed app on a real iPhone. | | |

### TS-0081 Discover Stage 2: Entries, Source Facet, Language Name Search (EXP-048, #2329-#2331)

> Where: Discover (`/content?tab=discover`). Test in BOTH storage modes
> (API + Dexie); the facets read the search index and are mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0588 | Entry control ("I want to") as the first permanently-visible mark; three presets with counts: Learn a language / A subject / Everything (#2331) | | | |
| TC-0589 | "Learn a language" preset (the default on first visit): language sets only; target-language + level facets visible, domain facet hidden (#2331) | | | |
| TC-0590 | Switching to "A subject": knowledge sets only; domain facet visible, level + target facets hidden; the choice persists across a reload (#2331) | | | |
| TC-0591 | "Everything" shows both populations; switching entries clears the restrictions the new entry hides, so the list never silently drops to zero (#2331) | | | |
| TC-0592 | Source facet: appears once more than one source is present; selecting one restricts to that source, with a per-source count (#2330) | | | |
| TC-0593 | Language-name search: switch the UI to English and type "Spanish" - the German-authored Spanish sets are found (the pair's UI-language names are searchable) (#2329) | | | |
| TC-0594 | Phone (narrow width): the entry mark joins the ONE horizontally-scrollable marks row and does not wrap | | | |

### TS-0082 Discover Stage 3: Progressive Rendering (EXP-048, #2333)

> TC-0596 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Discover (`/content?tab=discover`). To get past 24 results, set the
> entry to "Everything" and the source language to "All languages". Testable in
> BOTH storage modes; the logic is mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0597 | No infinite scroll; the button disappears after the last batch | | | |
| TC-0598 | A filter, search or sort change starts over from the first batch | | | |
| TC-0599 | Applies to both the card grid and the list view | | | |

### TS-0083 Discover Stage 3: Typo Tolerance + Search Ranking (EXP-048, #2336)

> TC-0601, TC-0604 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Discover (`/content?tab=discover`), search box. Threshold deliberately
> overridden: the exploration scheduled this only from ~200 sets (currently ~46);
> it is built now on an explicit user decision. Testable in BOTH storage modes;
> the logic is mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0602 | Two or more typos in the same word do NOT find the set (tolerance stays tight) | | | |
| TC-0603 | Very short search words (under 4 characters) stay exact; a 3-character typo finds nothing wrong | | | |
| TC-0605 | Exact matches rank above typo-only matches when sorting by "Relevance" | | | |

### TS-0084 Discover Stage 3: Language Pair Selection (collapsible alternative entry) (EXP-048, #2337, #2359)

> TC-0610, TC-0612 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Discover (`/content?tab=discover`), the "Language pairs" area above the
> result list. Threshold deliberately overridden: the exploration scheduled this
> only from ~30 populated pairs (currently 14); built now on an explicit user
> decision. Shown in the "Learn a language" and "Everything" entries once more
> than one pair is populated. Testable in BOTH storage modes; the logic is
> mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0607 | Above the list sits ONE collapsible button, collapsed by default; with no selection it reads "Choose a language pair (N)" with the pair count (#2359) | | | |
| TC-0608 | Expanding (click/tap the button) shows the populated pairs grouped by SOURCE language (one heading per source, its targets with counts below, most-populated first); tapping again collapses it (#2359) | | | |
| TC-0609 | Tapping a target presets BOTH the source and target language at once and switches to the "Learn a language" entry; the list then shows only that pair's sets (#2337) | | | |
| TC-0611 | A pair in a DIFFERENT instruction language (e.g. the "English" group, "Spanish" target) jumps there too; the source language stays freely changeable afterwards (#2337) | | | |
| TC-0613 | Flag icons: each language name is prefixed with a flag emoji - in the pair selection's group headings and target buttons AND in the source/target language menus; the language name stays next to it, so on platforms without flag emoji (e.g. Windows) the name is still readable (#2359). Note: a language is not a country; the mapping is a deliberate convention (English -> UK, Portuguese -> Portugal) | | | |
| TC-0614 | Keyboard: the button is reachable via Tab and toggles open/closed with Enter/Space; when expanded, the target buttons are reachable via Tab (#2359) | | | |
| TC-0615 | Phone (narrow width): collapsed the selection costs ONE line; expanded the content stays scrollable and does not eat half the screen height (#2359) | | | |

### TS-0085 Set Status Remains (active/deferred/completed, both modes)

> Where: My Content (`/content?tab=my`) → the set actions menu (three dots)
> of a downloaded set. Test in BOTH storage modes (Desktop/server = API
> mode; GitHub-Pages PWA = Dexie mode), since the bug used to occur only in
> API mode.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0617 | Set a set to **Deferred** → switch to another view (e.g. Dashboard) → return to My Content → the status is STILL "Deferred" (not back to "Active") | | | |
| TC-0618 | Check both return paths: once via the menu/navigation, once via the browser Back button | | | |
| TC-0619 | Exercise every transition: active → deferred → completed → active again; each survives a view switch | | | |
| TC-0620 | Second stage (real persistence proof): fully close and reopen the app → the deferred status is still there | | | |
| TC-0621 | **[MOBILE] A deferred set stays deferred ([#2038](https://github.com/astrapi69/adaptive-learner/issues/2038))**<br>You need: an iPhone with the app on the home screen (TC-0762) and a downloaded set.<br>1. Open "Content" > "My content", tap the menu with the three dots at the set and choose "Defer".<br>2. Go to the "Dashboard" and back to "My content".<br>3. Close the app completely, open it again and look at "My content".<br>4. At "Status", choose "Deferred" instead of "Active". | after 1 to 3: The set has disappeared from the list and does not come back by itself.<br>after 4: The set is there.<br>Automated: `frontend/src/storage/content/set-status.test.ts` (the status stays after reloading).<br>By hand only: closing the app on a real iPhone, where the fault appeared. | | |

### TS-0086 Continue Learning Suggestion: Ranking and Visible Set Completion (#2123, #3020)

> TC-0624, TC-0625, TC-0626, TC-0627, TC-0628, TC-0629, TC-0630 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Dashboard → Overview, the top "Continue Learning" / "Weitermachen"
> block. Test in BOTH storage modes (API + Dexie); the logic is
> mode-agnostic.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0622 | Finish a set completely (all lessons) OR set it to "Completed" via the set actions menu, with NO cards due → the row carries a visible "Set completed" tag (check icon, the last lesson's stars) and does NOT silently disappear | | | |
| TC-0623 | Click the completed row → returns to the set's most recently worked lesson (looking things up again stays possible) | | | |

### TS-0087 Continue Learning: Every Row Hidable via X (#3023)

> TC-0635 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Dashboard → Overview, the "Continue Learning" block. Test in BOTH
> storage modes (API + Dexie); the store is mode-agnostic (localStorage plus
> the Dexie userData mirror).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0631 | Every row carries an X on the right - whatever its mode: resume, next lesson, due review, completed set | | | |
| TC-0632 | Click the X: the row disappears at once and a short message says it comes back as soon as you keep learning | | | |
| TC-0633 | Reload: the row stays away (the decision is persisted) | | | |
| TC-0634 | Nothing was deleted: the set is still in My Content, the lesson's progress is intact, the review cards are unchanged (check the count on the review card) | | | |
| TC-0636 | Dismiss every row → honest empty state ("Start your first lesson"), not an empty block without explanation | | | |
| TC-0637 | Backup round-trip: Export → wipe → Import → the dismissed rows are still dismissed (the state rides in the .alb) | | | |
| TC-0638 | Phone: the X is tappable without mis-hits and does NOT trigger the row link (44 px target) | | | |

### TS-0088 Continue Learning: Step Counter Names Re-entry Point (#3076)

> TC-0640 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: Dashboard → Overview, "Continue Learning" block, "Resume" row. Before,
> "Step 1/8" counted graded exercises while the resume landed on a different
> step.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0639 | Open a lesson with eight steps, answer the first exercise, then move two theory steps further (step 4), leave through the menu | | | |
| TC-0641 | Click "Resume" → resume dialog → "Continue" lands on exactly the step the row names | | | |

### TS-0135 Complete Lesson Without Button (#3792)

> TC-0973, TC-0974, TC-0977 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: lesson summary; then the set view and the dashboard. Before, only the
> "Mark as complete" button completed a lesson; going on with "Next lesson" left
> it open, without lesson XP.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0975 | Dashboard: the XP rose by the lesson XP the summary showed | | | |
| TC-0976 | Play to the summary and leave through the logo: the lesson is neither under "Continue Learning" nor among the paused lessons, it is completed | | | |
| TC-0978 | Without a learner profile (e.g. through a share link) play to the summary: the hint says that nothing is saved without a learner profile | | | |

### TS-0089 Update Protection: No Silent Progress Loss on Set Update (#2128)

> TC-0646, TC-0647, TC-0653, TC-0659 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Where: My Content, an already-LEARNED set (progress + review cards present) that
> has an update available. Test in BOTH storage modes. Background: an update that
> changes exercise/card identities (e.g. an answer fix) would orphan review cards.
> The guard hangs on a real old-vs-new identity diff, not a blanket switch-off.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0643 | Prep: learn a set (at least one lesson, make a few mistakes -> review cards) for which a changed version with a CHANGED answer/card front exists. | | | |
| TC-0644 | Trigger a manual update (the set's "Update" button): a confirmation appears with counts ("N review cards / N lessons would be reset"), NOT a silent overwrite. | | | |
| TC-0645 | "Keep current version" -> nothing updates, progress stays, the set still shows "Update available" (visible + re-decidable). | | | |
| TC-0648 | Auto-sync (only with a connected user repo, 24h): an identity-changing update is NOT silently applied in the background; the set stays on the current version and shows "Update available" (no background dialog, no data loss). | | | |
| TC-0649 | iOS standalone (PWA): same manual flow, the confirmation appears. | | | |
| TC-0650 | Carry-over proposal (#2308): the confirmation dialog additionally shows an "old -> new" list of the review items that could be carried over, plus a "Carry over what still matches" checkbox (on by default, BECAUSE the pairs are visible right above it). | | | |
| TC-0651 | Confirm with the box ticked: after the update, error counts, streak and mastery sit on the CORRECTED answer (the review does not restart from zero). The toast names the count. | | | |
| TC-0652 | UNTICK the box and confirm: the update runs and NOTHING is carried over (pre-#2308 behaviour). The checkbox is the decision, not decoration. | | | |
| TC-0654 | AUTH-05: the exercise's OWN id changed (not just the answer text) - e.g. an exercise without a `stable_id` gets renamed (slug change) on update. The count in the "Carry over what still matches" checkbox includes this case (a combined number from the exercise and element level); the readable preview list still shows only answer-text pairs, never raw exercise slugs. After confirming with the box checked: the review card survives under the NEW exercise id, no restart from zero. | | | |
| TC-0655 | Auto-sync (24h, connected user repo): NEITHER updates NOR carries anything over. The mapping may only come into being in the manual dialog. | | | |
| TC-0656 | Confirm twice in a row (trigger the update again): no double carry-over, no error (idempotent). | | | |
| TC-0658 | iOS standalone (PWA): dialog including the pair list and the checkbox is fully readable and operable (the list does not overflow the dialog, the checkbox is tappable); carry-over works the same in Dexie mode. | | | |
| TC-0660 | First minting (engine#91, element level): a set whose pairs/blanks/options get a stable_id for the first time, content otherwise unchanged or corrected in the same update. The transition is treated as a normal, safely assignable correction, not reported as "cannot be assigned". Progress survives when carry-over is confirmed. | | | |

### TS-0090 Decommissioning: Archived Progress at retired_ids (#2188)

> TC-0665 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Content page, a set with learner progress whose update declares
> `retired_ids` in the set manifest (the author deliberately retired
> exercises). Check in BOTH storage modes. Background: a declared retirement is
> not an accident - the related progress is ARCHIVED (not deleted, not
> orphaned), leaves review scheduling and due counts, and the learner is told
> once, with the count.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0661 | Apply an update of a set with declared retirements (manually or via sync): ONE notice toast appears with the count ("N exercises were retired by the author; the related progress is archived."). | | | |
| TC-0662 | Retirement-only update (no other identity changes): NO warning dialog (#2128) - a declared retirement is not breaking; the update applies, only the notice toast appears. | | | |
| TC-0663 | After the update: the retired elements no longer appear in the review queue and no longer count into the "N due" number. | | | |
| TC-0664 | Trigger the update again: no second toast, no double archival (idempotent; the count would be 0, so no notice). | | | |

### TS-0146 A Set Its Source No Longer Offers (#4148)

> TC-1044, TC-1046, TC-1047 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Content page, a downloaded set with learner progress that its
> source removed from its manifest (for example an own test repo whose
> `manifest.yaml` dropped a set). Check in BOTH storage modes. Background: the
> owner's decision of 2026-12-23 - the set stays playable where it is, nothing
> is archived, the learner is told once. Only a source that answered counts.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1045 | The set is still in the list, opens and plays; its learner progress and review cards are unchanged. | | | |
| TC-1048 | Export a backup, clear the data, import the backup: the set is back, with its lessons and progress; the notice does not come again. | | | |
| TC-1049 | Language check: the notice appears in the app language (spot-check de/ja/el). | | | |

### TS-0091 Restore: Repetition Progress After ja/ko/zh Correction (#2161)

> TC-0671, TC-0677 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Dashboard (Overview). Background: the three A1 sets Japanese, Korean
> and Chinese were re-published in July 2026 with a transliteration fix that
> changed the answer text of 172 review items (66 ja / 58 ko / 48 zh). Review
> cards are keyed by the answer text, so cards already created for the changed
> items quietly fell out of scheduling. Check in BOTH storage modes. Only these
> three sets are affected; all other sets are untouched.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0666 | Setup: learn one of the sets (ja/ko/zh A1) in the OLD version and create a few review cards, then move it to the corrected version (or seed test data with the old answer keys). | | | |
| TC-0667 | The notice appears on the Dashboard ONLY when affected cards are actually present in your own data. No notice when nothing is affected. | | | |
| TC-0668 | The notice shows, per affected set, the number of affected cards and offers "Export backup" (recommended, not forced). | | | |
| TC-0669 | "Export backup" -> produces the same .alb file as Settings → Data (toast with the filename). | | | |
| TC-0670 | "Relink review cards" -> a numeric result ("N relinked, N already correct"). The notice then disappears for that set (no re-asking). | | | |
| TC-0672 | Partial recovery: if a set changed again after the fix, unmappable cards are reported by count and left unchanged (not silently dropped). | | | |
| TC-1076 | After the fix the lesson changed again and NO card of the set matches any more: the notice "Review cards no longer match …" appears and names the number. Tap "Got it" and reload the app. | The notice stays away; it returns only when more cards are affected. "Start set fresh" stays possible. | | |
| TC-0673 | "Start set fresh" -> inline confirm; only after confirming are the set's progress + review cards removed; the notice is then gone for that set. | | | |
| TC-0674 | No double-map / no orphaned rows: after relinking, no review lands on the wrong card and there are no duplicate cards. | | | |
| TC-0675 | Backup behavior: import a backup taken BEFORE recovery -> the old (orphaned) keys are back, the notice reappears and can be applied again. | | | |
| TC-0676 | iOS standalone (PWA): same flow, notice + both actions work. | | | |

#### TS-0092 State Restoration (Prerequisite for Test)

> Hint appears only if affected review cards in own data. Restoration path needs access to memory contents (dev tools), and that is NOT possible in iOS standalone mode: needs Safari Web Inspector on a Mac, QA computer runs Ubuntu. Therefore platform rule:
>
> - Generated state created and checked on DESKTOP (app in browser, dev tools available).
> - On PHONE (iOS standalone) ONLY checked if real affected data present.

**First check (two-stage):**

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0678 | **[MOBILE] Old review cards for Japanese, Korean or Chinese**<br>This case only works with old, real learning data. If you have none on your phone, leave it out.<br>You need: a phone on which you learned with one of these three sets (A1) before it was corrected.<br>1. Open the "Dashboard". If there is no notice "Restore review progress for corrected lessons", the case ends here.<br>2. Tap "Export backup" in the notice.<br>3. Tap "Relink review cards". | after 1: The notice names how many cards are affected.<br>after 2: "Backup saved" and the name of the file.<br>after 3: The app says how many cards were relinked. The next time you open it, the notice is gone.<br>Automated: `frontend/src/lib/content/recovery/jkz-recovery.test.ts` (matching old cards).<br>By hand only: real old data on a phone. | | |
| TC-0679 | If no notice shows on the phone, the check moves to the DESKTOP; produce the state there. An orphaned entry can no longer be created through normal use (the corrected version already emits the new key), so this step needs developer tools (marked as such): | | | |
| TC-0680 | Take a backup (Settings -> Data -> Export backup) so the starting state is restorable. | | | |
| TC-0681 | Learn Japanese A1, lesson "01-begruessungen", the matching exercise (ex-match-begruessung) once and answer "こんにちは" wrong on purpose -> a review card is created on the NEW key "こんにちは (konnichiwa)". | | | |
| TC-0682 | [Developer tools] Reset that card's key to the old form "こんにちは" (makes it orphaned): - Server mode (SQLite at ~/.local/share/adaptive_learner/adaptive_learner.db), one row: `UPDATE element_errors SET element_key='こんにちは' WHERE set_id='ja-a1-from-de' AND lesson_id='01-begruessungen.json' AND exercise_id='ex-match-begruessung' AND element_key='こんにちは (konnichiwa)';` - Dexie mode (browser DevTools -> Application -> IndexedDB -> elementErrors): delete the new-key row and re-add it, replacing only the key segment "こんにちは (konnichiwa)" with "こんにちは" in both the `element_key` field and the `id` key (leave every other segment, including direction, unchanged). | | | |
| TC-0683 | Reload the Dashboard -> the notice appears (1 affected card, Japanese A1). | | | |

**Way back (test repeatable, no traces):**

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0684 | After the test, import the backup taken in step 1 (Settings -> Data -> Import) -> exact starting state, no traces. | | | |
| TC-0685 | [Developer tools] Or reverse the UPDATE (server) / set the test row back to the new key (Dexie). | | | |

> Not covered: If state only generated and checked on desktop, hint behavior in iOS standalone remains UNPROVEN (creation there impossible without Mac Web Inspector). That's an acceptable result, but explicitly noted as open, not silently equated with desktop result.

### TS-0093 Download Visibility (Dexie mode, #1709 / #1719 / #1731)

> TC-0686, TC-0688 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0687 | A set from a no-longer-configured source stays visible in My Content (not silently hidden) (#1731/#1734) | | | |

### TS-0094 Delete Single Lesson (#2064)

> TC-0691, TC-0692, TC-0694 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: My Content (`/content?tab=my`) → My Lessons → a set with
> SEVERAL lessons (e.g. after a book import) → "Manage lessons".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0689 | Prep: import/generate a book (several lessons in one set) OR a multi-lesson own set; play 1-2 lessons (create progress + review cards) | | | |
| TC-0690 | "Manage lessons" expands the per-lesson list; each lesson has Play + Delete | | | |
| TC-0693 | Delete WITHOUT the checkbox: the lesson leaves the list, lesson_count drops, sibling lessons are untouched; the deleted lesson's progress is kept (orphaned, cleanable later) | | | |
| TC-0695 | No renumbering: the surviving lessons keep their titles/order, deep links to them still work | | | |
| TC-0696 | Deleting the last lesson of a set removes the WHOLE set from My Content | | | |
| TC-0697 | Keyboard-operable dialog: the Delete button is focused, Escape/Cancel dismisses | | | |
| TC-0698 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0699 | Backup time-point: make a backup (.alb) BEFORE deleting → delete the lesson → import the backup → the lesson is back (correct: a backup is a snapshot, NOT a bug) | | | |

### TS-0095 Delete Multiple Lessons at Once (#2065)

> TC-0703, TC-0704, TC-0705, TC-0708 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: My Content (`/content?tab=my`) → My Lessons → a set with
> SEVERAL lessons → "Manage lessons".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0700 | Prep: a multi-lesson own set (e.g. a book import); play 2-3 lessons to create progress + review cards | | | |
| TC-0701 | "Select lessons" turns on a selection MODE: a checkbox appears on each row and the per-row actions (move, play, edit, delete) are hidden while it is active | | | |
| TC-0702 | "Select all" checks every lesson; clicking again clears them; "N selected" counts correctly | | | |
| TC-0706 | Delete WITHOUT the checkbox: exactly the selected lessons disappear in ONE step, lesson_count drops accordingly, NON-selected sibling lessons are untouched | | | |
| TC-0707 | Order: the remaining lessons keep their order (no renumbering), deep links to them still work | | | |
| TC-0709 | Select and delete ALL lessons: the dialog says BEFOREHAND that the WHOLE set will be deleted; afterwards the set is gone from My Content | | | |
| TC-0710 | Keyboard-operable dialog: the Delete button is focused, Escape/Cancel dismisses; the checkboxes carry an aria-label | | | |
| TC-0711 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0712 | Backup time-point: make a backup (.alb) BEFORE deleting → delete several lessons → import the backup → the lessons are back (correct: a backup is a snapshot, NOT a bug) | | | |
| TC-0713 | iOS standalone (PWA added to the Home Screen, Dexie mode): the selection mode, the checkboxes and the confirm dialog are usable by touch; the action bar wraps cleanly on a narrow screen (no overflow) | | | |

### TS-0096 Disconnect Content Repo vs. Delete Progress (#1651 / #1652)

> TC-0714, TC-0715, TC-0718 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Settings → Data → content-repo list → "Remove".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0716 | Disconnect only → reconnect the same repo → progress back | | | |
| TC-0717 | Disconnect + delete → reconnect → progress empty | | | |

### TS-0097 Recommended Repositories: Buttons per Row (#2558)

> TC-0719 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Settings → Data → Recommended repositories.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0720 | While adding, a progress indicator (label + bar once the sync phase reports numbers) appears right at the clicked row, not globally | | | |
| TC-0721 | Click a second recommendation while the first is still loading → both run through independently, no error | | | |
| TC-0722 | After completion: the row disappears from "Recommended" (now under "Your content repositories"), the other rows' button state is unaffected | | | |

### TS-0098 Social Sharing (visual + native)

> TC-0723 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0724 | **[MOBILE] Share the result with text in WhatsApp ([#1073](https://github.com/astrapi69/adaptive-learner/issues/1073))**<br>You need: a phone with WhatsApp or Telegram and a finished lesson as in TC-0563, steps 1 and 2.<br>1. Tap "Share result" in the summary. With a good result the button is called "Share your great result!".<br>2. Choose WhatsApp or Telegram in the phone's selection and send it to yourself. | after 1: The phone's selection opens.<br>after 2: The picture with the result arrives, with a text that has the name of the lesson, the percentage and the address of the app. Your name is nowhere.<br>Automated: `frontend/src/components/share/ShareResultButton.test.tsx` (what the app hands to the phone).<br>By hand only: what arrives in WhatsApp or Telegram. | | |
| TC-0725 | Desktop: copies to clipboard + toast | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 3: Content Hub, Discover, Dashboard, Diagnosis & Support, update protection, deletion, social sharing).*
