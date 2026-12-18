# Lesson length audit (#3850)

**Date:** 2026-12-10
**Scope:** all 10 content repositories of the ecosystem (`status/repos.yaml`),
57 sets, 659 lessons.
**Tracking issue:** #3850, part of the daily-learning umbrella #3849.
**Decision targets:** the daily planner #3852 (can it rely on
`estimated_minutes`?) and the maximum-length rule #3853 (is it needed, and
where could the cap sit?).

## Method

- Script: `scripts/audit_lesson_length.py` (stdlib only, re-runnable).
  It walks `sets/**/lessons/*.json` of every given repository checkout.
- Presence is measured on the RAW lesson JSON (`"estimated_minutes" in raw`),
  never on a parsed value: the schema carries `"default": 10`, so a parsed
  lesson without the field would read as a plausible 10-minute lesson and
  answer the reliability question wrongly (owner's comment on #3850).
- Every repository was fast-forwarded to `origin/main` before measuring
  (the local clones were 14-40 commits behind); the HEAD hashes are in the
  per-repository table below.
- p90 is the nearest-rank percentile. Correlations (Pearson r, Spearman rho)
  are computed over the lessons that carry the field, pairing step count
  (`len(steps)`) with `estimated_minutes`.
- Excluded: `adaptive-learner-content-template` (scaffolding, not shipped
  content). Included but flagged: `adaptive-learner-content-test` (3 test
  lessons, not production content; its -1.00 correlation is a 3-sample
  artifact and carries no signal).

## Key findings

1. **The field is universally present.** 659 of 659 lessons (100%) carry
   `estimated_minutes` in the raw JSON. No lesson relies on the schema
   default. The presence concern that motivated the owner's comment is
   empirically moot for the current corpus.
2. **Most lessons are longer than a 10-minute daily unit.** min 5, median
   14, p90 17, max 22 minutes. 589 lessons (89%) are above 10 minutes, 133
   (20%) above 15. Only 70 lessons (11%) fit a 10-minute budget whole.
3. **Step count is a weaker length signal than the explicit field.**
   Steps: median 10, p90 15, max 17. Overall correlation with minutes is
   moderate (r = 0.56, rho = 0.54) and varies strongly per repository
   (`alc-books` r = 0.87 down to `alc-psychology` r = 0.36). The median ratio is
   1.33 minutes per step. A steps-times-average-step-time fallback would
   estimate worse than the field that is already everywhere.
4. **The values are deliberate, not defaults.** The histogram clusters at
   12 (131 lessons) and 15 (125); only 43 lessons sit on 10, all explicitly
   set. Granularity is 1 minute. The values read as author estimates in
   round numbers, matching the schema's own wording ("Rough wall-clock
   estimate").
5. **A maximum-length rule (#3853) is needed.** 133 lessons (20%) exceed 15
   minutes, 35 exceed 18, 7 exceed 20; the longest is 22. Whole sets sit
   above the daily-unit range: every lesson of `de/en-b1` (15) is above 15
   minutes, and `en/es-a2` / `en/es-b1` carry the 20-22 minute tail.

## Decisions

### Can the planner (#3852) rely on `estimated_minutes`?

**Yes, as the primary signal, with a buffer.** Presence is 100%, so no
fallback is needed for missing values. The values are coarse author
estimates, not measurements: treat them as rough (the schema says so) and
plan with headroom rather than packing a budget to the exact minute. A
steps-based fallback is measurably weaker (finding 3) and should not replace
the field; at most it could sanity-check outliers later.

The load-bearing consequence for the planner spec is finding 2: with a
typical 10-15 minute daily budget, a single whole lesson exceeds the budget
in 89% of the corpus (10-minute budget) or 20% (15-minute budget). The
planner cannot assume "one lesson fits one day". It needs an explicit
strategy: allow controlled overflow, pick the shortest fitting lesson, or
split lessons into steps across days. That choice belongs to #3852's spec,
but this audit shows it is unavoidable, not an edge case.

### Is the maximum-length rule (#3853) needed, and where is the cap?

**Needed.** The corpus has a real tail (max 22, p90 17) that no daily unit
absorbs. Cap options, measured on the 659 lessons:

| Cap | Lessons above | Share | Consequence |
|---|---|---|---|
| 15 min | 133 | 20% | Matches the daily-unit idea; large exception or shortening workload |
| 18 min | 35 | 5% | Covers ~95% of the corpus; the B1 grammar sets stay legal |
| 20 min | 7 | 1% | Only the extreme tail; weakest constraint |

Recommendation: **15 minutes as the design target** for new content, with
the justified-exception path #3853 already names for the existing 133
(or a shortening pass on the worst sets). If the owner prefers minimal
content churn, 18 minutes is the pragmatic ratchet: it flags 35 lessons
instead of 133 and still caps the tail. The final value is the owner's
decision in #3853; this audit supplies the counts it needs. The engine
issue for #3853 is drafted but not filed (per `status/waits.yaml`); filing
it is a separate owner-approved step.
## Measurements

p90 = nearest rank. Correlations over lessons carrying the field only.

### Per repository

| Repo | HEAD | Lessons | with field | min | med | p90 | max | steps med | steps p90 | r (P) | rho (S) | >10 | >15 | =10 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `adaptive-learner-content` | `5962a15` | 329 | 329 (100%) | 10 | 14.0 | 19 | 22 | 13.0 | 16 | 0.54 | 0.61 | 305 | 97 | 24 |
| `adaptive-learner-content-test` | `69477af` | 3 | 3 (100%) | 5 | 5.0 | 10 | 10 | 11.0 | 11 | -1.00 | -1.00 | 0 | 0 | 1 |
| `alc-ai` | `45ba48a` | 21 | 21 (100%) | 12 | 12.0 | 12 | 12 | 11.0 | 11 | n/a | n/a | 21 | 0 | 0 |
| `alc-books` | `e9085d8` | 75 | 75 (100%) | 8 | 12.0 | 14 | 15 | 9.0 | 13 | 0.87 | 0.93 | 57 | 0 | 0 |
| `alc-die-waehrung-des-geistes` | `2f37c09` | 11 | 11 (100%) | 8 | 10.0 | 12 | 13 | 6.0 | 6 | n/a | n/a | 2 | 0 | 8 |
| `alc-dog-training` | `af5b9c3` | 29 | 29 (100%) | 8 | 11.0 | 13 | 13 | 8.0 | 8 | 0.47 | 0.40 | 19 | 0 | 4 |
| `alc-programming` | `175d41f` | 36 | 36 (100%) | 10 | 14.0 | 15 | 20 | 10.0 | 11 | 0.51 | 0.51 | 35 | 3 | 1 |
| `alc-psychology` | `09c4289` | 132 | 132 (100%) | 12 | 15.0 | 17 | 17 | 10.0 | 11 | 0.36 | 0.30 | 132 | 33 | 0 |
| `alc-technology` | `ba667d1` | 18 | 18 (100%) | 11 | 12.0 | 13 | 14 | 9.0 | 9 | 0.65 | 0.68 | 18 | 0 | 0 |
| `alc-traffic-knowledge` | `f5e5fa0` | 5 | 5 (100%) | 10 | 10.0 | 10 | 10 | 12.0 | 13 | n/a | n/a | 0 | 0 | 5 |
| **overall** | | **659** | **659 (100%)** | 5 | 14.0 | 17 | 22 | 10.0 | 15 | 0.56 | 0.54 | **589** | **133** | **43** |

### Per set

| Repo | Set | Lessons | with field | min | med | p90 | max | steps med | steps max | >10 | >15 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `adaptive-learner-content` | `de/adaptive-learner-app` | 12 | 12 (100%) | 12 | 12.0 | 13 | 13 | 9.0 | 9 | 12 | 0 |
| `adaptive-learner-content` | `de/en-a1` | 15 | 15 (100%) | 12 | 14.0 | 15 | 15 | 13.0 | 14 | 15 | 0 |
| `adaptive-learner-content` | `de/en-a2` | 15 | 15 (100%) | 13 | 14.0 | 15 | 16 | 13.0 | 14 | 15 | 1 |
| `adaptive-learner-content` | `de/en-b1` | 15 | 15 (100%) | 16 | 17.0 | 18 | 18 | 16.0 | 16 | 15 | 15 |
| `adaptive-learner-content` | `de/es-a1` | 15 | 15 (100%) | 10 | 13.0 | 14 | 15 | 15.0 | 16 | 13 | 0 |
| `adaptive-learner-content` | `de/es-a2` | 15 | 15 (100%) | 14 | 14.0 | 16 | 16 | 13.0 | 15 | 15 | 2 |
| `adaptive-learner-content` | `de/es-b1` | 15 | 15 (100%) | 16 | 16.0 | 17 | 18 | 16.0 | 16 | 15 | 15 |
| `adaptive-learner-content` | `de/fr-a1` | 16 | 16 (100%) | 10 | 13.0 | 15 | 15 | 12.0 | 14 | 13 | 0 |
| `adaptive-learner-content` | `de/fr-a2` | 16 | 16 (100%) | 10 | 14.0 | 16 | 16 | 13.0 | 14 | 15 | 2 |
| `adaptive-learner-content` | `de/fr-b1` | 16 | 16 (100%) | 10 | 16.5 | 17 | 18 | 16.0 | 16 | 15 | 15 |
| `adaptive-learner-content` | `de/it-a1` | 10 | 10 (100%) | 10 | 12.0 | 13 | 13 | 8.0 | 8 | 9 | 0 |
| `adaptive-learner-content` | `de/ja-a0` | 10 | 10 (100%) | 10 | 10.0 | 10 | 10 | 11.0 | 11 | 0 | 0 |
| `adaptive-learner-content` | `de/ja-a1` | 10 | 10 (100%) | 10 | 12.0 | 12 | 12 | 8.0 | 8 | 9 | 0 |
| `adaptive-learner-content` | `de/ko-a1` | 10 | 10 (100%) | 12 | 13.0 | 13 | 13 | 8.0 | 9 | 10 | 0 |
| `adaptive-learner-content` | `de/pt-a1` | 10 | 10 (100%) | 10 | 12.0 | 13 | 13 | 8.0 | 8 | 9 | 0 |
| `adaptive-learner-content` | `de/zh-a1` | 10 | 10 (100%) | 12 | 13.0 | 13 | 14 | 8.0 | 8 | 10 | 0 |
| `adaptive-learner-content` | `el/fr-a1` | 8 | 8 (100%) | 10 | 11.0 | 12 | 12 | 11.0 | 12 | 7 | 0 |
| `adaptive-learner-content` | `en/de-a1` | 5 | 5 (100%) | 11 | 12.0 | 13 | 13 | 10.0 | 10 | 5 | 0 |
| `adaptive-learner-content` | `en/de-a2` | 5 | 5 (100%) | 15 | 15.0 | 16 | 16 | 6.0 | 6 | 5 | 2 |
| `adaptive-learner-content` | `en/es-a1` | 15 | 15 (100%) | 12 | 13.0 | 15 | 15 | 15.0 | 16 | 15 | 0 |
| `adaptive-learner-content` | `en/es-a2` | 15 | 15 (100%) | 20 | 20.0 | 21 | 22 | 15.0 | 16 | 15 | 15 |
| `adaptive-learner-content` | `en/es-b1` | 15 | 15 (100%) | 20 | 20.0 | 21 | 22 | 15.0 | 17 | 15 | 15 |
| `adaptive-learner-content` | `en/es-b2` | 5 | 5 (100%) | 18 | 19.0 | 20 | 20 | 7.0 | 8 | 5 | 5 |
| `adaptive-learner-content` | `en/fr-a1` | 16 | 16 (100%) | 10 | 13.0 | 15 | 15 | 12.0 | 14 | 13 | 0 |
| `adaptive-learner-content` | `en/fr-a2` | 15 | 15 (100%) | 15 | 15.0 | 16 | 16 | 14.0 | 14 | 15 | 2 |
| `adaptive-learner-content` | `en/fr-b1` | 5 | 5 (100%) | 17 | 18.0 | 20 | 20 | 8.0 | 8 | 5 | 5 |
| `adaptive-learner-content` | `hi/en-a1` | 10 | 10 (100%) | 12 | 12.0 | 13 | 14 | 10.0 | 10 | 10 | 0 |
| `adaptive-learner-content` | `hi/en-a2` | 5 | 5 (100%) | 15 | 16.0 | 16 | 16 | 8.0 | 8 | 5 | 3 |
| `adaptive-learner-content-test` | `de/evaluation-pilot` | 1 | 1 (100%) | 5 | 5.0 | 5 | 5 | 11.0 | 11 | 0 | 0 |
| `adaptive-learner-content-test` | `de/evaluation-pilot-control` | 1 | 1 (100%) | 5 | 5.0 | 5 | 5 | 11.0 | 11 | 0 | 0 |
| `adaptive-learner-content-test` | `de/graded-quiz-demo` | 1 | 1 (100%) | 10 | 10.0 | 10 | 10 | 6.0 | 6 | 0 | 0 |
| `alc-ai` | `de/data-science-ki` | 9 | 9 (100%) | 12 | 12.0 | 12 | 12 | 11.0 | 11 | 9 | 0 |
| `alc-ai` | `de/ki-einsteiger` | 12 | 12 (100%) | 12 | 12.0 | 12 | 12 | 11.0 | 12 | 12 | 0 |
| `alc-books` | `de/biologische-souveranitat` | 23 | 23 (100%) | 8 | 11.0 | 12 | 12 | 8.0 | 9 | 12 | 0 |
| `alc-books` | `de/das-lebende-stimmrecht` | 15 | 15 (100%) | 8 | 11.0 | 11 | 12 | 8.0 | 9 | 9 | 0 |
| `alc-books` | `de/mutation-testing-in-der-praxis` | 13 | 13 (100%) | 12 | 14.0 | 15 | 15 | 12.0 | 14 | 13 | 0 |
| `alc-books` | `en/es-a1` | 1 | 1 (100%) | 8 | 8.0 | 8 | 8 | 6.0 | 6 | 0 | 0 |
| `alc-books` | `en/mutation-testing-in-practice` | 13 | 13 (100%) | 12 | 14.0 | 15 | 15 | 12.0 | 14 | 13 | 0 |
| `alc-books` | `es/ia-para-principiantes` | 10 | 10 (100%) | 11 | 11.0 | 14 | 14 | 8.0 | 10 | 10 | 0 |
| `alc-die-waehrung-des-geistes` | `de/waehrung-des-geistes` | 11 | 11 (100%) | 8 | 10.0 | 12 | 13 | 6.0 | 6 | 2 | 0 |
| `alc-dog-training` | `de/hundetraining-alltag` | 5 | 5 (100%) | 8 | 12.0 | 13 | 13 | 8.0 | 8 | 4 | 0 |
| `alc-dog-training` | `de/hundetraining-anfaenger` | 4 | 4 (100%) | 8 | 10.0 | 12 | 12 | 8.0 | 8 | 1 | 0 |
| `alc-dog-training` | `de/hundetraining-aufbau` | 5 | 5 (100%) | 8 | 11.0 | 12 | 12 | 8.0 | 8 | 4 | 0 |
| `alc-dog-training` | `de/hundetraining-verhalten` | 5 | 5 (100%) | 9 | 12.0 | 13 | 13 | 8.0 | 8 | 4 | 0 |
| `alc-dog-training` | `de/welpen-grundkurs` | 5 | 5 (100%) | 8 | 10.0 | 12 | 12 | 8.0 | 8 | 2 | 0 |
| `alc-dog-training` | `de/welpen-spezial` | 5 | 5 (100%) | 8 | 11.0 | 12 | 12 | 8.0 | 8 | 4 | 0 |
| `alc-programming` | `de/python-basics` | 15 | 15 (100%) | 12 | 14.0 | 15 | 16 | 10.0 | 11 | 15 | 1 |
| `alc-programming` | `de/react-19` | 8 | 8 (100%) | 13 | 15.0 | 20 | 20 | 11.0 | 11 | 8 | 2 |
| `alc-programming` | `de/react-fortgeschritten` | 8 | 8 (100%) | 12 | 12.0 | 12 | 12 | 10.0 | 11 | 8 | 0 |
| `alc-programming` | `de/react-grundlagen` | 5 | 5 (100%) | 10 | 11.0 | 12 | 12 | 9.0 | 9 | 4 | 0 |
| `alc-psychology` | `de/psych-beeinflussung` | 8 | 8 (100%) | 12 | 12.0 | 14 | 14 | 6.0 | 7 | 8 | 0 |
| `alc-psychology` | `de/psych-grundlagen` | 4 | 4 (100%) | 14 | 15.0 | 16 | 16 | 6.0 | 6 | 4 | 1 |
| `alc-psychology` | `de/psych-intro` | 115 | 115 (100%) | 12 | 15.0 | 17 | 17 | 10.0 | 13 | 115 | 32 |
| `alc-psychology` | `de/psych-rhetorik` | 5 | 5 (100%) | 12 | 13.0 | 14 | 14 | 7.0 | 7 | 5 | 0 |
| `alc-technology` | `de/ansible-qe` | 8 | 8 (100%) | 11 | 12.0 | 12 | 12 | 7.0 | 8 | 8 | 0 |
| `alc-technology` | `de/it-grundlagen` | 10 | 10 (100%) | 12 | 13.0 | 13 | 14 | 9.0 | 9 | 10 | 0 |
| `alc-traffic-knowledge` | `de/fuehrerschein-uebung` | 5 | 5 (100%) | 10 | 10.0 | 10 | 10 | 12.0 | 13 | 0 | 0 |

### Sample lessons

Longest by estimated_minutes (field present):

| Repo | Set | Lesson | minutes | steps |
|---|---|---|---|---|
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/15-review-and-text-production.json` | 22 | 16 |
| `adaptive-learner-content` | `en/es-b1` | `sets/en/es-b1/lessons/15-repaso-y-produccion-de-textos.json` | 22 | 15 |
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/03-indefinido-vs-imperfecto.json` | 21 | 15 |
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/08-ser-vs-estar-deepened.json` | 21 | 15 |
| `adaptive-learner-content` | `en/es-b1` | `sets/en/es-b1/lessons/02-subjuntivo-disparadores.json` | 21 | 15 |
| `adaptive-learner-content` | `en/es-b1` | `sets/en/es-b1/lessons/03-oraciones-condicionales.json` | 21 | 15 |
| `adaptive-learner-content` | `en/es-b1` | `sets/en/es-b1/lessons/13-medio-ambiente-y-sociedad.json` | 21 | 14 |
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/01-preterito-indefinido-deepened.json` | 20 | 15 |
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/02-preterito-imperfecto.json` | 20 | 15 |
| `adaptive-learner-content` | `en/es-a2` | `sets/en/es-a2/lessons/04-futuro-simple.json` | 20 | 15 |

Longest by step count:

| Repo | Set | Lesson | steps | minutes (raw) |
|---|---|---|---|---|
| `adaptive-learner-content` | `en/es-b1` | `sets/en/es-b1/lessons/08-conectores.json` | 17 | 20 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/01-present-perfect-vs-past-simple.json` | 16 | 18 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/02-present-perfect-continuous.json` | 16 | 17 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/03-past-perfect.json` | 16 | 16 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/05-the-passive.json` | 16 | 17 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/06-reported-speech.json` | 16 | 17 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/07-relative-clauses.json` | 16 | 17 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/09-opinions-and-feelings.json` | 16 | 17 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/12-news-and-media.json` | 16 | 16 |
| `adaptive-learner-content` | `de/en-b1` | `sets/de/en-b1/lessons/13-environment-and-society.json` | 16 | 16 |

### Anomalies

None: every lesson file parsed, every present value an integer in [1, 240].
## Reproduce

```bash
python3 scripts/audit_lesson_length.py \
  ../adaptive-learner-content ../adaptive-learner-content-test \
  ../alc-ai ../alc-books ../alc-die-waehrung-des-geistes \
  ../alc-dog-training ../alc-programming ../alc-psychology \
  ../alc-technology ../alc-traffic-knowledge
```

Run from the repository root with the content checkouts as siblings; add
`--out body.md --json data.json` to write the measurement body and the raw
numbers to files. The tables above are the script's markdown output,
unmodified.

## Questions and assumptions

- **Audit target = current published `main` of the 10 ecosystem content
  repositories.** The local clones were behind; each was fast-forwarded
  (`git pull --ff-only`) before measuring, HEADs recorded in the table.
  Assumption: the published state, not a stale checkout, is what the app
  downloads and what the planner will pack.
- **Step count = `len(steps)`**, per the issue's wording; card count was
  not measured. Lesson files outside `sets/**/lessons/` (templates,
  examples, exports) are not content and were not walked.
- **`adaptive-learner-content-test` included, flagged as test content.**
  Excluding it changes the overall numbers by 3 lessons; the per-repository
  row keeps it separable.
- **No anomalies:** every lesson file parsed, every present value an
  integer within the schema range [1, 240].
- **Board drift noticed, not fixed here:** `status/waits.yaml` still lists
  the already-closed #3851 as a blocker of #3852, and after this audit
  merges, #3850 joins it. `make status` (with the `blocked_by` cleanup)
  is the sanctioned reconciliation and belongs to a board-refresh pass,
  not to this audit PR.
