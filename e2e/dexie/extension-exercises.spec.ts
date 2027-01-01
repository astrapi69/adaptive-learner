/**
 * The extension exercise types in a lesson: what the learner sees after the
 * check, listening first, random numbers and how the types are written in
 * the creator (#4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Locator, type Page } from "@playwright/test";

import { declineDraftPrompt } from "../helpers";
import {
  check,
  CLIP,
  contrastIn,
  next,
  openLesson,
  picture,
  THEMES,
} from "../helpers/exercise-lesson";
import { by, prefer } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet, lessonLink, OWN_SET } from "../helpers/own-set";
import { freeText, readTable } from "../helpers/versioned-set";

const EXAM = { "lesson.default_mode": "exam" };
const result = (page: Page, type: string) => by(page, `${type}-result`);
const extension = (id: string, type: string, payload: object) => ({
  id,
  type: `ext:al-${type}`,
  prompt: "Aufgabe",
  ext_payload: payload,
});

const SORTING = extension("cat", "categorization", {
  categories: [
    { name: "Nomen", items: ["Haus", "Baum"] },
    { name: "Donaudampfschifffahrtsverben", items: ["gehen", "sehen"] },
  ],
});
const SENTENCE = extension("err", "error-correction", {
  tokens: ["Der", "Hund", "bellen", "laut"],
  error_index: 2,
  accept: ["bellt"],
});
const STEPS = ["Kupplung treten", "Gang einlegen", "Kupplung loslassen"];
const ORDER = extension("ord", "ordering", { items: STEPS });
const CODE = extension("par", "parsons", {
  language: "python",
  lines: [
    { code: "def greet(name):", indent: 0 },
    { code: "print(name)", indent: 1 },
    { code: "return name", indent: 1 },
  ],
});

/** Tap tiles of a sequence editor in this order of their own numbers. */
async function placeTiles(
  page: Page,
  type: string,
  order: number[],
): Promise<void> {
  for (const tile of order) {
    await by(page, `${type}-scrambled-${tile}`).click();
  }
}
const placed = (page: Page, type: string) =>
  page.getByTestId(new RegExp(`^${type}-placed-\\d+$`));

/** Every box of the list lies inside the frame. */
async function expectInside(boxes: Locator, frame: Locator): Promise<void> {
  const outer = (await frame.boundingBox())!;
  for (const one of await boxes.all()) {
    const inner = (await one.boundingBox())!;
    expect(inner.x).toBeGreaterThanOrEqual(outer.x - 0.5);
    expect(inner.x + inner.width).toBeLessThanOrEqual(
      outer.x + outer.width + 0.5,
    );
  }
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page);
});

test("TC-0328: matching offers the solution only after a mistake, in the lesson and in the other runs", async ({
  page,
}) => {
  const pairs = [
    { left: "un", right: "eins" },
    { left: "deux", right: "zwei" },
    { left: "trois", right: "drei" },
  ];
  const matching = (id: string) => ({
    id,
    type: "matching",
    prompt: "Ordne zu",
    card_ids: ["easy", "plain", "spoken"],
    pairs,
    direction: "target_to_source",
  });
  const connect = async (right: number[]) => {
    for (const [i, target] of right.entries()) {
      await by(page, `matching-left-${i}`).click();
      await by(page, `matching-right-${target}`).click();
    }
  };
  const toggle = by(page, "matching-view-toggle");
  const playOnceWrong = async () => {
    await connect([1, 0, 2]);
    await expect(toggle).toHaveCount(0);
    await check(page);
    await expect(by(page, "matching-my-answers")).toHaveText("Meine Antworten");
    await expect(by(page, "matching-resolve")).toHaveText("Auflösen");
    await next(page);
    await connect([0, 1, 2]);
    await check(page);
    await expect(by(page, "lesson-next")).toBeEnabled();
    await expect(toggle).toHaveCount(0);
    await next(page);
    await expect(by(page, "lesson-summary")).toBeVisible();
  };
  const answerRight = async (run: string) => {
    const left = page.getByTestId(/^matching-left-\d+$/);
    await expect(left.first(), run).toBeVisible();
    await connect([...Array(await left.count()).keys()]);
    await page.getByRole("button", { name: "Prüfen" }).click();
    await expect(by(page, "matching-result"), run).toHaveAttribute(
      "data-result",
      "correct",
    );
    await expect(toggle, run).toHaveCount(0);
  };
  await openLesson(page, matching("m"), matching("n"));
  await playOnceWrong();
  await expect
    .poll(async () => (await readTable(page, "elementErrors")).length)
    .toBeGreaterThan(0);
  for (const run of [
    "adaptive-lesson",
    "review",
    "endless-lesson",
    "shuffle-lesson",
  ]) {
    await page.goto(`/${run}/${OWN_SET}`);
    await answerRight(run);
  }

  // The mistakes of a run are repeated from its summary only.
  await page.goto(lessonLink("02"));
  await playOnceWrong();
  await by(page, "lesson-summary-detailed-toggle").click();
  await by(page, "lesson-correction-replay").click();
  await expect(by(page, "error-replay-page")).toBeVisible();
  await answerRight("error-replay");
});

test("TC-0331, TC-0332: sorted items stay in their column after the check, and the solution sorts them right", async ({
  page,
}) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await openLesson(page, SORTING, { ...SORTING, id: "cat2" });
  const sort = async (items: Record<string, string>) => {
    for (const [item, bucket] of Object.entries(items)) {
      await by(page, "categorization-pool")
        .getByRole("button", { name: item })
        .click();
      await by(page, `categorization-bucket-assign-${bucket}`).click();
    }
  };
  const verbs = "Donaudampfschifffahrtsverben";
  const right = { Haus: "Nomen", Baum: "Nomen", gehen: verbs, sehen: verbs };
  const toggle = by(page, "categorization-view-toggle");
  await sort({ ...right, Baum: verbs, gehen: "Nomen" });
  await check(page);
  await expect(result(page, "categorization")).toContainText("2/4");
  await expect(by(page, "categorization-chip-authored-gehen")).toHaveText(
    verbs,
  );
  for (const bucket of ["Nomen", verbs]) {
    const frame = by(page, `categorization-bucket-${bucket}`);
    await expectInside(
      frame.locator('[data-testid^="categorization-chip-"]'),
      frame,
    );
  }
  const item = (await by(page, "categorization-chip-gehen")
    .getByText("gehen", { exact: true })
    .boundingBox())!;
  const fix = (await by(
    page,
    "categorization-chip-authored-gehen",
  ).boundingBox())!;
  expect(fix.y).toBeGreaterThanOrEqual(item.y + item.height - 1);

  await expect(toggle.getByRole("button")).toHaveText([
    "Meine Antworten",
    "Auflösen",
  ]);
  await by(page, "categorization-resolve").click();
  await expect(
    by(page, "categorization-resolved-bucket-Nomen").locator("li"),
  ).toHaveText(["Haus", "Baum"]);
  await expect(
    by(page, `categorization-resolved-bucket-${verbs}`).locator("li"),
  ).toHaveText(["gehen", "sehen"]);
  const own = page.locator('li[data-was-correct="true"]');
  await expect(own).toHaveText(["Haus", "sehen"]);
  await expect(own.locator("svg")).toHaveCount(2);
  await by(page, "categorization-my-answers").click();
  await expect(by(page, "categorization-chip-gehen")).toHaveAttribute(
    "data-verdict",
    "wrong",
  );
  await next(page);

  await sort(right);
  await check(page);
  await expect(result(page, "categorization")).toContainText("4/4");
  await expect(toggle).toHaveCount(0);
});

test("TC-0334: the solution of a corrected sentence shows where the mistake was", async ({
  page,
}) => {
  await openLesson(page, SENTENCE, { ...SENTENCE, id: "err2" });
  const toggle = by(page, "error-correction-answer-toggle");
  const correct = async (token: number, text: string) => {
    await by(page, `error-correction-token-${token}`).click();
    await by(page, "error-correction-input").fill(text);
    await check(page);
  };
  await correct(1, "Hunde");
  await expect(toggle.getByRole("button")).toHaveText([
    "Meine Antwort",
    "Auflösung",
  ]);
  await by(page, "error-correction-solution").click();
  const wrong = by(page, "error-correction-resolved-wrong");
  const fixed = by(page, "error-correction-resolved-correction");
  await expect(wrong).toHaveText("bellen");
  await expect(wrong).toHaveCSS("text-decoration-line", "line-through");
  await expect(fixed).toHaveText("bellt");
  await expect(wrong.locator("svg.lucide-x")).toBeVisible();
  await expect(fixed.locator("svg.lucide-check")).toBeVisible();
  await expect(wrong.locator("+ span")).toHaveText("bellt");
  const border = (one: Locator) =>
    one.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(await border(wrong)).not.toBe(await border(fixed));
  await by(page, "error-correction-my-answer").click();
  await expect(by(page, "error-correction-solution-line")).toContainText(
    "bellen → bellt",
  );
  await expect(by(page, "error-correction-token-1")).toHaveAttribute(
    "data-verdict",
    "wrong",
  );
  await next(page);
  await correct(2, "bellt");
  await expect(result(page, "error-correction")).toHaveAttribute(
    "data-result",
    "correct",
  );
  await expect(toggle).toHaveCount(0);
});

test("TC-0336, TC-0348: a reading text keeps its code and lines, and the right answer is marked readably in every theme", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize({ width: 375, height: 800 });
  const code = `def greet(name):\n    print("${"lang ".repeat(30)}")`;
  await openLesson(
    page,
    extension("rc", "reading-comprehension", {
      passage: `Zeile eins\nZeile zwei\n\nZweiter Absatz\n\n\`\`\`python\n${code}\n\`\`\``,
      questions: [
        {
          prompt: "Was druckt es?",
          type: "multiple_choice",
          options: [{ text: "Einen Text", correct: true }, { text: "Nichts" }],
        },
        {
          prompt: "Wie heißt sie?",
          type: "multiple_choice",
          options: [{ text: "greet", correct: true }, { text: "hello" }],
        },
        { prompt: "Sprache?", type: "free_text", accept: ["Python"] },
      ],
    }),
  );
  const passage = by(page, "reading-comprehension-passage");
  const block = passage.locator("pre");
  expect(await block.innerText()).toContain("def greet(name):\n    print(");
  await expect(block.locator("code")).toHaveCSS("font-family", /mono/i);
  const scroll = await block.evaluate((el) => {
    const moving = [el, ...el.querySelectorAll("*")].find(
      (one) =>
        one.scrollWidth > one.clientWidth + 1 &&
        ["auto", "scroll"].includes(getComputedStyle(one).overflowX),
    );
    return {
      scrolls: Boolean(moving),
      width: el.getBoundingClientRect().width,
    };
  });
  expect(scroll.scrolls).toBe(true);
  expect(scroll.width).toBeLessThanOrEqual(375);
  const lines = passage.locator("p");
  await expect(lines).toHaveCount(2);
  expect(await lines.first().innerText()).toBe("Zeile eins\nZeile zwei");

  const option = (question: number, text: string) =>
    by(page, `reading-comprehension-question-${question}`).getByRole("button", {
      name: text,
    });
  await option(0, "Einen Text").click();
  await option(1, "hello").click();
  await by(page, "reading-comprehension-q2-input").fill("Java");
  await check(page);
  const badge = (one: Locator) => one.locator('[data-testid*="-badge-"]');
  const chosen = option(0, "Einen Text");
  const missed = option(1, "greet");
  const picked = option(1, "hello");
  const solution = by(page, "reading-comprehension-q2-solution");
  await expect(badge(chosen)).toHaveText("Richtig");
  await expect(badge(missed)).toHaveText("Richtige Antwort");
  await expect(badge(picked)).toHaveText("Falsch");
  await expect(missed).toHaveCSS("border-style", "dashed");
  await expect(badge(chosen).locator("svg.lucide-check")).toBeVisible();
  await expect(badge(picked).locator("svg.lucide-x")).toBeVisible();
  await expect(solution).toHaveText("Lösung: Python");
  await expect(solution.locator("svg.lucide-check")).toBeVisible();
  const low: string[] = [];
  for (const theme of THEMES) {
    for (const [name, one] of Object.entries({
      chosen,
      missed,
      picked,
      solution,
    })) {
      const ratio = await contrastIn(one, theme);
      if (ratio < 4.5) low.push(`${theme} ${name} ${ratio.toFixed(2)}`);
    }
  }
  expect(low).toEqual([]);
});

test("TC-0338, TC-0342: a clip plays before the answer, and dictation tells a near miss from a wrong one", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    HTMLMediaElement.prototype.play = function () {
      played.push(this.src);
      return Promise.resolve();
    };
  });
  const plays = () =>
    page.evaluate(() => (window as unknown as { played: string[] }).played);
  const dictation = (id: string) =>
    extension(id, "dictation", { audio: CLIP, accept: ["Good morning"] });
  await openLesson(
    page,
    dictation("d1"),
    dictation("d2"),
    dictation("d3"),
    { ...freeText("f", "Hör zu", "trois"), card_ids: ["spoken"] },
    {
      id: "m",
      type: "matching",
      prompt: "Ordne zu",
      card_ids: ["spoken"],
      pairs: [
        { left: "trois", right: "drei" },
        { left: "deux", right: "zwei" },
      ],
      direction: "target_to_source",
    },
  );
  const listen = by(page, "listen-first");
  const write = async (text: string, verdict: string, message: string) => {
    await by(page, "dictation-input").fill(text);
    await check(page);
    await expect(result(page, "dictation")).toHaveAttribute(
      "data-result",
      verdict,
    );
    await expect(result(page, "dictation")).toContainText(message);
  };
  await listen.click();
  expect(await plays()).toEqual([CLIP]);
  await write("good morning", "correct", "Richtig!");
  await expect(by(page, "dictation-solution")).toHaveCount(0);
  await next(page);
  await write("god mornin", "wrong", "Fast!");
  await expect(by(page, "dictation-solution")).toHaveText(
    "Lösung: Good morning",
  );
  await next(page);
  await write("good night", "wrong", "Nicht ganz.");
  await expect(by(page, "dictation-solution")).toHaveText(
    "Lösung: Good morning",
  );
  await next(page);

  await listen.click();
  expect(await plays()).toHaveLength(2);
  await by(page, "free-text-input").fill("trois");
  await check(page);
  await expect(result(page, "free-text")).toHaveAttribute(
    "data-result",
    "correct",
  );
  await next(page);
  await listen.click();
  expect(await plays()).toHaveLength(3);
  for (const i of [0, 1]) {
    await by(page, `matching-left-${i}`).click();
    await by(page, `matching-right-${i}`).click();
  }
  await check(page);
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();
});

test("TC-0343: an exercise with variables draws new numbers per run, keeps them in the run and accepts a close result", async ({
  page,
}) => {
  const sum = {
    id: "sum",
    type: "free_text",
    prompt: "Was ist {{a}} + {{b}}?",
    variables: [
      { name: "a", min: 1000, max: 9000 },
      { name: "b", min: 1000, max: 9000 },
      { name: "sum", expression: "a + b", tolerance: 0.5 },
    ],
    accept: ["{{sum}}"],
  };
  await openLesson(
    page,
    sum,
    { ...sum, id: "sum2" },
    freeText("literal", "Was macht {{ user.name }}?", "Ausgabe"),
  );
  const prompt = by(page, "free-text-prompt");
  const input = by(page, "free-text-input");
  const numbers = async () => {
    await expect(prompt).toHaveText(/^Was ist \d{4} \+ \d{4}\?$/);
    return (await prompt.innerText()).match(/\d+/g)!.map(Number);
  };
  const answer = async (value: string, verdict: string) => {
    await input.fill(value);
    await check(page);
    await expect(result(page, "free-text")).toHaveAttribute(
      "data-result",
      verdict,
    );
  };
  const first = await numbers();
  await answer(`${first[0] + first[1]},3`, "correct");
  await next(page);
  const second = await numbers();
  await answer(String(second[0] + second[1] + 40), "wrong");
  await by(page, "lesson-prev").click();
  expect(await numbers()).toEqual(first);
  await next(page);
  expect(await numbers()).toEqual(second);
  await next(page);
  await expect(prompt).toHaveText("Was macht {{ user.name }}?");
  await answer("Ausgabe", "correct");
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();

  await page.goto(lessonLink("02"));
  expect(await numbers()).not.toEqual(first);
});

test("TC-0344, TC-0345: steps are ordered by tap, arrow and drag, and the result marks every position", async ({
  page,
}) => {
  await openLesson(page, ORDER, { ...ORDER, id: "ord2" });
  const tiles = placed(page, "ordering");
  await placeTiles(page, "ordering", [1, 0, 2]);
  await expect(tiles).toHaveText([STEPS[1], STEPS[0], STEPS[2]]);
  await tiles.nth(1).click();
  await expect(tiles).toHaveText([STEPS[1], STEPS[2]]);
  await expect(by(page, "lesson-check")).toBeDisabled();
  await placeTiles(page, "ordering", [0]);
  await by(page, "ordering-move-left-2").click();
  await expect(tiles).toHaveText([STEPS[1], STEPS[0], STEPS[2]]);
  await tiles.nth(0).press("ArrowRight");
  await expect(tiles).toHaveText(STEPS);
  await tiles.nth(0).dragTo(tiles.nth(1), { steps: 8 });
  await expect(tiles).toHaveText([STEPS[1], STEPS[0], STEPS[2]]);

  await page.setViewportSize({ width: 375, height: 700 });
  await check(page);
  await expect(result(page, "ordering")).toHaveText(
    "Nicht ganz - die Reihenfolge stimmt noch nicht.",
  );
  const review = by(page, "ordering-review");
  await expect(review).toContainText("Deine Antwort");
  const rows = review.getByTestId(/^ordering-review-item-/);
  await expect(rows).toHaveText([
    `1.${STEPS[1]}`,
    `2.${STEPS[0]}`,
    `3.${STEPS[2]}`,
  ]);
  for (const [i, icon] of ["x", "x", "check"].entries()) {
    await expect(rows.nth(i).locator(`svg.lucide-${icon}`)).toBeVisible();
  }
  await expect(by(page, "ordering-solution").locator("li")).toHaveText(
    STEPS.map((step, i) => `${i + 1}.${step}`),
  );
  await next(page);
  await placeTiles(page, "ordering", [0, 1, 2]);
  await check(page);
  await expect(result(page, "ordering")).toHaveText("Richtig!");
  await expect(rows.locator("svg.lucide-check")).toHaveCount(3);
  await expect(by(page, "ordering-solution")).toHaveCount(0);
});

test("TC-0345: long steps wrap inside the result on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const long = ["eins", "zwei"].map((word) =>
    `${word} ${"Kraftfahrzeughaftpflicht ".repeat(6)}`.trim(),
  );
  await openLesson(page, extension("long", "ordering", { items: long }));
  await placeTiles(page, "ordering", [1, 0]);
  await check(page);
  const review = by(page, "ordering-review");
  const rows = review.locator("li");
  await expect(rows).toHaveCount(4);
  await expectInside(rows.locator("span"), review);
  expect((await rows.first().boundingBox())!.height).toBeGreaterThan(40);
});

test("TC-0346, TC-0347: code lines need their place and their indent, and the result names what is wrong", async ({
  page,
}) => {
  await openLesson(page, CODE, { ...CODE, id: "par2" });
  const tiles = placed(page, "parsons");
  const deeper = (slot: number) =>
    by(page, `parsons-indent-inc-${slot}`).click();
  await placeTiles(page, "parsons", [1, 0, 2]);
  await expect(tiles.first()).toHaveCSS("font-family", /mono/i);
  await deeper(0);
  await deeper(0);
  await expect(by(page, "parsons-indent-0")).toHaveText("2");
  await by(page, "parsons-move-right-0").click();
  await expect(tiles.nth(1)).toHaveText("print(name)");
  await expect(by(page, "parsons-indent-1")).toHaveText("2");
  await expect(by(page, "parsons-indent-0")).toHaveText("0");
  await by(page, "parsons-indent-dec-1").click();
  await by(page, "parsons-move-right-1").click();
  await expect(by(page, "parsons-indent-2")).toHaveText("1");
  await check(page);
  const lines = page.getByTestId(/^parsons-review-line-/);
  await expect(result(page, "parsons")).toHaveAttribute("data-result", "wrong");
  await expect(lines).toHaveText([
    "def greet(name):",
    "return nameFalsche Position",
    "print(name)Falsche Position",
  ]);
  await expect(lines.locator("svg.lucide-check")).toHaveCount(1);
  await expect(lines.locator("svg.lucide-x")).toHaveCount(2);
  await next(page);

  await placeTiles(page, "parsons", [0, 1, 2]);
  await deeper(1);
  await check(page);
  await expect(result(page, "parsons")).toHaveAttribute("data-result", "wrong");
  await expect(lines.nth(2)).toHaveText("return nameEinrückung 0, erwartet 1");
  const depth = (list: Locator) =>
    list
      .locator("code")
      .evaluateAll((all) =>
        all.map((el) => parseFloat(getComputedStyle(el).paddingLeft) > 0),
      );
  expect(await depth(by(page, "parsons-review").locator("ol").first())).toEqual(
    [false, true, false],
  );
  const solution = by(page, "parsons-solution");
  await expect(solution.locator("li")).toHaveText([
    "def greet(name):",
    "print(name)",
    "return name",
  ]);
  expect(await depth(solution)).toEqual([false, true, true]);
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();

  await page.goto(lessonLink("02"));
  await placeTiles(page, "parsons", [0, 1, 2]);
  await deeper(1);
  await deeper(2);
  await check(page);
  await expect(result(page, "parsons")).toHaveText("Richtig!");
  await expect(solution).toHaveCount(0);
});

test("TC-0345, TC-0347: an exam shows neither the marks nor the solution", async ({
  page,
}) => {
  await prefer(page, EXAM);
  await openLesson(page, ORDER, CODE, freeText("end", "Ja", "oui"));
  await placeTiles(page, "ordering", [1, 0, 2]);
  await next(page);
  await expect(by(page, "parsons-exercise")).toBeVisible();
  await expect(by(page, "ordering-review")).toHaveCount(0);
  await placeTiles(page, "parsons", [1, 0, 2]);
  await next(page);
  await expect(by(page, "free-text-exercise")).toBeVisible();
  await expect(by(page, "parsons-review")).toHaveCount(0);
});

test("TC-0349: the zones of an image stay hidden until the check, then the right one is green", async ({
  page,
}) => {
  const image = extension("hot", "hotspot", {
    src: picture("gray"),
    zones: [
      {
        shape: "rect",
        coords: { x: 10, y: 10, width: 20, height: 20 },
        is_correct: "true",
      },
      { shape: "circle", coords: { cx: 70, cy: 70, radius: 15 } },
    ],
  });
  await openLesson(page, image, { ...image, id: "hot2" });
  const overlay = by(page, "hotspot-overlay");
  const zone = (i: number) => by(page, `hotspot-zone-${i}`);
  const paint = (i: number) =>
    zone(i).evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.fill, style.stroke];
    });
  const nothing = ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"];
  const click = async (x: number, y: number) => {
    const size = (await overlay.boundingBox())!;
    await overlay.click({
      position: { x: (size.width * x) / 100, y: (size.height * y) / 100 },
    });
  };
  expect(await paint(0)).toEqual(nothing);
  expect(await paint(1)).toEqual(nothing);
  await click(50, 20);
  await expect(by(page, "lesson-check")).toBeDisabled();
  // Just inside the edge of the circle.
  await click(84.5, 70);
  await expect(zone(1)).toHaveAttribute("data-selected", "true");
  expect(await paint(0)).toEqual(nothing);
  await check(page);
  await expect(result(page, "hotspot")).toHaveAttribute("data-result", "wrong");
  const [green] = [await paint(0), await paint(1)].map(([, stroke]) => stroke);
  expect(await paint(0)).not.toEqual(nothing);
  expect(await paint(1)).not.toEqual(nothing);
  expect(await paint(1)).not.toEqual(await paint(0));
  await next(page);
  await click(10.5, 29.5);
  await expect(zone(0)).toHaveAttribute("data-selected", "true");
  await check(page);
  await expect(result(page, "hotspot")).toHaveAttribute(
    "data-result",
    "correct",
  );
  expect((await paint(0))[1]).toBe(green);
  expect(await paint(1)).toEqual(nothing);
});

test("TC-0339: an embedded image is described offline, and its words stay secret", async ({
  page,
  context,
}) => {
  const image = (id: string) =>
    extension(id, "image-description", {
      image: picture("gray"),
      accept: ["ein graues Quadrat"],
    });
  await importOwnSet(page, ["01", "02"], () => ({
    requires_extensions: ["ext:al-image-description@1"],
    cards: [],
    steps: ["i1", "i2", "i3"].map((id) => ({
      id: `s-${id}`,
      type: "exercise",
      exercise: image(id),
    })),
  }));
  await page.goto(lessonLink("01"));
  const shown = by(page, "image-description-image");
  await expect(shown).toBeVisible();
  await context.setOffline(true);
  const write = async (text: string, verdict: string, message: string) => {
    await expect
      .poll(() => shown.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBe(80);
    await expect(shown).toHaveAttribute("alt", /^Bild zum Beschreiben/);
    await expect(
      page.locator('[data-testid*="image-description-prompt"]').nth(1),
    ).toBeVisible();
    await by(page, "image-description-input").fill(text);
    await check(page);
    await expect(result(page, "image-description")).toHaveAttribute(
      "data-result",
      verdict,
    );
    await expect(result(page, "image-description")).toContainText(message);
  };
  const solution = by(page, "image-description-solution");
  await write("Ein graues Quadrat", "correct", "Richtig!");
  await expect(solution).toHaveCount(0);
  await next(page);
  await write("ein graus Qadrt", "wrong", "Fast!");
  await expect(solution).toHaveText("Lösung: ein graues Quadrat");
  await next(page);
  await write("ein Haus", "wrong", "Nicht ganz.");
  await expect(solution).toHaveText("Lösung: ein graues Quadrat");
});

test("TC-0350, TC-0351: the creator writes an order, code and an image with drawn zones, and saves only what is complete", async ({
  page,
}) => {
  test.slow();
  await page.goto("/create-lesson");
  await expect(by(page, "create-lesson-page")).toBeVisible();
  await declineDraftPrompt(page);
  await by(page, "create-lesson-title").fill("Erweiterungen");
  await by(page, "create-lesson-templates-toggle").click();
  await by(page, "template-extensions").click();
  const add = async (type: string): Promise<string> => {
    await by(page, "extension-add").click();
    await by(page, `extension-add-type-${type}`).click();
    const editor = page.locator('[data-testid^="exercise-ext-editor-"]');
    const id = await editor.getAttribute("data-testid");
    return id!.replace("exercise-ext-editor-", "");
  };
  const save = (id: string) => by(page, `exercise-ext-save-${id}`);
  const problem = (id: string) => by(page, `exercise-ext-error-${id}`);

  let id = await add("ordering");
  const item = async (text: string) => {
    await by(page, `exercise-ext-ordering-items-${id}-input`).fill(text);
    await by(page, `exercise-ext-ordering-items-${id}-add`).click();
  };
  await by(page, `exercise-ext-prompt-${id}`).fill("Ordne");
  await item("eins");
  await expect(save(id)).toBeDisabled();
  await expect(problem(id)).toBeVisible();
  await item("zwei");
  await expect(save(id)).toBeEnabled();
  await save(id).click();

  id = await add("parsons");
  await by(page, `exercise-ext-prompt-${id}`).fill("Baue den Code");
  await expect(save(id)).toBeDisabled();
  const code = by(page, `exercise-ext-parsons-code-${id}`);
  await code.pressSequentially("def greet(name):\n    print(name)");
  await expect(code).toHaveValue("def greet(name):\n    print(name)");
  await expect(save(id)).toBeEnabled();
  await save(id).click();

  id = await add("hotspot");
  await by(page, `exercise-ext-prompt-${id}`).fill("Wo?");
  await expect(save(id)).toBeDisabled();
  await page
    .locator(`[data-testid^="exercise-ext-hotspot-${id}"][type="file"]`)
    .setInputFiles({
      name: "bild.svg",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
  const overlay = by(page, `exercise-ext-hotspot-canvas-overlay-${id}`);
  const zones = page.getByTestId(
    new RegExp(`^exercise-ext-hotspot-zone-${id}-\\d+$`),
  );
  const drawn = page.getByTestId(
    new RegExp(`^exercise-ext-hotspot-canvas-zone-${id}-\\d+$`),
  );
  await expect(overlay).toBeVisible();
  const before = await zones.count();
  const drag = async (
    from: [number, number],
    to: [number, number],
  ): Promise<void> => {
    await overlay.scrollIntoViewIfNeeded();
    const size = (await overlay.boundingBox())!;
    const at = ([x, y]: [number, number]): [number, number] => [
      size.x + (size.width * x) / 100,
      size.y + (size.height * y) / 100,
    ];
    await page.mouse.move(...at(from));
    await page.mouse.down();
    await page.mouse.move(...at(to), { steps: 5 });
    await expect(
      by(page, "exercise-ext-hotspot-canvas-drag-preview"),
    ).toHaveCount(to[0] > 100 ? 0 : 1);
    await page.mouse.up();
  };
  await drag([10, 20], [40, 60]);
  await expect(zones).toHaveCount(before + 1);
  const coord = (key: string, i: number) =>
    by(page, `exercise-ext-hotspot-zone-${key}-${id}-${i}`);
  for (const [key, value] of Object.entries({
    x: 10,
    y: 20,
    width: 30,
    height: 40,
  })) {
    expect(
      Math.abs(Number(await coord(key, before).inputValue()) - value),
      key,
    ).toBeLessThan(2);
  }
  await by(page, `exercise-ext-hotspot-draw-shape-${id}`).selectOption(
    "circle",
  );
  await drag([70, 50], [80, 50]);
  await expect(zones).toHaveCount(before + 2);
  await expect(drawn).toHaveCount(before + 2);
  await drag([50, 50], [120, 50]);
  await expect(zones).toHaveCount(before + 2);
  // The blank zones the editor starts with go; no zone is right then.
  for (let i = 0; i < before; i++) {
    await by(page, `exercise-ext-hotspot-zone-remove-${id}-0`).click();
  }
  await expect(zones).toHaveCount(2);
  await expect(save(id)).toBeDisabled();
  await expect(problem(id)).toBeVisible();
  await by(page, `exercise-ext-hotspot-zone-correct-${id}-1`).click();
  await expect(drawn.nth(1)).toHaveAttribute("data-correct", "true");
  await expect(save(id)).toBeEnabled();
  await save(id).click();

  await by(page, "create-lesson-next").click();
  await expect(by(page, "extension-review-count")).toHaveText("3");
  await by(page, "create-lesson-save-local").click();
  await expect(by(page, "create-lesson-saved")).toBeVisible();
});
