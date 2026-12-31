/**
 * Adding two recommended repositories at the same time (#2558; #4357 wave 5).
 * Dexie build, no backend. The lesson files are held back, so both downloads
 * are really open while the test looks at the rows.
 */

import { expect, test, type Page } from "@playwright/test";

import { completeOnboarding } from "../helpers/onboarding";
import { freeText } from "../helpers/versioned-set";

const REPOS = ["alpha", "beta", "gamma"];
const row = (page: Page, name: string) =>
  page.getByTestId(`content-repo-recommended-jane/${name}`);
const add = (page: Page, name: string) =>
  page.getByTestId(`content-repo-recommended-add-jane/${name}`);
const progress = (page: Page, name: string) =>
  page.getByTestId(`content-repo-recommended-progress-jane/${name}`);

/** Serve the repositories; the sync's lesson requests wait for ``release``. */
async function serveRepos(page: Page): Promise<(name: string) => void> {
  const open: Record<string, () => void> = {};
  const gates = Object.fromEntries(
    REPOS.map((name) => [
      name,
      new Promise<void>((resolve) => (open[name] = resolve)),
    ]),
  );
  await page.route("**/recommended-repos.json", (route) =>
    route.fulfill({
      json: {
        repos: REPOS.map((name) => ({
          url: `jane/${name}`,
          branch: "main",
          title: name,
        })),
      },
    }),
  );
  for (const name of REPOS) {
    const base = `sets/de/${name}`;
    const files: Record<string, string> = {
      "manifest.yaml": `schema_version: "1.3"\nsets:\n  - id: ${name}\n    title: "${name}"\n    target_language: fr\n    source_language: de\n    level: A1\n    version: "1.0.0"\n    lesson_count: 1\n    domain: language\n    path: ${base}\n`,
      [`${base}/manifest.yaml`]: `metadata:\n  lessons:\n    - "01.json"\n`,
      [`${base}/lessons/01.json`]: JSON.stringify({
        id: "01",
        title: "Demo",
        cards: [{ id: "c1", front: "bonjour", back: "hallo" }],
        steps: [
          {
            id: "s1",
            type: "exercise",
            exercise: freeText("e1", "hallo", "bonjour"),
          },
        ],
      }),
    };
    await page.route(
      `**/raw.githubusercontent.com/jane/${name}/main/**`,
      async (route) => {
        const path = new URL(route.request().url()).pathname.split("/main/")[1];
        if (path.endsWith(".json")) await gates[name];
        await route.fulfill({
          status: files[path] === undefined ? 404 : 200,
          body: files[path] ?? "",
        });
      },
    );
  }
  return (name) => open[name]();
}

test("TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const release = await serveRepos(page);
  await completeOnboarding(page, { migrationOffer: "none" });
  await page.goto("/settings?tab=data");
  await add(page, "alpha").click();
  await expect(progress(page, "alpha")).toBeVisible();
  await expect(row(page, "alpha")).toContainText(/\S+…/);
  await expect(progress(page, "beta")).toHaveCount(0);
  await expect(add(page, "beta")).toBeEnabled();

  await add(page, "beta").click();
  await expect(progress(page, "beta")).toBeVisible();
  await expect(progress(page, "alpha")).toBeVisible();
  await expect(add(page, "alpha")).toBeDisabled();
  await expect(add(page, "beta")).toBeDisabled();
  await expect(add(page, "gamma")).toBeEnabled();

  release("beta");
  await expect(page.getByTestId("content-repo-item-jane-beta")).toBeVisible();
  await expect(row(page, "beta")).toHaveCount(0);
  await expect(progress(page, "alpha")).toBeVisible();
  await expect(add(page, "gamma")).toBeEnabled();

  release("alpha");
  await expect(page.getByTestId("content-repo-item-jane-alpha")).toBeVisible();
  await expect(row(page, "alpha")).toHaveCount(0);
  await expect(row(page, "gamma")).toBeVisible();
  await expect(add(page, "gamma")).toBeEnabled();
  await expect(progress(page, "gamma")).toHaveCount(0);
  await expect(page.locator(".Toastify__toast--error")).toHaveCount(0);
});
