/**
 * The flash round, bonus lessons and the playful look of three exercise
 * types (#2876, #2888, #2890; #4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  GAME,
  WORDS,
  answer,
  by,
  lessonOf,
  play,
  prefer,
} from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import {
  importOwnSet,
  learnerData,
  lessonLink,
  OWN_SET,
} from "../helpers/own-set";
import { readTable } from "../helpers/versioned-set";

const SET_PAGE = `/content/set/${OWN_SET}`;

/** Three words per lesson, each exercise with an id of its own. */
const threeWords = (id: string) => {
  const lesson = lessonOf(3);
  for (const step of lesson.steps) {
    step.id = `${step.id}-${id}`;
    step.exercise.id = `${step.exercise.id}-${id}`;
  }
  return lesson;
};

/** Play a lesson to its stored end. */
async function finish(page: Page, id: string, answers: string): Promise<void> {
  await play(page, id, answers);
  await stored(page, id);
}

/** Play a finished lesson once more. */
async function repeat(page: Page, id: string, answers: string): Promise<void> {
  await page.goto(lessonLink(id));
  await page.getByRole("button", { name: "Erneut üben" }).click();
  for (const [step, letter] of [...answers].entries()) {
    await answer(page, step, letter === "r");
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
  await stored(page, id);
}

/** Wait until the lesson is stored as finished. */
async function stored(page: Page, id: string): Promise<void> {
  await expect
    .poll(async () => (await learnerData(page)).progress)
    .toContain(`${id}.json completed`);
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0230, TC-0231: the flash round starts with the most missed word, its ring runs out without grading, and it leads back to the set", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], threeWords);
  await prefer(page, { ...GAME, "lesson.playful_countdown_seconds": "5" });
  await finish(page, "01", "wrr");
  await finish(page, "02", "rwr");
  await repeat(page, "02", "rwr");

  await page.goto(SET_PAGE);
  await by(page, "flash-round-start").click();
  await expect(by(page, "error-replay-page")).toContainText(
    "Blitzrunde: Own Demo",
  );
  await expect(by(page, "free-text-prompt")).toContainText("Wort 1");

  const ring = by(page, "lesson-countdown-ring");
  await expect(ring).toHaveAttribute("data-expired", "false");
  await expect(ring).toHaveAttribute("data-expired", "true", {
    timeout: 10_000,
  });
  await expect(by(page, "error-replay-check")).toBeVisible();
  await by(page, "free-text-input").fill(WORDS[1]);
  await by(page, "error-replay-check").click();
  await by(page, "error-replay-next").click();
  await expect(by(page, "free-text-prompt")).toContainText("Wort 0");
  await expect(ring).toHaveAttribute("data-expired", "false");

  await expect(async () => {
    if (await by(page, "error-replay-summary").isVisible()) return;
    const prompt = await by(page, "free-text-prompt").innerText();
    const word = WORDS[Number(/\d/.exec(prompt)?.[0])];
    await by(page, "free-text-input").fill(word, { timeout: 500 });
    await by(page, "error-replay-check").click({ timeout: 500 });
    await by(page, "error-replay-next").click({ timeout: 500 });
    expect(await by(page, "error-replay-summary").isVisible()).toBe(true);
  }).toPass({ intervals: [50], timeout: 20_000 });
  await by(page, "error-replay-summary-done").click();
  await expect(page).toHaveURL(new RegExp(`${SET_PAGE}$`));
});

test("TC-0235: the flash round asks the missed words of every lesson, clears them where they were missed, and never locks itself", async ({
  page,
}) => {
  // Both lessons use the same exercise ids, as published sets do.
  await importOwnSet(page, ["01", "02"], () => lessonOf(4));
  await prefer(page, { ...GAME, "lesson.playful_flash_round_cards": "5" });
  const start = by(page, "flash-round-start");
  await finish(page, "01", "rrrr");
  await finish(page, "02", "rrrr");
  await page.goto(SET_PAGE);
  await expect(start).toHaveAttribute("title", /schon perfekt/);
  await expect(start).toBeDisabled();

  await repeat(page, "01", "wrwr");
  await repeat(page, "02", "rrwr");
  const before = await readTable(page, "lessonProgress");

  /** Answer the round's three words and stay on its summary. */
  const round = async (right: boolean) => {
    for (const step of [1, 2, 3]) {
      await expect(by(page, "error-replay-progress-bar")).toContainText(
        `Schritt ${step} von 3`,
      );
      const prompt = await by(page, "free-text-prompt").innerText();
      const index = Number(/\d/.exec(prompt)?.[0]);
      expect([0, 2]).toContain(index);
      await by(page, "free-text-input").fill(right ? WORDS[index] : "zzzzz");
      await by(page, "error-replay-check").click();
      await by(page, "error-replay-next").click();
    }
    await expect(by(page, "error-replay-summary")).toBeVisible();
  };
  await page.goto(SET_PAGE);
  await start.click();
  await round(false);
  await by(page, "error-replay-summary-retry").click();
  await round(false);

  await page.goto(SET_PAGE);
  await start.click();
  await round(true);
  await expect
    .poll(async () =>
      (await readTable(page, "elementErrors"))
        .map((row) =>
          [
            row.lesson_id,
            row.exercise_id,
            row.error_count,
            row.correct_streak,
          ].join(" "),
        )
        .sort(),
    )
    .toEqual([
      "01.json ex-0 3 1",
      "01.json ex-1 0 2",
      "01.json ex-2 3 1",
      "01.json ex-3 0 2",
      "02.json ex-0 0 2",
      "02.json ex-1 0 2",
      "02.json ex-2 3 1",
      "02.json ex-3 0 2",
    ]);
  expect(await readTable(page, "lessonProgress")).toEqual(before);
});

test("TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode", async ({
  page,
}) => {
  await importOwnSet(page, ["bonus-01", "teil-1", "teil-2"], threeWords);
  const bonus = page
    .locator('[data-testid="set-lesson-list"] li')
    .filter({ has: by(page, "set-lesson-bonus-badge") });
  const locked = bonus.locator('[data-locked="true"]');

  for (const off of [
    {},
    { ...GAME, "lesson.playful_bonus_lessons": "false" },
  ]) {
    await prefer(page, off);
    await page.goto(SET_PAGE);
    await expect(bonus.getByRole("link")).toBeVisible();
    await expect(locked).toHaveCount(0);
  }

  await prefer(page, { ...GAME, "lesson.playful_bonus_lessons": "true" });
  await page.goto(SET_PAGE);
  await expect(locked).toHaveAttribute(
    "title",
    /jede reguläre Lektion .* mindestens einem Stern/,
  );
  await expect(locked.locator("svg")).toBeVisible();
  await expect(bonus.getByRole("link")).toHaveCount(0);
  await by(page, "set-deep-link-start").click();
  await expect(page).toHaveURL(/\/teil-1\.json/);

  await finish(page, "teil-1", "rrr");
  await finish(page, "teil-2", "www");
  await page.goto(SET_PAGE);
  await expect(locked).toBeVisible();

  await repeat(page, "teil-2", "rrr");
  await page.goto(SET_PAGE);
  await expect(locked).toHaveCount(0);
  await bonus.getByRole("link").click();
  await expect(page).toHaveURL(/\/bonus-01\.json/);
  await expect(by(page, "free-text-input")).toBeVisible();
});

/** One step each: multiple choice, a cloze with word choice, matching. */
const threeForms = () => ({
  cards: [
    { id: "c0", front: "maison", back: "Haus" },
    { id: "c1", front: "livre", back: "Buch" },
  ],
  steps: [
    {
      id: "choice",
      type: "multiple_choice",
      prompt: "Welches Wort heißt Haus?",
      card_ids: [],
      options: [{ text: "maison", correct: true }, { text: "soleil" }],
    },
    {
      id: "choice-wrong",
      type: "multiple_choice",
      prompt: "Welches Wort heißt Buch?",
      card_ids: [],
      options: [{ text: "livre", correct: true }, { text: "jardin" }],
    },
    {
      id: "gap",
      type: "cloze",
      prompt: "Welches Wort passt?",
      card_ids: [],
      sentence: "Je vois ___ chat.",
      blanks: [{ accept: ["un"] }],
      cloze_mode: "select",
      distractors: ["la", "les"],
    },
    {
      id: "pairs",
      type: "matching",
      prompt: "Welche Wörter gehören zusammen?",
      card_ids: ["c0", "c1"],
      pairs: [
        { left: "maison", right: "Haus" },
        { left: "livre", right: "Buch" },
      ],
      direction: "target_to_source",
    },
  ].map((exercise) => ({
    id: `s-${exercise.id}`,
    type: "exercise",
    exercise,
  })),
});

/** The animation an element carries right now. */
const animation = (element: Locator) =>
  element.evaluate((node) => getComputedStyle(node).animationName);

async function next(page: Page): Promise<void> {
  await by(page, "lesson-next").click();
}

/** Play the three forms and note how each of them looked and moved. */
async function playForms(
  page: Page,
  id: string,
): Promise<Record<string, unknown>> {
  await page.goto(lessonLink(id));
  const seen: Record<string, unknown> = {};
  const option = (text: string) =>
    page
      .locator('[data-testid^="multiple-choice-option-"]')
      .filter({ hasText: text });
  const columns = () =>
    by(page, "multiple-choice-options").evaluate(
      (node) =>
        getComputedStyle(node).display === "grid" &&
        getComputedStyle(node).gridTemplateColumns.split(" ").length,
    );
  const check = () => by(page, "lesson-check").click();

  await expect(option("maison")).toBeVisible();
  seen.columns = await columns();
  await option("maison").click();
  seen.picked = await animation(option("maison"));
  await check();
  await expect(by(page, "multiple-choice-result")).toBeVisible();
  seen.right = await animation(option("maison"));
  await next(page);

  await option("jardin").click();
  await check();
  await expect(by(page, "multiple-choice-result")).toBeVisible();
  seen.wrong = await animation(option("jardin"));
  await next(page);

  const gap = by(page, "cloze-selected-0");
  for (const word of ["la", "un"]) {
    await page.getByRole("radio", { name: word, exact: true }).click();
    await expect(gap).toHaveText(word);
    seen[`gap ${word}`] = await animation(gap);
  }
  await check();
  await next(page);

  const left = by(page, "matching-left-0");
  const right = by(page, "matching-right-0");
  await left.click();
  await right.click();
  await expect(by(page, "matching-pair-badge-1").first()).toBeVisible();
  seen.pair = [await animation(left), await animation(right)];
  await by(page, "matching-left-1").click();
  await by(page, "matching-right-1").click();
  await check();
  await expect(left).toBeDisabled();
  seen.pairRight = [await animation(left), await animation(right)];
  await next(page);
  seen.score = await by(page, "lesson-summary-score").innerText();
  return seen;
}

const STILL = {
  picked: "none",
  right: "none",
  wrong: "none",
  "gap la": "none",
  "gap un": "none",
  pair: ["none", "none"],
  pairRight: ["none", "none"],
};

test("TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02", "03"], threeForms);
  const plain = await playForms(page, "01");
  expect(plain).toMatchObject({ ...STILL, columns: false });

  await prefer(page, GAME);
  expect(await playForms(page, "02")).toEqual({
    columns: 2,
    picked: "lernfunke-pop",
    right: "lernfunke-hop",
    wrong: "matching-shake",
    "gap la": "lernfunke-hop",
    "gap un": "lernfunke-hop",
    pair: ["lernfunke-pop", "lernfunke-pop"],
    pairRight: ["lernfunke-hop", "lernfunke-hop"],
    score: plain.score,
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await playForms(page, "03")).toEqual({
    ...STILL,
    columns: 2,
    score: plain.score,
  });
});
