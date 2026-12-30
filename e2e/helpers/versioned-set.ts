/**
 * A content set whose source publishes a new version while the test runs.
 *
 * What the update of a set does to a learner's progress can only be seen
 * with one set in two versions, which nobody has at hand. This helper serves
 * a small repository through ``page.route``: the test plays the first
 * version, then calls ``publish`` and updates.
 *
 * Imported by file path, like the other set helpers.
 */

import { expect, type Page } from "@playwright/test";

import { completeOnboarding } from "./onboarding";

export const SOURCE = "jane/versioned-demo";
export const SET_ID = "versioneddemo";
export const SET_TITLE = "Versioned Demo";
const ROOT = `${SOURCE}/main/`;

/** One published version; ``null`` lessons: the source dropped the set. */
export interface Published {
  version: string;
  /** Exercises of the one lesson ``01.json``. */
  exercises: Record<string, unknown>[] | null;
  /** Ids the author declared retired (#2188). */
  retiredIds?: string[];
}

/** A free-text exercise with one accepted answer. */
export function freeText(id: string, prompt: string, answer: string) {
  return { id, type: "free_text", prompt, accept: [answer] };
}

/** A cloze with one typed blank, with or without an id of its own. */
export function cloze(id: string, answer: string, stableId?: string) {
  return {
    id,
    type: "cloze",
    prompt: "Ergänze",
    sentence: "Man sagt ___ zum Gruß.",
    blanks: [{ accept: [answer], ...(stableId ? { stable_id: stableId } : {}) }],
  };
}

function filesOf(published: Published): Record<string, string> {
  const base = `sets/de/${SET_ID}`;
  const entry = `
  - id: ${SET_ID}
    title: "${SET_TITLE}"
    target_language: fr
    source_language: de
    level: A1
    version: "${published.version}"
    lesson_count: 1
    domain: language
    path: ${base}`;
  const other = `
  - id: otherdemo
    title: "Other Demo"
    target_language: fr
    source_language: de
    level: A1
    version: "1.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/otherdemo`;
  const lesson = (exercises: Record<string, unknown>[]) =>
    JSON.stringify({
      id: "01",
      title: "Greetings",
      target_language: "fr",
      source_language: "de",
      cards: [{ id: "c1", front: "bonjour", back: "hallo" }],
      steps: exercises.map((exercise, index) => ({
        id: `s${index + 1}`,
        type: "exercise",
        exercise,
      })),
    });
  const manifest = (retired: string[]) =>
    `metadata:\n  lessons:\n    - "01.json"\n${
      retired.length
        ? `  retired_ids:\n${retired.map((id) => `    - "${id}"\n`).join("")}`
        : ""
    }`;
  const files: Record<string, string> = {
    "manifest.yaml": `schema_version: "1.3"\nsets:${
      published.exercises ? entry : ""
    }${other}\n`,
    "sets/de/otherdemo/manifest.yaml": manifest([]),
    "sets/de/otherdemo/lessons/01.json": lesson([
      freeText("o1", "tschüss", "salut"),
    ]),
  };
  if (published.exercises) {
    files[`${base}/manifest.yaml`] = manifest(published.retiredIds ?? []);
    files[`${base}/lessons/01.json`] = lesson(published.exercises);
  }
  return files;
}

/**
 * Serve ``first`` and return the function that publishes the next version.
 *
 * @example
 * const publish = await serveSet(page, { version: "1.0.0", exercises });
 * // ... the learner plays the set ...
 * publish({ version: "2.0.0", exercises: corrected });
 */
export async function serveSet(
  page: Page,
  first: Published,
): Promise<(next: Published) => void> {
  let files = filesOf(first);
  await page.route(`**/raw.githubusercontent.com/${ROOT}**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    const body = files[path.split(`/${ROOT}`)[1]];
    return route.fulfill({
      status: body === undefined ? 404 : 200,
      body: body ?? "",
    });
  });
  return (next) => {
    files = filesOf(next);
  };
}

/** Create a learner and connect the repository, which downloads its sets. */
export async function connectSource(page: Page): Promise<void> {
  await completeOnboarding(page, { migrationOffer: "none" });
  await page.goto("/settings?tab=data");
  await page
    .getByTestId("content-repo-url")
    .fill(`https://github.com/${SOURCE}`);
  await page.getByTestId("content-repo-connect").click();
  await expect(page.getByTestId("content-repo-result")).toContainText(
    /passed|erfolgreich/i,
  );
}

/** Open "My content" and wait for the set. */
export async function openMyContent(page: Page): Promise<void> {
  await page.goto("/content?tab=my");
  await expect(
    page.getByTestId(`content-set-${SET_ID}-open`),
  ).toBeVisible({ timeout: 20_000 });
}

/** Play the set's lesson to the summary and answer every exercise wrong. */
export async function playAllWrong(page: Page): Promise<void> {
  await openMyContent(page);
  await page.getByTestId(`content-set-${SET_ID}-open`).click();
  const summary = page.getByTestId("lesson-summary");
  const input = page
    .getByTestId("free-text-input")
    .or(page.locator('[data-testid^="cloze-input-"]'));
  const check = page.getByTestId("lesson-check");
  await expect(input.first()).toBeVisible({ timeout: 15_000 });
  for (let step = 0; step < 10; step++) {
    if (await summary.count()) break;
    await expect(input.first()).toBeEditable();
    await input.first().fill("zzzzz");
    await check.click();
    await page.getByTestId("lesson-next").click();
    await expect(summary.or(check).first()).toBeVisible();
  }
  await expect(summary).toBeVisible();
}

/** What the test reads of a review row. */
export interface ReviewRow {
  exercise_id: string;
  element_key: string;
  error_count: number;
  correct_streak: number;
  mastered: boolean;
  retired: boolean;
}

/** Every row of one table of the browser database. */
export async function readTable(
  page: Page,
  table: string,
): Promise<Record<string, unknown>[]> {
  return page.evaluate(
    (name) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const all = db.transaction(name).objectStore(name).getAll();
          all.onerror = () => reject(all.error);
          all.onsuccess = () => {
            db.close();
            resolve(all.result);
          };
        };
      }),
    table,
  );
}

/** The learner's review rows of the set, sorted for comparison. */
export async function reviewRows(page: Page): Promise<ReviewRow[]> {
  const rows = await readTable(page, "elementErrors");
  return rows
    .filter((row) => String(row.set_id).includes(SET_ID))
    .map((row) => ({
      exercise_id: String(row.exercise_id),
      element_key: String(row.element_key),
      error_count: Number(row.error_count),
      correct_streak: Number(row.correct_streak),
      mastered: Boolean(row.mastered),
      retired: Boolean(row.retired_at),
    }))
    .sort((a, b) =>
      `${a.exercise_id} ${a.element_key}`.localeCompare(
        `${b.exercise_id} ${b.element_key}`,
      ),
    );
}

/** The version of the set that is on the device, ``null`` without one. */
export async function cachedVersion(page: Page): Promise<string | null> {
  const row = (await readTable(page, "contentSets")).find(
    (set) => set.set_id === SET_ID,
  );
  return row ? String(row.version) : null;
}
