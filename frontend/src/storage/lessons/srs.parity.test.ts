/**
 * Spaced-repetition schedule: the frontend against the shared cases (#4176).
 *
 * Both TypeScript copies (the Dexie scheduler and the SRS display in
 * lib/srs/status) read the cases the backend suite reads too:
 * tests/fixtures/srs-parity/cases.json, written from the contract. The
 * Python half is backend/tests/test_srs_parity.py.
 */

import {readFileSync} from "node:fs";
import {join} from "node:path";

import {describe, expect, it} from "vitest";

import {
    SRS_MASTERY_THRESHOLD,
    SRS_SCHEDULE,
    intervalForStreak,
} from "../../lib/srs/status";
import type {ReviewQueueItem} from "../types";
import {
    EXAM_INTERVAL_FACTOR,
    HINT_INTERVAL_FACTOR,
    MASTERY_THRESHOLD,
    intervalDaysForStreak,
    weaknessTier,
} from "./element-errors-dexie";

// __dirname = frontend/src/storage/lessons -> the repo root is 4 up.
const REPO_ROOT = join(__dirname, "..", "..", "..", "..");
const CASES_PATH = join(REPO_ROOT, "tests", "fixtures", "srs-parity", "cases.json");

interface Cases {
    interval_days_by_streak: {name: string; correct_streak: number; days: number}[];
    schedule: {streak: number; open_ended: boolean; days: number}[];
    hint_interval_factor: number;
    exam_interval_factor: number;
    mastery_threshold: number;
    weakness_tier: {name: string; correct_streak: number; error_count: number; tier: number}[];
}

const CASES = JSON.parse(readFileSync(CASES_PATH, "utf-8")) as Cases;

describe("SRS schedule parity (#4176)", () => {
    it("examines a non-empty case list", () => {
        expect(CASES.interval_days_by_streak.length).toBeGreaterThanOrEqual(5);
        expect(CASES.weakness_tier.length).toBeGreaterThanOrEqual(3);
    });

    it.each(CASES.interval_days_by_streak)(
        "interval by streak in the scheduler: $name",
        ({correct_streak, days}) => {
            expect(intervalDaysForStreak(correct_streak)).toBe(days);
        },
    );

    it.each(CASES.interval_days_by_streak)(
        "interval by streak in the SRS display: $name",
        ({correct_streak, days}) => {
            expect(intervalForStreak(correct_streak)).toBe(days);
        },
    );

    it("the displayed schedule", () => {
        expect(
            SRS_SCHEDULE.map((s) => ({streak: s.streak, open_ended: s.openEnded, days: s.days})),
        ).toEqual(CASES.schedule);
    });

    it("hint and exam factors", () => {
        expect(HINT_INTERVAL_FACTOR).toBe(CASES.hint_interval_factor);
        expect(EXAM_INTERVAL_FACTOR).toBe(CASES.exam_interval_factor);
    });

    it("mastery threshold in the scheduler and in the display", () => {
        expect(MASTERY_THRESHOLD).toBe(CASES.mastery_threshold);
        expect(SRS_MASTERY_THRESHOLD).toBe(CASES.mastery_threshold);
    });

    it.each(CASES.weakness_tier)("weakness tier: $name", ({correct_streak, error_count, tier}) => {
        const item = {correct_streak, error_count} as ReviewQueueItem;
        expect(weaknessTier(item)).toBe(tier);
    });
});
