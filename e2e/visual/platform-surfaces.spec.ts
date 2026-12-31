/**
 * Platform-dependent visual baselines (#3783).
 *
 * The desktop project of the visual suite is one Chrome with a Windows user
 * agent. The shortcut help prints its keys for the platform it runs on, ⌘ and
 * ⌥ on a Mac and Ctrl and Alt elsewhere, so the Mac wording was in no image.
 *
 * The app reads the platform from ``navigator.platform`` and the user agent
 * (``isMacPlatform`` in ``frontend/src/lib/shortcuts/catalog.ts``); a Mac user
 * agent on the desktop project is enough, and a third project is not needed.
 * The user agent is the desktop project's own with the platform token
 * replaced, so everything but the platform stays what the other images have.
 *
 * Baseline: ``shortcut-help-mac.png`` beside the others.
 */

import {devices, expect, test} from "@playwright/test";

import {compareWithBaseline, pinTheRender} from "./capture";
import {assertSurfaceStillReady, gotoSurface, skipUnlessBaselined, surfaceMasks} from "./helpers";

const WINDOWS_PLATFORM = /\(Windows NT[^)]*\)/;
const MAC_PLATFORM = "(Macintosh; Intel Mac OS X 10_15_7)";
const DESKTOP_USER_AGENT = devices["Desktop Chrome"].userAgent;

test.use({userAgent: DESKTOP_USER_AGENT.replace(WINDOWS_PLATFORM, MAC_PLATFORM)});

test("the shortcut help names the Mac keys under a Mac user agent", async ({page}, testInfo) => {
    const name = "shortcut-help-mac.png";
    // The premise of the image. If the registry's user agent ever stops
    // naming Windows, the replacement above does nothing and this would be
    // a second copy of the Ctrl image.
    expect(DESKTOP_USER_AGENT, "the desktop user agent names Windows").toMatch(WINDOWS_PLATFORM);
    await pinTheRender(page);
    const ready = await gotoSurface(page, "shortcut-help");
    skipUnlessBaselined(ready, name, "shortcut-help");
    expect(await page.evaluate(() => navigator.userAgent)).toContain("Macintosh");

    const help = page.getByTestId("shortcut-help");
    await expect(help).toContainText("⌘");
    await expect(help).toContainText("⌥");
    await expect(help).not.toContainText("Ctrl");

    await compareWithBaseline(page, testInfo, {
        name,
        masks: surfaceMasks(page, "shortcut-help"),
        stillReady: () => assertSurfaceStillReady(page, "shortcut-help"),
    });
});
