/**
 * #4399 - a page opened by its direct link knows the learner.
 *
 * The learner's id was looked up on the start page only. A browser that had
 * lost it, or never had it, played a lesson opened by its link without
 * recording a single answer.
 *
 * STABLE SELECTORS ONLY: the assertion reads the stored id.
 */
import {expect, test} from "@playwright/test";

import {completeOnboarding} from "../helpers/onboarding";

const KEY = "adaptive-learner.user_id";

for (const path of ["/dashboard", "/endless-lesson/any-set", "/review/any-set"]) {
    test(`${path} opened directly finds the learner again`, async ({page}) => {
        await completeOnboarding(page, {topic: "Spanish B1", migrationOffer: "none"});
        const id = await page.evaluate((key) => localStorage.getItem(key), KEY);
        expect(id, "onboarding stored a learner").toBeTruthy();

        await page.evaluate((key) => localStorage.removeItem(key), KEY);
        await page.goto(path);

        await expect
            .poll(() => page.evaluate((key) => localStorage.getItem(key), KEY))
            .toBe(id);
        expect(new URL(page.url()).pathname).toBe(path);
    });
}
