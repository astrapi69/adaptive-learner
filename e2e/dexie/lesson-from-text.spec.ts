/**
 * A lesson from the learner's own text: the types to ask for, one text, and
 * several chapters of a file (#4357 wave 5, TS-0054). Dexie build, no
 * backend; the AI provider's answers are stubbed.
 */

import { expect, test, type Page } from "@playwright/test";

import { declineDraftPrompt } from "../helpers";
import { saveAnthropicKey } from "../helpers/ai-key";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { readTable } from "../helpers/versioned-set";

const nextStep = (page: Page) => by(page, "create-lesson-next").click();
const WHY = "**Regel:** Übung macht den Meister.";

/**
 * Answer like the provider and collect the prompts it got. A text with the
 * word "kaputt" gets an answer nobody can use.
 */
async function stubProvider(page: Page): Promise<string[]> {
  const prompts: string[] = [];
  await page.route("**/api.anthropic.com/**", async (route) => {
    const body = route.request().postDataJSON();
    if (!body) return route.fulfill({ json: { data: [] } });
    const prompt = JSON.stringify(body.messages);
    prompts.push(prompt);
    const explanation = prompt.includes("EXPLANATIONS") ? WHY : undefined;
    const answer = prompt.includes("kaputt")
      ? "Das kann ich nicht."
      : prompt.includes("SOURCE TEXT")
        ? JSON.stringify({
            theory_steps: [{ title: "Lernen", body: "In eigenen Worten." }],
          })
        : JSON.stringify({
            cards: [
              {
                type: "free_text",
                question: "Wer?",
                accepts: ["Pawlow", "Iwan Pawlow"],
                explanation,
              },
              {
                type: "cloze",
                question: "Der ___ bellt.",
                answer: "Hund",
                distractors: ["Baum"],
                explanation,
              },
            ],
          });
    await route.fulfill({
      json: { content: [{ type: "text", text: answer }] },
    });
  });
  return prompts;
}

async function openBookStep(page: Page, title: string): Promise<void> {
  await page.goto("/create-lesson");
  await expect(by(page, "create-lesson-page")).toBeVisible();
  await declineDraftPrompt(page);
  await by(page, "create-lesson-title").fill(title);
  await by(page, "create-lesson-templates-toggle").click();
  await by(page, "template-knowledge-from-text").click();
  await expect(by(page, "create-lesson-book-step")).toBeVisible();
}

const upload = (page: Page, name: string, text: string | Buffer) =>
  by(page, "book-upload-input").setInputFiles({
    name,
    mimeType: "application/octet-stream",
    buffer: Buffer.from(text),
  });

/** The stored own lessons. */
async function lessons(page: Page): Promise<Record<string, unknown>[]> {
  return (await readTable(page, "contentSetFiles")).flatMap((row) => {
    const body =
      typeof row.body === "string" && row.body.startsWith("{")
        ? JSON.parse(row.body)
        : row.body;
    return body?.steps ? [body] : [];
  });
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0394, TC-0395: the types stand before the text, one stays chosen, and the choice is remembered", async ({
  page,
}) => {
  await openBookStep(page, "Typen");
  const type = (name: string) => by(page, `assistant-type-${name}`);
  const standard = [
    "matching",
    "free_text",
    "cloze",
    "word_tiles",
    "multiple_choice",
  ];
  for (const name of standard) await expect(type(name)).toBeChecked();
  for (const name of [
    "categorization",
    "error-correction",
    "reading-comprehension",
    "graded-quiz",
  ])
    await expect(type(name)).not.toBeChecked();
  const reason = by(page, "assistant-type-unavailable-reason");
  await expect(reason).toContainText("keine Bilder oder Audio");
  const reasonId = await reason.getAttribute("id");
  for (const name of ["picture_choice", "image-description", "dictation"]) {
    const box = by(page, `assistant-type-unavailable-${name}`);
    await expect(box).toBeDisabled();
    await expect(box).toHaveAttribute("aria-describedby", reasonId!);
  }
  const top = async (id: string) => (await by(page, id).boundingBox())!.y;
  expect(await top("book-upload-button")).toBeLessThan(
    await top("assistant-type-selector"),
  );
  expect(await top("assistant-type-selector")).toBeLessThan(
    await top("book-text-input"),
  );

  for (const name of standard.slice(1)) await type(name).uncheck();
  await type("matching").click();
  await expect(type("matching")).toBeChecked();
  await expect(by(page, "assistant-type-floor-hint")).toHaveText(
    "Mindestens ein Aufgabentyp muss gewählt bleiben.",
  );
  await type("graded-quiz").check();

  await openBookStep(page, "Typen");
  await expect(type("matching")).toBeChecked();
  await expect(type("graded-quiz")).toBeChecked();
  await expect(type("cloze")).not.toBeChecked();
});

test("TC-0393, TC-0396: a text becomes a lesson in other words, with explanations only when asked for", async ({
  page,
}) => {
  const prompts = await stubProvider(page);
  await saveAnthropicKey(page);
  await openBookStep(page, "Pawlow");
  const explain = by(page, "book-explanations");
  await expect(explain).not.toBeChecked();
  await nextStep(page);
  await expect(by(page, "create-lesson-book-step")).toBeVisible();

  await by(page, "book-text-input").fill("Iwan Pawlow und seine Hunde.");
  await by(page, "book-generate").click();
  await expect(by(page, "book-generated-summary")).toContainText(
    "1 Theorie-Schritt(e), 2 Übung(en)",
  );
  expect(prompts).toHaveLength(2);
  expect(prompts[0]).toContain("OWN WORDS");
  expect(prompts[1]).not.toContain("EXPLANATIONS");
  await expect(by(page, "book-gen-missing")).toContainText(
    "Diese gewählten Typen sind aus dem Text nicht entstanden:",
  );
  await expect(by(page, "book-gen-missing-matching")).toBeVisible();
  await expect(by(page, "book-gen-missing-cloze")).toHaveCount(0);

  await explain.check();
  await by(page, "book-generate").click();
  await expect.poll(() => prompts.length).toBe(4);
  expect(prompts[3]).toContain("EXPLANATIONS");
  await expect(by(page, "book-generate")).toBeEnabled();
  await nextStep(page);
  await by(page, "book-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const [lesson] = await lessons(page);
  expect(JSON.stringify(lesson)).toContain("In eigenen Worten.");
  expect(JSON.stringify(lesson)).not.toContain("seine Hunde");

  await by(page, "create-lesson-play").click();
  await by(page, "lesson-next").click();
  await by(page, "free-text-input").fill("Pawlow");
  await by(page, "lesson-check").click();
  const box = by(page, "exercise-explanation");
  await box.getByRole("button", { name: "Warum?" }).click();
  await expect(box.locator("strong")).toHaveText("Regel:");

  await openBookStep(page, "Noch einmal");
  await expect(explain).not.toBeChecked();
});

test("TC-0399, TC-0401: the chapters of a file become one lesson each, in the order of the file, without the preface", async ({
  page,
}) => {
  const prompts = await stubProvider(page);
  await saveAnthropicKey(page);
  await openBookStep(page, "Lernbuch");
  await expect(by(page, "book-upload-button")).toHaveText(
    "Aus Datei laden (EPUB, DOCX, TXT, MD)",
  );
  await expect(by(page, "book-rights-hint")).toContainText(
    "lade nur Texte hoch",
  );
  const error = by(page, "book-upload-error");
  await upload(page, "kaputt.epub", "kein Archiv");
  await expect(error).toContainText("nicht als EPUB");
  await upload(page, "gross.epub", Buffer.alloc(20 * 1024 * 1024 + 1));
  await expect(error).toContainText("Datei zu groß (max. 20 MiB)");

  await upload(
    page,
    "buch.md",
    [
      "# Vorwort\nDanke an alle.",
      "# Erstens\nPawlow und die Glocke.",
      "# Zweitens\nEin kaputt gegangenes Kapitel.",
      "# Drittens\nSkinner und der Hebel.",
    ].join("\n"),
  );
  await expect(error).toHaveCount(0);
  const boxes = by(page, "book-upload-section-list").getByRole("checkbox");
  await expect(boxes).toHaveCount(4);
  await expect(boxes.nth(0)).not.toBeChecked();
  await expect(by(page, "book-upload-exclude-hint")).toBeVisible();
  // Chosen last, still the first lesson: the file's order counts.
  await boxes.nth(1).uncheck();
  await boxes.nth(1).check();
  await by(page, "book-explanations").check();
  await page.getByRole("button", { name: "3 Lektionen generieren" }).click();
  const summary = by(page, "book-batch-summary");
  await expect(summary).toContainText("2 von 3 Lektion(en) generiert.");
  await expect(by(page, "book-batch-failure")).toHaveText(
    /Fehlgeschlagen: Zweitens/,
  );
  expect(prompts.join()).not.toContain("Danke an alle");

  await nextStep(page);
  await expect(by(page, "book-review-lessons")).toContainText("2 Lektion(en)");
  await expect(
    by(page, "book-review-lesson-titles").getByRole("listitem"),
  ).toHaveText([/Erstens/, /Drittens/]);
  await by(page, "book-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
  const saved = await lessons(page);
  expect(saved).toHaveLength(2);
  expect(saved.every((lesson) => JSON.stringify(lesson).includes(WHY))).toBe(
    true,
  );
  expect(await readTable(page, "contentSets")).toHaveLength(1);
  await page.goto("/content?tab=import");
  await by(page, "set-lessons-toggle-created-lernbuch").click();
  await expect(
    by(page, "set-lessons-list-created-lernbuch").locator("> li"),
  ).toContainText(["Erstens", "Drittens"]);
});
