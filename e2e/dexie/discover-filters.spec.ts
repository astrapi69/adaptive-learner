/**
 * Finding a set in Discover: the entries, the filters with their marks, the
 * search, the batches and the choice of a language pair (#4357 wave 5).
 *
 * Dexie build, no backend. The test serves the catalogue of two sources
 * itself, so the counts are fixed.
 */

import { expect, test, type Page } from "@playwright/test";

import { createTestUser } from "../helpers/onboarding";

const COMMIT = "c".repeat(40);
const PER_BATCH = 24;
const SERIES = 2 * PER_BATCH;

interface CatalogueSet {
  id: string;
  name: string;
  source_language: string;
  target_language: string;
  domain: string;
  level?: string;
  review_status?: string;
}

const language = (source: string, target: string, level: string) => ({
  id: `${target}-${level}-from-${source}`,
  name: `${{ fr: "Französisch", es: "Spanisch", en: "Englisch" }[target]} ${level}`,
  source_language: source,
  target_language: target,
  domain: "language",
  level,
});
const subject = (id: string, name: string, domain: string) => ({
  id,
  name,
  source_language: "de",
  target_language: "de",
  domain,
});

const LANGUAGE_SETS: CatalogueSet[] = [
  language("de", "fr", "a1"),
  language("de", "fr", "a2"),
  language("de", "fr", "b1"),
  language("de", "es", "a1"),
  { ...language("de", "es", "a2"), review_status: "generated" },
  language("en", "es", "a1"),
];
const SUBJECT_SETS: CatalogueSet[] = [
  subject("hagen", "Hagen", "knowledge"),
  subject("hafen", "Hafen", "knowledge"),
  subject("hund", "Der Hund", "dog-training"),
  subject("technik", "Motoren", "technology"),
  subject("software", "Versionsverwaltung", "software"),
  subject("philosophie", "Stoiker", "philosophy"),
  subject("verkehr", "Vorfahrt", "traffic-knowledge"),
  ...Array.from({ length: SERIES }, (_, n) =>
    subject(`reihe-${n}`, `Reihe ${n}`, "math"),
  ),
];
const OTHER_SOURCE: CatalogueSet[] = [
  { ...language("de", "en", "a1"), id: "jane-en-a1" },
];
const ALL = LANGUAGE_SETS.length + SUBJECT_SETS.length + OTHER_SOURCE.length;

const index = (sets: CatalogueSet[]) =>
  JSON.stringify({
    schema_version: "1.9",
    sets: sets.map((set) => ({
      description: "",
      lesson_count: 1,
      card_count: 1,
      review_status: "authored",
      ai_validated: true,
      ...set,
    })),
  });

const by = (page: Page, id: string) => page.getByTestId(id);
const cards = (page: Page) =>
  by(page, "discover-results").getByRole("listitem");
const mark = (page: Page, facet: string) =>
  by(page, `discover-active-filters-${facet}`);

/** The number of sets the line above the list names. */
const expectCount = (page: Page, count: number) =>
  expect(by(page, "discover-count")).toHaveText(new RegExp(`^${count}\\D`));

/** Choose an option of one of the always visible controls. */
async function choose(
  page: Page,
  control: "entry" | "language" | "target",
  value: string,
): Promise<void> {
  await by(page, `discover-${control}-filter`).click();
  await by(page, `discover-${control}-filter-${value}`).click();
}

const facet = (page: Page, id: string) => by(page, `discover-filters-${id}`);

/** Open the panel with the other filters. */
const openFilters = (page: Page) =>
  by(page, "discover-search-filter-filter-btn").click();

/** Search for a word. */
async function search(page: Page, words: string): Promise<void> {
  const box = by(page, "discover-search");
  if (!(await box.isVisible())) {
    await by(page, "discover-search-filter-search-btn").click();
  }
  await box.fill(words);
  await expect(mark(page, "query")).toContainText(words);
}

/** The names of the listed cards, in order. */
const ids = (page: Page) =>
  cards(page)
    .locator(':scope > [data-testid^="discover-card-"]')
    .evaluateAll((all) =>
      all.map((card) =>
        (card as HTMLElement).dataset.testid!.replace("discover-card-", ""),
      ),
    );

test.beforeEach(async ({ page }) => {
  await page.route("**/raw.githubusercontent.com/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const files: Record<string, string> = {
      "/astrapi69/adaptive-learner-content/main/search-index.json": index([
        ...LANGUAGE_SETS,
        ...SUBJECT_SETS,
      ]),
      "/astrapi69/adaptive-learner-content/main/recommended-repos.json":
        JSON.stringify({
          repos: [
            {
              url: "https://github.com/jane/alpha",
              branch: "main",
              title: "Jane Alpha",
              commit: COMMIT,
              trust_level: 1,
              validation: {
                status: "validated",
                validated_at: "2026-07-09T00:00:00Z",
              },
            },
          ],
        }),
      [`/jane/alpha/${COMMIT}/search-index.json`]: index(OTHER_SOURCE),
    };
    const body = files[path];
    return route.fulfill({ status: body ? 200 : 404, body: body ?? "" });
  });
  await createTestUser(page);
  await page.goto("/content?tab=discover");
  await expect(by(page, "discover-count")).toBeVisible({ timeout: 20_000 });
});

test("TC-0572: the source language is a visible choice, and the choice of all languages stays after a reload", async ({
  page,
}) => {
  const language = by(page, "discover-language-filter");
  await expect(language).toBeVisible();
  await expect(language).toContainText("Deutsch");
  const german = await by(page, "discover-count").innerText();
  await language.click();
  await page.getByRole("menuitemradio", { name: "Alle Sprachen" }).click();
  await expect(language).toContainText("Alle Sprachen");
  const all = await by(page, "discover-count").innerText();
  expect(all).not.toBe(german);
  await page.reload();
  await expect(language).toContainText("Alle Sprachen");
  await expect(by(page, "discover-count")).toHaveText(all);
});

test("TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit", async ({
  page,
}) => {
  // The first visit starts with the languages.
  await expectCount(page, 6);
  await expect(by(page, "discover-target-filter")).toBeVisible();
  await openFilters(page);
  await expect(facet(page, "level")).toBeVisible();
  await expect(facet(page, "domain")).toHaveCount(0);

  await by(page, "discover-entry-filter").click();
  const menu = by(page, "discover-entry-filter-menu");
  for (const count of [6, SUBJECT_SETS.length, ALL - 1]) {
    await expect(menu).toContainText(`(${count})`);
  }
  await by(page, "discover-entry-filter-knowledge").click();
  await expectCount(page, SUBJECT_SETS.length);
  await expect(facet(page, "domain")).toBeVisible();
  await expect(facet(page, "level")).toHaveCount(0);
  await expect(by(page, "discover-target-filter")).toHaveCount(0);

  await page.reload();
  await expectCount(page, SUBJECT_SETS.length);
  await expect(by(page, "discover-target-filter")).toHaveCount(0);
});

test("TC-0591: another entry drops the filters it hides", async ({ page }) => {
  await choose(page, "target", "fr");
  await openFilters(page);
  await facet(page, "level").selectOption("b1");
  await expectCount(page, 1);

  await choose(page, "entry", "knowledge");
  await expectCount(page, SUBJECT_SETS.length);
  await facet(page, "domain").selectOption("software");
  await expectCount(page, 1);
  await choose(page, "entry", "language");
  await expectCount(page, 6);

  await choose(page, "entry", "");
  await expectCount(page, ALL - 1);
  await expect(facet(page, "level")).toBeVisible();
  await expect(facet(page, "domain")).toBeVisible();
});

test("TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one", async ({
  page,
}) => {
  await choose(page, "entry", "");
  await openFilters(page);
  // Domain, level, trust, review, source and the order; nothing on AI.
  await expect(by(page, "discover-filters").getByRole("combobox")).toHaveCount(
    6,
  );
  await expect(by(page, "discover-filters")).not.toContainText(/KI-|AI-/);
  await expect(by(page, "discover-card-fr-a1-from-de-ai")).toBeVisible();

  const sources = facet(page, "source").locator("option");
  await expect(sources).toHaveCount(3);
  await expect(sources.filter({ hasText: "Jane Alpha (1)" })).toHaveCount(1);
  await facet(page, "source").selectOption({ label: "Jane Alpha (1)" });
  await expectCount(page, 1);
  await expect(by(page, "discover-card-jane-en-a1")).toBeVisible();
  await by(page, "discover-active-filters-remove-source").click();
  await expectCount(page, ALL - 1);

  await facet(page, "level").selectOption("a1");
  await facet(page, "domain").selectOption("language");
  await facet(page, "trust").selectOption("3");
  await facet(page, "reviewStatus").selectOption("authored");
  await search(page, "Spanisch");
  const active = ["query", "level", "domain", "trust", "reviewStatus"];
  await expectCount(page, 1);
  while (active.length > 0) {
    for (const id of active) await expect(mark(page, id)).toBeVisible();
    const gone = active.shift()!;
    await by(page, `discover-active-filters-remove-${gone}`).click();
    await expect(mark(page, gone)).toHaveCount(0);
  }
  await expectCount(page, ALL - 1);
});

test("TC-0583: the subjects have names in the language of the app", async ({
  page,
}) => {
  await choose(page, "entry", "knowledge");
  await openFilters(page);
  const names = await facet(page, "domain").locator("option").allInnerTexts();
  for (const name of [
    "Hundetraining",
    "Technik",
    "Software",
    "Philosophie",
    "Verkehrskunde",
  ]) {
    expect(names).toContain(name);
  }
});

test("TC-0593: the search knows the languages by the names of the app's language", async ({
  page,
}) => {
  await page.evaluate(() =>
    localStorage.setItem("adaptive-learner.language", "en"),
  );
  await page.reload();
  await expect(by(page, "discover-count")).toContainText("sets");
  await choose(page, "language", "");
  await search(page, "Spanish");
  await expectCount(page, 3);
  await expect(by(page, "discover-card-es-a1-from-de")).toBeVisible();
});

test("TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch", async ({
  page,
}) => {
  const more = by(page, "discover-show-more");
  await choose(page, "entry", "knowledge");
  await expect(cards(page)).toHaveCount(PER_BATCH);
  await more.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 5_000);
  await expect(cards(page)).toHaveCount(PER_BATCH);
  await more.click();
  await expect(cards(page)).toHaveCount(2 * PER_BATCH);

  const again = async (change: () => Promise<unknown>) => {
    await change();
    await expect(cards(page)).toHaveCount(PER_BATCH);
    await more.click();
    await expect(cards(page)).toHaveCount(2 * PER_BATCH);
  };
  await openFilters(page);
  await again(() => facet(page, "sort").selectOption("lessons"));
  await again(() => choose(page, "entry", ""));
  await facet(page, "domain").selectOption("math");
  await expect(cards(page)).toHaveCount(PER_BATCH);
  await more.click();
  await expect(cards(page)).toHaveCount(SERIES);
  await expect(more).toHaveCount(0);
  await again(async () => {
    await by(page, "discover-active-filters-remove-domain").click();
  });
  await search(page, "Reihe");
  await expect(cards(page)).toHaveCount(PER_BATCH);

  await by(page, "content-view-list").click();
  const rows = by(page, "discover-list-view").getByRole("listitem");
  await by(page, "discover-active-filters-remove-query").click();
  await expect(rows).toHaveCount(PER_BATCH);
  await more.click();
  await expect(rows).toHaveCount(2 * PER_BATCH);
});

test("TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first", async ({
  page,
}) => {
  await search(page, "Spansch");
  await expectCount(page, 2);
  await search(page, "Spnsch");
  await expect(by(page, "discover-empty-results")).toBeVisible();

  await choose(page, "entry", "knowledge");
  await search(page, "Hnd");
  await expect(by(page, "discover-empty-results")).toBeVisible();
  for (const [word, other] of [
    ["Hafen", "hagen"],
    ["Hagen", "hafen"],
  ]) {
    await search(page, word);
    await expect.poll(() => ids(page)).toEqual([word.toLowerCase(), other]);
  }
});

const PAIRS = "discover-pair-matrix";

test("TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages", async ({
  page,
}) => {
  const trigger = by(page, `${PAIRS}-trigger`);
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toContainText("(4)");
  await expect(by(page, `${PAIRS}-panel`)).toHaveCount(0);
  await trigger.click();
  const panel = by(page, `${PAIRS}-panel`);
  await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(2);
  const german = await panel.getByRole("button").allInnerTexts();
  expect(german.map((label) => label.match(/\d+/)?.[0])).toEqual([
    "3",
    "2",
    "1",
    "1",
  ]);
  await trigger.click();
  await expect(panel).toHaveCount(0);

  await choose(page, "entry", "");
  await trigger.click();
  await by(page, `${PAIRS}-de-fr`).click();
  await expectCount(page, 3);
  await expect(by(page, "discover-entry-filter")).toContainText("(6)");
  await expect(by(page, "discover-language-filter")).toContainText("Deutsch");
  await expect(by(page, "discover-target-filter")).toContainText("Französisch");

  if (!(await panel.isVisible())) await trigger.click();
  await by(page, `${PAIRS}-en-es`).click();
  await expectCount(page, 1);
  await expect(by(page, "discover-language-filter")).toContainText("Englisch");
  await choose(page, "language", "de");
  await expect(by(page, "discover-language-filter")).toContainText("Deutsch");
  await expectCount(page, 2);
});

test("TC-0613, TC-0614: the languages carry flag and name, and the keys open the pairs and reach them", async ({
  page,
}) => {
  const flag = /^\p{Regional_Indicator}{2}\s*\p{L}/u;
  const trigger = by(page, `${PAIRS}-trigger`);
  await by(page, "discover-target-filter").focus();
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  const panel = by(page, `${PAIRS}-panel`);
  await expect(panel).toBeVisible();
  await page.keyboard.press("Space");
  await expect(panel).toHaveCount(0);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("button").first()).toBeFocused();

  const labels = [
    ...(await panel.getByRole("heading", { level: 3 }).allInnerTexts()),
    ...(await panel.getByRole("button").allInnerTexts()),
  ];
  for (const control of ["language", "target"]) {
    await by(page, `discover-${control}-filter`).click();
    const menu = by(page, `discover-${control}-filter-menu`);
    const options = await menu
      .locator(`[data-testid^="discover-${control}-filter-"]`)
      .allInnerTexts();
    expect(options.length).toBeGreaterThan(1);
    labels.push(...options.slice(1));
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  }
  for (const label of labels) expect(label).toMatch(flag);
});

test("TC-0586, TC-0615: on a phone the marks stay in one line to swipe, and the folded pairs cost one line", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const pairs = await by(page, PAIRS).boundingBox();
  const trigger = await by(page, `${PAIRS}-trigger`).boundingBox();
  expect(pairs!.height).toBeLessThanOrEqual(trigger!.height + 1);
  expect(trigger!.height).toBeLessThan(60);

  await by(page, `${PAIRS}-trigger`).click();
  const last = by(page, `${PAIRS}-panel`).getByRole("button").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  const panel = await by(page, `${PAIRS}-panel`).boundingBox();
  expect(panel!.height).toBeLessThan(667 / 2);
  await by(page, `${PAIRS}-trigger`).click();

  await openFilters(page);
  await facet(page, "level").selectOption("a1");
  await facet(page, "trust").selectOption("3");
  await facet(page, "reviewStatus").selectOption("authored");
  await expect(mark(page, "reviewStatus")).toBeAttached();
  const row = by(page, "discover-active-filters");
  const tops = await Promise.all(
    ["level", "trust", "reviewStatus"].map(
      async (id) => (await mark(page, id).boundingBox())!.y,
    ),
  );
  expect(new Set(tops.map(Math.round)).size).toBe(1);
  expect((await row.boundingBox())!.height).toBeLessThan(80);
  const scroller = await row.evaluate((el) =>
    [el, ...el.querySelectorAll("*")].some(
      (node) =>
        node.scrollWidth > node.clientWidth + 1 &&
        ["auto", "scroll"].includes(getComputedStyle(node).overflowX),
    ),
  );
  expect(scroller).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
