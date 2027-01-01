/**
 * The tap probe and the bottom tab bar, switched from the settings on a
 * phone-sized screen (#4357 wave 5, TS-0058, TS-0061 to TS-0063). Dexie
 * build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink } from "../helpers/own-set";
import { freeText } from "../helpers/versioned-set";

test.use({
  viewport: { width: 390, height: 844 },
  permissions: ["clipboard-read", "clipboard-write"],
});

const bar = (page: Page) => by(page, "viewport-diagnostic");
const fab = (page: Page) => by(page, "vv-panel-fab");

/** How many events the settings say the probe recorded. */
const recorded = async (page: Page) =>
  Number.parseInt(
    (await by(page, "settings-vvdiag-log-count").textContent()) ?? "",
    10,
  );

async function copiedLog(page: Page): Promise<string> {
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await by(page, "settings-vvdiag-copy-log").click();
  const read = () => page.evaluate(() => navigator.clipboard.readText());
  await expect.poll(read).not.toBe("");
  return read();
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload", async ({
  page,
}) => {
  await page.goto("/settings?tab=diagnostics");
  await expect(bar(page)).toHaveCount(0);
  await by(page, "settings-vvdiag-toggle").check();
  await expect(bar(page)).toBeVisible();
  await by(page, "settings-vvdiag-toggle").uncheck();
  await expect(bar(page)).toHaveCount(0);

  await page.goto("/settings?tab=diagnostics&vvdiag=1");
  await expect(bar(page)).toBeVisible();
  await expect(by(page, "settings-vvdiag-toggle")).toBeChecked();

  await by(page, "settings-vvdiag-log-count").click();
  await expect.poll(() => recorded(page)).toBeGreaterThan(0);
  const log = await copiedLog(page);
  expect(log).toMatch(/tap.*deltaY=/);

  await by(page, "settings-vvdiag-panel-toggle").uncheck();
  await expect(bar(page)).toHaveCount(0);
  const hidden = await recorded(page);
  await by(page, "settings-vvdiag-log-count").click();
  await expect.poll(() => recorded(page)).toBeGreaterThan(hidden);

  const before = await recorded(page);
  await page.reload();
  await expect.poll(() => recorded(page)).toBeGreaterThanOrEqual(before);
  await by(page, "settings-vvdiag-clear-log").click();
  await expect.poll(() => recorded(page)).toBeLessThanOrEqual(1);
});

test("TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => ({
    cards: [],
    steps: [
      {
        id: "s1",
        type: "exercise",
        exercise: {
          id: "mc",
          type: "multiple_choice",
          prompt: "Hallo?",
          options: [
            { text: "bonjour", correct: true },
            { text: "merci", correct: false },
          ],
        },
      },
      {
        id: "s2",
        type: "exercise",
        exercise: freeText("ft", "hallo", "bonjour"),
      },
    ],
  }));
  await page.goto(`${lessonLink("01")}?vvdiag=1`);
  const row = bar(page).getByRole("button");
  await expect(row).toHaveText(["Werte kopieren", "Details", "Daneben!"]);

  await page.getByText("bonjour", { exact: true }).click();
  const tap = by(page, "viewport-diagnostic-tap");
  for (const field of "hit above1 above2 pageY screenY hdrTop ftrBot room focusTop focusBot focusVis".split(
    " ",
  ))
    await expect(tap).toContainText(`${field}=`);
  await by(page, "viewport-diagnostic-mark").click();
  await by(page, "viewport-diagnostic-toggle").click();
  const report = by(page, "viewport-diagnostic-report");
  await expect(report).toHaveValue(
    /click .*target=\S+ downTarget=\S+ mismatch=0/,
  );
  await by(page, "viewport-diagnostic-toggle").click();

  await by(page, "lesson-check").click();
  await by(page, "lesson-next").click();
  await by(page, "free-text-input").click();
  await page.goto("/settings?tab=diagnostics");
  const log = await copiedLog(page);
  expect(log).toMatch(/tap.*hdrTop=/);
  expect(log).toMatch(/click.*downTarget=.*mismatch=/);
  expect(log).toMatch(/focus.*top=.*bottom=.*vis=/);
  expect(log).toMatch(/mark/);
});

test("TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar", async ({
  page,
}) => {
  await page.goto("/settings?tab=general");
  const tabs = by(page, "bottom-tab-bar");
  await expect(by(page, "settings-nav-position-top")).toBeChecked();
  await expect(tabs).toHaveCount(0);
  await by(page, "settings-nav-position-bottom").click();
  await expect(tabs).toBeVisible();
  await expect(tabs.locator("a, button")).toHaveText([
    "Lernen",
    "Inhalte",
    "Lernpfad",
    "Fortschritt",
    "Mehr",
  ]);
  // Scrolled to the end, the page's last line stands above the bar.
  const gap = await page.evaluate(() => {
    const root = document.getElementById("root")!;
    root.scrollTop = root.scrollHeight;
    const panel = document.querySelector(
      '[data-testid="settings-panel-general"]',
    )!;
    const tabBar = document.querySelector('[data-testid="bottom-tab-bar"]')!;
    return (
      tabBar.getBoundingClientRect().top - panel.getBoundingClientRect().bottom
    );
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  await page.getByTestId("nav-hamburger").click();
  await page.keyboard.press("Escape");

  await page.goto("/settings?tab=diagnostics&vvdiag=1");
  await by(page, "settings-vvdiag-fab-toggle").check();
  await expect(fab(page)).toHaveAttribute("data-position", "bottom-left");
  const box = async (id: string) => (await by(page, id).boundingBox())!;
  const button = await box("vv-panel-fab");
  expect(button.y + button.height).toBeLessThanOrEqual(
    (await box("bottom-tab-bar")).y,
  );
  const shown = by(page, "settings-vvdiag-panel-toggle");
  const count = await recorded(page);
  await fab(page).click();
  await expect(bar(page)).toHaveCount(0);
  await expect(shown).not.toBeChecked();
  await fab(page).click();
  await expect(bar(page)).toBeVisible();
  await expect(shown).toBeChecked();
  expect(await recorded(page)).toBe(count);

  await expect(
    page.locator("[data-testid^='settings-vvdiag-fab-pos-']"),
  ).toHaveCount(4);
  await by(page, "settings-vvdiag-fab-pos-top-right").click();
  await expect(fab(page)).toHaveAttribute("data-position", "top-right");
  const moved = await box("vv-panel-fab");
  expect(moved.x).toBeGreaterThan(195);
  expect(moved.y).toBeLessThan(422);

  await page.goto("/settings?tab=general&vvdiag=0");
  await expect(tabs).toBeVisible();
  await by(page, "settings-nav-position-top").click();
  await expect(tabs).toHaveCount(0);
  await page.reload();
  await expect(by(page, "settings-nav-position-top")).toBeChecked();
  await expect(tabs).toHaveCount(0);
});
