/**
 * Cloze with a word bank (``cloze_mode: "tiles"``, #3927) in a real lesson,
 * at phone, tablet and desktop width.
 *
 * Plays ``e2e/fixtures/cloze-tiles.lesson.json``, served as a content repo
 * through page.route: a pattern drill with worked examples, then a sentence
 * whose two blanks take the same word in different case.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";
import { currentStepTestId, waitForStepAdvance } from "./_step-flow";

const REPO = "e2e/cloze-tiles";
const LESSON = readFileSync(
  join(__dirname, "../fixtures/cloze-tiles.lesson.json"),
  "utf-8",
);
const ROOT_MANIFEST = `
schema_version: "1.18"
sets:
  - id: wohin-from-de
    title: "Wohin gehst du?"
    target_language: de
    source_language: de
    level: A1
    version: "1.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/wohin
`;

async function openDrill(page: Page) {
  await page.route(`**/raw.githubusercontent.com/${REPO}/main/**`, (route) => {
    const url = route.request().url();
    if (url.endsWith("/main/manifest.yaml")) {
      return route.fulfill({ status: 200, body: ROOT_MANIFEST });
    }
    if (url.endsWith("/sets/de/wohin/manifest.yaml")) {
      return route.fulfill({
        status: 200,
        body: 'metadata:\n  lessons:\n    - "01-wohin.json"\n',
      });
    }
    if (url.endsWith("/01-wohin.json")) {
      return route.fulfill({ status: 200, body: LESSON });
    }
    return route.fulfill({ status: 404, body: "" });
  });
  await createTestUser(page);
  await page.goto("/settings?tab=data");
  await page
    .getByTestId("content-repo-url")
    .fill(`https://github.com/${REPO}`);
  await page.getByTestId("content-repo-connect").click();
  await expect(page.getByTestId("content-repo-result")).toContainText(
    /passed|erfolgreich/i,
  );
  await page.goto("/content?tab=my");
  await page.getByTestId("content-set-wohin-from-de-open").click();
  await expect(page.getByTestId("cloze-tiles")).toBeVisible({
    timeout: 15000,
  });
}

const tile = (page: Page, word: string) =>
  page.getByTestId("cloze-bank").getByRole("button", { name: word, exact: true });

for (const width of [600, 800, 1080]) {
  test(`TC-1067: the word bank fills the blanks at ${width} px (#3927)`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await openDrill(page);
    await expect(page.getByText("Ich gehe heute ins Museum.")).toBeVisible();

    const box = await tile(page, "gehen").boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);

    // A wrong word goes back into the bank and the right one takes its place.
    await tile(page, "geht").click();
    await tile(page, "ins").click();
    await page.getByTestId("cloze-slot-0").click();
    await expect(page.getByTestId("lesson-check")).toBeDisabled();
    // By keyboard: the tile stays focused and Enter places it.
    await tile(page, "gehen").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("cloze-slot-0")).toHaveText("gehen");
    await expect(tile(page, "gehen")).toBeFocused();

    await page.getByTestId("lesson-check").click();
    await expect(page.getByTestId("cloze-result")).toHaveAttribute(
      "data-result",
      "correct",
    );

    const before = await currentStepTestId(page);
    await page.getByTestId("lesson-next").click();
    await waitForStepAdvance(page, before);
    await tile(page, "die").click();
    await tile(page, "der").click();
    await page.getByTestId("lesson-check").click();
    await expect(page.getByTestId("cloze-blank-0")).toHaveAttribute(
      "data-result",
      "wrong",
    );
    await expect(page.getByTestId("cloze-blank-1")).toHaveAttribute(
      "data-result",
      "correct",
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
