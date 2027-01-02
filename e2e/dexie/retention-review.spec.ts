/**
 * The share remembered at due reviews: nothing due after an immediate second
 * run, measured through the review session four days later, and the same
 * numbers after a backup came back (#4255, #4357 wave 5).
 *
 * Dexie build, no backend; the set comes from a repository the test serves,
 * the days pass on the page clock.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import {
  connectSource,
  freeText,
  openMyContent,
  readTable,
  serveSet,
  SET_ID,
} from "../helpers/versioned-set";

const DAY = 86_400_000;
const ANSWERS: Record<string, string> = {
  hallo: "bonjour",
  Haus: "maison",
  Hund: "chien",
};
const SET = {
  version: "1.0.0",
  exercises: Object.entries(ANSWERS).map(([prompt, answer]) =>
    freeText(prompt.toLowerCase(), prompt, answer),
  ),
};

test.use({ serviceWorkers: "block" });

/** The right answer to the question on the screen. */
async function rightAnswer(page: Page): Promise<string> {
  await expect(by(page, "free-text-input")).toBeEditable();
  const text = await page.getByRole("main").innerText();
  const prompt = Object.keys(ANSWERS).find((word) => text.includes(word));
  expect(prompt, "a known question is on the screen").toBeDefined();
  return ANSWERS[prompt!];
}

/** Press a button of the step's footer; lesson and review name them alike. */
const press = (page: Page, name: RegExp) =>
  page
    .getByRole("navigation", { name: "Schritt-Navigation" })
    .getByRole("button", { name })
    .click();
const CHECK = /^Prüfen/;
const GO_ON = /^(Weiter|Lektion abschließen|Lektion beenden)/;

const check = async (page: Page, answer: string) => {
  await by(page, "free-text-input").fill(answer);
  await press(page, CHECK);
  await press(page, GO_ON);
};

/** Play the lesson that is open; the named questions are answered wrong. */
async function playThrough(
  page: Page,
  wrong: string[],
  attempt = 1,
): Promise<void> {
  for (const [prompt, answer] of Object.entries(ANSWERS)) {
    await expect(page.getByRole("main")).toContainText(prompt);
    await check(page, wrong.includes(prompt) ? "x" : answer);
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
  // The summary is on the screen a moment before the run is stored.
  await expect
    .poll(async () => (await readTable(page, "lessonProgress"))[0]?.attempts)
    .toBe(attempt);
}

const expectNothingMeasured = async (page: Page) => {
  await page.goto("/statistics");
  await expect(by(page, "statistics-retention-empty")).toBeVisible();
  await expect(by(page, "statistics-retention-note")).toContainText(
    /^Näherung:/,
  );
  await expect(by(page, "statistics-retention-percent")).toHaveCount(0);
};

/** The three numbers of the card. */
const numbers = (page: Page) =>
  Promise.all(
    ["percent", "detail", "per-hour"].map((part) =>
      by(page, `statistics-retention-${part}`).innerText(),
    ),
  );

test.beforeEach(async ({ page }) => {
  await serveSet(page, SET);
  await connectSource(page);
});

test("TC-1059: nothing is measured before a review was due, also after a second run at once", async ({
  page,
}) => {
  await expectNothingMeasured(page);
  await openMyContent(page);
  await by(page, `content-set-${SET_ID}-open`).click();
  await playThrough(page, []);
  await expectNothingMeasured(page);
  await openMyContent(page);
  await by(page, `content-set-${SET_ID}-open`).click();
  await by(page, "lesson-summary-repeat").click();
  await playThrough(page, [], 2);
  await expectNothingMeasured(page);
});

test("TC-1060, TC-1061: the review session measures the share, and a backup brings back the same numbers", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  const start = Date.now();
  await page.clock.install({ time: start });
  await openMyContent(page);
  await by(page, `content-set-${SET_ID}-open`).click();
  await playThrough(page, ["hallo", "Haus"]);

  const due = start + 4 * DAY;
  await page.clock.setSystemTime(due);
  await page.goto("/dashboard");
  await expect(by(page, "nav-reviews-badge")).toContainText("2");
  await expect(by(page, "review-queue-total")).toHaveText("2");
  await by(page, "review-queue-start").click();

  const first = await rightAnswer(page);
  await by(page, "free-text-input").fill(first);
  await page.clock.fastForward(60_000);
  await press(page, CHECK);
  await press(page, GO_ON);
  await expect(by(page, "free-text-input")).toHaveValue("");
  await page.getByRole("button", { name: /Tipp/ }).click();
  await check(page, await rightAnswer(page));
  await expect(page.getByText("2 von 2")).toBeVisible();

  await page.goto("/statistics");
  await expect(by(page, "statistics-retention-percent")).toHaveText("50%");
  await expect(by(page, "statistics-retention-detail")).toContainText(
    "1 von 2",
  );
  await expect(by(page, "statistics-retention-note")).toContainText(
    /^Gemessen:/,
  );
  const measured = await numbers(page);
  const perHour = Number(measured[2].match(/[\d.,]+/)![0].replace(",", "."));
  expect(perHour).toBeGreaterThan(0);
  expect(perHour).toBeLessThanOrEqual(60);

  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    by(page, "backup-export").click(),
  ]);
  const emptied = await browser.newContext({
    baseURL,
    locale: "de-DE",
    serviceWorkers: "block",
  });
  const fresh = await emptied.newPage();
  await fresh.clock.setSystemTime(due + 120_000);
  await serveSet(fresh, SET);
  await fresh.goto("/onboarding");
  await by(fresh, "onboarding-restore-input").setInputFiles({
    name: download.suggestedFilename(),
    mimeType: "application/zip",
    buffer: readFileSync(await download.path()),
  });
  await fresh.waitForURL("**/dashboard");
  await fresh.goto("/statistics");
  await expect(by(fresh, "statistics-retention-percent")).toBeVisible();
  expect(await numbers(fresh)).toEqual(measured);
  await emptied.close();
});
