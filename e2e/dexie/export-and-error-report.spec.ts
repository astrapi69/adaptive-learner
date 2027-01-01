/**
 * What leaves the app: a set pushed to an own GitHub repository, a result
 * copied on the desktop, and the error report (#4357 wave 5).
 *
 * Dexie build, no backend; GitHub is answered by the test.
 */

import { expect, test, type Page } from "@playwright/test";

import { by, lessonOf, play } from "../helpers/game-lesson";
import { createTestUser } from "../helpers/onboarding";
import { importOwnSet, OWN_SET, type OwnLesson } from "../helpers/own-set";

const exercise = (id: string, body: object) => ({
  id,
  type: "exercise",
  exercise: { id, ...body },
});

/** A lesson the import takes; ``more`` adds steps, ``cards`` cards. */
const clean = (more: object[] = [], cards: object[] = []): OwnLesson => ({
  cards: [
    { id: "c1", front: "Bonjour", back: "Guten Tag" },
    { id: "c2", front: "Merci", back: "Danke" },
    { id: "c3", front: "Salut", back: "Hallo" },
    ...cards,
  ],
  steps: [
    { id: "intro", type: "theory", title: "Start", body: "# Begrüßung" },
    exercise("m", {
      type: "matching",
      prompt: "Ordne zu",
      card_ids: ["c1", "c2", "c3"],
      pairs: [
        { left: "Bonjour", right: "Guten Tag" },
        { left: "Merci", right: "Danke" },
        { left: "Salut", right: "Hallo" },
      ],
    }),
    ...["Bonjour", "Merci", "Salut", "Bonjour"].map((word, n) =>
      exercise(`t${n}`, {
        type: "free_text",
        prompt: `Schreibe Wort ${n}`,
        card_ids: [`c${(n % 3) + 1}`],
        accept: [word],
      }),
    ),
    ...more,
  ],
});

/** GitHub with one empty repository; returns the paths pushed to it. */
async function serveGitHub(page: Page): Promise<string[]> {
  const pushed: string[] = [];
  await page.route("**/api.github.com/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/git/trees")) {
      const { tree } = request.postDataJSON() as { tree: { path: string }[] };
      pushed.push(...tree.map((file) => file.path));
    }
    return route.fulfill({
      status: request.method() === "POST" ? 201 : 200,
      headers: { "access-control-allow-origin": "*" },
      json: {
        login: "jane",
        default_branch: "main",
        object: { sha: "a1" },
        tree: { sha: "a2" },
        sha: "a3",
        html_url: "https://github.com/jane/deck/commit/a3",
      },
    });
  });
  return pushed;
}

/** Put this lesson in place of every stored one. The import refuses a lesson
 *  with findings; a set from before that check can still hold one. */
const replaceStored = (page: Page, lesson: OwnLesson) =>
  page.evaluate(
    (next) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const change = open.result.transaction(
            "contentSetFiles",
            "readwrite",
          );
          change.objectStore("contentSetFiles").openCursor().onsuccess = (
            e,
          ) => {
            const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
            if (!cursor) return;
            const body = { ...JSON.parse(cursor.value.body), ...next };
            cursor.update({ ...cursor.value, body: JSON.stringify(body) });
            cursor.continue();
          };
          change.oncomplete = () => {
            open.result.close();
            resolve();
          };
          change.onerror = () => reject(change.error);
        };
      }),
    lesson,
  );

/** Store the set and press "Export" once in the share dialog. */
async function exportOnce(page: Page, lesson: OwnLesson): Promise<void> {
  await createTestUser(page);
  await page.evaluate(() =>
    localStorage.setItem(
      "adaptive-learner.github_token",
      `ghp_${"a".repeat(36)}`,
    ),
  );
  await importOwnSet(page, ["01", "02"], () => clean());
  await replaceStored(page, lesson);
  await page.reload();
  await by(page, `my-lesson-${OWN_SET}-share-repo`).click();
  await by(page, "repo-export-name").fill("jane/deck");
  await by(page, "repo-export-submit").click();
}

test("TC-0577, TC-0914: findings stop the first export and carry rule, place and reason; hints stand beside them", async ({
  page,
}) => {
  const pushed = await serveGitHub(page);
  await exportOnce(
    page,
    clean(
      [
        exercise("dup", {
          type: "matching",
          prompt: "Ordne zu",
          card_ids: ["c1", "c2"],
          pairs: [
            { left: "Bonjour", right: "Guten Tag" },
            { left: "Bonjour", right: "Danke" },
          ],
        }),
        exercise("mc", {
          type: "multiple_choice",
          prompt: "Was heißt Danke?",
          card_ids: ["c2"],
          options: [
            { text: "Merci", correct: true },
            { text: "Salut", correct: true },
          ],
        }),
      ],
      [{ id: "c9", front: "Au revoir", back: "Tschüss" }],
    ),
  );
  const issues = by(page, "repo-export-quality-issues");
  await expect(issues).toContainText("Bonjour");
  await expect(issues).toContainText(/Regel E-MC-ONE-CORRECT bei \S+: \w+/);
  const hints = by(page, "repo-export-quality-warnings");
  await expect(hints).toContainText("Hinweis W-CARD-UNUSED");
  const colour = (list: typeof hints) =>
    list.evaluate((el) => getComputedStyle(el).color);
  expect(await colour(hints)).not.toBe(await colour(issues));
  expect(pushed).toEqual([]);
  const submit = by(page, "repo-export-submit");
  await expect(submit).toHaveText("Trotzdem exportieren");
  await submit.click();
  await expect(by(page, "repo-export-done")).toBeVisible();
  expect(pushed.filter((path) => path.includes("/lessons/"))).toHaveLength(2);
});

test("TC-0725: on the desktop the result is copied as text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "share", {
      configurable: true,
      value: undefined,
    }),
  );
  await createTestUser(page);
  await importOwnSet(page, ["01", "02"], () => lessonOf(1));
  await play(page, "01", "r");
  await by(page, "lesson-summary-detailed-toggle").click();
  await by(page, "share-result-button").click();
  await by(page, "share-result-button-copy").click();
  await expect(page.getByText("In die Zwischenablage kopiert")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Lektion 01");
  expect(copied).toContain("100");
  expect(copied).toMatch(/https?:\/\/\S+$/);
});

test("TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked", async ({
  page,
  context,
}) => {
  await context.route("**://github.com/**", (route) =>
    route.fulfill({ body: "GitHub" }),
  );
  await createTestUser(page);
  /** Open the dialog, tick, and compare the preview with GitHub's form. */
  const report = async (tick: string[]): Promise<string[]> => {
    await page.goto("/settings?tab=diagnostics");
    await by(page, "settings-create-error-report").click();
    const dialog = by(page, "error-report-dialog");
    const fixed = dialog.getByRole("checkbox").first();
    await expect(fixed).toBeChecked();
    await expect(fixed).toBeDisabled();
    for (const part of ["env", "history"]) {
      const box = by(page, `error-report-include-${part}`);
      await expect(box).not.toBeChecked();
      if (tick.includes(part)) await box.check();
    }
    await by(page, "error-report-toggle-preview").click();
    const preview = await by(page, "error-report-full-preview").innerText();
    const [form] = await Promise.all([
      context.waitForEvent("page"),
      by(page, "error-report-submit").click(),
    ]);
    await form.waitForURL(/github\.com/);
    const body = new URL(form.url()).searchParams.get("body") ?? "";
    await form.close();
    return [preview, body];
  };
  for (const text of await report([])) {
    expect(text).not.toContain("## Environment");
    expect(text).not.toContain("## Action history");
  }
  for (const text of await report(["env", "history"])) {
    expect(text).toContain("## Environment");
    expect(text).toContain("/settings");
    expect(text).toContain("## Action history");
  }
});
