/**
 * The arcade's games, their price in XP and the companion's colours
 * (#2861, #2887, #2906, #2907, #3216; #4357 wave 5). Dexie build, no backend.
 */

import { expect, test, type Page } from "@playwright/test";

import { GAME, by, lessonOf, prefer } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { importOwnSet } from "../helpers/own-set";
import { recordSounds, takeSounds } from "../helpers/recorded-sound";
import { readTable } from "../helpers/versioned-set";

const numberIn = (text: string) => Number(/\d+/.exec(text)?.[0]);

/** Give the learner a stock of XP, as if earned earlier. */
async function giveXp(page: Page, xp: number): Promise<void> {
  await page.evaluate(
    (total) =>
      new Promise<void>((resolve, reject) => {
        const user = localStorage.getItem("adaptive-learner.user_id");
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const change = db.transaction("userXp", "readwrite");
          const table = change.objectStore("userXp");
          const all = table.getAll();
          all.onsuccess = () => {
            const level = Math.floor((1 + Math.sqrt(1 + total / 12.5)) / 2);
            table.put({
              id: "xp-of-the-test",
              ...all.result[0],
              user_id: user,
              total_xp: total,
              level,
              updated_at: new Date().toISOString(),
            });
          };
          change.onerror = () => reject(change.error);
          change.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    xp,
  );
}

const storedXp = async (page: Page) =>
  Number((await readTable(page, "userXp"))[0]?.total_xp ?? 0);

/**
 * Tickets on the learner's account, in both places the app keeps them: the
 * browser's table wins over localStorage at the next start.
 */
async function giveTickets(page: Page, tickets: number): Promise<void> {
  await page.evaluate(
    (count) =>
      new Promise<void>((resolve, reject) => {
        const key = "adaptive-learner.arcade.tickets";
        const user = localStorage.getItem("adaptive-learner.user_id") ?? "";
        const value = JSON.stringify({
          [user]: { tickets: count, milestones: [] },
        });
        localStorage.setItem(key, value);
        const open = indexedDB.open("adaptive-learner");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const change = db.transaction("userData", "readwrite");
          change.objectStore("userData").put({ key, value });
          change.onerror = () => reject(change.error);
          change.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    tickets,
  );
}

/** Milliseconds a change of the element takes to show. */
const slowness = (page: Page, id: string) =>
  page
    .locator(`[data-testid^="${id}"]`)
    .first()
    .evaluate((node) => {
      const style = getComputedStyle(node);
      return style.animationName === "none"
        ? parseFloat(style.transitionDuration) * 1000
        : Infinity;
    });

/** The games roll their dice with this value from now on. */
const rollAlways = (page: Page, value: number) =>
  page.evaluate((fixed) => {
    Math.random = () => fixed;
  }, value);

/** Open the arcade and start a game with a ticket; more are left for more rounds. */
async function startWithTicket(page: Page, game: string): Promise<void> {
  await giveTickets(page, 9);
  await page.goto("/arcade");
  await by(page, `arcade-ticket-play-${game}`).click();
}

test.beforeEach(async ({ page }) => {
  await completeOnboarding(page, { migrationOffer: "none" });
  await prefer(page, GAME);
});

test.describe("the way into the arcade", () => {
  test("TC-0211: the dashboard card and the notice name the switch that is off", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await by(page, "arcade-card-open").click();
    await expect(page).toHaveURL(/\/arcade$/);
    await expect(by(page, "arcade-game-memory")).toBeVisible();

    await prefer(page, { "lesson.playful_arcade": "false" });
    await page.goto("/dashboard");
    await expect(by(page, "arcade-card-disabled-reason")).toContainText(
      "Arcade-Schalter ist aus",
    );
    await expect(by(page, "arcade-card-open")).toHaveCount(0);
    await by(page, "arcade-card-disabled-settings").click();
    await expect(page).toHaveURL(/\/settings\?tab=learning/);
    await page.goto("/arcade");
    const notice = by(page, "arcade-gate-notice");
    await expect(notice).toContainText("Arcade-Schalter ist aus");

    await prefer(page, { "lesson.playful_mode": "false" });
    await page.reload();
    await expect(notice).toContainText("der Spielmodus ist aus");
    await expect(
      notice.getByRole("link", { name: "Einstellungen öffnen" }),
    ).toHaveAttribute("href", /\/settings\?tab=learning/);
    await page.goto("/dashboard");
    await expect(
      page.locator("[data-testid^=xp-widget]").first(),
    ).toBeVisible();
    await expect(page.locator("[data-testid^=arcade-card]")).toHaveCount(0);
  });

  test("TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round", async ({
    page,
  }) => {
    await giveXp(page, 150);
    await page.goto("/arcade");
    const games = page.locator("[data-testid^=arcade-game-]");
    await expect(games).toHaveCount(4);
    expect(
      await games.evaluateAll((cards) =>
        cards.map((card) => card.getAttribute("data-testid")),
      ),
    ).toEqual(
      ["memory", "tictactoe", "snake", "simon"].map(
        (id) => `arcade-game-${id}`,
      ),
    );
    const prices = { tictactoe: 100, snake: 200, simon: 300 };
    for (const [game, price] of Object.entries(prices)) {
      await expect(by(page, `arcade-unlock-${game}`)).toHaveText(
        `Für ${price} XP freischalten`,
      );
    }
    await expect(by(page, "arcade-unlock-tictactoe")).toBeEnabled();
    await expect(by(page, "arcade-unlock-snake")).toBeDisabled();
    await expect(by(page, "arcade-unlock-snake")).toHaveAttribute(
      "title",
      /Noch nicht genug XP/,
    );

    await giveXp(page, 650);
    await page.reload();
    let left = 650;
    for (const [game, price] of Object.entries(prices)) {
      const unlock = by(page, `arcade-unlock-${game}`);
      await unlock.click();
      await expect(unlock).toHaveText(`Wirklich für ${price} XP freischalten?`);
      expect(await storedXp(page)).toBe(left);
      await unlock.click();
      await expect(by(page, `arcade-play-${game}`)).toBeVisible();
      left -= price;
      expect(await storedXp(page)).toBe(left);
      await expect(by(page, "nav-xp-badge-total")).toContainText(String(left));
    }
    await page.reload();
    for (const game of Object.keys(prices)) {
      await expect(by(page, `arcade-play-${game}`)).toBeVisible();
    }
  });
});

test.describe("tic-tac-toe", () => {
  test("TC-0219, TC-0220: it can be won, lost and drawn, ends with a restart and gives no XP", async ({
    page,
  }) => {
    await giveXp(page, 40);
    await startWithTicket(page, "tictactoe");
    const status = by(page, "arcade-ttt-status");
    const cell = (index: number) => by(page, `arcade-ttt-cell-${index}`);
    const board = page.locator("[data-testid^=arcade-ttt-cell-]");
    const rounds = [
      { dice: 0.99, moves: [0, 1, 2], text: "Gewonnen" },
      { dice: 0.99, moves: [0, 1, 3], text: "ging an die App" },
      { dice: 0, moves: [0, 2, 4, 5, 7], text: "Unentschieden" },
    ];
    for (const { dice, moves, text } of rounds) {
      await rollAlways(page, dice);
      for (const move of moves) {
        await cell(move).click();
        await expect(cell(move)).toHaveText("X");
      }
      await expect(status).toContainText(text);
      if (text === "Gewonnen") {
        const edges = () =>
          board.evaluateAll((cells) =>
            cells.map((cell) => getComputedStyle(cell).borderTopColor),
          );
        await expect
          .poll(async () => {
            const [first, ...others] = await edges();
            return others.map((edge) => edge === first).slice(0, 5);
          })
          .toEqual([true, true, false, false, false]);
      }
      await by(page, "arcade-ttt-restart").click();
      await expect(board.filter({ hasText: /[XO]/ })).toHaveCount(0);
    }
    expect(await storedXp(page)).toBe(40);
  });
});

test.describe("a round for a ticket", () => {
  test("#4447: each round takes one ticket, and without one the game leads back to the list", async ({
    page,
  }) => {
    await giveTickets(page, 2);
    await page.goto("/arcade");
    await rollAlways(page, 0.99);
    await by(page, "arcade-ticket-play-tictactoe").click();
    const again = by(page, "arcade-ttt-restart");
    for (const [left, label] of [
      ["Tickets: 1", "Eine Runde mit Ticket spielen"],
      ["Tickets: 0", "Zurück zu den Spielen"],
    ]) {
      await expect(by(page, "arcade-tickets")).toContainText(left);
      for (const move of [0, 1, 2]) {
        await by(page, `arcade-ttt-cell-${move}`).click();
        await expect(by(page, `arcade-ttt-cell-${move}`)).toHaveText("X");
      }
      await expect(again).toHaveText(label);
      await again.click();
    }
    await expect(by(page, "arcade-game-tictactoe")).toBeVisible();
    await expect(by(page, "arcade-ticket-play-tictactoe")).toHaveCount(0);
  });
});

test.describe("Simon", () => {
  const pad = (page: Page, index: number) =>
    by(page, `arcade-simon-pad-${index}`);
  const status = (page: Page) => by(page, "arcade-simon-status");
  const TICK = 420;

  /** Watch the sequence, then repeat the one field the dice picked. */
  async function repeat(page: Page, index: number, length: number) {
    await page.clock.runFor(TICK * 12);
    await expect(status(page)).toContainText("Du bist dran");
    for (let press = 0; press < length; press += 1) {
      await pad(page, index).click();
    }
  }

  /** Press fields until one of them is wrong. */
  async function lose(page: Page): Promise<void> {
    await pad(page, 0).click();
    if (await by(page, "arcade-simon-restart").count()) return;
    await expect(status(page)).toContainText("Du bist dran");
    await pad(page, 1).click();
    await expect(by(page, "arcade-simon-restart")).toBeVisible();
  }

  test("TC-0224, TC-0227: a wrong field ends with the reached length, the target length wins, without XP and without movement", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await giveXp(page, 40);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prefer(page, { "lesson.playful_arcade_simon_target": "5" });
    await giveTickets(page, 9);
    await page.goto("/arcade");
    await expect(by(page, "arcade-ticket-play-simon")).toBeVisible();
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 60_000));
    await rollAlways(page, 0);
    await by(page, "arcade-ticket-play-simon").click();
    await expect(status(page)).toContainText("Schau dir die Folge an");
    await page.clock.runFor(TICK);
    await expect(pad(page, 0)).toHaveAttribute("data-lit", "true");
    await expect(pad(page, 0)).toHaveCSS("scale", "none");
    expect(await slowness(page, "arcade-simon-pad-0")).toBeLessThan(1);
    await repeat(page, 0, 1);
    await expect(by(page, "arcade-simon-round")).toContainText("2 von 5");
    await repeat(page, 0, 1);
    await pad(page, 3).click();
    await expect(status(page)).toContainText("Länge 1");
    await by(page, "arcade-simon-restart").click();
    for (let length = 1; length <= 5; length += 1) {
      await repeat(page, 0, length);
    }
    await expect(status(page)).toContainText("Geschafft");
    expect(await storedXp(page)).toBe(40);
  });

  test("TC-0225: each field has its own tone when sounds are on, and none when they are off", async ({
    page,
  }) => {
    await recordSounds(page);
    for (const on of [false, true]) {
      await prefer(page, { "lesson.playful_sounds": String(on) });
      await startWithTicket(page, "simon");
      const tones: number[] = [];
      const pressed: number[] = [];
      await expect(status(page)).toContainText("Du bist dran");
      await lose(page);
      for (let index = 0; index < 4; index += 1) {
        await rollAlways(page, index / 4);
        await takeSounds(page);
        await by(page, "arcade-simon-restart").click();
        await expect(status(page)).toContainText("Du bist dran");
        tones.push(...(await takeSounds(page)).map((sound) => sound.hz));
        const wrong = (index + 1) % 4;
        await pad(page, wrong).click();
        await expect(status(page)).toContainText("Länge 0");
        const [tone] = await takeSounds(page);
        if (tone) pressed[wrong] = tone.hz;
      }
      expect(tones).toHaveLength(on ? 4 : 0);
      expect(pressed).toEqual(tones);
      expect(new Set(tones).size).toBe(on ? 4 : 0);
    }
  });
});

test.describe("Snake", () => {
  const SIZE = 15;
  const TICK = 160;
  type Way = "up" | "down" | "left" | "right";
  const ARROWS: Record<Way, string> = {
    up: "ArrowUp",
    down: "ArrowDown",
    left: "ArrowLeft",
    right: "ArrowRight",
  };
  const LETTERS: Record<Way, string> = {
    up: "w",
    down: "s",
    left: "a",
    right: "d",
  };

  /** Where head and food are and which cells the snake takes, by colour. */
  const look = (page: Page) =>
    by(page, "arcade-snake-board").evaluate((board, size) => {
      const cells = [...board.children];
      const find = (token: string) =>
        cells.findIndex((cell) => cell.className.includes(`(${token})`));
      const place = (index: number) => ({
        x: index % size,
        y: Math.floor(index / size),
      });
      return {
        head: place(find("--accent")),
        food: place(find("--method-contextual")),
        taken: cells.flatMap((cell, index) =>
          cell.className.includes("(--accent") ? [index] : [],
        ),
      };
    }, SIZE);

  /** Steer to the food until the score is reached. */
  async function eat(page: Page, points: number, keys: Record<Way, string>) {
    for (let tick = 0; tick < 250; tick += 1) {
      if (numberIn(await by(page, "arcade-snake-score").innerText()) >= points)
        return;
      const { head, food, taken } = await look(page);
      const next = {
        up: { x: head.x, y: head.y - 1 },
        down: { x: head.x, y: head.y + 1 },
        left: { x: head.x - 1, y: head.y },
        right: { x: head.x + 1, y: head.y },
      };
      const ways = (Object.keys(next) as Way[]).filter((to) => {
        const { x, y } = next[to];
        const inside = Math.min(x, y) >= 0 && Math.max(x, y) < SIZE;
        return inside && !taken.includes(y * SIZE + x);
      });
      const far = (to: Way) =>
        Math.abs(next[to].x - food.x) + Math.abs(next[to].y - food.y);
      const way = ways.sort((one, other) => far(one) - far(other))[0];
      await page.keyboard.press(keys[way]);
      await page.clock.runFor(TICK);
    }
    throw new Error("the snake never reached the score");
  }

  test("TC-0214, TC-0215: arrows, letters and swipes steer, pause holds the clock, food grows, walls and time end the round, the best score stays, no XP", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await giveXp(page, 40);
    await prefer(page, { "lesson.playful_arcade_snake_seconds": "30" });
    await giveTickets(page, 9);
    await page.goto("/arcade");
    await expect(by(page, "arcade-ticket-play-snake")).toBeVisible();
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 60_000));
    await rollAlways(page, 0.5);
    await by(page, "arcade-ticket-play-snake").click();
    const time = by(page, "arcade-snake-time");
    const result = by(page, "arcade-snake-result");
    await expect(time).toContainText("30");
    await expect.poll(async () => (await look(page)).taken.length).toBe(3);

    const before = await look(page);
    await page.clock.runFor(TICK);
    expect((await look(page)).head.x).toBe(before.head.x + 1);
    await by(page, "arcade-snake-pause").click();
    const held = await look(page);
    await page.clock.runFor(5000);
    expect(await look(page)).toEqual(held);
    await expect(time).toContainText("30");
    await by(page, "arcade-snake-pause").click();

    await eat(page, 1, ARROWS);
    expect((await look(page)).taken.length).toBe(4);
    await eat(page, 5, LETTERS);
    expect((await look(page)).taken.length).toBe(8);
    // Drive on into the nearest wall in this direction, or the own body.
    for (let tick = 0; tick < SIZE; tick += 1) {
      if (await result.count()) break;
      await page.clock.runFor(TICK);
    }
    await expect(result).toContainText("gewonnen");
    await expect(by(page, "arcade-snake-highscore")).toContainText(/[5-9]/);

    await by(page, "arcade-snake-restart").click();
    await expect(time).toContainText("30");
    const start = await look(page);
    await by(page, "arcade-snake-board").evaluate((board) => {
      const touch = (y: number) =>
        new Touch({ identifier: 1, target: board, clientX: 200, clientY: y });
      const send = (type: string, y: number) =>
        board.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            touches: type === "touchstart" ? [touch(y)] : [],
            changedTouches: [touch(y)],
          }),
        );
      send("touchstart", 300);
      send("touchend", 200);
    });
    await page.clock.runFor(TICK);
    expect((await look(page)).head).toEqual({
      x: start.head.x,
      y: start.head.y - 1,
    });
    await page.clock.runFor(TICK * SIZE);
    await expect(result).toContainText("Runde vorbei");

    await by(page, "arcade-snake-restart").click();
    const circle = ["ArrowDown", "ArrowLeft", "ArrowUp", "ArrowRight"];
    for (let tick = 0; !(await result.count()); tick += 1) {
      expect(tick).toBeLessThan(200);
      await page.keyboard.press(circle[tick % 4]);
      await page.clock.runFor(TICK);
    }
    await expect(time).toContainText("0");
    expect(await storedXp(page)).toBe(40);
  });

  test("TC-0216: with reduced motion neither game moves a card or a field", async ({
    page,
  }) => {
    await importOwnSet(page, ["01", "02"], () => lessonOf(4));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await startWithTicket(page, "snake");
    await expect(by(page, "arcade-snake-board")).toBeVisible();
    expect(
      await by(page, "arcade-snake-board").evaluate((board) =>
        [...board.children].every((cell) => {
          const style = getComputedStyle(cell);
          return (
            style.animationName === "none" &&
            parseFloat(style.transitionDuration) < 0.001
          );
        }),
      ),
    ).toBe(true);
    await by(page, "arcade-back").click();
    await by(page, "arcade-play-memory").click();
    const card = page.locator("[data-testid^=arcade-memory-card-]").first();
    await expect(card).toBeVisible();
    expect(await slowness(page, "arcade-memory-card-")).toBeLessThan(1);
    await card.click();
    await expect(card).toHaveCSS("transform", "none");
  });
});

test.describe("the companion's colours", () => {
  const variant = (page: Page, id: string) =>
    by(page, `settings-mascot-variant-${id}`);

  /** Open the block that holds the variants. */
  async function openVariants(page: Page): Promise<void> {
    await page.goto("/settings?tab=learning&section=motivation");
    const toggle = by(page, "settings-playful-details-toggle");
    await expect(toggle).toBeVisible();
    if ((await toggle.getAttribute("aria-expanded")) !== "true")
      await toggle.click();
    await expect(by(page, "settings-mascot-variants")).toBeVisible();
  }

  test("TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click", async ({
    page,
  }) => {
    await giveXp(page, 0);
    await openVariants(page);
    const block = by(page, "settings-mascot-variants");
    await expect(block).toContainText("Maskottchen-Variante");
    await expect(block).toContainText("Farbwelt deines Lernbegleiters");
    await expect(block.locator("button[aria-pressed]")).toHaveCount(5);
    for (const name of ["Funke", "Ozean", "Wald", "Geist", "Gold"]) {
      await expect(block).toContainText(name);
    }
    await expect(variant(page, "funke")).toBeEnabled();
    for (const id of ["ozean", "wald", "geist", "gold"]) {
      await expect(variant(page, id)).toBeDisabled();
    }
    await expect(block).toContainText("Ab Level 3");
    await expect(block).toContainText("Ab Level 7");
    await expect(block).toContainText("Benötigt das Abzeichen: Erste Sitzung");
    const buy = by(page, "settings-mascot-variant-buy-gold");
    await expect(buy).toHaveText("250 XP");
    await expect(buy).toBeDisabled();

    await giveXp(page, 320);
    await openVariants(page);
    await expect(variant(page, "wald")).toBeDisabled();
    await variant(page, "ozean").click();
    await expect(variant(page, "ozean")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await openVariants(page);
    await expect(variant(page, "ozean")).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await buy.click();
    await expect(buy).toHaveText("Bestätigen");
    expect(await storedXp(page)).toBe(320);
    await buy.click();
    await expect(variant(page, "gold")).toHaveAttribute("aria-pressed", "true");
    expect(await storedXp(page)).toBe(70);
    await expect(by(page, "nav-xp-badge-total")).toContainText("70");
    await openVariants(page);
    await expect(variant(page, "gold")).toHaveAttribute("aria-pressed", "true");
    await expect(buy).toHaveCount(0);
  });
});
