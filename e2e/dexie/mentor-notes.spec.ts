/**
 * Mentor notes of an own lesson, the way into its editor, and the place of
 * the options button (#4357 wave 5).
 *
 * Dexie build, no backend; the set is imported from a ZIP file the test
 * builds, and the AI provider is answered by the test.
 */

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";
import { answer, by, lessonOf, play, WORDS } from "../helpers/game-lesson";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import {
  connectSource,
  freeText,
  openMyContent,
  playAllWrong,
  readTable,
  serveSet,
} from "../helpers/versioned-set";

const NOTE = "Das Bild fehlt";

/** Open the note of the step on screen. */
async function openNote(page: Page): Promise<void> {
  await by(page, "lesson-mentor-note-toggle").click();
  await expect(by(page, "lesson-mentor-note-text")).toBeVisible();
}

/** Write a note for the step on screen. */
async function writeNote(
  page: Page,
  category: string,
  text: string,
): Promise<void> {
  await openNote(page);
  await by(page, "lesson-mentor-note-category").selectOption(category);
  await by(page, "lesson-mentor-note-text").fill(text);
  await by(page, "lesson-mentor-note-save").click();
}

/** Wait until the notes have reached the database too: the app writes them
 *  there a moment later, and takes them from there on the next start. */
async function notesSaved(page: Page): Promise<void> {
  const key = "adaptive-learner.mentor-notes";
  await expect
    .poll(async () => {
      const row = (await readTable(page, "userData")).find(
        (entry) => entry.key === key,
      );
      const shown = await page.evaluate((name) => localStorage[name], key);
      return row !== undefined && row.value === shown;
    })
    .toBe(true);
}

/** Open the lesson on screen in the editor over its options. */
async function openEditor(page: Page): Promise<void> {
  await by(page, "lesson-options-toggle").click();
  await by(page, "lesson-edit-in-editor").click();
  await expect(by(page, "create-lesson-step-1")).toBeVisible();
}

test.describe("an own set", () => {
  test.beforeEach(async ({ page }) => {
    await createTestUser(page);
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
  });

  test("TC-0141: the options of an own lesson lead into the editor with this lesson loaded", async ({
    page,
  }) => {
    await page.goto(lessonLink("02"));
    await openEditor(page);
    expect(new URL(page.url()).pathname).toContain(
      `/create-lesson/edit/user-generated/${OWN_SET}`,
    );
    await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 02");
  });

  test("TC-0143: a note is stored with its category, opens filled in and can be removed", async ({
    page,
  }) => {
    await page.goto(lessonLink("01"));
    await writeNote(page, "unclear", NOTE);
    await notesSaved(page);
    await page.reload();
    await openNote(page);
    await expect(by(page, "lesson-mentor-note-text")).toHaveValue(NOTE);
    await expect(by(page, "lesson-mentor-note-category")).toHaveValue(
      "unclear",
    );

    await by(page, "lesson-mentor-note-remove").click();
    await notesSaved(page);
    await page.reload();
    await openNote(page);
    await expect(by(page, "lesson-mentor-note-text")).toHaveValue("");
    await expect(by(page, "lesson-mentor-note-remove")).toHaveCount(0);

    await answer(page, 0, true);
    await by(page, "lesson-next").click();
    await expect(by(page, "lesson-mentor-note-toggle")).toBeVisible();
  });

  test("TC-0145, TC-0147: the summary and the editor list the notes, and a removed note is gone everywhere", async ({
    page,
  }) => {
    await play(page, "01", "rrr");
    await expect(by(page, "lesson-mentor-summary")).toHaveCount(0);

    await page.goto(lessonLink("02"));
    for (const step of [0, 1, 2]) {
      if (step < 2) await writeNote(page, "unclear", `${NOTE} ${step}`);
      await answer(page, step, true);
      await by(page, "lesson-next").click();
    }
    const summary = by(page, "lesson-mentor-summary");
    await expect(summary).toContainText("Mentor-Notizen (2)");
    await expect(
      summary.locator('[data-testid^="lesson-mentor-summary-row-"]'),
    ).toHaveText([
      /Unklar formuliert\s*Das Bild fehlt 0/,
      /Unklar formuliert\s*Das Bild fehlt 1/,
    ]);
    await summary.locator('[data-testid$="-remove-s0"]').click();
    await expect(summary).toContainText("Mentor-Notizen (1)");

    await summary.getByRole("link").click();
    const panel = by(page, "mentor-edit-panel");
    await expect(panel).toContainText("Mentor-Notizen zu dieser Lektion (1)");
    await expect(panel).toContainText(`${NOTE} 1`);
    await panel.locator('[data-testid^="mentor-edit-remove-"]').click();
    await expect(panel).toHaveCount(0);
    await notesSaved(page);

    // A finished lesson opens on its summary; "s1" is two steps back.
    await page.goto(lessonLink("02"));
    await expect(by(page, "lesson-summary")).toBeVisible();
    await expect(by(page, "lesson-mentor-summary")).toHaveCount(0);
    await by(page, "lesson-prev").click();
    await by(page, "lesson-prev").click();
    await expect(by(page, "lesson-mentor-note-toggle")).toHaveText(
      "Mentor-Notiz",
    );
  });

  test("TC-0148: the AI suggestion for a note needs a key, shows the text, and says when nothing came back", async ({
    page,
  }) => {
    let reply = "Füge ein Bild vom Haus ein.";
    const prompts: string[] = [];
    await page.route("**/api.anthropic.com/**", (route) => {
      prompts.push(route.request().postData() ?? "");
      return route.fulfill({
        json: { id: "msg", content: [{ type: "text", text: reply }] },
      });
    });
    await page.goto(lessonLink("01"));
    await writeNote(page, "unclear", NOTE);
    await openEditor(page);
    await page
      .locator(
        '[data-testid^="mentor-edit-suggest-"][data-testid$="-disabled"]',
      )
      .hover();
    await expect(
      page.locator(
        '[data-testid^="mentor-edit-suggest-"][data-testid$="-no-key"]',
      ),
    ).toBeVisible();
    expect(prompts).toEqual([]);

    await page.goto("/settings?tab=ai");
    await by(page, "api-key-input-anthropic").fill(`sk-ant-${"a".repeat(95)}`);
    await by(page, "api-key-save-anthropic").click();
    await expect(by(page, "api-key-input-anthropic")).toHaveValue("");
    await page.goto(lessonLink("01"));
    await openEditor(page);
    const button = page.locator(
      '[data-testid^="mentor-edit-suggest-"][data-testid$="-button"]',
    );
    await button.click();
    await expect(
      page.locator('[data-testid^="mentor-edit-proposal-"]'),
    ).toHaveText(reply);
    expect(prompts.at(-1)).toContain(NOTE);

    reply = " ";
    await button.click();
    await expect(
      page.locator(
        '[data-testid^="mentor-edit-suggest-"][data-testid$="-empty"]',
      ),
    ).toBeVisible();
  });

  test("TC-0149: the options button shares the row of the progress bar", async ({
    page,
  }) => {
    for (const width of [1280, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(lessonLink("01"));
      const row = await by(page, "lesson-progress-options-row").boundingBox();
      const toggle = await by(page, "lesson-options-toggle").boundingBox();
      const bar = await by(page, "lesson-progress-options-row")
        .locator("[role=progressbar], [data-testid=lesson-progress]")
        .first()
        .boundingBox();
      if (!row || !toggle || !bar) throw new Error(`no row at ${width}`);
      const beside = bar.x + bar.width <= toggle.x;
      const below = bar.y + bar.height <= toggle.y;
      // Below 375 px the button may wrap, but never overlap.
      expect(beside || (width < 375 && below), `${width}`).toBe(true);
      if (beside) {
        expect(toggle.y, `${width}`).toBeLessThan(bar.y + bar.height);
        expect(bar.y, `${width}`).toBeLessThan(toggle.y + toggle.height);
      }
      expect(toggle.x + toggle.width, `${width}`).toBeLessThanOrEqual(width);
    }
  });
});

test("TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes", async ({
  page,
}) => {
  await serveSet(page, {
    version: "1.0.0",
    exercises: [freeText("a", "hallo", WORDS[0])],
  });
  await connectSource(page);
  await openMyContent(page);
  await page
    .locator('[data-testid^="content-set-"][data-testid$="-open"]')
    .first()
    .click();
  await by(page, "lesson-options-toggle").click();
  await expect(by(page, "lesson-mode-practice")).toBeVisible();
  await expect(by(page, "lesson-edit-in-editor")).toHaveCount(0);
  await expect(by(page, "lesson-mentor-note")).toHaveCount(0);
  await playAllWrong(page);
  await expect(by(page, "lesson-mentor-summary")).toHaveCount(0);
});
