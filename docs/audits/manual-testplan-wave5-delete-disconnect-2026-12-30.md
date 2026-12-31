# Manual test plan, wave 5: deleting lessons, disconnecting a source (#4357)

Done on 2026-12-30. The second group of wave 5: deleting one or several lessons
of an own set (TS-0094, TS-0095), disconnecting a content source (TS-0096) and
adding recommended repositories (TS-0097). All 21 open cases moved to the page
"Cases checked by a test". The two preparation steps TC-0689 and TC-0700 are
retired, the tests prepare themselves. The four suites are no longer in the
plan for people.

## What checks them now

- `e2e/dexie/delete-lessons.spec.ts` (5 tests) imports an own set from a ZIP
  file, plays lessons, deletes some and reads the list and the browser database.
  `e2e/helpers/own-set.ts` builds the file.
- `e2e/dexie/source-disconnect-progress.spec.ts` (2 tests) and
  `e2e/dexie/recommended-repos-parallel.spec.ts` (1 test).
- With a server, the app deletes a lesson by saving the set again without it.
  `test_saving_a_user_set_without_two_lessons_removes_only_those` in
  `backend/tests/test_content_loader_routes.py` checks that part.

## Do the new tests notice a fault?

Two builds of the app with faults put in on purpose. Each of the eight browser
tests fails in at least one of them; without a fault all eight pass.

| Fault | Tests that fail |
|---|---|
| the number of lessons stays, the question does not mention the whole set, the tick at disconnecting is ignored, one finished download clears the progress of all rows, the selection bar does not wrap | TC-0690, TC-0696, TC-0701, TC-0709, TC-0713, TC-0717, TC-0720 |
| only the first selected lesson goes, progress is deleted without the tick, an emptied set stays stored | TC-0690, TC-0701, TC-0709, TC-0713, TC-0716 |

A test is named by its first case.

## Not checked by a test

- TC-0713 named the installed app on an iPhone. The test uses the size of a
  phone (375 x 667) and touch in Chromium, not Safari on a device.
- Disconnecting and connecting again is walked through without a server only.

## Found on the way

- The plan named the wrong place: "My Lessons" is on the import tab
  (`/content?tab=import`), not under "My content".
- "Manage lessons" disappears when one lesson is left. The last lesson
  therefore goes with the delete button of the set or with "Select all".
- At a width of 320 pixels the button "Exercises for all lessons" makes the set
  card 22 pixels wider than the screen. From 360 pixels on everything fits.
