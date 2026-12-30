/**
 * Cloze with a word bank (``cloze_mode: "tiles"``, #3927) in a real lesson,
 * at phone, tablet and desktop width.
 *
 * Plays ``e2e/fixtures/cloze-tiles.lesson.json``: a pattern drill with worked examples, then a sentence
 * whose two blanks take the same word in different case.
 */

import { expect, test } from "@playwright/test";

import { openDrill, tile } from "./_cloze-tiles-lesson";
import { currentStepTestId, waitForStepAdvance } from "./_step-flow";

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
