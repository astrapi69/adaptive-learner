/**
 * The diagram viewer of the help site, driven by mouse, touch and keyboard
 * (#3875).
 *
 * Uses the first viewer of the default locale's data-model page, the widest
 * diagram of the page. The diagram's state is read from its stage: the
 * scale is the on-screen width over the natural width, and the stage's left
 * edge shows where it was moved. A pinch is sent as two touch points through
 * the Chrome DevTools Protocol, so Chromium raises the same pointer events
 * as a finger on a phone.
 */

import {expect, type Locator, type Page, test} from "@playwright/test";

import {DEFAULT_LOCALE, dataModelPath, openRendered} from "./help-site";

interface StageState {
    scale: number;
    left: number;
}

async function stageState(stage: Locator): Promise<StageState> {
    return stage.evaluate((element: HTMLElement) => {
        const box = element.getBoundingClientRect();
        return {scale: box.width / element.offsetWidth, left: box.left};
    });
}

/** Opens the page and returns the first viewer once its diagram is fitted. */
async function firstViewer(page: Page) {
    await openRendered(page, dataModelPath(DEFAULT_LOCALE));
    const viewer = page.locator(".diagram-viewer--active").first();
    const view = viewer.locator(".diagram-viewer__view");
    const stage = viewer.locator(".diagram-viewer__stage");
    await view.scrollIntoViewIfNeeded();
    // Fitted: the widest diagram is shown below its natural size and sits in
    // the middle of the view. Panzoom sets the scale when it mounts and pans
    // one task later; until then the stage is scaled around its own centre,
    // off the view's by half of what the diagram is wider than the view. A
    // left edge "inside the view" is true in that state too, and a test that
    // read it there compared every later fit with a place the diagram never
    // rests in.
    await expect
        .poll(async () => {
            const [state, stageBox, viewBox] = await Promise.all([
                stageState(stage),
                stage.boundingBox(),
                view.boundingBox(),
            ]);
            if (!stageBox || !viewBox) return false;
            const offCentre = stageBox.x + stageBox.width / 2 - (viewBox.x + viewBox.width / 2);
            return state.scale < 1 && Math.abs(offCentre) < 1;
        })
        .toBe(true);
    const fitted = await stageState(stage);
    const buttons = viewer.locator(".diagram-viewer__button");
    return {view, stage, fitted, zoomIn: buttons.nth(0), zoomOut: buttons.nth(1), fit: buttons.nth(2)};
}

/**
 * Waits until the diagram is back at the scale and the place the page
 * showed it in first. Both are polled: Panzoom writes a fit in the next
 * animation frame, and where a zoom in and a zoom out went before, the
 * scale is the fitted one already while the diagram is still where the
 * keys moved it.
 */
async function expectFitted(stage: Locator, fitted: StageState): Promise<void> {
    await expect.poll(async () => (await stageState(stage)).scale).toBeCloseTo(fitted.scale, 3);
    await expect.poll(async () => (await stageState(stage)).left).toBeCloseTo(fitted.left, 0);
}

test("the buttons zoom in, zoom out and fit the diagram again", async ({page}) => {
    const {stage, fitted, zoomIn, zoomOut, fit} = await firstViewer(page);

    await zoomIn.click();
    await expect.poll(async () => (await stageState(stage)).scale).toBeGreaterThan(fitted.scale * 1.2);
    const zoomed = await stageState(stage);

    await zoomOut.click();
    await expect.poll(async () => (await stageState(stage)).scale).toBeLessThan(zoomed.scale);

    await zoomIn.click();
    await fit.click();
    await expectFitted(stage, fitted);
});

test("the keys zoom with + and -, move with the arrows and fit with 0", async ({page}) => {
    const {view, stage, fitted} = await firstViewer(page);
    await view.focus();

    await page.keyboard.press("+");
    await expect.poll(async () => (await stageState(stage)).scale).toBeGreaterThan(fitted.scale * 1.2);
    const zoomed = await stageState(stage);

    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await stageState(stage)).left).toBeLessThan(zoomed.left - 30);

    await page.keyboard.press("-");
    await expect.poll(async () => (await stageState(stage)).scale).toBeLessThan(zoomed.scale);

    await page.keyboard.press("0");
    await expectFitted(stage, fitted);
});

test("a mouse drag moves the diagram, Ctrl + wheel zooms it, a plain wheel scrolls the page", async ({
    page,
    hasTouch,
}) => {
    test.skip(hasTouch, "the mouse is checked on the desktop viewport");
    const {view, stage, fitted} = await firstViewer(page);
    const box = await view.boundingBox();
    if (!box) throw new Error("the viewer has no box on screen");
    const centre = {x: box.x + box.width / 2, y: box.y + box.height / 2};

    await page.mouse.move(centre.x, centre.y);
    await page.mouse.down();
    await page.mouse.move(centre.x - 120, centre.y, {steps: 6});
    await page.mouse.up();
    await expect.poll(async () => (await stageState(stage)).left).toBeLessThan(fitted.left - 100);

    const before = await stageState(stage);
    await page.mouse.move(centre.x, centre.y);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -300);
    await page.keyboard.up("Control");
    await expect.poll(async () => (await stageState(stage)).scale).toBeGreaterThan(before.scale);

    const zoomed = await stageState(stage);
    const scrolled = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrolled);
    expect((await stageState(stage)).scale).toBeCloseTo(zoomed.scale, 3);
});

test("a finger drag moves the diagram and a pinch zooms it", async ({page, hasTouch}) => {
    test.skip(!hasTouch, "touch is checked on the phone viewport");
    const {view, stage, fitted} = await firstViewer(page);
    const box = await view.boundingBox();
    if (!box) throw new Error("the viewer has no box on screen");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, points: {x: number; y: number}[]) =>
        cdp.send("Input.dispatchTouchEvent", {type, touchPoints: points.map((point, id) => ({...point, id}))});

    await touch("touchStart", [{x, y}]);
    for (let step = 1; step <= 6; step += 1) await touch("touchMove", [{x: x - step * 20, y}]);
    await touch("touchEnd", []);
    await expect.poll(async () => (await stageState(stage)).left).toBeLessThan(fitted.left - 80);

    const before = await stageState(stage);
    await touch("touchStart", [{x: x - 30, y}, {x: x + 30, y}]);
    for (let step = 1; step <= 6; step += 1) {
        await touch("touchMove", [{x: x - 30 - step * 15, y}, {x: x + 30 + step * 15, y}]);
    }
    await touch("touchEnd", []);
    await expect.poll(async () => (await stageState(stage)).scale).toBeGreaterThan(before.scale * 1.2);
});
