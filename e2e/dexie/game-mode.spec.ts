/**
 * Game mode in a lesson: the companion, hearts and time ring, the streak
 * bonus, the sounds, and the settings behind them (#2844, #2849, #2875,
 * #2878, #2893, #2957; #4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import { completeOnboarding } from "../helpers/onboarding";
import { OWN_SET, importOwnSet, lessonLink } from "../helpers/own-set";
import { recordSounds, takeSounds } from "../helpers/recorded-sound";
import { freeText, readTable } from "../helpers/versioned-set";

const PRAISE = "answer-praise";
const COMPANION = "Dein Lernbegleiter";
const WORDS = [
  "maison",
  "voiture",
  "fromage",
  "jardin",
  "poisson",
  "chapeau",
  "livre",
  "soleil",
];
const by = (page: Page, id: string) => page.getByTestId(id);

/** A lesson that asks the first ``count`` words, one per step. */
const lessonOf = (count: number) => ({
  cards: WORDS.slice(0, count).map((word, i) => ({
    id: `c${i}`,
    front: `${word} bleu`,
    back: `Wort ${i} blau`,
  })),
  steps: WORDS.slice(0, count).map((word, i) => ({
    id: `s${i}`,
    type: "exercise",
    exercise: {
      ...freeText(`ex-${i}`, `Wort ${i}`, word),
      card_ids: [`c${i}`],
    },
  })),
});

/** The preferences the settings page stores, set before the app starts. */
async function prefer(
  page: Page,
  values: Record<string, string>,
): Promise<void> {
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(`adaptive-learner.${key}`, value);
    }
  }, values);
}

const GAME = { "lesson.playful_mode": "true" };
const HEARTS = { ...GAME, "lesson.playful_hearts": "true" };

/** Answer the current step; ``right`` picks the answer. */
async function answer(page: Page, step: number, right: boolean): Promise<void> {
  await by(page, "free-text-input").fill(right ? WORDS[step] : "zzzzz");
  await by(page, "lesson-check").click();
  await expect(by(page, "lesson-next")).toBeEnabled();
}

/** Play a whole lesson; one letter per step, ``r`` right and ``w`` wrong. */
async function play(page: Page, id: string, answers: string): Promise<void> {
  await page.goto(lessonLink(id));
  for (const [step, letter] of [...answers].entries()) {
    await answer(page, step, letter === "r");
    await by(page, "lesson-next").click();
  }
  await expect(by(page, "lesson-summary")).toBeVisible();
}

/** The learner's stored XP. */
async function storedXp(page: Page): Promise<number> {
  const rows = await readTable(page, "userXp");
  return rows.reduce((sum, row) => sum + Number(row.total_xp ?? 0), 0);
}

/** The stored XP once a finished lesson, its badges and its missions are
 *  booked: above ``before`` and the same on two reads a second apart. */
async function settledXp(page: Page, before: number): Promise<number> {
  let last = before;
  await expect
    .poll(
      async () => {
        const now = await storedXp(page);
        const settled = now > before && now === last;
        last = now;
        return settled;
      },
      { intervals: [1_000] },
    )
    .toBe(true);
  return last;
}

/** The number in a text such as "+45 XP". */
const numberIn = (text: string) => Number(/\d+/.exec(text)?.[0]);

/** The name of the animation on the companion's figure. */
const motion = (page: Page) =>
  by(page, "lesson-mascot")
    .getByRole("img", { name: COMPANION })
    .evaluate((node) => getComputedStyle(node).animationName);

/** Open the game-mode details of Settings > Learning. */
async function openDetails(page: Page): Promise<void> {
  await page.goto("/settings?tab=learning");
  await by(page, "settings-playful-details-toggle").click();
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page, { migrationOffer: "none" });
});

test.describe("the companion", () => {
  test("TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
    await prefer(page, { "feedback.intensity": "subtle" });
    await page.goto(lessonLink("01"));
    await expect(by(page, "free-text-input")).toBeVisible();
    await expect(by(page, "lesson-mascot")).toHaveCount(0);

    await prefer(page, GAME);
    await page.reload();
    const companion = by(page, "lesson-mascot");
    const figure = companion.getByRole("img", { name: COMPANION });
    await expect(figure).toBeVisible();
    await expect(figure).toHaveAttribute("title", COMPANION);
    await expect(companion).toHaveAttribute("data-pose", "idle");
    const small = await figure.locator("svg").boundingBox();

    for (const step of [0, 1]) {
      await answer(page, step, true);
      await expect(companion).toHaveAttribute("data-pose", "cheer");
      expect(await motion(page)).toBe("lernfunke-hop");
      await expect(by(page, PRAISE)).toHaveText(/\S/);
      await expect(companion).toHaveAttribute("data-pose", "idle");
      await by(page, "lesson-next").click();
    }
    await answer(page, 2, false);
    await expect(companion).toHaveAttribute("data-pose", "encourage");
    expect(await motion(page)).toBe("lernfunke-wiggle");
    await expect(by(page, "lesson-mascot-bubble")).toHaveCount(0);

    await by(page, "lesson-next").click();
    await expect(companion).toHaveAttribute("data-pose", "celebrate");
    await expect(by(page, "lesson-mascot-bubble")).toHaveText(/\S/);
    const large = await figure.locator("svg").boundingBox();
    expect(large?.width).toBeGreaterThan(small?.width ?? 0);
    await expect(by(page, "lesson-mascot-bubble")).toHaveCount(0, {
      timeout: 8_000,
    });

    await play(page, "02", "rrr");
    await expect(by(page, "confetti")).toBeAttached();
  });

  test("TC-0177: with reduced motion the face changes and nothing moves", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(2));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prefer(page, GAME);
    await page.goto(lessonLink("01"));
    const face = by(page, "lesson-mascot").locator("svg");
    const calm = await face.innerHTML();
    await answer(page, 0, true);
    await expect(by(page, "lesson-mascot")).toHaveAttribute(
      "data-pose",
      "cheer",
    );
    expect(await face.innerHTML()).not.toBe(calm);
    expect(await motion(page)).toBe("none");
    await by(page, "lesson-next").click();
    await answer(page, 1, false);
    await expect(by(page, "lesson-mascot")).toHaveAttribute(
      "data-pose",
      "encourage",
    );
    expect(await motion(page)).toBe("none");
  });

  test("TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => {
      const { cards, steps } = lessonOf(4);
      const intro = {
        id: "t",
        type: "theory",
        title: "Los",
        body: "Lies das.",
      };
      return { cards, steps: [intro, ...steps] };
    });
    await recordSounds(page);
    await prefer(page, {
      ...GAME,
      "lesson.playful_sounds": "true",
      "lesson.default_mode": "exam",
    });
    await page.goto(lessonLink("01"));
    const companion = by(page, "lesson-mascot");
    await by(page, "lesson-next").click();
    await expect(by(page, "free-text-input")).toBeVisible();
    await takeSounds(page);
    for (let step = 0; step < 4; step += 1) {
      await by(page, "free-text-input").fill(step === 1 ? "zzz" : WORDS[step]);
      if (step === 3) break;
      await by(page, "lesson-next").click();
      await expect(by(page, "lesson-progress-bar")).toContainText(
        `Schritt ${step + 3} von 5`,
      );
      // A quarter of the way is celebrated, whatever the answer was.
      await expect(companion).toHaveAttribute("data-pose", "celebrate");
      await expect(by(page, PRAISE)).toHaveCount(0);
      const tones = (await takeSounds(page)).map((sound) => sound.ms);
      expect(tones).not.toContain(130);
      expect(tones).not.toContain(100);
    }
    await by(page, "lesson-next").click();
    await expect(by(page, "lesson-summary")).toBeVisible();
    await expect(companion).toHaveAttribute("data-pose", "celebrate");
    await expect(by(page, "lesson-combo-bonus")).toHaveCount(0);
    await expect
      .poll(async () => (await takeSounds(page)).map((sound) => sound.ms))
      .toContain(620);
  });

  test("TC-0179: on a phone the row wraps and nothing covers the progress bar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await importOwnSet(page, ["01", "02"], () => lessonOf(4));
    await prefer(page, { ...HEARTS, "lesson.playful_countdown": "true" });
    await page.goto(lessonLink("01"));
    for (const step of [0, 1]) {
      await answer(page, step, true);
      await by(page, "lesson-next").click();
    }
    const parts = [
      "lesson-progress-bar",
      "lesson-combo",
      "lesson-hearts",
      "lesson-countdown-ring",
      "lesson-mascot",
    ];
    const boxes = [];
    for (const id of parts) {
      await expect(by(page, id), id).toBeVisible();
      const box = await by(page, id).boundingBox();
      expect(box, id).not.toBeNull();
      boxes.push({ id, ...box! });
    }
    expect(boxes[0].width).toBeGreaterThanOrEqual(120);
    for (const box of boxes) {
      expect(box.x, box.id).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, box.id).toBeLessThanOrEqual(320);
    }
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) {
        const apart =
          a.x + a.width <= b.x + 0.5 ||
          b.x + b.width <= a.x + 0.5 ||
          a.y + a.height <= b.y + 0.5 ||
          b.y + b.height <= a.y + 0.5;
        expect(apart, `${a.id} and ${b.id}`).toBe(true);
      }
    }
  });
});

test.describe("hearts and time ring", () => {
  test("TC-0198, TC-0199: a wrong answer costs a heart, and at zero the learner tries again or leaves", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(4));
    await prefer(page, { ...HEARTS, "lesson.playful_hearts_count": "2" });
    await page.goto(lessonLink("01"));
    const hearts = by(page, "lesson-hearts");
    await expect(hearts).toHaveAttribute("data-hearts", "2");
    await answer(page, 0, true);
    await expect(hearts).toHaveAttribute("data-hearts", "2");
    await by(page, "lesson-next").click();
    await answer(page, 1, false);
    await expect(hearts).toHaveAttribute("data-hearts", "1");
    await expect(hearts).toHaveCSS("animation-name", "matching-shake");
    await expect(by(page, "lesson-heart-1")).toHaveAttribute(
      "data-filled",
      "false",
    );
    await by(page, "lesson-next").click();
    await by(page, "free-text-input").fill("zzzzz");
    await by(page, "lesson-check").click();

    const dialog = by(page, "lesson-hearts-dialog");
    await expect(dialog).toContainText("Keine Herzen mehr!");
    const solved = async () =>
      (await readTable(page, "lessonProgress"))
        .filter((row) => row.set_id === OWN_SET)
        .flatMap((row) =>
          Object.keys((row.step_results as Record<string, unknown>) ?? {}),
        );
    await expect.poll(solved).toEqual(expect.arrayContaining(["s0", "s1"]));
    await dialog.getByRole("button", { name: "Nochmal versuchen" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(by(page, "lesson-progress-bar")).toContainText(
      "Schritt 1 von 4",
    );
    await expect(hearts).toHaveAttribute("data-hearts", "2");

    for (const step of [0, 1]) {
      await by(page, "free-text-input").fill("zzzzz");
      await by(page, "lesson-check").click();
      if (step === 0) await by(page, "lesson-next").click();
    }
    await dialog.getByRole("button", { name: "Lektion verlassen" }).click();
    await expect(page).toHaveURL(new RegExp(`${OWN_SET}$`));
    expect(await solved()).toEqual(expect.arrayContaining(["s0", "s1"]));
  });

  test("TC-0200: correcting mistakes on the summary costs no heart", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
    await prefer(page, { ...HEARTS, "lesson.playful_hearts_count": "2" });
    await play(page, "01", "rwr");
    await expect(by(page, "lesson-hearts")).toHaveCount(0);
    await by(page, "lesson-summary-fix-mistakes").click();
    const round = by(page, "lesson-correction-block");
    for (const last of [false, true]) {
      await round.getByRole("textbox").fill("zzzzz");
      await by(page, "lesson-correction-block-check").click();
      await expect(by(page, "lesson-hearts-dialog")).toHaveCount(0);
      await expect(by(page, "lesson-hearts")).toHaveCount(0);
      if (last) break;
      await by(page, "lesson-correction-block-next").click();
      if ((await round.getByRole("textbox").count()) === 0) break;
    }
  });

  test("TC-0201: the ring runs out, costs a heart and leaves the exercise open", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(3));
    await recordSounds(page);
    await prefer(page, {
      ...HEARTS,
      "lesson.playful_sounds": "true",
      "lesson.playful_countdown": "true",
      "lesson.playful_countdown_seconds": "8",
    });
    await page.goto(lessonLink("01"));
    const ring = by(page, "lesson-countdown-ring");
    const color = () =>
      by(page, "lesson-countdown-ring-fill").getAttribute("stroke");
    await answer(page, 0, true);
    await by(page, "lesson-next").click();
    await answer(page, 1, true);
    await expect(by(page, "lesson-combo")).toHaveText("x2");
    // The ring stands still once the answer is checked.
    const stopped = await ring.getAttribute("data-remaining");
    await page.waitForTimeout(2_200);
    await expect(ring).toHaveAttribute("data-remaining", stopped ?? "");
    await by(page, "lesson-next").click();

    await expect(ring).toHaveCSS("animation-name", "none");
    expect(await color()).toBe("var(--exercise-correct)");
    await expect(ring).toHaveAttribute("data-remaining", "4");
    expect(await color()).toBe("var(--warning)");
    await expect(ring).toHaveCSS("animation-name", "pulse");
    await expect(ring).toHaveAttribute("data-remaining", "2");
    expect(await color()).toBe("var(--exercise-wrong)");
    await takeSounds(page);
    await expect(ring).toHaveAttribute("data-expired", "true");
    await expect(by(page, "lesson-combo")).toHaveCount(0);
    await expect(by(page, "lesson-hearts")).toHaveAttribute("data-hearts", "2");
    await expect
      .poll(async () => (await takeSounds(page)).map((sound) => sound.ms))
      .toEqual([100]);

    // Nothing was handed in: the exercise is still there to be solved.
    await expect(by(page, "lesson-progress-bar")).toContainText(
      "Schritt 3 von 3",
    );
    await answer(page, 2, true);
    await expect(by(page, PRAISE)).toBeVisible();
    await expect(by(page, "lesson-hearts")).toHaveAttribute("data-hearts", "2");
  });

  for (const [mode, ownTimer] of [
    ["exam", 0],
    ["timed", 1],
  ] as const) {
    test(`TC-0202: neither appears in the ${mode} mode`, async ({ page }) => {
      await importOwnSet(page, ["01", "02"], () => lessonOf(2));
      await prefer(page, {
        ...HEARTS,
        "lesson.playful_countdown": "true",
        "lesson.default_mode": mode,
      });
      await page.goto(lessonLink("01"));
      await expect(by(page, "lesson-mascot")).toBeVisible();
      await expect(by(page, "lesson-countdown")).toHaveCount(ownTimer);
      await expect(by(page, "lesson-hearts")).toHaveCount(0);
      await expect(by(page, "lesson-countdown-ring")).toHaveCount(0);
    });
  }

  test("TC-0203: score, stars and progress are the same with and without them", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(4));
    const outcome = async (id: string) => {
      await play(page, id, "rrwr");
      const row = async () =>
        (await readTable(page, "lessonProgress")).find(
          (entry) => entry.lesson_filename === `${id}.json`,
        );
      await expect.poll(async () => (await row())?.status).toBe("completed");
      await expect(by(page, "lesson-summary-score-pct")).toHaveText("75");
      const results = (await row())?.step_results as Record<
        string,
        { correct: number; total: number }
      >;
      return {
        score: await by(page, "lesson-summary-score").innerText(),
        stars: await by(page, "lesson-summary-stars").getAttribute(
          "aria-label",
        ),
        steps: Object.entries(results)
          .map(([step, result]) => `${step} ${result.correct}/${result.total}`)
          .sort(),
      };
    };
    await prefer(page, GAME);
    const without = await outcome("01");
    await prefer(page, { ...HEARTS, "lesson.playful_countdown": "true" });
    const withBoth = await outcome("02");
    expect(without.steps).toHaveLength(4);
    expect(without.stars).toMatch(/\d/);
    expect(withBoth).toEqual(without);
  });
});

test("#4440: a first exam that begins with an exercise is not interrupted", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => lessonOf(2));
  await prefer(page, { "lesson.default_mode": "exam" });
  await page.goto(lessonLink("01"));
  await by(page, "free-text-input").fill(WORDS[0]);
  await by(page, "lesson-next").click();
  await expect(by(page, "lesson-progress-bar")).toContainText(
    "Schritt 2 von 2",
  );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await by(page, "free-text-input").fill(WORDS[1]);
  await by(page, "lesson-next").click();
  await expect(by(page, "lesson-summary")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("#4441: the day's first lesson shows the XP with the day's bonus", async ({
  page,
}) => {
  await importOwnSet(page, ["01", "02"], () => lessonOf(1));
  await prefer(page, { "missions.enabled": "false" });
  await play(page, "01", "r");
  // 80 for a first run without a mistake, and 25 % for the first day.
  await expect(by(page, "lesson-summary-xp-gain")).toHaveText("+100 XP");
  expect(await settledXp(page, 0)).toBeGreaterThanOrEqual(100);
});

/** Turns today's learning sessions into sessions of the last ``days`` days. */
async function learnedOnTheLast(page: Page, days: number): Promise<void> {
  await page.evaluate(
    (count) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("learningSessions", "readwrite");
          const table = tx.objectStore("learningSessions");
          const all = table.getAll();
          all.onsuccess = () => {
            for (const row of all.result) {
              for (let back = 1; back <= count; back += 1) {
                const day = new Date(
                  Date.parse(row.started_at) - back * 86_400_000,
                ).toISOString();
                table.put({
                  ...row,
                  id: back === 1 ? row.id : `${row.id}-${back}`,
                  started_at: day,
                  ended_at: day,
                });
              }
            }
          };
          tx.onerror = () => reject(tx.error);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    days,
  );
}

test("TC-0240, #4443: the first lesson of the third day in a row brings the streak ticket, once", async ({
  page,
}) => {
  await importOwnSet(page, ["00", "01", "02"], () => lessonOf(2));
  await prefer(page, { ...GAME, "missions.enabled": "false" });
  const ticket = by(page, "summary-ticket-reward");
  const none = by(page, "summary-ticket-none");
  // One mistake in each lesson, so that only the streak can bring a ticket.
  await play(page, "00", "wr");
  const first = await settledXp(page, 0);
  await expect(none).toBeVisible();
  await expect(ticket).toHaveCount(0);
  await learnedOnTheLast(page, 2);
  await play(page, "01", "wr");
  await expect(ticket).toBeVisible();
  await settledXp(page, first);
  await play(page, "02", "wr");
  await expect(none).toBeVisible();
  await expect(ticket).toHaveCount(0);
});

test.describe("the streak bonus", () => {
  /** The XP the summary names, once everything is booked. */
  async function playForXp(
    page: Page,
    id: string,
    answers: string,
  ): Promise<{ shown: number; booked: number; total: number }> {
    const before = await storedXp(page);
    await play(page, id, answers);
    const total = await settledXp(page, before);
    const label = by(page, "lesson-summary-xp");
    const shown = numberIn((await label.getAttribute("aria-label")) ?? "");
    await expect(by(page, "lesson-summary-xp-gain")).toHaveText(`+${shown} XP`);
    return { shown, booked: total - before, total };
  }

  /** A one-word lesson ``00``, played first: the day's first lesson also
   *  books badges and the day's streak. Missions are drawn by chance. */
  test.beforeEach(async ({ page }) => {
    await importOwnSet(page, ["00", "01", "02", "03"], (id) =>
      lessonOf(id === "00" ? 1 : 8),
    );
    await prefer(page, { ...GAME, "missions.enabled": "false" });
    await playForXp(page, "00", "r");
  });

  test("TC-0205, TC-0206: it counts from the third right answer in a row and lands on the account", async ({
    page,
  }) => {
    // Four in a row (+2), a mistake, three in a row (+1).
    const { shown, booked, total } = await playForXp(page, "01", "rrrrwrrr");
    await expect(by(page, "lesson-combo-best")).toContainText("Beste Serie: 4");
    await expect(by(page, "lesson-combo-bonus")).toHaveText("+3 XP");
    expect(shown).toBe(booked);
    await page.goto("/dashboard");
    await expect(by(page, "nav-xp-badge")).toHaveAccessibleName(
      new RegExp(`, ${total} XP`),
    );
  });

  test("TC-0207, TC-0208: the cap holds, and without the switch or game mode there is no bonus", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const bonus = by(page, "lesson-combo-bonus");
    await prefer(page, { "lesson.playful_combo_xp_cap": "5" });
    const capped = await playForXp(page, "01", "rrrrrrrr");
    await expect(bonus).toHaveText("+5 XP");
    await prefer(page, { "lesson.playful_combo_xp": "false" });
    const switchedOff = await playForXp(page, "02", "rrrrrrrr");
    await expect(by(page, "lesson-combo-best")).toBeVisible();
    await expect(bonus).toHaveCount(0);
    await prefer(page, {
      "lesson.playful_combo_xp": "true",
      "lesson.playful_mode": "false",
    });
    const normal = await playForXp(page, "03", "rrrrrrrr");
    await expect(bonus).toHaveCount(0);
    expect(normal.shown).toBe(switchedOff.shown);
    expect(capped.shown).toBe(switchedOff.shown + 5);
  });
});

test.describe("the settings", () => {
  test("TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once", async ({
    page,
  }) => {
    await page.goto("/settings?tab=learning");
    const sounds = by(page, "settings-playful-sounds-toggle");
    await expect(sounds).not.toBeChecked();
    await expect(
      by(page, "settings-section-playful").getByText(/^Kurze Klänge/),
    ).toBeVisible();

    await expect(by(page, "settings-sounds-toggle")).not.toBeChecked();
    await expect(by(page, "settings-sounds-volume")).toBeVisible();
    await expect(by(page, "settings-sounds-volume-value")).toHaveText("50%");
    await expect(by(page, "settings-sounds-test")).toBeVisible();
    await expect(by(page, "settings-sounds-volume-shared-hint")).toHaveText(
      "Gilt auch für die Spielmodus-Sounds.",
    );

    const level = by(page, "settings-feedback-intensity-subtle");
    await level.check();
    const hint = by(page, "settings-feedback-intensity-playful-hint");
    await expect(hint).toHaveCount(0);
    const master = by(page, "settings-playful-mode-toggle");
    await master.check();
    await expect(hint).toHaveText(
      "Der Spielmodus ist an, daher ist das Feedback unabhängig von dieser Einstellung immer ausführlich.",
    );
    await expect(level).toBeChecked();
    await master.uncheck();
    await expect(hint).toHaveCount(0);
    await expect(level).toBeChecked();

    await importOwnSet(page, ["01", "02"], () => lessonOf(1));
    await prefer(page, { ...GAME, "feedback.intensity": "enthusiastic" });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/settings?tab=learning");
    await expect(hint).toBeVisible();
    await expect(
      by(page, "settings-feedback-intensity-reduced-hint"),
    ).toBeVisible();
    await page.goto(lessonLink("01"));
    await answer(page, 0, true);
    await expect(by(page, PRAISE)).toHaveCount(0);
    await by(page, "lesson-next").click();
    await expect(by(page, "lesson-summary")).toBeVisible();
    await expect(by(page, "confetti")).toHaveCount(0);
  });

  test("TC-0193: the volume slider sets the game mode's sounds too", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(4));
    await recordSounds(page);
    await page.goto("/settings?tab=learning");
    await by(page, "settings-sounds-test").click();
    expect(await takeSounds(page)).toEqual([]);

    await by(page, "settings-playful-mode-toggle").check();
    await by(page, "settings-playful-sounds-toggle").check();
    await by(page, "settings-sounds-volume").fill("80");
    await page.goto(lessonLink("01"));
    const answers: number[] = [];
    for (const step of [0, 1, 2]) {
      await answer(page, step, true);
      const tones = await takeSounds(page);
      expect(tones.length).toBeGreaterThan(0);
      for (const tone of tones) expect(tone.volume).toBeCloseTo(0.8);
      answers.push(tones.find((tone) => tone.ms === 130)?.hz ?? 0);
      await by(page, "lesson-next").click();
    }
    expect(answers[2]).toBeGreaterThan(answers[0]);
  });

  test("TC-0197: hearts and time ring are off, and their numbers stay in range", async ({
    page,
  }) => {
    await prefer(page, GAME);
    await openDetails(page);
    for (const [name, field, low, high] of [
      ["hearts", "hearts-count", "1", "5"],
      ["countdown", "countdown-seconds", "5", "120"],
    ]) {
      const toggle = by(page, `settings-playful-${name}-toggle`);
      const input = by(page, `settings-playful-${field}`);
      await expect(toggle).not.toBeChecked();
      await expect(input).toBeDisabled();
      await toggle.check();
      await expect(input).toBeEnabled();
      await input.fill("999");
      await expect(input).toHaveValue(high);
      await input.fill("0");
      await expect(input).toHaveValue(low);
    }
  });
});
