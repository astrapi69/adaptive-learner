# Manual test plan, wave 5: update protection (#4357)

Done on 2026-12-30. The first group of wave 5: what the update of a set does to
the progress a learner has in it (TS-0089, TS-0090, TS-0146). A person could
hardly check it, because it needs one set in two versions. A test can serve
both. All 20 open cases moved to the page "Cases checked by a test"; the three
suites are no longer in the plan for people.

## What checks them now

- `e2e/dexie/set-update-progress.spec.ts` (9 tests) and
  `e2e/dexie/set-withdrawn.spec.ts` (1 test) play a lesson in the build without
  a server, publish the next version and read the rows in the browser database.
  `e2e/helpers/versioned-set.ts` serves the versions.
- For the app with a server there is no such walk in a browser. Both modes run
  the same update code; the parts the server does itself (moving and archiving
  review rows, the review queue, withdrawn sets) have tests in the backend and
  in the content plugin, named on the page.
- `frontend/src/data/i18n/retired-sets-parity.test.ts` checks that the notice
  about a withdrawn set is translated in every language.

## Do the new tests notice a fault?

Three builds of the app with faults put in on purpose. Each of the ten tests
fails in at least one of them; without a fault all ten pass.

| Fault | Tests that fail |
|---|---|
| the update never asks | TC-0644, TC-0643, TC-0652, TC-0654, TC-0660 (both), TC-0649 |
| corrected answers and first identifiers are not carried over | TC-0643, TC-0654, TC-0660 (both), TC-0649 |
| the tick is ignored, renamed exercises are not carried over, retired ones not archived, the background sync does not hold, the notice comes every time | TC-0652, TC-0654, TC-0661, TC-0648, TC-1045 |

A test is named by its first case.

## Not checked by a test

TC-0649 and TC-0658 named the installed app on an iPhone. The test uses the
size of a small phone and touch in Chromium, not Safari on a device.

## Found on the way

- The nightly Dexie smoke was red (run 52741895128): `content-list-overflow`
  expected sets in "My content" that nobody had downloaded. Since #4344 only
  downloaded sets are listed there. The test now downloads them first.
- That run took 19.5 of 20 allowed minutes. It now runs in two halves (#4373).
- When a blank gets its first identifier in an update, the confirmation shows
  that identifier as the new answer ("bonsoir -> gruss-1"), and the number at
  the tick can be one higher than the number in the message afterwards. The
  progress itself arrives correctly.
