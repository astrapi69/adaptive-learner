# Testplan: Learning — Content Hub, Discover, Dashboard, Diagnosis & Support — PRIO 4

- **PRIO**: 4
- **Issues**: #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4148
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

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
| TC-0494 | iPhone (Safari or PWA): open a lesson with a long theory step, scroll to the very bottom, then "Next" onto a short step (e.g. a matching exercise) | | | |
| TC-0495 | Without swiping: the step starts at the top (progress bar and task visible), the footer with Back/Pause/Check sits at the bottom edge, no empty (black) lower half | | | |
| TC-0496 | The same from a short onto a long step: the anchor is at the top, the content scrolls normally | | | |
| TC-0497 | With "Reduce motion" in the system: the jump happens without animation, same result | | | |
| TC-0498 | Rotate the device during a step (#1422): the step is still re-anchored | | | |

### TS-0066 Settings > Data: Cleanup Cards (#2955)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0499 | Settings > Data: the "Maximum lesson size" card sits directly below "Offline cache"; the "Paused lessons on the Dashboard" card sits directly above "Disconnected content" (with no disconnected content, directly above the danger zone) | | | |
| TC-0500 | Settings > Learning ends with "Reminders"; neither card is there any more | | | |
| TC-0501 | Set "Steps per part" to 15, reload the page: the value stays 15; set "Hide paused lessons older than" to "60 days", reload: the choice stays "60 days" | | | |
| TC-0502 | Repeat both in browser mode (Settings > Data > storage mode): same behaviour | | | |
| TC-0916 | Set the window to "7 days": a lesson paused more than 7 days ago is missing from the paused-lessons card on the Dashboard, but it is not abandoned: opened, it resumes at its position with its answers (#3360; backdate the pause via the device date or a backup file) | | | |

### TS-0067 Position + Navigation in Set (#2793)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0503 | Inside a lesson from a set, the header shows "Lesson N of M" with the correct number | | | |
| TC-0504 | The left arrow opens the PREVIOUS lesson of the set; the right arrow the next one | | | |
| TC-0505 | On the first lesson the left arrow is absent (no dead button), the readout stays; on the last one the right arrow is absent | | | |
| TC-0506 | After jumping, the readout shows the new position | | | |
| TC-0507 | For a standalone lesson without a set (e.g. an own lesson) the position row is absent entirely | | | |

### TS-0068 First Display: No Language Mix (#2796)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0508 | Reload the app with a German UI (clear the cache): landing page, navigation, install hint, update banner and offline notice are German immediately - no English text, no raw key like `landing.intro` | | | |
| TC-0509 | Same in airplane mode / offline: the strings stay German (the first paint needs no network) | | | |
| TC-0510 | Update banner: "Was ist neu?", "Release-Seite", "Später" carry readable labels (not empty, sufficient contrast) | | | |

### TS-0069 Evaluation at Set End (#2792)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0511 | Finish the last lesson of a set: the completion card offers "View review" as the first action, "View Set" beside it | | | |
| TC-0512 | The review shows four headline figures (total mistakes, mastered percentage, still open, time spent) and below them mistakes per lesson, per exercise type, and the biggest weak spots with your own wrong answer next to the correct one | | | |
| TC-0513 | The two middle figures follow the mistakes, not the review flag (#3166): "Still open" counts the elements with at least one mistake that the review has not marked mastered yet; "Mastered" is the share of all played elements that were never wrong or have cleared their mistake since. A set with 12 played elements, 3 of them wrong once: "3 Total mistakes", "75% Mastered", "3 Still open" - not "0%" and "12" | | | |
| TC-0514 | "Practise mistakes" leads into the set's review session, "Back to the set" to the set page | | | |
| TC-0515 | **Set without a mistake (#4332):** finish every lesson of a set without a mistake (pick a short set), then press "View review" on the completion card. "Total mistakes" and "Still open" read 0. "Practise mistakes" is visible but greyed out and cannot be pressed; next to it stands "No open mistakes right now.". "Back to the set" works. Automated: `e2e/dexie/practice-action.spec.ts`; a screen reader reading out the reason is manual only | | | |
| TC-0516 | Check both in browser mode (no server) - the figures come from the local database there | | | |

### TS-0070 Learning Path Set: "Repeat All" Resets Results (#3170)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0517 | Open the learning path and expand a set with results: the action bar shows "Repeat everything" (`set-reset-results-<id>`) next to "Train errors"; a never-started set does not show the button | | | |
| TC-0518 | Press it: the confirmation "Reset all results?" names the set title, the number of lessons with results, that score, stars and study time are reset, that the previous run's mistakes stay as history and that XP and badges are unchanged; below it "Average so far: N%" (for a set without a scored lesson "No average yet.") | | | |
| TC-0519 | "Cancel" (also Escape): nothing changes, the set's stars and progress are as before | | | |
| TC-0520 | "Reset and start over": success toast, lesson 1 of the set opens; back on the learning path the set shows no stars and no progress, "Train errors" is gone (new run, as with "Work through again") | | | |
| TC-0521 | A set marked "Completed" or "Deferred" in My Content is listed under "Active" again after the reset (status filter in My Content); the dashboard's "Continue Learning" shows it as a started set again, not as done | | | |
| TC-0522 | Dashboard: XP and badges are unchanged after the reset | | | |
| TC-0523 | Check both: desktop app (API mode) and browser mode without a server (Dexie) - the reset writes to both stores | | | |

### TS-0071 Set Page: Lesson List + Progress (#2793 Stages 2-3)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0524 | Open a set page (/content/set/<id> or via a shared link): below the set details, ALL lessons are listed with their number | | | |
| TC-0525 | The list header shows "{x} of {y} lessons completed" | | | |
| TC-0526 | Completed lessons show a green checkmark plus their score; the first unfinished one carries the "Continue here" marker (#2935) | | | |
| TC-0527 | Clicking any row opens exactly that lesson - including one far back in the set | | | |
| TC-0528 | Inside a running lesson the set name in the header is clickable and leads to that same list | | | |
| TC-0529 | With no recorded progress the list still appears, just without markers | | | |
| TC-0530 | Finish a couple of lessons in a set, leave, reopen the set page, press "Start learning": it opens the first UNFINISHED lesson, not lesson 1 again (#2935) | | | |
| TC-0531 | Finish every lesson of a set, then press "Start learning" again: it opens lesson 1 (nothing left to resume) | | | |

### TS-0072 Summary: All Answers with Question (#2807)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0532 | Finish a lesson, open "View all answers" (the "Answers overview" section switched on in Settings, or "Detailed evaluation" pressed, #3124): every row with something to show is expandable (title + score stay visible) | | | |
| TC-0533 | Expanded, the QUESTION sits above the answers - including on a partially correct row like "2 / 3", which previously showed nothing | | | |
| TC-0534 | Choice/matching exercises (no text answer) show question and correct answer | | | |
| TC-0535 | Text answers keep the coloured token diff, plus your own answer spelled out | | | |
| TC-0536 | A fully correct row shows its question but no mistake diff | | | |

### TS-0073 Summary: Detailed Evaluation on Button Press (#3031)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0537 | Finish a lesson: the "Detailed evaluation" button sits directly under the heading | | | |
| TC-0538 | Switch an enabled section off in Settings > Learning > "Lesson summary" (e.g. "XP reward"), then finish a lesson: the section is missing - after pressing "Detailed evaluation" it is there | | | |
| TC-0539 | In the detailed view "View all answers" is already expanded | | | |
| TC-0540 | "Why you missed these" appears even with its own toggle off, and shows more than five mistakes when the run had more | | | |
| TC-0541 | Press again ("Compact evaluation"): everything is back as before, the switched-off section is gone again | | | |
| TC-0542 | Back in Settings: the switched-off sections are still switched off - the button stores nothing | | | |
| TC-0543 | The correction round stays collapsed in the detailed view too (no keyboard pops up on the phone) | | | |
| TC-0544 | Toggling keeps the button in place, the page does not jump | | | |

### TS-0074 Summary: Detailed Evaluation Like at Set End (#3124)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0545 | Finish a lesson with at least two mistakes, press "Detailed evaluation": directly under the button reads "Review: <lesson title>" with "Every mistake in this lesson at a glance" | | | |
| TC-0546 | Below it four key figures (Total mistakes, Mastered, Still open, Time spent), "Mistakes per exercise type" and "Biggest weak spots" with the own wrong answer struck through next to the correct one; "Mistakes per lesson" is NOT there (it is a single lesson) | | | |
| TC-0547 | First run of a lesson, e.g. 12 elements, 9 right, 3 wrong: "3 Total mistakes", "75% Mastered", "3 Still open" - the same 75% as the run's score (#3166). "Mastered" counts the elements that were never wrong or whose mistake the review has cleared since, "Still open" those with a mistake and no mastery; not "0%" and "12" for 3 mistakes | | | |
| TC-0548 | The numbers match the set review (Content > set > "Open review") for the same lesson | | | |
| TC-0549 | "Practise mistakes" opens the set's review session | | | |
| TC-0550 | **Lesson without a mistake (#4332):** finish a lesson in which no mistake was ever made, answering everything correctly; then press "Detailed evaluation". "Total mistakes" and "Still open" read 0. "Practise mistakes" is visible but greyed out and cannot be pressed; next to it stands "No open mistakes right now.". Cross-check: repeat the same lesson and answer one exercise wrongly, the button is active again. Automated: `e2e/dexie/practice-action.spec.ts` (no mistake), `LessonSummary.detailed.test.tsx` (open mistake) | | | |
| TC-0551 | "Compact evaluation": the review disappears again; the #3031 items (sections, answers, explanations) still hold | | | |
| TC-0552 | The button's tooltip names key figures, exercise types and weak spots | | | |

### TS-0075 Summary: Compact Default, One Screen (#3124)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0553 | Fresh install (or Settings > Learning > "Lesson summary" with only "Result and statistics" and "XP reward" ticked): finish a lesson - the summary shows stars, score, time, "+N XP" and directly below "Next lesson", "Practice again" and "Back"; no favorites hint, no sharing, no answers overview, no export, no "Why you missed these", no correction round, no next-step cards (if the run had mistakes, only the "Fix mistakes (N)" button sits above them, #3575) | | | |
| TC-0554 | On a phone (portrait): everything down to the continue buttons is visible without scrolling | | | |
| TC-0555 | "Detailed evaluation": the set-style review and every switched-off section appear (favorite, share, all answers expanded, export, "Why you missed these", fix mistakes, next steps); "Compact evaluation" takes them away again | | | |
| TC-0556 | Settings > Learning > "Lesson summary": nine rows, "Why you missed these" sits directly above the correction-round row; only Result and XP are ticked; tick a row (e.g. Next-step suggestions), finish a lesson: the section is part of the compact view for good | | | |
| TC-0557 | An existing choice stays: whoever configured the sections before this state sees their selection unchanged; "Why you missed these" is ticked there and sits directly above the correction round | | | |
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
| TC-0563 | Pick Facebook: a photo post with the card appears (not the generic app image) | | | |
| TC-0564 | WhatsApp still works through the normal "Share" button (card plus text) | | | |
| TC-0565 | On desktop (no share sheet): the image downloads, toast "Image saved" | | | |
| TC-0566 | Dismiss the share sheet: no file lands silently in the downloads | | | |

### TS-0078 New Tab "Diagnosis & Support" Unites Error Report + Probe (#2789)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0567 | Settings > Info: between "Help" and "About" there is now "Diagnostics & Support" | | | |
| TC-0568 | It shows the Support section first ("Create error report", formerly under "About"), then the Diagnostics section with Developer Mode (formerly under "General > Interface") and the tap/viewport probe (formerly under "General > Diagnostics") | | | |
| TC-0569 | "About" still shows version, strand and links, but no Support button anymore | | | |
| TC-0570 | "General" still shows the menu position, but no Developer Mode toggle and no Diagnostics section anymore | | | |
| TC-0571 | The direct link `?tab=diagnostics` opens the tab immediately | | | |

### TS-0136 Error Report: Environment and Action Log Only on Demand (#3804)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0979 | Settings > Diagnostics & Support > "Create error report": "Error message and stacktrace" is ticked and locked, "Environment info" and "Action history" are NOT ticked; the same after "Report Issue" in an error toast | | | |
| TC-0980 | Without ticking anything: "Show preview" shows neither "## Environment" nor "## Action history", and the issue form that "Open on GitHub" opens contains neither section | | | |
| TC-0981 | "View" next to the action history shows the recorded actions without ticking the box; the report stays without the action history | | | |
| TC-0982 | "Action history" ticked: preview and GitHub form contain "## Action history"; "Environment info" ticked: both contain "## Environment" (version, browser, OS, route) | | | |
| TC-0983 | "Download JSON" with the action history unticked: the file holds no events (`"events": []`); ticked, it holds them | | | |

### TS-0079 Discover + Registry (since v2.2.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0572 | Source-language filter as a visible chip on first view (no longer hidden behind "Filter"), "All languages" persists across reload (#1699/#1701) | | | |
| TC-0573 | Reference/demo sets (graded-quiz-demo) do NOT appear in Discover/My Content (#1702/#1706) | | | |
| TC-0574 | Per-set share link opens the set detail page directly (#1572) | | | |
| TC-1005 | Short set link for a set of a recommended repository not added yet (#3819): open `/content/set/ki-einsteiger-from-de` in a fresh profile - the card shows the title, level, lesson count and "From the repository KI", plus the note that starting adds the repository; "Add & start" connects the repository, downloads the set and opens the first lesson; afterwards the repository is listed under Settings → Data | | | |
| TC-1006 | Short set link offline (#3819): with the device offline, open a set link of a repository not added yet whose registry was never loaded - "Set not found" appears with the note about being offline; online, with an unknown id, the note does not appear | | | |
| TC-1009 | Short set link in an out-of-date app (#3819): in the installed app (browser mode) on an older build while a newer one is deployed, open a set link that build cannot resolve - below "Set not found", "A new version is available" appears with "Update", also when the update banner was closed with "Later" before; "Update" reloads the same address and the set appears; with a current app or the device offline the note does not appear | | | |
| TC-1007 | Sharing gives the short link where the recipient can resolve it (#3819): share an official set and a set of an added recommended repository - the dialog shows `…/content/set/<id>` and the note that the link stays valid as long as the set keeps its id; a set of your own repository outside the recommendations shows `…/add-repo?repo=<owner>/<repo>&set=<id>` (without `branch=main`) and the note about public repositories | | | |
| TC-1008 | A link shared before #3819 with `url=` (`/add-repo?url=<owner>%2F<repo>&branch=main`) still opens the "Add repository" dialog with the right repository | | | |
| TC-0575 | Add a registered content repo (register-a-repo #1511) | | | |
| TC-0576 | Manifest fallback for own repos without a search-index.json (#2562): connect your own repo via Settings → Data → "Add a repository" that was NEVER built with the engine generator (no search-index.json at its root) - its sets still appear in Discover; once more than one source contributes, the "Source" filter appears (previously missing when only one source contributed) | | | |
| TC-0577 | "Share as repository" (#2376): a set with quality issues (e.g. a matching exercise with a duplicate left value) is NOT pushed on the first click - the issue list appears and the button flips to "Export anyway"; only the second click exports | | | |
| TC-0914 | "Share as repository" (#3222): a set whose lesson breaks an engine rule the app has no dedicated wording for (e.g. a multiple-choice exercise with TWO options marked correct) lists the finding with the rule id (E-MC-ONE-CORRECT), the JSON path and the engine's message; a lint (e.g. an unused card, W-CARD-UNUSED) appears yellow and does not block the share | | | |
| TC-0578 | "Share as repository" (#2376): when lesson filenames do not sort into the source order (kapitel-1..kapitel-10), the success screen reports the NN-prefix renaming; the exported repo lists the lessons in source order | | | |
| TC-0929 | **"Share as repository" yields a loadable repo (#3403):** after the export, the GitHub repo holds a `manifest.yaml` with a `sets` list (an entry with `path: sets/<set-id>`), a `manifest.yaml` of its own under `sets/<set-id>/` with `metadata.lessons`, and the lessons in `sets/<set-id>/lessons/`. Add this repo under Settings > Data > Sources: the set appears in the content browser, downloads, and every lesson opens | | | |
| TC-1057 | **Send an own set (#4249):** on an iPhone (Safari or the installed app), under Content, press "Send" on an own set - the system share sheet opens with the file `<title>-set.zip`; send it to mail, a messenger or Files, the file arrives and imports on a second device under Content > Import; cancel the share sheet: no download, no message | | | |
| TC-1066 | **Send an own set on Android (#4276):** in Chrome and in one more browser (e.g. Brave), under Content, press "Send" on an own set - the system share sheet opens with the file `<title>-set.txt`; send it to mail or a messenger, choose the file on a second device under Content > Import > "Import a lesson": title, languages and all lessons are there; cancel the share sheet: no download, no message | | | |
| TC-1058 | Send an own set in a browser that cannot share files (#4249, e.g. Firefox on the desktop): "Send" is visible but greyed out; its hover hint says this browser has no share menu for files and "Export" is the way | | | |
| TC-1059 | Progress > Statistics (#4255): without a due review the card "Remembered at due reviews" says "No answer to a due review yet."; play a lesson and answer the same elements again after 3 days at the earliest (elements answered wrong: after 1 day): a percentage and "X of Y due answers correct, without a hint" appear; an answer with a hint counts as due but not as remembered; playing the same lesson again right away does not change the figure | | | |
| TC-1060 | Progress > Statistics, measured (#4255): answer a review only once it is due (in Review or in a lesson); then the card "Remembered at due reviews" shows the figure from the log, below it "N remembered answers per hour of learning", and the note starts with "Measured:"; every due answer counts, also the re-review after a mistake; before the first due answer the approximation and its note stay | | | |
| TC-1061 | Review time (#4255): play a round with several questions under Review, then open Progress > Statistics - the rate per hour of learning includes the time of that round (a longer round lowers it for the same number of remembered answers); export the data, delete everything, import it again: figure and rate are unchanged (both storage modes) | | | |
| TC-1062 | **Import a table (#4251):** Content > Import > "Import table", paste cells from Excel, LibreOffice or Google Sheets (header front, back, example sentence, image, notes in any order, at least 4 rows) - the columns are assigned correctly, the number of cards and lessons stands below; choose the files named in the image column: the "Images without a file" note disappears; set title and languages, "Import": the set is under My Lessons, plays, and has fill-in-the-blank and picture exercises | | | |
| TC-1063 | Import a table, file and limits (#4251): choose a CSV saved from Excel on Windows - special characters are right, the file name becomes the title; a row without a back: "Rows left out" counts it; two rows with the same front: one card, both translations are accepted when typed; 3 rows: note about at least 4 cards, "Import" disabled; 25 rows: three lessons in table order; import the same table again: a second set, the first one stays | | | |

### TS-0080 Discover Stage 1: Facets, Brands, Empty State (EXP-048, #2320-#2324)

> Where: Discover (`/content?tab=discover`). Test in BOTH storage modes
> (API + Dexie); the facets read the search index and are mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0579 | Target-language facet visible next to the source language; marks carry their set count, only targets present for the active source language, sorted by count; selecting one filters the list (#2322) | | | |
| TC-0580 | Review standing: machine-generated sets (e.g. ja-a1-from-de, ko-a1-from-de, zh-a1-from-de) carry a neutral badge ("Machine-made"), hand-written sets carry NO badge; the "Review" facet appears only when such sets are in the catalogue (#2321) | | | |
| TC-0581 | The "AI-checked" facet is gone; the AI badge on the entry stays (#2321) | | | |
| TC-0582 | Active restrictions (level, domain, trust, review, search) appear as removable marks above the list; clicking a mark's X clears exactly that restriction (#2323) | | | |
| TC-0583 | Domain names are translated (Dog training, Technology, Software, Philosophy, Traffic knowledge instead of raw identifiers) (#2320) | | | |
| TC-0584 | Empty state: at zero results, computed exits appear ("Without <facet>: N sets") plus "Reset all filters"; a click restores results; the source language stays (#2324) | | | |
| TC-0585 | Empty library (no set): a pointer to "Add your own source" (/add-repo) or "create a lesson" (/create-lesson) (#2324) | | | |
| TC-0586 | Phone (narrow width): the marks row stays ONE horizontally-scrollable line, never wraps, and does not eat half the height | | | |
| TC-0587 | **iOS standalone (added to home screen, Dexie mode):** same flow on the iPhone PWA - the facet menus open above the list (portal/fixed, #1349), the marks row scrolls horizontally, and the empty-state exits are tappable (>=44px touch target) | | | |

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
| TC-0595 | **iOS standalone (added to home screen, Dexie mode):** same flow on the iPhone PWA - the entry menu opens above the list (portal/fixed, #1349), the preset stays remembered after quitting the PWA, and the language-name search works | | | |

### TS-0082 Discover Stage 3: Progressive Rendering (EXP-048, #2333)

> Where: Discover (`/content?tab=discover`). To get past 24 results, set the
> entry to "Everything" and the source language to "All languages". Testable in
> BOTH storage modes; the logic is mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0596 | With more than 24 results, only 24 render first; "Show more" loads the next batch; the count above the list stays the full number (#2333) | | | |
| TC-0597 | No infinite scroll; the button disappears after the last batch | | | |
| TC-0598 | A filter, search or sort change starts over from the first batch | | | |
| TC-0599 | Applies to both the card grid and the list view | | | |
| TC-0600 | **iOS standalone (added to home screen, Dexie mode):** "Show more" is tappable (>=44px), and the back-path (gesture / navigation) survives the extra batch | | | |

### TS-0083 Discover Stage 3: Typo Tolerance + Search Ranking (EXP-048, #2336)

> Where: Discover (`/content?tab=discover`), search box. Threshold deliberately
> overridden: the exploration scheduled this only from ~200 sets (currently ~46);
> it is built now on an explicit user decision. Testable in BOTH storage modes;
> the logic is mode-independent.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0601 | A search word with ONE typo (e.g. "spanissch" for "Spanisch") finds the same sets as the correct spelling | | | |
| TC-0602 | Two or more typos in the same word do NOT find the set (tolerance stays tight) | | | |
| TC-0603 | Very short search words (under 4 characters) stay exact; a 3-character typo finds nothing wrong | | | |
| TC-0604 | A multi-word search still requires EVERY word to match; an unrelated second word excludes the set | | | |
| TC-0605 | Exact matches rank above typo-only matches when sorting by "Relevance" | | | |
| TC-0606 | **iOS standalone (added to home screen, Dexie mode):** typo search works offline exactly as in server mode | | | |

### TS-0084 Discover Stage 3: Language Pair Selection (collapsible alternative entry) (EXP-048, #2337, #2359)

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
| TC-0610 | After the choice the collapsed button summarizes it, e.g. "German → Spanish"; the chosen target is highlighted (marked active) when expanded (#2359) | | | |
| TC-0611 | A pair in a DIFFERENT instruction language (e.g. the "English" group, "Spanish" target) jumps there too; the source language stays freely changeable afterwards (#2337) | | | |
| TC-0612 | The pair selection is not shown in the "Subject" entry (#2337) | | | |
| TC-0613 | Flag icons: each language name is prefixed with a flag emoji - in the pair selection's group headings and target buttons AND in the source/target language menus; the language name stays next to it, so on platforms without flag emoji (e.g. Windows) the name is still readable (#2359). Note: a language is not a country; the mapping is a deliberate convention (English -> UK, Portuguese -> Portugal) | | | |
| TC-0614 | Keyboard: the button is reachable via Tab and toggles open/closed with Enter/Space; when expanded, the target buttons are reachable via Tab (#2359) | | | |
| TC-0615 | Phone (narrow width): collapsed the selection costs ONE line; expanded the content stays scrollable and does not eat half the screen height (#2359) | | | |
| TC-0616 | **iOS standalone (added to home screen, Dexie mode):** the disclosure button and the target buttons are tappable (>=44px), toggling works, and the selection acts offline exactly as in server mode (#2359) | | | |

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
| TC-0621 | iPhone PWA: same flow (originally observed there) | | | |

### TS-0086 Continue Learning Suggestion: Ranking and Visible Set Completion (#2123, #3020)

> Where: Dashboard → Overview, the top "Continue Learning" / "Weitermachen"
> block. Test in BOTH storage modes (API + Dexie); the logic is
> mode-agnostic.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0622 | Finish a set completely (all lessons) OR set it to "Completed" via the set actions menu, with NO cards due → the row carries a visible "Set completed" tag (check icon, the last lesson's stars) and does NOT silently disappear | | | |
| TC-0623 | Click the completed row → returns to the set's most recently worked lesson (looking things up again stays possible) | | | |
| TC-0624 | A started set present as well → the started set is on TOP, the completed one below it; a finish is never the top proposal | | | |
| TC-0625 | Several completed sets → at most ONE is shown with the tag (the most recently finished); the block never becomes a completion archive | | | |
| TC-0626 | Neither an open nor a completed set and no due cards → an honest empty state ("Start your first lesson", link to My Content) instead of a filler set | | | |
| TC-0627 | A completed set WITH due reviews → shown as a review row ("N elements due") that leads into the review session (`/review/{setId}`), not as a completion tag | | | |
| TC-0628 | A deferred set with no due cards → NOT shown (deliberately set aside, so there is no finish to report) | | | |
| TC-0629 | A started (active) set → still proposed to resume | | | |
| TC-0630 | Order: due reviews first, then started sets, the completed set last (within each tier most-recently-touched first) | | | |

### TS-0087 Continue Learning: Every Row Hidable via X (#3023)

> Where: Dashboard → Overview, the "Continue Learning" block. Test in BOTH
> storage modes (API + Dexie); the store is mode-agnostic (localStorage plus
> the Dexie userData mirror).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0631 | Every row carries an X on the right - whatever its mode: resume, next lesson, due review, completed set | | | |
| TC-0632 | Click the X: the row disappears at once and a short message says it comes back as soon as you keep learning | | | |
| TC-0633 | Reload: the row stays away (the decision is persisted) | | | |
| TC-0634 | Nothing was deleted: the set is still in My Content, the lesson's progress is intact, the review cards are unchanged (check the count on the review card) | | | |
| TC-0635 | Self-healing: open and work on the hidden lesson again → the row reappears on the dashboard | | | |
| TC-0636 | Dismiss every row → honest empty state ("Start your first lesson"), not an empty block without explanation | | | |
| TC-0637 | Backup round-trip: Export → wipe → Import → the dismissed rows are still dismissed (the state rides in the .alb) | | | |
| TC-0638 | Phone: the X is tappable without mis-hits and does NOT trigger the row link (44 px target) | | | |

### TS-0088 Continue Learning: Step Counter Names Re-entry Point (#3076)

> Where: Dashboard → Overview, "Continue Learning" block, "Resume" row. Before,
> "Step 1/8" counted graded exercises while the resume landed on a different
> step.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0639 | Open a lesson with eight steps, answer the first exercise, then move two theory steps further (step 4), leave through the menu | | | |
| TC-0640 | Dashboard: the row reads "Resume · Step 4/8" (not "1/8") | | | |
| TC-0641 | Click "Resume" → resume dialog → "Continue" lands on exactly the step the row names | | | |

### TS-0135 Complete Lesson Without Button (#3792)

> Where: lesson summary; then the set view and the dashboard. Before, only the
> "Mark as complete" button completed a lesson; going on with "Next lesson" left
> it open, without lesson XP.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0973 | Play a lesson to the summary: there is no "Mark as complete" button, the check mark appears next to the heading | | | |
| TC-0974 | Go on with "Next lesson", then open the set view: the played lesson is marked done | | | |
| TC-0975 | Dashboard: the XP rose by the lesson XP the summary showed | | | |
| TC-0976 | Play to the summary and leave through the logo: the lesson is neither under "Continue Learning" nor among the paused lessons, it is completed | | | |
| TC-0977 | Open a completed lesson again: the XP do not rise a second time | | | |
| TC-0978 | Without a learner profile (e.g. through a share link) play to the summary: the hint says that nothing is saved without a learner profile | | | |

### TS-0089 Update Protection: No Silent Progress Loss on Set Update (#2128)

> Where: My Content, an already-LEARNED set (progress + review cards present) that
> has an update available. Test in BOTH storage modes. Background: an update that
> changes exercise/card identities (e.g. an answer fix) would orphan review cards.
> The guard hangs on a real old-vs-new identity diff, not a blanket switch-off.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0643 | Prep: learn a set (at least one lesson, make a few mistakes -> review cards) for which a changed version with a CHANGED answer/card front exists. | | | |
| TC-0644 | Trigger a manual update (the set's "Update" button): a confirmation appears with counts ("N review cards / N lessons would be reset"), NOT a silent overwrite. | | | |
| TC-0645 | "Keep current version" -> nothing updates, progress stays, the set still shows "Update available" (visible + re-decidable). | | | |
| TC-0646 | "Update anyway" -> the update applies. | | | |
| TC-0647 | A harmless update (only a new lesson/exercise added, no existing identity changed) -> NO prompt, applies straight away. | | | |
| TC-0648 | Auto-sync (only with a connected user repo, 24h): an identity-changing update is NOT silently applied in the background; the set stays on the current version and shows "Update available" (no background dialog, no data loss). | | | |
| TC-0649 | iOS standalone (PWA): same manual flow, the confirmation appears. | | | |
| TC-0650 | Carry-over proposal (#2308): the confirmation dialog additionally shows an "old -> new" list of the review items that could be carried over, plus a "Carry over what still matches" checkbox (on by default, BECAUSE the pairs are visible right above it). | | | |
| TC-0651 | Confirm with the box ticked: after the update, error counts, streak and mastery sit on the CORRECTED answer (the review does not restart from zero). The toast names the count. | | | |
| TC-0652 | UNTICK the box and confirm: the update runs and NOTHING is carried over (pre-#2308 behaviour). The checkbox is the decision, not decoration. | | | |
| TC-0653 | Cases that cannot be assigned: if an exercise had its ORDER changed or an element inserted/removed, the dialog names those separately ("N cannot be assigned with confidence and will be reset"). Verify NOTHING was carried over for them - a wrong assignment is worse than a loss because it is invisible. | | | |
| TC-0654 | AUTH-05: the exercise's OWN id changed (not just the answer text) - e.g. an exercise without a `stable_id` gets renamed (slug change) on update. The count in the "Carry over what still matches" checkbox includes this case (a combined number from the exercise and element level); the readable preview list still shows only answer-text pairs, never raw exercise slugs. After confirming with the box checked: the review card survives under the NEW exercise id, no restart from zero. | | | |
| TC-0655 | Auto-sync (24h, connected user repo): NEITHER updates NOR carries anything over. The mapping may only come into being in the manual dialog. | | | |
| TC-0656 | Confirm twice in a row (trigger the update again): no double carry-over, no error (idempotent). | | | |
| TC-0657 | Backup beforehand: the backup hint is an offer, not a requirement - the update can be confirmed without one. | | | |
| TC-0658 | iOS standalone (PWA): dialog including the pair list and the checkbox is fully readable and operable (the list does not overflow the dialog, the checkbox is tappable); carry-over works the same in Dexie mode. | | | |
| TC-0659 | Language check (#2160): the confirmation text appears in the app language (not English), spot-checked across several languages (de/ja/ko/el/hi). | | | |
| TC-0660 | First minting (engine#91, element level): a set whose pairs/blanks/options get a stable_id for the first time, content otherwise unchanged or corrected in the same update. The transition is treated as a normal, safely assignable correction, not reported as "cannot be assigned". Progress survives when carry-over is confirmed. | | | |

### TS-0090 Decommissioning: Archived Progress at retired_ids (#2188)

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
| TC-0665 | Language check: the notice appears in the app language (spot-check de/ja/ko). | | | |

### TS-0146 A Set Its Source No Longer Offers (#4148)

> Location: Content page, a downloaded set with learner progress that its
> source removed from its manifest (for example an own test repo whose
> `manifest.yaml` dropped a set). Check in BOTH storage modes. Background: the
> owner's decision of 2026-12-23 - the set stays playable where it is, nothing
> is archived, the learner is told once. Only a source that answered counts.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1044 | Open the Content page while the source is reachable: ONE notice toast names the set by title (“"…" is no longer offered by its source. …”); with several sets it gives the count. | | | |
| TC-1045 | The set is still in the list, opens and plays; its learner progress and review cards are unchanged. | | | |
| TC-1046 | Reload the page and press Refresh: no second notice. | | | |
| TC-1047 | Offline or with the source unreachable (network off): no notice, the set stays in the list unchanged. | | | |
| TC-1048 | Export a backup, clear the data, import the backup: the set is back, with its lessons and progress; the notice does not come again. | | | |
| TC-1049 | Language check: the notice appears in the app language (spot-check de/ja/el). | | | |

### TS-0091 Restore: Repetition Progress After ja/ko/zh Correction (#2161)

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
| TC-0671 | Idempotency: triggering again (or reloading) changes nothing more; the notice does not come back for that set. | | | |
| TC-0672 | Partial recovery: if a set changed again after the fix, unmappable cards are reported by count and left unchanged (not silently dropped). | | | |
| TC-0673 | "Start set fresh" -> inline confirm; only after confirming are the set's progress + review cards removed; the notice is then gone for that set. | | | |
| TC-0674 | No double-map / no orphaned rows: after relinking, no review lands on the wrong card and there are no duplicate cards. | | | |
| TC-0675 | Backup behavior: import a backup taken BEFORE recovery -> the old (orphaned) keys are back, the notice reappears and can be applied again. | | | |
| TC-0676 | iOS standalone (PWA): same flow, notice + both actions work. | | | |
| TC-0677 | Language check: notice and result texts appear in the app language (not English), sampled across several languages (de/ja/ko/el/hi). | | | |

#### TS-0092 State Restoration (Prerequisite for Test)

> Hint appears only if affected review cards in own data. Restoration path needs access to memory contents (dev tools), and that is NOT possible in iOS standalone mode: needs Safari Web Inspector on a Mac, QA computer runs Ubuntu. Therefore platform rule:
>
> - Generated state created and checked on DESKTOP (app in browser, dev tools available).
> - On PHONE (iOS standalone) ONLY checked if real affected data present.

**First check (two-stage):**

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0678 | On the phone, open the Dashboard. If the notice shows by itself, real affected data is present -> test there. Then the product condition applies: run "Export backup" (the button in the notice) FIRST. | | | |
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

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0686 | Deleted set stays deleted: delete a set in My Content → Refresh → the set does NOT come back (#1719) | | | |
| TC-0687 | A set from a no-longer-configured source stays visible in My Content (not silently hidden) (#1731/#1734) | | | |
| TC-0688 | Book recommendations come from the federated registry, not the removed official `books.yaml` (#1717) | | | |

### TS-0094 Delete Single Lesson (#2064)

> Location: My Content (`/content?tab=my`) → My Lessons → a set with
> SEVERAL lessons (e.g. after a book import) → "Manage lessons".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0689 | Prep: import/generate a book (several lessons in one set) OR a multi-lesson own set; play 1-2 lessons (create progress + review cards) | | | |
| TC-0690 | "Manage lessons" expands the per-lesson list; each lesson has Play + Delete | | | |
| TC-0691 | Delete opens a confirm dialog that names the lesson and says it CANNOT be undone | | | |
| TC-0692 | The "Also delete my learning progress" checkbox shows the REAL review-card count of the lesson (cannot be undone) | | | |
| TC-0693 | Delete WITHOUT the checkbox: the lesson leaves the list, lesson_count drops, sibling lessons are untouched; the deleted lesson's progress is kept (orphaned, cleanable later) | | | |
| TC-0694 | Delete WITH the checkbox: progress + review cards of ONLY this lesson are gone, sibling progress remains | | | |
| TC-0695 | No renumbering: the surviving lessons keep their titles/order, deep links to them still work | | | |
| TC-0696 | Deleting the last lesson of a set removes the WHOLE set from My Content | | | |
| TC-0697 | Keyboard-operable dialog: the Delete button is focused, Escape/Cancel dismisses | | | |
| TC-0698 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0699 | Backup time-point: make a backup (.alb) BEFORE deleting → delete the lesson → import the backup → the lesson is back (correct: a backup is a snapshot, NOT a bug) | | | |

### TS-0095 Delete Multiple Lessons at Once (#2065)

> Location: My Content (`/content?tab=my`) → My Lessons → a set with
> SEVERAL lessons → "Manage lessons".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0700 | Prep: a multi-lesson own set (e.g. a book import); play 2-3 lessons to create progress + review cards | | | |
| TC-0701 | "Select lessons" turns on a selection MODE: a checkbox appears on each row and the per-row actions (move, play, edit, delete) are hidden while it is active | | | |
| TC-0702 | "Select all" checks every lesson; clicking again clears them; "N selected" counts correctly | | | |
| TC-0703 | "Delete N" is disabled while nothing is selected | | | |
| TC-0704 | Delete opens ONE confirm dialog that names the COUNT and says it CANNOT be undone; the dialog visibly RECOMMENDS a backup first (without forcing it) | | | |
| TC-0705 | The "Also delete my learning progress" checkbox shows the AGGREGATED REAL review-card count across the selected lessons | | | |
| TC-0706 | Delete WITHOUT the checkbox: exactly the selected lessons disappear in ONE step, lesson_count drops accordingly, NON-selected sibling lessons are untouched | | | |
| TC-0707 | Order: the remaining lessons keep their order (no renumbering), deep links to them still work | | | |
| TC-0708 | Delete WITH the checkbox: progress + review cards of ONLY the selected lessons are gone, sibling progress remains | | | |
| TC-0709 | Select and delete ALL lessons: the dialog says BEFOREHAND that the WHOLE set will be deleted; afterwards the set is gone from My Content | | | |
| TC-0710 | Keyboard-operable dialog: the Delete button is focused, Escape/Cancel dismisses; the checkboxes carry an aria-label | | | |
| TC-0711 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0712 | Backup time-point: make a backup (.alb) BEFORE deleting → delete several lessons → import the backup → the lessons are back (correct: a backup is a snapshot, NOT a bug) | | | |
| TC-0713 | iOS standalone (PWA added to the Home Screen, Dexie mode): the selection mode, the checkboxes and the confirm dialog are usable by touch; the action bar wraps cleanly on a narrow screen (no overflow) | | | |

### TS-0096 Disconnect Content Repo vs. Delete Progress (#1651 / #1652)

> Location: Settings → Data → content-repo list → "Remove".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0714 | Default (checkbox NOT set): a reassuring note that learning progress is KEPT and comes back on reconnect | | | |
| TC-0715 | "Delete progress" checkbox set: a warning with REAL counts (N lessons + M review cards, cannot be undone) | | | |
| TC-0716 | Disconnect only → reconnect the same repo → progress back | | | |
| TC-0717 | Disconnect + delete → reconnect → progress empty | | | |
| TC-0718 | The checkbox only appears when there IS progress to delete (Dexie mode) | | | |

### TS-0097 Recommended Repositories: Buttons per Row (#2558)

> Location: Settings → Data → Recommended repositories.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0719 | Multiple recommendations visible → click "Add repository" on ONE → ONLY that button disables, the others stay clickable | | | |
| TC-0720 | While adding, a progress indicator (label + bar once the sync phase reports numbers) appears right at the clicked row, not globally | | | |
| TC-0721 | Click a second recommendation while the first is still loading → both run through independently, no error | | | |
| TC-0722 | After completion: the row disappears from "Recommended" (now under "Your content repositories"), the other rows' button state is unaffected | | | |

### TS-0098 Social Sharing (visual + native)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0723 | Share button visible after a lesson | | | |
| TC-0724 | Mobile: native share sheet (WhatsApp/Telegram) | | | |
| TC-0725 | Desktop: copies to clipboard + toast | | | |
| TC-0726 | PNG share card: looks good (1200x630, theme tokens) | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 3: Content Hub, Discover, Dashboard, Diagnosis & Support, update protection, deletion, social sharing).*
