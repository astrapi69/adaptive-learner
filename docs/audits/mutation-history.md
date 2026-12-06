# Frontend mutation history

`.github/workflows/mutation-frontend.yml` runs Stryker over the frontend logic layers
(`frontend/stryker.config.json`). The repository keeps no score. GitHub keeps one per run in
the job log for 90 days and the HTML report (`frontend-mutation-report`) for 14 days. This
file is the snapshot taken from those logs on 2026-12-06. It covers every green run whose
log was still readable, from 2026-09-07.

## Reading a nightly score

- Each night mutates one of 48 interleaved shards (day of year modulo 48), 11 to 13 files of
  the scope. A nightly score describes that shard only, so two nights do not compare.
- A shard number names no fixed set of files. A file's shard is its position in the sorted
  file list modulo 48, so every new file moves all files after it. Measured on 2026-12-06:
  between the runs of 2026-11-26 (592 files) and develop `10aacbe87` (593 files), 372 of 592
  files changed shard; between 2026-09-07 (509 files) and `10aacbe87`, 497 of 507 files did.
  Shard N of one cycle therefore does not compare with shard N of the next, and the shard
  numbers in the table below say only which slice a night mutated.
- No full 48-shard sweep with valid results exists yet. Thirteen nights have a healthy
  reading: shards 10 to 13 (September), 42 to 47 and 1 to 3 (since 2026-11-26).
- "Score" is Stryker's mutation score, the value `thresholds.break` is compared with
  (`mutationScore` in `@stryker-mutator/core` 10.1.1). "Covered score" leaves out the
  mutants no test covers.
- `thresholds.break` is `null`: the run is a report, not a gate, and turns green at any score.

## What the readings can show

The readings below are a collection, not a time series, and they never were one. Each night
measured a different slice, and the slices themselves kept moving, so no trend can be read
from them for any period.

One finding survives the spread: the collapse from 74.18 to 0.75. The 13 healthy nights lie
between 51.17 and 78.46 and the 28 broken ones between 0.50 and 15.56. The two ranges do not
touch, so the drop cannot be shard spread. The same gap is why a floor works while trend
reading does not: telling a run that measured nothing from a healthy one only needs a gap
this wide, but a trend needs the same files measured twice.

## Periods

| Period | Runs | Score per night |
|---|---|---|
| up to 2026-07-24 | schedule skipped (`ENABLE_NIGHTLY_MUTATION` set on 2026-07-24), a few dispatches | logs expired |
| 2026-07-25 to 2026-09-06 | nightly: 31 green, 11 cancelled, 2 red | logs expired, no score left |
| 2026-09-07 to 2026-09-10 | 4 green | 61.26 to 74.18 |
| 2026-09-11 to 2026-10-13 | 28 green, 3 red, 2 cancelled | 0.50 to 15.56: the measurement was broken |
| 2026-10-14 to 2026-11-25 | 42 red, 1 cancelled (#3968) | none |
| 2026-11-26 to 2026-12-05 | 9 green after #3969 | 51.17 to 78.46 |

### The broken month

From 2026-09-11 nearly every covered mutant survived, while the number of uncovered mutants
stayed normal. Tests ran, but they did not see the mutations. The score fell from 74.18 to
0.75 between two nights, which no change of the tests explains.

- Measured: the first collapsed run (34577146020) ran on `65749789e`, the merge of Vitest 5
  (#3107). The last healthy run (34453347051) ran on `874bee854`, before it.
- Not measured, the likely mechanism: the one #3968 found. Vitest collected tests from
  Stryker's backup folder and so tested the unmutated copies. From mid-October (#3968 dates
  it from 2026-10-16) the same setup failed Stryker's dry run outright, and #3969 fixed it on
  2026-11-26. The scores have been normal since.
- Because `thresholds.break` is `null`, those 28 runs reported green, and nobody noticed for
  a month.

Planned, after the 2.18.0 release and in this order: a committed file-to-shard assignment
that keeps shards as even as today and puts a new file into the smallest shard, so a file
keeps its shard; then one run of every shard; then a floor below the measured minimum of all
48. The floor only detects a run that measured nothing; the run stays a report.

Not before every shard has been run: a public score badge or dashboard. A nightly report
covers about 12 of 593 files, so a badge built on it would be a false statement about the
tests as a whole.

## Green runs with a readable log

| Date | Run | Shard | Score | Covered score | Killed | Timeout | Survived | No coverage | Errors |
|---|---|---|---|---|---|---|---|---|---|
| 2026-09-07 | 34099658720 | 10/48 (11 of 509 files) | 61.26 | 64.89 | 427 | 0 | 231 | 39 | 0 |
| 2026-09-08 | 34202409382 | 11/48 (11 of 509 files) | 66.36 | 68.77 | 355 | 4 | 163 | 19 | 0 |
| 2026-09-09 | 34327367293 | 12/48 (11 of 510 files) | 64.72 | 78.09 | 305 | 5 | 87 | 82 | 0 |
| 2026-09-10 | 34453347051 | 13/48 (11 of 518 files) | 74.18 | 76.44 | 450 | 1 | 139 | 18 | 0 |
| 2026-09-11 | 34577146020 | 14/48 (11 of 518 files) | 0.75 | 0.78 | 9 | 0 | 1141 | 52 | 0 |
| 2026-09-12 | 34681886149 | 15/48 (11 of 518 files) | 3.30 | 3.42 | 23 | 0 | 649 | 26 | 0 |
| 2026-09-13 | 34747280405 | 16/48 (11 of 518 files) | 2.49 | 3.26 | 19 | 0 | 564 | 179 | 0 |
| 2026-09-14 | 34824933450 | 17/48 (11 of 518 files) | 2.65 | 3.23 | 15 | 0 | 450 | 101 | 0 |
| 2026-09-15 | 34948117635 | 18/48 (11 of 518 files) | 8.17 | 10.30 | 76 | 0 | 662 | 192 | 0 |
| 2026-09-16 | 35074429621 | 19/48 (11 of 524 files) | 3.98 | 4.35 | 20 | 0 | 440 | 42 | 0 |
| 2026-09-17 | 35200677003 | 20/48 (11 of 529 files) | 7.15 | 7.94 | 49 | 0 | 568 | 68 | 0 |
| 2026-09-18 | 35323252700 | 21/48 (11 of 529 files) | 1.94 | 2.60 | 18 | 0 | 675 | 237 | 0 |
| 2026-09-19 | 35430874292 | 22/48 (11 of 529 files) | 1.12 | 1.19 | 13 | 0 | 1082 | 62 | 0 |
| 2026-09-20 | 35499885026 | 23/48 (11 of 529 files) | 2.37 | 2.40 | 16 | 0 | 651 | 9 | 0 |
| 2026-09-21 | 35580319917 | 24/48 (11 of 529 files) | 1.87 | 2.12 | 15 | 0 | 694 | 95 | 0 |
| 2026-09-22 | 35705196407 | 25/48 (11 of 529 files) | 1.08 | 1.23 | 9 | 0 | 725 | 97 | 0 |
| 2026-09-23 | 35837726618 | 26/48 (11 of 536 files) | 3.32 | 3.54 | 43 | 0 | 1170 | 82 | 0 |
| 2026-09-24 | 35975138872 | 27/48 (11 of 546 files) | 3.85 | 4.18 | 21 | 0 | 481 | 44 | 0 |
| 2026-09-25 | 36114829426 | 28/48 (11 of 546 files) | 0.87 | 0.93 | 7 | 0 | 743 | 59 | 0 |
| 2026-09-26 | 36230152657 | 29/48 (11 of 546 files) | 12.13 | 12.39 | 103 | 0 | 728 | 18 | 0 |
| 2026-09-27 | 36308679652 | 30/48 (11 of 546 files) | 1.16 | 1.41 | 9 | 0 | 630 | 135 | 0 |
| 2026-09-28 | 36405323967 | 31/48 (11 of 546 files) | 2.03 | 2.43 | 20 | 0 | 803 | 163 | 0 |
| 2026-09-29 | 36551421441 | 32/48 (11 of 546 files) | 0.56 | 0.60 | 8 | 0 | 1326 | 99 | 0 |
| 2026-09-30 | 36697529885 | 33/48 (11 of 561 files) | 15.56 | 17.83 | 140 | 0 | 645 | 115 | 0 |
| 2026-10-01 | 36846939725 | 34/48 (12 of 568 files) | 2.05 | 2.25 | 13 | 0 | 565 | 56 | 0 |
| 2026-10-02 | 36991429631 | 35/48 (12 of 569 files) | 1.42 | 1.59 | 13 | 0 | 803 | 97 | 0 |
| 2026-10-03 | 37111955515 | 36/48 (12 of 570 files) | 13.15 | 14.05 | 129 | 0 | 789 | 63 | 0 |
| 2026-10-04 | 37193155619 | 37/48 (12 of 570 files) | 2.60 | 2.85 | 18 | 0 | 614 | 59 | 0 |
| 2026-10-05 | 37296241075 | 38/48 (12 of 570 files) | 5.15 | 5.59 | 33 | 0 | 557 | 51 | 0 |
| 2026-10-06 | 37448499051 | 39/48 (12 of 570 files) | 0.50 | 0.51 | 6 | 0 | 1160 | 45 | 0 |
| 2026-10-12 | 38238356280 | 45/48 (12 of 580 files) | 7.26 | 7.61 | 82 | 0 | 996 | 51 | 0 |
| 2026-10-13 | 38384064724 | 46/48 (12 of 580 files) | 5.24 | 5.57 | 33 | 0 | 559 | 38 | 0 |
| 2026-11-26 | 45786653252 | scoped dispatch | 79.28 | 83.81 | 88 | 0 | 17 | 6 | 0 |
| 2026-11-26 | 45819838937 | 42/48 (12 of 592 files) | 70.95 | 73.20 | 505 | 3 | 186 | 22 | 0 |
| 2026-11-27 | 45996863454 | 43/48 (12 of 593 files) | 65.67 | 69.84 | 548 | 3 | 238 | 50 | 0 |
| 2026-11-28 | 46141055260 | 44/48 (12 of 593 files) | 68.72 | 71.89 | 826 | 0 | 323 | 53 | 0 |
| 2026-11-29 | 46259428935 | 45/48 (12 of 593 files) | 67.13 | 76.71 | 524 | 3 | 160 | 98 | 0 |
| 2026-11-30 | 46429686939 | 46/48 (12 of 593 files) | 63.14 | 66.82 | 554 | 42 | 296 | 52 | 0 |
| 2026-12-01 | 46743680026 | 47/48 (12 of 593 files) | 69.87 | 71.37 | 498 | 3 | 201 | 15 | 0 |
| 2026-12-03 | 47017498515 | 1/48 (13 of 593 files) | 51.17 | 72.52 | 350 | 1 | 133 | 202 | 0 |
| 2026-12-04 | 47264864312 | 2/48 (13 of 593 files) | 78.46 | 79.62 | 537 | 2 | 138 | 10 | 1 |
| 2026-12-05 | 47516764792 | 3/48 (13 of 593 files) | 65.63 | 74.24 | 462 | 2 | 161 | 82 | 0 |

The scoped dispatch of 2026-11-26 (45786653252) is the proof run of #3969 on its branch, not
a shard.

## Runs per month

All 192 runs of the workflow up to 2026-12-05, by conclusion. No run started on 2026-12-02,
so shard 0 has no reading.

| Month | Runs | success | failure | cancelled | skipped |
|---|---|---|---|---|---|
| 2026-06 | 27 | 0 | 0 | 0 | 27 |
| 2026-07 | 38 | 2 | 2 | 10 | 24 |
| 2026-08 | 31 | 27 | 0 | 4 | 0 |
| 2026-09 | 30 | 28 | 1 | 1 | 0 |
| 2026-10 | 31 | 8 | 20 | 3 | 0 |
| 2026-11 | 31 | 6 | 25 | 0 | 0 |
| 2026-12 | 4 | 4 | 0 | 0 | 0 |

## How this was measured

On 2026-12-06: the run list from
`gh api repos/astrapi69/adaptive-learner/actions/workflows/mutation-frontend.yml/runs`, then
for each green run its job log from `gh api repos/astrapi69/adaptive-learner/actions/jobs/<job>/logs`,
taking the line `Nightly shard N/48: ...` and Stryker's `All files` row. A run older than 90
days has no log left, so its score cannot be recovered. To extend this file, repeat the same
reads before the logs expire.
