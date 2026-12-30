/**
 * Disconnecting a content source and connecting it again (#1651, #1652;
 * #4357 wave 5): the progress is back, unless the learner chose to delete it.
 * Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import {
  SET_ID,
  SOURCE,
  connectSource,
  freeText,
  openMyContent,
  playAllWrong,
  readTable,
  reviewRows,
  serveSet,
} from "../helpers/versioned-set";

const ITEM = SOURCE.replace("/", "-");

/** Every learner row of the set. */
async function learnerRows(page: Page) {
  const progress = (await readTable(page, "lessonProgress"))
    .filter((row) => row.set_id === SET_ID)
    .map((row) => `${row.lesson_filename} ${row.status}`);
  return { progress, reviews: await reviewRows(page) };
}

async function disconnect(page: Page, deleteProgress: boolean): Promise<void> {
  await page.goto("/settings?tab=data");
  await page.getByTestId(`content-repo-remove-${ITEM}`).click();
  const box = page.getByTestId("content-repo-remove-delete-progress");
  await expect(box).not.toBeChecked();
  if (deleteProgress) await box.check();
  await page.getByTestId("content-repo-remove-dialog-confirm").click();
  await expect(page.getByTestId(`content-repo-item-${ITEM}`)).toHaveCount(0);
}

/** Connect the same source again, as an existing learner. */
async function reconnect(page: Page): Promise<void> {
  await page
    .getByTestId("content-repo-url")
    .fill(`https://github.com/${SOURCE}`);
  await page.getByTestId("content-repo-connect").click();
  await expect(page.getByTestId(`content-repo-item-${ITEM}`)).toBeVisible({
    timeout: 15_000,
  });
  await openMyContent(page);
}

for (const { name, deleteProgress } of [
  { name: "TC-0716: only disconnecting keeps the progress", deleteProgress: false },
  { name: "TC-0717: disconnecting with the tick deletes it", deleteProgress: true },
]) {
  test(name, async ({ page }) => {
    test.setTimeout(60_000);
    await serveSet(page, {
      version: "1.0.0",
      exercises: [freeText("e1", "hallo", "bonjour")],
    });
    await connectSource(page);
    await playAllWrong(page);
    await expect
      .poll(async () => (await learnerRows(page)).progress)
      .toEqual(["01.json completed"]);
    const played = await learnerRows(page);
    expect(played.reviews).toHaveLength(1);

    await disconnect(page, deleteProgress);
    const left = deleteProgress ? { progress: [], reviews: [] } : played;
    await expect.poll(() => learnerRows(page)).toEqual(left);
    await reconnect(page);
    expect(await learnerRows(page)).toEqual(left);

    // What the learner sees: the finished lesson, or one never opened.
    await page.getByTestId(`content-set-${SET_ID}-open`).click();
    await expect(
      page.getByTestId(
        deleteProgress ? "free-text-input" : "lesson-summary-repeat",
      ),
    ).toBeVisible();
  });
}
