/**
 * Theme visual-regression matrix (#244, infra block 8).
 *
 * 5 critical views × 12 registered themes = 60 desktop (1440×900)
 * screenshots. Each test pins a theme before first paint, seeds the view
 * into a deterministic state (dexie build, no backend), and pixel-compares
 * against the committed baseline (``e2e/visual/screenshots/``).
 *
 * Generating / updating the baseline: the committed PNGs are rendered in CI
 * (``visual-regression.yml`` with ``update_baselines=true``, or the
 * ``refresh-visual-baselines`` label; #1532, #1662), since font
 * anti-aliasing differs per machine. Locally the steps below render a
 * preview:
 *   1. build the dexie frontend (``make test-visual`` builds it for you), then
 *   2. ``npx playwright test -c playwright.visual.config.ts --update-snapshots``
 *   3. REVIEW every changed PNG before committing. NEVER ``--update-snapshots``
 *      to silence a diff that reveals a real bug — fix the bug.
 *
 * A view that can't be reached deterministically (e.g. the bundled set has
 * no matching exercise) is skipped with a clear message rather than
 * committing a meaningless baseline - but only while it has no baseline.
 * Once a baseline is committed, not reaching the view fails (#3427).
 */

import {expect, test} from "@playwright/test";

import {
    THEME_IDS,
    VIEW_NAMES,
    assertNoExternalRequests,
    expandViewportToDocument,
    freezeClock,
    gotoView,
    pinContentRegistry,
    pinRandomStreams,
    setTheme,
    settleForScreenshot,
    skipUnlessBaselined,
} from "./helpers";

for (const theme of THEME_IDS) {
    for (const view of VIEW_NAMES) {
        test(`${view} renders correctly in ${theme}`, async ({page}) => {
            // Determinism (follows #244): freeze the clock + pin the theme
            // before the first navigation, then seed/await the view's own
            // ready signal (gotoView), then settle fonts + kill animations.
            // The random pin gives every shuffle its own stream (#3214).
            await freezeClock(page);
            await pinRandomStreams(page);
            await setTheme(page, theme);
            await pinContentRegistry(page);
            const ready = await gotoView(page, view);
            skipUnlessBaselined(ready, `${view}-${theme}.png`, view);
            await settleForScreenshot(page);
            // #2696 - viewport expansion replaces ``fullPage: true``, which
            // never painted below the viewport on this app's nested-scroll
            // layout (see expandViewportToDocument). No-op for views that fit.
            // #3016 - the height comes from the app scroller now, and the
            // covered value is recorded so a silent truncation cannot read
            // as a clean pass.
            const coveredHeight = await expandViewportToDocument(page);
            test.info().annotations.push({
                type: "covered-height",
                description: `${view}-${theme}: ${coveredHeight}px`,
            });
            // #3745 - the image may only show what this repository serves.
            const stopped = assertNoExternalRequests(page);
            test.info().annotations.push({
                type: "external-requests-stopped",
                description: `${view}-${theme}: ${stopped}`,
            });
            await expect(page).toHaveScreenshot(`${view}-${theme}.png`);
            assertNoExternalRequests(page);
        });
    }
}
