/**
 * Play an open lesson step by step, whatever exercises it holds: shared by
 * the specs that import cards (a table, #4251; an Anki deck, #4253) and then
 * check what the generator made of them.
 *
 * STABLE SELECTORS ONLY: ``data-testid`` anchors.
 *
 * @example
 * await page.getByTestId("my-lesson-created-wohnen-play").click();
 * expect(await playUntil(page)).toEqual({matching: 1, freeText: 2});
 */

import {expect, type Page} from "@playwright/test";

import {currentStepTestId, LESSON_STEP, waitForStepAdvance} from "./_step-flow";

/** One exercise of each kind the generator builds, by its renderer's anchor. */
export const EXERCISES = {
    matching: "matching-exercise",
    freeText: "free-text-exercise",
    cloze: "cloze-exercise",
    wordTiles: "word-tiles-exercise",
    picture: "picture-exercise",
    multipleChoice: "multiple-choice-exercise",
} as const;
export type ExerciseKind = keyof typeof EXERCISES;

/** How many exercises of each kind were answered. */
export type AnsweredExercises = Partial<Record<ExerciseKind, number>>;

async function currentExercise(page: Page): Promise<ExerciseKind | null> {
    for (const [kind, anchor] of Object.entries(EXERCISES)) {
        if (await page.getByTestId(anchor).count()) return kind as ExerciseKind;
    }
    return null;
}

/** Give any answer; whether it is right does not matter here. */
async function answerAnything(page: Page, kind: ExerciseKind): Promise<void> {
    if (kind === "freeText") {
        await page.getByTestId("free-text-input").fill("x");
    } else if (kind === "cloze") {
        await page.getByTestId("cloze-input-0").fill("x");
    } else if (kind === "wordTiles") {
        const left = page.locator('[data-testid^="word-tile-scrambled-"]');
        for (let n = await left.count(); n > 0; n--) await left.first().click();
    } else if (kind === "picture") {
        await page.locator('[data-testid^="picture-choice-"]').first().click();
    } else if (kind === "multipleChoice") {
        await page.getByTestId("multiple-choice-option-0").click();
    } else {
        const pairs = await page.getByTestId(/^matching-left-\d+$/).count();
        for (let i = 0; i < pairs; i++) {
            await page.getByTestId(`matching-left-${i}`).click();
            await page.getByTestId(`matching-right-${i}`).click();
        }
    }
}

/**
 * Play the open lesson from step to step until ``done`` holds or the summary
 * is reached, and return how many exercises of each kind were answered.
 */
export async function playUntil(
    page: Page,
    done: () => Promise<boolean> = async () => false,
): Promise<AnsweredExercises> {
    const answered: AnsweredExercises = {};
    const summary = page.getByTestId("lesson-summary");
    for (let step = 0; step < 20; step++) {
        await expect(page.locator(LESSON_STEP).or(summary).first()).toBeVisible({timeout: 15000});
        if ((await summary.count()) || (await done())) return answered;
        const kind = await currentExercise(page);
        if (kind) {
            await answerAnything(page, kind);
            await page.getByTestId("lesson-check").click();
            answered[kind] = (answered[kind] ?? 0) + 1;
        }
        const before = await currentStepTestId(page);
        await page.getByTestId("lesson-next").click();
        await waitForStepAdvance(page, before);
    }
    throw new Error(`still playing after 20 steps: ${JSON.stringify(answered)}`);
}
