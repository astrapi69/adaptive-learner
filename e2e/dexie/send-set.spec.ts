/**
 * Send an own set through the system share sheet (#4249).
 *
 * Dexie build, NO backend. ``navigator.share`` is stubbed before the app
 * loads, so the spec sees exactly what the app hands to the share sheet:
 * the set as a ``.txt`` in Chromium, which shares no ZIP files (#4276), and
 * as the ZIP on an iPhone. The ``.txt`` is imported again. Without file sharing the button
 * stays visible, disabled, with its reason as the tooltip.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 */

import {expect, test, type Page} from "@playwright/test";

import {declineDraftPrompt} from "../helpers";

const SEND = '[data-testid="content-my-lessons-list"] > li [data-testid$="-send"]';

async function saveLesson(page: Page, title: string): Promise<void> {
    await page.goto("/create-lesson");
    await expect(page.getByTestId("create-lesson-page")).toBeVisible({timeout: 15000});
    await declineDraftPrompt(page);
    await page.getByTestId("create-lesson-title").fill(title);
    await page.getByTestId("create-lesson-next").click();
    for (const [front, back] of [["Bonjour", "Guten Tag"], ["Merci", "Danke"], ["Oui", "Ja"], ["Non", "Nein"]]) {
        await page.getByTestId("card-front-input").fill(front);
        await page.getByTestId("card-back-input").fill(back);
        await page.getByTestId("card-add-button").click();
    }
    await page.getByTestId("create-lesson-next").click();
    await page.getByTestId("exercise-generate").click();
    await page.getByTestId("create-lesson-next").click();
    await expect(page.getByTestId("create-lesson-step-4")).toBeVisible({timeout: 10000});
    await page.getByTestId("create-lesson-save-local").click();
    await expect(page.getByTestId("create-lesson-saved")).toBeVisible({timeout: 15000});
}

async function gotoImportTab(page: Page): Promise<void> {
    await page.goto("/content?tab=import");
    await expect(page.getByTestId("import-actions-panel")).toBeVisible({timeout: 15000});
}

interface SharedFile {
    name: string;
    type: string;
    size: number;
    text: string;
}

type SharedWindow = Window & {__shared: SharedFile[]};

/** Record what the app hands to the share sheet. */
async function stubShareSheet(page: Page): Promise<void> {
    await page.addInitScript(() => {
        const shared: SharedFile[] = [];
        (window as unknown as SharedWindow).__shared = shared;
        Object.defineProperty(navigator, "canShare", {configurable: true, value: () => true});
        Object.defineProperty(navigator, "share", {
            configurable: true,
            value: async (data: ShareData) => {
                for (const f of data.files ?? []) {
                    shared.push({name: f.name, type: f.type, size: f.size, text: await f.text()});
                }
            },
        });
    });
}

/** Press "Send" on the only own set and return the shared file. */
async function sendFirstSet(page: Page): Promise<SharedFile> {
    await gotoImportTab(page);
    const send = page.locator(SEND).first();
    await expect(send).toBeEnabled();
    await send.click();
    const sharedFiles = () => page.evaluate(() => (window as unknown as SharedWindow).__shared);
    await expect.poll(async () => (await sharedFiles()).length).toBe(1);
    return (await sharedFiles())[0];
}

test.describe("Send an own set (#4249)", () => {
    test("TC-1066: Chromium shares a .txt that imports as the same set", async ({page}) => {
        await stubShareSheet(page);
        await saveLesson(page, "E2E Senden");
        const file = await sendFirstSet(page);
        expect(file.name).toBe("e2e-senden-set.txt");
        expect(file.type).toBe("text/plain");

        await page.getByTestId("content-import-lesson").click();
        await page.getByTestId("import-lesson-file").setInputFiles({
            name: file.name,
            mimeType: file.type,
            buffer: Buffer.from(file.text, "utf-8"),
        });
        await expect(page.getByTestId("import-lesson-preview")).toContainText("E2E Senden");
        await page.getByTestId("import-lesson-confirm").click();
        await page.getByTestId("import-lesson-close").click();
        await expect(page.getByTestId("import-lesson-modal")).toHaveCount(0, {timeout: 15000});
        await expect(page.locator('[data-testid="content-my-lessons-list"] > li')).toHaveCount(2, {timeout: 15000});
    });

    test.describe("on an iPhone", () => {
        test.use({
            userAgent:
                "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        });

        test("TC-1057: shares the set ZIP", async ({page}) => {
            await stubShareSheet(page);
            await saveLesson(page, "E2E Senden");
            const file = await sendFirstSet(page);
            expect(file.name).toBe("e2e-senden-set.zip");
            expect(file.type).toBe("application/zip");
            expect(file.size).toBeGreaterThan(0);
        });
    });

    test("TC-1058: stays visible but disabled where files cannot be shared", async ({page}) => {
        await page.addInitScript(() => {
            Object.defineProperty(navigator, "share", {configurable: true, value: undefined});
            Object.defineProperty(navigator, "canShare", {configurable: true, value: undefined});
        });
        await saveLesson(page, "E2E Ohne Teilen");
        await gotoImportTab(page);
        const send = page.locator(SEND).first();
        await expect(send).toBeVisible();
        await expect(send).toBeDisabled();
        await expect(send).toHaveAttribute("title", /.+/);

        // A tooltip appears only for the element under the pointer (#4339).
        const look = () =>
            send.evaluate((button) => {
                const {backgroundColor, color} = getComputedStyle(button);
                return {backgroundColor, color};
            });
        await send.scrollIntoViewIfNeeded();
        const atRest = await look();
        const box = (await send.boundingBox())!;
        const centre = {x: box.x + box.width / 2, y: box.y + box.height / 2};
        await page.mouse.move(centre.x, centre.y);
        const titleUnderPointer = await page.evaluate(
            ({x, y}) => document.elementFromPoint(x, y)?.closest("[title]")?.getAttribute("title"),
            centre,
        );
        expect(titleUnderPointer).toBe(await send.getAttribute("title"));
        await page.waitForTimeout(300);
        expect(await look()).toEqual(atRest);
    });
});
