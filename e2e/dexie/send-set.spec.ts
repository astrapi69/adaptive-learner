/**
 * Send an own set through the system share sheet (#4249).
 *
 * Dexie build, NO backend. ``navigator.share`` is stubbed before the app
 * loads, so the spec sees exactly what the app hands to the share sheet:
 * the set ZIP under its export file name. Without file sharing the button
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

test.describe("Send an own set (#4249)", () => {
    test("hands the set ZIP to the share sheet", async ({page}) => {
        await page.addInitScript(() => {
            const shared: Array<{name: string; type: string; size: number}> = [];
            (window as unknown as {__shared: typeof shared}).__shared = shared;
            Object.defineProperty(navigator, "canShare", {configurable: true, value: () => true});
            Object.defineProperty(navigator, "share", {
                configurable: true,
                value: async (data: ShareData) => {
                    for (const f of data.files ?? []) shared.push({name: f.name, type: f.type, size: f.size});
                },
            });
        });
        await saveLesson(page, "E2E Senden");
        await gotoImportTab(page);
        const send = page.locator(SEND).first();
        await expect(send).toBeEnabled();
        await send.click();
        await expect
            .poll(() => page.evaluate(() => (window as unknown as {__shared: unknown[]}).__shared.length))
            .toBe(1);
        const [file] = await page.evaluate(
            () => (window as unknown as {__shared: Array<{name: string; type: string; size: number}>}).__shared,
        );
        expect(file.name).toBe("e2e-senden-set.zip");
        expect(file.type).toBe("application/zip");
        expect(file.size).toBeGreaterThan(0);
    });

    test("stays visible but disabled where files cannot be shared", async ({page}) => {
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
    });
});
