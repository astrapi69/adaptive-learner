/**
 * Review cards from before the Japanese and Chinese correction get their
 * lesson back (#2161, #4357 wave 5). Dexie build, no backend.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { readAlb } from "../helpers/alb";
import {
  JA,
  ZH,
  activeCards,
  cards,
  firstText,
  learnCorrectedSets,
  seedCards,
} from "../helpers/corrected-sets";
import { readTable } from "../helpers/versioned-set";

test.use({ serviceWorkers: "block" });
test.setTimeout(90_000);

const HELLO = "こんにちは (konnichiwa)";
const MORNING = "おはようございます (ohayou gozaimasu)";
const EVENING = "こんばんは (konbanwa)";
const MOTHER = "妈 (mā)";
const HEMP = "麻 (má)";
const FIRST_CARD = "ok x1";

const notice = (page: Page) => page.getByTestId("recovery-notice");
const setRow = (page: Page, id: string) =>
  page.getByTestId(`recovery-set-${id}`);
const toast = (page: Page, text: RegExp) =>
  page.locator(".Toastify__toast", { hasText: text });

/** Open the dashboard and wait until its review card has read the cards. */
async function openDashboard(page: Page): Promise<void> {
  await page.goto("/dashboard");
  await expect(page.getByTestId("dashboard")).toBeVisible({ timeout: 15_000 });
  await page.waitForLoadState("networkidle");
}

test.beforeEach(async ({ page }) => {
  // Without the file picker a backup is a plain download.
  await page.addInitScript(() => {
    delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
});

test("TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card", async ({
  page,
}) => {
  await learnCorrectedSets(page);
  await openDashboard(page);
  await expect(notice(page)).toHaveCount(0);

  await seedCards(page, JA, [firstText(HELLO), firstText(MORNING)]);
  await seedCards(page, ZH, [firstText(MOTHER)], "id");
  await openDashboard(page);
  await expect(setRow(page, JA)).toContainText("Japanisch A1");
  await expect(setRow(page, JA)).toContainText(/2 betroffene/);
  await expect(setRow(page, ZH)).toContainText(/1 betroffene/);

  await page.getByTestId(`recovery-restore-${JA}`).click();
  await expect(toast(page, /^2 Wiederholungskarten/)).toBeVisible();
  await expect(setRow(page, JA)).toHaveCount(0);
  await expect(setRow(page, ZH)).toBeVisible();
  expect(await cards(page, JA)).toEqual(
    [FIRST_CARD, `${HELLO} x2`, `${MORNING} x3`].sort(),
  );
  expect(await cards(page, ZH)).toEqual(
    [FIRST_CARD, `${firstText(MOTHER)} x2`].sort(),
  );

  await openDashboard(page);
  await expect(setRow(page, ZH)).toBeVisible();
  await expect(setRow(page, JA)).toHaveCount(0);
});

test("TC-0669, TC-0675: a backup from before brings the old cards and the notice back", async ({
  page,
}) => {
  await learnCorrectedSets(page);
  await seedCards(page, JA, [firstText(HELLO)]);
  await openDashboard(page);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("recovery-notice-backup").click(),
  ]);
  const name = download.suggestedFilename();
  await expect(toast(page, /Sicherung gespeichert/)).toContainText(name);
  await page.getByTestId(`recovery-restore-${JA}`).click();
  await expect(notice(page)).toHaveCount(0);

  await page.goto("/settings?tab=data");
  const [fromSettings] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("backup-export").click(),
  ]);
  const offered = readAlb(await download.path());
  const usual = readAlb(await fromSettings.path());
  expect(name).toMatch(/\.alb$/);
  expect(offered.manifest.format).toBe(usual.manifest.format);
  // Both hold the same tables. They differ in the downloaded sets: this one
  // carries them, Settings by default only names them (#4145).
  const tables = (backup: typeof usual) =>
    Object.keys(backup.data.data as object).sort();
  expect(tables(offered)).toEqual(tables(usual));

  await page.getByTestId("backup-file-input").setInputFiles({
    name,
    mimeType: "application/zip",
    buffer: readFileSync(await download.path()),
  });
  await page.getByTestId("backup-confirm").click();
  await expect(page.getByTestId("backup-summary")).toBeVisible({
    timeout: 15_000,
  });
  expect(await cards(page, JA)).toContain(`${firstText(HELLO)} x2`);

  await openDashboard(page);
  await expect(setRow(page, JA)).toContainText(/1 betroffene/);
  await page.getByTestId(`recovery-restore-${JA}`).click();
  await expect(notice(page)).toHaveCount(0);
  await openDashboard(page);
  await expect(notice(page)).toHaveCount(0);
  expect(await activeCards(page, JA)).toEqual(
    [FIRST_CARD, `${HELLO} x2`].sort(),
  );
});

test("an item missed again after the correction keeps its new card, the old one is archived (#4424)", async ({
  page,
}) => {
  await learnCorrectedSets(page);
  await seedCards(page, JA, [firstText(HELLO), HELLO]);
  await openDashboard(page);
  await page.getByTestId(`recovery-restore-${JA}`).click();
  await expect(notice(page)).toHaveCount(0);
  await openDashboard(page);
  await expect(notice(page)).toHaveCount(0);
  expect(await activeCards(page, JA)).toEqual(
    [FIRST_CARD, `${HELLO} x3`].sort(),
  );
  expect(await cards(page, JA)).toContain(`${firstText(HELLO)} x2`);
});

test("TC-0672, TC-1076: cards the lesson no longer has are counted and left alone", async ({
  page,
}) => {
  await learnCorrectedSets(page, [HEMP, HELLO, MORNING]);
  await seedCards(page, ZH, [firstText(MOTHER), firstText(HEMP)]);
  await seedCards(page, JA, [firstText(HELLO)]);
  await openDashboard(page);
  await expect(setRow(page, ZH)).toContainText(/1 betroffene/);
  await page.getByTestId(`recovery-restore-${ZH}`).click();
  await expect(toast(page, /^1 Wiederholungskarte/)).toBeVisible();
  await expect(toast(page, /^1 Karte.* nicht neu verknüpft/)).toBeVisible();
  await expect(setRow(page, ZH)).toHaveCount(0);
  expect(await cards(page, ZH)).toEqual(
    [FIRST_CARD, `${MOTHER} x2`, `${firstText(HEMP)} x3`].sort(),
  );

  // Not one Japanese card fits any more: the notice only informs.
  await expect(notice(page)).toContainText(/passen nicht mehr/);
  await expect(setRow(page, JA)).toContainText("1");
  await expect(page.getByTestId(`recovery-restore-${JA}`)).toHaveCount(0);
  await expect(page.getByTestId(`recovery-restart-${JA}`)).toBeVisible();
  await page.getByTestId(`recovery-acknowledge-${JA}`).click();
  await expect(notice(page)).toHaveCount(0);
  await openDashboard(page);
  await expect(notice(page)).toHaveCount(0);

  await seedCards(page, JA, [firstText(HELLO), firstText(MORNING)]);
  await openDashboard(page);
  await expect(setRow(page, JA)).toContainText("2");
});

test("TC-0673: starting a set fresh asks first and touches only that set", async ({
  page,
}) => {
  await learnCorrectedSets(page);
  await seedCards(page, JA, [firstText(EVENING)]);
  await seedCards(page, ZH, [firstText(MOTHER)]);
  const progress = async (id: string) =>
    (await readTable(page, "lessonProgress")).filter((r) => r.set_id === id)
      .length;
  await expect.poll(() => progress(JA)).toBe(1);
  await openDashboard(page);

  await page.getByTestId(`recovery-restart-${JA}`).click();
  await page.getByTestId(`recovery-restart-cancel-${JA}`).click();
  expect(await cards(page, JA)).toHaveLength(2);

  await page.getByTestId(`recovery-restart-${JA}`).click();
  await page.getByTestId(`recovery-restart-confirm-${JA}`).click();
  await expect(setRow(page, JA)).toHaveCount(0);
  await expect(setRow(page, ZH)).toBeVisible();
  expect(await cards(page, JA)).toEqual([]);
  expect(await progress(JA)).toBe(0);
  expect(await cards(page, ZH)).toHaveLength(2);
  expect(await progress(ZH)).toBe(1);
});
