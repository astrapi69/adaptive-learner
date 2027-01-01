/**
 * The learning modes of a lesson played once each: the mistakes again and
 * without an end; and the time the summary names
 * (#4357 wave 5).
 *
 * Dexie build, no backend; the set is imported from a ZIP file the test
 * builds. Playwright's clock moves the time.
 */

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";
import {
  answer,
  by,
  lessonOf,
  play,
  prefer,
  WORDS,
} from "../helpers/game-lesson";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { readTable } from "../helpers/versioned-set";

test.beforeEach(async ({ page }) => {
  await createTestUser(page);
  await importOwnSet(page, ["01", "02"], () => lessonOf(3));
});

test("TC-0152: the mistakes again brings only the exercises answered wrong", async ({
  page,
}) => {
  await play(page, "01", "rwr");
  await by(page, "lesson-summary-detailed-toggle").click();
  await by(page, "lesson-correction-block-expand").click();
  await by(page, "lesson-correction-replay").click();
  await expect(by(page, "error-replay-page")).toBeVisible();
  await expect(by(page, "free-text-exercise")).toContainText("Wort 1");
  await by(page, "free-text-input").fill(WORDS[1]);
  await by(page, "error-replay-check").click();
  await by(page, "error-replay-next").click();
  await expect(by(page, "error-replay-summary-score")).toContainText("1/1");
});

test("TC-0155: endless goes on beyond the exercises of the set and counts along", async ({
  page,
}) => {
  await page.goto(`/endless-lesson/${OWN_SET}`);
  const stats = by(page, "endless-stat-line");
  const rounds = 9;
  for (let round = 1; round <= rounds; round++) {
    const text = await by(page, "free-text-exercise").innerText();
    const word = Number(/Wort (\d)/.exec(text)?.[1]);
    await by(page, "free-text-input").fill(round === 1 ? "zzzzz" : WORDS[word]);
    await by(page, "endless-check").click();
    await expect(stats).toContainText(
      new RegExp(`\\| ${round} .*\\| ${round - 1} `),
    );
    await by(page, "endless-next").click();
  }
  await expect(by(page, "free-text-exercise")).toBeVisible();
  await expect(by(page, "endless-summary")).toHaveCount(0);
});

test("TC-0963: the summary names the minutes of this run, the statistics keep the whole time", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(lessonLink("01"));
  await expect(by(page, "free-text-input")).toBeVisible();
  await page.clock.fastForward("12:00");
  await answer(page, 0, true);
  await by(page, "lesson-next").click();
  const spent = async () =>
    Number((await readTable(page, "lessonProgress"))[0]?.time_spent_seconds);
  await expect.poll(spent).toBeGreaterThanOrEqual(12 * 60);
  await page.goto("/dashboard");

  await page.goto(lessonLink("01"));
  await by(page, "lesson-resume-restart").click();
  await by(page, "lesson-resume-confirm-restart-action").click();
  // The restart empties the exercise, an answer typed before it included.
  await expect
    .poll(
      async () => (await readTable(page, "lessonProgress"))[0].run_time_seconds,
    )
    .toBe(0);
  await expect(by(page, "lesson-resume-confirm-restart-action")).toHaveCount(0);
  for (const step of [0, 1, 2]) {
    await answer(page, step, true);
    if (step === 1) await page.clock.fastForward("02:00");
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary-time")).toContainText("2 Min");
  await expect.poll(spent).toBeGreaterThanOrEqual(14 * 60);
});
