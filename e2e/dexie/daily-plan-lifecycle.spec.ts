/**
 * The daily plan over a learner's days: it stays after a reload, follows a
 * deferred set, survives a backup and names the day's missions (#4357
 * wave 5, #3852). Dexie build, no backend; the set comes from a repository
 * the test serves. That both storage modes plan the same is pinned by
 * ``load-daily-plan.modes.test.ts``.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import {
  connectSource,
  freeText,
  openMyContent,
  serveSet,
  SET_ID,
} from "../helpers/versioned-set";

const SET = {
  version: "1.0.0",
  exercises: [
    freeText("a", "hallo", "bonjour"),
    freeText("b", "Haus", "maison"),
    freeText("c", "Hund", "chien"),
  ],
};
const plannedLesson = (page: Page) =>
  by(page, `daily-plan-packed-jane-versioned-demo-${SET_ID}-01-json`);

// Tall enough for the set's menu, which opens below its button.
test.use({ viewport: { width: 1280, height: 1000 } });

async function openDashboard(page: Page) {
  await page.goto("/dashboard");
  await expect(by(page, "dashboard")).toBeVisible();
}

/** Start the set's lesson and leave it after the first answer. */
async function pauseLesson(page: Page) {
  await openMyContent(page);
  await by(page, `content-set-${SET_ID}-open`).click();
  await by(page, "free-text-input").fill("bonjour");
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await page.locator("a.nav-brand").click();
  await expect(by(page, "paused-lessons-card")).toBeVisible();
}

async function switchPlanOn(page: Page) {
  await page.goto("/settings?tab=learning");
  await by(page, "settings-daily-plan-toggle").check();
}

test.beforeEach(async ({ page }) => {
  await serveSet(page, SET);
  await connectSource(page);
  await pauseLesson(page);
});

test("TC-1019, TC-1024: the switched-on plan stays after a reload and drops a deferred set", async ({
  page,
}) => {
  await switchPlanOn(page);
  await by(page, "settings-daily-goal-minutes-input").fill("20");
  await openDashboard(page);
  const card = by(page, "daily-plan-card");
  await expect(card).toContainText("0 von 20 Minuten genutzt (0%)");
  await expect(plannedLesson(page)).toHaveText(/Greetings/);
  await page.reload();
  await expect(card).toContainText("0 von 20 Minuten genutzt (0%)");
  await expect(plannedLesson(page)).toHaveCount(1);

  const setStatus = async (status: string, shownUnder: string) => {
    await page.goto("/content?tab=my");
    await by(page, "content-status-filter").click();
    await by(page, `content-status-filter-${shownUnder}`).click();
    await page.keyboard.press("Escape");
    await by(page, `set-actions-${SET_ID}`).click();
    await by(page, `set-action-${SET_ID}-${status}`).click();
    await expect(page.locator(".Toastify__toast").first()).toBeVisible();
  };
  await setStatus("deferred", "active");
  await openDashboard(page);
  await expect(card).toContainText("Noch nichts für heute geplant.");
  await setStatus("active", "deferred");
  await openDashboard(page);
  await expect(plannedLesson(page)).toHaveCount(1);
});

test("TC-1022, TC-1027: a backup brings the switch and the share of new material to an empty browser", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await switchPlanOn(page);
  await by(page, "settings-daily-plan-new-share").selectOption("75");
  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    by(page, "backup-export").click(),
  ]);

  const emptied = await browser.newContext({ baseURL, locale: "de-DE" });
  const fresh = await emptied.newPage();
  await serveSet(fresh, SET);
  await fresh.goto("/onboarding");
  await by(fresh, "onboarding-restore-input").setInputFiles({
    name: download.suggestedFilename(),
    mimeType: "application/zip",
    buffer: readFileSync(await download.path()),
  });
  await fresh.waitForURL("**/dashboard");
  await expect(by(fresh, "daily-plan-card")).toBeVisible();
  await expect(plannedLesson(fresh)).toHaveCount(1);
  await fresh.goto("/settings?tab=learning");
  await expect(by(fresh, "settings-daily-plan-toggle")).toBeChecked();
  await expect(by(fresh, "settings-daily-plan-new-share")).toHaveValue("75");
  await emptied.close();
});

test("TC-1028: on a new day the missions follow the plan", async ({ page }) => {
  await switchPlanOn(page);
  await by(page, "settings-daily-goal-minutes-input").fill("15");
  await page.clock.setFixedTime(Date.now() + 24 * 60 * 60 * 1000);
  await openDashboard(page);
  await expect(plannedLesson(page)).toHaveCount(1);
  await page.getByRole("tab", { name: "Missionen" }).click();
  await expect(by(page, "mission-complete-1-lesson")).toBeVisible();
  await expect(by(page, "mission-learn-15-minutes")).toBeVisible();
  await expect(
    by(page, "daily-missions").locator("[data-testid^=mission-progress-]"),
  ).toHaveCount(2);
});
