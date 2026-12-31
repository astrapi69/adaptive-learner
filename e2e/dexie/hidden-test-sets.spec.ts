/**
 * Test sets only Developer Mode lists (#4419).
 *
 * A connected repository offers a normal set and one with
 * ``visibility: hidden``. The hidden one stays out of Discover and
 * "My content" until Developer Mode is turned on in Settings, then both
 * lists show it with the "Test" badge. Turning the mode off hides it again.
 * Connecting the repository downloads both sets, so this also covers a
 * hidden set that is already on the device.
 */

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";

test.use({ serviceWorkers: "block" });

const entry = (id: string, title: string, extra = "") => `
  - id: ${id}
    title: "${title}"
    target_language: fr
    source_language: de
    level: A1
    version: "1.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/${id}${extra}`;

const LESSON = JSON.stringify({
  id: "01",
  title: "Demo",
  target_language: "fr",
  source_language: "de",
  cards: [{ id: "c1", front: "bonjour", back: "hallo" }],
  steps: [
    {
      id: "s1",
      type: "exercise",
      exercise: {
        id: "e1",
        type: "free_text",
        prompt: "hallo",
        accept: ["bonjour"],
      },
    },
  ],
});

const SET_MANIFEST = 'metadata:\n  lessons:\n    - "01.json"\n';

const FILES: Record<string, string> = {
  "manifest.yaml": `schema_version: "1.8"\nsets:${entry("plain", "Plain Demo")}${entry(
    "probe",
    "Probe Demo",
    "\n    visibility: hidden",
  )}\n`,
  "sets/de/plain/manifest.yaml": SET_MANIFEST,
  "sets/de/probe/manifest.yaml": SET_MANIFEST,
  "sets/de/plain/lessons/01.json": LESSON,
  "sets/de/probe/lessons/01.json": LESSON,
};

async function serveRepo(page: Page): Promise<void> {
  // No other repository answers, so the lists hold these two sets only.
  await page.route("**/raw.githubusercontent.com/**", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  const root = "/jane/probes/main/";
  await page.route(`**/raw.githubusercontent.com${root}**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    const body = FILES[path.slice(root.length)];
    return route.fulfill({
      status: body === undefined ? 404 : 200,
      body: body ?? "",
    });
  });
}

async function toggleDevMode(page: Page, on: boolean): Promise<void> {
  await page.goto("/settings?tab=diagnostics");
  const toggle = page.getByTestId("settings-developer-mode-toggle");
  await expect(toggle).toBeVisible({ timeout: 15_000 });
  await toggle.click();
  await expect(toggle).toBeChecked({ checked: on });
}

async function openDiscover(page: Page): Promise<void> {
  await page.goto("/content?tab=discover");
  await expect(page.getByTestId("discover-list-plain")).toBeVisible({
    timeout: 15_000,
  });
}

async function openMyContent(page: Page): Promise<void> {
  await page.goto("/content?tab=my");
  await expect(page.getByTestId("content-list-set-plain")).toBeVisible({
    timeout: 15_000,
  });
}

test("a hidden set is listed with a badge only in Developer Mode", async ({
  page,
}) => {
  await serveRepo(page);
  await createTestUser(page);
  await page.evaluate(() => {
    localStorage.setItem("adaptive-learner.content_view_mode", "list");
    localStorage.setItem("adaptive-learner.discover_entry", "");
  });
  await page.goto("/settings?tab=data");
  await page
    .getByTestId("content-repo-url")
    .fill("https://github.com/jane/probes");
  await page.getByTestId("content-repo-connect").click();
  await expect(page.getByTestId("content-repo-result")).toContainText(
    /passed|erfolgreich/i,
  );

  await openDiscover(page);
  await expect(page.getByTestId("discover-list-probe")).toHaveCount(0);
  await expect(
    page.getByTestId("discover-list-plain-downloaded"),
  ).toBeVisible();

  await toggleDevMode(page, true);
  await openDiscover(page);
  await expect(page.getByTestId("discover-list-probe-test")).toHaveText("Test");
  await expect(page.getByTestId("discover-list-plain-test")).toHaveCount(0);
  await expect(
    page.getByTestId("discover-list-probe-downloaded"),
  ).toBeVisible();
  await openMyContent(page);
  await expect(page.getByTestId("content-list-set-probe-test")).toHaveText(
    "Test",
  );
  await expect(page.getByTestId("content-list-set-plain-test")).toHaveCount(0);

  await toggleDevMode(page, false);
  await openMyContent(page);
  await expect(page.getByTestId("content-list-set-probe")).toHaveCount(0);
  await openDiscover(page);
  await expect(page.getByTestId("discover-list-probe")).toHaveCount(0);
});
