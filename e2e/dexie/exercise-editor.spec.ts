/**
 * The exercise and card editors of the lesson creator: converting a type,
 * explanations, the rules for saving and token roles (#4357 wave 5,
 * TS-0054). Dexie build, no backend, no AI key.
 */

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

const EDIT = `/create-lesson/edit/user-generated/${OWN_SET}?lesson=01.json`;
const nextStep = (page: Page) => by(page, "create-lesson-next").click();

const extension = (id: string, type: string, payload: object) => ({
  id,
  type: `ext:al-${type}`,
  prompt: `Aufgabe ${id}`,
  ext_payload: payload,
});
const blanks = (id: string, answers: string[]) => ({
  id,
  type: "cloze",
  prompt: `Aufgabe ${id}`,
  sentence: answers.map(() => "___").join(" und "),
  blanks: answers.map((answer) => ({ accept: [answer] })),
});
const question = (prompt: string, right: string[], wrong: string[]) => ({
  prompt,
  type: "multiple_choice",
  options: [
    ...right.map((text) => ({ text, correct: true })),
    ...wrong.map((text) => ({ text, correct: false })),
  ],
});
const lessonWith = (exercises: { id: string; type?: string }[]) => () => ({
  requires_extensions: exercises
    .filter(({ type }) => type?.startsWith("ext:"))
    .map(({ type }) => `${type}@1`)
    .sort(),
  cards: [],
  steps: exercises.map((exercise) => ({
    id: `s-${exercise.id}`,
    type: "exercise",
    exercise,
  })),
});

/** The stored exercises of lesson 01, by id. */
async function storedExercises(
  page: Page,
): Promise<Record<string, Record<string, unknown>>> {
  const row = (await readTable(page, "contentSetFiles")).find(
    (file) =>
      String(file.set_pk).includes(OWN_SET) &&
      String(file.filename).includes("01.json"),
  );
  const body =
    typeof row!.body === "string" ? JSON.parse(row!.body) : row!.body;
  return Object.fromEntries(
    body.steps
      .filter((one: { exercise?: unknown }) => one.exercise)
      .map((one: { exercise: { id: string } }) => [
        one.exercise.id,
        one.exercise,
      ]),
  );
}

/** Import the exercises as an own lesson and open its exercise step. */
async function editLesson(
  page: Page,
  exercises: { id: string }[],
): Promise<void> {
  await importOwnSet(page, ["01", "02"], lessonWith(exercises));
  await page.goto(EDIT);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await nextStep(page);
  await expect(by(page, "create-lesson-step-3")).toBeVisible();
}

/** From the exercise step: save the lesson in place. */
async function saveLesson(page: Page): Promise<void> {
  await nextStep(page);
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes", async ({
  page,
}) => {
  await editLesson(page, [
    {
      id: "mc",
      type: "multiple_choice",
      prompt: "Aufgabe mc",
      multiple: false,
      options: question("", ["Ja"], ["Nein", "Nie"]).options,
    } as { id: string },
    extension("err", "error-correction", {
      tokens: ["Der", "Hund", "bellen"],
      error_index: 2,
      accept: ["bellt"],
    }),
    blanks("two", ["eins", "zwei"]),
    freeText("free", "Aufgabe free", "danke"),
    freeText("gap", "Aufgabe gap", "bitte"),
    extension("quiz", "graded-quiz", {
      pass_threshold: 60,
      questions: [{ ...question("2+2?", ["4"], ["5"]), points: 2 }],
    }),
  ]);
  const edit = (id: string) => by(page, `exercise-edit-${id}`).click();
  const type = (id: string) => by(page, `exercise-edit-type-select-${id}`);
  const save = (id: string) => by(page, `exercise-edit-save-${id}`);
  const accepted = (id: string) => by(page, `exercise-editor-${id}`);

  await edit("mc");
  await type("mc").selectOption("free_text");
  await expect(accepted("mc")).toContainText("Ja");
  await by(page, "exercise-edit-cancel-mc").click();
  await edit("mc");
  await expect(type("mc")).toHaveValue("multiple_choice");
  await type("mc").selectOption("free_text");
  await save("mc").click();

  await edit("err");
  await by(page, "exercise-ext-type-select-err").selectOption("free_text");
  await expect(accepted("err")).toContainText("bellt");
  await save("err").click();

  await edit("two");
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await type("two").selectOption("free_text");
  await expect(dialog).toContainText("Aufgabentyp umwandeln?");
  await dialog.getByRole("button", { name: "Abbrechen" }).click();
  await expect(type("two")).toHaveValue("cloze");
  await type("two").selectOption("free_text");
  await dialog.getByRole("button").last().click();
  await expect(accepted("two")).toContainText("eins");
  await save("two").click();

  await edit("free");
  await type("free").selectOption("multiple_choice");
  await expect(save("free")).toBeDisabled();
  await by(page, "exercise-edit-mc-text-free-1").fill("nein");
  await save("free").click();

  await edit("gap");
  await type("gap").selectOption("cloze");
  await by(page, "exercise-edit-sentence-gap").fill("Ja, ___!");
  await save("gap").click();

  await edit("quiz");
  const quizType = by(page, "exercise-ext-type-select-quiz");
  await quizType.selectOption("ext:al-reading-comprehension");
  await expect(by(page, "exercise-ext-rc-passage-quiz")).toHaveValue("");
  await expect(by(page, "exercise-ext-save-quiz")).toBeDisabled();
  await by(page, "exercise-ext-rc-passage-quiz").fill("Zwei plus zwei.");
  await by(page, "exercise-ext-save-quiz").click();

  await saveLesson(page);
  const after = await storedExercises(page);
  expect(after.mc).toMatchObject({ type: "free_text", accept: ["Ja"] });
  expect(after.err).toMatchObject({ type: "free_text", accept: ["bellt"] });
  expect(after.two).toMatchObject({ type: "free_text", accept: ["eins"] });
  expect(after.free).toMatchObject({
    type: "multiple_choice",
    options: [
      { text: "danke", correct: true },
      { text: "nein", correct: false },
    ],
  });
  expect(after.gap).toMatchObject({
    type: "cloze",
    sentence: "Ja, ___!",
    blanks: [{ accept: ["bitte"] }],
  });
  expect(after.quiz).toMatchObject({
    type: "ext:al-reading-comprehension",
    ext_payload: { passage: "Zwei plus zwei." },
  });
});

test("TC-0433: an explanation is written in the editor and shown after the answer; cleared, it leaves the lesson", async ({
  page,
}) => {
  await editLesson(page, [
    freeText("a", "Aufgabe a", "ja"),
    freeText("b", "Aufgabe b", "nein"),
  ]);
  const field = by(page, "exercise-edit-a-explanation");
  const open = () => by(page, "exercise-edit-a").click();
  const save = () => by(page, "exercise-edit-save-a").click();
  await open();
  await by(page, "exercise-edit-a-explanation-template").click();
  await expect(field).toHaveValue(
    /\*\*Regel:\*\*[\s\S]*\*\*Wort für Wort:\*\*[\s\S]*\*\*Weitere Beispiele:\*\*[\s\S]*\*\*Typischer Fehler:\*\*/,
  );
  await expect(by(page, "exercise-edit-a-explanation-template")).toHaveCount(0);
  await field.fill("  **Merke:** kurz  ");
  await expect(by(page, "exercise-edit-a-explanation-count")).toContainText(
    "/ 2000 Zeichen",
  );
  await save();
  await open();
  await expect(field).toHaveValue("**Merke:** kurz");
  await save();
  await saveLesson(page);

  await page.goto(lessonLink("01"));
  await by(page, "free-text-input").fill("ja");
  await by(page, "lesson-check").click();
  const box = by(page, "exercise-explanation");
  await box.getByRole("button", { name: "Warum?" }).click();
  await expect(box.locator("strong")).toHaveText("Merke:");

  await page.goto(EDIT);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await nextStep(page);
  await open();
  await field.fill("");
  await save();
  await saveLesson(page);
  expect((await storedExercises(page)).a).not.toHaveProperty("explanation");
});

test("TC-0926: the editor lets through exactly what the lesson accepts", async ({
  page,
}) => {
  await editLesson(page, [
    {
      id: "pairs",
      type: "matching",
      prompt: "Aufgabe pairs",
      pairs: [
        { left: "un", right: "eins" },
        { left: "deux", right: "zwei" },
      ],
    } as { id: string },
    blanks("gap", ["eins"]),
  ]);
  const save = by(page, "exercise-edit-save-pairs");
  const error = by(page, "exercise-edit-error-pairs");
  await by(page, "exercise-edit-pairs").click();
  await by(page, "exercise-edit-pair-left-pairs-1").fill("UN");
  await expect(error).toContainText("Jeder Begriff darf nur einmal vorkommen");
  await expect(save).toBeDisabled();
  await by(page, "exercise-edit-pair-remove-pairs-1").click();
  await by(page, "exercise-edit-pair-right-pairs-0").fill("");
  await expect(error).toContainText("mindestens ein vollständiges Paar");
  await expect(save).toBeDisabled();
  await by(page, "exercise-edit-pair-right-pairs-0").fill("eins");
  await save.click();

  await by(page, "exercise-edit-gap").click();
  await by(page, "exercise-edit-cloze-mode-gap")
    .getByText("Option auswählen")
    .click();
  await expect(by(page, "exercise-edit-error-gap")).toHaveText(
    "Eine Auswahllücke braucht mindestens eine falsche Antwort.",
  );
  await expect(by(page, "exercise-edit-save-gap")).toBeDisabled();
  await by(page, "exercise-edit-cancel-gap").click();

  await saveLesson(page);
  expect((await storedExercises(page)).pairs.pairs).toHaveLength(1);
});

test("TC-0440: a word of a card gets its role, exactly as written and only once", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => ({
    cards: [
      {
        id: "hund",
        front: "der Hund in dem Garten",
        back: "the dog in the garden",
      },
    ],
    steps: [
      {
        id: "s",
        type: "exercise",
        exercise: freeText("a", "Aufgabe", "ja"),
      },
    ],
  }));
  await page.goto(EDIT);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await nextStep(page);
  const edit = () => by(page, "card-edit-hund").click();
  const part = (name: string) => by(page, `card-edit-hund-token-role-${name}`);
  await edit();
  await expect(by(page, "card-edit-hund-token-roles")).toContainText(
    "Token-Rollen (optional)",
  );
  for (const word of ["Katze", "Der"]) {
    await part("token").fill(word);
    await expect(part("add")).toBeDisabled();
    await expect(part("error")).toContainText(
      `"${word}" kommt so nicht in der Vorderseite vor.`,
    );
  }
  await expect(part("select").locator("option")).toHaveText([
    "Artikel",
    "Substantiv",
    "Verb",
    "Adjektiv",
    "Präposition",
    "Genus-Marker",
    "Tempus-Marker",
  ]);
  await part("token").fill("Hund");
  await part("select").selectOption({ label: "Substantiv" });
  await part("add").click();
  const row = part("row");
  await expect(row).toContainText("Hund");
  await expect(row).toContainText("Substantiv");
  await part("token").fill("Hund");
  await expect(part("error")).toHaveText('"Hund" ist schon annotiert.');
  await part("token").fill("");
  await by(page, "card-edit-save-hund").click();
  await edit();
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Substantiv");

  await page.setViewportSize({ width: 375, height: 812 });
  const word = (await part("token").boundingBox())!;
  const role = (await part("select").boundingBox())!;
  expect(role.y).toBeGreaterThanOrEqual(word.y + word.height);
  expect(role.x + role.width).toBeLessThanOrEqual(375);
});
