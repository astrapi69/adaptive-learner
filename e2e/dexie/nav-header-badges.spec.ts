/**
 * The header with due reviews, an available set update and XP at once, from
 * the phone to the wide desktop (#4357 wave 5, TS-0064). Dexie build, no
 * backend.
 */

import { expect, test } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import {
  connectSource,
  freeText,
  playAllWrong,
  serveSet,
} from "../helpers/versioned-set";
import { backdateElementErrors } from "../visual/helpers";

const exercises = [freeText("e1", "hallo", "bonjour")];
const PHONE = [375, 430];
const MENU = [...PHONE, 769, 1024, 1279];
const LINKS = [1280, 1535, 1536];

test("TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width", async ({
  page,
}) => {
  const publish = await serveSet(page, { version: "1.0.0", exercises });
  await connectSource(page);
  await playAllWrong(page);
  expect(await backdateElementErrors(page, 3)).toBeGreaterThan(0);
  publish({ version: "1.1.0", exercises });
  await page.goto("/dashboard");

  const nav = by(page, "app-nav");
  const burger = by(page, "nav-hamburger");
  const reviews = by(page, "nav-reviews-badge");
  const updates = by(page, "nav-content-updates-badge");
  const xp = by(page, "nav-xp-badge");
  for (const width of [...MENU, ...LINKS]) {
    await test.step(`${width} px`, async () => {
      await page.setViewportSize({ width, height: 800 });
      for (const badge of [reviews, updates, xp])
        await expect(badge).toBeVisible();
      for (const badge of [reviews, updates]) {
        const label = (await badge.getAttribute("aria-label"))!;
        expect(label).toMatch(/\d+ \p{L}+/u);
        expect((await badge.innerText()).trim()).toMatch(
          width < 1536 ? /^\d+$/ : /^\d+\s+\p{L}+$/u,
        );
        const icon = (await badge.locator("svg").boundingBox())!;
        expect(icon.width).toBeGreaterThanOrEqual(12);
      }
      const logo = (await nav.locator(".nav-brand img").boundingBox())!;
      expect(logo.width).toBeGreaterThanOrEqual(24);
      for (const item of [reviews, updates, xp]) {
        const box = (await item.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      const sideways = () =>
        page.evaluate(() =>
          Math.max(
            ...[document.documentElement, document.getElementById("root")!].map(
              (el) => el.scrollWidth - el.clientWidth,
            ),
          ),
        );
      expect(await sideways()).toBeLessThanOrEqual(1);

      if (MENU.includes(width)) {
        expect((await burger.boundingBox())!.width).toBeGreaterThanOrEqual(40);
        await burger.click();
        await expect(burger).toHaveAttribute("aria-expanded", "true");
        expect(await sideways()).toBeLessThanOrEqual(1);
        await page.keyboard.press("Escape");
        await expect(burger).toHaveAttribute("aria-expanded", "false");
      } else {
        await expect(burger).toBeHidden();
        const middles = await nav
          .locator("a:visible, button:visible")
          .evaluateAll((items) =>
            items.map((item) => {
              const box = item.getBoundingClientRect();
              return box.top + box.height / 2;
            }),
          );
        expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(12);
        await expect(xp).toContainText(/Stufe \d+/);
        await expect(xp).toContainText(/\d+ XP/);
      }
    });
  }
});
