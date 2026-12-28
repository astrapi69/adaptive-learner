# Pinned tests audit (#4304)

**Date:** 2026-12-26
**Commit:** develop `a85be4188`
**Tracking issue:** #4304. Read-only: this audit changes no test.
**Question:** which tests pin the form of the code instead of its behaviour,
so that they turn red for nothing or stay green over a fault?

## Result

Most pins are wanted. Of the 389 test lines read, 367 (94 %) protect a
behaviour, a contract or a named bug. The other 22, plus those found by the
targeted searches below, form 24 findings. Seven of them come first
(1 to 6 and 14): they stay green over a real fault, shown by seeding it.

| Class | Meaning | Lines in the read set |
|---|---|---|
| A | wanted pin, keep | 367 |
| B | pins the form | 11 |
| C | pins a moving number | 7 |
| D | pins itself | 2 |
| E | cannot see what it is there for | 2 |

The share must not be read as a rate for the whole suite: three groups were
read in full, six by sample, and the rest of the suite (tests without any of
these patterns) not at all.

## What was read

Counted with `git grep -nP` and `:(glob)` pathspecs. The samples come from
Python's `random.Random(4304).sample` over the hits in `git grep` order.

| Group | Pattern | Files / lines | Read | A | B | C | D | E |
|---|---|---|---|---|---|---|---|---|
| Vitest call counts | `toHaveBeenCalledTimes` | 216 / 478 | 50 | 50 | | | | |
| Vitest exact numbers | `toHaveLength\(\d{2,}\)`, `\.toBe\(\d{2,}\)` | 109 / 318 | 50 | 47 | 1 | 1 | 1 | |
| Vitest class names | `toHaveClass`, `className\)\.(to\|not)` | 102 / 393 | 50 | 44 | 5 | | 1 | |
| Vitest reads a file | `readFileSync\(` | 80 / 125 | 50 | 48 | | | | 2 |
| pytest reads a file | `read_text\(` | 98 / 256 | 50 | 46 | 4 | | | |
| pytest exact lengths | `assert len\(.*\) == \d{2,}` | 15 / 22 | all | 17 | | 5 | | |
| pytest skip, xfail | `mark\.(skip\|xfail)` | 8 / 9 | all | 9 | | | | |
| e2e literal text | `toHaveText`, `toContainText`, `getByText` with a literal | 25 / 58 | all | 57 | 1 | | | |
| Golden and parity | `[Gg]olden`, `\.parity\.` | 25 / 130 | 50 | 49 | | 1 | | |

- `readFileSync` is counted here as calls (125); the issue's 213 lines
  include the imports.
- Each hit was read with its test's name and the lines around it. The whole
  test, and the code it checks, was read only where that excerpt left a
  doubt, so an A in the call-count group rests on a short excerpt.
- All nine skips depend on the environment (docker, poetry, POSIX, git); none
  hides a known fault.

Six targeted searches ran over all tests, because sampling misses rare shapes:

| Search | Result |
|---|---|
| `not` assertions on a class (69) or test id (999) whose name no source file contains | findings 6 and 24 |
| tests that inject their own CSS | 1, finding 5 |
| fixed text windows (`slice(i, i + 1500)`) | 1, finding 4 |
| allowlists keyed by line number | 1 file, finding 8 |
| a constant compared with its own literal (62 Vitest lines in 45 files) | findings 2 and 20; the others are user-facing defaults, kept |
| tests without an assertion, or with an `or` in it | finding 14; the tests without one check that nothing is raised |

The first search undercounts: a dead id counts as alive when some source file
builds ids from the same prefix. The `cloze-hint-show` and
`free-text-hint-show` lines of finding 6 were found by hand.

## The ten worst

Findings 1 to 6 hide a fault, 7 to 10 turn red for nothing. "Tried" means the
change was made in a scratch worktree and the test was run.

1. **The service-worker test is satisfied by a comment (E).**
   `frontend/src/lib/pwa/sw-api-networkonly.test.ts`, third test. It looks for
   `StaleWhileRevalidate` anywhere in `vite.config.ts`, and the comments there
   contain the word. Tried: the lesson rule's handler set to `NetworkOnly`,
   which ends offline lesson playback in server mode. Green.
   Proposal: export the `runtimeCaching` list and assert each rule's handler.
2. **The schema cap test never reads the schema (D).**
   `frontend/src/lib/ai/suggest/token-role-suggest.test.ts:138`, "pins the
   schema's cap so a schema bump is noticed here", compares a constant of the
   module with the literal 10. Tried: `maxItems` raised to 20 in
   `schema/lesson.schema.json`. Green. Proposal: read `maxItems` from the schema.
3. **Two config tests accept a commented-out line (E).**
   `frontend/src/storage/build-info.test.ts:31` and
   `frontend/src/test/force-rerun-triggers.test.ts`. Tried: the
   `VITE_BUILD_STRANG=haupt` line of the Pages deploy and the
   `**/src/styles/**/*.css` trigger commented out. Both green. The second one
   is the guard that makes pull requests run the style tests at all.
   Proposal: parse the YAML; import the trigger list instead of reading text.
4. **The upgrade test looks at 1500 characters (E).**
   `frontend/src/storage/dexie/db-upgrade.test.ts:274` forbids a dynamic
   import inside the v21 upgrade, but only in the next 1500 characters. Tried:
   the forbidden import behind a longer comment. Green, and the upgrade tests
   that run the migration stay green as well, so this text check is the only
   guard. Proposal: cut the block at the next `this.version(` and check every
   upgrade.
5. **The XP badge "layout PROOF" proves its own CSS (D).**
   `frontend/src/components/nav/NavXpBadge.test.tsx:110` injects a stylesheet
   with the grid rows and then asserts those rows. Tried: the total moved into
   row 1, the bug of #756. Green. Proposal: assert the row classes the
   component sets, or measure in a browser.
6. **14 lines guard against a name nobody will reuse (E).** `*-hint-show` in
   the cloze, free-text, word-tiles and audio-tiles exercise tests. The id has
   left the source. Tried (word tiles): a second hint button under another id.
   Green, although the test is called "renders ONLY the XP hint button".
   Proposal: count the hint controls by role instead.
7. **The browser database version is written six times (C).** `toBe(36)` five
   times in `frontend/src/storage/dexie/db-upgrade.test.ts` and once in
   `frontend/src/storage/dexie/dexie-create-race.test.ts:191`. Every schema
   change is a new version. Tried: a version 37 with a new store. Six red.
   #4267 had to move them last. Proposal: one exported version constant.
8. **The list allowlist is keyed by line number (B).**
   `frontend/src/styles/list-reset.test.ts:29`. Tried: one comment line at the
   top of `BackupCompare.tsx`. Two red. The reformat #4280 had to renumber it.
   Proposal: key by file and count, or put the marker class on the two lists.
9. **The glossary size is written four times (C).** 31 in
   `backend/tests/test_help_glossary.py:192` and `:209` and in
   `frontend/src/lib/help/help-glossary.test.ts:104`, with 8 concepts at
   `:122`. Tried: one new entry in every language. Seven red pytest cases, two
   red Vitest tests. The comparison of the key sets, which finds a missing
   translation, already stands beside it. Proposal: keep that, drop the
   numbers; assert the list is not empty.
10. **Gate tests cut real files at a heading or a step name (B).** Tried: the
    heading "Mutation Testing" reworded, which the gate itself does not mind:
    three red in `backend/tests/test_gate_rule_links.py`. The CI step "Check
    the rule change log is current" renamed: four red in
    `backend/tests/test_rule_change_log.py` and
    `backend/tests/test_resolve_pr_range.py`. One word changed in a
    `verifies:` text: one red in `backend/tests/test_check_inventory.py:137`.
    They fail loudly, so they cost time and hide nothing. Proposal: end a
    section at the next `## `, find the step by the script it runs, edit the
    inventory as YAML.

## The other findings

| No. | Class | Where | Why | Proposal | Evidence |
|---|---|---|---|---|---|
| 11 | C | `frontend/src/storage/gamification/badges.test.ts:41`, `frontend/src/storage/gamification/badge-catalog.parity.test.ts:62`, `plugins/adaptive-learner-plugin-gamification/tests/test_badge_yaml.py:19`, `plugins/adaptive-learner-plugin-gamification/tests/test_badge_catalog_parity.py:61` | the number 28 beside a comparison with the golden file | keep the comparison, drop the number | tried in Vitest: one new badge, both red |
| 12 | C | `backend/tests/test_select_impacted_tests.py:95` | `len(INVENTORY) == 183`; the rules ask for a new row for a new test | lower bound, so rows may be added but not lost | tried: one row, red |
| 13 | B | `backend/tests/test_publish_image_workflow.py:231` | compares a line of the page walker including its indentation | compare the stripped line | tried: two spaces less, red |
| 14 | E | `plugins/adaptive-learner-plugin-notebooklm/tests/test_study_guide_generator.py:92` | "a truncation marker must appear" has an `or` that is true without it | assert the marker | tried: marker removed, green |
| 15 | B | `backend/tests/test_generate_er_diagrams.py:656` | the seed needs `id` directly under the interface line | insert after the opening brace | tried: a doc comment on `id`, red |
| 16 | B | `backend/tests/test_normative_changes.py:66` and `:172` | copies of two real headings; one was already swapped after a rename (#4107) | seed the test's own rule file | read |
| 17 | B | `frontend/src/shared/forms/FormHint.test.tsx` | the whole class string, order included, five times | `toHaveClass` | tried: order swapped, four red |
| 18 | B | `frontend/src/shared/layout/TabBar.test.tsx:77` | `px-2` and `text-xs` by spelling | measure the bar at 375 px in the browser suite | tried: `px-[0.5rem]`, same width, red |
| 19 | B | `frontend/src/components/feedback/Confetti.test.tsx:33` | exactly 30 particles | more than zero, equal to `data-particle-count` | tried: 32, red |
| 20 | D | `frontend/src/lib/ai/validation/content-validator.test.ts:147`, `frontend/src/lib/content/repos/search-index-loader.test.ts:472`, `frontend/src/lib/content/content-domains.test.ts:64`, `frontend/src/lib/mascot/mascot-variant-store.test.ts:69`, `plugins/adaptive-learner-plugin-session/tests/test_step_evaluator.py:514`, `plugins/adaptive-learner-plugin-session/tests/test_topic_transition.py:229` | repeats an internal tuning value or marker | drop, or test with the constant | first one tried: 12, three red; the others read |
| 21 | B | `frontend/src/components/about/ContributeSection.test.tsx:20` | three classes to say "same card as its sibling" | render both and compare | read |
| 22 | C | `frontend/src/storage/dexie/dexie-user-data.test.ts:99` | the full key list, repeated in the test's title | require the known keys, allow new ones | read |
| 23 | B | `e2e/dexie/backup-reset-dialog.spec.ts:147` | two full sentences in two languages | assert the message's test id | read |
| 24 | E | `frontend/src/components/nav/Navigation.test.tsx:215`, `frontend/src/components/nav/Navigation.viewport.test.tsx:88`, `frontend/src/pages/dashboard/Dashboard.test.tsx:384`, `frontend/src/pages/dashboard/DashboardOverviewTab.test.tsx:91`, `frontend/src/pages/onboarding/Onboarding.test.tsx:113` and `:330`, `frontend/src/pages/lesson/Session.test.tsx:269`, `frontend/src/pages/content/Discover.test.tsx:297` | "is gone" checks on ids that no source file contains; `Discover` asks for `sourceLanguage`, the live id is `source` | assert what is there now; correct the id in `Discover` | read |

## Pins that look odd and should stay

- 44-pixel touch targets by class (`min-h-11`): a layout engine is missing in
  Vitest, and the size is the contract.
- `BACKUP_VERSION` as a literal in
  `frontend/src/storage/backup/backup-tables.test.ts:91`: a format change
  should need a second deliberate edit.
- The 12 assessment questions: the size of the questionnaire is its
  definition. Six of the seven places could use the constant.
- Golden files shared by Python and TypeScript, the SRS factors, the
  shrink-only allowlists, and the byte comparison with the engine's schema.

## Follow-up, for the owner to decide

Nothing here is filed yet. Suggested cut, one pull request each:

1. Findings 1 to 5 and 14: tests that miss the fault they are named after.
   Each gets the seeded fault from above as its proof. Suggested level P2.
2. Findings 7, 8, 9, 11 and 12: numbers that move with normal work. P3.
3. Findings 10, 13, 15 and 16: gate tests that cut real files. P3.
4. Findings 6, 17 to 24: the rest, when the file is touched anyway. P4.

## Limits

- For each tried change the named test files ran, some with their folder, never
  the whole suite. "Green" means these tests did not notice; another test or
  the browser suite may.
- The history in the working copy starts on 2026-12-15, so "how often did
  this pin move" is known for eleven days only.
- Visual baselines were out of scope.
