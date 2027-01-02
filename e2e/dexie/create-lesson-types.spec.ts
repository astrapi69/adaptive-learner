/**
 * Writing a new lesson in the lesson creator: the extension types, what
 * sharing asks for on top of saving, and a title that is taken (#4357
 * wave 5, TS-0054). Dexie build, no backend, no AI key.
 */

import { expect, test, type Page } from "@playwright/test";

import { declineDraftPrompt } from "../helpers";
import { CLIP } from "../helpers/exercise-lesson";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { readTable } from "../helpers/versioned-set";

const nextStep = (page: Page) => by(page, "create-lesson-next").click();
const nextInLesson = (page: Page) => by(page, "lesson-next").click();
const WORDS = [
  ["house", "Haus"],
  ["window", "Fenster"],
  ["door", "Tür"],
  ["kitchen", "Küche"],
  ["garden", "Garten"],
];

async function startLesson(page: Page, title: string): Promise<void> {
  await page.goto("/create-lesson");
  await expect(by(page, "create-lesson-page")).toBeVisible();
  await declineDraftPrompt(page);
  await by(page, "create-lesson-title").fill(title);
}

/** From step 1: five cards, then the exercise step. */
async function addCards(page: Page): Promise<void> {
  await nextStep(page);
  for (const [front, back] of WORDS) {
    await by(page, "card-front-input").fill(front);
    await by(page, "card-back-input").fill(back);
    await by(page, "card-add-button").click();
  }
  await nextStep(page);
  await expect(by(page, "create-lesson-step-3")).toBeVisible();
}

/** The id of the one open extension editor. */
async function openEditor(page: Page): Promise<string> {
  const editor = page.locator('[data-testid^="exercise-ext-editor-"]');
  const id = await editor.getAttribute("data-testid");
  return id!.replace("exercise-ext-editor-", "");
}

async function addTo(page: Page, list: string, text: string): Promise<void> {
  await by(page, `${list}-input`).fill(text);
  await by(page, `${list}-add`).click();
}

/** Add an accepted answer in the open exercise editor. */
async function addAnswer(page: Page, answer: string): Promise<void> {
  const list = '[data-testid^="exercise-edit-accept-"]';
  await page.locator(`${list}[data-testid$="-input"]`).fill(answer);
  await page.locator(`${list}[data-testid$="-add"]`).click();
}

/** Write a question with one accepted answer on the exercise step. */
async function addFreeText(page: Page, answer: string): Promise<void> {
  await by(page, "exercise-add").click();
  await by(page, "exercise-add-type-free_text").click();
  await page
    .locator('[data-testid^="exercise-edit-prompt-"]')
    .fill(`Frage ${answer}`);
  await addAnswer(page, answer);
  await page.locator('[data-testid^="exercise-edit-save-"]').click();
}

/** The stored files of all own lessons. */
const files = async (page: Page) =>
  (await readTable(page, "contentSetFiles")).map((row) => JSON.stringify(row));

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson", async ({
  page,
}) => {
  test.slow();
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      document.documentElement.dataset.played = this.src;
      return Promise.resolve();
    };
  });
  await startLesson(page, "Erweiterungen");
  await by(page, "create-lesson-templates-toggle").click();
  await by(page, "template-extensions").click();
  const add = async (type: string): Promise<string> => {
    await by(page, "extension-add").click();
    await by(page, `extension-add-type-${type}`).click();
    const id = await openEditor(page);
    await by(page, `exercise-ext-prompt-${id}`).fill(`Aufgabe ${type}`);
    await expect(by(page, `exercise-ext-save-${id}`)).toBeDisabled();
    return id;
  };
  const save = (id: string) => by(page, `exercise-ext-save-${id}`).click();
  /** Fill the first question: two options, the first one right. */
  const choice = async (base: string): Promise<void> => {
    await by(page, `${base}-prompt`).fill("2+2?");
    await by(page, `${base}-opt-text-0`).fill("4");
    await by(page, `${base}-opt-text-1`).fill("5");
    const right = by(page, `${base}-opt-correct-0`);
    if (!(await right.isChecked())) await right.click();
  };

  let id = await add("dictation");
  const file = by(page, `exercise-ext-dict-audio-file-${id}`);
  const clip = Buffer.from(CLIP.split(",")[1], "base64");
  const problem = by(page, `exercise-ext-dict-audio-error-${id}`);
  await file.setInputFiles({
    name: "film.mp4",
    mimeType: "video/mp4",
    buffer: clip,
  });
  await expect(problem).toBeVisible();
  await file.setInputFiles({
    name: "lang.wav",
    mimeType: "audio/wav",
    buffer: Buffer.concat([clip, Buffer.alloc(2 * 1024 * 1024)]),
  });
  await expect(problem).toContainText("2");
  await file.setInputFiles({
    name: "clip.wav",
    mimeType: "audio/wav",
    buffer: clip,
  });
  await expect(problem).toHaveCount(0);
  await expect(
    by(page, `exercise-ext-dict-audio-preview-${id}`),
  ).toHaveAttribute("src", /^data:audio\//);
  const path = by(page, `exercise-ext-dict-audio-${id}`);
  await expect(path).toHaveValue("");
  await by(page, `exercise-ext-dict-audio-remove-${id}`).click();
  await expect(by(page, `exercise-ext-dict-audio-preview-${id}`)).toHaveCount(
    0,
  );
  await path.fill("assets/audio/clip.mp3");
  await expect(path).toHaveValue("assets/audio/clip.mp3");
  await path.fill("");
  await file.setInputFiles({
    name: "clip.wav",
    mimeType: "audio/wav",
    buffer: clip,
  });
  await addTo(page, `exercise-ext-dict-accept-${id}`, "bonjour");
  await save(id);

  id = await add("reading-comprehension");
  await by(page, `exercise-ext-rc-passage-${id}`).fill("Zwei plus zwei.");
  await choice(`exercise-ext-rc-q-${id}-0`);
  await save(id);

  id = await add("graded-quiz");
  await choice(`exercise-ext-gq-q-${id}-0`);
  await save(id);

  id = await add("image-description");
  await by(page, `exercise-ext-imgdesc-${id}-image-file`).setInputFiles({
    name: "bild.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await expect(
    by(page, `exercise-ext-imgdesc-${id}-image-preview`),
  ).toBeVisible();
  await expect(by(page, `exercise-ext-save-${id}`)).toBeDisabled();
  await addTo(page, `exercise-ext-imgdesc-accept-${id}`, "ein Punkt");
  await save(id);

  id = await add("speak-and-record");
  await expect(by(page, `exercise-ext-type-select-${id}`)).toHaveCount(0);
  await by(page, `exercise-ext-sar-sentence-${id}`).fill("Je parle.");
  await save(id);

  await nextStep(page);
  await expect(by(page, "extension-review-count")).toHaveText("5");
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const stored = (await files(page)).join();
  for (const type of [
    "dictation",
    "graded-quiz",
    "image-description",
    "reading-comprehension",
    "speak-and-record",
  ])
    expect(stored).toContain(`ext:al-${type}@1`);

  await by(page, "create-lesson-play").click();
  await nextInLesson(page);
  await by(page, "listen-first").click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-played",
    /^data:audio\//,
  );
  const answered = async (type: string): Promise<void> => {
    await by(page, "lesson-check").click();
    await expect(by(page, `${type}-result`)).toHaveAttribute(
      "data-result",
      /^(correct|passed)$/,
    );
    await nextInLesson(page);
  };
  await by(page, "dictation-input").fill("bonjour");
  await answered("dictation");
  await expect(by(page, "reading-comprehension-passage")).toHaveText(
    "Zwei plus zwei.",
  );
  for (const type of ["reading-comprehension", "graded-quiz"]) {
    await by(page, `${type}-question-0`)
      .getByText("4", { exact: true })
      .click();
    await answered(type);
  }
  await expect(by(page, "image-description-image")).toBeVisible();
  await by(page, "image-description-input").fill("ein Punkt");
  await answered("image-description");
  const speaking = by(page, "speak-and-record-exercise");
  await expect(speaking).not.toContainText("Je parle.");
  await by(page, "speak-and-record-show").click();
  await expect(speaking).toContainText("Je parle.");
});

test("TC-0928: one exercise is enough to save; sharing names what it still needs", async ({
  page,
}) => {
  await startLesson(page, "Minima");
  await addCards(page);
  await nextStep(page);
  await expect(by(page, "create-lesson-exercise-error")).toHaveText(
    "Erstelle mindestens eine Übung, um fortzufahren.",
  );
  await addFreeText(page, "house");
  await expect(by(page, "exercise-min-hint")).toHaveText(
    "Zum Teilen sind mindestens 5 Übungen nötig",
  );
  await nextStep(page);
  const needed = by(page, "create-lesson-share-checklist");
  await expect(needed.locator("li")).toHaveCount(3);
  await expect(needed).toContainText("Nötig zum Teilen");
  await expect(needed.locator('[data-pass="false"]')).toHaveCount(3);
  await expect(by(page, "create-lesson-save-local")).toBeEnabled();
  await expect(by(page, "create-lesson-save-share")).toBeDisabled();
});

test("TC-0928: with enough exercises and answers the lesson can be shared at once", async ({
  page,
}) => {
  await startLesson(page, "Teilen");
  await addCards(page);
  await by(page, "exercise-count-slider").fill("10");
  await by(page, "exercise-generate").click();
  await nextStep(page);
  const enough = by(page, "check-exerciseMinimums");
  const share = by(page, "create-lesson-save-share");
  await expect(enough).toHaveAttribute("data-pass", "true");
  await expect(share).toBeEnabled();

  await by(page, "create-lesson-back").click();
  await addFreeText(page, "house");
  await nextStep(page);
  await expect(enough).toHaveAttribute("data-pass", "false");
  await expect(share).toBeDisabled();

  await by(page, "create-lesson-back").click();
  await by(page, "exercise-list")
    .locator('[data-testid^="exercise-row-"]', { hasText: "Frage house" })
    .locator('[data-testid^="exercise-edit-"]')
    .click();
  await addAnswer(page, "the house");
  await page.locator('[data-testid^="exercise-edit-save-"]').click();
  await nextStep(page);
  await expect(enough).toHaveAttribute("data-pass", "true");
  await by(page, "create-lesson-save-share").click();
  const wizard = page.getByRole("dialog");
  await expect(
    wizard.locator('[data-testid^="share-wizard-step-"]'),
  ).toBeVisible();
  await expect(wizard).toContainText("Teilen");
  await expect(by(page, "share-wizard-next")).toBeEnabled();
});

test("TC-1017: a lesson with a title that is taken gets its own set and leaves the other alone", async ({
  page,
}) => {
  for (const answer of ["house", "door"]) {
    await startLesson(page, "Zweimal");
    await addCards(page);
    await addFreeText(page, answer);
    await nextStep(page);
    await by(page, "create-lesson-save-local").click();
    await expect(by(page, "create-lesson-saved")).toBeVisible();
  }
  const sets = (await readTable(page, "contentSets")).map((row) =>
    String(row.set_id),
  );
  expect(sets).toHaveLength(2);
  expect(sets.sort()[1]).toBe(`${sets[0]}-copy`);
  const all = await files(page);
  for (const answer of ["house", "door"])
    expect(all.filter((file) => file.includes(`Frage ${answer}`))).toHaveLength(
      1,
    );
});

test("TC-0423: the picker offers the extension types as a group of their own, and one chosen there is kept", async ({
  page,
}) => {
  await startLesson(page, "Bunt");
  await addCards(page);
  await by(page, "exercise-add").click();
  await expect(by(page, "exercise-add-ext-group")).toHaveText(
    "Erweiterungstypen",
  );
  const names = await page
    .locator('[data-testid^="exercise-add-type-"]')
    .allInnerTexts();
  expect(new Set(names).size).toBe(names.length);
  for (const type of [
    "dictation",
    "categorization",
    "error-correction",
    "reading-comprehension",
    "graded-quiz",
    "image-description",
    "speak-and-record",
  ])
    await expect(by(page, `exercise-add-type-${type}`)).toBeEnabled();

  await by(page, "exercise-add-type-reading-comprehension").click();
  const id = await openEditor(page);
  await by(page, `exercise-ext-prompt-${id}`).fill("Lies genau.");
  await by(page, `exercise-ext-rc-passage-${id}`).fill("Zwei plus zwei.");
  const base = `exercise-ext-rc-q-${id}-0`;
  await by(page, `${base}-prompt`).fill("2+2?");
  await by(page, `${base}-opt-text-0`).fill("4");
  await by(page, `${base}-opt-text-1`).fill("5");
  const right = by(page, `${base}-opt-correct-0`);
  if (!(await right.isChecked())) await right.click();
  await by(page, `exercise-ext-save-${id}`).click();
  await nextStep(page);
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  expect((await files(page)).join()).toContain(
    "ext:al-reading-comprehension@1",
  );
  await by(page, "create-lesson-play").click();
  await nextInLesson(page);
  await expect(by(page, "reading-comprehension-passage")).toBeVisible();
  await page.reload();
  await expect(by(page, "reading-comprehension-passage")).toHaveText(
    "Zwei plus zwei.",
  );
});

test("TC-0407: a generated lesson of core types can be opened again and saved", async ({
  page,
}) => {
  await startLesson(page, "Wieder offen");
  await addCards(page);
  await by(page, "exercise-count-slider").fill("10");
  await by(page, "exercise-generate").click();
  await nextStep(page);
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const before = await files(page);

  await page.goto("/content?tab=import");
  await page
    .locator('[data-testid^="my-lesson-"][data-testid$="-edit"]')
    .click();
  await expect(by(page, "create-lesson-title")).toHaveValue("Wieder offen");
  for (let step = 0; step < 3; step++) await nextStep(page);
  await expect(by(page, "check-schemaValid")).toHaveAttribute(
    "data-pass",
    "true",
  );
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  expect(await files(page)).toHaveLength(before.length);
});
