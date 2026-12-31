/**
 * What game mode gives for good answers: the streak chip, the "+1", the
 * checkpoints and the game tickets (#2874, #2889, #3216; #4357 wave 5).
 * Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import {
  GAME,
  HEARTS,
  WORDS,
  answer,
  by,
  lessonOf,
  play,
  prefer,
} from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink } from "../helpers/own-set";
import { readTable } from "../helpers/versioned-set";

const animation = (page: Page, id: string) =>
  by(page, id).evaluate((node) => getComputedStyle(node).animationName);

/** Answer the step at hand and go on. */
async function step(page: Page, index: number, right: boolean): Promise<void> {
  await answer(page, index, right);
  await by(page, "lesson-next").click();
}

/** Play a lesson as an exam, which shows no result before its end. */
async function playExam(page: Page, id: string, words: number): Promise<void> {
  await page.goto(lessonLink(id));
  for (let index = 0; index < words; index += 1) {
    await expect(by(page, "lesson-progress-bar")).toContainText(
      `Schritt ${index + 1} von ${words}`,
    );
    for (const id of ["lesson-combo", "answer-float-point"]) {
      await expect(by(page, id)).toHaveCount(0);
    }
    await by(page, "free-text-input").fill(WORDS[index]);
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page, { migrationOffer: "none" });
});

test.describe("the effects of a good answer", () => {
  test("TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(6));
    await prefer(page, GAME);
    const chip = by(page, "lesson-combo");
    await page.goto(lessonLink("01"));
    await answer(page, 0, true);
    await expect(chip).toHaveCount(0);
    const point = by(page, "answer-float-point");
    await expect(point).toHaveText("+1");
    expect(await animation(page, "answer-float-point")).toBe("juice-float-up");
    await expect(point).toHaveCSS("opacity", "0");
    const mark = by(page, "answer-pulse").locator("svg");
    await expect(mark).toHaveCSS("animation-name", "lernfunke-hop");
    await by(page, "lesson-next").click();
    for (const [index, text] of [
      [1, "x2"],
      [2, "x3"],
    ] as const) {
      await answer(page, index, true);
      await expect(chip).toHaveText(text);
      expect(await animation(page, "lesson-combo")).toBe("lernfunke-hop");
      await by(page, "lesson-next").click();
    }
    await answer(page, 3, false);
    await expect(chip).toHaveCount(0);
    await expect(point).toHaveCount(0);
    await expect(mark).toHaveCSS("animation-name", "matching-shake");
    await by(page, "lesson-next").click();
    await step(page, 4, true);
    await answer(page, 5, true);
    await expect(chip).toHaveText("x2");
    await by(page, "lesson-next").click();
    await expect(by(page, "lesson-combo-best")).toContainText("Beste Serie: 3");
    await expect(chip).toHaveCount(0);

    await play(page, "02", "rwrwrw");
    await expect(by(page, "lesson-combo-best")).toHaveCount(0);
  });

  test("TC-0264: two checkpoints light up at one and two thirds of the way", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], (id) =>
      lessonOf(id === "01" ? 3 : 2),
    );
    await prefer(page, GAME);
    const reached = async () => [
      await by(page, "lesson-checkpoint-33").getAttribute("data-reached"),
      await by(page, "lesson-checkpoint-67").getAttribute("data-reached"),
    ];
    await page.goto(lessonLink("01"));
    await expect(by(page, "free-text-input")).toBeVisible();
    expect(await reached()).toEqual(["false", "false"]);
    const colorOf = (id: string) =>
      by(page, id).evaluate((node) => getComputedStyle(node).backgroundColor);
    const unlit = await colorOf("lesson-checkpoint-33");
    await step(page, 0, true);
    await expect.poll(reached).toEqual(["true", "false"]);
    expect(await animation(page, "lesson-checkpoint-33")).toBe("lernfunke-pop");
    expect(await colorOf("lesson-checkpoint-33")).not.toBe(unlit);
    expect(await colorOf("lesson-checkpoint-67")).toBe(unlit);
    await step(page, 1, false);
    await expect.poll(reached).toEqual(["true", "true"]);

    await page.goto(lessonLink("02"));
    await expect(by(page, "free-text-input")).toBeVisible();
    await expect(by(page, "lesson-checkpoint-33")).toHaveCount(0);
  });

  test("TC-0267: without game mode there is none of it, and with reduced motion nothing moves", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
    await page.goto(lessonLink("01"));
    await step(page, 0, true);
    await answer(page, 1, true);
    await expect(by(page, "answer-pulse")).toBeVisible();
    for (const id of [
      "lesson-combo",
      "lesson-checkpoint-33",
      "answer-float-point",
    ]) {
      await expect(by(page, id)).toHaveCount(0);
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await prefer(page, GAME);
    await page.goto(lessonLink("02"));
    await step(page, 0, true);
    await answer(page, 1, true);
    await expect(by(page, "lesson-combo")).toHaveText("x2");
    expect(await animation(page, "lesson-combo")).toBe("none");
    expect(await animation(page, "lesson-checkpoint-33")).toBe("none");
    await expect(by(page, "answer-float-point")).not.toBeVisible();
  });
});

test.describe("game tickets", () => {
  const TICKET = "summary-ticket-reward";
  const NONE = "summary-ticket-none";

  /** The balance the arcade shows. */
  async function balance(page: Page): Promise<string> {
    await page.goto("/arcade");
    return by(page, "arcade-tickets").innerText();
  }

  test("TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(2));
    await prefer(page, HEARTS);
    await play(page, "01", "rr");
    await expect(by(page, TICKET)).toContainText("2 Spiel-Tickets");
    await expect
      .poll(async () => (await readTable(page, "lessonProgress"))[0]?.status)
      .toBe("completed");
    await by(page, "summary-ticket-play").click();
    await expect(page).toHaveURL(/\/arcade$/);
    await expect(by(page, "arcade-tickets")).toContainText("2");

    await page.goto(lessonLink("01"));
    await expect(by(page, NONE)).toContainText("schon abgeschlossen");
    await expect(by(page, TICKET)).toHaveCount(0);
    expect(await balance(page)).toContain("2");

    await prefer(page, { "lesson.playful_hearts": "false" });
    await page.goto(lessonLink("01"));
    await by(page, "lesson-summary-repeat").click();
    await step(page, 0, true);
    await step(page, 1, true);
    await expect(by(page, TICKET)).toBeVisible();
    expect(await balance(page)).toContain("3");
  });

  test("TC-0243, TC-0913: a corrected run earns none, and the summary says why", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await importOwnSet(page, ["01", "02", "03"], () => lessonOf(2));
    await prefer(page, GAME);
    await play(page, "01", "rw");
    await expect(by(page, NONE)).toContainText("Diesmal kein Ticket");
    await expect(by(page, NONE)).toContainText("ohne Fehler");
    await by(page, "lesson-summary-fix-mistakes").click();
    const block = by(page, "lesson-correction-block");
    await block.getByRole("textbox").fill(WORDS[1]);
    await by(page, "lesson-correction-block-check").click();
    await by(page, "lesson-correction-block-advance").click();
    await expect(by(page, TICKET)).toHaveCount(0);
    expect(await balance(page)).toContain("0");

    await prefer(page, { "lesson.playful_ticket_cap": "1" });
    await play(page, "02", "rr");
    await expect(by(page, TICKET)).toBeVisible();
    await play(page, "03", "rr");
    await expect(by(page, NONE)).toContainText("Maximum von 1");
    for (const off of ["lesson.playful_tickets", "lesson.playful_arcade"]) {
      await prefer(page, { [off]: "false" });
      await page.goto(lessonLink("01"));
      await expect(by(page, "lesson-summary")).toBeVisible();
      await expect(by(page, NONE)).toHaveCount(0);
      await prefer(page, { [off]: "true" });
    }
  });

  test("TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
    await prefer(page, { ...GAME, "lesson.default_mode": "exam" });
    await playExam(page, "01", 3);
    await expect(by(page, TICKET)).toBeVisible();
    expect(await balance(page)).toContain("1");
    await expect(by(page, "arcade-ticket-play-snake")).toBeVisible();
    await expect(by(page, "arcade-unlock-snake")).toBeVisible();

    await prefer(page, { "lesson.playful_tickets": "false" });
    await page.reload();
    await expect(by(page, "arcade-unlock-snake")).toBeVisible();
    await expect(by(page, "arcade-play-memory")).toBeVisible();
    await expect(by(page, "arcade-ticket-play-snake")).toHaveCount(0);
    await expect(by(page, "arcade-tickets")).toHaveCount(0);
  });
});
