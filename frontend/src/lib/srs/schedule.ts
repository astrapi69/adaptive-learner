/**
 * srs/schedule: the spaced-repetition schedule from its one source (#4176).
 *
 * The values live in backend/config/srs/schedule.yaml; `make sync-srs`
 * writes the copy this module reads, data/srs/schedule.json. The backend
 * scheduler reads the YAML, the Dexie scheduler and the SRS display read
 * this module, so both storage modes schedule alike. Edit the YAML, never
 * the JSON.
 *
 * @example
 * intervalDaysForStreak(1); // 3
 */

import schedule from "../../data/srs/schedule.json";

/** Review interval in days, indexed by the correct streak; the last band
 *  is open-ended. */
export const SRS_INTERVAL_DAYS_BY_STREAK: readonly number[] = schedule.interval_days_by_streak;

/** #594 Hint Economy: multiplier for a hint-assisted last answer. */
export const HINT_INTERVAL_FACTOR: number = schedule.hint_interval_factor;

/** #1040 Exam mode: multiplier for a correct exam answer. */
export const EXAM_INTERVAL_FACTOR: number = schedule.exam_interval_factor;

/** Consecutive-correct count at which an element is mastered. */
export const SRS_MASTERY_THRESHOLD: number = schedule.mastery_threshold;

/** The review interval in days for a correct streak. A negative streak
 *  counts as none; a streak beyond the last band takes the last band. */
export function intervalDaysForStreak(correctStreak: number): number {
    const bands = SRS_INTERVAL_DAYS_BY_STREAK;
    return bands[Math.min(Math.max(correctStreak, 0), bands.length - 1)];
}
