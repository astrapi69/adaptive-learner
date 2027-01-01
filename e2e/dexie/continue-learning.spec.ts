/**
 * "Continue learning" on the dashboard, the paused lessons and the finish of
 * a lesson, played with an own set (#4357 wave 5).
 *
 * Dexie build, no backend. Days pass on the page clock.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import {
  answer,
  by,
  lessonOf,
  play,
  prefer,
  settledXp,
} from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import {
  importOwnSet,
  learnerData,
  lessonLink,
  OWN_SET,
} from "../helpers/own-set";
import { readTable } from "../helpers/versioned-set";

const DAY = 86_400_000;
const row = (page: Page, part: string) =>
  by(page, `continue-learning-${part}-${OWN_SET}`);

/** Play a lesson to its summary and wait until it is stored as completed. */
async function finish(page: Page, id: string, answers: string): Promise<void> {
  await play(page, id, answers);
  await expect
    .poll(async () => (await learnerData(page)).progress)
    .toContain(`${id}.json completed`);
}

/** Leave the lesson over the logo, which leads to the dashboard. */
async function leaveOverLogo(page: Page): Promise<void> {
  await page.locator("a.nav-brand").click();
  await page.waitForURL("**/dashboard");
  await expect(by(page, "continue-learning")).toBeVisible();
}

/** Answer the first step and leave, which pauses the lesson at step 2. */
async function pauseAtStepTwo(page: Page, id: string): Promise<void> {
  await page.goto(lessonLink(id));
  await answer(page, 0, true);
  await by(page, "lesson-next").click();
  await expect(by(page, "free-text-input")).toHaveValue("");
  await leaveOverLogo(page);
  await expect
    .poll(async () => (await learnerData(page)).progress)
    .toContain(`${id}.json paused`);
}

/** Take the row, which must be of the given kind, out with its X. */
async function hideRow(page: Page, kind: string): Promise<void> {
  await page.goto("/dashboard");
  await expect(row(page, kind)).toBeVisible();
  await row(page, "dismiss").click();
  await expect(row(page, "item")).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await page.clock.setSystemTime(Date.now());
  await completeOnboarding(page);
});

test("TC-0639, TC-0641: the row names the step of eight at which the lesson goes on", async ({
  page,
}) => {
  const lesson = lessonOf(5);
  const theory = [1, 2, 3].map((n) => ({
    id: `t${n}`,
    type: "theory",
    title: `Theorie ${n}`,
    body: `Text ${n}`,
  }));
  const [first, ...rest] = lesson.steps;
  await importOwnSet(page, ["01", "02"], () => ({
    ...lesson,
    steps: [first, ...theory, ...rest],
  }));
  await page.goto(lessonLink("01"));
  await answer(page, 0, true);
  for (const n of [1, 2, 3]) {
    await by(page, "lesson-next").click();
    await expect(by(page, "lesson-page")).toContainText(`Text ${n}`);
  }
  await by(page, "nav-hamburger").click();
  await by(page, "nav-dashboard").click();
  await expect(row(page, "resume")).toHaveText("Fortsetzen · Schritt 4/8");
  await row(page, "link").click();
  await by(page, "lesson-resume-continue").click();
  await expect(by(page, "lesson-page")).toContainText("Text 3");
});

test.describe("a set of three lessons", () => {
  test.beforeEach(async ({ page }) => {
    await importOwnSet(page, ["01", "02", "03"], () => lessonOf(3));
  });

  test("TC-0622, TC-0623: a finished set says so and leads back to the last lesson played", async ({
    page,
  }) => {
    for (const id of ["01", "02", "03"]) await finish(page, id, "rrr");
    await page.goto("/dashboard");
    await expect(row(page, "badge")).toHaveText("Set abgeschlossen");
    await expect(
      row(page, "link").locator(
        "svg.lucide-circle-check, svg.lucide-check-circle-2",
      ),
    ).toBeVisible();
    await expect(row(page, "complete").getByRole("img")).toHaveAccessibleName(
      /3 .*3/,
    );
    await row(page, "link").click();
    await expect(page).toHaveURL(new RegExp(`${OWN_SET}/03\\.json$`));
    await expect(by(page, "lesson-page")).toContainText("Lektion 03");
  });

  test("TC-0622: a set is finished only when every lesson is, in any order (#4461)", async ({
    page,
  }) => {
    await finish(page, "03", "rrr");
    await page.goto("/dashboard");
    await expect(row(page, "next")).toContainText("Lektion 01");
    await expect(row(page, "badge")).toHaveCount(0);
    await finish(page, "02", "rrr");
    await page.goto("/dashboard");
    await expect(row(page, "next")).toContainText("Lektion 01");
    await finish(page, "01", "rrr");
    await page.goto("/dashboard");
    await expect(row(page, "badge")).toHaveText("Set abgeschlossen");
  });

  test("TC-0631: the rows to resume, for the next lesson and for a finished set have an X", async ({
    page,
  }) => {
    await pauseAtStepTwo(page, "01");
    await hideRow(page, "resume");
    await page.goto(lessonLink("01"));
    await by(page, "lesson-resume-continue").click();
    for (const step of [1, 2]) {
      await answer(page, step, true);
      await by(page, "lesson-next").click();
    }
    await expect
      .poll(async () => (await learnerData(page)).progress)
      .toEqual(["01.json completed"]);
    await hideRow(page, "next");
    await finish(page, "02", "rrr");
    await finish(page, "03", "rrr");
    await hideRow(page, "complete");
  });

  test("TC-0631: a row for due reviews has an X too", async ({ page }) => {
    for (const id of ["01", "02", "03"]) await finish(page, id, "rrw");
    await page.clock.setSystemTime(Date.now() + 30 * DAY);
    await hideRow(page, "review");
  });

  test("TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else", async ({
    page,
  }) => {
    await finish(page, "01", "rrw");
    await page.goto("/dashboard");
    await expect(row(page, "item")).toBeVisible();
    const tables = ["lessonProgress", "elementErrors", "contentSets"];
    const stored = async () =>
      JSON.stringify(
        await Promise.all(tables.map((name) => readTable(page, name))),
      );
    const before = await stored();
    const due = await by(page, "review-queue-card").innerText();

    await row(page, "dismiss").click();
    await expect(row(page, "item")).toHaveCount(0);
    await expect(page.locator(".Toastify__toast")).toContainText(
      "Sobald du weiterlernst, ist es wieder da.",
    );
    await expect(by(page, "continue-learning-empty-link")).toBeVisible();

    await page.reload();
    await expect(by(page, "continue-learning-empty-link")).toBeVisible();
    await expect(row(page, "item")).toHaveCount(0);
    expect(await stored()).toBe(before);
    await expect(by(page, "review-queue-card")).toHaveText(due, {
      useInnerText: true,
    });
  });

  test("TC-0637: a hidden row stays hidden after export, deletion and import", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
    });
    await finish(page, "01", "rrr");
    await page.goto("/dashboard");
    await row(page, "dismiss").click();
    await expect(row(page, "item")).toHaveCount(0);

    await page.goto("/settings?tab=data");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      by(page, "backup-export").click(),
    ]);
    const backup = readFileSync((await download.path()) as string);
    // A device that never saw the learner: no database, no local storage.
    const cdp = await page.context().newCDPSession(page);
    const { origin } = new URL(page.url());
    await page.goto("about:blank");
    await cdp.send("Storage.clearDataForOrigin", {
      origin,
      storageTypes: "indexeddb,local_storage",
    });
    await completeOnboarding(page);
    await page.goto("/settings?tab=data");
    await by(page, "backup-file-input").setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "application/zip",
      buffer: backup,
    });
    await by(page, "backup-confirm").click();
    await expect(by(page, "backup-summary")).toBeVisible({ timeout: 15_000 });
    await page.goto("/dashboard");
    await expect
      .poll(async () => (await learnerData(page)).progress)
      .toEqual(["01.json completed"]);
    await expect(by(page, "continue-learning-empty-link")).toBeVisible();
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

    test("TC-0638: the X is 44 px wide and high and does not open the row", async ({
      page,
    }) => {
      await finish(page, "01", "rrr");
      await page.goto("/dashboard");
      const box = await row(page, "dismiss").boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
      await row(page, "dismiss").tap({ position: { x: 2, y: 2 } });
      await expect(row(page, "item")).toHaveCount(0);
      await expect(page).toHaveURL(/\/dashboard$/);
    });
  });

  test("TC-0916: an old paused lesson leaves the dashboard card but resumes with its answers", async ({
    page,
  }) => {
    await pauseAtStepTwo(page, "01");
    const card = by(page, "paused-lesson-01.json");
    await expect(card).toBeVisible();
    await page.goto("/settings?tab=data");
    await by(page, "settings-paused-retention-select").selectOption("7");
    await page.goto("/dashboard");
    await expect(card).toBeVisible();

    await page.clock.setSystemTime(Date.now() + 8 * DAY);
    await page.goto("/dashboard");
    await expect(row(page, "resume")).toBeVisible();
    await expect(card).toHaveCount(0);
    expect((await learnerData(page)).progress).toEqual(["01.json paused"]);

    await page.goto(lessonLink("01"));
    await by(page, "lesson-resume-continue").click();
    await expect(by(page, "lesson-page")).toContainText("Wort 1");
    await by(page, "lesson-prev").click();
    await expect(by(page, "free-text-input")).toHaveValue("maison");
  });

  test("TC-0976: leaving the summary over the logo leaves the lesson completed, not paused", async ({
    page,
  }) => {
    await play(page, "01", "rrr");
    await leaveOverLogo(page);
    await expect(row(page, "next")).toContainText("Lektion 02");
    await expect(row(page, "resume")).toHaveCount(0);
    await expect(by(page, "paused-lessons-card")).toHaveCount(0);
    expect((await learnerData(page)).progress).toEqual(["01.json completed"]);
  });

  test("TC-0975: the XP on the dashboard rise by the XP the summary shows", async ({
    page,
  }) => {
    // Missions are drawn by chance and pay XP of their own.
    await prefer(page, { "missions.enabled": "false" });
    await finish(page, "01", "rrr");
    const before = await settledXp(page, 0);
    await finish(page, "02", "rrr");
    const after = await settledXp(page, before);
    await expect(by(page, "lesson-summary-xp")).toContainText(
      `+${after - before} XP`,
    );
    await leaveOverLogo(page);
    await expect(by(page, "nav-xp-badge-total")).toContainText(String(after));
  });
});
