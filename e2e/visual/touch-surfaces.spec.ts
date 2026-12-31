/**
 * Touch-device visual baselines (#3783).
 *
 * The other two suites render on one desktop Chrome and reach their
 * "mobile" sizes with ``page.setViewportSize``: a narrow desktop, with a
 * Windows user agent, a fine pointer and no touch. Whatever the app renders
 * differently on a phone was in no image.
 *
 * This suite runs in the two touch projects of ``playwright.visual.config.ts``
 * (an Android phone and an iPhone profile) and takes the few surfaces whose
 * rendering depends on the device:
 *
 *   - the dashboard with the install surface of the platform: the Chromium
 *     install banner on Android (``beforeinstallprompt``), the "add to home
 *     screen" card on iOS (user agent);
 *   - Settings > Learning, where the gesture switch defaults to on with touch
 *     and every form field takes the 16 px floor of a coarse pointer;
 *   - Settings > General, which holds the install section;
 *   - the assessment, whose swipe hint shows where gestures are on, and they
 *     are on by default only with touch;
 *   - the lesson footer above a bottom system bar: it pads itself by
 *     ``env(safe-area-inset-bottom)``, which is 0 in every other image.
 *     Chromium can be told a value for it over the DevTools protocol;
 *   - the dashboard with the menu at the bottom, above the same system bar:
 *     the tab bar grows by the inset, and the page has to reserve the whole
 *     bar or its last rows scroll behind it (#4435).
 *
 * Each test first asserts the device-dependent element it is about, so an
 * image never claims a state the page was not in (#2696: a green compare
 * proves agreement, not content).
 *
 * What stays with the manual device check, because no emulation shows it: a
 * real install, the insets real hardware reports, the standalone window
 * (with the install section's "already installed" state).
 *
 * Baselines: ``{surface}-{project}.png`` beside the others. A touch project
 * renders at a device scale factor of 1 (see the config), so the images are
 * the size of the CSS viewport, not three times it.
 */

import {expect, test, type Page} from "@playwright/test";

import {completeOnboarding} from "../helpers";
import {compareWithBaseline, pinTheRender} from "./capture";
import {
    type SurfaceName,
    assertSurfaceStillReady,
    gotoSurface,
    skipUnlessBaselined,
    surfaceMasks,
} from "./helpers";

/** The touch projects of the visual config, by name. */
type TouchProject = "touch-android" | "touch-ios";

interface TouchShot {
    surface: SurfaceName;
    /** Bring the page into the device state the image is about, and assert
     *  it. Receives the project so one surface can differ per platform. */
    deviceState: (page: Page, project: TouchProject) => Promise<void>;
}

/**
 * Fire the event Chromium sends when the app can be installed. A test
 * browser never sends it by itself (no installability check runs), so the
 * banner that hangs on it would be in no image. The app keeps the event and
 * calls ``prompt()`` only on a click, which no test here does.
 */
async function offerInstall(page: Page): Promise<void> {
    await page.evaluate(() => {
        const offer = Object.assign(new Event("beforeinstallprompt", {cancelable: true}), {
            prompt: () => Promise.resolve(),
            userChoice: Promise.resolve({outcome: "dismissed", platform: "web"}),
        });
        window.dispatchEvent(offer);
    });
}

async function touchIsOn(page: Page): Promise<void> {
    // The premise of every image in this file. A project that lost its
    // device profile would otherwise render a second set of desktop images.
    const state = await page.evaluate(() => ({
        touchPoints: navigator.maxTouchPoints,
        coarse: window.matchMedia("(pointer: coarse)").matches,
    }));
    expect(state.touchPoints, "the project emulates touch").toBeGreaterThan(0);
    expect(state.coarse, "the project emulates a coarse pointer").toBe(true);
}

/** The inset of an iPhone's home indicator in portrait, in CSS pixels. */
const BOTTOM_INSET_PX = 34;

/**
 * Tell Chromium the bottom safe-area inset a phone with a system bar
 * reports. The command is experimental; a Chromium that does not know it, or
 * knows it and leaves ``env()`` alone, fails the assertion that follows the
 * call instead of giving an image without the inset.
 */
async function reportBottomInset(page: Page, pixels: number): Promise<void> {
    const devtools = await page.context().newCDPSession(page);
    // An inset left out becomes undefined, not 0, so the other three are
    // named: only the bottom one differs from every other image.
    const none = {top: 0, topMax: 0, left: 0, leftMax: 0, right: 0, rightMax: 0};
    await devtools.send("Emulation.setSafeAreaInsetsOverride", {
        insets: {...none, bottom: pixels, bottomMax: pixels},
    });
}

const SHOTS: readonly TouchShot[] = [
    {
        surface: "dashboard-populated",
        deviceState: async (page, project) => {
            if (project === "touch-android") {
                await offerInstall(page);
                await expect(page.getByTestId("install-prompt")).toBeVisible();
                await expect(page.getByTestId("ios-install-hint")).toHaveCount(0);
            } else {
                await expect(page.getByTestId("ios-install-hint")).toBeVisible();
                await expect(page.getByTestId("install-prompt")).toHaveCount(0);
            }
        },
    },
    {
        surface: "settings-learning",
        deviceState: async (page) => {
            // gesturePref: on by default where the device has touch.
            await expect(page.getByTestId("settings-gestures-toggle")).toBeChecked();
        },
    },
    {
        surface: "settings-general",
        deviceState: async (page, project) => {
            if (project === "touch-android") await offerInstall(page);
        },
    },
];

for (const shot of SHOTS) {
    test(`${shot.surface} renders correctly on a touch device`, async ({page}, testInfo) => {
        const project = testInfo.project.name as TouchProject;
        const name = `${shot.surface}-${project}.png`;

        await pinTheRender(page);
        const ready = await gotoSurface(page, shot.surface);
        skipUnlessBaselined(ready, name, shot.surface);
        await touchIsOn(page);
        await shot.deviceState(page, project);
        await compareWithBaseline(page, testInfo, {
            name,
            masks: surfaceMasks(page, shot.surface),
            stillReady: () => assertSurfaceStillReady(page, shot.surface),
        });
    });
}

test("the assessment shows its swipe hint on a touch device", async ({page}, testInfo) => {
    const hint = page.getByTestId("assessment-swipe-hint");

    await pinTheRender(page);
    // The hint fades out over six seconds and ends at opacity 0. The capture
    // cuts every animation to its end, so with motion on the image would
    // show the page without the hint. With reduced motion the app shows the
    // hint without the fade, and that is the state the image takes.
    await page.emulateMedia({reducedMotion: "reduce"});
    await completeOnboarding(page, {migrationOffer: "none"});
    await touchIsOn(page);
    // gesturePref again: the hint is rendered only while gestures are on.
    await expect(hint).toBeVisible();
    await compareWithBaseline(page, testInfo, {
        name: `assessment-${testInfo.project.name}.png`,
        // "Visible" holds for an element painted with opacity 0, so the
        // last look before the image asks for the opacity itself.
        stillReady: () => expect(hint).toHaveCSS("opacity", "1"),
    });
});

test("the lesson footer clears the system bar of a touch device", async ({page}, testInfo) => {
    const surface: SurfaceName = "lesson-theory";
    const name = `${surface}-safe-area-${testInfo.project.name}.png`;
    // ``pb-safe``: the larger of the footer's regular padding and the inset.
    const bottomPadding = () =>
        page.getByTestId("lesson-footer").evaluate((footer) => parseFloat(getComputedStyle(footer).paddingBottom));

    await pinTheRender(page);
    const ready = await gotoSurface(page, surface);
    skipUnlessBaselined(ready, name, surface);
    await touchIsOn(page);
    // Both directions: the padding is smaller while no inset is reported,
    // so the padding in the image is the inset's.
    expect(await bottomPadding(), "no inset reported yet").toBeLessThan(BOTTOM_INSET_PX);
    await reportBottomInset(page, BOTTOM_INSET_PX);
    await expect.poll(bottomPadding, {message: "the footer pads itself by the reported inset"}).toBe(BOTTOM_INSET_PX);
    await compareWithBaseline(page, testInfo, {
        name,
        masks: surfaceMasks(page, surface),
        stillReady: async () => {
            await assertSurfaceStillReady(page, surface);
            // The viewport has grown to the whole document by now. The
            // inset is checked again here, the last look before the image,
            // in case the resize dropped the override.
            expect(await bottomPadding(), "the footer still pads itself by the inset").toBe(BOTTOM_INSET_PX);
        },
    });
});

/** Settings > General > menu position "bottom" (``useNavPosition``). */
async function chooseBottomMenu(page: Page): Promise<void> {
    await page.addInitScript(() => localStorage.setItem("adaptive-learner.nav_position", "bottom"));
}

test("the page reserves the whole bottom tab bar above the system bar of a touch device", async ({page}, testInfo) => {
    const surface: SurfaceName = "dashboard-populated";
    const name = `${surface}-bottom-nav-safe-area-${testInfo.project.name}.png`;
    // The bar is fixed to the bottom edge and pads itself by the inset.
    // ``#root`` scrolls behind it and reserves the room its last row needs
    // (``body.has-bottom-nav #root``); a reserve smaller than the bar leaves
    // that row under it.
    const measure = () =>
        page.evaluate(() => {
            const bar = document.querySelector('[data-testid="bottom-tab-bar"]');
            const root = document.getElementById("root");
            if (!bar || !root) throw new Error("the bottom tab bar or #root is not on the page");
            return {
                barHeight: bar.getBoundingClientRect().height,
                barPadding: parseFloat(getComputedStyle(bar).paddingBottom),
                reserved: parseFloat(getComputedStyle(root).paddingBottom),
            };
        });
    const reservesTheBar = async (when: string) => {
        const {barHeight, reserved} = await measure();
        expect(
            reserved,
            `${when}: #root reserves ${reserved}px, the bar is ${barHeight}px high`,
        ).toBeGreaterThanOrEqual(barHeight);
    };

    await pinTheRender(page);
    await chooseBottomMenu(page);
    const ready = await gotoSurface(page, surface);
    skipUnlessBaselined(ready, name, surface);
    await touchIsOn(page);
    await expect(page.getByTestId("bottom-tab-bar")).toBeVisible();
    // Both directions: without an inset the bar has no bottom padding, so
    // the padding in the image is the inset's.
    expect((await measure()).barPadding, "no inset reported yet").toBe(0);
    await reservesTheBar("without an inset");
    await reportBottomInset(page, BOTTOM_INSET_PX);
    await expect
        .poll(async () => (await measure()).barPadding, {message: "the bar pads itself by the reported inset"})
        .toBe(BOTTOM_INSET_PX);
    await reservesTheBar(`with an inset of ${BOTTOM_INSET_PX}px`);
    await compareWithBaseline(page, testInfo, {
        name,
        masks: surfaceMasks(page, surface),
        stillReady: async () => {
            await assertSurfaceStillReady(page, surface);
            // The viewport has grown to the whole document by now; the last
            // look before the image, in case the resize dropped the override.
            expect((await measure()).barPadding, "the bar still pads itself by the inset").toBe(BOTTOM_INSET_PX);
            await reservesTheBar("before the image");
        },
    });
});
