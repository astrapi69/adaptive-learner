/**
 * Three small surfaces checked in one go: the result as a picture, where the
 * page stands after a step of the lesson, and the settings tab
 * "Diagnostics & Support" (#4357 wave 5).
 *
 * Dexie build, no backend; the set is imported from a ZIP file.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";
import { by, lessonOf, play } from "../helpers/game-lesson";
import { importOwnSet, lessonLink } from "../helpers/own-set";

const PNG = "89504e470d0a1a0a";

/** Finish a lesson and press "Share image only" in the detailed summary. */
async function shareImage(page: Page): Promise<void> {
  await importOwnSet(page, ["01", "02"], () => lessonOf(1));
  await play(page, "01", "r");
  await by(page, "lesson-summary-detailed-toggle").click();
  await by(page, "share-result-image").click();
}

test.describe("the result as a picture", () => {
  test("TC-0562: the share sheet gets the picture, no text and no link", async ({
    page,
  }) => {
    // Headless Chromium has no share sheet; this one keeps what it was given.
    await page.addInitScript(() => {
      const given: unknown[] = [];
      Object.assign(window, { given });
      Object.defineProperties(Navigator.prototype, {
        canShare: { configurable: true, value: () => true },
        share: {
          configurable: true,
          value: async (data: ShareData) => {
            const file = data.files?.[0];
            const head = new Uint8Array(
              (await file?.slice(0, 8).arrayBuffer()) ?? [],
            );
            given.push({
              keys: Object.keys(data),
              files: data.files?.length,
              type: file?.type,
              head: [...head]
                .map((byte) => byte.toString(16).padStart(2, "0"))
                .join(""),
            });
          },
        },
      });
    });
    await createTestUser(page);
    await shareImage(page);
    await expect
      .poll(() => page.evaluate(() => (window as never)["given"]))
      .toEqual([{ keys: ["files"], files: 1, type: "image/png", head: PNG }]);
  });

  test("TC-0565: without a share sheet the picture is saved and the app says so", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperties(Navigator.prototype, {
        canShare: { configurable: true, value: undefined },
        share: { configurable: true, value: undefined },
      });
    });
    await createTestUser(page);
    const saved = page.waitForEvent("download", { timeout: 30_000 });
    await shareImage(page);
    const file = readFileSync(await (await saved).path());
    expect(file.subarray(0, 8).toString("hex")).toBe(PNG);
    await expect(page.getByText("Bild gespeichert")).toBeVisible();
  });
});

const LONG = Array.from(
  { length: 30 },
  (_, n) => `Absatz ${n}: Hier steht ein Satz, der die Seite füllt.`,
).join("\n\n");

/** A short, a long and a short text, then a question. */
const texts = () => {
  const { cards, steps } = lessonOf(1);
  return {
    cards,
    steps: [
      ...["Kurz.", LONG, "Kurz."].map((body, n) => ({
        id: `t${n}`,
        type: "theory",
        title: `Text ${n}`,
        body,
      })),
      ...steps,
    ],
  };
};

/** Go from a short step to a long one and on to a short one. */
async function walkTexts(
  page: Page,
  motion: "no-preference" | "reduce",
): Promise<void> {
  await createTestUser(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await page.emulateMedia({ reducedMotion: motion });
  await importOwnSet(page, ["01", "02"], texts);
  await page.goto(lessonLink("01"));
  await expect(page.getByText("Text 0")).toBeVisible();

  const root = page.locator("#root");
  const top = async (text: string) =>
    (await page.getByText(text, { exact: true }).boundingBox())!.y;
  await root.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await by(page, "lesson-next").click();
  await expect(page.getByText("Text 1")).toBeInViewport();
  // Title below the app's header, in the upper half of the window.
  await expect.poll(() => top("Text 1")).toBeLessThan(332);
  expect(await top("Text 1")).toBeGreaterThan(0);

  const before = await top("Text 1");
  await page.mouse.move(190, 300);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => top("Text 1")).toBeLessThan(before - 300);
  await root.evaluate((el) =>
    el.scrollTo({ top: el.scrollHeight, behavior: "instant" }),
  );
  await expect(page.getByText("Absatz 29:")).toBeInViewport();

  if (motion === "reduce") {
    // Every position the page passes on the way up.
    await root.evaluate((el) => {
      const seen: number[] = [];
      Object.assign(window, { seen });
      el.addEventListener("scroll", () => seen.push(el.scrollTop));
    });
  }
  await by(page, "lesson-next").click();
  await expect(page.getByText("Text 2")).toBeInViewport();
  await expect.poll(() => top("Text 2")).toBeLessThan(332);
  if (motion === "reduce") {
    await page.waitForTimeout(600);
    const seen = await page.evaluate(
      () => (window as never)["seen"] as number[],
    );
    expect(new Set(seen).size).toBeLessThanOrEqual(2);
  }
}

test("TC-0496: a long step after a short one starts at the top and scrolls", async ({
  page,
}) => {
  await walkTexts(page, "no-preference");
});

test("TC-0497: with reduced motion each step starts at the top at once", async ({
  page,
}) => {
  await walkTexts(page, "reduce");
});

test("TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own", async ({
  page,
}) => {
  await createTestUser(page);
  await page.goto("/settings?tab=diagnostics");
  const panel = by(page, "settings-panel-diagnostics");
  await expect(panel).toBeVisible();
  const tabs = (
    await by(page, "settings-tabs").getByRole("button").allInnerTexts()
  ).map((label) => label.trim());
  const at = tabs.findIndex((label) => label.startsWith("Diagnose"));
  expect([tabs[at - 1], tabs[at + 1]]).toEqual(["Hilfe", "Über"]);

  // Support first, the switches for looking closer below it.
  const order = await Promise.all(
    [
      "settings-create-error-report",
      "settings-developer-mode-toggle",
      "settings-vvdiag-toggle",
    ].map(async (id) => (await panel.getByTestId(id).boundingBox())!.y),
  );
  expect(order[0]).toBeLessThan(Math.min(order[1], order[2]));
  await by(page, "settings-create-error-report").click();
  await expect(by(page, "error-report-dialog")).toBeVisible();

  await page.goto("/settings?tab=about");
  const about = by(page, "settings-panel-about");
  await expect(about.getByTestId("about-strang-label")).toBeVisible();
  const { version } = JSON.parse(
    readFileSync(join(__dirname, "../../frontend/package.json"), "utf8"),
  );
  await expect(about).toContainText(version);
  await expect(about.getByTestId("about-repo-link")).toBeVisible();
  await expect(about.getByTestId("settings-create-error-report")).toHaveCount(
    0,
  );

  await page.goto("/settings?tab=general");
  await expect(by(page, "settings-nav-position-top")).toBeVisible();
  await expect(by(page, "settings-developer-mode-toggle")).toBeHidden();
  await expect(by(page, "settings-vvdiag-toggle")).toBeHidden();
});
