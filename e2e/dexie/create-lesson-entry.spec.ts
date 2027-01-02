/**
 * The ways into the lesson creator: the tab "Create", its old address, the
 * buttons on other pages and the button of "My Lessons" (#4357 wave 5,
 * TS-0054). Dexie build, no backend, no AI key.
 */

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, OWN_SET } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

const creator = (page: Page) => by(page, "create-lesson-page");
const inTab = async (page: Page) => {
  await expect(page).toHaveURL(/\/content\?tab=create$/);
  await expect(by(page, "content-hub-tabs")).toBeVisible();
  await expect(creator(page)).toHaveCount(1);
  await expect(creator(page)).toBeVisible();
};
/** The content area shows these tabs, in this order. */
const expectTabs = (page: Page, names: string[]) =>
  expect(by(page, "content-hub-tabs").getByRole("tab")).toHaveText(names);
const ownSet = (page: Page) =>
  importOwnSet(page, ["01", "02"], (id) => ({
    cards: [],
    steps: [
      {
        id: "a",
        type: "exercise",
        exercise: freeText(`a${id}`, `Frage ${id}`, "antwort"),
      },
    ],
  }));

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0430: the creator is a tab of its own, every way leads there, and its place can be changed", async ({
  page,
}) => {
  await page.goto("/content");
  await expectTabs(page, [
    "Entdecken",
    "Meine Inhalte",
    "Importieren",
    "Erstellen",
  ]);
  await by(page, "content-tab-create").click();
  await inTab(page);

  await page.goto("/create-lesson");
  await inTab(page);
  await page.goto("/dashboard");
  await by(page, "dashboard-create-lesson").click();
  await inTab(page);

  await by(page, "content-tab-import").click();
  for (const action of [
    "content-import-lesson",
    "content-import-chat",
    "content-anki-export",
    "content-learning-path",
  ])
    await expect(by(page, action)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Neue Lektion erstellen" }),
  ).toHaveCount(0);

  await page.goto("/content");
  await expect(by(page, "content-tab-discover")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.goto("/settings?tab=general");
  for (let moves = 0; moves < 3; moves++)
    await by(page, "content-tabs-up-create").click();
  await page.getByRole("link", { name: "Inhalte" }).first().click();
  await expectTabs(page, [
    "Erstellen",
    "Entdecken",
    "Meine Inhalte",
    "Importieren",
  ]);
  await expect(creator(page)).toBeVisible();
});

test("TC-0430: a custom order from before the tab existed gets it at the end", async ({
  page,
}) => {
  await page.evaluate(() => {
    localStorage["adaptive-learner.content.tab_order"] = JSON.stringify([
      "import",
      "discover",
      "my",
    ]);
  });
  await page.goto("/content");
  await expectTabs(page, [
    "Importieren",
    "Entdecken",
    "Meine Inhalte",
    "Erstellen",
  ]);
});

test("TC-0429, TC-0430: My Lessons offers a new lesson, and editing opens as a page of its own", async ({
  page,
}) => {
  await page.goto("/content?tab=import");
  await expect(by(page, "content-import-lesson")).toBeVisible();
  await expect(by(page, "my-lessons-create")).toHaveCount(0);
  await ownSet(page);

  await page.goto("/content?tab=import");
  const create = by(page, "my-lessons-create");
  const combine = by(page, "my-lessons-combine-toggle");
  await expect(create).toHaveText("Neue Lektion erstellen");
  await combine.click();
  await expect(by(page, "my-lessons-combine-bar")).toBeVisible();
  await expect(create).toBeVisible();
  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    for (const button of [create, combine]) {
      const box = (await button.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(width < 640 ? 44 : 32);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    const heading = by(page, "content-my-lessons").getByRole("heading", {
      name: "Meine Lektionen",
    });
    const box = (await heading.boundingBox())!;
    for (const button of [create, combine]) {
      const other = (await button.boundingBox())!;
      const apart =
        other.x >= box.x + box.width ||
        other.y >= box.y + box.height ||
        box.y >= other.y + other.height;
      expect(apart, `heading and buttons apart at ${width} px`).toBe(true);
    }
  }
  await create.click();
  await inTab(page);

  await page.goto("/content?tab=import");
  await by(page, `set-lessons-toggle-${OWN_SET}`).click();
  await page
    .locator(`[data-testid^="set-lesson-edit-${OWN_SET}"]`)
    .first()
    .click();
  await expect(page).toHaveURL(
    new RegExp(`/create-lesson/edit/user-generated/${OWN_SET}`),
  );
  await expect(by(page, "content-hub-tabs")).toHaveCount(0);
  await expect(by(page, "create-lesson-title")).toHaveValue("Lektion 01");
});
