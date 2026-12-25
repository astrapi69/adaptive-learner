/**
 * Retention at due reviews on the statistics page (#4255).
 *
 * Dexie build, NO backend. Plays the control lesson twice through the real
 * UI, four days apart on the page clock: after the first run nothing was due,
 * after the second every element was (3 days after a correct answer), and
 * one of the ten was answered wrong.
 */

import {expect, test} from "@playwright/test";

import {CORRECT, openLesson, playRun, type AnswerPlan} from "../helpers/control-lesson";

const DAY = 86_400_000;
const ALL_CORRECT: AnswerPlan = Object.fromEntries(
    Object.entries(CORRECT).map(([id, answer]) => [id, [answer]]),
);

test.use({serviceWorkers: "block", hasTouch: true});

test("counts the due answers of a lesson played again four days later", async ({page}) => {
    const start = Date.now();
    await page.clock.setSystemTime(start);
    await openLesson(page, "practice");
    const lessonUrl = page.url();
    await playRun(page, ALL_CORRECT, false);
    await page.goto("/statistics");
    await expect(page.getByTestId("statistics-retention-empty")).toBeVisible({timeout: 15_000});

    await page.clock.setSystemTime(start + 4 * DAY);
    await page.goto(lessonUrl);
    // A finished lesson reopens on its last step; the summary offers the replay.
    await page.getByTestId("lesson-next").click();
    await page.getByTestId("lesson-summary-repeat").click();
    await expect(page.getByTestId("lesson-summary")).toHaveCount(0);
    await playRun(page, {...ALL_CORRECT, e1: ["Lyon", CORRECT.e1]}, false);
    await page.goto("/statistics");
    await expect(page.getByTestId("statistics-retention-percent")).toHaveText("90%", {timeout: 15_000});
    await expect(page.getByTestId("statistics-retention-detail")).toContainText(/\b9\b.*\b10\b/);
});
