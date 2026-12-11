/**
 * Daily plan start button (#3852).
 *
 * Dexie build, no backend. The plan is opt-in (Settings > Learning):
 *
 *   1. with the switch off (the default) the dashboard shows no plan
 *      card, even when a paused lesson would give it something to plan;
 *   2. with the switch on, "Start today's unit" opens the paused lesson
 *      first (not the next new lesson of the set), and the resume dialog
 *      continues it at the step the learner left.
 */

import {expect, test, type Page} from "@playwright/test";

import {createTestUser} from "../helpers";
import {currentStepTestId, waitForStepAdvance} from "./_step-flow";

const SET_ID = "fr-a1-from-en";
const LESSON = "01-greetings.json";
const PLAN_KEY = "adaptive-learner.gamification.daily_plan_enabled";

async function openFirstLesson(page: Page): Promise<void> {
    await page.addInitScript(() => {
        localStorage.setItem("adaptive-learner.content_view_mode", "grid");
    });
    await page.goto("/content?tab=my");
    await expect(page.getByTestId("content-tree")).toBeVisible({timeout: 20_000});
    await page.getByTestId("content-other-toggle").click();
    await page.getByTestId(`content-set-${SET_ID}-action`).click();
    const openBtn = page.getByTestId(`content-set-${SET_ID}-open`);
    await expect(openBtn).toBeVisible({timeout: 25_000});
    await openBtn.click();
    await expect(page.getByTestId("lesson-page")).toBeVisible({timeout: 20_000});
    await expect(page.locator('[data-testid^="lesson-step-"]').first()).toBeVisible({
        timeout: 10_000,
    });
}

/** Click "Weiter" once and wait for the step to change. */
async function nextStep(page: Page): Promise<string> {
    const before = await currentStepTestId(page);
    await page.getByTestId("lesson-next").click();
    await waitForStepAdvance(page, before);
    return (await currentStepTestId(page)) ?? "";
}

test.describe("Daily plan start button (#3852)", () => {
    // Onboarding + assessment + set download + a few steps per test.
    test.describe.configure({timeout: 120_000});

    let pausedStep = "";

    test.beforeEach(async ({page}) => {
        // The content tab waits for the live registry; pin it to an empty
        // list (#1653) so the spec reaches the bundled set without network.
        await page.route("**/recommended-repos.json", (route) =>
            route.fulfill({status: 200, body: '{"repos":[]}'}),
        );
        await page.route("**/books.yaml", (route) =>
            route.fulfill({status: 200, body: "domains: {}\n"}),
        );
        await createTestUser(page);
        await openFirstLesson(page);
        await nextStep(page);
        pausedStep = await nextStep(page);
        expect(pausedStep).not.toBe("");

        // An in-app exit pauses the lesson at the current step (#3075);
        // the paused card on the dashboard is the proof it landed.
        await page.locator("a.nav-brand").click();
        await page.waitForURL("**/dashboard");
        await expect(page.getByTestId("dashboard")).toBeVisible({timeout: 20_000});
        await expect(page.getByTestId("paused-lessons-card")).toBeVisible({timeout: 30_000});
    });

    test("switch off (default): the dashboard shows no plan card", async ({page}) => {
        await expect(page.getByTestId("daily-plan-card")).toHaveCount(0);
    });

    test("switch on: the start button opens the paused lesson where it stopped", async ({page}) => {
        await page.evaluate((key) => localStorage.setItem(key, "true"), PLAN_KEY);
        await page.reload();
        await expect(page.getByTestId("dashboard")).toBeVisible({timeout: 20_000});

        const start = page.getByTestId("daily-plan-start");
        await expect(page.getByTestId("daily-plan-card")).toBeVisible({timeout: 30_000});
        await expect(start).toBeVisible();
        // The paused lesson comes first, not the next new lesson of the set.
        await expect(start).toHaveAttribute("href", new RegExp(`/${SET_ID}/${LESSON.replace(".", "\\.")}$`));

        await start.click();
        await expect(page.getByTestId("lesson-page")).toBeVisible({timeout: 20_000});
        await expect(page.getByTestId("lesson-resume-dialog")).toBeVisible({timeout: 20_000});
        await page.getByTestId("lesson-resume-continue").click();
        await expect(page.locator(`[data-testid="${pausedStep}"]`)).toBeVisible({timeout: 10_000});
    });
});
