/**
 * The AI check of an own set: taking over its suggestions and undoing that
 * (#4357 wave 5, TS-0059). Dexie build, no backend; the AI provider's answer
 * is stubbed.
 */

import { expect, test, type Page } from "@playwright/test";

import { saveAnthropicKey } from "../helpers/ai-key";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

const issue = (field: string, problem: string, suggestion: string) => ({
  field,
  problem,
  suggestion,
});
const REPORT = [
  {
    card_id: "casa",
    ok: false,
    issues: [
      issue("front", "Artikel fehlt", "la casa"),
      issue("back", "Artikel fehlt", "das Haus"),
    ],
  },
  {
    card_id: "perro",
    ok: false,
    issues: [
      issue("front", "Artikel fehlt", "el perro"),
      issue("distractors", "Zu leicht", "Andere wählen"),
    ],
  },
];

/** The cards of lesson 01 as stored, as "front|back". */
async function storedCards(page: Page): Promise<string[]> {
  const rows = await readTable(page, "contentSetFiles");
  const row = rows.find(({ filename }) => filename === "lessons/01.json")!;
  const lesson =
    typeof row.body === "string" ? JSON.parse(row.body) : (row.body as never);
  return lesson.cards.map(
    (card: { front: string; back: string }) => `${card.front}|${card.back}`,
  );
}

const setRow = async (page: Page) => {
  const [row] = (await readTable(page, "contentSets")).filter(
    ({ set_id }) => set_id === OWN_SET,
  );
  const { title, target_language, source_language, level, description } = row;
  return { title, target_language, source_language, level, description };
};

test("TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them", async ({
  page,
}) => {
  await page.route("**/api.anthropic.com/**", (route) =>
    route.fulfill({
      json:
        route.request().method() === "POST"
          ? { content: [{ type: "text", text: JSON.stringify(REPORT) }] }
          : { data: [] },
    }),
  );
  await completeOnboarding(page);
  await saveAnthropicKey(page);
  await importOwnSet(page, ["01", "02"], (id) => ({
    cards:
      id === "01"
        ? [
            { id: "casa", front: "casa", back: "Haus" },
            { id: "perro", front: "perro", back: "der Hund" },
          ]
        : [{ id: "gato", front: "el gato", back: "die Katze" }],
    steps: [
      {
        id: "s1",
        type: "exercise",
        exercise: freeText(`ex-${id}`, "Haus", "casa"),
      },
    ],
  }));
  await page.goto(lessonLink("01"));
  await by(page, "free-text-input").fill("casa");
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await expect(by(page, "lesson-summary")).toBeVisible();
  const progress = () => readTable(page, "lessonProgress");
  await expect
    .poll(async () => (await progress())[0]?.status)
    .toBe("completed");
  await expect.poll(async () => (await progress())[0]?.xp_stars).toBe(3);
  const [before] = await progress();
  const metadata = await setRow(page);

  const openCheck = async () => {
    await page.goto("/content?tab=import");
    await by(page, `set-lessons-toggle-${OWN_SET}`).click();
    await by(page, `my-lesson-${OWN_SET}-ai-check`).click();
  };
  await openCheck();
  await by(page, "ai-validation-confirm-run").click();
  const open = by(page, "ai-validation-fix-open");
  await expect(open).toHaveText("Vorschläge übernehmen");
  const report = by(page, "validation-report-item-casa");
  await expect(report).toContainText("Vorderseite: Problem: Artikel fehlt");
  await open.click();

  const rows = by(page, "ai-fix-review").locator("tbody tr");
  await expect(rows).toHaveText([
    /Lektion 01.*casa.*Vorderseite.*casa.*la casa/,
    /Lektion 01.*casa.*Rückseite.*Haus.*das Haus/,
    /Lektion 01.*perro.*Vorderseite.*perro.*el perro/,
  ]);
  for (const row of await rows.all())
    await expect(row.getByRole("checkbox")).toBeChecked();
  await expect(by(page, "ai-fix-review-manual")).toContainText(
    "1 Hinweise tragen keinen übernehmbaren Wert",
  );
  const confirm = by(page, "ai-validation-fix-confirm");
  await expect(confirm).toHaveText("3 Felder in 2 Karten übernehmen");
  await rows.nth(1).getByRole("checkbox").uncheck();
  await expect(confirm).toHaveText("2 Felder in 2 Karten übernehmen");
  await confirm.click();
  await expect(page.getByText(/^2 Felder übernommen/).first()).toBeVisible();
  expect(await storedCards(page)).toEqual([
    "la casa|Haus",
    "el perro|der Hund",
  ]);
  expect(await setRow(page)).toEqual(metadata);
  expect((await progress())[0]).toEqual(before);

  const undo = by(page, "ai-validation-fix-undo");
  await expect(undo).toHaveText("Letzte Übernahme rückgängig machen");
  await undo.click();
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Übernahme rückgängig gemacht." }),
  ).toBeVisible();
  await expect(undo).toHaveCount(0);
  expect(await storedCards(page)).toEqual(["casa|Haus", "perro|der Hund"]);

  await by(page, "ai-validation-close").click();
  await openCheck();
  await expect(by(page, "ai-validation-estimate")).toBeVisible();
  await expect(open).toHaveCount(0);
});
