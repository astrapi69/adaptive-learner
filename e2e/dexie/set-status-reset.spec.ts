/**
 * The status of a downloaded set, its review after the last lesson, and
 * "Repeat all" on the learning path (#4357 wave 5).
 *
 * Dexie build, no backend; the set comes from a repository the test serves.
 */

import { expect, test, type Page } from "@playwright/test";

import { by, prefer, settledXp } from "../helpers/game-lesson";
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

/** Expect the set in "My content" under the filter of one status only. */
async function expectStatus(page: Page, status: string): Promise<void> {
  const other = status === "completed" ? "active" : "completed";
  await filterBy(page, other);
  await expect(by(page, `content-set-${SET_ID}`)).toHaveCount(0);
  await filterBy(page, status);
  await expect(by(page, `content-set-${SET_ID}`)).toBeVisible();
}

/** Pick one entry of the status filter. */
async function filterBy(page: Page, status: string): Promise<void> {
  await by(page, "content-status-filter").click();
  await by(page, `content-status-filter-${status}`).click();
  await page.keyboard.press("Escape");
}

/** Pick a status in the set's menu. */
async function setStatus(page: Page, next: string): Promise<void> {
  await by(page, `set-actions-${SET_ID}`).click();
  await by(page, `set-action-${SET_ID}-${next}`).click();
}

/** Play the one lesson of the set wrong and wait until it is stored. */
async function playSet(page: Page): Promise<void> {
  await playAllWrong(page);
  await expect
    .poll(async () => (await readTable(page, "lessonProgress"))[0]?.status)
    .toBe("completed");
}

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

test("TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app", async ({
  page,
}) => {
  await openMyContent(page);
  for (const next of ["deferred", "completed", "active", "deferred"]) {
    await setStatus(page, next);
    await expectStatus(page, next);

    await by(page, "nav-dashboard").click();
    await expect(by(page, "dashboard")).toBeVisible();
    await by(page, "nav-content").click();
    await by(page, "content-tab-my").click();
    await expectStatus(page, next);

    await by(page, "nav-dashboard").click();
    await expect(by(page, "dashboard")).toBeVisible();
    await page.goBack();
    await expectStatus(page, next);
  }
  const fresh = await page.context().newPage();
  await page.close();
  await fresh.goto("/content?tab=my");
  await expectStatus(fresh, "deferred");
});

test("TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on", async ({
  page,
}) => {
  await prefer(page, { "lesson.summary_sections": '{"next_steps":true}' });
  await playSet(page);
  const review = by(page, "next-step-cta-set-summary");
  await expect(
    by(page, "next-step-card-complete").getByRole("link"),
  ).toHaveText(["Auswertung ansehen", "Set ansehen"]);
  await review.click();
  await expect(by(page, "set-summary-total-errors")).toContainText("2");
  await expect(by(page, "set-summary-mastered")).toContainText("0%");
  await expect(by(page, "set-summary-open")).toContainText("2");
  await expect(by(page, "set-summary-time")).toContainText("Lernzeit");
  await expect(by(page, "set-summary-by-lesson")).toContainText(
    /Greetings.*2 Fehler/s,
  );
  await expect(by(page, "set-summary-by-type")).toContainText("Wortschatz: 2");
  const weak = by(page, "set-summary-weak-areas").getByRole("listitem");
  await expect(weak).toHaveCount(2);
  for (const word of ["bonjour", "maison"]) {
    await expect(weak.filter({ hasText: word })).toContainText("zzzzz");
  }

  await by(page, "set-summary-practice").click();
  await expect(page).toHaveURL(new RegExp(`/review/${SET_ID}`));
  await page.goBack();
  await by(page, "set-summary-back").click();
  await expect(page).toHaveURL(new RegExp(`/content/set/${SET_ID}$`));
});

test("TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes", async ({
  page,
}) => {
  // A mission, drawn by chance, would pay XP later on.
  await prefer(page, { "missions.enabled": "false" });
  await playSet(page);
  const xp = await settledXp(page, 0);
  const badges = await readTable(page, "userBadges");
  await openMyContent(page);
  await setStatus(page, "completed");

  await page.goto("/learning-path");
  await by(page, "learning-path-filter-all").click();
  await by(page, "set-toggle-otherdemo").click();
  await expect(by(page, "set-detail-otherdemo")).toBeVisible();
  await expect(by(page, "set-reset-results-otherdemo")).toHaveCount(0);
  await by(page, `set-toggle-${SET_ID}`).click();
  await expect(by(page, `set-error-replay-${SET_ID}`)).toBeVisible();
  await by(page, `set-reset-results-${SET_ID}`).click();
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await expect(dialog).toContainText("Alle Ergebnisse zurücksetzen?");
  for (const text of [
    `„${SET_TITLE}“`,
    "Punktzahl, Sterne und Lernzeit von 1 Lektionen",
    "die Fehler des bisherigen Durchgangs bleiben als Verlauf erhalten",
    "XP und Abzeichen bleiben unverändert",
    "Bisheriger Schnitt: 0 %",
  ]) {
    await expect(dialog).toContainText(text);
  }

  await by(page, "reset-set-results-confirm-confirm").click();
  await expect(page.locator(".Toastify__toast").first()).toContainText(
    "Ergebnisse zurückgesetzt",
  );
  await expect(page).toHaveURL(new RegExp(`${SET_ID}/01\\.json$`));
  await expect(by(page, "free-text-input")).toHaveValue("");
  expect(await readTable(page, "elementErrors")).toHaveLength(2);
  await by(page, "free-text-input").fill("bonjour");
  await by(page, "lesson-check").click();
  // The answer is on the screen a moment before it is stored.
  await expect
    .poll(async () => (await readTable(page, "lessonProgress"))[0]?.score_total)
    .toBe(1);

  await page.goto("/learning-path");
  await by(page, "learning-path-filter-all").click();
  await expect(by(page, `set-percent-${SET_ID}`)).toHaveText("0%");
  await by(page, `set-toggle-${SET_ID}`).click();
  await expect(by(page, `set-detail-${SET_ID}`)).toContainText("Greetings");
  await expect(by(page, `set-error-replay-${SET_ID}`)).toHaveCount(0);

  // "Active" is the filter the page opens with.
  await openMyContent(page);
  await expectStatus(page, "active");
  await page.goto("/dashboard");
  await expect(by(page, `continue-learning-resume-${SET_ID}`)).toBeVisible();
  await expect(by(page, `continue-learning-badge-${SET_ID}`)).toHaveCount(0);

  const rows = await readTable(page, "userXp");
  expect(rows.map((row) => row.total_xp)).toEqual([xp]);
  expect(await readTable(page, "userBadges")).toEqual(badges);
});

test("TC-0501, TC-0502: the lesson size and the time for paused lessons keep their value", async ({
  page,
}) => {
  await page.goto("/settings?tab=data");
  const size = by(page, "settings-max-lesson-size-input");
  const days = by(page, "settings-paused-retention-select");
  await size.fill("15");
  await size.blur();
  await days.selectOption("60");
  await page.reload();
  await expect(size).toHaveValue("15");
  await expect(days).toHaveValue("60");
});

for (const [width, height] of [
  [375, 667],
  [1366, 650],
]) {
  test(`#4462: the menu of the last set is inside a window of ${width}x${height}`, async ({
    page,
  }) => {
    await openMyContent(page);
    await setStatus(page, "deferred");
    await filterBy(page, "deferred");
    await expect(by(page, `content-set-${SET_ID}`)).toBeVisible();
    await page.setViewportSize({ width, height });
    await by(page, `set-actions-${SET_ID}`).click();
    const items = page.getByRole("menuitem");
    await expect(items).toHaveCount(4);
    for (const item of await items.all()) {
      await expect(item).toBeInViewport({ ratio: 1 });
    }
    // 8 px from the edge, give or take the rounding of its width.
    const menu = by(page, `set-actions-menu-${SET_ID}`);
    await expect
      .poll(async () => (await menu.boundingBox())?.x)
      .toBeGreaterThanOrEqual(7);
    await by(page, `set-action-${SET_ID}-active`).click();
    await expectStatus(page, "active");
  });
}
