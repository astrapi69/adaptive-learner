/**
 * The due-review log and the review-run time in browser mode (#4255).
 *
 * Mirrors backend/tests/test_retention_log.py, so the two storage modes
 * log the same answers with the same fields.
 */

import "fake-indexeddb/auto";
import {beforeEach, describe, expect, it} from "vitest";

import {_resetDbForTests, getDb} from "../dexie/db";
import {elementRowKey, recordElementAttemptsDexie} from "./element-errors-dexie";
import {
    addReviewTimeDexie,
    listDueReviewsDexie,
    listReviewRunsDexie,
} from "./due-reviews-dexie";
import type {ElementAttempt} from "../types";

const USER = "user-1";
const SET = "language-fr-a1";
const DAY_MS = 86_400_000;

function attempt(overrides: Partial<ElementAttempt> = {}): ElementAttempt {
    return {
        set_id: SET,
        lesson_id: "01-greetings.json",
        exercise_id: "ex-thanks",
        element_key: "merci",
        element_type: "vocabulary",
        correct: true,
        ...overrides,
    };
}

function rowId(): string {
    return elementRowKey(USER, SET, "01-greetings.json", "ex-thanks", "merci", "target_to_source", 1);
}

/** Move the element's previous answer ``days`` into the past. */
async function backdate(days: number): Promise<void> {
    const at = new Date(Date.now() - days * DAY_MS).toISOString();
    await getDb().elementErrors.update(rowId(), {last_attempt_at: at});
}

beforeEach(async () => {
    const db = getDb();
    try {
        await db.elementErrors.clear();
        await db.dueReviews.clear();
        await db.reviewRuns.clear();
        await db.setRuns.clear();
        await db.lessonProgress.clear();
    } catch {
        /* fresh DB */
    }
    await _resetDbForTests();
});

describe("due-review log (Dexie)", () => {
    it("does not log the first sighting of an element", async () => {
        await recordElementAttemptsDexie(USER, [attempt({correct: false})]);
        expect(await listDueReviewsDexie(USER)).toEqual([]);
    });

    it("does not log an answer given before the element was due", async () => {
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        expect(await listDueReviewsDexie(USER)).toEqual([]);
    });

    it("logs a due answer with the schedule state it was due under", async () => {
        await recordElementAttemptsDexie(USER, [attempt({correct: false})]);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        // streak 1 -> interval 3 days; answered 5 days later = 2 days overdue
        await backdate(5);
        await getDb().setRuns.update(`${USER}#${SET}#1`, {content_version_at_start: "1.4.0"});
        await recordElementAttemptsDexie(USER, [
            attempt({
                correct: true,
                exercise_type: "matching",
                context: "review",
                review_run_id: "run-a",
            }),
        ]);
        const log = await listDueReviewsDexie(USER);
        expect(log).toHaveLength(1);
        const [entry] = log;
        expect(entry).toMatchObject({
            set_id: SET,
            set_version: "1.4.0",
            run_id: 1,
            exercise_type: "matching",
            context: "review",
            review_run_id: "run-a",
            interval_days: 3,
            correct: true,
            hint_used: false,
            prev_hint_used: false,
            prev_exam: false,
            streak_before: 1,
            error_count_before: 1,
            attempt_count_before: 2,
        });
        expect(entry.overdue_days).toBeCloseTo(2, 3);
        expect(Date.parse(entry.answered_at) - Date.parse(entry.due_at)).toBeGreaterThan(0);
        expect(typeof entry.app_version).toBe("string");
    });

    it.each([
        {name: "hint halves the interval", prev: {hint_used: true}, interval: 1.5, dueAfter: 2},
        {name: "exam doubles the interval", prev: {exam: true}, interval: 6, dueAfter: 7},
    ])("$name", async ({prev, interval, dueAfter}) => {
        await recordElementAttemptsDexie(USER, [attempt({correct: false})]);
        await recordElementAttemptsDexie(USER, [attempt({correct: true, ...prev})]);
        await backdate(dueAfter);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        const [entry] = await listDueReviewsDexie(USER);
        expect(entry.interval_days).toBeCloseTo(interval, 6);
    });

    it("logs the re-review after a mistake (every due answer counts)", async () => {
        await recordElementAttemptsDexie(USER, [attempt({correct: false})]);
        // streak 0 -> interval 1 day
        await backdate(1.5);
        await recordElementAttemptsDexie(USER, [attempt({correct: false})]);
        const [entry] = await listDueReviewsDexie(USER);
        expect(entry).toMatchObject({correct: false, streak_before: 0, interval_days: 1});
    });
});

describe("due-review log: where the learning time starts (Dexie)", () => {
    async function addLessonTime(id: string, seconds: number): Promise<void> {
        await getDb().lessonProgress.put({
            id,
            user_id: USER,
            time_spent_seconds: seconds,
        } as never);
    }

    it("records the learner's lesson time at the due answer", async () => {
        await addLessonTime("lp-1", 600);
        await addLessonTime("lp-2", 300);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        await backdate(4);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        const [entry] = await listDueReviewsDexie(USER);
        expect(entry.lesson_seconds_before).toBe(900);
    });

    it("records zero without any lesson time", async () => {
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        await backdate(4);
        await recordElementAttemptsDexie(USER, [attempt({correct: true})]);
        const [entry] = await listDueReviewsDexie(USER);
        expect(entry.lesson_seconds_before).toBe(0);
    });
});

describe("review-run time (Dexie)", () => {
    it("creates the run on first use and grows its seconds", async () => {
        await addReviewTimeDexie(USER, "run-a", SET, 42);
        const run = await addReviewTimeDexie(USER, "run-a", SET, 5.4);
        expect(run.seconds).toBe(47);
        expect(await listReviewRunsDexie(USER)).toHaveLength(1);
    });

    it("never subtracts time", async () => {
        const run = await addReviewTimeDexie(USER, "run-a", SET, -10);
        expect(run.seconds).toBe(0);
    });

    it("refuses another user's run", async () => {
        await addReviewTimeDexie(USER, "run-a", SET, 1);
        await expect(addReviewTimeDexie("user-2", "run-a", SET, 1)).rejects.toThrow(/another user/);
    });
});
