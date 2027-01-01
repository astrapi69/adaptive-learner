/**
 * Import an Anki deck from the Import tab (#4253): test plan cases TC-1082
 * to TC-1085, with the packages Anki's own exporter wrote
 * (``fixtures/import-anki/``, described in ``fixtures/README.md``). The
 * legacy export becomes a set of lessons, the current format is refused with
 * a note on how to export.
 *
 * Dexie build, NO backend. The app runs in German, so the dialog proposes
 * English as the learned language; the deck holds Spanish.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors. Texts are matched by what
 * every language holds (numbers, "Anki", the name of Anki's export option).
 */

import {join} from "node:path";

import {expect, test, type Page} from "@playwright/test";

import {playUntil} from "./_play-lesson";

const sample = (name: string) => join(__dirname, "../fixtures/import-anki", name);
const SET = "created-spanisch-grundwortschatz";

async function openDialog(page: Page): Promise<void> {
    await page.goto("/content?tab=import");
    await page.getByTestId("content-import-anki").click({timeout: 15000});
    await expect(page.getByTestId("import-anki-modal")).toBeVisible();
}

async function chooseDeck(page: Page, name: string): Promise<void> {
    await page.getByTestId("import-anki-file").setInputFiles(sample(name));
}

test.describe("Import an Anki deck (#4253)", () => {
    test("TC-1082: a legacy export becomes word lessons and cloze lessons, and stays out of the community share", async ({page}) => {
        await openDialog(page);
        await expect(page.getByTestId("import-anki-summary")).toHaveCount(0);
        await chooseDeck(page, "legacy.apkg");

        // 13 notes: 10 word cards in one lesson, 4 gaps of 3 cloze notes in another.
        await expect(page.getByTestId("import-anki-summary")).toContainText(/\b14\b.*\b2\b/, {timeout: 15000});
        await expect(page.getByTestId("import-anki-title")).toHaveValue("Spanisch Grundwortschatz");
        await expect(page.getByTestId("import-anki-sound")).toContainText("1");
        await expect(page.getByTestId("import-anki-rights")).toBeVisible();
        // No "missing-images": the browser read casa.png out of the package
        // and scaled it into the card (the deck without media counts it, below).
        for (const hint of ["problem", "too-few", "skipped", "merged", "missing-images"]) {
            await expect(page.getByTestId(`import-anki-${hint}`)).toHaveCount(0);
        }
        await page.getByTestId("import-anki-target").selectOption("es");
        await page.getByTestId("import-anki-confirm").click();
        await expect(page.getByTestId("import-anki-modal")).toHaveCount(0);

        // Where the set comes from is saved with it: after a reload it still
        // says so, and the community share stays closed with its reason.
        await page.reload();
        const row = page.getByTestId(`my-lesson-${SET}`);
        await expect(row).toContainText("Spanisch Grundwortschatz", {timeout: 15000});
        await expect(row).toContainText(/ES · 2 .*Anki/);
        const share = page.getByTestId(`my-lesson-${SET}-share`);
        await expect(share).toBeDisabled();
        await expect(share).toHaveAttribute("title", /Anki/);
        await expect(page.getByTestId(`my-lesson-${SET}-export-set`)).toBeEnabled();

        // The second lesson holds the cloze notes: one exercise per gap.
        await page.getByTestId(`set-lessons-toggle-${SET}`).click();
        const lessons = page.getByTestId(`set-lessons-list-${SET}`).getByRole("listitem");
        await expect(lessons).toHaveCount(2);
        await page.locator(`[data-testid^="set-lesson-play-${SET}-"]`).nth(1).click();
        await expect(page).toHaveURL(new RegExp(`/lesson/.*${SET}/`));
        expect(await playUntil(page)).toEqual({cloze: 4});
    });

    test("TC-1083, TC-1085: the current format is refused with how to export, and a deck without its media loses the picture", async ({page}) => {
        await openDialog(page);
        await chooseDeck(page, "current.apkg");
        const problem = page.getByTestId("import-anki-problem");
        await expect(problem).toHaveAttribute("data-problem", "current_format", {timeout: 15000});
        // The refusal quotes Anki's export option in Anki's German wording.
        await expect(problem).toContainText("Anki-Versionen");
        await expect(page.getByTestId("import-anki-summary")).toHaveCount(0);
        await expect(page.getByTestId("import-anki-confirm")).toBeDisabled();

        await chooseDeck(page, "legacy-no-media.apkg");
        await expect(page.getByTestId("import-anki-summary")).toContainText(/\b14\b.*\b2\b/, {timeout: 15000});
        await expect(problem).toHaveCount(0);
        await expect(page.getByTestId("import-anki-missing-images")).toContainText("1");
        await expect(page.getByTestId("import-anki-confirm")).toBeEnabled();
    });

    test("TC-1084: a file that is no deck package is refused", async ({page}) => {
        await openDialog(page);
        await page.getByTestId("import-anki-file").setInputFiles({
            name: "karten.apkg",
            mimeType: "application/octet-stream",
            buffer: Buffer.from("hola;hallo\n"),
        });
        await expect(page.getByTestId("import-anki-problem")).toHaveAttribute(
            "data-problem", "not_a_package", {timeout: 15000},
        );
        await expect(page.getByTestId("import-anki-confirm")).toBeDisabled();
    });
});
