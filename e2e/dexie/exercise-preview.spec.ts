/**
 * Live exercise preview beside the inline editor (#4141).
 *
 * Dexie build, NO backend, no AI key. Builds a lesson in /create-lesson,
 * opens a generated free-text exercise's editor and checks the preview:
 *
 * - desktop (1280 px): editor and preview stand side by side, the preview
 *   follows a prompt edit after its short delay, and answering in it gives
 *   feedback without a page error;
 * - phone (375 px): an Editor/Preview switch shows one pane at a time and
 *   the editor keeps the typed draft across a look at the preview.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 */

import {expect, test, type Locator, type Page} from "@playwright/test";

import {declineDraftPrompt} from "../helpers";

const MARKER = "PREVIEWPROMPTMARKER";

const CARDS = [
    {front: "Bonjour", back: "Guten Tag"},
    {front: "Merci", back: "Danke"},
    {front: "Oui", back: "Ja"},
    {front: "Non", back: "Nein"},
];

/** Builds a four-card lesson, generates exercises and opens the first
 *  free-text row's editor; returns that row. */
async function openFreeTextEditor(page: Page): Promise<Locator> {
    await page.goto("/create-lesson");
    await expect(page.getByTestId("create-lesson-page")).toBeVisible({
        timeout: 15000,
    });
    await declineDraftPrompt(page);
    await page.getByTestId("create-lesson-title").fill("E2E Exercise Preview");
    await page.getByTestId("create-lesson-next").click();
    for (const card of CARDS) {
        await page.getByTestId("card-front-input").fill(card.front);
        await page.getByTestId("card-back-input").fill(card.back);
        await page.getByTestId("card-add-button").click();
    }
    await page.getByTestId("create-lesson-next").click();
    await expect(page.getByTestId("create-lesson-step-3")).toBeVisible();
    await page.getByTestId("exercise-count-slider").fill("8");
    await page.getByTestId("exercise-generate").click();
    await expect(page.getByTestId("exercise-list")).toBeVisible();
    const row = page
        .locator('[data-testid^="exercise-row-"][data-type="free_text"]')
        .first();
    await expect(row).toBeVisible();
    await row.locator('[data-testid^="exercise-edit-"]').first().click();
    return row;
}

test.describe("Exercise preview beside the editor (#4141), desktop", () => {
    test.use({viewport: {width: 1280, height: 900}});

    test("TC-1064: side by side, follows the draft, answers without a record", async ({page}) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));

        const row = await openFreeTextEditor(page);
        const preview = row.getByTestId("create-lesson-preview");
        const prompt = row.locator('[data-testid^="exercise-edit-prompt-"]');
        await expect(preview).toBeVisible();
        await expect(prompt).toBeVisible();
        await expect(row.locator('[data-testid$="-view-switch"]')).toBeHidden();

        const editorBox = await prompt.boundingBox();
        const previewBox = await preview.boundingBox();
        expect(editorBox && previewBox).toBeTruthy();
        expect(previewBox!.x).toBeGreaterThan(editorBox!.x + editorBox!.width / 2);

        await prompt.fill(MARKER);
        await expect(preview).toContainText(MARKER);

        // Typing on after the preview's update stays in the editor (#4278).
        await prompt.click();
        await prompt.press("End");
        await page.keyboard.type(" one");
        await expect(preview).toContainText(`${MARKER} one`);
        await page.keyboard.type(" two");
        await expect(prompt).toHaveValue(`${MARKER} one two`);

        await preview.getByTestId("free-text-input").fill("x");
        await preview.getByTestId("free-text-submit").click();
        await expect(preview.getByTestId("free-text-result")).toBeVisible();
        expect(errors).toEqual([]);
    });
});

test.describe("Exercise preview beside the editor (#4141), phone", () => {
    test.use({viewport: {width: 375, height: 720}});

    test("TC-1065: the switch shows one pane at a time and keeps the draft", async ({page}) => {
        const row = await openFreeTextEditor(page);
        const prompt = row.locator('[data-testid^="exercise-edit-prompt-"]');
        const preview = row.getByTestId("create-lesson-preview");
        const toEditor = row.locator('[data-testid$="-view-editor"]');
        const toPreview = row.locator('[data-testid$="-view-preview"]');

        await expect(toEditor).toHaveAttribute("aria-pressed", "true");
        await expect(prompt).toBeVisible();
        await expect(preview).toBeHidden();

        await prompt.fill(MARKER);
        await toPreview.click();
        await expect(toPreview).toHaveAttribute("aria-pressed", "true");
        await expect(prompt).toBeHidden();
        await expect(preview).toBeVisible();
        await expect(preview).toContainText(MARKER);

        await toEditor.click();
        await expect(prompt).toBeVisible();
        await expect(prompt).toHaveValue(MARKER);
    });
});
