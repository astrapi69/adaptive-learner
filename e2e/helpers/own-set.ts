/**
 * A learner's own set with several lessons, imported from a ZIP file the
 * way a learner does it. The app offers "Manage lessons" only for such a
 * set; one lesson built in the creator is not enough.
 *
 * Imported by file path, like the other set helpers.
 */

import { crc32 } from "node:zlib";

import { expect, type Locator, type Page } from "@playwright/test";

import { freeText, readTable } from "./versioned-set";

/** The set id the import derives from the title. */
export const OWN_SET = "imported-own-demo";
const OWN_SOURCE = "user-generated";

/** An uncompressed ZIP archive. */
export function zipOf(files: Record<string, string>): Buffer {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const path = Buffer.from(name);
    const body = Buffer.from(text);
    const sizes = Buffer.alloc(16);
    sizes.writeUInt32LE(crc32(body), 0);
    sizes.writeUInt32LE(body.length, 4);
    sizes.writeUInt32LE(body.length, 8);
    sizes.writeUInt16LE(path.length, 12);
    const local = Buffer.alloc(14);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    const head = Buffer.alloc(16);
    head.writeUInt32LE(0x02014b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(20, 6);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    locals.push(local, sizes, path, body);
    central.push(head, sizes, tail, path);
    offset += 30 + path.length + body.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

/** The cards and steps of one lesson. */
export interface OwnLesson {
  cards: object[];
  steps: object[];
}

/** One free-text step, for a spec that asks for nothing else. */
function defaultLesson(id: string): OwnLesson {
  return {
    cards: [{ id: "c1", front: "bonjour", back: "hallo" }],
    steps: [
      {
        id: "s1",
        type: "exercise",
        exercise: freeText(`ex-${id}`, "hallo", "bonjour"),
      },
    ],
  };
}

/** Import a set with one lesson per id and open "Manage lessons". */
export async function importOwnSet(
  page: Page,
  ids: string[],
  lessonOf: (id: string) => OwnLesson = defaultLesson,
): Promise<void> {
  const files: Record<string, string> = {
    "manifest.yaml": [
      "schema_version: '1.4'",
      "name: Own Demo",
      "sets:",
      "  - id: own-demo",
      "    title: Own Demo",
      "    language: fr",
      "    level: beginner",
      "",
    ].join("\n"),
  };
  for (const id of ids) {
    files[`lessons/${id}.json`] = JSON.stringify({
      id,
      title: `Lektion ${id}`,
      target_language: "fr",
      source_language: "de",
      ...lessonOf(id),
    });
  }
  await page.goto("/content?tab=import");
  await page.getByTestId("content-import-lesson").click();
  await page.getByTestId("import-lesson-file").setInputFiles({
    name: "own-demo.zip",
    mimeType: "application/zip",
    buffer: zipOf(files),
  });
  await expect(page.getByTestId("import-lesson-preview")).toBeVisible();
  await page.getByTestId("import-lesson-confirm").click();
  await page.getByTestId("import-lesson-close").click();
  await expect(page.getByTestId(`my-lesson-${OWN_SET}`)).toBeVisible();
  await openManage(page);
}

/** Open "My lessons" on the import tab and the list of the set's lessons. */
export async function openManage(page: Page): Promise<void> {
  await page.goto("/content?tab=import");
  await page
    .getByTestId(`set-lessons-toggle-${OWN_SET}`)
    .click({ timeout: 20_000 });
  await expect(lessonRows(page).first()).toBeVisible();
}

/** The rows of the open lesson list. */
export function lessonRows(page: Page): Locator {
  return page.getByTestId(`set-lessons-list-${OWN_SET}`).locator("> li");
}

/** A control of one lesson row, e.g. ``play``, ``delete`` or ``select``. */
export function lessonControl(page: Page, action: string, id: string): Locator {
  return page.getByTestId(`set-lesson-${action}-${OWN_SET}-${id}.json`);
}

/** Play one lesson from the list with a wrong answer; ends on the summary. */
export async function playWrong(page: Page, id: string): Promise<void> {
  await openManage(page);
  await lessonControl(page, "play", id).click();
  await page.getByTestId("free-text-input").fill("zzzzz");
  await page.getByTestId("lesson-check").click();
  await page.getByTestId("lesson-next").click();
  await expect(page.getByTestId("lesson-summary")).toBeVisible();
  // The summary is on the screen a moment before the status is stored.
  await expect
    .poll(async () => (await learnerData(page)).progress)
    .toContain(`${id}.json completed`);
}

/** The learner's progress and review rows in the set, one text per row. */
export async function learnerData(
  page: Page,
): Promise<{ progress: string[]; reviews: string[] }> {
  const progress = (await readTable(page, "lessonProgress"))
    .filter((row) => row.set_id === OWN_SET)
    .map((row) => `${row.lesson_filename} ${row.status}`)
    .sort();
  const reviews = (await readTable(page, "elementErrors"))
    .filter((row) => String(row.set_id).includes(OWN_SET))
    .map((row) => String(row.exercise_id))
    .sort();
  return { progress, reviews };
}

/** The address a saved link to one lesson has. */
export function lessonLink(id: string): string {
  return `/lesson/${OWN_SOURCE}/${OWN_SET}/${id}.json`;
}
