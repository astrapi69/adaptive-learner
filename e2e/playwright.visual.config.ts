/**
 * Playwright config for the visual-regression suite (#244 + #705).
 *
 * Runs both screenshot matrices under ``e2e/visual/`` —
 * ``theme-regression.spec.ts`` (5 views × 12 themes, desktop) and
 * ``critical-surfaces.spec.ts`` (14 surfaces × 3 viewports, default
 * theme) — against
 * the built frontend with NO backend process — the same GH-Pages shape
 * the dexie smoke gate uses, so every theme resolves client-side and the
 * baseline matches what real users see.
 *
 * Prerequisite: the caller has built ``frontend/dist/`` with
 * ``VITE_STORAGE_MODE=dexie`` (``make test-visual`` does this). Without
 * that build ``vite preview`` serves a stale or wrong bundle.
 *
 * Baseline workflow: the committed PNGs under ``e2e/visual/screenshots/``
 * ARE the baseline. Regenerate + REVIEW them with
 * ``npx playwright test -c playwright.visual.config.ts --update-snapshots``
 * ONLY after a deliberate, intended visual change — never to "repair" a
 * diff that reveals a real bug (fix the bug instead).
 */

import {defineConfig, devices} from "@playwright/test";
import {BASELINE_REFRESH} from "./visual/refresh-mode";
import {vitePreviewCommand} from "./helpers/vite-preview";

/** The suite that runs in the touch projects only (#3783). */
const TOUCH_SPEC = /touch-surfaces\.spec\.ts$/;

const PREVIEW_PORT =
    Number(process.env.ADAPTIVE_LEARNER_VISUAL_PREVIEW_PORT) || 4178;

export default defineConfig({
    // #3439 - a committed test.only would run one test and report green.
    forbidOnly: !!process.env.CI,
    testDir: "./visual",
    // One retry absorbs the rare nondeterministic CAPTURE (a late layout
    // phase shifted lesson-matching mobile by ~4px, #1540). It cannot
    // paper over a wrong baseline: a real mismatch is deterministic and
    // fails every retry, so the gate stays sharp.
    //
    // CI runs 4 workers (#2684): the suite is Dexie-mode (client-side
    // IndexedDB only, no backend), so every test gets an isolated
    // browser-context storage profile - concurrent workers cannot bleed
    // state between captures. The single `vite preview` webServer is a
    // static file server, safe under concurrent requests. GitHub-hosted
    // `ubuntu-latest` has 4 vCPUs. Local runs stay serial (workers: 1) so a
    // human reproducing a diff by hand gets deterministic, one-at-a-time
    // output. Cuts the ~150-screenshot suite's wall-clock roughly
    // proportionally without changing WHAT gets rendered - no coverage
    // tradeoff, unlike a path-scoped subset
    // (rejected for this suite, see ci-gates.md "Vorlaeufige Regel...
    // #2682" and quality-checks.md's #1628/#1638/#1635 precedent).
    fullyParallel: !!process.env.CI,
    workers: process.env.CI ? 4 : 1,
    retries: 1,
    // #3427 - the JSON report feeds the runtime skip budget
    // (scripts/check_e2e_skip_budget.py); the first entry keeps the default.
    reporter: [
        [process.env.CI ? "dot" : "list"],
        ["json", {outputFile: "test-results/visual-regression.json"}],
    ],
    // Seeding a learner (onboarding + a lesson playthrough) before the
    // shot takes longer than a smoke nav.
    timeout: 120_000,
    // Co-locate the baseline with the suite (committed = baseline).
    snapshotPathTemplate: "{testDir}/screenshots/{arg}{ext}",
    expect: {
        toHaveScreenshot: {
            // #2712 - the ratio alone scales with viewport AREA: 1% of
            // desktop 1920x1080 allowed 20,736 differing pixels, enough for
            // a COMPLETE page-state swap on a sparse-text surface (the
            // review-session empty-vs-active incident: only ~18k glyph
            // pixels exceed the colour threshold, the pastel fills do not).
            // The absolute cap makes the budget mean the same thing at
            // every viewport (gate contract point 5, quality-checks.md);
            // Playwright applies min(maxDiffPixels, ratio * area). 2,500
            // equals the mobile 1% budget, so mobile keeps its bound and
            // tablet/desktop tighten to it. A per-shot override that
            // loosens the ratio must loosen maxDiffPixels too (see the
            // lesson-matching@mobile override in critical-surfaces.spec.ts).
            // #3215 - a baseline refresh run drops the count budget to 0, so
            // every image with a pixel past ``threshold`` is written; the
            // budget only filters what a COMPARE reports (refresh-mode.ts).
            maxDiffPixels: BASELINE_REFRESH ? 0 : 2_500,
            maxDiffPixelRatio: BASELINE_REFRESH ? 0 : 0.01,
            // Per-pixel colour-distance tolerance for anti-aliasing (#705).
            // Deliberately NOT lowered for #2712: pastel-fill sensitivity
            // would surface anti-aliasing churn across all ~150 baselines;
            // the absolute cap already catches state swaps via their text.
            // #3215 - a refresh run calibrates the noise floor to the
            // measured raster noise (max channel delta 2 between two renders)
            // instead of the compare's anti-aliasing tolerance: 0.2 is a grey
            // delta of ~53, and text dimmed behind an overlay changed by at
            // most 52 (shortcut-help), so it was never written. 0.05 is ~13.
            threshold: BASELINE_REFRESH ? 0.05 : 0.2,
            animations: "disabled",
        },
    },
    use: {
        baseURL: `http://localhost:${PREVIEW_PORT}`,
        // #2721 - pin Chromium's text rasterization path. It is chosen per
        // browser-process launch (GPU vs software raster, LCD-subpixel vs
        // grayscale anti-aliasing); with 4 parallel CI workers (#2684) = 4
        // independent launches, individual workers landed on different
        // paths under runner contention, flipping the WHOLE-page text
        // weight per run and per test (~19k px on lesson-result themes +
        // lesson-summary-tablet; the #2690 font-weight shift, now with a
        // mechanism). Serial local runs (one browser) never flipped.
        // Software raster + grayscale AA is the only combination every
        // launch can satisfy, so it is the deterministic one.
        launchOptions: {
            args: ["--disable-gpu", "--disable-lcd-text"],
        },
        actionTimeout: 15_000,
        viewport: {width: 1440, height: 900},
        trace: "on-first-retry",
        // Determinism hardening (follows #244): pin locale + timezone so
        // i18n text and local timestamps render identically on every machine.
        locale: "de-DE",
        timezoneId: "Europe/Berlin",
        // #1257 — the global content-view default flipped to "list"; the
        // visual baselines capture the grid/tree view, so seed grid.
        storageState: {
            cookies: [],
            origins: [
                {
                    origin: `http://localhost:${PREVIEW_PORT}`,
                    localStorage: [
                        {
                            name: "adaptive-learner.content_view_mode",
                            value: "grid",
                        },
                    ],
                },
            ],
        },
    },
    webServer: [
        {
            command: vitePreviewCommand(PREVIEW_PORT),
            url: `http://localhost:${PREVIEW_PORT}`,
            reuseExistingServer: !process.env.CI,
            timeout: 60_000,
        },
    ],
    projects: [
        {
            name: "visual",
            testDir: "./visual",
            testIgnore: TOUCH_SPEC,
            use: {...devices["Desktop Chrome"], viewport: {width: 1440, height: 900}},
        },
        // #3783 - the project above is one desktop Chrome; its "mobile"
        // images are a narrow desktop (Windows user agent, fine pointer, no
        // touch). These two give the surfaces that render differently on a
        // phone an image of their own: an Android phone, where Chromium can
        // offer the install, and an iPhone user agent, which the app reads
        // for the home-screen card. Both run on Chromium: the suite pins
        // Chromium's raster path (launchOptions above), and the iPhone
        // profile is here for the user-agent branch, not for WebKit
        // rendering, which the WebKit gate covers. The device scale factor
        // is 1 so an image has the size of the CSS viewport: at the
        // devices' real factor a full settings page is several megabytes.
        {
            name: "touch-android",
            testDir: "./visual",
            testMatch: TOUCH_SPEC,
            use: {...devices["Pixel 7"], deviceScaleFactor: 1},
        },
        {
            name: "touch-ios",
            testDir: "./visual",
            testMatch: TOUCH_SPEC,
            use: {
                ...devices["iPhone 14"],
                browserName: "chromium",
                defaultBrowserType: "chromium",
                deviceScaleFactor: 1,
            },
        },
    ],
});
