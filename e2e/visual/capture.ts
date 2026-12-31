/**
 * The two ends of a device or platform image (#3783): pin what moves before
 * the page loads, and compare the settled page with its baseline.
 *
 * ``touch-surfaces.spec.ts`` and ``platform-surfaces.spec.ts`` share them, so
 * an image taken on a phone profile and one taken under a Mac user agent go
 * through the same steps as the matrices in ``critical-surfaces.spec.ts``.
 *
 * @example
 * await pinTheRender(page);
 * await gotoSurface(page, "shortcut-help");
 * await compareWithBaseline(page, testInfo, {name: "shortcut-help-mac.png"});
 */

import {expect, type Locator, type Page, type TestInfo} from "@playwright/test";

import {
    assertNoExternalRequests,
    expandViewportToDocument,
    freezeClock,
    pinContentRegistry,
    pinRandomStreams,
    setTheme,
    settleForScreenshot,
} from "./helpers";

export interface Capture {
    /** The baseline's file name. */
    name: string;
    /** Elements painted over in both images; each must be on the page. */
    masks?: Locator[];
    /** A last look at the page before the image is taken. */
    stillReady?: () => Promise<void>;
}

/**
 * Pin what moves between two renders of the same state: the clock, the
 * random streams, the theme and every content fetch. Call it before the
 * first navigation.
 */
export async function pinTheRender(page: Page): Promise<void> {
    await freezeClock(page);
    await pinRandomStreams(page);
    await setTheme(page, "light");
    await pinContentRegistry(page);
}

/**
 * Settle the page, grow the viewport to the whole document and compare it
 * with its baseline. The run reports the height the image covers and that no
 * request left the test environment (#3016, #3745): "0 measured" must not
 * print the same green as "nothing found".
 */
export async function compareWithBaseline(
    page: Page,
    testInfo: TestInfo,
    {name, masks = [], stillReady}: Capture,
): Promise<void> {
    const label = name.replace(/\.png$/, "");
    await settleForScreenshot(page);
    const coveredHeight = await expandViewportToDocument(page);
    testInfo.annotations.push({type: "covered-height", description: `${label}: ${coveredHeight}px`});
    for (const target of masks) {
        await expect(target).toHaveCount(1);
    }
    await stillReady?.();
    const stopped = assertNoExternalRequests(page);
    testInfo.annotations.push({type: "external-requests-stopped", description: `${label}: ${stopped}`});
    await expect(page).toHaveScreenshot(name, {mask: masks});
    assertNoExternalRequests(page);
}
