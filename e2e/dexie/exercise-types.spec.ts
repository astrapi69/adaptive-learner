/**
 * How the exercise types look and behave in a lesson: tile heights, long
 * words, hints, corrections and what "Redo all exercises" asks again
 * (#4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Locator, type Page } from "@playwright/test";

import { by, prefer } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { cloze, freeText, readTable } from "../helpers/versioned-set";

const LONG = "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen";
const PHONE = { width: 375, height: 667 };
const PAIRS = [
  { left: "chat", right: "Katze" },
  { left: "chien", right: "Hund" },
  { left: "oiseau", right: "Vogel" },
  { left: "cheval", right: "Pferd" },
];
const THEORY = { id: "th", type: "theory", title: "Tiere", body: "Kurz." };

const picture = (color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="${color}"/></svg>`,
  )}`;

const matching = (id: string, pairs = PAIRS, more: object = {}) => ({
  id,
  type: "matching",
  prompt: "Ordne zu",
  pairs,
  direction: "target_to_source",
  ...more,
});
const words = (id: string, more: object = {}) => ({
  id,
  type: "word_tiles",
  prompt: "Bilde den Satz",
  tiles: ["Das", "Gehirn", "vergisst", "schnell"],
  ...more,
});
const pictures = (id: string, labels: string[]) => ({
  id,
  type: "picture_choice",
  prompt: "Welches Bild passt?",
  images: labels.map((label, i) => ({
    src: picture(["red", "green", "blue", "gray"][i]),
    label,
    ...(i === 0 ? { is_correct: "true" } : {}),
  })),
});

/** A lesson of these exercises; an entry with a ``body`` is a theory step. */
const lessonOf = (...entries: { type?: string }[]) => ({
  requires_extensions: entries
    .flatMap(({ type }) => (type?.startsWith("ext:") ? `${type}@1` : []))
    .sort(),
  cards: [
    { id: "easy", front: "un", back: "eins", difficulty: 1 },
    { id: "plain", front: "deux", back: "zwei" },
  ],
  steps: entries.map((entry, i) =>
    "body" in entry
      ? { ...entry, id: `t${i}` }
      : { id: `s${i}`, type: "exercise", exercise: entry },
  ),
});

/** Import the lesson three times (a set needs two, some tests play all) and open the first. */
async function open(
  page: Page,
  ...entries: { type?: string }[]
): Promise<void> {
  await importOwnSet(page, ["01", "02", "03"], () => lessonOf(...entries));
  await page.goto(lessonLink("01"));
  await expect(by(page, "lesson-page")).toBeVisible();
}

const check = (page: Page) => by(page, "lesson-check").click();
const next = (page: Page) => by(page, "lesson-next").click();
const tiles = (page: Page, side: string) =>
  page.getByTestId(new RegExp(`^matching-${side}-\\d+$`));

/** Pair left tile ``i`` with the right tile of pair ``right[i]``. */
async function pair(page: Page, right: number[]): Promise<void> {
  for (const [i, target] of right.entries()) {
    await by(page, `matching-left-${i}`).click();
    await by(page, `matching-right-${target}`).click();
  }
}

/** Place the word tiles in this order. */
async function place(page: Page, order: string[]): Promise<void> {
  for (const word of order) {
    await page
      .getByTestId(/^word-tile-scrambled-/)
      .filter({ hasText: word })
      .first()
      .click();
  }
}

const box = async (locator: Locator) => (await locator.boundingBox())!;
const heights = async (locator: Locator) => {
  const all = [];
  for (const one of await locator.all()) all.push((await box(one)).height);
  return all;
};

/** Every text stays inside its frame and the page does not scroll sideways. */
async function expectNoOverflow(page: Page, scope: Locator): Promise<void> {
  const wide = await scope.evaluateAll((roots) =>
    roots
      .flatMap((root) => [root, ...root.querySelectorAll("*")])
      .filter((el) => {
        const style = getComputedStyle(el);
        return (
          style.display !== "inline" &&
          !el.closest(".sr-only") &&
          el.scrollWidth > el.clientWidth + 1
        );
      })
      .map((el) => `${el.tagName} ${el.className}`),
  );
  expect(wide).toEqual([]);
  expect(
    await page.evaluate(() => {
      const root = document.getElementById("root")!;
      return root.scrollWidth - root.clientWidth;
    }),
  ).toBeLessThanOrEqual(0);
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0117, TC-0124: matching rows and picture tiles have the same height, however long a label is", async ({
  page,
}) => {
  const long = "ein Tier, das im Stall steht und das man reiten kann, ".repeat(
    2,
  );
  await open(
    page,
    matching("m", [...PAIRS.slice(0, 3), { left: "cheval", right: long }]),
    pictures("p", [
      "rot",
      "grün, wie die Wiese hinter dem Haus im Mai",
      "b",
      "g",
    ]),
  );
  const left = tiles(page, "left");
  await expect(left).toHaveCount(4);
  const all = [
    ...(await heights(left)),
    ...(await heights(tiles(page, "right"))),
  ];
  expect(Math.max(...all) - Math.min(...all)).toBeLessThanOrEqual(1);
  const rows = async (side: string) => {
    const ys = [];
    for (const one of await tiles(page, side).all())
      ys.push((await box(one)).y);
    return ys.sort((a, b) => a - b);
  };
  const [ys, zs] = [await rows("left"), await rows("right")];
  for (const [i, y] of ys.entries())
    expect(Math.abs(y - zs[i])).toBeLessThan(1.5);

  await pair(page, [0, 1, 2, 3]);
  await check(page);
  await next(page);
  const picture = page.getByTestId(/^picture-choice-\d+$/);
  await expect(picture).toHaveCount(4);
  const sizes = await heights(picture);
  expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
});

test("TC-0120, TC-0121: a wrong sentence is corrected with its spaces, a right one stays on the page", async ({
  page,
}) => {
  await open(page, words("w1"), words("w2"));
  await place(page, ["Gehirn", "Das", "vergisst", "schnell"]);
  await check(page);
  await by(page, "word-tiles-solution").click();
  const solution = by(page, "word-tiles-solution-view").getByTestId(
    /-tile-\d+$/,
  );
  await expect(solution).toHaveText(["Das", "Gehirn", "vergisst", "schnell"]);
  const places = [];
  for (const one of await solution.all()) places.push(await box(one));
  for (const [i, at] of places.slice(1).entries()) {
    expect(at.x - (places[i].x + places[i].width)).toBeGreaterThan(3);
  }
  await next(page);

  await place(page, ["Das", "Gehirn", "vergisst", "schnell"]);
  await check(page);
  const built = by(page, "word-tiles-correct-sentence");
  await expect(built).toBeVisible();
  await expect(built.getByTestId(/-tile-\d+$/)).toHaveText([
    "Das",
    "Gehirn",
    "vergisst",
    "schnell",
  ]);
  await expect(by(page, "word-tiles-exercise")).toContainText("Richtig!");
  await expect(by(page, "lesson-next")).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("the matching help sits closed in one row with the theory button and opens over the full width", async ({
    page,
  }) => {
    // Below about 400 px the two do not fit side by side.
    await page.setViewportSize({ width: 430, height: PHONE.height });
    await open(page, matching("m1"), THEORY, matching("m2"));
    const row = by(page, "matching-top-actions");
    const help = by(page, "matching-help-toggle");
    const theory = row.getByRole("button", { name: /Theorie/ });
    await expect(help).toBeVisible();
    await expect(theory).toHaveCount(0);
    const alone = await box(help);
    await pair(page, [0, 1, 2, 3]);
    await check(page);
    await next(page);
    await next(page);

    await expect(theory).toBeVisible();
    const [a, b] = [await box(theory), await box(help)];
    expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(4);
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(b.height).toBe(alone.height);
    const prompt = by(page, "matching-prompt");
    expect((await box(prompt)).y).toBeGreaterThan(b.y);

    const text = by(page, "matching-instructions");
    await expect(text).toBeHidden();
    await expect(text).toBeAttached();
    await help.focus();
    await page.keyboard.press("Enter");
    await expect(text).toBeVisible();
    await expect(by(page, "matching-flow-hint")).toBeVisible();
    const [body, frame] = [await box(text), await box(row)];
    expect(body.y).toBeGreaterThan((await box(help)).y + b.height - 1);
    expect(body.width).toBeGreaterThan(frame.width * 0.95);
    await page.keyboard.press("Enter");
    await expect(text).toBeHidden();

    // The second column starts within one screen below the first tile.
    const first = await box(by(page, "matching-left-0"));
    const second = await box(tiles(page, "right").first());
    expect(second.y - first.y).toBeLessThan(PHONE.height);
  });

  test("TC-0915, TC-0949: the footer counts the pairs, and pairing again moves or swaps a pair without losing one", async ({
    page,
  }) => {
    await open(
      page,
      THEORY,
      matching("m", [
        ...PAIRS,
        { left: "vache", right: "Kuh" },
        { left: "souris", right: "Maus" },
      ]),
    );
    const footer = by(page, "lesson-footer-status");
    await expect(footer).toHaveCount(0);
    await next(page);
    await expect(footer).toHaveText("0 / 6 zugeordnet");
    await pair(page, [1, 0]);
    await expect(footer).toHaveText("2 / 6 zugeordnet");
    await page.evaluate(() => {
      const root = document.getElementById("root")!;
      root.scrollTo(0, root.scrollHeight);
    });
    await expect(by(page, "matching-counter")).not.toBeInViewport();
    await expect(footer).toBeInViewport({ ratio: 1 });
    const [line, button] = [
      await box(footer),
      await box(by(page, "lesson-check")),
    ];
    expect(line.x + line.width).toBeLessThanOrEqual(button.x);

    const badge = (tile: string) =>
      by(page, tile)
        .getByTestId(/^matching-pair-badge-/)
        .innerText();
    // A tap on a paired tile only selects it.
    await by(page, "matching-left-0").click();
    await expect(by(page, "matching-left-0")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(footer).toHaveText("2 / 6 zugeordnet");
    // To a free tile: the pair moves there.
    await by(page, "matching-right-2").click();
    await expect(footer).toHaveText("2 / 6 zugeordnet");
    expect(await badge("matching-left-0")).toBe(
      await badge("matching-right-2"),
    );
    // To a paired tile, from the right column: the two pairs swap.
    await by(page, "matching-right-0").click();
    await by(page, "matching-left-0").click();
    await expect(footer).toHaveText("2 / 6 zugeordnet");
    expect(await badge("matching-left-0")).toBe(
      await badge("matching-right-0"),
    );
    expect(await badge("matching-left-1")).toBe(
      await badge("matching-right-2"),
    );

    await by(page, "matching-left-2").click();
    await by(page, "matching-right-1").click();
    await expect(footer).toHaveText("3 / 6 zugeordnet");
    await page.keyboard.press("Control+z");
    await expect(footer).toHaveText("2 / 6 zugeordnet");
    await by(page, "matching-left-2").click();
    await by(page, "matching-right-1").click();
    for (const i of [3, 4, 5]) {
      await by(page, `matching-left-${i}`).click();
      await by(page, `matching-right-${i}`).click();
    }
    await expect(footer).toHaveText("6 / 6 zugeordnet");
    await check(page);
    await expect(footer).toHaveCount(0);
    await next(page);
    await expect(by(page, "lesson-summary")).toBeVisible();
    await expect(footer).toHaveCount(0);
  });

  test("TC-0915: the shuffled, endless and review runs count the pairs in the footer too", async ({
    page,
  }) => {
    await open(page, matching("m"), matching("n"));
    for (const step of [1, 2]) {
      await pair(page, [1, 0, 3, 2]);
      await check(page);
      await next(page);
      if (step === 2) await expect(by(page, "lesson-summary")).toBeVisible();
    }
    await expect
      .poll(async () => (await readTable(page, "elementErrors")).length)
      .toBeGreaterThan(0);
    for (const run of ["shuffle-lesson", "endless-lesson", "review"]) {
      await page.goto(`/${run}/${OWN_SET}`);
      const footer = page.getByTestId(/-footer-status$/);
      await expect(footer, run).toHaveText(/^0 \/ \d zugeordnet$/);
      await tiles(page, "left").first().click();
      await tiles(page, "right").first().click();
      await expect(footer, run).toHaveText(/^1 \/ \d zugeordnet$/);
    }
  });

  test("TC-0132: a word wider than its tile wraps inside the frame, before and after the check, in the language of the content", async ({
    page,
  }) => {
    await open(
      page,
      matching("m", [...PAIRS.slice(0, 2), { left: "abzeichen", right: LONG }]),
      {
        id: "mc",
        type: "multiple_choice",
        prompt: "Was passt?",
        options: [{ text: LONG, correct: true }, { text: "kurz" }],
      },
      words("w", { tiles: ["Das", LONG] }),
      pictures("p", [LONG, "kurz"]),
    );
    const exercise = by(page, "matching-exercise");
    await expect(by(page, "matching-left")).toHaveAttribute("lang", "fr");
    await expect(by(page, "matching-right")).toHaveAttribute("lang", "de");
    const single = (await box(by(page, "matching-left-0"))).height;
    expect(single).toBeGreaterThan(40);
    await expectNoOverflow(page, exercise);
    await pair(page, [2, 1, 0]);
    await check(page);
    await expect(by(page, "matching-your-answer-0")).toContainText(LONG);
    await expectNoOverflow(page, exercise);
    await by(page, "matching-resolve").click();
    await expect(by(page, "matching-resolution")).toBeVisible();
    // The tiles slide in from the side first.
    await expect(() => expectNoOverflow(page, exercise)).toPass();
    await next(page);
    await expectNoOverflow(page, by(page, "multiple-choice-exercise"));
    await page.getByRole("radio", { name: "kurz" }).check();
    await check(page);
    await next(page);
    await expectNoOverflow(page, by(page, "word-tiles-exercise"));
    await place(page, [LONG, "Das"]);
    await expectNoOverflow(page, by(page, "word-tiles-exercise"));
    await check(page);
    await next(page);
    await expectNoOverflow(page, by(page, "picture-exercise"));
  });
});

test("TC-0127, TC-0128: matching offers no hint; the other types offer one paid hint, the author's words first", async ({
  page,
}) => {
  const hint = "Fängt mit s an.";
  await open(
    page,
    matching("m"),
    { ...freeText("f", "Hallo", "salut"), hint },
    { ...cloze("c", "salut"), hint },
    words("w", { hint }),
    freeText("g", "Danke", "merci"),
  );
  await expect(by(page, "matching-exercise")).toBeVisible();
  await expect(page.getByText(/Tipp anzeigen/)).toHaveCount(0);
  await pair(page, [0, 1, 2, 3]);
  await check(page);
  await next(page);
  const xp = by(page, "nav-xp-badge");
  for (const type of ["free-text", "cloze", "word-tiles"]) {
    await expect(by(page, `${type}-exercise`)).toBeVisible();
    const button = page.getByText(/Tipp anzeigen/);
    await expect(button, type).toHaveCount(1);
    await expect(button, type).toContainText(/5 XP/);
    await expect(page.getByText(hint)).toHaveCount(0);
    await button.click();
    await expect(page.getByText(hint), type).toBeVisible();
    await expect(xp).toHaveAttribute("data-spent", "true");
    // The next step of the hint is paid for again.
    await expect(xp).not.toHaveAttribute("data-spent", "true");
    await page.getByText(/Tipp anzeigen/).click();
    await expect(xp).toHaveAttribute("data-spent", "true");
    if (type === "word-tiles") {
      await place(page, ["Das", "Gehirn", "vergisst", "schnell"]);
    } else {
      await by(
        page,
        type === "cloze" ? "cloze-input-0" : "free-text-input",
      ).fill("salut");
    }
    await check(page);
    await expect(page.getByText(/Tipp anzeigen/)).toHaveCount(0);
    await expect(page.getByText(hint)).toHaveCount(0);
    await next(page);
  }
  await expect(page.getByText(/Tipp anzeigen/)).toHaveCount(1);
  await by(page, "free-text-input").fill("zzzzz");
  await check(page);
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();
  await page.goto(`/review/${OWN_SET}`);
  await expect(by(page, "free-text-prompt")).toContainText("Danke");
  await expect(page.getByText(/Tipp anzeigen/)).toHaveCount(1);

  await prefer(page, { "lesson.default_mode": "exam" });
  await page.goto(lessonLink("02"));
  await pair(page, [0, 1, 2, 3]);
  await next(page);
  await expect(by(page, "free-text-exercise")).toBeVisible();
  await expect(page.getByText(/Tipp anzeigen/)).toHaveCount(0);
});

test("TC-0129: the explanation opens after a wrong answer, folds after a right one, follows the setting and stays out of an exam", async ({
  page,
}) => {
  const explanation = "**Regel:** kurz.\n\n- eins\n- zwei";
  const lesson = [
    { ...freeText("a", "Hallo", "salut"), explanation },
    { ...freeText("b", "Danke", "merci"), explanation },
    freeText("c", "Ja", "oui"),
  ];
  await open(page, ...lesson);
  const panel = by(page, "exercise-explanation");
  const input = by(page, "free-text-input");
  await expect(input).toBeVisible();
  await expect(panel).toHaveCount(0);
  await input.fill("zzzzz");
  await check(page);
  await expect(panel).toHaveAttribute("data-state", "open");
  await expect(panel.locator("strong")).toHaveText("Regel:");
  await expect(panel.locator("li")).toHaveText(["eins", "zwei"]);
  await next(page);
  await input.fill("merci");
  await check(page);
  await expect(panel).toHaveAttribute("data-state", "collapsed");
  await panel.getByRole("button", { name: "Warum?" }).click();
  await expect(panel).toHaveAttribute("data-state", "open");
  await panel.getByRole("button", { name: "Erklärung ausblenden" }).click();
  await expect(panel).toHaveAttribute("data-state", "collapsed");
  await next(page);
  await input.fill("zzzzz");
  await check(page);
  await expect(panel).toHaveCount(0);

  await page.goto("/settings?tab=learning");
  const toggle = by(page, "settings-explanations-toggle");
  await toggle.click();
  await page.goto(lessonLink("02"));
  await input.fill("zzzzz");
  await check(page);
  await expect(by(page, "free-text-result")).toBeVisible();
  await expect(panel).toHaveCount(0);

  await page.goto("/settings?tab=learning");
  await toggle.click();
  await prefer(page, { "lesson.default_mode": "exam" });
  await page.goto(lessonLink("03"));
  for (const prompt of ["Hallo", "Danke", "Ja"]) {
    await expect(by(page, "free-text-prompt")).toContainText(prompt);
    await input.fill("zzzzz");
    await next(page);
    await expect(panel).toHaveCount(0);
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
});

test("TC-0125: the options are mixed, and keep their order when the exercise is opened again", async ({
  page,
}) => {
  const answers = ["eins", "zwei", "drei", "vier", "fünf", "sechs"];
  const questions = [
    {
      prompt: "Wähle eins",
      type: "multiple_choice",
      points: 1,
      options: answers.map((text, i) => ({ text, correct: i === 0 })),
    },
  ];
  const quiz = { type: "ext:al-graded-quiz", prompt: "Quiz" };
  const reading = { type: "ext:al-reading-comprehension", prompt: "Lies" };
  await open(
    page,
    pictures("pa", answers.slice(0, 4)),
    pictures("pb", answers.slice(0, 4)),
    pictures("pc", answers.slice(0, 4)),
    { ...quiz, id: "qa", ext_payload: { pass_threshold: 50, questions } },
    { ...reading, id: "ra", ext_payload: { passage: "Text", questions } },
  );
  const options = page
    .getByTestId(/^picture-choice-\d+$/)
    .or(by(page, "graded-quiz-question-0").locator("label"))
    .or(
      by(page, "reading-comprehension-question-0").locator(
        "button[aria-pressed]",
      ),
    );
  /** Play the lesson with the right option each time; the orders shown. */
  const orders = async () => {
    const seen: string[] = [];
    for (const step of [1, 2, 3, 4, 5]) {
      await expect(by(page, "lesson-page")).toContainText(
        `Schritt ${step} von 5`,
      );
      await expect(options).toHaveCount(step < 4 ? 4 : 6);
      seen.push((await options.allInnerTexts()).map((t) => t.trim()).join());
      await options.filter({ hasText: /^\s*eins\s*$/ }).click();
      await check(page);
      await next(page);
    }
    await expect(by(page, "lesson-summary")).toContainText("100");
    return seen;
  };
  const first = await orders();
  const at = first.map((order) => order.split(",").indexOf("eins"));
  expect(new Set(at).size).toBeGreaterThan(1);
  await page.getByRole("button", { name: "Erneut üben" }).click();
  expect(await orders()).toEqual(first);
});

test("TC-0133: only an exercise whose card has a difficulty shows the badge, readable in every theme", async ({
  page,
}) => {
  await open(
    page,
    { ...freeText("a", "eins", "un"), card_ids: ["easy"] },
    { ...freeText("b", "zwei", "deux"), card_ids: ["plain"] },
  );
  const badge = by(page, "difficulty-badge");
  await expect(badge).toContainText("Leicht");
  await expect(badge).toHaveAttribute("data-difficulty", "1");
  const input = await box(by(page, "free-text-input"));
  expect((await box(badge)).y).toBeLessThan(input.y);
  for (const theme of [
    "amethyst-haze",
    "catppuccin-latte",
    "catppuccin-mocha",
    "dark",
    "forest",
    "graphite",
    "high-contrast",
    "light",
    "ocean",
    "sepia",
    "soft-pop",
    "supabase",
  ]) {
    const ratio = await badge.evaluate((el, name) => {
      document.documentElement.dataset.theme = name;
      const canvas = document.createElement("canvas").getContext("2d")!;
      const light = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const style = getComputedStyle(el);
      const [a, b] = [light(style.color), light(style.backgroundColor)];
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    }, theme);
    expect(ratio, theme).toBeGreaterThanOrEqual(4.5);
  }
  await by(page, "free-text-input").fill("un");
  await check(page);
  await next(page);
  await expect(by(page, "free-text-prompt")).toContainText("zwei");
  await expect(badge).toHaveCount(0);
});

test("TC-0153: the reverse mode swaps the matching columns and asks for another gap, and grades the reversed answer", async ({
  page,
}) => {
  await open(page, matching("m"), cloze("c", "salut"));
  await expect(tiles(page, "left").first()).toContainText("chat");
  await prefer(page, { "lesson.default_mode": "reverse" });
  await page.goto(lessonLink("02"));
  await expect(tiles(page, "left")).toContainText([
    "Katze",
    "Hund",
    "Vogel",
    "Pferd",
  ]);
  await expect(tiles(page, "right").filter({ hasText: "chat" })).toHaveCount(1);
  await pair(page, [0, 1, 2, 3]);
  await check(page);
  await expect(by(page, "matching-exercise")).toContainText("Richtig!");
  await next(page);
  // "Man sagt salut zum Gruß." asks for its longest other word.
  await expect(by(page, "cloze-sentence")).toContainText("salut");
  await by(page, "cloze-input-0").fill("sagt");
  await check(page);
  await expect(by(page, "cloze-exercise")).toContainText("Alles richtig!");
  await next(page);
  await expect(by(page, "lesson-summary")).toContainText("100");
});

test("TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so", async ({
  page,
}) => {
  await open(
    page,
    matching("m"),
    freeText("f", "Hallo", "salut"),
    freeText("g", "Danke", "merci"),
  );
  /** Play a lesson with the given pairs and one wrong word, then redo. */
  const redo = async (id: string, right: number[]) => {
    await page.goto(lessonLink(id));
    await pair(page, right);
    await check(page);
    await next(page);
    await by(page, "free-text-input").fill("zzzzz");
    await check(page);
    await next(page);
    await by(page, "free-text-input").fill("merci");
    await check(page);
    await next(page);
    await page.getByRole("button", { name: /^Fehler korrigieren/ }).click();
    await expect(by(page, "error-replay-page")).toBeVisible();
  };
  await redo("01", [1, 0, 2, 3]);
  await expect(tiles(page, "left")).toHaveCount(2);
  await expect(tiles(page, "left")).toContainText(["chat", "chien"]);
  await pair(page, [0, 1]);
  await by(page, "error-replay-check").click();
  await by(page, "error-replay-next").click();
  await expect(by(page, "free-text-prompt")).toContainText("Hallo");
  await by(page, "free-text-input").fill("salut");
  await by(page, "error-replay-check").click();
  await by(page, "error-replay-next").click();
  await expect(by(page, "error-replay-summary")).toBeVisible();

  await page.goto("/settings?tab=learning");
  const scope = by(page, "settings-error-replay-scope");
  await scope.selectOption({ label: "Ganzes Set wiederholen" });
  await redo("02", [1, 0, 2, 3]);
  await expect(tiles(page, "left")).toHaveCount(4);

  await page.goto("/settings?tab=learning");
  await scope.selectOption("errors_only");
  await redo("03", [1, 0, 2, 3]);
  await expect(tiles(page, "left")).toHaveCount(2);
});

test("TC-0123, TC-0925: a chosen near miss is wrong, a typed one is not, and capitals count only where the exercise says so", async ({
  page,
}) => {
  const select = {
    id: "sel",
    type: "cloze",
    prompt: "Wähle",
    sentence: "In JSX schreibt man ___.",
    cloze_mode: "select",
    blanks: [{ accept: ["<p>Hallo {name}</p>"] }],
    distractors: ["<p>Hallo $name</p>", "<p>Hallo name</p>"],
  };
  const strict = {
    ...freeText("st", "Ich bin Anna.", "I am Anna"),
    case_sensitive: true,
  };
  await open(
    page,
    select,
    { ...select, id: "sel2" },
    { ...cloze("ty", "bonjour"), cloze_mode: "type" },
    strict,
    { ...strict, id: "st2" },
    { ...strict, id: "st3" },
    freeText("lo", "Ich bin Tom.", "I am Tom"),
  );
  const pick = async (name: string) =>
    by(page, "cloze-exercise").getByText(name, { exact: true }).click();
  await pick("<p>Hallo $name</p>");
  await check(page);
  await expect(by(page, "cloze-result")).toContainText("0 von 1 richtig");
  await next(page);
  await pick("<p>Hallo {name}</p>");
  await check(page);
  await expect(by(page, "cloze-exercise")).toContainText("Alles richtig!");
  await next(page);
  await by(page, "cloze-input-0").fill("bonjoor");
  await check(page);
  await expect(by(page, "cloze-exercise")).toContainText("Alles richtig!");
  await next(page);

  const typed = async (text: string, right: boolean) => {
    await by(page, "free-text-input").fill(text);
    await check(page);
    await expect(by(page, "free-text-result")).toHaveAttribute(
      "data-result",
      right ? "correct" : "wrong",
    );
  };
  await typed("i am Anna", false);
  await expect(by(page, "free-text-exercise")).toContainText(
    "Fast! Achte auf:",
  );
  await expect(by(page, "free-text-exercise")).toContainText("I am Anna");
  await next(page);
  await typed("I am Ana", true);
  await next(page);
  await typed("I am Anna", true);
  await next(page);
  await typed("i am tom", true);
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();

  // The wrong pick comes back in the review; a wrong pick there leaves it.
  const stillOpen = async () =>
    (await readTable(page, "elementErrors"))
      .filter((row) => row.exercise_id === "sel")
      .map((row) => `${row.error_count} ${Boolean(row.mastered)}`);
  await expect.poll(stillOpen).toEqual(["1 false"]);
  await page.goto(`/review/${OWN_SET}`);
  await expect(by(page, "cloze-exercise")).toBeVisible();
  await pick("<p>Hallo $name</p>");
  await page.getByRole("button", { name: "Prüfen" }).click();
  await expect(by(page, "cloze-result")).toContainText("0 von 1 richtig");
  await expect.poll(stillOpen).toEqual(["2 false"]);
});
