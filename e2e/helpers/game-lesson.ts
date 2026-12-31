/**
 * Playing an own lesson of one-word exercises, for the game-mode specs
 * (#4357 wave 5).
 *
 * @example
 * await importOwnSet(page, ["01", "02"], () => lessonOf(3));
 * await prefer(page, GAME);
 * await play(page, "01", "rwr");
 */

import { expect, type Page } from "@playwright/test";

import { lessonLink } from "./own-set";
import { freeText, readTable } from "./versioned-set";

export const PRAISE = "answer-praise";
export const WORDS = [
  "maison",
  "voiture",
  "fromage",
  "jardin",
  "poisson",
  "chapeau",
  "livre",
  "soleil",
];
export const by = (page: Page, id: string) => page.getByTestId(id);

/** A lesson that asks the first ``count`` words, one per step. */
export const lessonOf = (count: number) => ({
  cards: WORDS.slice(0, count).map((word, i) => ({
    id: `c${i}`,
    front: `${word} bleu`,
    back: `Wort ${i} blau`,
  })),
  steps: WORDS.slice(0, count).map((word, i) => ({
    id: `s${i}`,
    type: "exercise",
    exercise: {
      ...freeText(`ex-${i}`, `Wort ${i}`, word),
      card_ids: [`c${i}`],
    },
  })),
});

/** The preferences the settings page stores, set before the app starts. */
export async function prefer(
  page: Page,
  values: Record<string, string>,
): Promise<void> {
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(`adaptive-learner.${key}`, value);
    }
  }, values);
}

export const GAME = { "lesson.playful_mode": "true" };
export const HEARTS = { ...GAME, "lesson.playful_hearts": "true" };

/** Answer the current step; ``right`` picks the answer. */
export async function answer(
  page: Page,
  step: number,
  right: boolean,
): Promise<void> {
  await by(page, "free-text-input").fill(right ? WORDS[step] : "zzzzz");
  await by(page, "lesson-check").click();
  await expect(by(page, "lesson-next")).toBeEnabled();
}

/** Play a whole lesson; one letter per step, ``r`` right and ``w`` wrong. */
export async function play(
  page: Page,
  id: string,
  answers: string,
): Promise<void> {
  await page.goto(lessonLink(id));
  for (const [step, letter] of [...answers].entries()) {
    await answer(page, step, letter === "r");
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
}

/** The learner's stored XP. */
export async function storedXp(page: Page): Promise<number> {
  const rows = await readTable(page, "userXp");
  return rows.reduce((sum, row) => sum + Number(row.total_xp ?? 0), 0);
}

/** The stored XP once a finished lesson, its badges and its missions are
 *  booked: above ``before`` and the same on two reads a second apart. */
export async function settledXp(page: Page, before: number): Promise<number> {
  let last = before;
  await expect
    .poll(
      async () => {
        const now = await storedXp(page);
        const settled = now > before && now === last;
        last = now;
        return settled;
      },
      { intervals: [1_000] },
    )
    .toBe(true);
  return last;
}
