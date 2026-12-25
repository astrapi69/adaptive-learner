/** Tests for the measured retention figure (#4255). */

import {describe, expect, it} from "vitest";

import {computeRetentionFromLog, learningSecondsOf} from "./retention-log";

const entry = (correct: boolean, hint_used = false) => ({correct, hint_used});

describe("computeRetentionFromLog", () => {
    it("counts correct answers without a hint as retained", () => {
        const stats = computeRetentionFromLog(
            [entry(true), entry(true), entry(true, true), entry(false)],
            3600,
        );
        expect(stats).toMatchObject({due: 4, correct: 2, percent: 50, perHour: 2});
    });

    it("gives no figure without a due answer", () => {
        expect(computeRetentionFromLog([], 3600)).toMatchObject({
            due: 0,
            percent: null,
            perHour: null,
        });
    });

    it.each([
        {name: "no learning time", seconds: 0},
        {name: "negative learning time", seconds: -5},
    ])("gives no rate with $name", ({seconds}) => {
        const stats = computeRetentionFromLog([entry(true)], seconds);
        expect(stats.percent).toBe(100);
        expect(stats.perHour).toBeNull();
        expect(stats.learningSeconds).toBe(0);
    });

    it("rounds the rate to one decimal", () => {
        // 1 retained in 7 minutes -> 8.571... per hour
        expect(computeRetentionFromLog([entry(true)], 420).perHour).toBe(8.6);
    });
});

describe("learningSecondsOf", () => {
    it("adds lesson time and review time", () => {
        expect(
            learningSecondsOf(
                [{time_spent_seconds: 600}, {time_spent_seconds: 300}],
                [{seconds: 120}],
            ),
        ).toBe(1020);
    });

    it("ignores negative values", () => {
        expect(learningSecondsOf([{time_spent_seconds: -10}], [{seconds: -3}])).toBe(0);
    });
});
