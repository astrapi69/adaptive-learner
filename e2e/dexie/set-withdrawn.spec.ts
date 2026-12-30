/**
 * A set its source no longer offers keeps everything a learner has in it
 * (#4148, #4357 wave 5). Dexie build, no backend.
 *
 * The source lists the set, the learner plays it, then the source drops it
 * from its manifest and its files answer 404. The set stays, opens and
 * plays from the device, and a backup brings it back on an empty browser.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import {
  SET_ID,
  SET_TITLE,
  cachedVersion,
  connectSource,
  freeText,
  openMyContent,
  playAllWrong,
  readTable,
  reviewRows,
  serveSet,
} from "../helpers/versioned-set";

const notice = (page: Page) =>
  page.locator(".Toastify__toast--info", { hasText: SET_TITLE });

/** What the learner did in the set's lesson. */
async function lessonProgress(page: Page): Promise<unknown[]> {
  return (await readTable(page, "lessonProgress"))
    .filter((row) => row.set_id === SET_ID)
    .map(({ lesson_filename, status }) => ({ lesson_filename, status }));
}

/** Leave the learner in place and empty every other table. */
async function wipeContentAndProgress(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("adaptive-learner");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const stores = [...db.objectStoreNames].filter(
      (name) => name !== "users" && name !== "userSettings",
    );
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, "readwrite");
      for (const store of stores) tx.objectStore(store).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
}

test("TC-1045, TC-1048: a withdrawn set stays playable with its progress, and a backup brings it back", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  // Without the file picker the backup is a plain download.
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  const publish = await serveSet(page, {
    version: "1.0.0",
    exercises: [freeText("e1", "hallo", "bonjour")],
  });
  await connectSource(page);
  await playAllWrong(page);
  const progress = [{ lesson_filename: "01.json", status: "completed" }];
  // The summary is on the screen a moment before the status is stored.
  await expect.poll(() => lessonProgress(page)).toEqual(progress);
  const rows = await reviewRows(page);
  expect(rows).toHaveLength(1);

  publish({ version: "1.0.0", exercises: null });
  await openMyContent(page);
  await expect(notice(page)).toHaveCount(1);
  expect(await reviewRows(page)).toEqual(rows);
  expect(await lessonProgress(page)).toEqual(progress);

  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("backup-export").click(),
  ]);
  const buffer = readFileSync(await download.path());
  await wipeContentAndProgress(page);
  await page.goto("/settings?tab=data");
  expect(await cachedVersion(page)).toBeNull();
  expect(await reviewRows(page)).toEqual([]);
  await page.getByTestId("backup-file-input").setInputFiles({
    name: download.suggestedFilename(),
    mimeType: "application/zip",
    buffer,
  });
  await page.getByTestId("backup-confirm").click();
  await expect(page.getByTestId("backup-summary")).toBeVisible({
    timeout: 15_000,
  });

  await openMyContent(page);
  await expect(notice(page)).toHaveCount(0);
  expect(await cachedVersion(page)).toBe("1.0.0");
  expect(await reviewRows(page)).toEqual(rows);
  expect(await lessonProgress(page)).toEqual(progress);
  // Its files are gone at the source, so this lesson can only be the device's.
  await page.getByTestId(`content-set-${SET_ID}-open`).click();
  await page.getByTestId("lesson-summary-repeat").click();
  await expect(page.getByTestId("free-text-input")).toBeEditable();
  expect(pageErrors).toEqual([]);
});
