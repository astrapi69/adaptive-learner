# Testplan: Learning — Content Hub, Discover, Dashboard, Diagnosis & Support — PRIO 4

- **PRIO**: 4
- **Issues**: #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060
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
| TC-0494 | iPhone (Safari or PWA): open lesson with long theory step, scroll to bottom, then "Continue" on short step (e.g. matching) | | | |
| TC-0495 | Without swiping: step starts at top (progress bar and task visible), footer with Back/Pause/Check at bottom edge, no empty (black) bottom half | | | |
| TC-0496 | Same from short to long step: anchor at top, content scrolls normally | | | |
| TC-0497 | With "Reduce motion" in system: jump occurs without animation, result same | | | |
| TC-0498 | Rotate device during a step (#1422): step is re-anchored | | | |

### TS-0066 Settings > Data: Cleanup Cards (#2955)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0499 | Settings → Data: card "Maximum lesson size" directly under "Offline cache"; card "Paused lessons on dashboard" directly above "Unconnected content" (if no unconnected content, directly above danger zone) | | | |
| TC-0500 | Settings → Learning ends with "Reminders"; both cards no longer there | | | |
| TC-0501 | Set "Steps per part" to 15, reload page: value stays 15; set "Hide paused lessons older than" to "60 days", reload: selection stays "60 days" | | | |
| TC-0502 | Repeat both in browser mode (Settings → Data > Storage mode): same behavior | | | |
| TC-0916 | Set period to "7 days": a lesson paused more than 7 days ago missing from dashboard "Paused lessons" card, but not abandoned: opened, continues at its position with its answers (#3360; backdate pause time via device date or backup file) | | | |

### TS-0067 Position + Navigation in Set (#2793)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0503 | In a lesson from a set top shows "Lesson N of M" with correct number | | | |
| TC-0504 | Left arrow opens PREVIOUS lesson of set; right arrow next one | | | |
| TC-0505 | In first lesson left arrow missing (no dead button), display remains; in last lesson right arrow missing | | | |
| TC-0506 | After jump display shows new position | | | |
| TC-0507 | For a single lesson without set (e.g. own lesson, single import) position line missing completely | | | |

### TS-0068 First Display: No Language Mix (#2796)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0508 | Reload app with German UI (clear cache): start page, navigation, install hint, update banner and offline message immediately German – no English text, no raw key like `landing.intro` | | | |
| TC-0509 | Same in airplane mode/offline: texts remain German (first display needs no network) | | | |
| TC-0510 | Update banner: "What's new?", "Release page", "Later" are readable labeled (not empty, sufficient contrast) | | | |

### TS-0069 Evaluation at Set End (#2792)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0511 | Complete last lesson of a set: on completion card "View evaluation" as first action, "View set" beside | | | |
| TC-0512 | Evaluation shows four metrics (total errors, mastered in percent, still open, learning time) and below errors by lesson, by task type and biggest weaknesses with own wrong answer beside correct | | | |
| TC-0513 | Two middle metrics follow errors, not repetition mark (#3166): "Still open" counts elements with at least one error that repetition has not yet led as mastered; "Mastered" is share of all played elements that were never wrong or have since corrected error. Set with 12 played elements, 3 once wrong: "3 errors total", "75% mastered", "3 still open" – not "0%" and "12" | | | |
| TC-0514 | "Train errors" leads to set repetition, "Back to set" to set page | | | |
| TC-0515 | A set without recorded errors shows friendly message instead of empty sections | | | |
| TC-0516 | Check both in browser mode (without server) – numbers come from local database | | | |

### TS-0070 Learning Path Set: "Repeat All" Resets Results (#3170)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0517 | Open learning path, expand a set with results: in action bar stands "Repeat all results" (`set-reset-results-<id>`) beside "Train errors"; a never-started set does not show button | | | |
| TC-0518 | Press button: confirmation "Reset all results?" names set title, number of lessons with result, that score, stars and learning time are reset, that errors of previous run remain as history and that XP and badges unchanged; below "Previous average: N %" (for set without rated lesson "No average yet.") | | | |
| TC-0519 | "Cancel" (also Escape): nothing changes, stars and progress of set as before | | | |
| TC-0520 | "Reset and restart": success toast, lesson 1 of set opens; back in learning path set without stars and without progress, "Train errors" disappeared (new run, as with "Rework") | | | |
| TC-0521 | A set marked as "Completed" or "Deferred" in "My Content" after reset stands again under "Active" (status filter in "My Content"); dashboard leads it under "Continue" again as started set, not as done | | | |
| TC-0522 | Dashboard: XP and badges unchanged after reset | | | |
| TC-0523 | Check both: Desktop app (API mode) and browser mode without server (Dexie) – reset writes to both stores | | | |

### TS-0071 Set Page: Lesson List + Progress (#2793 Stages 2-3)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0524 | Open a set page (/content/set/<id> or via shared link): under set data stands list of ALL lessons with number | | | |
| TC-0525 | Top right of list stands "{x} of {y} lessons completed" | | | |
| TC-0526 | Completed lessons show green check plus their score; first incomplete carries mark "Continue here" (#2935) | | | |
| TC-0527 | Click on any row opens exactly that lesson – also a far-back one | | | |
| TC-0528 | In a running lesson set name in header clickable and leads to this list | | | |
| TC-0529 | Without recorded learning progress list still appears, just without marks | | | |
| TC-0530 | Complete a few lessons of a set, leave, reopen set page, press "Start learning": it opens first INCOMPLETE lesson, not lesson 1 again (#2935) | | | |
| TC-0531 | Complete every lesson of a set, then press "Start learning" again: it opens lesson 1 (nothing more to continue) | | | |

### TS-0072 Summary: All Answers with Question (#2807)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0532 | Finish lesson, open "View all answers" (section "Answers overview" in settings on or "Detailed evaluation" pressed, #3124): every row with something to show is expandable (title + score stays visible) | | | |
| TC-0533 | Expanded stands QUESTION above answers – also for a partially correct row like "2 / 3" that previously showed nothing | | | |
| TC-0534 | For selection/matching tasks (no text answer) question and correct answer appear | | | |
| TC-0535 | For text answers colored word comparison remains, supplemented by own answer in plain text | | | |
| TC-0536 | A fully correct row shows its question, but no error comparison | | | |

### TS-0073 Summary: Detailed Evaluation on Button Press (#3031)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0537 | Finish lesson: directly under heading button "Detailed evaluation" | | | |
| TC-0538 | In Settings → Learning > "Summary per lesson" switch off an enabled section (e.g. "XP reward"), then finish a lesson: section missing – after pressing "Detailed evaluation" it is there | | | |
| TC-0539 | In detailed state "View all answers" already expanded | | | |
| TC-0540 | "Why you missed these" appears even if own switch off, and shows more than five errors if run had more | | | |
| TC-0541 | Press again ("Compact evaluation"): everything as before, switched-off section again gone | | | |
| TC-0542 | Back to settings: switched-off sections unchanged off – button saves nothing | | | |
| TC-0543 | Correction round also stays collapsed in detailed state (on phone no keyboard pops up) | | | |
| TC-0544 | When switching button stays at its place, page does not jump away | | | |

### TS-0074 Summary: Detailed Evaluation Like at Set End (#3124)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0545 | Finish lesson with at least two errors, press "Detailed evaluation": directly under button stands "Evaluation: <lesson title>" with "All errors of this lesson at a glance" | | | |
| TC-0546 | Below four metrics (total errors, mastered, still open, learning time), "Errors by task type" and "Biggest weaknesses" with own wrong answer struck through beside correct; "Errors by lesson" NOT present here (only one lesson) | | | |
| TC-0547 | First run of a lesson, e.g. 12 elements, 9 right, 3 wrong: "3 errors total", "75% mastered", "3 still open" – same 75% as run score (#3166). "Mastered" counts elements never wrong or whose errors repetition has since taken; "Still open" those with error and without mastery; not "0%" and "12" with 3 errors | | | |
| TC-0548 | Numbers match set evaluation (Contents > Set > "View evaluation") for same lesson | | | |
| TC-0549 | "Train errors" leads to set repetition session | | | |
| TC-0550 | Without errors in run: "No errors recorded – strong!" instead of metrics | | | |
| TC-0551 | "Compact evaluation": evaluation disappears again; #3031 points (sections, answers, explanations) continue to apply | | | |
| TC-0552 | Tooltip of button names metrics, task types and weaknesses | | | |

### TS-0075 Summary: Compact Default, One Screen (#3124)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0553 | Fresh installation (or in Settings > Learning > "Summary per lesson" only "Result and statistics" and "XP reward" checked): finish lesson – summary shows stars, score, time, "+N XP" and directly below "Next lesson", "Practice again" and "Back"; no favorite hint, no sharing, no answers overview, no export, no "Why you missed these", no correction round, no next-steps cards (if run had errors, additionally only button "Fix errors (N)" above, #3575) | | | |
| TC-0554 | On phone (portrait): everything up to Continue buttons visible without swiping | | | |
| TC-0555 | "Detailed evaluation": evaluation like at set end and all switched-off sections appear (favorite, sharing, all answers expanded, export, "Why you missed these", fix errors, next steps); "Compact evaluation" removes them again | | | |
| TC-0556 | Settings > Learning > "Summary per lesson": nine lines, "Why you missed these" directly above correction round line; only result and XP checked; check one line (e.g. next-steps suggestions), finish lesson: section permanently in compact version | | | |
| TC-0557 | Existing choice remains: who set sections before this state sees choice unchanged; "Why you missed these" checked and stands directly above correction round | | | |
| TC-0558 | "Why you missed these" checked, but "Explanations after answer" (repetition) off: block missing in compact version and appears only in detailed evaluation | | | |
| TC-0931 | **Fix errors from compact version (#3575):** Compact default, finish lesson with two wrongly answered exercises: above Continue buttons stands "Fix errors (2)" without any section checked in settings. Tap: correction round opens directly with first exercise (no second click on "Fix now"), button disappears. Solve one exercise correctly, reload page or finish lesson again: "1 of 2 corrected" and "Fix errors (1)". All corrected: only "2 of 2 corrected", no button. Lesson without errors: neither button nor line. On phone (375 px) without horizontal scroll | | | |
| TC-0932 | **Correction summary after correction (#3575):** Finish lesson with two errors (one free-text exercise with own explanation), tap "Fix errors" and complete correction round, one exercise right, one wrong: under round appears "Your corrections" with "First attempt: x of y right", "1 of 2 corrected" and both errors; corrected carries "Corrected", open one "Still open" with own wrong answer, correct answer and exercise explanation. Afterwards "Repeat all exercises" to end: under "Back to lesson" same summary with new state. A blitz round of a set shows at end only score. Both in API and browser mode, on phone (375 px) without horizontal scroll | | | |
| TC-0933 | **Markers in detailed evaluation (#3575):** Finish lesson with two errors, correct one of them (correction round or "Repeat errors"), then open "Detailed evaluation": in answer overview every wrongly answered exercise carries "Corrected" or "Still open", correctly answered exercises no marking. In "Why you missed these" open error with "Still open", corrected remains in list with question, first answer, correct answer and "Corrected". Compact view shows none of these markings. Both in API and browser mode, on phone (375 px) without horizontal scroll | | | |

> Note for all steps of this plan that use export, sharing, favorite, all answers, "Why you missed these", fix errors or next-steps cards: enable the section in settings beforehand or press "Detailed evaluation" (#3124).

### TS-0076 Leaving Lesson Leads to Set (#2811)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0559 | In a set lesson pause and leave: app lands on SET page with lesson list, not on "My Content" | | | |
| TC-0560 | After summary "Leave": also set page – just finished lesson marked completed there | | | |
| TC-0561 | A lesson without set (own lesson, single import) still lands on "My Content" | | | |

### TS-0077 Share Result as Image (#2813)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0562 | After lesson beside "Share" press "Share image only": share selection opens WITH result card and WITHOUT text/link | | | |
| TC-0563 | Choose Facebook: creates image post with card (not general app image) | | | |
| TC-0564 | WhatsApp still works via normal "Share" button (card plus text) | | | |
| TC-0565 | On desktop (without share selection): image downloaded, message "Image saved" | | | |
| TC-0566 | Cancel share selection: no file silently lands in download folder | | | |

### TS-0078 New Tab "Diagnosis & Support" Unites Error Report + Probe (#2789)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0567 | Settings > Info: between "Help" and "About" now stands "Diagnosis & Support" | | | |
| TC-0568 | There first support section with "Create error report" (earlier under "About"), below diagnosis section with dev mode (earlier under "General > UI") and tap/viewport probe (earlier under "General > Diagnosis") | | | |
| TC-0569 | "About" still shows version, branch and links, but no support button anymore | | | |
| TC-0570 | "General" still shows menu position, but no dev mode switch and no diagnosis section anymore | | | |
| TC-0571 | Direct link `?tab=diagnostics` opens tab immediately | | | |

### TS-0136 Error Report: Environment and Action Log Only on Demand (#3804)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0979 | Settings > Diagnosis & Support > "Create error report": "Error message and stack trace" checked and locked, "Environment information" and "Action log" NOT checked; same after "Report problem" in error toast | | | |
| TC-0980 | Without checking anything: "Show preview" shows neither "## Environment" nor "## Action history", and the issue form that "Open on GitHub" opens contains neither section | | | |
| TC-0981 | "View" beside action log shows recorded actions without checking box; report remains without action log | | | |
| TC-0982 | "Action log" checked: preview and GitHub form contain "## Action history"; "Environment information" checked: both contain "## Environment" (version, browser, operating system, route) | | | |
| TC-0983 | "Download JSON" without action log check: file contains no events (`"events": []`); with check contains them | | | |

### TS-0079 Discover + Registry (since v2.2.0)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0572 | Source language filter as visible chip on first view (not hidden behind "Filter"), "All languages" persists over reload (#1699/#1701) | | | |
| TC-0573 | Reference/demo sets (graded-quiz-demo) do NOT appear in Discover/My Content (#1702/#1706) | | | |
| TC-0574 | Per-set share link opens directly set detail page (#1572) | | | |
| TC-1005 | Short set link for set from recommended repo not yet added (#3819): `/content/set/ki-einsteiger-from-de` in fresh profile – card shows title, level, lesson count and "From repository KI" plus hint that starting adds repository; "Add & start" connects repository, loads set and opens first lesson; afterwards repo under Settings → Data | | | |
| TC-1006 | Short set link offline (#3819): with device offline open set link of not-yet-added repo whose register never loaded – "Set not found" appears with hint offline; online with unknown ID hint does not appear | | | |
| TC-1009 | Short set link in outdated app (#3819): in installed app (browser mode) with older state while newer delivered, open set link this state does not resolve – under "Set not found" appears "A new version is available" with "Update", even if update banner previously closed with "Later"; "Update" reloads same address and set appears; if app current or device offline hint does not appear | | | |
| TC-1007 | Sharing gives short link where recipient can resolve it (#3819): share an official set and a set from added recommended repo – dialog shows `…/content/set/<id>` and hint link valid as long as set keeps ID; a set of own non-recommended repo shows `…/add-repo?repo=<owner>/<repo>&set=<id>` (without `branch=main`) and hint to public repos | | | |
| TC-1008 | A pre-#3819 shared link with `url=` (`/add-repo?url=<owner>%2F<repo>&branch=main`) still opens "Add repository" dialog with correct repo | | | |
| TC-0575 | Add registered content repo (register-a-repo #1511) | | | |
| TC-0576 | Manifest fallback for own repos without search-index.json (#2562): connect own repo via Settings → Data → "Add repository" that was NEVER built with engine generator (no search-index.json at root) – sets still appear in Discover; as soon as more than one source contributes, filter "Source" appears (previously missing with only one contributing source) | | | |
| TC-0577 | "Share as repository" (#2376): a set with quality issues (e.g. matching with duplicate left value) is NOT pushed on first click – defect list appears, button switches to "Export anyway"; only second click exports | | | |
| TC-0914 | "Share as repository" (#3222): a set whose lesson violates an engine rule without own app formulation (e.g. multiple-choice with TWO marked correct options) lists finding with rule ID (E-MC-ONE-CORRECT), JSON path and engine message; a hint (e.g. unused card, W-CARD-UNUSED) appears yellow and does not block sharing | | | |
| TC-0578 | "Share as repository" (#2376): for lesson files whose names don't sort in source order (kapitel-1..kapitel-10), success screen reports renaming with NN prefixes; exported repo lists lessons in source order | | | |
| TC-0929 | **"Share as repository" yields loadable repo (#3403):** After export GitHub repo contains `manifest.yaml` with `sets` list (entry with `path: sets/<set-id>`), under `sets/<set-id>/` own `manifest.yaml` with `metadata.lessons` and lessons in `sets/<set-id>/lessons/`. Add this repo under Settings → Data > Sources: set appears in content browser, can be downloaded, and all lessons open | | |

### TS-0080 Discover Stage 1: Facets, Brands, Empty State (EXP-048, #2320-#2324)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0579 | Target language facet beside source language visible; brands carry hit count, only hit targets of active source language, sorted by count; selection filters list (#2322) | | | |
| TC-0580 | Review status: machine-generated sets (e.g. ja-a1-from-de, ko-a1-from-de, zh-a1-from-de) carry neutral badge ("Machine-generated"), hand-written sets NO badge; facet "Review" appears only if such sets in catalog (#2321) | | | |
| TC-0581 | "AI-checked" facet disappeared; AI badge on entry remains (#2321) | | | |
| TC-0582 | Active restrictions (level, area, confidence, review, search) stand as removable brands above list; click on X of a brand resolves exactly this restriction (#2323) | | | |
| TC-0583 | Area names translated (Dog training, Technology, Software, Philosophy, Traffic knowledge instead of raw identifiers) (#2320) | | | |
| TC-0584 | Empty state: at zero hits computed escape routes appear ("Without <Facet>: N sets") and "Reset all filters"; click restores hits; source language retained (#2324) | | | |
| TC-0585 | Empty library (no set): hint to "Add own source" (/add-repo) or "Create a lesson" (/create-lesson) (#2324) | | | |
| TC-0586 | Phone (narrow width): brand row remains ONE horizontally scrollable row, does not wrap and does not eat half height | | | |
| TC-0587 | **iOS standalone (added to home screen, Dexie mode):** same flow on iPhone PWA – facet menus open over list (Portal/Fixed, #1349), brand row scrolls horizontally, and empty state escape routes tappable (>=44px touch target) | | | |

### TS-0081 Discover Stage 2: Entries, Source Facet, Language Name Search (EXP-048, #2329-#2331)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0588 | Entry control ("I want") as first permanently visible brand; three presets with hit count: Learn language / Subject area / Everything (#2331) | | | |
| TC-0589 | Preset "Learn language" (default on first visit): only language sets; target language and level facet visible, area facet hidden (#2331) | | | |
| TC-0590 | Switch to "Subject area": only knowledge sets; area facet visible, level and target language facet hidden; choice remembered after reload (#2331) | | | |
| TC-0591 | "Everything" shows both populations; switching clears restrictions from new entry so list doesn't silently drop to zero (#2331) | | | |
| TC-0592 | Source facet: appears as soon as more than one source present; selection restricts to this source, with hit count per source (#2330) | | | |
| TC-0593 | Language name search: set UI to English and type "Spanish" finds German-language Spanish sets (UI language names searchable) (#2329) | | | |
| TC-0594 | Phone (narrow width): entry brand lines up in ONE horizontally scrollable brand row, does not wrap | | | |
| TC-0595 | **iOS standalone (added to home screen, Dexie mode):** same flow on iPhone PWA – entry menu opens over list (Portal/Fixed, #1349), preset remembered after leaving PWA, and language name search works | | | |

### TS-0082 Discover Stage 3: Progressive Rendering (EXP-048, #2333)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0596 | At more than 24 hits initially 24 shown; "Show more" loads next batch; hit count above list stays full number (#2333) | | | |
| TC-0597 | No endless scroll; after last batch button disappears | | | |
| TC-0598 | A filter, search or sort change resets to first batch | | | |
| TC-0599 | Applies in card and list view | | | |
| TC-0600 | **iOS standalone (added to home screen, Dexie mode):** "Show more" tappable (>=44px), and back path (gesture / navigation) retained after loading | | | |

### TS-0083 Discover Stage 3: Typo Tolerance + Search Ranking (EXP-048, #2336)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0601 | A search word with ONE typo (e.g. "spanissch" instead of "Spanisch") finds same sets as correct spelling | | | |
| TC-0602 | Two or more typos in same word do NOT find set (tolerance stays narrow) | | | |
| TC-0603 | Very short search words (under 4 chars) remain exact; a 3-char typo finds nothing wrong | | | |
| TC-0604 | For multi-word search EVERY word must match; one mismatching second word excludes set | | | |
| TC-0605 | Exact hits stand above pure typo hits when sorted by "Relevance" | | | |
| TC-0606 | **iOS standalone (added to home screen, Dexie mode):** typo search works without network just like server mode | | | |

### TS-0084 Discover Stage 3: Language Pair Selection (collapsible alternative entry) (EXP-048, #2337, #2359)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0607 | Above list stands ONE collapsible button, default CLOSED; without selection carries "Choose language pair (N)" with pair count (#2359) | | | |
| TC-0608 | Expanding (click/tap on button) shows occupied pairs grouped by SOURCE LANGUAGE (heading per source language, below targets with hit count, most occupied first); tapping again collapses (#2359) | | | |
| TC-0609 | Tapping a target sets source AND target language simultaneously and switches to entry "Learn language"; list then shows only sets of this pair (#2337) | | | |
| TC-0610 | After choice collapsed button summarizes them, e.g. "German → Spanish"; chosen target highlighted in expanded state (#2359) | | | |
| TC-0611 | A pair in ANOTHER explanation language (e.g. group "English", target "Spanish") also jumps there; source language then remains freely changeable (#2337) | | | |
| TC-0612 | In entry "Subject area" language pair selection does NOT appear (#2337) | | | |
| TC-0613 | Flag icons: before each language name a flag emoji – in group headings and target buttons of pair selection AND in source/target language menus; language name remains beside so on platforms without flag emoji (e.g. Windows) name still readable (#2359). Note: a language is not a country, assignment is conscious convention (English -> UK, Portuguese -> Portugal) | | | |
| TC-0614 | Keyboard: button reachable with Tab and collapsible with Enter/Space; in expanded state target buttons reachable per Tab (#2359) | | | |
| TC-0615 | Phone (narrow width): collapsed selection costs ONE line; expanded content scrollable and does not eat half height (#2359) | | | |
| TC-0616 | **iOS standalone (added to home screen, Dexie mode):** expand button and target buttons tappable (>=44px), expand/collapse works, selection works without network like server mode (#2359) | | | |

### TS-0085 Set Status Remains (active/deferred/completed, both modes)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0617 | Set **Deferred** → switch to another screen (e.g. Dashboard) → back to My Content → status STILL "Deferred" (not "Active" again) | | | |
| TC-0618 | Check return path: once via menu/navigation, once via browser back button | | | |
| TC-0619 | Test all transitions: active → deferred → completed → active again; each remains after screen switch | | | |
| TC-0620 | Second stage (real persistence proof): close app completely and reopen → deferred status still there | | | |
| TC-0621 | iPhone PWA: same flow (originally observed there) | | | |

### TS-0086 Continue Learning Suggestion: Ranking and Visible Set Completion (#2123, #3020)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0622 | Play a set completely (all lessons completed) OR via set action menu set to "Completed", NO due review cards → row visibly carries completion tag "Set completed" (check icon, stars of last lesson) and does NOT disappear silently | | | |
| TC-0623 | Click completed row → leads back to last edited lesson of set (look-up remains possible) | | | |
| TC-0624 | Simultaneously an unfinished set present → unfinished set stands ON TOP, completed below; completion is never top suggestion | | | |
| TC-0625 | Multiple completed sets → at most ONE displayed tagged (last completed), block does not become completion archive | | | |
| TC-0626 | Neither an open nor completed set and no due cards → honest empty state ("Start your first lesson", link to My Content) instead of any set as filler | | | |
| TC-0627 | Completed set WITH due reviews → appears as repetition row ("N elements due") and leads to repetition session (`/review/{setId}`), not as completion tag | | | |
| TC-0628 | Deferred set without due cards → NOT shown (consciously set aside, no completion to report) | | | |
| TC-0629 | Started (active) set → still suggested to continue | | | |
| TC-0630 | Order: due reviews first, then started sets, last completed set (within each stage last-edited first) | | | |

### TS-0087 Continue Learning: Every Row Hidable via X (#3023)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0631 | Every row carries X on right – regardless of mode: Continue, Next lesson, due repetition, completed set | | | |
| TC-0632 | Click X: row disappears immediately, short message says it comes back as soon as learning continues | | | |
| TC-0633 | Reload: row stays away (decision stored) | | | |
| TC-0634 | Nothing deleted: set unchanged in "My Content", lesson progress retained, review cards unchanged (count in repetition card check) | | | |
| TC-0635 | Self-healing: open and edit hidden lesson again → row appears on dashboard again | | | |
| TC-0636 | Hide all rows → honest empty state ("Start your first lesson"), no empty block without explanation | | | |
| TC-0637 | Backup round: Export → Delete data → Import → hidden rows remain hidden (state travels in .alb) | | | |
| TC-0638 | Phone: X tappable without missing target and does NOT trigger row link (44 px hit area) | | | |

### TS-0088 Continue Learning: Step Counter Names Re-entry Point (#3076)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0639 | Open an eight-step lesson, answer first exercise, then two theory steps further (step 4), leave via menu | | | |
| TC-0640 | Dashboard: row shows "Continue · Step 4/8" (not "1/8") | | | |
| TC-0641 | Click "Continue" → Resume dialog → "Continue" lands exactly on step named by row | | | |

### TS-0135 Complete Lesson Without Button (#3792)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0973 | Play lesson to summary: no button "Mark as completed", checkmark appears next to heading | | | |
| TC-0974 | Continue with "Next lesson", then open set view: played lesson marked done | | | |
| TC-0975 | Dashboard: XP increased by lesson XP shown in summary | | | |
| TC-0976 | Play to summary and leave via logo: lesson NOT under "Continue" nor under paused lessons, it is completed | | | |
| TC-0977 | Reopen completed lesson: XP does not increase a second time | | | |
| TC-0978 | Without learning profile (e.g. via share link) play to summary: hint says nothing saved without learning profile | | | |

### TS-0089 Update Protection: No Silent Progress Loss on Set Update (#2128)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0643 | Preparation: learn a set (at least one lesson, generate some errors → review cards), for which a changed version with CHANGED answer/card front is available | | | |
| TC-0644 | Trigger manual update ("Update" button on set): confirmation with quantified statement ("N review cards / N lessons would be reset"), NOT silent overwrite | | | |
| TC-0645 | "Keep current version" → nothing updated, progress stays, set still shows "Update available" (visible + decidable again) | | | |
| TC-0646 | "Update anyway" → update applied | | | |
| TC-0647 | Harmless update (only new lesson/exercise added, no existing ID changed) → NO confirmation, runs directly | | | |
| TC-0648 | Auto-sync (only with connected user repo, 24h): an identity-changing update is NOT silently applied in background; set stays on current version and shows "Update available" (no background dialog, no data loss) | | | |
| TC-0649 | iOS standalone (PWA): same manual flow, confirmation appears | | | |
| TC-0650 | Takeover suggestion (#2308): in confirmation dialog additionally appears list "old → new" of reviews that could be taken over, plus checkbox "Take over learned progress" (default set, BECAUSE pairs above visible) | | | |
| TC-0651 | With checkbox set confirm: after update error counter, streak and mastery status at CORRECTED answer present (repetition does not start at zero). Toast names count | | | |
| TC-0652 | Checkbox REMOVED and confirm: update runs, NOTHING taken over (behavior before #2308). Checkbox is the decision, not decoration | | | |
| TC-0653 | Unassignable cases: if ORDER changed in an exercise or element inserted/removed, dialog names these separately ("N cannot be assigned securely and will be reset"). Check nothing was taken over – wrong assignment worse than loss because invisible | | | |
| TC-0654 | AUTH-05: Exercise ID itself changed (not only answer) – e.g. exercise without `stable_id` renamed on update (slug switch). Count in checkbox "Take over learned progress" includes this case (combined count from exercise and element level); readable preview list continues to show only answer text pairs, no raw exercise slugs. After confirming with checkbox: review card remains under NEW exercise ID, no restart at zero | | | |
| TC-0655 | Auto-sync (24h, connected user repo): NEITHER updated NOR anything taken over. Assignment may only arise in manual dialog | | | |
| TC-0656 | Confirm twice in a row (trigger update again): no double takeover, no error message (idempotent) | | | |
| TC-0657 | Backup beforehand: hint about backup is an offer, not obligation – update can be confirmed without backup | | | |
| TC-0658 | iOS standalone (PWA): dialog with pair list and checkbox fully readable and operable (list does not run out of dialog, checkbox tappable), takeover works in Dexie mode too | | | |
| TC-0659 | Language check (#2160): confirmation text appears in app language (not English), spot-checked in several languages (de/ja/ko/el/hi) | | | |
| TC-0660 | First branding (engine#91, element level): set whose pairs/gaps/options receive stable_id for first time, content otherwise unchanged or corrected in same update. Transition treated like normal securely assignable correction, not reported as "unassignable". Progress preserved with confirmed takeover | | | |

### TS-0090 Decommissioning: Archived Progress at retired_ids (#2188)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0661 | Apply update of a set with declared decommissionings in set manifest `retired_ids` (author consciously removed exercises) (manually or sync): ONE hint toast with count ("N exercises decommissioned by author; associated learning progress archived.") | | | |
| TC-0662 | Decommissioning-only update (no other ID changes): NO warning dialog (#2128) – decommissioning is explained, not breaking; update runs through, only hint toast appears | | | |
| TC-0663 | After update: decommissioned elements NO LONGER in repetition queue and count NOT in "N due" | | | |
| TC-0664 | Trigger update again: no second toast, no double archiving (idempotent; count would be 0, no hint) | | | |
| TC-0665 | Language check: hint appears in app language (de/ja/ko spot-checked) | | | |

### TS-0091 Restore: Repetition Progress After ja/ko/zh Correction (#2161)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0666 | Preparation: learn one of the sets (ja/ko/zh A1) in OLD version and generate some review cards, then bring to corrected version (or test data with old answer keys) | | | |
| TC-0667 | Hint appears on Dashboard ONLY if actually affected cards in own data. No hint if nothing affected | | | |
| TC-0668 | Hint names per affected set count of affected cards and offers "Create backup" (recommended, not forced) | | | |
| TC-0669 | "Create backup" → same .alb file as under Settings → Data created (toast with filename) | | | |
| TC-0670 | "Relink review cards" → quantified result ("N relinked, N already correct"). Afterwards hint disappears for this set (no repeated asking) | | | |
| TC-0671 | Idempotency: trigger again (or reload page) changes nothing more; hint for this set does not return | | | |
| TC-0672 | Partial restore: if set changed again after correction, unassignable cards reported as count and left unchanged (not silently discarded) | | | |
| TC-0673 | "Start set anew" → inline follow-up question, only after confirmation progress + review cards of this set removed; afterwards hint for set gone | | | |
| TC-0674 | No double mapping / orphaned rows: after relinking no repetition on wrong card, no duplicate cards | | | |
| TC-0675 | Backup behavior: import a backup created BEFORE restore → old (orphaned) keys back, hint appears again and can be applied again | | | |
| TC-0676 | iOS standalone (PWA): same flow, hint + both actions work | | | |
| TC-0677 | Language check: hint and result texts appear in app language (not English), spot-checked in several languages (de/ja/ko/el/hi) | | | |

#### TS-0092 State Restoration (Prerequisite for Test)

> Hint appears only if affected review cards in own data. Restoration path needs access to memory contents (dev tools), and that is NOT possible in iOS standalone mode: needs Safari Web Inspector on a Mac, QA computer runs Ubuntu. Therefore platform rule:
>
> - Generated state created and checked on DESKTOP (app in browser, dev tools available).
> - On PHONE (iOS standalone) ONLY checked if real affected data present.

**First check (two-stage):**

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0678 | On phone open Dashboard. If hint appears by itself, REAL affected data present → test there. Then product condition: BEFOREHAND "Create backup" (button in hint). | | | |
| TC-0679 | If no hint on phone, check moves to DESKTOP; state created there. An orphaned entry no longer arises via normal operation (corrected version already generates new key), so this step needs dev tools (marked as such): | | | |
| TC-0680 | Draw backup (Settings → Data → Create backup) so initial state restorable. | | | |
| TC-0681 | Japanese A1, lesson "01-begruessungen", matching exercise (ex-match-begruessung) learn once and deliberately answer wrong on "こんにちは" → review card arises on NEW key "こんにちは (konnichiwa)". | | | |
| TC-0682 | [Dev tools] Set key of this card back to old form "こんにちは" (makes it orphaned): - Server mode (SQLite under ~/.local/share/adaptive_learner/adaptive_learner.db), one line: `UPDATE element_errors SET element_key='こんにちは' WHERE set_id='ja-a1-from-de' AND lesson_id='01-begruessungen.json' AND exercise_id='ex-match-begruessung' AND element_key='こんにちは (konnichiwa)';` - Dexie mode (Browser-DevTools → Application → IndexedDB → elementErrors): delete new row and recreate; in field `element_key` and key `id` replace only key segment "こんにちは (konnichiwa)" with "こんにちは" (all other segments incl. direction unchanged). | | | |
| TC-0683 | Dashboard reload → hint appears (1 affected card, Japanese A1). | | | |

**Way back (test repeatable, no traces):**

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0684 | After test import backup from step 1 (Settings → Data → Import) → exact initial state, no traces. | | | |
| TC-0685 | [Dev tools] Alternatively reverse UPDATE (server) or set test row back to new key (Dexie). | | | |

> Not covered: If state only generated and checked on desktop, hint behavior in iOS standalone remains UNPROVEN (creation there impossible without Mac Web Inspector). That's an acceptable result, but explicitly noted as open, not silently equated with desktop result.

### TS-0093 Download Visibility (Dexie mode, #1709 / #1719 / #1731)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0686 | Deleted set stays deleted: delete set in My Content → Update → set does NOT come back (#1719) | | | |
| TC-0687 | Set from no longer configured source remains visible in My Content (not silently hidden) (#1731/#1734) | | | |
| TC-0688 | Book recommendations come from federated registry, not removed official `books.yaml` (#1717) | | | |

### TS-0094 Delete Single Lesson (#2064)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0689 | Preparation: import/create book (multiple lessons in a set) OR multi-lesson own set; play 1-2 lessons (progress + review cards created) | | | |
| TC-0690 | "Manage lessons" expands single-lesson list; every lesson has Play + Delete | | | |
| TC-0691 | Delete opens confirmation dialog naming lesson and saying it CANNOT be undone | | | |
| TC-0692 | Checkbox "Also delete my learning progress" shows REAL card count of lesson (not reversible) | | | |
| TC-0693 | Delete WITHOUT checkbox: lesson disappears from list, lesson_count drops, sibling lessons unchanged; progress of deleted lesson remains (orphaned, later cleanable) | | | |
| TC-0694 | Delete WITH checkbox: progress + review cards ONLY of this lesson gone, sibling progress remains | | | |
| TC-0695 | No renumbering: remaining lessons keep titles/order, deep links to them still work | | | |
| TC-0696 | Deleting last lesson of a set removes ENTIRE set from My Content | | | |
| TC-0697 | Dialog keyboard-operable: delete button focused, Escape/Cancel closes | | | |
| TC-0698 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0699 | Backup timing: create backup (.alb) BEFORE deleting → delete lesson → import backup → lesson back again (correct: backup is a snapshot, NOT a bug) | | | |

### TS-0095 Delete Multiple Lessons at Once (#2065)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0700 | Preparation: multi-lesson own set (e.g. book import); at 2-3 lessons generate progress + review cards | | | |
| TC-0701 | "Select lessons" switches to selection mode: per row a checkbox appears, row actions (Move, Play, Edit, Delete) hidden in this mode | | | |
| TC-0702 | "Select all" sets all checkboxes, clicked again clears them; "N selected" counts correctly | | | |
| TC-0703 | "Delete N" disabled while nothing selected | | | |
| TC-0704 | Delete opens ONE confirmation dialog naming COUNT and saying NOT undoable; dialog visibly recommends (without obligation) backup beforehand | | | |
| TC-0705 | Checkbox "Also delete my learning progress" shows AGGREGATED REAL card count over all selected lessons | | | |
| TC-0706 | Delete WITHOUT checkbox: exactly selected lessons disappear in ONE step, lesson_count drops accordingly, NOT selected siblings unchanged | | | |
| TC-0707 | Order: remaining lessons keep order (no renumbering), deep links to them still work | | | |
| TC-0708 | Delete WITH checkbox: progress + review cards ONLY of selected lessons gone, sibling progress remains | | | |
| TC-0709 | Select ALL lessons and delete: dialog says BEFORE that ENTIRE set will be deleted; afterwards set gone from My Content | | | |
| TC-0710 | Dialog keyboard-operable: delete button focused, Escape/Cancel closes; checkboxes have aria-label | | | |
| TC-0711 | Check BOTH modes: Desktop/Server (API) AND GitHub Pages (Dexie) | | | |
| TC-0712 | Backup timing: create backup (.alb) BEFORE deleting → delete several lessons → import backup → lessons back again (correct: backup is a snapshot, NOT a bug) | | | |
| TC-0713 | iOS standalone (added to home screen PWA, Dexie mode): selection mode, checkboxes and confirmation dialog tappable with finger; action bar wraps cleanly on narrow display (no overflow) | | | |

### TS-0096 Disconnect Content Repo vs. Delete Progress (#1651 / #1652)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0714 | Standard (checkbox NOT set): reassuring hint that learning progress PRESERVED and returns on reconnect | | | |
| TC-0715 | "Delete progress" checkbox set: warning with REAL numbers (N lessons + M review cards, not reversible) | | | |
| TC-0716 | Only disconnect → reconnect same repo → progress back | | | |
| TC-0717 | Disconnect + delete → reconnect → progress empty | | | |
| TC-0718 | Checkbox appears only if there is progress to delete (Dexie mode) | | | |

### TS-0097 Recommended Repositories: Buttons per Row (#2558)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0719 | Several recommendations visible → click "Add repository" on ONE → ONLY this button disabled, others remain clickable | | | |
| TC-0720 | During adding a progress display (label + bar once sync phase delivers numbers) appears directly at clicked row, not globally | | | |
| TC-0721 | Click second recommendation while first loading → both run independently, no error message | | | |
| TC-0722 | After completion: row disappears from "Recommended" (now in "My Content Repositories"), button state of remaining rows unchanged | | | |

### TS-0098 Social Sharing (visual + native)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0723 | Share button after lesson visible | | | |
| TC-0724 | Mobile: native share sheet (WhatsApp/Telegram) | | | |
| TC-0725 | Desktop: copies to clipboard + toast | | | |
| TC-0726 | PNG share card: looks good (1200x630, theme tokens) | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 3: Content Hub, Discover, Dashboard, Diagnosis & Support, update protection, deletion, social sharing).*
