/**
 * The Japanese and Chinese A1 sets after their transliteration correction,
 * and review cards that still carry the answer text from before (#2161).
 *
 * Nobody can produce that state by using the app today: the corrected
 * lesson only yields cards with the new text. So a real card comes from
 * playing the lesson, and the old cards are copies of it with the key the
 * first release had. The matching exercises are the published ones.
 *
 * Imported by file path, like the other set helpers.
 */

import { expect, type Page } from "@playwright/test";

import { completeOnboarding } from "./onboarding";
import { freeText, readTable } from "./versioned-set";

export const JA = "ja-a1-from-de";
export const ZH = "zh-a1-from-de";
const ROOT = "astrapi69/adaptive-learner-content/main/";

interface SetData {
  id: string;
  title: string;
  target: string;
  lesson: string;
  exercise: { id: string; stable_id: string; prompt: string };
  /** Answer text as published today, with its meaning. */
  pairs: [string, string][];
}

const SETS: Record<string, SetData> = {
  [JA]: {
    id: JA,
    title: "Japanisch A1",
    target: "ja",
    lesson: "01-begruessungen.json",
    exercise: {
      id: "ex-match-begruessung",
      stable_id: "ex-ms9433in2u7fe",
      prompt: "Ordne jeder Begrüßung die Übersetzung zu.",
    },
    pairs: [
      ["こんにちは (konnichiwa)", "Guten Tag / Hallo"],
      ["おはようございます (ohayou gozaimasu)", "Guten Morgen (höflich)"],
      ["こんばんは (konbanwa)", "Guten Abend"],
      ["さようなら (sayounara)", "Auf Wiedersehen"],
    ],
  },
  [ZH]: {
    id: ZH,
    title: "Chinesisch A1",
    target: "zh",
    lesson: "01-toene-und-pinyin.json",
    exercise: {
      id: "ex-match-toene",
      stable_id: "ex-ms9433j039jtf",
      prompt: "Ordne jeder ma-Silbe die Bedeutung zu.",
    },
    pairs: [
      ["妈 (mā)", "Mama / Mutter"],
      ["麻 (má)", "Hanf"],
      ["马 (mǎ)", "Pferd"],
      ["骂 (mà)", "schimpfen"],
    ],
  },
};

function lessonOf(set: SetData): string {
  return JSON.stringify({
    id: set.lesson.replace(".json", ""),
    title: `${set.title} 01`,
    target_language: set.target,
    source_language: "de",
    cards: set.pairs.map(([front, back], index) => ({
      id: `c${index}`,
      front,
      back,
    })),
    steps: [
      {
        id: "s1",
        type: "exercise",
        exercise: freeText("ex-first", "hallo", "ok"),
      },
      {
        id: "s2",
        type: "exercise",
        exercise: {
          ...set.exercise,
          type: "matching",
          card_ids: set.pairs.map((_pair, index) => `c${index}`),
          pairs: set.pairs.map(([left, right]) => ({ left, right })),
          direction: "target_to_source",
        },
      },
    ],
  });
}

/**
 * Serve both sets from the official source and nothing else.
 *
 * @param changedAgain Answer texts that a later correction replaced, so an
 *   old card for them has no exercise left.
 */
async function serveCorrectedSets(
  page: Page,
  changedAgain: string[],
): Promise<void> {
  const files: Record<string, string> = {
    "manifest.yaml": `schema_version: "1.3"\nsets:${Object.values(SETS)
      .map(
        (set) => `
  - id: ${set.id}
    title: "${set.title}"
    target_language: ${set.target}
    source_language: de
    level: A1
    version: "1.0.1"
    lesson_count: 1
    domain: language
    path: sets/de/${set.id}`,
      )
      .join("")}\n`,
  };
  files["search-index.json"] = JSON.stringify({
    schema_version: "1.0",
    sets: Object.values(SETS).map((set) => ({
      id: set.id,
      name: set.title,
      source_language: "de",
      target_language: set.target,
      level: "A1",
      domain: "language",
      lesson_count: 1,
    })),
  });
  for (const set of Object.values(SETS)) {
    const pairs = set.pairs.map(([left, right]): [string, string] => [
      changedAgain.includes(left) ? `${left} neu` : left,
      right,
    ]);
    files[`sets/de/${set.id}/manifest.yaml`] =
      `metadata:\n  lessons:\n    - "${set.lesson}"\n`;
    files[`sets/de/${set.id}/lessons/${set.lesson}`] = lessonOf({
      ...set,
      pairs,
    });
  }
  await page.route("**/raw.githubusercontent.com/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const body = files[path.split(`/${ROOT}`)[1]];
    return route.fulfill({
      status: body === undefined ? 404 : 200,
      body: body ?? "",
    });
  });
}

/** Create a learner, download both sets and miss one answer in each. */
export async function learnCorrectedSets(
  page: Page,
  changedAgain: string[] = [],
): Promise<void> {
  await serveCorrectedSets(page, changedAgain);
  await completeOnboarding(page, { migrationOffer: "none" });
  await page.evaluate(() =>
    localStorage.setItem("adaptive-learner.discover_entry", ""),
  );
  await page.goto("/content?tab=discover");
  for (const { id } of Object.values(SETS)) {
    const row = `discover-card-${id}`;
    await page.getByTestId(`${row}-download`).click();
    await expect(page.getByTestId(`${row}-downloaded`)).toBeVisible();
  }
  for (const { id } of Object.values(SETS)) {
    await page.goto("/content?tab=my");
    await page.getByTestId(`content-set-${id}-open`).click();
    await page.getByTestId("free-text-input").fill("zzzzz");
    await page.getByTestId("lesson-check").click();
    await expect.poll(async () => (await cards(page, id)).length).toBe(1);
  }
}

/** The answer text the first release had: without the transliteration. */
export function firstText(current: string): string {
  return current.replace(/ \(.*\)$/, "");
}

/**
 * Turn copies of the learner's real card into cards for ``keys`` of the
 * set's matching exercise. ``storedAs`` names the exercise the way a row
 * does: by its first id, or by the permanent one newer rows use.
 */
export async function seedCards(
  page: Page,
  setId: string,
  keys: string[],
  storedAs: "id" | "stable_id" = "stable_id",
): Promise<void> {
  const [real] = (await readTable(page, "elementErrors")).filter(
    (row) => row.set_id === setId && row.exercise_id === "ex-first",
  );
  const exerciseId = SETS[setId].exercise[storedAs];
  const copies = keys.map((key, index) => ({
    ...real,
    id: [
      real.user_id,
      setId,
      real.lesson_id,
      exerciseId,
      key,
      "target_to_source",
      real.run_id ?? 1,
    ].join("#"),
    exercise_id: exerciseId,
    element_key: key,
    direction: "target_to_source",
    // Different on every card, so a mix-up between two of them shows.
    error_count: index + 2,
  }));
  await page.evaluate(
    (rows) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("elementErrors", "readwrite");
          for (const row of rows) tx.objectStore("elementErrors").put(row);
          tx.onerror = () => reject(tx.error);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    copies,
  );
}

/** The set's cards as ``key x errors``, sorted; one entry per row. */
export async function cards(
  page: Page,
  setId: string,
  onlyActive = false,
): Promise<string[]> {
  return (await readTable(page, "elementErrors"))
    .filter((row) => row.set_id === setId && !(onlyActive && row.retired_at))
    .map((row) => `${row.element_key} x${row.error_count}`)
    .sort();
}

/** Like {@link cards}, without the archived ones. */
export function activeCards(page: Page, setId: string): Promise<string[]> {
  return cards(page, setId, true);
}
