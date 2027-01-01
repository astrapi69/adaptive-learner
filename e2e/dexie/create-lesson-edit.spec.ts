/**
 * Editing own lessons in the lesson creator (#4357 wave 5, TS-0054).
 * Dexie build, no backend, no AI key; the lessons come from an imported set.
 */

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import {
  importOwnSet,
  lessonLink,
  openManage,
  OWN_SET,
} from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

const EDIT = `/create-lesson/edit/user-generated/${OWN_SET}`;
const step = (page: Page, n: number) => by(page, `create-lesson-step-${n}`);
const nextStep = (page: Page) => by(page, "create-lesson-next").click();

/** A lesson of a text and questions, without any card. */
const textLesson = (id: string) => ({
  cards: [],
  steps: [
    { id: "t", type: "theory", title: `Text ${id}`, body: "Ein Text." },
    ...["a", "b"].map((name) => ({
      id: name,
      type: "exercise",
      exercise: freeText(name, `Frage ${id}${name}`, "antwort"),
    })),
  ],
});
/** A lesson of four cards and one question. */
const cardLesson = (id: string) => ({
  cards: ["un", "deux", "trois", "quatre"].map((front, i) => ({
    id: `c${i}`,
    front,
    back: `${i + 1}`,
  })),
  steps: [
    {
      id: "a",
      type: "exercise",
      exercise: freeText("a", `Frage ${id}`, "merci"),
    },
  ],
});

/** The stored lessons of a set, as they are. */
const stored = async (page: Page) =>
  (await readTable(page, "contentSetFiles"))
    .filter((row) => String(row.set_pk).includes(OWN_SET))
    .map((row) => JSON.stringify(row))
    .sort();

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0392, TC-0397: the title comes first and is required, and the templates stay folded behind it", async ({
  page,
}) => {
  await page.goto("/create-lesson");
  const title = by(page, "create-lesson-title");
  await expect(title).toBeFocused();
  const toggle = by(page, "create-lesson-templates-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toContainText("Mit Vorlage starten");
  await expect(toggle).toContainText("Leere Lektion");
  expect((await title.boundingBox())!.y).toBeLessThan(
    (await toggle.boundingBox())!.y,
  );
  await toggle.click();
  const templates = by(page, "create-lesson-templates-body").getByRole(
    "button",
  );
  await expect(templates).toHaveCount(6);
  const second = templates.nth(1);
  const name = (await second.innerText()).split("\n")[0];
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toContainText(name);

  await toggle.click();
  await by(page, "template-knowledge-from-text").click();
  await expect(by(page, "create-lesson-title-error")).toHaveText(
    "Ein Titel ist erforderlich.",
  );
  await expect(by(page, "create-lesson-book-step")).toHaveCount(0);
  await title.fill("Aus Text");
  await by(page, "template-knowledge-from-text").click();
  await expect(by(page, "create-lesson-book-step")).toBeVisible();
});

test("TC-0405, TC-0406: a corrected answer is saved into the same lesson and keeps its review card; a copy starts without progress", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], cardLesson);
  await page.goto(lessonLink("01"));
  await by(page, "free-text-input").fill("zzzzz");
  await by(page, "lesson-check").click();
  const mistakes = async () =>
    (await readTable(page, "elementErrors")).map(
      (row) => `${row.set_id} ${row.element_key} ${row.error_count}`,
    );
  await expect.poll(mistakes).toEqual([`${OWN_SET} merci 1`]);

  await openManage(page);
  await by(page, `set-lesson-edit-${OWN_SET}-01.json`).click();
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await nextStep(page);
  await expect(by(page, "card-list")).toContainText("quatre");
  await nextStep(page);
  await by(page, "exercise-edit-a").click();
  await by(page, "exercise-edit-accept-a-remove-0").click();
  await by(page, "exercise-edit-accept-a-input").fill("merci !");
  await by(page, "exercise-edit-accept-a-add").click();
  await by(page, "exercise-edit-save-a").click();
  await nextStep(page);
  await expect(by(page, "check-schemaValid")).toHaveAttribute(
    "data-pass",
    "true",
  );
  await expect(by(page, "create-lesson-edit-note")).toBeVisible();
  await expect(by(page, "create-lesson-save-local")).toHaveText(
    "Änderungen speichern",
  );
  await expect(by(page, "create-lesson-save-copy")).toHaveText(
    "Als Kopie speichern",
  );
  await expect(by(page, "create-lesson-copy-progress-note")).toContainText(
    "Eine Kopie startet ohne Lernfortschritt",
  );
  await by(page, "create-lesson-save-local").click();
  await expect(page.locator(".Toastify__toast")).toContainText([
    /1 Wiederholungskarte.* übernommen/,
  ]);
  expect(await mistakes()).toEqual([`${OWN_SET} merci ! 1`]);

  await page.goto(EDIT);
  for (const shown of ["create-lesson-step-1", "card-list", "exercise-list"]) {
    await expect(by(page, shown)).toBeVisible();
    await nextStep(page);
  }
  await by(page, "create-lesson-save-copy").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const sets = (await readTable(page, "contentSets")).map((row) => row.set_id);
  expect(sets).toHaveLength(2);
  expect(await mistakes()).toEqual([`${OWN_SET} merci ! 1`]);
  const played = await readTable(page, "lessonProgress");
  expect(played.map((row) => row.set_id)).toEqual([OWN_SET]);
});

test("TC-0408, TC-0409: a lesson without cards opens its exercises directly and can be saved with only two", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], textLesson);
  const before = await stored(page);
  expect(before.join()).toContain("Frage 01a");
  await page.goto(EDIT);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
  await nextStep(page);
  await expect(by(page, "exercise-list")).toContainText("Frage 01a");
  await expect(by(page, "exercise-list")).toContainText("Frage 01b");
  await expect(by(page, "card-list")).toHaveCount(0);
  await expect(by(page, "exercise-gen-missing")).toHaveCount(0);
  await expect(by(page, "exercise-generate")).toHaveCount(0);
  await nextStep(page);
  await expect(by(page, "create-lesson-checklist")).not.toContainText("Karten");
  await expect(by(page, "check-schemaValid")).toHaveAttribute(
    "data-pass",
    "true",
  );
  expect(await stored(page)).toEqual(before);
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();

  await page.goto(lessonLink("01"));
  await expect(page.locator("main")).toContainText("Ein Text.");
  await by(page, "lesson-next").click();
  await expect(page.locator("main")).toContainText("Frage 01a");
});

test("TC-0410, TC-0411: the lessons of a set are edited one at a time, on the same step, and the others stay", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], textLesson);
  await page.goto(EDIT);
  const select = by(page, "create-lesson-lesson-select");
  await expect(select).toContainText("Lektion 01");
  const choose = () => select.selectOption("1");
  await nextStep(page);
  await by(page, "exercise-edit-a").click();
  await by(page, "exercise-edit-prompt-a").fill("Geändert");
  await by(page, "exercise-edit-save-a").click();
  await choose();
  await expect(by(page, "create-lesson-switch-confirm")).toContainText(
    "Lektion wechseln?",
  );
  await by(page, "create-lesson-switch-keep").click();
  await expect(by(page, "exercise-list")).toContainText("Geändert");
  await choose();
  await by(page, "create-lesson-switch-discard").click();
  await expect(by(page, "exercise-list")).toContainText("Frage 02a");

  await by(page, "exercise-edit-a").click();
  await by(page, "exercise-edit-prompt-a").fill("Neue Frage");
  await by(page, "exercise-edit-save-a").click();
  await nextStep(page);
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const files = (await stored(page)).join();
  expect(files).toContain("Frage 01a");
  expect(files).toContain("Neue Frage");
  expect(files).not.toContain("Frage 02a");
  expect(files).not.toContain("Geändert");
  await page.goto("/content?tab=import");
  await expect(by(page, `my-lesson-${OWN_SET}`)).toContainText("Own Demo");
});
