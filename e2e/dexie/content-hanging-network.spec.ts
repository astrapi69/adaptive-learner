/**
 * A connection that hangs: the requests to GitHub neither answer nor fail
 * (#4477). What the learner has downloaded stays within reach.
 *
 * Dexie build, no backend; the test serves the set itself until it cuts the
 * answers off.
 */

import { expect, test } from "@playwright/test";

import {
  connectSource,
  freeText,
  openMyContent,
  serveSet,
  SET_ID,
} from "../helpers/versioned-set";

test("a downloaded set shows and plays while GitHub never answers", async ({
  page,
}) => {
  await serveSet(page, {
    version: "1.0.0",
    exercises: [freeText("e1", "hallo", "bonjour")],
  });
  await connectSource(page);

  let held = 0;
  await page.route(/githubusercontent\.com|api\.github\.com/, () => {
    held += 1;
  });
  await openMyContent(page);
  expect(held).toBeGreaterThan(0);

  await page.getByTestId(`content-set-${SET_ID}-open`).click();
  await page.getByTestId("free-text-input").fill("bonjour");
  await page.getByTestId("lesson-check").click();
  await page.getByTestId("lesson-next").click();
  await expect(page.getByTestId("lesson-summary")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByTestId("continue-learning")).toBeVisible({
    timeout: 20_000,
  });
});
