# Chat journal — session 2026-12-10

## 1. Next BOARD.md task: set link misses a freshly published registry set (#4024) (07:15)

- Original prompt: "wir den nächsten task machen vom BOARD.md"
- Optimized prompt: "Work the next doable task from BOARD.md; the board is a
  generated snapshot, so re-check issue state against develop first."
- Goal: pick the next actionable board entry and fix it end to end
  (issue-first, TDD, PR-PFLICHT).
- Result: BOARD.md (generated 2026-12-08) was stale — #4023, #3790, #3851,
  #3870, #3881 and #3933 had merged on develop in the meantime, #3792 was
  closed. The highest-priority open, unblocked entry left was **#4024 (P2)**:
  a short set link (`/content/set/<id>`) reports "Set not found" when the set
  was published after the registry search index was cached, because
  `findSetInRegistry` read only the TTL cache (24 h) or a stale cache with a
  background refresh.
  - Branch `fix/4024-registry-link-stale-index` off current develop.
  - RED first: four regression tests in `registry-set-lookup.test.ts`
    (new `depsWithNetwork` fixture separating cached from live index):
    a set missing from the cache but present in the network index is found;
    a cache hit stays fast (no forced reload); a real miss reports `absent`
    after exactly one forced reload; offline still reports `unreachable`
    without a forced fetch. Three failed before the fix, as expected.
  - GREEN: `findSetInRegistry` now scans the cached indices first; on a miss
    while online it reloads every registry index once with
    `forceRefresh: true` and scans again before reporting `absent`. The
    `fetchIndex` deps seam gained an optional `{ forceRefresh?: boolean }`
    argument, wired to `fetchSearchIndex(repo, opts)`. Offline behaviour is
    unchanged (a failed forced fetch falls back to the cache inside
    `fetchSearchIndex`, and an offline miss skips the reload entirely).
    Public signature unchanged — `SetDeepLink`, `SetShareButton` and
    `resolve-set-share-link` needed no edits.
  - The existing "does not read the official repo" test now expects both
    rounds (cache + one reload) and still proves the official repo is never
    read.
  - Tests: targeted Vitest run green (5 files, 50 tests), `tsc --noEmit` and
    ESLint clean. Full `make test`: backend 2881 passed / 1 skipped, all 14
    plugin suites green (1161 tests), frontend first attempt 12767/12768 —
    the one failure (`Discover.test.tsx`, "Show more" batching) was a load
    flake: green in isolation (2.96 s) and in the full frontend re-run
    (1137 files, 12768 passed). Discover does not consume the changed
    module; no production code outside the lookup was touched.
  - Test plan: exemption 4 of TESTPLAN-PFLICHT applies — a bug fix with no
    new user path; TC-1005 (DE + EN) already describes the short-link flow
    and never described the buggy cache behaviour.
- Commit: 28665c627

## 2. Next board task: nav bar on funnel direct links (#3871) (07:26)

- Original prompt: "wir den nächsten task machen vom BOARD.md" (repeated
  while task 1 was in flight; read as "work the queue").
- Optimized prompt: "After the #4024 PR is open, work the next doable
  board entry by the queue rule (tier, then smallest scope)."
- Goal: fix the next free board task end to end.
- Result: the remaining P2 entries are all blocked (#3852 waits for the
  #3850 audit, #3270 for #3169 slice 4), so the next free tier is P3.
  Smallest scope: **#3871** — a direct link to `/onboarding` or
  `/assessment` shows the navigation bar, because GitHub Pages 301s to the
  trailing-slash form and `HIDE_ON.includes(pathname)` compared exactly.
  - Branch `fix/3871-nav-hide-trailing-slash` off develop; PR #4046.
  - The identical `HIDE_ON` constant and comparison existed in TWO <!-- doc-ref-exempt: the constant this entry removed (#4046) -->
    components: `Navigation.tsx` (named by the issue) and
    `BottomTabBar.tsx` (same root cause, same symptom class — treated as
    one defect, stated explicitly in the PR).
  - RED first: trailing-slash tests for both components (nav hidden, bar
    hidden, no `has-bottom-nav` scroll reservation) — 3 failures reproduced
    the bug.
  - GREEN: new shared `funnel-routes.ts` (`FUNNEL_ROUTES` + <!-- doc-ref-exempt: the constant lands with PR #4046 on fix/3871-nav-hide-trailing-slash -->
    `isFunnelPath`, strips trailing slashes, root-safe) replaces both
    `HIDE_ON` copies; exported through the nav barrel. Helper unit tests <!-- doc-ref-exempt: the constant this entry removed (#4046) -->
    pin the normalisation (trailing/doubled slashes, sub-paths stay
    visible, prefix lookalikes stay visible).
  - Tests: nav suites green (16 files, 128 tests), `tsc --noEmit` + ESLint
    clean; full `make test` green — backend 2881 passed / 1 skipped,
    plugins 1161 passed, frontend 12780 passed (1138 files, including the
    16 new tests of this change).
  - Test plan: exemption 4 again — TC-0488 (DE + EN) already states the
    bar stays hidden on the funnel routes; the fix restores exactly that.
- Commit: 1bb7bcf5e (on `fix/3871-nav-hide-trailing-slash`, PR #4046)

## 3. Hung-session recovery, then the lesson-length audit (#3850) (07:33)

- Original prompt: "deine letzte session ist hängen geblieben und ich hab
  sie terminiert. wir den nächsten task machen vom BOARD.md"
- Optimized prompt: "The previous session was terminated mid-task; verify
  what it left behind (branch, commits, PRs), finish anything unfinished,
  then work the next doable BOARD.md entry against live issue state."
- Goal: recover the terminated session's state cleanly and deliver the
  next board task end to end.
- Result:
  - The terminated session had in fact finished its queue: while this
    session was verifying, it committed the #3871 fix (1bb7bcf5e, 07:36),
    pushed, and opened PR #4046; its journal entry (52768232d) landed on
    `fix/4024-registry-link-stale-index`. Verified the nav suites green
    (3 files, 50 tests) and the working tree clean afterwards.
  - PR #4046's only red check was "Visual-critical changes carry
    baselines". Added the `refresh-visual-baselines` label so the
    visual-baseline-sync workflow renders the baselines in CI; the change
    is likely 0-diff (the visual suite never visits trailing-slash funnel
    routes), in which case the sync's "nothing to push" comment is the
    evidence for the `visual-baselines-unaffected` label.
  - Tooling pitfall: `gh pr edit` and `gh issue view --comments` fail with
    the Projects-classic GraphQL deprecation; the REST path
    (`gh api repos/.../issues/N/labels`, `.../comments`) works.
  - The owner's pick for the next task (#3792) was already closed; the
    board snapshot was stale. Owner chose **#3850** (lesson-length audit)
    instead, per the unblocking-first sub-order: it feeds #3852 (P2) and
    #3853.
  - Audit: fast-forwarded all 10 content repositories (14-40 commits
    behind), wrote `scripts/audit_lesson_length.py` <!-- doc-ref-exempt: the script lands with PR #4047 on chore/3850-lesson-length-audit --> (stdlib only;
    presence measured on the RAW JSON because the schema default 10
    masks absent fields, per the owner's issue comment), measured 659
    lessons over 57 sets. Findings: field present 100%; minutes min 5 /
    median 14 / p90 17 / max 22; 89% above 10, 20% above 15; steps
    correlate moderately (Pearson 0.56, Spearman 0.54); cap counts
    15 min -> 133, 18 min -> 35, 20 min -> 7.
  - Report `docs/audits/2026-12-10-lesson-length-audit.md` <!-- doc-ref-exempt: the report lands with PR #4047 on chore/3850-lesson-length-audit --> with the
    decisions: the planner can rely on the field (no fallback needed)
    but must handle lessons exceeding the daily budget; #3853 is needed,
    15-minute design target recommended, the cap value stays the owner's.
    Results commented on #3850.
  - Pre-commit rolled back the first commit attempt twice over: the
    end-of-file-fixer (missing trailing newline) and the umlaut ratchet
    (repo/set identifiers like `alc-die-waehrung-des-geistes` count as
    ASCII substitutes unless wrapped in backticks; inline code is
    excluded from the scan). Fixed the script's table rendering to
    backtick every identifier, regenerated, numbers unchanged.
  - `make test` green this session: backend 2881 passed / 1 skipped,
    plugins 1161 passed, Vitest 12768 passed (run on the fix/4024 tree).
  - Board drift surfaced, not fixed here: `status/waits.yaml` still lists
    the closed #3851 as a blocker of #3852; after #4047 merges, #3850
    joins it. A `make status` board-refresh pass is the reconciliation.
- Commit: 72d5881be (on `chore/3850-lesson-length-audit`, PR #4047)

## Session summary

- Tasks: the next two doable BOARD.md entries, fixed end to end —
  #4024 (P2, PR #4045, branch `fix/4024-registry-link-stale-index`) and
  #3871 (P3, PR #4046, branch `fix/3871-nav-hide-trailing-slash`).
- Commits: 4 (2 fixes, 2 journal commits).
- Files: `registry-set-lookup.ts` + `.test.ts` (+109/−13); nav change
  7 files (+97/−5, two new: `funnel-routes.ts` + test); this journal.
- Tests: 4 + 16 new regression tests; full suite green in this session —
  backend 2881 passed / 1 skipped, plugins 1161 passed (14 suites),
  frontend 12768 passed on the #4024 branch (full re-run after one load
  flake in the unrelated `Discover.test.tsx`) and 12780 passed on the
  #3871 branch.
- Questions and assumptions:
  - The forced reload (#4024) runs only while online (issue: "offline
    behaviour does not change"); an offline miss reports `unreachable`
    without a network attempt — grounded in the issue text and the
    existing offline tests.
  - #3871 scope: `BottomTabBar.tsx` carried the identical defect and was
    fixed in the same PR as one root cause, not filed as a separate issue;
    the interpretation is stated in PR #4046 for the owner to veto.
  - Journal placement: one session journal, carried by PR #4045, so the
    two fix PRs do not create an add/add conflict on the same file.
  - Board observation: `Discover.test.tsx` "Show more" batching flaked
    once under full-suite load (green in isolation and on re-run). No
    issue filed; candidate for a flake issue if it recurs.
