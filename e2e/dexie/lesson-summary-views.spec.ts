/**
 * The summary after a lesson: the compact default, the detailed evaluation
 * and the way to correct the run's mistakes (#2807, #3031, #3124, #3575;
 * #4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import { completeOnboarding } from "../helpers/onboarding";
import { OWN_SET, importOwnSet, lessonLink } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

const WHY = "Bonjour sagt man bis zum Abend.";
const QUESTION = "Was heißt danke?";
const by = (page: Page, id: string) => page.getByTestId(id);

/** Two exercises to get wrong and one to get right. The cards hold the word
 *  in a sentence, which is what the short correction drills are made of. */
const lesson = () => ({
  cards: [
    { id: "c1", front: "bonjour Marie", back: "hallo Marie" },
    { id: "c2", front: "merci beaucoup", back: "vielen Dank" },
  ],
  steps: [
    {
      ...freeText("ex-1", "hallo", "bonjour"),
      card_ids: ["c1"],
      explanation: WHY,
    },
    {
      id: "ex-2",
      type: "multiple_choice",
      prompt: QUESTION,
      card_ids: ["c2"],
      options: [
        { text: "merci", correct: true },
        { text: "salut" },
        { text: "pardon" },
      ],
    },
    freeText("ex-3", "ja", "oui"),
  ].map((exercise, index) => ({
    id: `s${index + 1}`,
    type: "exercise",
    exercise,
  })),
});

/** Play the lesson: the first two exercises wrong, the third right. */
async function playWithTwoMistakes(page: Page): Promise<void> {
  await page.goto(lessonLink("01"));
  await by(page, "free-text-input").fill("zzzzz");
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await page.getByRole("radio", { name: "salut" }).click();
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await by(page, "free-text-input").fill("oui");
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await expect(by(page, "lesson-summary")).toBeVisible();
}

/** Fill the blank of the correction round's current drill and check it. */
async function drill(page: Page, answer: string): Promise<void> {
  await by(page, "lesson-correction-block").getByRole("textbox").fill(answer);
  await by(page, "lesson-correction-block-check").click();
}

/** Answer the drills that are left in the round, each one right. */
async function answerRest(page: Page): Promise<void> {
  const block = by(page, "lesson-correction-block");
  while (await by(page, "lesson-correction-block-check").count()) {
    const asksThanks = (await block.innerText()).includes(QUESTION);
    await drill(page, asksThanks ? "merci" : "bonjour");
    await by(page, "lesson-correction-block-advance").click();
  }
}

/** The page does not scroll sideways. */
async function noSideways(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** The sections a fresh install keeps for the detailed evaluation. */
const HELD_BACK = [
  "lesson-summary-favorite",
  "lesson-summary-share",
  "lesson-summary-breakdown",
  "lesson-summary-export",
  "lesson-summary-explanations",
  "lesson-correction-block",
  "next-step-suggestions",
];

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page, { migrationOffer: "none" });
  await importOwnSet(page, ["01", "02"], lesson);
});

test("TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back", async ({
  page,
}) => {
  await playWithTwoMistakes(page);
  for (const id of [
    "lesson-summary-stars",
    "lesson-summary-score",
    "lesson-summary-time",
    "lesson-summary-xp",
    "lesson-summary-next",
    "lesson-summary-repeat",
    "lesson-summary-exit",
  ]) {
    await expect(by(page, id), id).toBeVisible();
  }
  for (const id of HELD_BACK) await expect(by(page, id), id).toHaveCount(0);

  const toggle = by(page, "lesson-summary-detailed-toggle");
  await expect(toggle).toHaveText("Ausführliche Auswertung");
  await expect(toggle).toHaveAttribute(
    "title",
    /Kennzahlen.*Aufgabentyp.*Schwachstellen/,
  );
  const before = await toggle.boundingBox();
  await toggle.click();
  await expect(toggle).toHaveText("Kompakte Auswertung");
  for (const id of HELD_BACK) await expect(by(page, id), id).toBeVisible();
  expect((await toggle.boundingBox())?.y).toBe(before?.y);

  const review = (id: string) => by(page, `lesson-summary-review-${id}`);
  await expect(review("total-errors")).toContainText("2");
  await expect(review("mastered")).toContainText("33");
  await expect(review("open")).toContainText("2");
  await expect(review("time")).toBeVisible();
  await expect(review("by-type")).toBeVisible();
  await expect(review("by-lesson")).toHaveCount(0);
  await expect(
    review("weak-areas").locator("del, s, .line-through").first(),
  ).toContainText(/zzzzz|salut/);

  // Every row shows its question; a choice names the right answer.
  await expect(by(page, "lesson-summary-row-details-s2")).toHaveAttribute(
    "open",
    "",
  );
  await expect(by(page, "lesson-summary-question-s2")).toHaveText(QUESTION);
  await expect(by(page, "lesson-summary-breakdown-s2")).toContainText("merci");
  await by(page, "lesson-summary-breakdown-s2").locator("summary").click();
  await expect(by(page, "lesson-summary-question-s2")).toBeHidden();
  await expect(by(page, "lesson-correction-block-expand")).toBeVisible();
  await expect(by(page, "lesson-correction-block-check")).toHaveCount(0);

  const numbers = async (prefix: string) =>
    Promise.all(
      ["total-errors", "mastered", "open"].map((id) =>
        by(page, `${prefix}-${id}`).innerText(),
      ),
    );
  const inLesson = await numbers("lesson-summary-review");
  await toggle.click();
  for (const id of HELD_BACK) await expect(by(page, id), id).toHaveCount(0);

  await page.goto(`/set-summary/${OWN_SET}`);
  await expect(by(page, "set-summary-report")).toBeVisible();
  expect(await numbers("set-summary")).toEqual(inLesson);
});

test("TC-0931: the button corrects the mistakes from the compact view and counts what is left", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await playWithTwoMistakes(page);
  const fix = by(page, "lesson-summary-fix-mistakes");
  await expect(fix).toHaveText("Fehler korrigieren (2)");
  await fix.click();
  await expect(fix).toHaveCount(0);
  // The round is open at its first drill, without a second click.
  await drill(page, "merci");
  await by(page, "lesson-correction-block-advance").click();
  await noSideways(page);

  const corrected = by(page, "lesson-summary-corrected-count");
  await page.reload();
  await expect(corrected).toHaveText("1 von 2 korrigiert");
  await expect(fix).toHaveText("Fehler korrigieren (1)");
  await fix.click();
  await answerRest(page);
  await page.reload();
  await expect(corrected).toHaveText("2 von 2 korrigiert");
  await expect(fix).toHaveCount(0);
});

test("TC-0932, TC-0933: the record after the round and the marks in the detailed evaluation tell corrected from open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await playWithTwoMistakes(page);
  await by(page, "lesson-summary-fix-mistakes").click();
  await drill(page, "merci");
  await by(page, "lesson-correction-block-advance").click();
  await drill(page, "zzzzz");
  await by(page, "lesson-correction-block-next").click();
  await expect(by(page, "correction-summary-first-try")).toHaveText(
    "Erster Versuch: 1 von 3 richtig",
  );
  await expect(by(page, "correction-summary-count")).toHaveText(
    "1 von 2 korrigiert",
  );
  const open = by(page, "correction-summary-entry-s1");
  await expect(open).toContainText("Noch offen");
  await expect(open).toContainText("zzzzz");
  await expect(open).toContainText("bonjour");
  await expect(open).toContainText(WHY);
  await expect(by(page, "correction-summary-entry-s2")).toContainText(
    "Korrigiert",
  );
  await expect(by(page, "lesson-summary-breakdown")).toHaveCount(0);
  await noSideways(page);

  await by(page, "lesson-summary-detailed-toggle").click();
  const row = (id: string) => by(page, `lesson-summary-breakdown-${id}`);
  await expect(row("s1")).toContainText("Noch offen");
  await expect(row("s2")).toContainText("Korrigiert");
  await expect(row("s3")).not.toContainText(/Noch offen|Korrigiert/);
  const why = by(page, "lesson-summary-explanations");
  await expect(why).toContainText(/Frage: hallo.*zzzzz.*bonjour.*Noch offen/s);
  await expect(why).toContainText(
    /Was heißt danke\?.*salut.*merci.*Korrigiert/s,
  );
  await noSideways(page);

  await by(page, "lesson-correction-replay").click();
  await by(page, "free-text-input").fill("bonjour");
  await by(page, "error-replay-check").click();
  await by(page, "error-replay-next").click();
  await expect(by(page, "error-replay-summary-done")).toBeVisible();
  await expect(by(page, "correction-summary-count")).toHaveText(
    "2 von 2 korrigiert",
  );
  await expect(by(page, "correction-summary-entry-s1")).toContainText(
    "Korrigiert",
  );
  await noSideways(page);
});

test("TC-0556, TC-0558: a section switched on in Settings stays in the compact view", async ({
  page,
}) => {
  await page.goto("/settings?tab=learning");
  const sections = page.locator('[data-testid^="settings-summary-section-"]');
  await expect(sections).toHaveCount(9);
  const names = await sections.evaluateAll((boxes) =>
    boxes.map((box) => (box as HTMLElement).dataset.testid?.split("-").pop()),
  );
  expect(names.indexOf("correction")).toBe(names.indexOf("explanations") + 1);
  for (const name of names) {
    const box = by(page, `settings-summary-section-${name}`);
    await expect(box).toBeChecked({
      checked: name === "result" || name === "xp",
    });
  }
  await by(page, "settings-summary-section-next_steps").check();
  await by(page, "settings-summary-section-explanations").check();
  await by(page, "settings-explanations-toggle").uncheck();

  await playWithTwoMistakes(page);
  await expect(by(page, "next-step-suggestions")).toBeVisible();
  await expect(by(page, "lesson-summary-explanations")).toHaveCount(0);
  await by(page, "lesson-summary-detailed-toggle").click();
  await expect(by(page, "lesson-summary-explanations")).toBeVisible();
});
