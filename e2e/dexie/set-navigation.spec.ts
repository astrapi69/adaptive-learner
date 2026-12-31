/**
 * Moving around inside a set (#2793, #2811; #4357 wave 5): the position in
 * the lesson, the steps to the neighbours, the set page with its lesson list
 * and the way back to it. Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import { completeOnboarding } from "../helpers/onboarding";
import {
  OWN_SET,
  importOwnSet,
  learnerData,
  lessonLink,
} from "../helpers/own-set";

const SET_PAGE = `/content/set/${OWN_SET}`;
const title = (page: Page) => page.getByTestId("lesson-header-title");
const row = (page: Page, n: number) => page.getByTestId(`set-lesson-${n}`);
const progress = (page: Page) => page.getByTestId("set-lesson-progress");

/** Answer the lesson's one exercise and finish it. */
async function finish(page: Page, id: string, answer: string): Promise<void> {
  await page.getByTestId("free-text-input").fill(answer);
  await page.getByTestId("lesson-check").click();
  await page.getByTestId("lesson-next").click();
  await expect(page.getByTestId("lesson-summary")).toBeVisible();
  // The summary is on the screen a moment before the status is stored.
  await expect
    .poll(async () => (await learnerData(page)).progress)
    .toContain(`${id}.json completed`);
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page, { migrationOffer: "none" });
});

test("TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02", "03"]);
  await page.goto(lessonLink("02"));
  const position = page.getByTestId("lesson-position");
  await expect(position).toHaveText("Lektion 2 von 3");

  await page.getByTestId("lesson-nav-previous").click();
  await expect(title(page)).toHaveText("Lektion 01");
  await expect(position).toHaveText("Lektion 1 von 3");
  await page.getByTestId("lesson-nav-next").click();
  await expect(title(page)).toHaveText("Lektion 02");
  await page.getByTestId("lesson-nav-next").click();
  await expect(title(page)).toHaveText("Lektion 03");
  await expect(position).toHaveText("Lektion 3 von 3");

  await page.getByTestId("lesson-header-set-link").click();
  await expect(page).toHaveURL(new RegExp(`${SET_PAGE}$`));
  await expect(page.getByTestId("set-lesson-list")).toBeVisible();
});

test("TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02", "03", "04"]);
  await page.goto(SET_PAGE);
  for (const n of [1, 2, 3, 4]) {
    await expect(row(page, n)).toContainText(`Lektion 0${n}`);
  }
  await expect(progress(page)).toHaveText("0 von 4 Lektionen abgeschlossen");
  await expect(page.locator('[data-testid^="set-lesson-done-"]')).toHaveCount(
    0,
  );

  for (const [n, answer] of [
    [1, "bonjour"],
    [3, "zzzzz"],
  ] as const) {
    await row(page, n).click();
    await expect(title(page)).toHaveText(`Lektion 0${n}`);
    await finish(page, `0${n}`, answer);
    await page.goto(SET_PAGE);
  }
  await expect(progress(page)).toHaveText("2 von 4 Lektionen abgeschlossen");
  await expect(page.getByTestId("set-lesson-done-01.json")).toContainText(
    "1 / 1",
  );
  await expect(page.getByTestId("set-lesson-done-03.json")).toContainText(
    "0 / 1",
  );
  await expect(page.locator('[data-testid^="set-lesson-done-"]')).toHaveCount(
    2,
  );
  await expect(page.getByTestId("set-lesson-current")).toHaveCount(1);
  await expect(row(page, 2)).toContainText("Hier weitermachen");

  // A lesson far back stays reachable, not only the next one.
  await row(page, 1).click();
  await expect(title(page)).toHaveText("Lektion 01");
});

test("TC-0560: leaving the summary leads to the set page, with the lesson marked as done", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"]);
  await page.goto(lessonLink("02"));
  await finish(page, "02", "bonjour");
  await page.getByTestId("lesson-summary-exit").click();
  await expect(page).toHaveURL(new RegExp(`${SET_PAGE}$`));
  await expect(page.getByTestId("set-lesson-done-02.json")).toBeVisible();
  await expect(page.getByTestId("set-lesson-done-01.json")).toHaveCount(0);
});

for (const [name, clicks] of [
  ["pausing", ["lesson-exit-pause"]],
  ["abandoning", ["lesson-exit-abandon", "lesson-exit-confirm-ok"]],
] as const) {
  test(`TC-0559: ${name} a lesson leads to the set page (#4432)`, async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"]);
    await page.goto(lessonLink("01"));
    await page.getByTestId("free-text-input").fill("bonjour");
    await page.getByTestId("lesson-check").click();
    await page.getByTestId("lesson-pause-btn").click();
    for (const id of clicks) await page.getByTestId(id).click();
    await expect(page).toHaveURL(new RegExp(`${SET_PAGE}$`));
    await expect(progress(page)).toHaveText("0 von 2 Lektionen abgeschlossen");
  });
}
