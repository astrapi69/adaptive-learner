/**
 * review-clock tests (#4255, stage 2): the time of a review run, measured
 * the way lesson time is (wall clock per step, taken when an answer is
 * recorded), so "learning minute" = lesson time + review time adds like
 * with like.
 */

import {describe, expect, it} from "vitest";

import {createReviewClock} from "./review-clock";

function fakeNow(start = 0) {
    let now = start;
    return {
        now: () => now,
        advance: (ms: number) => {
            now += ms;
        },
    };
}

describe("createReviewClock", () => {
    it("sums the time between the start and each consumed step", () => {
        const time = fakeNow();
        const clock = createReviewClock(time.now);
        time.advance(12_000);
        expect(clock.consume()).toBe(12);
        time.advance(8_400);
        expect(clock.consume()).toBe(8);
        expect(clock.totalSeconds()).toBe(20);
    });

    it("hands the seconds of a failed write to the next consume", () => {
        const time = fakeNow();
        const clock = createReviewClock(time.now);
        time.advance(5_000);
        const lost = clock.consume();
        clock.giveBack(lost);
        time.advance(3_000);
        expect(clock.consume()).toBe(8);
        expect(clock.totalSeconds()).toBe(8);
    });

    it("restarts the step clock without counting the gap", () => {
        const time = fakeNow();
        const clock = createReviewClock(time.now);
        time.advance(60_000);
        clock.restart();
        time.advance(4_000);
        expect(clock.consume()).toBe(4);
        expect(clock.totalSeconds()).toBe(4);
    });

    it.each([
        ["no time passed", 0, 0],
        ["under half a second", 400, 0],
        ["half a second", 500, 1],
        ["a clock that went backwards", -3_000, 0],
    ])("rounds %s to whole seconds, never below zero", (_label, ms, seconds) => {
        const time = fakeNow(10_000);
        const clock = createReviewClock(time.now);
        time.advance(ms);
        expect(clock.consume()).toBe(seconds);
    });
});
