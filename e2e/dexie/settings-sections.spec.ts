/**
 * Settings > Learning and Settings > Data: the labelled areas, the bar of
 * chips above them, the links that open one area, and where the game mode
 * and gamification cards sit. Dexie build, no backend.
 */

import { expect, test, type Locator, type Page } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import { createTestUser } from "../helpers/onboarding";

const LEARNING = {
  basics: "Grundlagen",
  lessons: "In der Lektion",
  voice: "Vorlesen und Diktieren",
  review: "Nach der Lektion",
  motivation: "Motivation und Routine",
};
const DATA = {
  sources: "Quellen",
  sync: "Synchronisation",
  offline: "Offline-Inhalte",
  backup: "Sichern und Exportieren",
  cleanup: "Aufräumen",
  danger: "Gefahrenzone",
};

const panel = (page: Page, tab: string) => by(page, `settings-panel-${tab}`);
const bar = (page: Page, tab: string) =>
  panel(page, tab).getByTestId("settings-subnav");
const chip = (page: Page, tab: string, id: string) =>
  panel(page, tab).getByTestId(`settings-subnav-${id}`);
const activeChip = (page: Page, tab: string) =>
  panel(page, tab).locator('[aria-current="location"]');
const area = (page: Page, tab: string, id: string) =>
  page.locator(`#${tab}-${id}`);
const areaHeading = (page: Page, tab: string, id: string) =>
  area(page, tab, id).getByRole("heading", { level: 2 }).first();
const query = (page: Page) => new URL(page.url()).search;
const scrollTo = (page: Page, top: number) =>
  page.evaluate((y) => document.getElementById("root")?.scrollTo(0, y), top);

/** Open a Settings tab, at one area when named. */
async function openTab(page: Page, tab: string, section = ""): Promise<void> {
  const target = section ? `&section=${section}` : "";
  await page.goto(`/settings?tab=${tab}${target}`);
  await expect(panel(page, tab)).toBeVisible();
}

/** The visible headings in a place, in order, as "H2 Name". */
const headings = (place: Locator) =>
  place
    .locator("h1, h2, h3, h4")
    .evaluateAll((all) =>
      all
        .filter((heading) => heading.checkVisibility())
        .map((heading) => `${heading.tagName} ${heading.textContent}`),
    );

/** The area's heading stands close below what stays fixed at the top. */
async function expectAreaAtTop(
  page: Page,
  tab: string,
  id: string,
): Promise<void> {
  await expect
    .poll(async () => {
      const edge = await bar(page, tab).evaluate((element) => {
        const header = document.querySelector(
          '[data-testid="app-nav"]',
        ) as HTMLElement;
        return getComputedStyle(element).position === "sticky"
          ? element.getBoundingClientRect().bottom
          : header.getBoundingClientRect().bottom;
      });
      const box = await areaHeading(page, tab, id).boundingBox();
      const gap = (box?.y ?? -1000) - edge;
      return gap >= 0 && gap < 120 ? "at the top" : `${gap} px away`;
    })
    .toBe("at the top");
}

/** The area is still on screen once the cards above it have loaded. */
async function expectStays(page: Page, tab: string, id: string): Promise<void> {
  await page.waitForLoadState("networkidle");
  await expect(areaHeading(page, tab, id)).toBeInViewport();
}

/** How many pixels the page is wider than the screen. */
const sideways = (page: Page) =>
  page.evaluate(() => {
    const root = document.getElementById("root") as HTMLElement;
    return root.scrollWidth - root.clientWidth;
  });

test.beforeEach(async ({ page }) => {
  await createTestUser(page);
});

test("TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas", async ({
  page,
}) => {
  await openTab(page, "learning");
  const areas = panel(page, "learning").locator('section[id^="learning-"]');
  await expect(areas.locator("> div:first-child > h2")).toHaveText(
    Object.values(LEARNING),
  );
  await expect(areas.locator("> div:first-child > p")).toHaveText([
    "Wer lernt, und in welchen Sprachen.",
    "Wie sich Übungen beim Beantworten verhalten.",
    "Stimmen, Tempo, Mikrofon und Ausspracheübung.",
    "Wiederholungen, die Zusammenfassung und das Nachholen von Fehlern.",
    "Spielmodus, Feedback, tägliche Missionen und Erinnerungen.",
  ]);

  expect(await headings(area(page, "learning", "review"))).toEqual([
    "H2 Nach der Lektion",
    "H3 Wiederholung",
    "H3 Verteilte Wiederholung",
    "H3 Zusammenfassung nach Lektionen",
    "H3 Fehler wiederholen",
  ]);
  const schedule = by(page, "settings-section-srs");
  await expect(schedule).toContainText(
    /0-mal in Folge.*1 Tag.*1-mal in Folge.*3 Tag.*2\+-mal in Folge.*7 Tag.*nach 3 richtigen Antworten/,
  );
  await expect(schedule.getByTestId("srs-methodology-link")).toBeVisible();
  expect(await headings(area(page, "learning", "motivation"))).toEqual([
    "H2 Motivation und Routine",
    "H3 Spielmodus",
    "H3 Feedback",
    "H3 Tägliche Missionen",
    "H3 Erinnerungen",
    "H3 Gamification",
  ]);

  await expect(by(page, "settings-gamification-separator")).toHaveCSS(
    "border-top-width",
    "2px",
  );
  const card = by(page, "settings-section-gamification");
  for (const control of [
    "settings-view-all-badges",
    "settings-weekend-mode-toggle",
    "settings-daily-goal-minutes-input",
    "daily-goal-progress-ring",
    "settings-daily-plan-toggle",
    "settings-reset-progress-button",
  ])
    await expect(card.getByTestId(control)).toBeVisible();

  await by(page, "settings-daily-plan-toggle").click();
  await expect(card).toContainText("Neuer Stoff im Plan");

  await by(page, "settings-tab-general").click();
  await expect(
    panel(page, "general").getByRole("heading", { name: "Modus", exact: true }),
  ).toBeVisible();
  const general = await headings(panel(page, "general"));
  expect(general.length).toBeGreaterThan(3);
  expect(general.filter((name) => !name.startsWith("H2 "))).toEqual([]);
});

test("TC-0276, TC-0278: the game mode details are folded, and grey while the game mode is off", async ({
  page,
}) => {
  await openTab(page, "learning");
  const toggle = by(page, "settings-playful-details-toggle");
  const body = by(page, "settings-playful-details-body");
  await expect(toggle).toHaveText("Details zum Spielmodus");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(body).toBeHidden();
  await expect(by(page, "settings-section-playful")).toContainText(
    "Herzen, Countdown, Arcade, Sonderrunden, Tickets, Bonus-Lektionen, Serien-XP und Maskottchen.",
  );

  await toggle.click();
  await expect(body.getByRole("heading")).toHaveText([
    "Spannung",
    "Arcade und Belohnungen",
    "XP und Maskottchen",
  ]);
  const notice = by(page, "settings-playful-details-off-notice");
  await expect(notice).toContainText("Spielerische Lektionen");
  const controls = await body.locator("input, button").all();
  expect(controls.length).toBeGreaterThan(12);
  for (const control of controls) await expect(control).toBeDisabled();

  await by(page, "settings-playful-mode-toggle").click();
  await expect(notice).toHaveCount(0);
  await expect(by(page, "settings-playful-hearts-toggle")).toBeEnabled();
});

test("TC-0281: the notice of the closed arcade leads to the area of the game mode", async ({
  page,
}) => {
  await page.goto("/arcade");
  await by(page, "arcade-gate-notice").getByRole("link").click();
  await expect(panel(page, "learning")).toBeVisible();
  await expectAreaAtTop(page, "learning", "motivation");
  await expect(activeChip(page, "learning")).toHaveText(LEARNING.motivation);
});

test("TC-0283: the plugins tab shows the installed plugins and the learning repository, no gamification", async ({
  page,
}) => {
  await openTab(page, "plugins");
  await expect(
    panel(page, "plugins").getByRole("heading", { level: 2 }),
  ).toHaveText(["Installierte Plugins", "Lern-Repository"]);
  await expect(by(page, "settings-section-gamification")).toBeHidden();
});

test("TC-0287: the data tab has six chips in order, and each area holds its cards", async ({
  page,
}) => {
  await openTab(page, "data");
  await expect(bar(page, "data").getByRole("button")).toHaveText(
    Object.values(DATA),
  );
  await expect(activeChip(page, "data")).toHaveText(DATA.sources);
  const cards: Record<string, string[]> = {
    sources: ["Inhalts-Repositories", "Eigenes Repository registrieren"],
    sync: ["Sync"],
    offline: ["Offline-Cache", "Maximale Lektionsgröße"],
    backup: [
      "Datensicherung",
      "KI-Schlüssel - verschlüsselter Export",
      "Export",
    ],
    cleanup: ["Pausierte Lektionen auf dem Dashboard"],
    danger: ["Gefahrenzone"],
  };
  for (const [id, names] of Object.entries(cards)) {
    const place = area(page, "data", id);
    await expect(place.locator("> div:first-child > p")).not.toBeEmpty();
    const shown = (await headings(place)).slice(1).map((n) => n.slice(3));
    expect(shown).toEqual(expect.arrayContaining(names));
  }
});

async function chipsLead(
  page: Page,
  tab: string,
  first: string,
  id: string,
  label: string,
): Promise<void> {
  await page.goto("/content");
  await openTab(page, tab);
  for (const target of [first, id]) {
    await chip(page, tab, target).click();
    await expectAreaAtTop(page, tab, target);
  }
  await expect(activeChip(page, tab)).toHaveText(label);
  expect(query(page)).toBe(`?tab=${tab}&section=${id}`);
  await page.goBack();
  await expect(page).toHaveURL(/\/content/);
}

test("TC-0288: a chip of the data tab brings its area to the top, also the area above, and adds no step to the history", async ({
  page,
}) => {
  await chipsLead(page, "data", "cleanup", "backup", DATA.backup);
});

test("TC-0296: a chip of the learning tab brings its area to the top, also the area above, and adds no step to the history", async ({
  page,
}) => {
  await chipsLead(page, "learning", "motivation", "review", LEARNING.review);
});

async function linkOpens(
  page: Page,
  tab: string,
  id: string,
  label: string,
): Promise<void> {
  await openTab(page, tab, id);
  await expect(areaHeading(page, tab, id)).toBeInViewport();
  await expect(activeChip(page, tab)).toHaveText(label);
  await expectStays(page, tab, id);

  await page.setViewportSize({ width: 375, height: 667 });
  await page.reload();
  await expect(areaHeading(page, tab, id)).toBeInViewport();
  await expectStays(page, tab, id);
  await expect(activeChip(page, tab)).toHaveText(label);
  await expect
    .poll(() =>
      chip(page, tab, id).evaluate((element) => {
        const row = element.closest("ul") as HTMLElement;
        const shown = element.getBoundingClientRect();
        const frame = row.getBoundingClientRect();
        return shown.left >= frame.left - 1 && shown.right <= frame.right + 1;
      }),
    )
    .toBe(true);
}

test("TC-0290: a link opens the data tab at the danger zone and stays there, on a phone with its chip in view", async ({
  page,
}) => {
  await linkOpens(page, "data", "danger", DATA.danger);
});

test("TC-0298: a link opens the learning tab at one area and stays there, on a phone with its chip in view", async ({
  page,
}) => {
  await linkOpens(page, "learning", "motivation", LEARNING.motivation);
});

test("TC-0297: on a desktop the bar stays right below the header", async ({
  page,
}) => {
  await openTab(page, "learning");
  await scrollTo(page, 1500);
  await expect(bar(page, "learning")).toBeInViewport({ ratio: 1 });
  const gap = await bar(page, "learning").evaluate(
    (element) =>
      element.getBoundingClientRect().top -
      (
        document.querySelector('[data-testid="app-nav"]') as HTMLElement
      ).getBoundingClientRect().bottom,
  );
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

async function phoneBar(page: Page, tab: string, id: string): Promise<void> {
  await page.setViewportSize({ width: 375, height: 667 });
  await openTab(page, tab);
  const hidden = await bar(page, tab)
    .locator("ul")
    .evaluate((row) => row.scrollWidth - row.clientWidth);
  expect(hidden).toBeGreaterThan(50);
  expect(await sideways(page)).toBe(0);
  await chip(page, tab, id).click();
  await expectAreaAtTop(page, tab, id);
  await expect(bar(page, tab)).not.toBeInViewport();
  expect(await sideways(page)).toBe(0);
  if (tab === "learning") {
    const card = by(page, "settings-section-gamification");
    await card.scrollIntoViewIfNeeded();
    expect(
      await card.evaluate((box) => box.scrollWidth - box.clientWidth),
    ).toBe(0);
  }
}

test("TC-0289: on a phone the chips of the data tab can be swiped and the backup is one tap away", async ({
  page,
}) => {
  await phoneBar(page, "data", "backup");
});

test("TC-0286, TC-0297: on a phone the chips of the learning tab can be swiped, the bar scrolls away and the gamification card fits", async ({
  page,
}) => {
  await phoneBar(page, "learning", "motivation");
});

async function chipFollows(
  page: Page,
  tab: string,
  names: Record<string, string>,
): Promise<void> {
  const labels: string[] = Object.values(names);
  await openTab(page, tab);
  await expect(bar(page, tab).getByRole("button")).toHaveText(labels);
  await expect(activeChip(page, tab)).toHaveText(labels[0]);
  const seen = await panel(page, tab).evaluate(async (place) => {
    const lit: string[] = [];
    const root = document.getElementById("root") as HTMLElement;
    const settle = () => new Promise((done) => setTimeout(done, 60));
    while (root.scrollTop + root.clientHeight < root.scrollHeight - 1) {
      root.scrollBy(0, 200);
      await settle();
      const name = place.querySelector('[aria-current="location"]');
      if (name && lit.at(-1) !== name.textContent)
        lit.push(name.textContent ?? "");
    }
    return lit;
  });
  // The last area of the data tab is too short to reach the top.
  expect(seen).toEqual(labels.slice(0, seen.length));
  expect(seen.length).toBeGreaterThanOrEqual(labels.length - 1);
  expect(query(page)).toBe(`?tab=${tab}`);

  const second = Object.keys(names)[1];
  await chip(page, tab, second).click();
  await expectAreaAtTop(page, tab, second);
  await expect(activeChip(page, tab)).toHaveText(labels[1]);
  await scrollTo(page, 0);
  await expect(activeChip(page, tab)).toHaveText(labels[0]);
  expect(query(page)).toBe(`?tab=${tab}&section=${second}`);
}

test("TC-0293: the lit chip of the data tab follows the reading, and the address stays as it is", async ({
  page,
}) => {
  await chipFollows(page, "data", DATA);
});

test("TC-0295, TC-0302: the learning tab has five chips, the lit one follows the reading, and the address stays as it is", async ({
  page,
}) => {
  await chipFollows(page, "learning", LEARNING);
});

test("TC-0292: the key buttons of the AI tab lead to the key vault", async ({
  page,
}) => {
  await page.goto("/settings?tab=ai");
  await by(page, "api-key-input-anthropic").fill(`sk-ant-${"a".repeat(95)}`);
  await by(page, "api-key-save-anthropic").click();
  await expect(by(page, "api-key-input-anthropic")).toHaveValue("");
  for (const [button, place] of [
    ["ai-key-export-link", "key-vault-section"],
    ["configured-providers-import", "key-vault-import"],
  ]) {
    await page.goto("/settings?tab=ai");
    await by(page, button).click();
    await expect(panel(page, "data")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expect(by(page, place)).toBeInViewport();
    await expect(activeChip(page, "data")).toHaveText(DATA.backup);
  }
});

test("TC-0300: another tab drops the area from the address, and the way back does not jump", async ({
  page,
}) => {
  await openTab(page, "learning", "review");
  await expectAreaAtTop(page, "learning", "review");
  await by(page, "settings-tab-data").click();
  await expect(panel(page, "data")).toBeVisible();
  expect(query(page)).toBe("?tab=data");
  await scrollTo(page, 0);
  await by(page, "settings-tab-learning").click();
  await expect(activeChip(page, "learning")).toHaveText(LEARNING.basics);
  expect(query(page)).toBe("?tab=learning");
  expect(
    await page.evaluate(() => document.getElementById("root")?.scrollTop),
  ).toBe(0);
});

test("TC-0301: the jump glides, and with reduced motion it is there at once", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      const { behavior } = (options ?? {}) as ScrollIntoViewOptions;
      document.documentElement.dataset.jump = behavior;
      original.call(this, options);
    };
  });
  for (const [motion, behavior] of [
    ["no-preference", "smooth"],
    ["reduce", "auto"],
  ] as const) {
    await page.emulateMedia({ reducedMotion: motion });
    await openTab(page, "learning", "motivation");
    await expect(page.locator("html")).toHaveAttribute("data-jump", behavior);
    await expect(activeChip(page, "learning")).toHaveText(LEARNING.motivation);
  }
});
