/**
 * Import a table from the Import tab (#4251).
 *
 * Dexie build, NO backend. A semicolon CSV with a German header, as Excel
 * writes it on Windows (Windows-1252), plus two image files, becomes a
 * playable own set; a long table becomes several lessons.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 */

import {expect, test, type Page} from "@playwright/test";

const PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
);
const CSV = [
    "Bild;Rückseite;Vorderseite;Beispielsatz",
    "tuer.png;door;Tür;Die Tür ist offen.",
    "haus.png;house;Haus;Das Haus ist alt.",
    ";tree;Baum;Der Baum ist hoch.",
    ";dog;Hund;Der Hund schläft jetzt.",
    ";cat;Katze;Die Katze trinkt Milch.",
].join("\r\n");

async function openDialog(page: Page): Promise<void> {
    await page.goto("/content?tab=import");
    await page.getByTestId("content-import-table").click({timeout: 15000});
    await expect(page.getByTestId("import-table-modal")).toBeVisible();
}

test.describe("Import a table (#4251)", () => {
    test("a Windows CSV with images becomes a playable set", async ({page}) => {
        await openDialog(page);
        await page.getByTestId("import-table-file").setInputFiles({
            name: "Wohnen.csv", mimeType: "text/csv", buffer: Buffer.from(CSV, "latin1"),
        });
        await expect(page.getByTestId("import-table-role-2")).toHaveValue("front");
        await expect(page.getByTestId("import-table-missing-images")).toBeVisible();
        await page.getByTestId("import-table-images").setInputFiles([
            {name: "tuer.png", mimeType: "image/png", buffer: PNG},
            {name: "haus.png", mimeType: "image/png", buffer: PNG},
        ]);
        await expect(page.getByTestId("import-table-missing-images")).toHaveCount(0);
        await expect(page.getByTestId("import-table-title")).toHaveValue("Wohnen");
        await page.getByTestId("import-table-target").selectOption("de");
        await page.getByTestId("import-table-source").selectOption("en");
        await page.getByTestId("import-table-confirm").click();

        await expect(page.getByTestId("import-table-modal")).toHaveCount(0);
        await expect(page.getByTestId("my-lesson-created-wohnen")).toContainText("Wohnen");
        await page.getByTestId("my-lesson-created-wohnen-play").click();
        await expect(page).toHaveURL(/\/lesson\/.*created-wohnen\//);
        await expect(page.getByTestId("lesson-next")).toBeVisible({timeout: 15000});
    });

    test("a long table becomes several lessons and survives a reload", async ({page}) => {
        await openDialog(page);
        const rows = Array.from({length: 25}, (_, i) => `Wort${i}\tword${i}`).join("\n");
        await page.getByTestId("import-table-text").fill(rows);
        await expect(page.getByTestId("import-table-summary")).toContainText("25");
        await expect(page.getByTestId("import-table-summary")).toContainText("3");
        await page.getByTestId("import-table-title").fill("Lange Liste");
        await page.getByTestId("import-table-confirm").click();
        await expect(page.getByTestId("import-table-modal")).toHaveCount(0);
        await page.reload();
        await expect(page.getByTestId("content-my-lessons-list")).toContainText("Lange Liste", {timeout: 15000});
    });
});
