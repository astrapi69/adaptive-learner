/**
 * Moving back and forth in a lesson, its header, and playing without a
 * learner profile (#4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import {
  check,
  exerciseLesson,
  next,
  openLesson,
} from "../helpers/exercise-lesson";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

const theory = (title: string) => ({ type: "theory", title, body: title });
const ask = (id: string) => freeText(id, `Frage ${id}`, `mot ${id}`);

const answer = async (page: Page, id: string) => {
  await by(page, "free-text-input").fill(`mot ${id}`);
  await check(page);
};

test("TC-0930: a lesson left on an earlier step opens on that step again", async ({
  page,
}) => {
  await completeOnboarding(page);
  await openLesson(
    page,
    theory("Eins"),
    ask("a"),
    theory("Zwei"),
    ask("b"),
    theory("Drei"),
  );
  const main = page.locator("main");
  await next(page);
  await answer(page, "a");
  await next(page);
  await next(page);
  await answer(page, "b");
  await next(page);
  await expect(main).toContainText("Drei");
  await by(page, "lesson-prev").click();
  await by(page, "lesson-prev").click();
  await expect(main).toContainText("Zwei");
  await page.locator("a.nav-brand").click();

  await by(page, `continue-learning-resume-${OWN_SET}`).click();
  await by(page, "lesson-resume-continue").click();
  await expect(main).toContainText("Zwei");
  await expect(main).not.toContainText("Drei");
});

test("TC-0452: with automatic advance a right answer moves on, and going back stays", async ({
  page,
}) => {
  await completeOnboarding(page);
  await page.goto("/settings?tab=learning");
  await by(page, "settings-lesson-auto-advance-toggle").click();
  await openLesson(page, ask("a"), ask("b"));
  const main = page.locator("main");
  await answer(page, "a");
  await expect(main).toContainText("Frage b");

  await by(page, "lesson-prev").click();
  await expect(main).toContainText("Frage a");
  // Longer than the delay of the automatic advance.
  await page.waitForTimeout(2500);
  await expect(main).toContainText("Frage a");
  await next(page);
  await expect(main).toContainText("Frage b");
});

test("TC-0919, TC-0453: a learner without a profile is offered one, and a lesson does not show its description", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => ({
    ...exerciseLesson(ask("a")),
    description: "Eine lange Beschreibung.",
  }));
  await page.goto(lessonLink("01"));
  const notice = by(page, "lesson-no-profile-notice");
  await expect(notice).toContainText(
    "Lege ein Lernprofil an, um deinen Fortschritt zu speichern",
  );
  await by(page, "lesson-no-profile-create").click();
  await expect(page).toHaveURL(/\/onboarding$/);

  await completeOnboarding(page);
  await page.goto(lessonLink("01"));
  await expect(by(page, "lesson-page")).toContainText("Lektion 01");
  await expect(notice).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("Beschreibung");
});
