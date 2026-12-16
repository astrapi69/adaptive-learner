/**
 * Critical-surfaces visual-regression matrix (#705, Phase 1).
 *
 * 16 critical user-facing surfaces × 3 responsive viewports (desktop
 * 1920×1080, tablet 768×1024, mobile 375×667) in the DEFAULT theme. Each
 * test pins the viewport + a deterministic default theme before first
 * paint, seeds the surface into a stable state (dexie build, no backend),
 * and pixel-compares against the committed baseline
 * (``e2e/visual/screenshots/``).
 *
 * Complements ``theme-regression.spec.ts`` (#244, Phase 2): that suite is
 * 5 views × 12 themes at one desktop size; this one is many surfaces × 3
 * sizes at one theme — together they cover both axes without the full
 * Cartesian product blowing up the baseline count.
 *
 * The default theme is pinned to ``light`` explicitly (not left to OS
 * ``prefers-color-scheme``) so the baseline is machine-independent.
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
 * A surface that can't be reached deterministically (e.g. the bundled set
 * has no cloze exercise) is skipped with a clear message rather than
 * committing a meaningless baseline - but only while it has no baseline.
 * Once a baseline is committed, not reaching the surface fails (#3427).
 */

import {expect, test} from "@playwright/test";

import {
    SURFACE_NAMES,
    DEFAULT_VIEWPORTS,
    LAPTOP_SURFACES,
    VIEWPORTS,
    type SurfaceName,
    type ViewportName,
    assertNoExternalRequests,
    assertSurfaceStillReady,
    expandViewportToDocument,
    freezeClock,
    gotoSurface,
    pinContentRegistry,
    pinRandomStreams,
    setTheme,
    settleForScreenshot,
    skipUnlessBaselined,
    surfaceMasks,
} from "./helpers";
import {BASELINE_REFRESH} from "./refresh-mode";

/** The viewports a surface renders at: the matrix, plus laptop for a few. */
function viewportsFor(surface: SurfaceName): readonly ViewportName[] {
    return LAPTOP_SURFACES.has(surface) ? [...DEFAULT_VIEWPORTS, "laptop"] : DEFAULT_VIEWPORTS;
}

for (const surface of SURFACE_NAMES) {
    for (const viewport of viewportsFor(surface)) {
        test(`${surface} renders correctly at ${viewport}`, async ({page}) => {
            await page.setViewportSize(VIEWPORTS[viewport]);
            // Determinism: freeze the clock, pin the default theme, and pin
            // every content-repo fetch to a frozen fixture behind the
            // external-request guard (#1653, #3745; the live lists and the
            // official manifest re-staled the settings-data / content-discover
            // baselines) before
            // the first navigation, then seed/await the surface's own ready
            // signal (gotoSurface), then settle fonts + kill animations. The
            // random pin gives every shuffle its own stream (#3214).
            await freezeClock(page);
            await pinRandomStreams(page);
            await setTheme(page, "light");
            await pinContentRegistry(page);
            const ready = await gotoSurface(page, surface);
            skipUnlessBaselined(ready, `${surface}-${viewport}.png`, surface);
            await settleForScreenshot(page);
            // #2696 - grow the viewport to the full page height and take a
            // plain shot instead of ``fullPage: true``: captureBeyondViewport
            // never painted below the viewport on this app's nested-scroll
            // layout, leaving every tall-page baseline blank from ~viewport
            // height down. A viewport-sized page is a no-op here.
            // #3016 - record the height that was actually covered. "Passed"
            // and "measured nothing" printed the same green while the oracle
            // read ``documentElement`` (the viewport, on a page that scrolls
            // inside ``#root``), so the number belongs in the report.
            const coveredHeight = await expandViewportToDocument(page);
            test.info().annotations.push({
                type: "covered-height",
                description: `${surface}-${viewport}: ${coveredHeight}px`,
            });
            // #1540 - the .lesson-header h1 line-height pin removed most of the
            // bistable title-height shift, but lesson-matching@mobile keeps a
            // ~5px residual (observed ratio 0.05, content-identical). Allow it
            // on this one shot (0.08 > the residual, still far below any real
            // regression) so it is deterministic; the line-height pin is the
            // actual root-cause fix, this only covers the remainder.
            // #2712 - the config-level absolute maxDiffPixels (2,500) still
            // applies on top of a per-shot ratio (Playwright takes the
            // minimum), so this override must raise BOTH bounds or the 0.08
            // ratio is dead letter: 0.05 of mobile 375x667 is ~12.5k pixels.
            // #3215 - content that ticks between two renders of the same
            // pinned state (the Endless clock) is masked explicitly, never
            // left to the tolerance: the tolerance would swallow a real
            // change of the same size just as silently (#3023).
            // A mask whose locator matches nothing masks nothing, silently:
            // a renamed testid would let the digits drift back into the
            // comparison unnoticed. Fail closed instead (gate contract
            // point 3, quality-checks.md).
            const masks = surfaceMasks(page, surface);
            for (const target of masks) {
                await expect(target).toHaveCount(1);
            }
            const shotOpts = {
                mask: masks,
                ...(surface === "lesson-matching" && viewport === "mobile" && !BASELINE_REFRESH
                    ? {maxDiffPixelRatio: 0.08, maxDiffPixels: 20_000}
                    : {}),
            };
            // #2703 - fail loud if the surface's ready-state collapsed
            // between gotoSurface and here, instead of silently
            // photographing whatever it collapsed into.
            await assertSurfaceStillReady(page, surface);
            // #3745 - the image may only show what this repository serves:
            // fail on any request the guard stopped, before and after the
            // shot, and record the count so "0 stopped" is visible.
            const stopped = assertNoExternalRequests(page);
            test.info().annotations.push({
                type: "external-requests-stopped",
                description: `${surface}-${viewport}: ${stopped}`,
            });
            await expect(page).toHaveScreenshot(`${surface}-${viewport}.png`, shotOpts);
            assertNoExternalRequests(page);
        });
    }
}
