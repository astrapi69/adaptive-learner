/**
 * The author chooses how a cloze is answered (#3927): a cloze added by hand
 * in the lesson wizard becomes a word bank with a wrong answer, survives the
 * save and is played with tiles. Dexie build, no backend, no AI key.
 */

import { expect, test, type Page } from "@playwright/test";

import { declineDraftPrompt } from "../helpers";

const CARDS = [
  { front: "gehen", back: "to go" },
  { front: "das Kino", back: "the cinema" },
  { front: "der Hund", back: "the dog" },
  { front: "die Katze", back: "the cat" },
];

/** Step 3 of a new lesson with an open, empty cloze editor. */
async function openClozeEditor(page: Page) {
  await page.goto("/create-lesson");
  await expect(page.getByTestId("create-lesson-page")).toBeVisible({
    timeout: 15000,
  });
  await declineDraftPrompt(page);
  await page.getByTestId("create-lesson-title").fill("E2E cloze word bank");
  await page.getByTestId("create-lesson-next").click();
  for (const card of CARDS) {
    await page.getByTestId("card-front-input").fill(card.front);
    await page.getByTestId("card-back-input").fill(card.back);
    await page.getByTestId("card-add-button").click();
  }
  await page.getByTestId("create-lesson-next").click();
  await expect(page.getByTestId("create-lesson-step-3")).toBeVisible();
  await page.getByTestId("exercise-add").click();
  await page.getByTestId("exercise-add-type-cloze").click();
  return page.locator('[data-testid^="exercise-editor-"]').first();
}

for (const width of [375, 1080]) {
  test(`TC-1068: a word bank made in the wizard is played with tiles at ${width} px (#3927)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const editor = await openClozeEditor(page);
    const save = editor.locator('[data-testid^="exercise-edit-save-"]');
    await editor
      .locator('[data-testid^="exercise-edit-prompt-"]')
      .fill("Setze ein.");
    await editor
      .locator('[data-testid^="exercise-edit-sentence-"]')
      .fill("Wir ___ ins Kino.");
    const answer = editor.locator('[data-testid^="exercise-edit-blank-"]');
    await answer.locator('input[data-testid$="-0-input"]').fill("gehen");
    await answer.locator('button[data-testid$="-0-add"]').click();

    const modes = editor.locator('[data-testid^="exercise-edit-cloze-mode-"]');
    const tiles = modes.locator('input[data-testid*="-mode-tiles-"]');
    await expect(
      modes.locator('input[data-testid*="-mode-type-"]'),
    ).toBeChecked();
    // The radio itself is visually hidden; the learner taps its label.
    const label = tiles.locator("xpath=..");
    expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await label.click();
    await expect(tiles).toBeChecked();
    // The page scrolls inside #root. A hidden radio without a positioned
    // label would scroll the document itself and push the header away.
    expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(
      0,
    );

    const wrong = editor.locator('[data-testid^="exercise-edit-cloze-wrong-"]');
    await wrong.locator('input[data-testid$="-input"]').fill("geht");
    await wrong.locator('button[data-testid$="-add"]').click();
    await expect(wrong.locator('li[data-testid$="-item-0"]')).toHaveText(
      "geht",
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await save.click();

    await page.getByTestId("create-lesson-next").click();
    await expect(page.getByTestId("create-lesson-step-4")).toBeVisible({
      timeout: 10000,
    });
    await page.getByTestId("create-lesson-save-local").click();
    await expect(page.getByTestId("create-lesson-saved")).toBeVisible({
      timeout: 15000,
    });
    await page.getByTestId("create-lesson-play").click();
    const bank = page.getByTestId("cloze-bank");
    await expect(async () => {
      if (await bank.count()) return;
      await page.getByTestId("lesson-next").click({ timeout: 1000 });
      await expect(bank).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 20000 });
    await expect(bank.getByRole("button")).toHaveCount(2);
    await bank.getByRole("button", { name: "gehen", exact: true }).click();
    await page.getByTestId("lesson-check").click();
    await expect(page.getByTestId("cloze-result")).toHaveAttribute(
      "data-result",
      "correct",
    );
  });
}
