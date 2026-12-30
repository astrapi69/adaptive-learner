/**
 * Opens ``e2e/fixtures/cloze-tiles.lesson.json``, served as a content repo
 * through page.route: two word-bank exercises with known answers.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";

const REPO = "e2e/cloze-tiles";
const LESSON = readFileSync(
  join(__dirname, "../fixtures/cloze-tiles.lesson.json"),
  "utf-8",
);
const ROOT_MANIFEST = `
schema_version: "1.18"
sets:
  - id: wohin-from-de
    title: "Wohin gehst du?"
    target_language: de
    source_language: de
    level: A1
    version: "1.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/wohin
`;

/** Connect the fixture as a content repo and open its lesson. */
export async function openDrill(page: Page) {
  await page.route(`**/raw.githubusercontent.com/${REPO}/main/**`, (route) => {
    const url = route.request().url();
    if (url.endsWith("/main/manifest.yaml")) {
      return route.fulfill({ status: 200, body: ROOT_MANIFEST });
    }
    if (url.endsWith("/sets/de/wohin/manifest.yaml")) {
      return route.fulfill({
        status: 200,
        body: 'metadata:\n  lessons:\n    - "01-wohin.json"\n',
      });
    }
    if (url.endsWith("/01-wohin.json")) {
      return route.fulfill({ status: 200, body: LESSON });
    }
    return route.fulfill({ status: 404, body: "" });
  });
  await createTestUser(page);
  await page.goto("/settings?tab=data");
  await page
    .getByTestId("content-repo-url")
    .fill(`https://github.com/${REPO}`);
  await page.getByTestId("content-repo-connect").click();
  await expect(page.getByTestId("content-repo-result")).toContainText(
    /passed|erfolgreich/i,
  );
  await page.goto("/content?tab=my");
  await page.getByTestId("content-set-wohin-from-de-open").click();
  await expect(page.getByTestId("cloze-tiles")).toBeVisible({
    timeout: 15000,
  });
}

/** A word of the bank. */
export const tile = (page: Page, word: string) =>
  page.getByTestId("cloze-bank").getByRole("button", { name: word, exact: true });
