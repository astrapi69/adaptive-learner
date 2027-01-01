/**
 * Working through a finished set again, and editing a downloaded set as an
 * own copy (#4357 wave 5). Dexie build, no backend; the set comes from a
 * repository the test serves.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import {
  connectSource,
  freeText,
  openMyContent,
  playAllWrong,
  readTable,
  serveSet,
  SET_ID,
  SET_TITLE,
} from "../helpers/versioned-set";

const COPY_ID = `${SET_ID}-copy`;
const RUN_AGAIN = `set-action-${SET_ID}-restart`;

// Tall enough for the set's menu, which opens below its button.
test.use({ viewport: { width: 1280, height: 1000 } });

test.beforeEach(async ({ page }) => {
  await serveSet(page, {
    version: "1.0.0",
    exercises: [
      freeText("a", "hallo", "bonjour"),
      freeText("b", "Haus", "maison"),
    ],
  });
  await connectSource(page);
});

const menu = (page: Page) => by(page, `set-actions-${SET_ID}`).click();
const toast = (page: Page) => page.locator(".Toastify__toast");
const filterBy = async (page: Page, status: string) => {
  await by(page, "content-status-filter").click();
  await by(page, `content-status-filter-${status}`).click();
  await page.keyboard.press("Escape");
};
const runs = async (page: Page) =>
  (await readTable(page, "elementErrors"))
    .map((row) => `${row.run_id} ${row.exercise_id} ${row.error_count}`)
    .sort();

/** Empty these tables of the browser database. */
const wipe = (page: Page, tables: string[]) =>
  page.evaluate(
    (names) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const change = open.result.transaction(names, "readwrite");
          for (const name of names) change.objectStore(name).clear();
          change.onerror = () => reject(change.error);
          change.oncomplete = () => {
            open.result.close();
            resolve();
          };
        };
      }),
    tables,
  );

/** Mark the set finished and choose "work through again". */
async function askForNewRun(page: Page): Promise<void> {
  await openMyContent(page);
  for (const status of ["deferred", "completed"]) {
    await menu(page);
    await expect(by(page, RUN_AGAIN)).toHaveCount(0);
    await by(page, `set-action-${SET_ID}-${status}`).click();
    await filterBy(page, status);
  }
  await menu(page);
  await expect(by(page, RUN_AGAIN)).toHaveText("Erneut durcharbeiten");
  await by(page, RUN_AGAIN).click();
}

test("TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup", async ({
  page,
}) => {
  // Nobody can answer the browser's save dialog here.
  await page.addInitScript(() => {
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
  });
  await playAllWrong(page);
  await expect.poll(() => runs(page)).toEqual(["1 a 1", "1 b 1"]);
  await askForNewRun(page);
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await expect(dialog).toContainText(SET_TITLE);
  await expect(dialog).toContainText(/beginnt von vorne/);
  await expect(dialog).not.toContainText(/\d+ (Fehler|Lektion|Karte)/);

  await by(page, "restart-set-confirm-cancel").click();
  await expect(dialog).toHaveCount(0);
  await menu(page);
  await by(page, RUN_AGAIN).click();
  await by(page, "restart-set-confirm-confirm").click();
  await expect(toast(page).first()).toHaveText(
    /neuer Durchgang wurde gestartet/,
  );
  // "Active" is the filter the page opens with.
  await openMyContent(page);
  expect(await runs(page)).toEqual(["1 a 1", "1 b 1"]);

  const lesson = async () => {
    const [row] = await readTable(page, "lessonProgress");
    return { status: row.status, attempts: row.attempts };
  };
  expect(await lesson()).toEqual({ status: "abandoned", attempts: 1 });
  // The lesson opens on its first question, not on the old summary.
  await by(page, `content-set-${SET_ID}-open`).click();
  for (let step = 0; step < 2; step++) {
    await by(page, "free-text-input").fill("zzzzz");
    await by(page, "lesson-check").click();
    await by(page, "lesson-next").click();
  }
  await expect
    .poll(() => runs(page))
    .toEqual(["1 a 1", "1 b 1", "2 a 1", "2 b 1"]);
  await expect.poll(lesson).toEqual({ status: "completed", attempts: 2 });

  const stored = async () => [
    await runs(page),
    (await readTable(page, "setRuns"))
      .map((row) => `${row.run_id} ${Boolean(row.completed_at)}`)
      .sort(),
  ];
  const before = await stored();
  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    by(page, "backup-export").click(),
  ]);
  const backup = {
    name: download.suggestedFilename(),
    mimeType: "application/zip",
    buffer: readFileSync(await download.path()),
  };
  await wipe(page, ["elementErrors", "setRuns"]);
  expect(await stored()).toEqual([[], []]);
  await by(page, "backup-file-input").setInputFiles(backup);
  await by(page, "backup-confirm").click();
  await expect(by(page, "backup-summary")).toBeVisible();
  await expect.poll(stored).toEqual(before);
});

test("TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays", async ({
  page,
}) => {
  const sets = async () =>
    (await readTable(page, "contentSets")).map((row) => row.set_id).sort();
  await openMyContent(page);
  const before = await sets();
  await menu(page);
  const first = by(page, `set-actions-menu-${SET_ID}`)
    .getByRole("menuitem")
    .first();
  await expect(first).toHaveText("Als Kopie bearbeiten");
  await first.click();
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await expect(dialog).toContainText(/Original bleibt unverändert/);
  await expect(by(page, "edit-as-copy-progress-note")).toContainText(
    "Eine Kopie startet ohne Lernfortschritt",
  );
  await by(page, "edit-as-copy-confirm-cancel").click();
  await expect(dialog).toHaveCount(0);
  expect(await sets()).toEqual(before);

  await menu(page);
  await first.click();
  await by(page, "edit-as-copy-confirm-confirm").click();
  await expect(toast(page)).toHaveText([/Als eigene Kopie gespeichert/]);
  await expect(by(page, "create-lesson-page")).toBeVisible();
  await expect(by(page, "create-lesson-title")).toHaveValue("Greetings");
  await by(page, "create-lesson-next").click();
  await expect(page.locator("main")).toContainText("bonjour");

  await page.goto("/content?tab=import");
  await expect(by(page, `my-lesson-${COPY_ID}`)).toContainText(SET_TITLE);
  await openMyContent(page);
  await menu(page);
  await expect(by(page, `set-action-${SET_ID}-completed`)).toBeVisible();
});
