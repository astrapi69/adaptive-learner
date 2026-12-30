/**
 * What the update of a set does to the progress a learner has in it (#4357,
 * wave 5; the behaviour: #2128, #2308, #2188, AUTH-05). Dexie build, no
 * backend.
 *
 * The rows come from a lesson that was really played, and the source
 * publishes the next version while the test runs. The parts are pinned by
 * unit tests; this walks the whole way a learner goes, up to the rows in
 * the browser's database, and reads the due count where the learner does.
 */

import { expect, test, type Page } from "@playwright/test";

import {
  SET_ID,
  SET_TITLE,
  cachedVersion,
  cloze,
  connectSource,
  freeText,
  openMyContent,
  playAllWrong,
  readTable,
  reviewRows,
  serveSet,
  type Published,
} from "../helpers/versioned-set";

const FIRST: Published = {
  version: "1.0.0",
  exercises: [
    freeText("e1", "hallo", "bonjour"),
    freeText("e2", "danke", "merci"),
  ],
};
const CORRECTED: Published = {
  version: "2.0.0",
  exercises: [
    freeText("e1", "hallo", "salut"),
    freeText("e2", "danke", "merci"),
  ],
};

const guard = (page: Page) => page.getByRole("alertdialog");
const update = (page: Page) =>
  page.getByTestId(`content-set-${SET_ID}-action`);
const updateBadge = (page: Page) =>
  page.getByTestId(`content-set-${SET_ID}-update`);

/** Practise the first version, publish the next one, open the list. */
async function practiseThenPublish(
  page: Page,
  next: Published,
  first: Published = FIRST,
): Promise<void> {
  const publish = await serveSet(page, first);
  await connectSource(page);
  await playAllWrong(page);
  publish(next);
  await openMyContent(page);
  await expect(updateBadge(page)).toBeVisible();
}

/** The number of due elements the dashboard shows. */
async function expectDue(page: Page, count: number): Promise<void> {
  await page.goto("/dashboard");
  await expect(page.getByTestId("review-queue")).toContainText(
    new RegExp(`(^|\\D)${count} `),
  );
}

let pageErrors: string[];
test.beforeEach(({ page }) => {
  pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
});
test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

test("TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing", async ({
  page,
}) => {
  await practiseThenPublish(page, CORRECTED);
  const before = await reviewRows(page);
  expect(before.map((row) => row.element_key)).toEqual(["bonjour", "merci"]);

  await update(page).click();
  await expect(guard(page)).toContainText(SET_TITLE);
  // One card, no lesson: "merci" and the finished lesson still match.
  await expect(guard(page)).toContainText(/\b1 Wiederholungskarten.*\b0 Lektionen/);
  await expect(page.getByTestId("update-guard-plan-preview")).toHaveText(
    /bonjour\s*→\s*salut/,
  );
  await expect(page.getByTestId("update-guard-carry-over")).toBeChecked();

  await guard(page).getByRole("button").first().click();
  await expect(guard(page)).toHaveCount(0);
  expect(await cachedVersion(page)).toBe("1.0.0");
  expect(await reviewRows(page)).toEqual(before);
  await page.reload();
  await expect(updateBadge(page)).toBeVisible();
  await update(page).click();
  await expect(guard(page)).toBeVisible();
});

test("TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once", async ({
  page,
}) => {
  await practiseThenPublish(page, CORRECTED);
  const [bonjour, merci] = await reviewRows(page);
  expect(bonjour.error_count).toBe(1);

  await update(page).click();
  await guard(page).getByRole("button").last().click();
  await expect(page.locator(".Toastify__toast--success").last()).toContainText(
    "(1)",
  );
  const moved = [{ ...bonjour, element_key: "salut" }, merci].sort((a, b) =>
    a.exercise_id.localeCompare(b.exercise_id),
  );
  expect(await reviewRows(page)).toEqual(moved);
  expect(await cachedVersion(page)).toBe("2.0.0");

  // Nothing is left to confirm, and a second run of the source moves nothing.
  await page.reload();
  await openMyContent(page);
  await expect(updateBadge(page)).toHaveCount(0);
  await page.goto("/settings?tab=data");
  await page.getByTestId("content-repo-sync-jane-versioned-demo").click();
  await expect(page.locator(".Toastify__toast--success").last()).toBeVisible();
  await expect(page.locator(".Toastify__toast--error")).toHaveCount(0);
  expect(await reviewRows(page)).toEqual(moved);
});

test("TC-0652: without the tick the update runs and carries nothing over", async ({
  page,
}) => {
  await practiseThenPublish(page, CORRECTED);
  await update(page).click();
  await page.getByTestId("update-guard-carry-over").uncheck();
  await guard(page).getByRole("button").last().click();
  await expect.poll(() => cachedVersion(page)).toBe("2.0.0");
  await expect
    .poll(async () =>
      (await reviewRows(page)).map((row) => [row.element_key, row.retired]),
    )
    .toEqual([
      ["bonjour", true],
      ["merci", false],
    ]);
  await expectDue(page, 1);
});

test("TC-0654: a renamed exercise counts, stays out of the readable list and keeps its card", async ({
  page,
}) => {
  await practiseThenPublish(page, {
    version: "2.0.0",
    exercises: [
      freeText("e1", "hallo", "salut"),
      freeText("e2-renamed", "danke", "merci"),
    ],
  });
  await update(page).click();
  await expect(page.getByTestId("update-guard-plan")).toContainText("(2)");
  const preview = page.getByTestId("update-guard-plan-preview");
  await expect(preview.getByRole("listitem")).toHaveCount(1);
  await expect(guard(page)).not.toContainText("e2-renamed");

  await guard(page).getByRole("button").last().click();
  await expect
    .poll(async () =>
      (await reviewRows(page)).map((row) => [
        row.exercise_id,
        row.element_key,
        row.error_count,
        row.retired,
      ]),
    )
    .toEqual([
      ["e1", "salut", 1, false],
      ["e2-renamed", "merci", 1, false],
    ]);
});

for (const [name, answer] of [
  ["alone", "bonsoir"],
  ["together with a correction", "bonne nuit"],
]) {
  test(`TC-0660: a blank that gets its first own id (${name}) keeps its card`, async ({
    page,
  }) => {
    await practiseThenPublish(
      page,
      { version: "2.0.0", exercises: [cloze("e3", answer, "greeting-1")] },
      { version: "1.0.0", exercises: [cloze("e3", "bonsoir")] },
    );
    const [before] = await reviewRows(page);
    expect(before.element_key).toBe("bonsoir");
    await update(page).click();
    await expect(page.getByTestId("update-guard-plan")).toBeVisible();
    await expect(page.getByTestId("update-guard-unmappable")).toHaveCount(0);
    await guard(page).getByRole("button").last().click();
    await expect
      .poll(() => reviewRows(page))
      .toEqual([{ ...before, element_key: "greeting-1" }]);
  });
}

test("TC-0648, TC-0655: the daily background sync holds the set and carries nothing over", async ({
  page,
}) => {
  await practiseThenPublish(page, CORRECTED);
  const before = await reviewRows(page);
  const lastSynced = async () => {
    const [row] = (await readTable(page, "pluginSettings")).filter(
      (plugin) => plugin.name === "content-loader",
    );
    const { user_repos: repos } = row.settings as {
      user_repos: { last_synced: string }[];
    };
    return repos[0].last_synced;
  };
  const synced = await lastSynced();

  await page.clock.setSystemTime(Date.now() + 25 * 60 * 60 * 1000);
  await page.goto("/content?tab=my");
  await expect.poll(lastSynced, { timeout: 20_000 }).not.toBe(synced);

  await expect(guard(page)).toHaveCount(0);
  await expect(updateBadge(page)).toBeVisible();
  expect(await cachedVersion(page)).toBe("1.0.0");
  expect(await reviewRows(page)).toEqual(before);
});

test("TC-0661 to TC-0664: retired exercises are archived with one notice and without a question", async ({
  page,
}) => {
  await practiseThenPublish(page, {
    version: "2.0.0",
    exercises: [freeText("e1", "hallo", "bonjour")],
    retiredIds: ["e2"],
  });
  await expectDue(page, 2);
  await openMyContent(page);
  const notice = page.locator(".Toastify__toast--info", {
    hasText: "ausgemustert",
  });

  await update(page).click();
  await expect(notice).toHaveCount(1);
  await expect(notice).toContainText("1 Übungen");
  await expect(guard(page)).toHaveCount(0);
  const archived = await reviewRows(page);
  expect(archived.map((row) => [row.exercise_id, row.retired])).toEqual([
    ["e1", false],
    ["e2", true],
  ]);
  await expectDue(page, 1);

  await page.goto("/settings?tab=data");
  await page.getByTestId("content-repo-sync-jane-versioned-demo").click();
  await expect(page.locator(".Toastify__toast--success").last()).toBeVisible();
  await expect(notice).toHaveCount(0);
  expect(await reviewRows(page)).toEqual(archived);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

  test("TC-0649, TC-0658: the question fits the screen and works by touch", async ({
    page,
  }) => {
    // Five long corrections: more than the list shows, wider than the dialog.
    const answers = (suffix: string) =>
      [1, 2, 3, 4, 5].map((n) =>
        freeText(
          `e${n}`,
          `Satz ${n}`,
          `une phrase vraiment assez longue numéro ${n}${suffix}`,
        ),
      );
    await practiseThenPublish(
      page,
      { version: "2.0.0", exercises: answers(" corrigée") },
      { version: "1.0.0", exercises: answers("") },
    );
    await update(page).tap();
    const box = await guard(page).boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(box!.y + box!.height).toBeLessThanOrEqual(667);
    const overflow = await guard(page).evaluate(
      (dialog) => dialog.scrollWidth - dialog.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const tick = page.getByTestId("update-guard-carry-over");
    await tick.tap();
    await expect(tick).not.toBeChecked();
    await tick.tap();
    await expect(tick).toBeChecked();
    await guard(page).getByRole("button").last().tap();
    await expect
      .poll(async () =>
        (await reviewRows(page)).filter((row) =>
          row.element_key.endsWith("corrigée"),
        ),
      )
      .toHaveLength(5);
  });
});
