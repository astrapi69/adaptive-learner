/**
 * Restore without a connection on the very first visit (#4347).
 *
 * The page of a first visit was loaded before the service worker existed. The
 * worker precaches every route chunk, so once it is active the visit must go on
 * without a connection: the restore lands on the Dashboard in the same
 * document, with its message, instead of being cut off by a page reload.
 */

import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { seedLearner } from "./helpers/setup";

test.describe("Offline on the first visit", () => {
  test("a restore reaches the Dashboard without a page reload", async ({
    page,
    browser,
    baseURL,
  }) => {
    // Device A: a learner and their backup, as a plain download.
    await page.addInitScript(() => {
      Reflect.deleteProperty(window, "showSaveFilePicker");
    });
    await seedLearner(page);
    await page.goto("/settings?tab=data");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("backup-export").click(),
    ]);
    const backup = readFileSync(await download.path());

    // Device B: the first visit, up to the active worker, then no network.
    const deviceB = await browser.newContext({ baseURL });
    const firstVisit = await deviceB.newPage();
    await firstVisit.goto("/onboarding");
    await expect(
      firstVisit.getByTestId("onboarding-restore-backup"),
    ).toBeVisible();
    await firstVisit.evaluate(async () => {
      const { active } = await navigator.serviceWorker.ready;
      while (active?.state !== "activated") {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    });
    await deviceB.setOffline(true);
    let documentLoads = 0;
    firstVisit.on("domcontentloaded", () => {
      documentLoads += 1;
    });

    await firstVisit.getByTestId("onboarding-restore-input").setInputFiles({
      name: "adaptive-learner-backup.json",
      mimeType: "application/json",
      buffer: backup,
    });

    await firstVisit.waitForURL("**/dashboard");
    await expect(firstVisit.getByTestId("dashboard")).toBeVisible();
    await expect(
      firstVisit.locator(".Toastify__toast--success"),
    ).not.toHaveCount(0);
    expect(documentLoads, "page loads after the restore").toBe(0);

    await deviceB.close();
  });
});
