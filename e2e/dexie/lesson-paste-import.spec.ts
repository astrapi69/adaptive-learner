/**
 * Import a lesson by pasting an AI's answer (#4370).
 *
 * Dexie build, NO backend, no AI key. The way a learner takes it on the
 * phone: the answer is in the clipboard, with a sentence and a code fence
 * around the lesson. One test per way in (the clipboard button, the text
 * field), both up to the opened lesson, and one for a pasted table.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 */

import {readFileSync} from "node:fs";
import {join} from "node:path";

import {expect, test, type Page} from "@playwright/test";

const LESSON = readFileSync(join(__dirname, "..", "fixtures", "cloze-tiles.lesson.json"), "utf-8");
const TITLE = (JSON.parse(LESSON) as {title: string}).title;
const ANSWER = `Hier ist deine Lektion:\n\n\`\`\`json\n${LESSON}\n\`\`\`\n\nViel Erfolg!`;

async function openDialog(page: Page): Promise<void> {
    await page.goto("/content?tab=import");
    await expect(page.getByTestId("import-actions-panel")).toBeVisible({timeout: 15000});
    await page.getByTestId("content-import-lesson").click();
    await expect(page.getByTestId("import-lesson-text")).toBeVisible();
}

/** From the preview over the import to the opened lesson. */
async function importAndOpen(page: Page): Promise<void> {
    await expect(page.getByTestId("import-lesson-preview")).toContainText(TITLE);
    await page.getByTestId("import-lesson-confirm").click();
    await expect(page.getByTestId("import-lesson-done")).toContainText(TITLE);
    await page.getByTestId("import-lesson-open").click();
    await expect(page).toHaveURL(/\/lesson\//, {timeout: 15000});
    await expect(page.getByTestId("import-lesson-modal")).toHaveCount(0);
}

for (const [device, viewport] of [
    ["phone", {width: 375, height: 667}],
    ["desktop", {width: 1280, height: 800}],
] as const) {
    test.describe(`Paste a lesson, ${device} (#4370)`, () => {
        test.use({viewport});

        test("one tap on the clipboard button leads to the preview and the lesson", async ({page, context}) => {
            await context.grantPermissions(["clipboard-read", "clipboard-write"]);
            await openDialog(page);
            await page.evaluate((text) => navigator.clipboard.writeText(text), ANSWER);
            await page.getByTestId("import-lesson-paste").click();
            await importAndOpen(page);
        });

        test("a cut off answer is named, corrected in the field and imported", async ({page}) => {
            await openDialog(page);
            await page.getByTestId("import-lesson-text").fill(ANSWER.slice(0, 600));
            await page.getByTestId("import-lesson-check").click();
            await expect(page.getByTestId("import-lesson-error")).toBeVisible();
            await expect(page.getByTestId("import-lesson-confirm")).toBeDisabled();
            await page.getByTestId("import-lesson-text").fill(ANSWER);
            await page.getByTestId("import-lesson-check").click();
            await importAndOpen(page);
        });
    });
}

test("a pasted table continues in the table import (#4370)", async ({page}) => {
    const table = "Bonjour;Guten Tag\nMerci;Danke\nOui;Ja\nNon;Nein";
    await openDialog(page);
    await page.getByTestId("import-lesson-text").fill(table);
    await page.getByTestId("import-lesson-check").click();
    await page.getByTestId("import-lesson-continue-table").click();
    await expect(page.getByTestId("import-table-text")).toHaveValue(table);
    await expect(page.getByTestId("import-table-summary")).toBeVisible();
});
