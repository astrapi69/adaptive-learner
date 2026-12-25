/**
 * statistics/retention-log: retention at due reviews per learning minute,
 * measured from the due-review log (#4255, the purpose in
 * docs/reference/GOALS.md).
 *
 * Every answer given while its element was due is one log row, the
 * re-review after a mistake included. An answer is retained when it was
 * correct without a hint. Learning time is lesson time plus review time.
 * The figure is computed here and never stored, so the definition can
 * change without touching the data.
 *
 * @example
 * computeRetentionFromLog(log, 7_200); // {due: 50, correct: 41, percent: 82, perHour: 20.5, ...}
 */

import type {DueReview, LessonProgress, ReviewRun} from "../../storage/types";

/** Due answers, how many were retained, and the rate per learning hour. */
export interface MeasuredRetention {
    due: number;
    correct: number;
    /** ``correct / due`` as 0-100 (rounded), ``null`` without a due answer. */
    percent: number | null;
    /** Lesson time plus review time, in seconds. */
    learningSeconds: number;
    /** Retained answers per learning hour (one decimal), ``null`` without
     *  learning time or without a due answer. */
    perHour: number | null;
}

/** Seconds of learning: every lesson's time plus every review run's time. */
export function learningSecondsOf(
    progress: readonly Pick<LessonProgress, "time_spent_seconds">[],
    runs: readonly Pick<ReviewRun, "seconds">[],
): number {
    const lesson = progress.reduce((sum, row) => sum + Math.max(0, row.time_spent_seconds ?? 0), 0);
    const review = runs.reduce((sum, run) => sum + Math.max(0, run.seconds ?? 0), 0);
    return lesson + review;
}

/**
 * Retention from the due-review log.
 *
 * @param log - The due-review log of either storage mode.
 * @param learningSeconds - Lesson time plus review time, see {@link learningSecondsOf}.
 */
export function computeRetentionFromLog(
    log: readonly Pick<DueReview, "correct" | "hint_used">[],
    learningSeconds: number,
): MeasuredRetention {
    const correct = log.filter((entry) => entry.correct && !entry.hint_used).length;
    const due = log.length;
    const seconds = Math.max(0, learningSeconds);
    return {
        due,
        correct,
        percent: due > 0 ? Math.round((correct / due) * 100) : null,
        learningSeconds: seconds,
        perHour: due > 0 && seconds > 0 ? Math.round((correct / (seconds / 3600)) * 10) / 10 : null,
    };
}
