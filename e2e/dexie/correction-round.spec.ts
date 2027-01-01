/**
 * The mistakes of a lesson on its summary: the folded section, the round of
 * drills, and what fixing them does to score, stars and XP. Dexie build, no
 * backend.
 */

import { expect, test, type Page } from "@playwright/test";

import {
  by,
  lessonOf,
  play,
  prefer,
  settledXp,
  storedXp,
} from "../helpers/game-lesson";
import { createTestUser } from "../helpers/onboarding";
import { importOwnSet, lessonLink } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

const ROUND = "lesson-correction-block";

/** Open the detailed evaluation, where the folded section is. */
async function openDetails(page: Page): Promise<void> {
  await by(page, "lesson-summary-detailed-toggle").click();
  await expect(by(page, ROUND)).toBeVisible();
}

/** Fill the blank on screen and check it. */
async function drill(page: Page, answer: string): Promise<void> {
  await by(page, ROUND).getByRole("textbox").fill(answer);
  await by(page, `${ROUND}-check`).click();
}

/** The color a theme variable has on this page. */
const themeColor = (page: Page, name: string) =>
  page.evaluate((variable) => {
    const probe = document.createElement("i");
    probe.style.color = `var(${variable})`;
    document.body.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);

test.beforeEach(async ({ page }) => {
  await createTestUser(page);
  await prefer(page, { "missions.enabled": "false" });
});
const threeWords = (page: Page) =>
  importOwnSet(page, ["01", "02"], () => lessonOf(3));

test("TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP", async ({
  page,
}) => {
  await threeWords(page);
  const before = await storedXp(page);
  await play(page, "01", "wrw");
  await expect(by(page, "lesson-summary-score")).toHaveText("1 / 3");
  const gain = by(page, "lesson-summary-xp-gain");
  await expect(gain).toContainText("+38 XP");
  expect(await settledXp(page, before)).toBe(before + 38);
  await expect(by(page, "lesson-summary-score-fill-corrected")).toHaveCount(0);
  await openDetails(page);
  await by(page, `${ROUND}-expand`).click();
  await drill(page, "fromage");
  await by(page, `${ROUND}-advance`).click();
  await drill(page, "maison");
  await by(page, `${ROUND}-advance`).click();

  const check = async () => {
    await expect(gain).toContainText("+75 XP");
    await expect(by(page, "lesson-summary-stars")).toHaveAttribute(
      "aria-label",
      "3 von 3 Sternen",
    );
    await expect(by(page, "lesson-summary-message")).toHaveText(
      "Volle Punktzahl!",
    );
    await expect(by(page, "lesson-summary-score-legend")).toHaveText(
      /1 auf Anhieb.*2 nach Korrektur/,
    );
    const first = by(page, "lesson-summary-score-fill-immediate");
    const fixed = by(page, "lesson-summary-score-fill-corrected");
    await expect
      .poll(async () => {
        const [left, right] = [
          await first.boundingBox(),
          await fixed.boundingBox(),
        ];
        return Math.round(right!.width / left!.width);
      })
      .toBe(2);
    const pattern = (place: typeof first) =>
      place.evaluate((e) => getComputedStyle(e).backgroundImage);
    expect(await pattern(fixed)).toContain("repeating-linear-gradient");
    expect(await pattern(first)).not.toContain("repeating-linear-gradient");
  };
  await check();
  await expect.poll(() => storedXp(page)).toBe(before + 75);
  await page.reload();
  await check();
  expect(await storedXp(page)).toBe(before + 75);
  await openDetails(page);
  await expect(by(page, ROUND)).toContainText("Alle Fehler korrigiert!");
  await expect(by(page, ROUND).getByRole("textbox")).toHaveCount(0);
});

test("TC-0308: an exam keeps the result of the first pass", async ({
  page,
}) => {
  await threeWords(page);
  await prefer(page, { "lesson.default_mode": "exam" });
  const before = await storedXp(page);
  await page.goto(lessonLink("01"));
  for (const word of ["zzzzz", "voiture", "zzzzz"]) {
    await by(page, "free-text-input").fill(word);
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-exam-result")).toBeVisible();
  const seen = async () => [
    await by(page, "lesson-exam-result-score").textContent(),
    await by(page, "lesson-summary-stars").getAttribute("aria-label"),
    await by(page, "lesson-summary-score").textContent(),
  ];
  await expect(by(page, "lesson-exam-result-score")).toHaveText("1 / 3 (33%)");
  const earned = (await settledXp(page, before)) - before;
  const xp = by(page, "lesson-exam-result-xp");
  await expect(xp).toContainText(`+${earned} XP`);
  const first = await seen();
  await by(page, "lesson-summary-fix-mistakes").click();
  await drill(page, "fromage");
  await by(page, `${ROUND}-advance`).click();
  await drill(page, "maison");
  await by(page, `${ROUND}-advance`).click();
  await expect(by(page, "lesson-summary-score-fill-corrected")).toHaveCount(0);
  expect(await seen()).toEqual(first);
  await expect(xp).toContainText(`+${earned} XP`);
  expect(await storedXp(page)).toBe(before + earned);
  await page.reload();
  await expect(by(page, "lesson-summary")).toBeVisible();
  await expect(by(page, "lesson-summary-score-fill-corrected")).toHaveCount(0);
  await expect(by(page, "lesson-summary-score")).toHaveText(first[2]!);
});

test("TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises", async ({
  page,
}) => {
  await threeWords(page);
  await play(page, "01", "wrw");
  await openDetails(page);
  const round = by(page, ROUND);
  await expect(round).toContainText("Fehler ausbessern (2)");
  await expect(round.getByRole("textbox")).toHaveCount(0);
  await expect(page.locator("input:focus, textarea:focus")).toHaveCount(0);
  await expect(by(page, "lesson-summary-score")).toBeVisible();

  await by(page, `${ROUND}-expand`).click();
  await expect(round.getByRole("textbox")).toBeFocused();
  await expect(by(page, "lesson-correction-replay")).toHaveText(
    "Alle Übungen erneut (2)",
  );
  await by(page, "lesson-correction-replay").click();
  await expect(page).toHaveURL(/error-replay/);
  await expect(by(page, "free-text-input")).toBeVisible();
});

test("TC-0317: no card repeats the mistakes, and Enter takes the first card", async ({
  page,
}) => {
  await threeWords(page);
  await play(page, "01", "wrw");
  await openDetails(page);
  const steps = by(page, "next-step-suggestions");
  await expect(by(page, "next-step-card-next")).toBeVisible();
  await expect(steps).not.toContainText("Fehler wiederholen");
  await expect(steps.locator('[data-testid*="error"]')).toHaveCount(0);
  const first = by(page, "next-step-cta-adaptive");
  await expect(first).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/adaptive-lesson\//);
});

test("TC-0321, TC-0322: a right drill stays until Continue, and the round can be skipped", async ({
  page,
}) => {
  await threeWords(page);
  await play(page, "01", "wrw");
  await by(page, "lesson-summary-fix-mistakes").click();
  const round = by(page, ROUND);
  await expect(round).toContainText("(1 / 2)");
  await drill(page, "fromage");
  await expect(round).toContainText("Alles richtig!");
  const advance = by(page, `${ROUND}-advance`);
  await expect(advance).toBeVisible();
  await expect(round.getByTestId("cloze-input-0")).toHaveCSS(
    "border-color",
    await themeColor(page, "--success"),
  );
  // The page gets the time in which it would move on by itself.
  await page.waitForTimeout(2_500);
  await expect(round).toContainText("(1 / 2)");
  await page.keyboard.press("Enter");
  await expect(round).toContainText("(2 / 2)");

  await by(page, `${ROUND}-skip`).click();
  await expect(round.getByRole("textbox")).toHaveCount(0);
  await expect(by(page, "lesson-summary-next")).toBeVisible();
});

test("TC-0323: a wrong drill keeps the solution in view, also with auto-advance on", async ({
  page,
}) => {
  await threeWords(page);
  await prefer(page, { "lesson.auto_advance_enabled": "true" });
  await play(page, "01", "wrw");
  await by(page, "lesson-summary-fix-mistakes").click();
  const round = by(page, ROUND);
  await drill(page, "zzzzz");
  await expect(round).toContainText("0 von 1 richtig");
  await expect(round.getByTestId("cloze-input-0")).toHaveCSS(
    "border-color",
    await themeColor(page, "--danger"),
  );
  await expect(round).toContainText("Meine Antwort");
  await expect(round).toContainText("Auflösung");
  await expect(round).toContainText("fromage");
  await expect(by(page, `${ROUND}-advance`)).toHaveCount(0);
  await page.waitForTimeout(2_500);
  await expect(round).toContainText("(1 / 2)");
  await by(page, `${ROUND}-next`).click();
  await expect(round).toContainText("(2 / 2)");
});

test("TC-0319: mistakes no drill can be made of go straight to the exercises", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => ({
    cards: [],
    steps: ["eins", "zwei"].map((word, i) => ({
      id: `s${i}`,
      type: "exercise",
      exercise: freeText(`ex-${i}`, `Nummer ${i}`, word),
    })),
  }));
  await page.goto(lessonLink("01"));
  for (let i = 0; i < 2; i += 1) {
    await by(page, "free-text-input").fill("zzzzz");
    await by(page, "lesson-check").click();
    await by(page, "lesson-next").click();
  }
  await openDetails(page);
  const round = by(page, ROUND);
  await expect(round).toContainText("Wiederhole deine Fehler");
  await expect(round).toContainText(
    "Das lässt sich nicht als Schnellübung anzeigen - wiederhole stattdessen die Übungen.",
  );
  await expect(by(page, `${ROUND}-expand`)).toHaveCount(0);
  await expect(by(page, "lesson-correction-replay")).toHaveText(
    "Alle Übungen erneut (2)",
  );
});

test("a word fixed in an earlier run excuses no new mistake (#4485)", async ({
  page,
}) => {
  await threeWords(page);
  await play(page, "01", "wrr");
  await by(page, "lesson-summary-fix-mistakes").click();
  await drill(page, "maison");
  await by(page, `${ROUND}-advance`).click();
  await expect(by(page, "lesson-summary-score")).toHaveText("3 / 3");
  // The next run comes after the time in which an answer and its step
  // result count as one moment.
  await page.waitForTimeout(6_000);
  await page.getByRole("button", { name: "Erneut üben" }).click();
  for (const word of ["maison", "zzzzz", "fromage"]) {
    await by(page, "free-text-input").fill(word);
    await by(page, "lesson-check").click();
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary-score")).toHaveText("2 / 3");
  await expect(by(page, "lesson-summary-score-fill-corrected")).toHaveCount(0);
});
