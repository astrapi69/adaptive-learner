/**
 * Deleting one or several lessons of an own set (#2064, #2065; #4357 wave 5).
 * Dexie build, no backend. The set is imported from a ZIP file, lessons are
 * played, and what is left is read in the list and in the browser database.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { completeOnboarding } from "../helpers/onboarding";
import {
  OWN_SET,
  importOwnSet,
  learnerData,
  lessonControl,
  lessonLink,
  lessonRows,
  openManage,
  playWrong,
} from "../helpers/own-set";
import { readTable } from "../helpers/versioned-set";

const titles = (...ids: string[]) => ids.map((id) => `Lektion ${id}`);
const pageErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors.length = 0;
  page.on("pageerror", (error) => pageErrors.push(error.message));
  // Without the file picker the backup is a plain download.
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  await completeOnboarding(page, { migrationOffer: "none" });
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

/** Tick the given lessons in select mode and open the question. */
async function askToDelete(page: Page, ids: string[]): Promise<void> {
  await page.getByTestId(`set-lessons-select-toggle-${OWN_SET}`).click();
  for (const id of ids) await lessonControl(page, "select", id).check();
  await page.getByTestId(`set-lessons-bulk-delete-${OWN_SET}`).click();
  await expect(page.getByTestId("bulk-delete-lessons-modal")).toBeVisible();
}

/** The set is not stored any more and not listed after a reload. */
async function expectSetGone(page: Page): Promise<void> {
  const stored = async () =>
    (await readTable(page, "contentSets")).some(
      (row) => row.set_id === OWN_SET,
    );
  await expect.poll(stored).toBe(false);
  await page.goto("/content?tab=import");
  await expect(page.getByTestId("import-actions-panel")).toBeVisible();
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toHaveCount(0);
}

async function expectPlayable(page: Page, id: string): Promise<void> {
  await page.goto(lessonLink(id));
  await expect(page.getByTestId("lesson-header-title")).toContainText(
    `Lektion ${id}`,
  );
}

async function exportBackup(page: Page) {
  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("backup-export").click(),
  ]);
  return {
    name: download.suggestedFilename(),
    mimeType: "application/zip",
    buffer: readFileSync(await download.path()),
  };
}

async function importBackup(
  page: Page,
  file: Awaited<ReturnType<typeof exportBackup>>,
): Promise<void> {
  await page.goto("/settings?tab=data");
  await page.getByTestId("backup-file-input").setInputFiles(file);
  await page.getByTestId("backup-confirm").click();
  await expect(page.getByTestId("backup-summary")).toBeVisible({
    timeout: 15_000,
  });
}

test("TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await importOwnSet(page, ["01", "02", "03"]);
  for (const id of ["01", "02", "03"]) {
    await expect(lessonControl(page, "play", id)).toBeEnabled();
    await expect(lessonControl(page, "delete", id)).toBeEnabled();
  }
  await playWrong(page, "01");
  await playWrong(page, "02");
  const before = await learnerData(page);
  expect(before.progress).toEqual(["01.json completed", "02.json completed"]);
  expect(before.reviews).toEqual(["ex-01", "ex-02"]);
  const backup = await exportBackup(page);

  await openManage(page);
  const modal = page.getByTestId("delete-lesson-from-set-modal");
  const confirm = page.getByTestId("delete-lesson-from-set-confirm");
  await lessonControl(page, "delete", "02").click();
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await lessonControl(page, "delete", "02").click();
  await page.getByTestId("delete-lesson-from-set-cancel").click();
  await expect(modal).toHaveCount(0);
  await expect(lessonRows(page)).toHaveText(titles("01", "02", "03"));

  await lessonControl(page, "delete", "02").click();
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(modal).toHaveCount(0);
  await expect(lessonRows(page)).toHaveText(titles("01", "03"));
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toContainText(
    /2 Lektionen/,
  );
  expect(await learnerData(page)).toEqual(before);

  await openManage(page);
  await expect(lessonRows(page)).toHaveText(titles("01", "03"));
  await expectPlayable(page, "03");

  await importBackup(page, backup);
  await openManage(page);
  await expect(lessonRows(page)).toHaveText(titles("01", "02", "03"));
  expect(await learnerData(page)).toEqual(before);
  await expectPlayable(page, "02");
});

test("TC-0696: a set with one lesson left is deleted as a whole", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"]);
  await lessonControl(page, "delete", "01").click();
  await page.getByTestId("delete-lesson-from-set-confirm").click();
  // With one lesson the set has nothing to manage any more.
  await expect(page.getByTestId(`set-lessons-${OWN_SET}`)).toHaveCount(0);
  await page.getByTestId(`my-lesson-${OWN_SET}-delete`).click();
  await page.getByTestId("my-lesson-delete-confirm").click();
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toHaveCount(0);
  await expectSetGone(page);
});

test("TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await importOwnSet(page, ["01", "02", "03", "04"]);
  await playWrong(page, "02");
  await playWrong(page, "04");
  const before = await learnerData(page);
  expect(before.reviews).toEqual(["ex-02", "ex-04"]);
  const backup = await exportBackup(page);

  // An order of the learner's own, so "keeps its order" is not the default.
  await openManage(page);
  await lessonControl(page, "up", "04").click();
  await lessonControl(page, "up", "04").click();
  await lessonControl(page, "up", "04").click();
  await expect(lessonRows(page)).toHaveText(titles("04", "01", "02", "03"));

  await page.getByTestId(`set-lessons-select-toggle-${OWN_SET}`).click();
  const bar = page.getByTestId(`set-lessons-bulk-bar-${OWN_SET}`);
  const boxes = lessonRows(page).getByRole("checkbox");
  await expect(lessonRows(page).getByRole("button")).toHaveCount(0);
  for (const id of ["01", "02", "03", "04"]) {
    await expect(lessonControl(page, "select", id)).toHaveAccessibleName(
      new RegExp(`Lektion ${id}`),
    );
  }
  await expect(bar).toContainText("0 ausgewählt");
  const all = page.getByTestId(`set-lessons-select-all-${OWN_SET}`);
  await all.click();
  await expect(bar).toContainText("4 ausgewählt");
  for (const box of await boxes.all()) await expect(box).toBeChecked();
  await all.click();
  await expect(bar).toContainText("0 ausgewählt");
  for (const box of await boxes.all()) await expect(box).not.toBeChecked();
  await page.getByTestId(`set-lessons-select-cancel-${OWN_SET}`).click();

  const modal = page.getByTestId("bulk-delete-lessons-modal");
  const confirm = page.getByTestId("bulk-delete-lessons-confirm");
  await askToDelete(page, ["02", "03"]);
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await page.getByTestId(`set-lessons-bulk-delete-${OWN_SET}`).click();
  await page.getByTestId("bulk-delete-lessons-cancel").click();
  await expect(modal).toHaveCount(0);
  await expect(lessonRows(page)).toHaveCount(4);

  await page.getByTestId(`set-lessons-bulk-delete-${OWN_SET}`).click();
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(modal).toHaveCount(0);
  await expect(lessonRows(page)).toHaveText(titles("04", "01"));
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toContainText(
    /2 Lektionen/,
  );
  expect(await learnerData(page)).toEqual(before);
  await openManage(page);
  await expect(lessonRows(page)).toHaveText(titles("04", "01"));
  await expectPlayable(page, "01");

  await importBackup(page, backup);
  await openManage(page);
  await expect(lessonRows(page)).toHaveCount(4);
  await expectPlayable(page, "02");
  await expectPlayable(page, "03");
});

test("TC-0709: ticking every lesson says first that the whole set goes", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02", "03"]);
  await askToDelete(page, ["01", "02"]);
  const modal = page.getByTestId("bulk-delete-lessons-modal");
  await expect(modal).not.toContainText("wird das gesamte Set gelöscht");
  await page.getByTestId("bulk-delete-lessons-cancel").click();
  await lessonControl(page, "select", "03").check();
  await page.getByTestId(`set-lessons-bulk-delete-${OWN_SET}`).click();
  await expect(modal).toContainText("wird das gesamte Set gelöscht");
  await page.getByTestId("bulk-delete-lessons-confirm").click();
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toHaveCount(0);
  await expectSetGone(page);
});

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

  test("TC-0713: select mode and the question work with a finger, nothing overflows", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02", "03"]);
    await page.getByTestId(`set-lessons-select-toggle-${OWN_SET}`).tap();
    await lessonControl(page, "select", "01").tap();
    await lessonControl(page, "select", "03").tap();
    const bar = page.getByTestId(`set-lessons-bulk-bar-${OWN_SET}`);
    await expect(bar).toContainText("2 ausgewählt");
    for (const button of await bar.getByRole("button").all()) {
      const box = (await button.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }
    const wider = await page.evaluate(() => {
      const root = document.getElementById("root")!;
      return root.scrollWidth - root.clientWidth;
    });
    expect(wider).toBe(0);
    await page.getByTestId(`set-lessons-bulk-delete-${OWN_SET}`).tap();
    const confirm = page.getByTestId("bulk-delete-lessons-confirm");
    await expect(confirm).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByTestId("bulk-delete-lessons-cancel"),
    ).toBeInViewport({ ratio: 1 });
    await confirm.tap();
    await expect(page.getByTestId(`set-lessons-${OWN_SET}`)).toHaveCount(0);
    await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toBeVisible();
  });
});
