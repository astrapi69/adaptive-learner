/**
 * Import a table from the Import tab (#4251): test plan cases TC-1062,
 * TC-1063, TC-1070 and TC-1071, with the sample files a tester loads by hand
 * (``fixtures/import-table/``, described in ``fixtures/README.md``).
 *
 * Dexie build, NO backend. The app runs in German, so the dialog proposes
 * English as the learned and German as the own language, which is what the
 * samples hold.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 */

import {readFileSync} from "node:fs";
import {join} from "node:path";

import {expect, test, type Page} from "@playwright/test";

import {currentStepTestId, LESSON_STEP, waitForStepAdvance} from "./_step-flow";

const sample = (name: string) => join(__dirname, "../fixtures/import-table", name);
const PICTURES = [sample("haus.png"), sample("fenster.png")];

/** One exercise of each kind the generator builds, by its renderer's anchor. */
const EXERCISES = {
    matching: "matching-exercise",
    freeText: "free-text-exercise",
    cloze: "cloze-exercise",
    wordTiles: "word-tiles-exercise",
    picture: "picture-exercise",
    multipleChoice: "multiple-choice-exercise",
} as const;
type ExerciseKind = keyof typeof EXERCISES;

/** The cells of a sample as a spreadsheet puts them on the clipboard. */
function copiedCells(name: string): string {
    return readFileSync(sample(name), "utf-8").replace(/^\uFEFF/, "").replaceAll(";", "\t");
}

async function openDialog(page: Page): Promise<void> {
    await page.goto("/content?tab=import");
    await page.getByTestId("content-import-table").click({timeout: 15000});
    await expect(page.getByTestId("import-table-modal")).toBeVisible();
}

async function confirmImport(page: Page): Promise<void> {
    await page.getByTestId("import-table-confirm").click();
    await expect(page.getByTestId("import-table-modal")).toHaveCount(0);
}

/** Every column of the ``wohnen`` tables got its role from the header row. */
async function expectMappedByHeader(page: Page): Promise<void> {
    await expect(page.getByTestId("import-table-header")).toBeChecked();
    for (const [index, role] of ["image", "back", "front", "example", "notes"].entries()) {
        await expect(page.getByTestId(`import-table-role-${index}`)).toHaveValue(role);
    }
    await expect(page.getByTestId("import-table-summary")).toContainText(/\b5\b.*\b1\b/);
}

async function choosePictures(page: Page): Promise<void> {
    await expect(page.getByTestId("import-table-missing-images")).toContainText("2");
    await page.getByTestId("import-table-images").setInputFiles(PICTURES);
    await expect(page.getByTestId("import-table-missing-images")).toHaveCount(0);
}

async function currentExercise(page: Page): Promise<ExerciseKind | null> {
    for (const [kind, anchor] of Object.entries(EXERCISES)) {
        if (await page.getByTestId(anchor).count()) return kind as ExerciseKind;
    }
    return null;
}

/** Give any answer; whether it is right does not matter here. */
async function answerAnything(page: Page, kind: ExerciseKind): Promise<void> {
    if (kind === "freeText") {
        await page.getByTestId("free-text-input").fill("x");
    } else if (kind === "cloze") {
        await page.getByTestId("cloze-input-0").fill("x");
    } else if (kind === "wordTiles") {
        const left = page.locator('[data-testid^="word-tile-scrambled-"]');
        for (let n = await left.count(); n > 0; n--) await left.first().click();
    } else if (kind === "picture") {
        await page.locator('[data-testid^="picture-choice-"]').first().click();
    } else if (kind === "multipleChoice") {
        await page.getByTestId("multiple-choice-option-0").click();
    } else {
        const pairs = await page.getByTestId(/^matching-left-\d+$/).count();
        for (let i = 0; i < pairs; i++) {
            await page.getByTestId(`matching-left-${i}`).click();
            await page.getByTestId(`matching-right-${i}`).click();
        }
    }
}

/**
 * Play the open lesson from step to step until ``done`` holds or the summary
 * is reached, and return how many exercises of each kind were answered.
 */
async function playUntil(
    page: Page,
    done: () => Promise<boolean> = async () => false,
): Promise<Partial<Record<ExerciseKind, number>>> {
    const answered: Partial<Record<ExerciseKind, number>> = {};
    const summary = page.getByTestId("lesson-summary");
    for (let step = 0; step < 20; step++) {
        await expect(page.locator(LESSON_STEP).or(summary).first()).toBeVisible({timeout: 15000});
        if ((await summary.count()) || (await done())) return answered;
        const kind = await currentExercise(page);
        if (kind) {
            await answerAnything(page, kind);
            await page.getByTestId("lesson-check").click();
            answered[kind] = (answered[kind] ?? 0) + 1;
        }
        const before = await currentStepTestId(page);
        await page.getByTestId("lesson-next").click();
        await waitForStepAdvance(page, before);
    }
    throw new Error(`still playing after 20 steps: ${JSON.stringify(answered)}`);
}

test.describe("Import a table (#4251)", () => {
    test("TC-1062: pasted cells become a lesson with all six exercise types", async ({page}) => {
        await openDialog(page);
        await page.getByTestId("import-table-text").fill(copiedCells("wohnen.csv"));
        await expectMappedByHeader(page);
        await choosePictures(page);
        await page.getByTestId("import-table-title").fill("Wohnen");
        await expect(page.getByTestId("import-table-target")).toHaveValue("en");
        await expect(page.getByTestId("import-table-source")).toHaveValue("de");
        await confirmImport(page);

        await expect(page.getByTestId("my-lesson-created-wohnen")).toContainText("Wohnen");
        await page.getByTestId("my-lesson-created-wohnen-play").click();
        await expect(page).toHaveURL(/\/lesson\/.*created-wohnen\//);
        expect(await playUntil(page)).toEqual({
            matching: 1,
            freeText: 2,
            cloze: 2,
            wordTiles: 2,
            picture: 2,
            multipleChoice: 1,
        });
    });

    test("TC-1063: a CSV saved on Windows keeps its umlauts and names the lesson", async ({page}) => {
        await openDialog(page);
        await page.getByTestId("import-table-file").setInputFiles(sample("wohnen-windows.csv"));
        await expectMappedByHeader(page);
        await expect(page.getByTestId("import-table-mapping")).toContainText("Rückseite");
        await expect(page.getByTestId("import-table-title")).toHaveValue("wohnen-windows");
        await choosePictures(page);
        await confirmImport(page);

        await page.getByTestId("my-lesson-created-wohnen-windows-play").click();
        const pairs = page.getByTestId("matching-exercise");
        await playUntil(page, async () => (await pairs.count()) > 0);
        for (const word of ["Tür", "Küche", "Stühle"]) await expect(pairs).toContainText(word);
    });

    test("TC-1070: too few rows are refused, incomplete ones left out, repeated ones merged", async ({page}) => {
        await openDialog(page);
        await page.getByTestId("import-table-file").setInputFiles(sample("drei-karten.csv"));
        await expect(page.getByTestId("import-table-too-few")).toBeVisible();
        await expect(page.getByTestId("import-table-confirm")).toBeDisabled();

        await openDialog(page);
        await page.getByTestId("import-table-file").setInputFiles(sample("grenzen.csv"));
        await expect(page.getByTestId("import-table-summary")).toContainText(/\b4\b.*\b1\b/);
        await expect(page.getByTestId("import-table-skipped")).toContainText("1");
        await expect(page.getByTestId("import-table-merged")).toContainText("1");
        await confirmImport(page);

        // "house" stands twice in the table: its second translation is right too.
        await page.getByTestId("my-lesson-created-grenzen-play").click();
        const input = page.getByTestId("free-text-input");
        const step = page.locator(LESSON_STEP).first();
        await playUntil(page, async () =>
            (await input.count()) > 0 && /\bhouse\b/.test(await step.innerText()));
        await input.fill("Gebäude");
        await page.getByTestId("lesson-check").click();
        await expect(page.getByTestId("free-text-result")).toHaveAttribute("data-result", "correct");
    });

    test("TC-1071: a long table becomes lessons in table order, a second import a second set", async ({page}) => {
        const sets = page.getByTestId("content-my-lessons-list").locator('[data-testid$="-send"]');
        for (const imported of [1, 2]) {
            await openDialog(page);
            await page.getByTestId("import-table-file").setInputFiles(sample("zahlen-1-bis-25.csv"));
            await expect(page.getByTestId("import-table-summary")).toContainText(/\b25\b.*\b3\b/);
            await confirmImport(page);
            await expect(sets).toHaveCount(imported);
        }

        await page.reload();
        await page.getByTestId("set-lessons-toggle-created-zahlen-1-bis-25").click({timeout: 15000});
        await expect(
            page.getByTestId("set-lessons-list-created-zahlen-1-bis-25").getByRole("listitem"),
        ).toHaveText([1, 2, 3].map((part) => new RegExp(`zahlen-1-bis-25 - Teil ${part}\\b`)));
    });

    test("a pasted table without a header row keeps the chosen languages after a reload", async ({page}) => {
        await openDialog(page);
        const rows = Array.from({length: 25}, (_, i) => `Wort${i}\tword${i}`).join("\n");
        await page.getByTestId("import-table-text").fill(rows);
        await expect(page.getByTestId("import-table-header")).not.toBeChecked();
        await expect(page.getByTestId("import-table-summary")).toContainText(/\b25\b.*\b3\b/);
        await page.getByTestId("import-table-title").fill("Lange Liste");
        await page.getByTestId("import-table-target").selectOption("de");
        await page.getByTestId("import-table-source").selectOption("en");
        await confirmImport(page);
        await page.reload();
        const row = page.getByTestId("my-lesson-created-lange-liste");
        await expect(row).toContainText("Lange Liste", {timeout: 15000});
        await expect(row).toContainText(/DE · 3 /);
    });
});
