# Visual regression (#244 + #705)

Pixel-diff screenshots via Playwright's built-in `toHaveScreenshot()`,
run against the **dexie preview build** (no backend, the GH-Pages shape
real users meet, so themes resolve client-side). Catches theme/contrast
and responsive-layout regressions that unit tests can't see.

Two complementary matrices keep the baseline count manageable (one axis
each, not the full Cartesian product):

| Spec | Matrix | Count |
|------|--------|-------|
| `theme-regression.spec.ts` (#244, Phase 2) | 5 views × 12 themes, desktop 1440×900 | 60 |
| `critical-surfaces.spec.ts` (#705, Phase 1) | every surface of `SURFACE_NAMES` (`helpers.ts`) × 3 viewports, default (light) theme | 3 per surface |
| `touch-surfaces.spec.ts` (#3783) | the surfaces that render differently on a phone × 2 touch projects (Android, iPhone profile) | 2 per case |
| `platform-surfaces.spec.ts` (#3783) | the shortcut help under a Mac user agent, desktop | 1 |

### Touch devices (#3783)

The two matrices above run on one desktop Chrome. Their "mobile" size is a
narrow desktop: Windows user agent, fine pointer, no touch. Two more
projects in `playwright.visual.config.ts`, `touch-android` (Pixel 7) and
`touch-ios` (iPhone 14 profile on Chromium), run `touch-surfaces.spec.ts`
only, on the surfaces whose rendering depends on the device: the dashboard
with the platform's install surface, Settings > Learning (gesture default,
16 px floor of form fields), Settings > General (install section), the
assessment with its swipe hint (shown only while gestures are on), the
lesson footer above a bottom system bar, and the dashboard with the menu
at the bottom above that bar. For the lesson footer the test tells
Chromium a bottom safe-area inset over the DevTools protocol
(`Emulation.setSafeAreaInsetsOverride`) and asserts the footer's bottom
padding before and after, so the image cannot show a footer the inset
never reached. The same inset is told to the dashboard with the menu at
the bottom (#4435): the tab bar grows by it, and the test measures that the
page reserves at least the bar's height, without the inset and with it,
before it takes the image. The swipe hint fades out and ends transparent, and the
capture cuts animations to their end, so that case runs with reduced
motion (the app then shows the hint without the fade) and asserts the
hint's opacity before the image: "visible" also holds at opacity 0.

The platform is the third thing one desktop Chrome hides: its user agent
names Windows, so the shortcut help always printed Ctrl and Alt.
`platform-surfaces.spec.ts` runs in the desktop project with the platform
token of that user agent replaced by a Mac's and takes the help with ⌘
and ⌥.

A new surface behind a device, pointer, platform or display-mode branch
gets a case in one of the two. What no emulation shows stays with the
manual device check (`docs/manual-tests/devices/`): a real install, the
insets real hardware reports, and the standalone window with the install
section's "already installed" state: no test here puts a page into
`display-mode: standalone`.

### Phase 2 — themes (#244)

5 critical views (dashboard, learning-path, lesson-matching,
lesson-result, settings) across all 12 registered themes.

### Phase 1 — critical surfaces × viewports (#705)

Every surface of `SURFACE_NAMES` at 3 responsive viewports — desktop `1920×1080`, tablet
`768×1024`, mobile `375×667`:

dashboard (empty + populated), content-browser, content-discover,
content-import (#1380), content-my-lessons (#3011), create-lesson,
set-detail, lesson theory, lesson cloze, lesson matching, lesson summary,
review session, statistics, settings (general/data/about/ai/learning),
shortcut-help overlay.

`content-import` and `content-my-lessons` are the same tab in two states:
the first seeds no own lesson, so the "My Lessons" section is absent by
construction (`ImportActionsPanel` renders it only for
`userSets.length > 0`); the second seeds one through the Create-Lesson
wizard. Without the second, that section and everything in it — the six
row actions, the combine selection, the fork badge, the create button —
sat in no motif at all, and any change to it compared green (#3011).

A surface that can't be reached deterministically (e.g. the bundled set
has no cloze exercise) is `test.skip`-ped rather than committing a
meaningless baseline.

### Deterministic height, not just deterministic content (#3016)

Since the capture follows the app scroller instead of the viewport, a
late render changes the IMAGE HEIGHT, not just what sits below the fold.
Three habits keep that from turning into flaky baselines, all of them
already applied in `helpers.ts`:

- **Wait for the surface's own ready signals**, every loading placeholder
  it publishes, not just the first one (`settleDashboard`).
- **Reach the surface the way the app does.** Both dashboard motifs enter
  via a client-side route change, because `page.goto` fires
  `beforeunload` on the lesson route and that handler writes the very
  progress row the dashboard reads on mount. When a read and a write
  start from the same action, no wait can order them.
- **Pin live values.** A number that depends on what the network has
  delivered so far (the offline-cache count) cannot agree between the run
  that renders a baseline and the run that compares against it; pin the
  source to a fixture, as `pinContentRegistry` and `pinLessonCacheEmpty`
  do.
- **Nothing leaves the test environment** (#3745). `pinContentRegistry`
  first installs `guardExternalRequests`, which aborts every request to a
  host other than the local preview server, and every motif ends with
  `assertNoExternalRequests`. A new live source therefore fails its first
  run and names the URL, instead of surfacing months later as drift. The
  official content repository is served from a byte-exact snapshot in
  `fixtures/official-content/` (commit and refresh steps in its
  `SOURCE.md`); the synthetic `recommended-repos.json`, `media.yaml` and
  `books.yaml` fixtures answer before it.

## Layout

- `theme-regression.spec.ts` — the 12 themes × 5 views matrix.
- `critical-surfaces.spec.ts` — the surfaces × 3 viewports matrix.
- `touch-surfaces.spec.ts` — the device-dependent surfaces in the two touch projects.
- `platform-surfaces.spec.ts` — the platform-dependent surface under a Mac user agent.
- `capture.ts` — `pinTheRender` and `compareWithBaseline`, the two ends of an
  image that the touch and the platform suite share.
- `helpers.ts` — `setTheme` (pins the theme before first paint via the
  real `adaptive-learner.theme` localStorage key), `freezeClock`,
  `settleForScreenshot`, and per-view/per-surface seeding (`gotoView`,
  `gotoSurface`) that reuses the onboarding + lesson-playthrough patterns
  from the dexie smoke specs.
- `frontend/src/test-utils/visual-pins.ts` (not in this directory) - the
  pinned values (`FIXED_NOW_ISO`, `VISUAL_RANDOM_PIN`) and the init
  scripts that install them, free of Playwright so the frontend Vitest
  suite can test the real values. It lives under `frontend/` because the
  production image builds the frontend from that directory alone
  (#3239); `helpers.ts` imports it from there.
- `screenshots/` — committed baseline PNGs. `*.png` is `binary` in
  `.gitattributes`.
- `../playwright.visual.config.ts` — dexie preview build, no backend,
  `maxDiffPixelRatio: 0.01`, `threshold: 0.2`, animations disabled.

### Randomness pinning (#3214)

`pinRandomStreams` gives each random consumer its own seeded stream
(Shuffle order, Endless repetitions) and derives the Matching and
word-tiles mount salt from `FIXED_NOW_ISO` instead of the page clock, so
no draw elsewhere on the page can move a baseline. The legacy
`pinRandomness` (one shared `Math.random` stream on the app's own
`mulberry32`) is retired (#3881) — all visual motifs now use
`pinRandomStreams`. `gotoView`, `gotoSurface`, the set runners and the
FeatureShot loop fail closed when a page lacks the pin, so a forgotten
`pinRandomStreams` fails the test instead of capturing random orders.

### Masks for content that ticks (#3215)

`SURFACE_MASKS` in `helpers.ts` lists, per surface, the testids the
comparison paints over (Playwright `mask`), today only the Endless stat
clock: a `setInterval` counter `freezeClock` does not stop, so its digits
depend on the seconds between ready and capture. A mask is for content
that moves between two renders of the same pinned state and cannot be
pinned, and for nothing else; everything around it stays compared. Leaving
such a change to the diff tolerance is not an option, because the same
tolerance swallows a real change of the same size (#3023).

## Generating / updating the baseline

The committed baselines are rendered **in CI**, in the pinned Playwright
container, and **reviewed** image by image before they are committed: font
anti-aliasing differs between machines (#1532, #2715). The CI flows are
below. Locally, from the repo root,

```bash
make test-visual-update   # builds the dexie frontend, then --update-snapshots
```

renders the same surfaces as a preview; those PNGs are not committed.

### When a UI PR intentionally changes the layout

Baselines **must** be rendered in CI, not on a dev machine — font
anti-aliasing differs per machine (#1532). The CI-first flows:

**Auto-sync (#1662, preferred — no artifact download).** Add the
`refresh-visual-baselines` label to the PR (or
`gh workflow run visual-baseline-sync.yml -f pr_number=<N>`). The
`visual-baseline-sync` workflow renders the baselines in CI and pushes
them onto the PR branch as a `chore(visual): refresh baselines` commit.
Then **review every changed PNG in the PR** — auto-sync never means blind
accept. This removes the manual download → commit handshake that used to
bounce back to the maintainer machine on every visual-critical PR.

> One-time setup: create the `refresh-visual-baselines` label, and
> (optional but recommended) add a `VISUAL_BASELINE_TOKEN` PAT secret so
> the push re-triggers the "Visual baseline gate" automatically. Without
> the PAT the push still lands; the gate must be re-run once. See
> [`docs/developer/testing.md`](../../docs/developer/testing.md).

**Manual fallback (maintainer machine, where the artifact download works):**

1. `gh workflow run visual-regression.yml --ref <pr-branch> -f update_baselines=true`
2. `gh run download <run-id> --name visual-baselines --dir /tmp/vb`
3. Review every changed PNG — confirm the diff is the intended change,
   not a regression — then copy the changed PNGs into
   `e2e/visual/screenshots/`.
4. Commit: `test(visual): update baseline after <what changed>`

`make test-visual-update` regenerates locally, but a locally-rendered
baseline drifts from CI's anti-aliasing — use it only to preview a diff,
not to commit the baselines that CI diffs against.

## Running the check

```bash
make test-visual          # build dexie frontend + compare against baseline
```

## Rules

- **Never** `--update-snapshots` to silence a diff that reveals a real
  bug. Fix the bug; regenerate only after an intended visual change.
- Visual tests are slow — they run as their own CI job
  (`.github/workflows/visual-regression.yml`), nightly + on demand,
  **not** on PRs and **not** in the smoke gate (#575 night-shift
  rationale).
- Theme slugs in `helpers.ts` mirror `frontend/src/lib/themes.ts`
  `THEME_IDS` exactly — keep them in sync if a theme is added/renamed.
