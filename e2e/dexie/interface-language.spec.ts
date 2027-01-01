/**
 * The interface language in the texts around the lessons: page titles,
 * labels for screen readers, and the progress report (#4357 wave 5).
 * Dexie build, no backend.
 */

import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { check, next, openLesson } from "../helpers/exercise-lesson";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { OWN_SET } from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

/** Add rows to the browser database. */
const seed = (page: Page, tables: Record<string, object[]>) =>
  page.evaluate(
    (rows) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const names = Object.keys(rows);
          const change = open.result.transaction(names, "readwrite");
          for (const name of names) {
            for (const row of rows[name]) change.objectStore(name).put(row);
          }
          change.onerror = () => reject(change.error);
          change.oncomplete = () => {
            open.result.close();
            resolve();
          };
        };
      }),
    tables,
  );

const speak = (page: Page, lang: string) =>
  page.evaluate(
    (value) => localStorage.setItem("adaptive-learner.language", value),
    lang,
  );

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface", async ({
  page,
}) => {
  await openLesson(page, freeText("a", "hallo", "bonjour"));
  await expect(page).toHaveTitle("Lektion - Adaptive Learner");
  const pages = [
    ["nav-dashboard", "Dashboard"],
    ["nav-learning-path", "Lernpfad"],
    ["nav-content", "Inhalte"],
    ["nav-settings", "Einstellungen"],
  ];
  await page.goto("/");
  await expect(page).toHaveTitle("Adaptive Learner");
  await page.goto("/dashboard");
  for (const [link, title] of pages) {
    await by(page, link).click();
    await expect(page).toHaveTitle(`${title} - Adaptive Learner`);
  }
  for (const [, title] of [...pages].reverse().slice(1)) {
    await page.goBack();
    await expect(page).toHaveTitle(`${title} - Adaptive Learner`);
  }
  await page.goto("/settings?tab=general");
  await by(page, "settings-language-trigger").click();
  await by(page, "settings-language-option-en").click();
  await expect(page).toHaveTitle("Settings - Adaptive Learner");
});

test("TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German", async ({
  page,
}) => {
  await openLesson(
    page,
    freeText("a", "Schreibe", "le chat dort bien"),
    ...["b", "c", "d"].map((id) => freeText(id, id, `mot ${id}`)),
  );
  await by(page, "free-text-input").fill("le chien dort");
  await check(page);
  const diff = page.locator("main");
  for (const text of ["Geschrieben: chien, erwartet: chat", "Fehlt: bien"]) {
    await expect(
      diff.locator(".sr-only", { hasText: text }).first(),
    ).toBeAttached();
  }

  for (const id of ["b", "c", "d"]) {
    await next(page);
    await by(page, "free-text-input").fill(`mot ${id}`);
    await check(page);
  }
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();
  await expect
    .poll(async () => (await readTable(page, "lessonProgress"))[0].status)
    .toBe("completed");
  const stars = { name: /^2 von 3 Sternen$/ };
  await page.goto("/dashboard");
  await expect(
    by(page, `continue-learning-item-${OWN_SET}`).getByRole("img", stars),
  ).toBeVisible();
  await by(page, "nav-learning-path").click();
  await by(page, `set-toggle-${OWN_SET}`).click();
  await expect(
    by(page, "lesson-row-stars").and(page.getByRole("img", stars)),
  ).toBeVisible();

  await page.goto("/create-lesson");
  await by(page, "create-lesson-title").fill("Titel");
  await by(page, "create-lesson-next").click();
  for (const [field, text] of [
    ["front", "Wort oder Ausdruck"],
    ["back", "Bedeutung"],
  ]) {
    await expect(by(page, `card-${field}-input`)).toHaveAttribute(
      "placeholder",
      text,
    );
  }

  const ts = "2026-06-11T10:00:00.000Z";
  const [{ id: user }] = await readTable(page, "users");
  const card = (id: string, type: string) => ({
    id,
    user_id: user,
    session_id: null,
    conversation_id: null,
    project_id: null,
    card_type: type,
    front: "un",
    back: "eins",
    tags: "[]",
    accepted: false,
    rejected: false,
    exported_at: null,
    created_at: ts,
    updated_at: ts,
  });
  await seed(page, {
    ankiCards: [card("k1", "basic"), card("k2", "cloze")],
  });
  await page.goto("/anki");
  await expect(by(page, "anki-card-k1")).toContainText("Einfach");
  await expect(by(page, "anki-card-k2")).toContainText("Lückentext");
  await by(page, "anki-card-k1")
    .getByRole("button", { name: "Bearbeiten" })
    .click();
  await expect(by(page, "anki-card-k1").locator("option")).toHaveText([
    "Einfach",
    "Lückentext",
  ]);

  // Any token switches the button on; nothing is sent before the last step.
  await page.evaluate(() =>
    localStorage.setItem("adaptive-learner.github_token", "x"),
  );
  await page.goto("/content?tab=import");
  for (const button of ["share", "share-repo"]) {
    await by(page, `my-lesson-${OWN_SET}-${button}`).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Schließen" })
      .first()
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("TC-0938, TC-0939: the progress report and a session report are written in the language of the interface", async ({
  page,
}) => {
  const ts = "2026-06-11T10:00:00.000Z";
  const project = (await readTable(page, "learningProjects"))[0].id;
  await seed(page, {
    learningSessions: [
      {
        id: "s1",
        project_id: project,
        method: "deductive",
        started_at: ts,
        ended_at: "2026-06-11T10:30:00.000Z",
        cycle_step: 2,
        status: "completed",
        imported_conversation_id: null,
      },
    ],
    sessionMessages: ["user", "assistant"].map((role) => ({
      id: role,
      session_id: "s1",
      role,
      content: `${role} text`,
      created_at: ts,
    })),
    sessionRatings: [
      {
        id: "r1",
        session_id: "s1",
        understanding: 4,
        stress: 2,
        method_fit: 5,
        notes: null,
        created_at: ts,
      },
    ],
    stepEvaluations: [
      {
        id: "e1",
        session_id: "s1",
        from_step: 1,
        to_step: 2,
        advance: true,
        applied: true,
        confidence: 0.9,
        reason: "ok",
        fallback_used: false,
        duration_seconds: 60,
        evaluated_at: ts,
        created_at: ts,
      },
    ],
    progressCommits: [
      {
        id: "p1",
        project_id: project,
        session_id: "s1",
        method: "deductive",
        understanding: 4,
        stress: 2,
        error_rate: 0,
        duration_minutes: 30,
        committed_at: ts,
      },
    ],
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
    window.print = () => {
      window.top!.document.documentElement.dataset.printed =
        document.documentElement.outerHTML;
    };
  });
  await speak(page, "fr");
  await page.goto("/settings?tab=data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    by(page, "export-md-progress").click(),
  ]);
  const report = readFileSync(await download.path(), "utf-8");
  for (const line of [
    "# Progression",
    "## Projets",
    "| Méthode | Sessions | % |",
    "| Déductif | 1 | 100% |",
    "## Sessions récentes",
    "| Commencée le | Sujet | Méthode | Durée | Compréhension | Statut |",
    "| 1. Entrée | 1 | 1 | 0 | 0 | 100% | 90% |",
  ]) {
    expect(report).toContain(`\n${line}\n`.replace("\n# Pro", "# Pro"));
  }

  await by(page, "export-session-select").selectOption("s1");
  await by(page, "export-pdf-session").click();
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-printed", /^<html lang="fr">/);
  const printed = await html.getAttribute("data-printed");
  for (const text of [
    "<h1>Détail de la session</h1>",
    "<h3>Apprenant·e - ",
    "<h3>IA - ",
    "<strong>Compréhension:</strong> ★★★★☆ (4/5",
    "<th>De l'étape</th>",
    "<td>1. Entrée</td><td>2. Tentative</td>",
  ]) {
    expect(printed).toContain(text);
  }
});
