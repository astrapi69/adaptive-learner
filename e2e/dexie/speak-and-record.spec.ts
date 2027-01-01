/**
 * Recording a spoken sentence with the browser's test microphone
 * (#4357 wave 5). Dexie build, no backend.
 */

import { expect, test } from "@playwright/test";

import { check, next, openLesson } from "../helpers/exercise-lesson";
import { by } from "../helpers/game-lesson";
import { completeOnboarding } from "../helpers/onboarding";
import { readTable } from "../helpers/versioned-set";

test.use({
  permissions: ["microphone"],
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});

test("TC-0341: a sentence is recorded, played back and recorded again", async ({
  page,
}) => {
  await completeOnboarding(page);
  await openLesson(page, {
    ...{ id: "say", prompt: "Sprich nach" },
    type: "ext:al-speak-and-record",
    ...{ ext_payload: { sentence: "Bonjour" } },
  });
  const clip = async () =>
    JSON.stringify(await readTable(page, "speechRecordings"));
  const record = by(page, "record-button-speak-and-record");
  const playback = by(page, "speak-and-record-playback");
  const take = async () => {
    await record.click();
    await expect(record).toHaveAttribute("data-recording", "true");
    await page.waitForTimeout(700);
    await record.click();
    await expect(record).toHaveAttribute("data-recording", "false");
  };
  await expect(playback).toHaveCount(0);
  expect(await clip()).toBe("[]");

  await take();
  await expect(playback).toBeVisible();
  await expect.poll(clip).not.toBe("[]");
  const first = await clip();
  await playback.evaluate((el) => (el as HTMLAudioElement).play());
  await expect
    .poll(() => playback.evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0);

  await take();
  await expect.poll(clip).not.toBe(first);
  expect(await readTable(page, "speechRecordings")).toHaveLength(1);
  await expect(playback).toBeVisible();
  await expect(by(page, "speak-and-record-evicted")).toHaveCount(0);

  await page.reload();
  await expect(playback).toBeVisible();
  await check(page);
  await next(page);
  await expect(by(page, "lesson-summary")).toBeVisible();
});
