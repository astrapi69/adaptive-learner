/**
 * The AI fills what a converted exercise still lacks, and only that
 * (#4357 wave 5, TS-0054). Dexie build, no backend; the provider's answers
 * are stubbed.
 */

import { expect, test, type Page } from "@playwright/test";

import { saveAnthropicKey } from "../helpers/ai-key";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, OWN_SET } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

const PASSAGE =
  "Mia hat zwei Äpfel und bekommt noch zwei dazu. Jetzt liegen vier Äpfel auf dem Tisch.";

/** An own lesson with two questions and a quiz, open at the exercise step. */
async function openExercises(page: Page): Promise<void> {
  const exercises = [
    freeText("free", "Aufgabe free", "danke"),
    freeText("gap", "Aufgabe gap", "bitte"),
    {
      id: "quiz",
      type: "ext:al-graded-quiz",
      prompt: "Aufgabe quiz",
      ext_payload: {
        pass_threshold: 60,
        questions: [
          {
            prompt: "Wie viele Äpfel?",
            type: "multiple_choice",
            points: 1,
            options: [
              { text: "4", correct: true },
              { text: "5", correct: false },
            ],
          },
        ],
      },
    },
  ];
  await importOwnSet(page, ["01", "02"], () => ({
    requires_extensions: ["ext:al-graded-quiz@1"],
    cards: [],
    steps: exercises.map((exercise) => ({
      id: `s-${exercise.id}`,
      type: "exercise",
      exercise,
    })),
  }));
  await page.goto(`/create-lesson/edit/user-generated/${OWN_SET}`);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await by(page, "create-lesson-next").click();
  await expect(by(page, "create-lesson-step-3")).toBeVisible();
}

const convert = async (page: Page, id: string, type: string) => {
  await by(page, `exercise-edit-${id}`).click();
  await by(
    page,
    type.startsWith("ext:")
      ? `exercise-ext-type-select-${id}`
      : `exercise-edit-type-select-${id}`,
  ).selectOption(type);
};

/** Answer the provider with the texts in turn; returns the prompts sent. */
async function answerWith(page: Page, replies: string[]): Promise<string[]> {
  const asked: string[] = [];
  await page.route("**/api.anthropic.com/**", (route) => {
    if (route.request().method() !== "POST")
      return route.fulfill({ json: { data: [] } });
    asked.push(route.request().postData() ?? "");
    return route.fulfill({
      json: { content: [{ type: "text", text: replies[asked.length - 1] }] },
    });
  });
  return asked;
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0439: the AI fills only what is missing, and only what is usable", async ({
  page,
}) => {
  const asked = await answerWith(page, [
    '["Danke", "x"]',
    '["danke", "bitte", "hallo", "Hallo"]',
    "Kannst du mir bitte helfen?",
    PASSAGE,
  ]);
  await saveAnthropicKey(page);
  await openExercises(page);

  await convert(page, "free", "multiple_choice");
  const option = (n: number) => by(page, `exercise-edit-mc-text-free-${n}`);
  await option(1).fill("nein");
  const more = by(page, "exercise-edit-mc-suggest-free-button");
  await expect(more).toHaveText("Falsche Antworten per KI vorschlagen");
  await expect(
    by(page, "exercise-edit-mc-suggest-free-disclaimer"),
  ).toBeVisible();
  await more.click();
  await expect(by(page, "exercise-edit-mc-suggest-free-empty")).toBeVisible();
  await expect(option(2)).toHaveCount(0);
  await more.click();
  await expect(option(3)).toHaveValue("hallo");
  for (const [n, text] of ["danke", "nein", "bitte"].entries())
    await expect(option(n)).toHaveValue(text);
  await expect(option(4)).toHaveCount(0);
  await expect(more).toHaveCount(0);
  await by(page, "exercise-edit-save-free").click();

  await convert(page, "gap", "cloze");
  const sentence = by(page, "exercise-edit-sentence-gap");
  await expect(sentence).toHaveValue("___");
  await by(page, "exercise-edit-cloze-suggest-gap-button").click();
  await expect(sentence).toHaveValue("Kannst du mir ___ helfen?");
  await expect(by(page, "exercise-edit-cloze-suggest-gap-button")).toHaveCount(
    0,
  );
  await by(page, "exercise-edit-save-gap").click();

  await convert(page, "quiz", "ext:al-reading-comprehension");
  const passage = by(page, "exercise-ext-rc-passage-quiz");
  const write = by(page, "exercise-ext-rc-suggest-quiz-button");
  await passage.fill("Ein eigener Text.");
  await expect(write).toHaveCount(0);
  await passage.fill("");
  await write.click();
  await expect(passage).toHaveValue(PASSAGE);
  await expect(write).toHaveCount(0);

  expect(asked).toHaveLength(4);
  expect(asked[3]).toContain("Wie viele Äpfel?");
});

for (const width of [375, 1280])
  test(`TC-0439: without a key the button explains itself and asks nobody at ${width} px`, async ({
    page,
  }) => {
    const asked = await answerWith(page, []);
    await page.setViewportSize({ width, height: 800 });
    await openExercises(page);
    await convert(page, "free", "multiple_choice");
    const button = by(page, "exercise-edit-mc-suggest-free-disabled");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await button.focus();
    const link = by(page, "exercise-edit-mc-suggest-free-settings-link");
    await expect(link).toBeVisible();
    expect(asked).toHaveLength(0);
    await link.click();
    await expect(page).toHaveURL(/\/settings\?tab=ai$/);
  });
