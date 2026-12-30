/**
 * #4336: a set whose current version would cost progress asks before it is
 * downloaded, wherever the learner starts the download (Dexie mode, no
 * backend, GitHub fetches mocked).
 *
 * The state is the one a restore leaves behind (#4145): progress in a set
 * that is not on the device, while its source has published a version
 * without the lesson that progress belongs to. "My content" asked already
 * (#2128); the set page, Discover and the learning path did not.
 */

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";

const OWNER_REPO = "jane/held-demo";
const SET_ID = "helddemo";
const DROPPED = "01.json";

const ROOT_MANIFEST = `
schema_version: "1.3"
sets:
  - id: ${SET_ID}
    title: "Held Demo"
    target_language: fr
    source_language: de
    level: A1
    version: "2.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/${SET_ID}
`;

const SET_MANIFEST = `
metadata:
  lessons:
    - "02.json"
`;

const LESSON = JSON.stringify({
  id: "02",
  title: "Greetings",
  target_language: "fr",
  source_language: "de",
  cards: [
    { id: "c1", front: "bonjour", back: "hallo" },
    { id: "c2", front: "merci", back: "danke" },
  ],
  steps: [
    {
      id: "s1",
      type: "exercise",
      exercise: {
        id: "e1",
        type: "matching",
        prompt: "Match the pairs",
        card_ids: ["c1", "c2"],
        pairs: [
          { left: "bonjour", right: "hallo" },
          { left: "merci", right: "danke" },
        ],
        distractors: [],
      },
    },
  ],
});

const FILES: Record<string, string> = {
  "manifest.yaml": ROOT_MANIFEST,
  [`sets/de/${SET_ID}/manifest.yaml`]: SET_MANIFEST,
  [`sets/de/${SET_ID}/lessons/02.json`]: LESSON,
};

async function mockRepo(page: Page) {
  await page.route(
    `**/raw.githubusercontent.com/${OWNER_REPO}/main/**`,
    (route) => {
      const path = new URL(route.request().url()).pathname;
      const body = FILES[path.split(`/${OWNER_REPO}/main/`)[1]];
      return route.fulfill({ status: body ? 200 : 404, body: body ?? "" });
    },
  );
}

/** Take the set off the device and leave progress in the dropped lesson. */
async function leaveOnlyProgress(page: Page) {
  await page.evaluate(
    async ({ source, setId, lesson }) => {
      const userId = localStorage.getItem("adaptive-learner.user_id");
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(["contentSets", "lessonProgress"], "readwrite");
        const sets = tx.objectStore("contentSets");
        const all = sets.getAll();
        all.onsuccess = () => {
          for (const row of all.result)
            if (row.set_id === setId) sets.delete(row.id);
        };
        const now = new Date().toISOString();
        tx.objectStore("lessonProgress").put({
          id: "held-progress",
          user_id: userId,
          source,
          set_id: setId,
          lesson_filename: lesson,
          status: "completed",
          step_results: {},
          started_at: now,
          updated_at: now,
          completed_at: now,
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { source: OWNER_REPO, setId: SET_ID, lesson: DROPPED },
  );
}

/** Whether the set is on the device. */
function isCached(page: Page): Promise<boolean> {
  return page.evaluate(
    (setId) =>
      new Promise<boolean>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const all = db
            .transaction("contentSets")
            .objectStore("contentSets")
            .getAll();
          all.onsuccess = () => {
            db.close();
            resolve(all.result.some((row) => row.set_id === setId));
          };
        };
      }),
    SET_ID,
  );
}

const PLACES = [
  {
    name: "the set page",
    route: `/content/set/${SET_ID}`,
    button: (page: Page) => page.getByTestId("set-deep-link-start"),
  },
  {
    name: "Discover",
    route: "/content?tab=discover",
    button: (page: Page) =>
      page.locator(`[data-testid$="-${SET_ID}-download"]`),
  },
  {
    name: "the learning path",
    route: "/learning-path",
    button: (page: Page) =>
      page.getByTestId(`not-downloaded-download-${SET_ID}`),
  },
];

for (const place of PLACES) {
  test(`TC-1055 (#4336): ${place.name} asks before it downloads a held set`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await mockRepo(page);
    await createTestUser(page);
    await page.goto("/settings?tab=data");
    await page
      .getByTestId("content-repo-url")
      .fill(`https://github.com/${OWNER_REPO}`);
    await page.getByTestId("content-repo-connect").click();
    await expect(page.getByTestId("content-repo-result")).toContainText(
      /passed|erfolgreich/i,
    );
    await expect.poll(() => isCached(page)).toBe(true);
    await leaveOnlyProgress(page);

    await page.goto(place.route);
    const button = place.button(page);
    const toggle = page.getByTestId("not-downloaded-toggle");
    await expect(button.or(toggle).first()).toBeVisible({ timeout: 20000 });
    if (!(await button.count())) await toggle.click();
    await button.click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toContainText("Held Demo");
    expect(await isCached(page)).toBe(false);
    await dialog.getByRole("button").first().click();
    await expect(dialog).toHaveCount(0);
    expect(await isCached(page)).toBe(false);

    await button.click();
    await dialog.getByRole("button").last().click();
    await expect.poll(() => isCached(page)).toBe(true);
    expect(errors, `page errors: ${errors.join("; ")}`).toEqual([]);
  });
}
