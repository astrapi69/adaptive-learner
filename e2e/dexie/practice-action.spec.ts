/**
 * "Practise mistakes" in the reviews at the end of a lesson and of a set is
 * disabled, with its reason, after a run without a mistake (#4332).
 *
 * Test plan: TC-0550 (lesson) and TC-0515 (set).
 */

import { expect, test } from "@playwright/test";

import { openDrill, tile } from "./_cloze-tiles-lesson";
import { currentStepTestId, waitForStepAdvance } from "./_step-flow";

for (const width of [375, 1080]) {
  test(`#4332 - nothing to practise after a run without a mistake at ${width} px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await openDrill(page);
    for (const words of [
      ["gehen", "ins"],
      ["Der", "der"],
    ]) {
      for (const word of words) await tile(page, word).click();
      await page.getByTestId("lesson-check").click();
      await expect(page.getByTestId("cloze-result")).toHaveAttribute(
        "data-result",
        "correct",
      );
      const before = await currentStepTestId(page);
      await page.getByTestId("lesson-next").click();
      await waitForStepAdvance(page, before);
    }

    await page.getByTestId("lesson-summary-detailed-toggle").click();
    const inLesson = page.getByTestId("lesson-summary-review-practice");
    await expect(page.getByTestId("lesson-summary-review-open")).toContainText(
      "0",
    );
    await expect(inLesson).toBeDisabled();
    await expect(inLesson).toHaveAccessibleDescription(/\S/);
    await inLesson.scrollIntoViewIfNeeded();
    await testInfo.attach(`lesson-${width}`, {
      body: await page.screenshot(),
      contentType: "image/png",
    });

    await page.goto("/set-summary/wohin-from-de");
    const inSet = page.getByTestId("set-summary-practice");
    await expect(inSet).toBeDisabled();
    await expect(inSet).toHaveAccessibleDescription(/\S/);
    await expect(page.getByTestId("set-summary-back")).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await inSet.scrollIntoViewIfNeeded();
    await testInfo.attach(`set-${width}`, {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  });
}
