/**
 * No horizontal scroll on mobile (P0).
 *
 * Mobile is the primary use case for a learning app; a left/right
 * swipe scrolling the page means an element is wider than the
 * viewport. For every state at three phone widths we assert:
 *   1. ``documentElement.scrollWidth <= clientWidth`` (no doc scroll), and
 *   2. no element's layout box extends past the viewport's right edge,
 *      EXCEPT elements that manage their own overflow
 *      (``overflow-x: auto|scroll|hidden``) or are ``position: fixed``.
 *      Check #2 finds the ROOT cause even though the global
 *      ``overflow-x: hidden`` guard rail clips the body
 *      (getBoundingClientRect still reports the real layout position).
 *
 * 2026-06-01 — the earlier version of this spec only visited routes
 * in a FRESH Dexie session, where the authenticated routes
 * (Dashboard / Session / Progress / Settings) REDIRECT to onboarding.
 * It was therefore measuring the onboarding redirect target, not the
 * real pages, and missed three real overflows (Dashboard radar,
 * Settings AI badge, Session chips). This version ONBOARDS first and
 * measures the actual authenticated pages + every Settings tab + the
 * badge gallery + real lesson content (theory tables + exercise
 * renderers). A passing test that measures the wrong page is worse
 * than no test.
 *
 * Dexie build, no backend — GH Pages is where mobile users land.
 */

import { expect, test, type Page } from "@playwright/test";
import { createTestUser } from "../helpers/onboarding";
import { currentStepTestId, LESSON_STEP, waitForStepAdvance } from "./_step-flow";

const WIDTHS = [320, 375, 414];

/** Routes that render real content WITHOUT a user. */
const PUBLIC_ROUTES: ReadonlyArray<{ name: string; path: string }> = [
  { name: "Landing", path: "/" },
  { name: "Onboarding", path: "/onboarding" },
  { name: "Assessment", path: "/assessment" },
  { name: "Content", path: "/content" },
  { name: "Import", path: "/import" },
  { name: "ImportDetail", path: "/import/nonexistent-conversation" },
  { name: "NotFound", path: "/this-route-does-not-exist" },
];

/** Routes that REDIRECT to onboarding without a user — must be
 *  measured AFTER createTestUser, else the measurement is a lie. */
const AUTH_ROUTES: ReadonlyArray<{ name: string; path: string; waitId: string }> = [
  { name: "Dashboard", path: "/dashboard", waitId: "dashboard" },
  { name: "Progress", path: "/progress", waitId: "progress" },
  { name: "Curriculum", path: "/curriculum", waitId: "curriculum" },
  { name: "Session", path: "/session", waitId: "session" },
  { name: "Review", path: "/review/es-a1-from-en", waitId: "review" },
  { name: "AdaptiveLesson", path: "/adaptive-lesson/es-a1-from-en", waitId: "adaptive-lesson-page" },
];

/** Every Settings tab, in sidebar order. Source of truth: ``SETTINGS_TABS`` in
 *  ``frontend/src/pages/system/Settings.tsx`` (#2963). */
const SETTINGS_TABS = [
  "general",
  "ai",
  "learning",
  "plugins",
  "data",
  "integrations",
  "help",
  "diagnostics",
  "about",
] as const;

/**
 * Wait for layout to settle before measuring widths. This spec's whole
 * job is measuring element boxes, so a fixed sleep is the wrong tool:
 * it can fire before web fonts swap in (font metrics change text width
 * and can introduce/remove an overflow) or before the post-load paint.
 * Awaiting ``document.fonts.ready`` plus a double rAF waits for the
 * actual conditions instead of guessing a duration — strictly more
 * reliable than ``waitForTimeout`` and usually faster.
 */
async function settleLayout(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const done = () =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        if (document.fonts && document.fonts.status !== "loaded") {
          document.fonts.ready.then(done, done);
        } else {
          done();
        }
      }),
  );
}

async function offenders(page: Page, vw: number): Promise<string[]> {
  return page.evaluate((viewport) => {
    // An element inside a genuine scroll / clip container (or a
    // fixed-positioned subtree) cannot scroll the PAGE — it scrolls
    // or clips within that container. Walk ancestors looking for
    // such a container, but STOP at the band-aid guards
    // (html / body / #root all carry ``overflow-x: hidden``); those
    // must NOT count, otherwise every element would be "contained"
    // and the whole root-cause check would be defeated.
    function containedByScrollOrClip(el: Element): boolean {
      let p = el.parentElement;
      while (p && p.tagName !== "HTML" && p.tagName !== "BODY" && p.id !== "root") {
        const ps = getComputedStyle(p);
        if (ps.overflowX === "auto" || ps.overflowX === "scroll" || ps.overflowX === "hidden") return true;
        if (ps.position === "fixed") return true;
        p = p.parentElement;
      }
      return false;
    }
    const out: string[] = [];
    document.querySelectorAll<HTMLElement>("*").forEach((el) => {
      const style = getComputedStyle(el);
      const ox = style.overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden") return;
      if (style.position === "fixed") return;
      // SVG chart internals (<g>/<text>/<path>/...) legitimately
      // render outside their box (overflow:visible); the <svg> root
      // is constrained (max-width:100%) and the doc.scrollWidth
      // assertion is the real scroll guard for charts. Skip non-root
      // SVG descendants.
      if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") return;
      if (containedByScrollOrClip(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.right > viewport + 2) {
        const cls =
          typeof el.className === "string" ? el.className : el.getAttribute("class") || "";
        out.push(`${el.tagName}.${cls.slice(0, 40)} right=${Math.round(rect.right)}`);
      }
    });
    return [...new Set(out)].slice(0, 12);
  }, vw);
}

async function assertNoOverflow(page: Page, label: string, vw: number): Promise<void> {
  const doc = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(doc.scrollWidth, `document scrolls horizontally on ${label} @${vw}px`).toBeLessThanOrEqual(doc.clientWidth + 1);
  const off = await offenders(page, vw);
  expect(off, `elements overflow the viewport on ${label} @${vw}px`).toEqual([]);
}

test.describe("No horizontal scroll — public routes", () => {
  for (const width of WIDTHS) {
    for (const route of PUBLIC_ROUTES) {
      test(`${route.name} @ ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 720 });
        await page.goto(route.path);
        await settleLayout(page);
        await assertNoOverflow(page, route.path, width);
      });
    }
  }
});

test.describe("No horizontal scroll — authenticated pages (onboard first)", () => {
  for (const width of WIDTHS) {
    test(`authenticated pages + settings tabs @ ${width}px`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.setViewportSize({ width, height: 720 });
      await createTestUser(page); // onboarding + assessment -> /dashboard

      for (const route of AUTH_ROUTES) {
        await page.goto(route.path);
        await page.locator(`[data-testid="${route.waitId}"]`).first().waitFor({ timeout: 12000 }).catch(() => {});
        await settleLayout(page);
        await assertNoOverflow(page, route.name, width);
      }

      // Settings: every tab panel (inactive panels are `hidden`, so
      // each must be activated to be measured). These widths are all
      // mobile (<= 768px), where the sidebar is hidden and the
      // hamburger menu drives the tabs.
      await page.goto("/settings");
      await page.getByTestId("settings-mobile-trigger").waitFor({ timeout: 12000 });
      const pickTab = async (tab: string): Promise<boolean> => {
        await page.getByTestId("settings-mobile-trigger").click();
        const item = page.getByTestId(`settings-mobile-tab-${tab}`);
        if (!(await item.count())) return false;
        await item.click();
        return true;
      };
      for (const tab of SETTINGS_TABS) {
        if (await pickTab(tab)) {
          await settleLayout(page);
          await assertNoOverflow(page, `Settings:${tab}`, width);
        }
      }

      // Badge gallery drawer (opened from the gamification card, the last
      // card of the Learning tab's motivation cluster since #2962).
      // Best-effort — skip if the trigger isn't present, but measure it
      // when it is.
      if (await pickTab("learning")) {
        await settleLayout(page);
        const viewAll = page.getByTestId("settings-view-all-badges");
        if (await viewAll.count()) {
          await viewAll.scrollIntoViewIfNeeded().catch(() => {});
          await viewAll.click().catch(() => {});
          if (await page.getByTestId("badge-gallery").count()) {
            await settleLayout(page);
            await assertNoOverflow(page, "BadgeGallery", width);
          }
        }
      }
    });
  }
});

/**
 * A page title with one unbreakable word wraps instead of widening the page
 * (#3569). The #3406 rule (``:where(h1)`` in ``legacy/01-base.css``) fixed
 * "Wiederholungssitzung", but the CI font sets that word narrower and it fits
 * at 360 px, so no motif and no route above could turn red when the rule goes.
 * This title is long enough for any font: the test first measures the word on
 * one line and fails closed when it would fit, because then it proves nothing.
 */
const TITLE_WORD = "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen";

test.describe("No horizontal scroll — a page title with one long word", () => {
  test("the h1 wraps at 360px in any font", async ({ page }) => {
    const VW = 360;
    await page.setViewportSize({ width: VW, height: 720 });
    await page.goto("/this-route-does-not-exist");
    const title = page.locator("h1").first();
    await title.waitFor({ timeout: 12000 });
    await title.evaluate((h1, word) => {
      h1.textContent = word;
    }, TITLE_WORD);
    await settleLayout(page);

    const unbroken = await title.evaluate((h1) => {
      const probe = document.createElement("span");
      probe.textContent = h1.textContent;
      probe.style.whiteSpace = "nowrap";
      probe.style.position = "absolute";
      probe.style.visibility = "hidden";
      h1.appendChild(probe);
      const width = probe.getBoundingClientRect().width;
      probe.remove();
      return width;
    });
    expect(unbroken, "the title word fits on one line here, so this test checks nothing").toBeGreaterThan(VW);

    await assertNoOverflow(page, "NotFound with a long title", VW);
  });
});

/** Open the first es-a1 lesson the way a learner does, from My content. */
async function openEsA1Lesson(page: Page): Promise<void> {
  await page.goto("/content?tab=my");
  await page.getByTestId("content-tree").waitFor({ timeout: 15000 });
  await page.getByTestId("content-other-toggle").click();
  await page.getByTestId("content-set-es-a1-from-en-action").click();
  const openBtn = page.getByTestId("content-set-es-a1-from-en-open");
  await openBtn.waitFor({ timeout: 25000 });
  await openBtn.click();
  await page.getByTestId("lesson-page").waitFor({ timeout: 15000 });
}

// #4109 - the collapsed Options button fits any phone; the OPEN panel took
// the max-content width of its unwrapped mode row, so the favorite star and
// the reverse toggle ran past the right edge. The lesson test below measures
// the page with the panel closed and never saw it.
test.describe("No horizontal scroll — the open lesson Options panel", () => {
  for (const width of [320, 375]) {
    test(`the open Options panel fits a ${width}px phone`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 720 });
      // A learner first: the favorite star renders only for a user id.
      await createTestUser(page);
      await openEsA1Lesson(page);
      await page.getByTestId("lesson-options-toggle").click();
      await expect(page.getByTestId("lesson-options-body")).toBeVisible();
      await settleLayout(page);
      for (const id of ["lesson-favorite-toggle", "lesson-mode-reverse"]) {
        await expect(page.getByTestId(id), `${id} @${width}px`).toBeInViewport({ ratio: 1 });
      }
      await assertNoOverflow(page, "the open lesson Options panel", width);
    });
  }
});

test.describe("No horizontal scroll — real lesson content", () => {
  test("es-a1 lesson at 320px (theory tables + every exercise renderer)", async ({ page }) => {
    test.setTimeout(150_000);
    const VW = 320;
    await page.setViewportSize({ width: VW, height: 720 });
    await openEsA1Lesson(page);

    // Lesson 06 (regular -AR verbs): markdown conjugation table in
    // theory + all 5 exercise renderers.
    const u = new URL(page.url());
    u.pathname = u.pathname.replace(/[^/]+\.json$/, "06-ar-verbs.json");
    await page.goto(u.toString());
    await page.getByTestId("lesson-page").waitFor({ timeout: 15000 });

    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      if (await page.getByTestId("lesson-summary").count()) break;
      const stepType = await page.locator(LESSON_STEP).first().getAttribute("data-step-type").catch(() => "?");
      await assertNoOverflow(page, `Lesson06 step${i}(${stepType})`, VW);

      // Answer whatever exercise is on screen to advance.
      let kind = "theory";
      if (await page.getByTestId("matching-exercise").count()) {
        kind = "matching";
        const n = await page.getByTestId(/^matching-left-\d+$/).count();
        for (let k = 0; k < n; k++) {
          await page.getByTestId(`matching-left-${k}`).click();
          await page.getByTestId(`matching-right-${k}`).click();
        }
      } else if (await page.getByTestId("free-text-exercise").count()) {
        kind = "free_text";
        await page.getByTestId("free-text-input").fill("hablo");
      } else if (await page.getByTestId("cloze-exercise").count()) {
        kind = "cloze";
        const inp = page.locator('[data-testid^="cloze-input-"]');
        const n = await inp.count();
        for (let j = 0; j < n; j++) await inp.nth(j).fill("hablo");
      } else if (await page.getByTestId("word-tiles-exercise").count()) {
        kind = "word_tiles";
        const sc = page.locator('[data-testid^="word-tile-scrambled-"]');
        let g = 0;
        while ((await sc.count()) > 0 && g++ < 14) await sc.first().click();
      } else if (await page.getByTestId("picture-exercise").count()) {
        kind = "picture_choice";
        await page.locator('[data-testid^="picture-choice-"]').first().click();
      }
      if (kind !== "theory") seen.add(kind);

      const check = page.getByTestId("lesson-check");
      if (await check.count()) {
        await expect(check, `check button should enable after answering ${kind}`).toBeEnabled({ timeout: 5000 });
        await check.click();
      }
      const next = page.getByTestId("lesson-next");
      await expect(next, `next button should appear on step ${i}`).toBeVisible({ timeout: 5000 });
      const beforeStep = await currentStepTestId(page);
      await next.click();
      await waitForStepAdvance(page, beforeStep);
    }

    // The lesson exercised at least 3 distinct renderers on mobile.
    expect(seen.size, `exercise renderers measured: ${[...seen].join(", ")}`).toBeGreaterThanOrEqual(3);
  });
});
