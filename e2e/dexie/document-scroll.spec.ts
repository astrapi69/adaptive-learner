/**
 * The page scrolls inside ``#root``, never the document itself (#4320).
 *
 * A visually hidden element without a positioned ancestor used to sit
 * outside ``#root``: it made the document taller than the window, and
 * focusing a hidden radio scrolled the locked document away for good.
 */

import { expect, test, type Page } from "@playwright/test";

import { declineDraftPrompt } from "../helpers";
import { createTestUser } from "../helpers/onboarding";

/** How far the document is scrolled, and how much taller than the window it is. */
function documentOffset(page: Page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement!;
    return { scrolled: doc.scrollTop, taller: doc.scrollHeight - innerHeight };
  });
}

const FIXED = { scrolled: 0, taller: 0 };

for (const width of [375, 1080]) {
  test.describe(`#4320 at ${width} px`, () => {
    test.use({ viewport: { width, height: 700 } });

    test("TC-1069: picking a theme leaves the page in place", async ({ page }) => {
      await createTestUser(page);
      await page.goto("/settings?tab=general");
      const theme = page.getByTestId("settings-theme-graphite");
      await theme.locator("xpath=..").click();
      await expect(theme).toBeChecked();
      expect(await documentOffset(page)).toEqual(FIXED);
    });

    test("TC-1069: switching the multiple-choice mode leaves the page in place", async ({
      page,
    }) => {
      await page.goto("/create-lesson");
      await expect(page.getByTestId("create-lesson-page")).toBeVisible({
        timeout: 15000,
      });
      await declineDraftPrompt(page);
      await page.getByTestId("create-lesson-title").fill("E2E scroll");
      await page.getByTestId("create-lesson-next").click();
      for (const word of ["a", "b", "c", "d"]) {
        await page.getByTestId("card-front-input").fill(word);
        await page.getByTestId("card-back-input").fill(`${word}${word}`);
        await page.getByTestId("card-add-button").click();
      }
      await page.getByTestId("create-lesson-next").click();
      await page.getByTestId("exercise-add").click();
      await page.getByTestId("exercise-add-type-multiple_choice").click();
      const multiple = page.locator(
        '[data-testid^="exercise-edit-mc-mode-multiple-"]',
      );
      await multiple.locator("xpath=..").click();
      await expect(multiple).toBeChecked();
      expect(await documentOffset(page)).toEqual(FIXED);
    });

    test("no main page makes the document taller than the window", async ({
      page,
    }) => {
      await createTestUser(page);
      for (const [route, ready] of [
        ["/dashboard", "dashboard"],
        ["/content?tab=my", "content-page"],
        ["/settings?tab=general", "settings-theme-picker"],
      ]) {
        await page.goto(route);
        await expect(page.getByTestId(ready)).toBeVisible({ timeout: 15000 });
        await expect.poll(() => documentOffset(page), route).toEqual(FIXED);
      }
    });
  });
}
