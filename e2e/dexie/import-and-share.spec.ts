/**
 * Importing lessons and sets from files, and sharing them with the names of
 * their authors (#4357 wave 5). Dexie build, no backend, no GitHub token.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { zipOf } from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

/** A Spanish lesson for German speakers that "Jana" has written. */
const lesson = (changes: object = {}) => ({
  id: "01",
  title: "Saludos",
  target_language: "es",
  source_language: "de",
  contributed_by: "Jana Autorin",
  cards: [
    { id: "c1", front: "hola", back: "hallo" },
    { id: "c2", front: "adiós", back: "tschüss" },
  ],
  steps: [
    { id: "t", type: "theory", title: "Grüße", body: "Geheimer Satz." },
    { id: "s", type: "exercise", exercise: freeText("e", "hallo", "hoal") },
  ],
  ...changes,
});
const SET = "imported-saludos";
const json = (content: object) => ({
  name: "saludos.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(content)),
});
const zip = (lessons: Record<string, string>) => ({
  name: "set.zip",
  mimeType: "application/zip",
  buffer: zipOf({
    "manifest.yaml": [
      "schema_version: '1.4'",
      "name: Saludos",
      "sets:",
      "  - id: saludos",
      "    title: Saludos",
      "    language: es",
      "    level: A1",
      "",
    ].join("\n"),
    ...Object.fromEntries(
      Object.entries(lessons).map(([id, text]) => [`lessons/${id}.json`, text]),
    ),
  }),
});
type File = ReturnType<typeof json>;

/** Choose a file in the import dialog. */
async function choose(page: Page, file: File): Promise<void> {
  await page.goto("/content?tab=import");
  await by(page, "content-import-lesson").click();
  await by(page, "import-lesson-file").setInputFiles(file);
}

/** Import a file; with ``collision`` answer the question about the name. */
async function importFile(
  page: Page,
  file: File,
  collision?: "overwrite" | "copy",
): Promise<void> {
  await choose(page, file);
  await by(page, "import-lesson-confirm").click();
  if (collision) await by(page, `import-lesson-${collision}`).click();
  await by(page, "import-lesson-close").click();
}
const toasts = (page: Page) => page.locator(".Toastify__toast");

/** Answer the one exercise of the imported lesson wrong. */
async function playWrong(page: Page): Promise<void> {
  await page.goto(`/lesson/user-generated/${SET}/01.json`);
  await by(page, "lesson-next").click();
  await by(page, "free-text-input").fill("zzzzz");
  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await expect(by(page, "lesson-summary")).toBeVisible();
  await expect.poll(() => mistakes(page)).toEqual([`${SET} hoal 1`]);
}
const mistakes = async (page: Page) =>
  (await readTable(page, "elementErrors"))
    .map((row) => `${row.set_id} ${row.element_key} ${row.error_count}`)
    .sort();

test.beforeEach(async ({ page }) => {
  await page.route(/githubusercontent\.com|api\.github\.com/, (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.addInitScript(() => {
    // Nobody can answer the browser's save dialog here.
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
    window.open = (url) => {
      document.documentElement.dataset.opened = String(url);
      return window;
    };
  });
  await completeOnboarding(page);
});

test("TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused", async ({
  page,
}) => {
  await choose(page, json(lesson()));
  const preview = by(page, "import-lesson-preview");
  await expect(preview).toContainText(
    "Saludos · ES · Lektionen: 1 · Übungen: 1",
  );
  expect(await readTable(page, "contentSets")).toEqual([]);

  const two = {
    "01": JSON.stringify(lesson()),
    "02": JSON.stringify(lesson({ id: "02", title: "Números" })),
  };
  await choose(page, zip(two));
  await expect(preview).toContainText("ES · Lektionen: 2 · Übungen: 2");

  await importFile(page, zip({ ...two, "03": '{"id":"03"}' }));
  await expect(by(page, `my-lesson-${SET}`)).toContainText("2 Lektionen");
  await choose(page, zip({ ...two, "03": '{"id":"03"}' }));
  await expect(by(page, "import-lesson-skipped")).toContainText(
    "1 Lektion(en) übersprungen",
  );

  const error = by(page, "import-lesson-error");
  const broken = (name: string, buffer: Buffer) => ({
    ...json({}),
    name,
    buffer,
  });
  for (const [file, reason] of [
    [broken("big.json", Buffer.alloc(5 * 1024 * 1024 + 1, 32)), "5 MiB"],
    [broken("cut.json", Buffer.from('{"id": ')), "unvollständig"],
    [
      broken("bad.json", Buffer.from('{"id": "01"}')),
      "must have required property 'title'",
    ],
    [broken("bad.zip", Buffer.from("PK no archive")), "ZIP"],
  ] as const) {
    await choose(page, file);
    await expect(error).toContainText(reason);
    await expect(by(page, "import-lesson-confirm")).toBeDisabled();
  }
});

test("TC-0390: an exported lesson is the same after its import", async ({
  page,
}) => {
  await importFile(page, json(lesson()));
  const exported = async (set: string) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      by(page, `my-lesson-${set}-export`).click(),
    ]);
    return JSON.parse(readFileSync(await download.path(), "utf-8"));
  };
  const first = await exported(SET);
  await importFile(page, json(first), "copy");
  const second = await exported(`${SET}-copy`);
  expect({ ...second, title: "", variation_of: "" }).toEqual({
    ...first,
    title: "",
    variation_of: "",
  });
});

test("TC-0384, TC-0386: a corrected answer keeps its mistakes when the set is overwritten, and a copy starts without them", async ({
  page,
}) => {
  await importFile(page, json(lesson()));
  await playWrong(page);
  const corrected = structuredClone(lesson());
  Object.assign(corrected.steps[1], {
    exercise: freeText("e", "hallo", "hola"),
  });

  await importFile(page, json(corrected), "copy");
  await expect(by(page, `my-lesson-${SET}-copy`)).toBeVisible();
  expect(await mistakes(page)).toEqual([`${SET} hoal 1`]);
  const progress = await readTable(page, "lessonProgress");
  expect(progress.map((row) => row.set_id)).toEqual([SET]);

  await importFile(page, json(corrected), "overwrite");
  await expect(toasts(page).filter({ hasText: "übernommen" })).toContainText(
    "1 Wiederholungskarte",
  );
  expect(await mistakes(page)).toEqual([`${SET} hola 1`]);
});

test("TC-0368: a copy names its author as an unchecked claim", async ({
  page,
}) => {
  await importFile(page, json(lesson()));
  const credit = by(page, `my-lesson-${SET}-credit`);
  await expect(credit).toHaveText("Basierend auf Jana Autorin");
  await expect(credit).toHaveAttribute(
    "title",
    "Angaben sind selbst deklariert und nicht überprüft.",
  );
  await expect(credit.locator("svg")).toHaveCount(0);
});

/** Walk the share wizard to its last step. */
async function toLastStep(page: Page): Promise<void> {
  for (const step of [2, 3, 4]) {
    await by(page, "share-wizard-next").click();
    await expect(by(page, `share-wizard-step-${step}`)).toBeVisible();
  }
}

/** Share and read the lesson file and the address GitHub opens with. */
async function share(page: Page): Promise<{ file: string; url: URL }> {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    by(page, "share-wizard-share").click(),
  ]);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-opened", /github\.com/);
  return {
    file: readFileSync(await download.path(), "utf-8"),
    url: new URL((await html.getAttribute("data-opened"))!),
  };
}

test("TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not", async ({
  page,
}) => {
  await importFile(page, json(lesson()));
  const open = async () => {
    await page.goto("/content?tab=import");
    await by(page, `my-lesson-${SET}-share`).click();
    await expect(by(page, "share-wizard-foreign-credit")).toContainText(
      "Jana Autorin",
    );
  };

  await open();
  await by(page, "share-wizard-foreign-credit-remove").click();
  await expect(by(page, "share-wizard-foreign-credit-remove")).toHaveCount(0);
  await expect(by(page, "share-wizard-foreign-credit-removed")).toHaveText(
    "Credits entfernt.",
  );
  await toLastStep(page);
  const without = await share(page);
  expect(without.file).not.toContain("Jana");
  expect(without.url.pathname).toMatch(/\/new\//);
  expect([...without.url.searchParams.keys()].sort()).toEqual([
    "description",
    "filename",
    "message",
  ]);
  expect(decodeURIComponent(without.url.href)).not.toMatch(
    /Geheimer|hoal|tschüss|Jana/,
  );
  await expect(by(page, "share-wizard-paste-instructions")).toBeVisible();
  await expect(by(page, "share-wizard-copy-pr-body")).toBeVisible();

  await open();
  await by(page, "share-wizard-author-name").fill("Ich Selbst");
  await by(page, "share-wizard-author-show").check();
  await expect(by(page, "share-wizard-foreign-credit")).toBeVisible();
  await toLastStep(page);
  const own = await share(page);
  expect(JSON.parse(own.file).contributed_by).toBe("Ich Selbst");
  expect(own.file).not.toContain("Jana");
});
