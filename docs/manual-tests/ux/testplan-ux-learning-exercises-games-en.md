# Testplan: Learning — Exercise Types, Test Mode, Learning Modes, Game Mode — PRIO 4

- **PRIO**: 4
- **Issues**: #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #2844, #2849, #2861, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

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
| TC-0117 | Matching: pairs EQUAL height | No visual offset | | |
| TC-0118 | Matching: "Resolve" animation | 4 effects tested, looks good | | |
| TC-0119 | Matching: left column ALWAYS in lesson order (#2882) | Only right column mixed; when "Resolving" left column keeps its order (#2872); right column shows correct partner line by line; number badges run 1..n | | |
| TC-0120 | Word Tiles: correction READABLE | Spaces, no "DasGehirnvergisst..." | | |
| TC-0121 | Word Tiles: correct solution remains visible (#2494) | Correctly assembled sentence stays (green), does NOT disappear; below it success message ("Correct!") and Continue button; iOS PWA/standalone: same check on home screen web app icon | | |
| TC-0122 | Free Text: correction READABLE | Token diff understandable | | |
| TC-0912 | Toast during run lies ABOVE the footer (#3235) | On phone (375px) start a lesson, enable "Try game mode" hint; success toast appears ABOVE the footer with Check/Continue buttons; buttons remain free and tappable; tapping the toast (not just its X) closes it. Counter-probe outside a run (e.g. dashboard): toasts appear at bottom as before | | |
| TC-0123 | Cloze, selection mode (#3167) | Select distractor → marked wrong; similar distractors; wrong option red, correct option green. Typing mode: one typo still counted as correct (tolerance only for typed answers). Review: same cloze in review session, wrong option → wrong; exercise then NOT counted as mastered | | |
| TC-0925 | Free text with case sensitivity (learn-content-engine#242) | Only exercises that explicitly require it evaluate case. In English A1 set (for German speakers) Lesson 03 "Articles and Pronouns" open exercise "Translate 'I am Anna.' (Watch the capital 'I'!)" type `i am Anna` → wrong, with "Almost! Watch:" hint and solution `I am Anna`. `I am Ana` (one typo, correct capitalization) → correct. `I am Anna` → correct. Counter-probe: another free text exercise without this requirement answered completely lowercase → still correct | | |
| TC-0124 | Picture Choice: tiles EQUAL height | | | |
| TC-0125 | Answer order mixed (#2317) | picture_choice: correct tile not always at same position; within one session order stable (no jumping when viewing same exercise again). Content-based evaluation, not position-based. iOS PWA/standalone: same check | | |
| TC-0126 | Matching + word tiles mixed (#2371, #2372) | First element on left not consistently paired with last on right; both columns independently mixed. For word tiles first solution word not consistently at end of tile bar. Within one exercise view order stable. Content-based evaluation. iOS PWA/standalone: same check | | |
| TC-0127 | Matching: NO hint button (#2443, replaces #2390) | No "Show hint" button above columns, no XP deducted. For free text/cloze/word tiles hint button remains. iOS PWA/standalone: same check | | |
| TC-0128 | One hint per exercise (#3168) | EXACTLY ONE hint area (button "Show hint −5 XP" above input). No "Show hint?" link under options/input. First click shows author hint verbatim and deducts XP; further clicks show generated stages (length, first letter, first tile), each again against XP. Without author hint button remains with generated stages. After "Check" no hint area visible. Exam mode: no author hint. Review + audio tile exercise: same check. iOS PWA/standalone: same check | | |
| TC-0129 | Explanation after answer (#2991) | Before checking no explanation visible. Answer wrong → "Explanation" box EXPANDED with rendered Markdown (bold "Rule", word-by-word list, further examples). Next answer correct → box COLLAPSED with "Why?" button; click opens, "Hide explanation" closes. Exercise without explanation shows no box. Settings → Learning → Review → "Show explanations" off → box disappears immediately, also in current lesson; switching on brings it back. Exam mode: never appears. No XP deduction. iOS PWA/standalone: same check | | |
| TC-0130 | Matching: no wrong subtitle/column title for knowledge sets (#2392) | Knowledge set: no subtitle "Match each term to its definition"; columns carry NO labels "Term"/"Definition" anymore, only badges "A"/"B" and their content. Real language exercise: everything stays as before (language names or term/translation + direction hint visible). iOS PWA/standalone: same check | | |
| TC-0131 | Matching: preamble no longer eats the screen (#2391/#2444/#2453) | Small device (iPhone): "How does it work?" button TOP in button row under title, directly next to "Read theory again" (#2453) if a theory step precedes. Without theory "How does it work?" stands alone in same row (same position). Not anymore on instruction line (#2453 corrected #2444). On 375px fits without ugly line break. Instruction ("Choose left …") and "A → B" hint BEHIND this button (collapsed on opening; tap toggles open/closed). When opening, content breaks cleanly onto next line in full width. Progress counter ("2 / 5 matched") stands TOP at task statement and is mirrored in sticky footer directly left of "Check" (#3237), so visible during matching; after checking it disappears and score appears below (#2445). Second column reachable without long scrolling. Accessibility: button keyboard operable, content reachable by screen reader even collapsed (native <details>). iOS PWA/standalone: same check | | |
| TC-0915 | Matching, counter mirror in footer (#3237) | On phone match two tiles so columns push top counter out of view; sticky footer shows "2 / 5 matched" directly left of "Check" and counts with every pair; missing on theory steps, after "Check" and on summary; same in Review / Random / Endless runs | | |
| TC-0949 | Matching, re-pair instead of solving (#3237) | Tapping a paired tile selects it only (selection frame), counter stays the same; then tap a tile of other column: if free, pair moves there; if paired, both pairs swap partners. Counter never drops, full board stays full. Same when starting in right column; Ctrl/Cmd+Z undoes last pair | | |
| TC-0132 | Matching: long words wrap in tile (#3174) | Narrow device (iPhone 375px): long word wider than tile is hyphenated or wrapped without hyphen, remains COMPLETELY within tile frame; no text runs beyond right edge; no horizontal scrolling. After checking same applies for "Your answer"/"Correct answer" lines and resolution view. Hyphenation follows CONTENT language (set language), not UI language; tile columns carry `lang` attribute; switching UI language does not change break points. Same for multiple choice options, word tiles, picture choice labels. iOS PWA/standalone: same check | | |
| TC-0133 | Difficulty indicator (#1693) | Card with authored `difficulty` (1–5): small badge with level word (Easy/Medium/Hard) + 5-dot display above exercise. Cards WITHOUT `difficulty` (entire legacy stock): NO badge (exercise looks like before). Applies to all exercise types (Matching/Cloze/Free-Text/Word-Tiles/Picture-Choice/Multiple-Choice + ext types). Badge reads cleanly in all 6 themes (token-based). Only transparency – does not affect order or evaluation. | | |

### TS-0022 Test Mode (preview build, #2319)

> Only relevant if build is made with `VITE_TEST_MODE=true` (preview delivery). In regular build the mode does not exist.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0134 | Activate via hidden gesture: six quick taps on progress display at top of running lesson | Test mode banner appears ("Answers are not evaluated, no progress is saved") | | |
| TC-0135 | Not accidentally triggerable | Single or slow taps on progress display do NOT activate mode | | |
| TC-0136 | Every answer counts as correct | Deliberately WRONG choice/input (selection, free text, matching) shown as correct; lesson can be clicked through completely without knowing content | | |
| TC-0137 | No progress | After clicking through in test mode lesson shows NO progress, no review cards created, no error counters (dashboard/review check) | | |
| TC-0138 | End | "End test mode" in banner switches back; leaving lesson resets mode (re-entering starts without test mode) | | |
| TC-0139 | iOS PWA/standalone | Same check on home screen web app icon (gesture via finger tap, banner visible, clicking through possible) | | |

### TS-0023 Learning Modes (play each once)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0140 | Mode toggle reachable in expandable options panel (since #1628 behind panel, not directly visible) | | | |
| TC-0141 | Options panel of OWN lesson | Entry "Edit this lesson in editor" visible; click lands in editor with exactly this set and this lesson preloaded (#2766) | | |
| TC-0142 | Options panel of DOWNLOADED lesson and analysis lesson | NO editor entry (#2766) | | |
| TC-0143 | Mentor note (own lesson) | Under each step button "Mentor note"; category + text saved; reopening shows note prefilled; removing deletes it (#2768) | | |
| TC-0144 | Mentor notes survive reload | LocalStorage store, identical in both storage modes (#2768) | | |
| TC-0145 | Summary of own lesson with notes | Block "Mentor notes (n)" with category, text, remove per line and editor link; without notes and for foreign lessons block does not appear (#2768) | | |
| TC-0146 | Downloaded/analysis lesson | No mentor note UI anywhere (#2768) | | |
| TC-0147 | Editor of own lesson with mentor notes | Panel "Mentor notes for this lesson (n)" above wizard; removing a note updates panel, runner and summary (#2769) | | |
| TC-0148 | "AI suggestion" per note | With stored key a short text suggestion appears; without key the BYOK hint; empty answer shows "nothing useful" message (#2769) | | |
| TC-0149 | "Options" button in SAME row as progress indicator (#1942) | Desktop: bar left, button right beside it; Mobile: tightly packed or clean wrap, no overlap | | |
| TC-0150 | Exam mode: no help, result at end, 1.5x XP | | | |
| TC-0955 | Exam mode with set evaluation block (#3736, #3740) | Connect repo `adaptive-learner-content-test`, standard mode exam, own pass threshold 80%. Pilot lesson 7/10 correct → **Passed**, heading "Capital Exam", hint "Evaluated according to this set's rules, not your own pass threshold", threshold "(pass from 60%)"; **no stars** and no star praise text, points bar remains. Control lesson 7/10 → **Not passed** against own 80%, no hint, stars and praise text as before. Same pilot lesson in practice mode: no exam card, stars and summary as before. Continue case (#3742): pilot lesson started in practice mode (some answers), leave, standard mode exam, reopen lesson: dialog says "This round was started in another mode ...", **no "Continue"**, only "Restart"; after restart above first question "Exam: Whether an answer was correct, you see only at the end ...", 7/10 correct → **Passed**. Reverse (exam started, opened in practice mode) likewise no "Continue". Exam is one session (#3750): start exam, answer one question, leave, reopen in exam mode: dialog says "A started exam cannot be continued ...", no "Continue"; after restart only answers from this session count (all correct = 10/10). After "Restart" or "Repeat exam" mode can be chosen again until first question answered (#3746). Under pass threshold in settings: "Sets with own pass threshold use this instead." | | |
| TC-0151 | Time mode: countdown bar visible, color transition | | | |
| TC-0152 | Error mode: only error cards (after min. 1 error) | | | |
| TC-0153 | Reverse: matching columns swapped | | | |
| TC-0154 | Random: cards from various lessons mixed | | | |
| TC-0155 | Endless: no session end, statistics runs | | | |
| TC-0156 | Endless end ("Exercise ended") | Enter (without click) triggers "Back to dashboard" (#1864, button auto-focused) | | |
| TC-0157 | Error repeat end ("All errors corrected!") | Enter (without click) triggers "Back to lesson" (#1864); clicking button still works | | |
| TC-0158 | Lesson summary ("Done: ...") | With next lesson available Enter (without click) triggers primary card "Next lesson → Start" – not a secondary card (e.g. "Review"); clicking buttons still works (#1943) | | |
| TC-0963 | Time in summary (#3747) | Play lesson for some minutes, leave, reopen, choose "Restart" and finish quickly: summary names only minutes of this round, not sum of all visits. Statistics continues counting total learning time | | |
| TC-0159 | Last lesson of a set (no "Next lesson") | On summary Enter does nothing wrong – no error, no navigation to nonexistent lesson (#1943) | | |
| TC-0160 | Error repeat for matching (#1874) | Matching exercise with mixed correct/incorrect pairs play, "Repeat errors" opens → only incorrect pairs appear (not all). With only one incorrect pair correct pairs added as distractors (at least 2 pairs so matching possible) | | |
| TC-0161 | Setting "Repeat errors" (Settings → Learning) | Switch to "Repeat whole set" → next "Repeat errors" shows ALL pairs; back to "Show errors only" (standard) → again only incorrect ones | | |
| TC-0162 | Regression other types | Free text/cloze at "Repeat errors" still only incorrect elements | | |

### TS-0024 Game Mode (#2844)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0163 | Settings → Learning: section "Game mode" with switch "Playful lessons" present, default: off | | | |
| TC-0164 | Preparation | Settings → Learning → Game mode → "Game mode details" collapsed (default); detail switches only operable when game mode enabled, so enable "Playful lessons" first | | |
| TC-0165 | Lesson start (first step, game mode off, hint never hidden) | Banner "Try game mode" with "Enable" and close button visible | | |
| TC-0166 | "Enable" in banner | Success toast, banner disappears, switch in settings afterwards on | | |
| TC-0167 | Close banner ("Don't show again") | Banner disappears and does not appear again at next lesson; game mode stays off | | |
| TC-0168 | Game mode on | Praise phrase at EVERY correct answer (not just periodically), confetti/milestone overlays allowed, independent of feedback intensity setting | | |
| TC-0169 | Game mode on + reduced motion | Feedback remains subtle (reduced motion wins) | | |
| TC-0170 | Game mode off | Behavior as before (feedback intensity applies unchanged) | | |
| TC-0171 | Switching works without reload (change event) | Behaves identically in both storage modes (localStorage) | | |

#### TS-0025 Learning Spark Mascot (#2849, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0172 | Game mode on, open lesson | Small flame figure next to progress bar visible (tooltip/screen reader: "Your learning companion"); game mode off: no figure, line as before | | |
| TC-0173 | Correct answer | Figure cheers briefly (hop, happy eyes) and returns to resting pose | | |
| TC-0174 | Wrong answer | Figure cheers up (wobble, surprised look), no praise text at figure (praise under task stays as before) | | |
| TC-0175 | Milestone during lesson (level-up, streak, badge) | Figure celebrates (star eyes + sparkle), milestone overlay still appears undisturbed top center | | |
| TC-0176 | Lesson end | Figure gets bigger, celebrates and shows ONE localized praise phrase as speech bubble; bubble disappears by itself | | |
| TC-0177 | Reduced motion | Poses still change (mimicry), but no hop/wobble animation | | |
| TC-0178 | Exam mode + game mode | No reactions per answer (no immediate feedback); figure remains in resting pose until end | | |
| TC-0179 | Narrow viewport (mobile) | Figure does not displace progress bar; line wraps cleanly | | |

#### TS-0026 Mascot Variants (#2861, color worlds of Learning Spark)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0180 | Settings → Learning → Game mode → Details (expanded, see preparation step #2959), block "XP and Mascot": line "Mascot variant" with five mini figures (Spark, Ocean, Forest, Ghost, Gold) plus hint text | | | |
| TC-0181 | Fresh account (level 1, no badges, 0 XP): only Spark selectable; Ocean "from level 3", Forest "from level 7", Ghost "Needs badge: First session", Gold with "250 XP" button (disabled until XP sufficient) | | | |
| TC-0182 | With level 3+: Ocean clickable; selection survives reload (selection ring on chosen variant) | | | |
| TC-0183 | With open lesson (game mode on) switch variant | Flame figure next to progress bar changes color immediately, without reload | | |
| TC-0184 | Gold purchase with sufficient XP | First click shows "Confirm", second click deducts 250 XP (XP display above updates), variant chosen and permanently unlocked | | |
| TC-0185 | Backup roundtrip | Export → Wipe → Import restores chosen and purchased variants (both storage modes) | | |

#### TS-0027 Game Mode Sounds (#2875)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0186 | Settings → Learning → Game mode: under mode switch the switch "Game mode sounds" (default off) with hint text | | | |
| TC-0187 | Enable game mode without ever answering sound question | Offer "Play with sound?" with "Yes, sounds on" / "Later"; "Yes" activates sounds, "Later" not – both make offer disappear permanently | | |
| TC-0188 | Lesson start banner (game mode off, never hidden) | Next to "Enable" the button "Enable with sound" – activates mode AND sounds in one click | | |
| TC-0189 | Sounds on, global tones OFF | Correct answer sounds (tone rises with streak audibly), wrong answer duller tone, checkpoint jingle on crossing, fanfare at lesson end; volume follows existing slider | | |
| TC-0190 | Game mode sounds OFF and global tones OFF | Everything silent; global tones ON behave as before (no game mode fanfare, no streak rise outside game mode) | | |
| TC-0191 | Exam mode + game mode + sounds | No tone per answer (no immediate feedback); completion fanfare remains allowed | | |

#### TS-0028 Feedback Card: Volume Always Visible + Game Mode Hint (#2957)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0192 | Settings → Learning → Feedback: switch "Tones" on OFF, still volume slider, percentage display and "Test" button visible; under slider hint "Applies to game mode sounds too." | | | |
| TC-0193 | Tones OFF, game mode sounds ON | Move slider, play lesson with game mode – game mode tones follow new volume; Tones OFF + game mode sounds OFF: "Test" stays silent | | |
| TC-0194 | Enable game mode (Settings → Learning → Game mode) | Under three intensity options IMMEDIATELY without reload hint "Game mode is on, therefore feedback is always detailed regardless of this setting." | | |
| TC-0195 | Disable game mode again | Hint disappears immediately; chosen intensity remains marked | | |
| TC-0196 | Game mode on + reduced motion | Both hints (reduced motion + game mode) visible; feedback stays subtle (reduced motion wins) | | |

#### TS-0029 Tension Systems: Hearts + Countdown Ring (#2878, opt-in, default off)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0197 | Settings → Learning → Game mode > Details (block "Tension", preparation step #2959): switches "Hearts (lives)" and "Countdown ring" default OFF; number fields (hearts per lesson, seconds per exercise) operable only after enabling respective switch, clamp to 1–5 resp. 5–120 | | | |
| TC-0198 | Hearts on + game mode on | Next to streak chip heart bar appears (filled); each wrong answer empties a heart with short shake | | |
| TC-0199 | At 0 hearts | Friendly dialog "No more hearts!" with "Try again" (restarts lesson, hearts full) and "Leave lesson" (to overview); nothing solved is lost | | |
| TC-0200 | Correction round in summary | Fixing errors costs NO hearts (bar hidden there) | | |
| TC-0201 | Countdown ring on | Per exercise a small ring runs (green > yellow > red, pulse in last 5 seconds); expiry breaks streak, costs a heart (if on) and plays wrong tone – exercise stays open and normally solvable, nothing auto-submitted; after checking ring pauses | | |
| TC-0202 | Exam mode and time-up mode | Neither hearts nor ring appear (time-up mode keeps its own time bar) | | |
| TC-0203 | Evaluation unchanged | Score, stars and progress identical with and without tension systems | | |

#### TS-0030 Streak Bonus XP (#2893, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0204 | Settings → Learning → Game mode > Details (block "XP and Mascot", preparation step #2959): switch "Streak Bonus XP" default ON; number field "Bonus XP cap per lesson" operable, clamps to 5–20 (default 10) and is locked when switch off | | | |
| TC-0205 | Game mode on, lesson with streak of at least 3 correct answers in a row | In summary next to "Best streak: N" a green "+N XP"; displayed lesson XP contain bonus, and reaching summary writes exactly same value (dashboard XP rise by displayed sum) | | |
| TC-0206 | Bonus counts from THIRD streak answer (+1 per further correct in row) | Wrong answer stops growth, new streak from 3 counts on | | |
| TC-0207 | Cap: with cap 5 and long streak summary shows at most "+5 XP" | | | |
| TC-0208 | Switch off OR game mode off | No "+N XP" in summary, XP identical to normal mode | | |
| TC-0209 | Exam mode: no streak bonus (exam multiplier unchanged) | | | |

#### TS-0031 Arcade Mini-Games (#2887, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0210 | Settings → Learning → Game mode > Details (block "Arcade and Rewards", preparation step #2959): switch "Arcade" default ON; number fields "Snake round length" (30–120, default 60) and "Memory pairs" (4–12, default 8) clamp and are locked when switch off | | | |
| TC-0211 | Game mode on | Arcade card appears on dashboard; "To Arcade" opens game list. Game mode on and Arcade switch off: card remains, without button, with hint naming Arcade switch and link to settings (#3216 point 2). Game mode off: no arcade card. Direct call of /arcade shows hint naming switched-off switch (game mode off, or game mode on and Arcade switch off), with link to settings (#3216) | | |
| TC-0212 | Learning Memory (free) | Set selection shows only downloaded sets and is prefilled with last learned set (#2899), not first of list; without learning progress first set prefilled; board has two cards per pair (term and translation from real lesson cards); a pair stays open, a failed attempt counts up and closes on next reveal; all pairs found shows win message with attempt count | | |
| TC-0213 | Snake (locked) | On game card "Unlock for 200 XP"; with too little XP button locked (tooltip); purchase needs TWO clicks (confirmation text), deducts 200 XP (header XP drops) and Snake permanently playable (stays unlocked after reload and travels with backup) | | |
| TC-0214 | Play Snake | Control with arrow keys/WASD AND swipe gestures; Pause stops clock and snake; food makes snake longer (+1 point); wall or own body ends round; round time expiry shows result (won from 5 points); local high score appears as pure display | | |
| TC-0215 | Games grant NO XP | Header XP unchanged after won round | | |
| TC-0216 | Reduced motion | No flip/blink effects in both games | | |

#### TS-0032 Arcade: TicTacToe (#2906, 100-XP unlock)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0217 | Arcade game list: Tic-Tac-Toe appears between Learning Memory and Snake, locked with "Unlock for 100 XP" (two-step confirmation like Snake); a ticket plays one round without purchase | | | |
| TC-0218 | Round: Click sets X, short "App is thinking" pause, then app sets O; occupied fields and thinking pause locked | | | |
| TC-0219 | AI is beatable: it does not block every winning chance – over several rounds you can win (three in a row highlighted, friendly win message) | | | |
| TC-0220 | Losing and draw end friendly with "Restart"; no XP grant by game | | | |

#### TS-0033 Arcade: Simon (#2907, 300-XP unlock)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0221 | Arcade game list: Simon appears after Snake, locked with "Unlock for 300 XP" (two-step confirmation); a ticket plays one round without purchase | | | |
| TC-0222 | Round: App shows color sequence field by field (status "Watch the sequence"), then four fields active ("Your turn"); during playback they are locked | | | |
| TC-0223 | Correct input extends sequence by one field and plays it again; round label counts "Sequence {n} of {m}" up | | | |
| TC-0224 | Wrong input ends friendly with reached length and "Restart"; reaching target length wins round; no XP grant by game | | | |
| TC-0225 | Tones: with activated Tones or Game mode sounds switch every field sounds with own tone (playback and input); without opt-in game stays silent and fully playable | | | |
| TC-0226 | Settings → Learning → Game mode > Details (block "Arcade and Rewards", preparation step #2959): number field "Simon target length" clamps to 5–15 (default 8) and is locked when Arcade off | | | |
| TC-0227 | Reduced motion: fields only change state (ring/brightness), no blink/scale effect | | | |

#### TS-0034 Blitz Rounds (#2888, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0228 | Settings → Learning → Game mode > Details (block "Arcade and Rewards", preparation step #2959): switch "Special rounds" default ON; number field "Blitz round cards" clamps to 5–20 (default 10) and is locked when switch off | | | |
| TC-0229 | Set overview (/content/set/...) with active game mode | Blitz round card appears; until every lesson of set completed with at least one star start button locked with tooltip (unlock condition) | | |
| TC-0230 | Set complete (every lesson with at least one star) and error cards present | Start opens blitz round – title "Blitz round: {Set}", per exercise countdown ring runs (expiry breaks streak, nothing auto-submitted), exercises from most error-prone cards of set | | |
| TC-0231 | Back button of blitz round leads back to set overview (not to a lesson) | | | |
| TC-0232 | Perfect set (no error cards): start button stays locked with perfect tooltip | | | |
| TC-0233 | Special rounds switch off OR game mode off: blitz round card disappears completely | | | |
| TC-0234 | Usual "Repeat errors" from summary: unchanged, NO countdown ring | | | |
| TC-0235 | Scoring/SRS: Blitz round writes no lesson progress; corrected error cards improve SRS state like error repeat | | |

#### TS-0035 Game Tickets (#2889, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0236 | Settings → Learning → Game mode > Details (block "Arcade and Rewards", preparation step #2959): switch "Game tickets" default ON; number field "Maximum tickets" clamps to 1–10 (default 5) and is locked when switch off | | | |
| TC-0237 | Complete lesson with full score | Summary shows ticket banner ("Reward unlocked ...") with button "Play now" leading to Arcade | | |
| TC-0238 | Arcade switch off (#3029) | Same lesson with full score shows NEITHER banner nor "Play now" in summary, and no ticket credited; Arcade switch on again and another new lesson perfectly completed: banner and button back | | |
| TC-0239 | Hearts active (#2878) and run completed without heart loss: another ticket (full score + all hearts = 2 tickets) | | | |
| TC-0240 | Streak milestones (3/7/14/30 days): on reaching each gives one bonus ticket, each milestone only once | | | |
| TC-0241 | Cap: more tickets than maximum cannot be saved; a milestone blocked by cap is granted as soon as space is available again | | | |
| TC-0242 | Revisit summary of already completed lesson: NO new ticket (no farming); "Practice again" with new perfect run earns regularly | | |
| TC-0913 | Ticket and Arcade switches on, lesson with one error: instead of banner summary shows line "No ticket this time" with rule (no errors or all hearts); revisit of completed lesson names "already completed", a full credit names the maximum; with switched-off Ticket or Arcade switch no such line appears (#3216) | | |
| TC-0243 | Correction round and error repeat grant no tickets; a subsequently corrected lesson is not "fully scored" | | |
| TC-0244 | Exam mode: full score earns ticket according to same rule | | |
| TC-0245 | Arcade page and dashboard Arcade card show ticket count ("Tickets: N"); display disappears when Ticket switch off | | |
| TC-0246 | Locked game (Snake without XP purchase) with ticket credit: button "Play one round with ticket" starts round and deducts exactly one ticket; without credit button missing | | |
| TC-0247 | Ticket switch off: Arcade offers only XP purchase or existing unlocks | | |
| TC-0248 | Backup export > Wipe > Import: ticket count survives the round (localStorage snapshot) | | |

#### TS-0036 Bonus Lessons (#2890, default on, only in game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0249 | Settings → Learning → Game mode > Details (block "Arcade and Rewards", preparation step #2959): switch "Bonus lessons" default ON | | | |
| TC-0250 | Set with bonus-lesson file (filename starts with "bonus-") | On set page bonus lesson appears at END of list with "Bonus" badge, even if file alphabetically first | | |
| TC-0251 | Game mode on, set incomplete | Bonus line locked (lock, no link); tooltip names condition (every regular lesson with at least one star) | | |
| TC-0252 | Every regular lesson completed with at least one star | Bonus line becomes normal link and opens lesson | | |
| TC-0253 | Bonus switch off OR game mode off: Bonus lesson is normal link (only badge remains) – no content withheld | | |
| TC-0254 | "Start learning" on set page opens first REGULAR lesson, never bonus file | | |
| TC-0255 | Blitz round (#2888): a still locked bonus lesson does NOT block blitz round unlock (only regular lessons count) | | |

#### TS-0037 Playful Exercise Renderers (#2876, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0256 | Multiple-choice exercise: answers appear as large tiles (from tablet width two-column); chosen tile pops briefly and gets accent frame; after checking correctly chosen tile hops, wrongly chosen tile shakes | | | |
| TC-0257 | Cloze with word selection: typed word "jumps" with small hop into sentence gap; switching choice repeats hop with new word | | | |
| TC-0258 | Matching exercise: freshly formed pair "snaps" together with pop on both tiles; after checking correct pairs hop briefly; tapping a pair selects it for re-pairing (#3237), exactly as in normal mode | | | |
| TC-0259 | Behavior unchanged: selection, check, score and resolution identical in all three exercise types vs normal mode | | | |
| TC-0260 | Game mode off: classic lists/chips/tiles without game optics; reduced motion: shapes remain, all hop/pop animations omitted | | |

#### TS-0038 Juice Package (#2874, only with active game mode)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0261 | Play lesson, two correct answers in a row: beside progress bar streak chip appears (flame + "x2") and hops with every further correct answer ("x3", "x4", ...) | | | |
| TC-0262 | Wrong answer: chip disappears (streak broken); next two correct rebuild it | | | |
| TC-0263 | Correct answer: "+1" rises from checkmark and fades; checkmark hops briefly; on wrong answer X shakes | | | |
| TC-0264 | Lesson with at least 3 steps: two checkpoint points at 1/3 and 2/3 of progress bar; on crossing point lights up in accent color (small pop) | | | |
| TC-0265 | Summary: instead of live chip stands "Best streak: N" (from streak 2; without real streak no chip) | | | |
| TC-0266 | Exam mode + game mode: no chip, no "+1", no checkpoint celebration per answer (no immediate feedback) | | | |
| TC-0267 | Game mode off: none of this appears; reduced motion: chip/points appear without animation, "+1" stays invisible (pure motion decoration) | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 1: Exercise types, test mode, learning modes, game mode).*
