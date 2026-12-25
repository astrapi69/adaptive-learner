/**
 * statistics/retention: how much is still known when a review comes due
 * (#4255, the purpose in docs/reference/GOALS.md).
 *
 * An approximation from the attempts each element row already keeps. An
 * answer counts when it came at or after the interval the schedule set for
 * the answer before it; it is retained when it was correct without a hint.
 * Due means due by the schedule: an answer given by replaying a lesson
 * counts like one given in a review.
 *
 * What it cannot see: attempts beyond the last ten per element, passes of a
 * set that are closed, and the longer interval after a correct exam answer
 * (the flag is kept for the latest attempt only, so such an answer may count
 * as due too early). It is a share, not yet a rate per learning minute:
 * review time is not recorded.
 *
 * @example
 * computeRetention(rows); // {due: 50, correct: 41, percent: 82}
 */

import type {AttemptRecord, ElementError} from "../../storage/types";
import {HINT_INTERVAL_FACTOR, intervalDaysForStreak} from "../srs/schedule";

const DAY_MS = 86_400_000;
const HAS_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/i;

/** The fields of an element row the figure is computed from. */
export type RetentionRow = Pick<
    ElementError,
    "correct_streak" | "created_at" | "attempt_history"
>;

/** Answers to due reviews, and how many of them were retained. */
export interface RetentionStats {
    /** Answers given when the element was due. */
    due: number;
    /** Of those, correct without a hint. */
    correct: number;
    /** ``correct / due`` as 0-100 (rounded), ``null`` without a due answer. */
    percent: number | null;
}

/** Milliseconds of a stored time; the backend writes some without a zone,
 *  and those are UTC. */
function timeMs(iso: string): number {
    return Date.parse(HAS_ZONE.test(iso) ? iso : `${iso}Z`);
}

/**
 * The correct streak before the first kept attempt, or ``null`` when the row
 * does not tell. ``attempt_count`` is no evidence: rows older than the
 * history (#603) started counting at 0 with a streak already running.
 */
function streakBeforeHistory(
    row: RetentionRow,
    history: readonly AttemptRecord[],
): number | null {
    if (history.every((attempt) => attempt.correct)) {
        const before = row.correct_streak - history.length;
        return before >= 0 ? before : null;
    }
    return timeMs(row.created_at) === timeMs(history[0].at) ? 0 : null;
}

function wasDue(previous: AttemptRecord, streak: number, next: AttemptRecord): boolean {
    const factor = previous.hint_used ? HINT_INTERVAL_FACTOR : 1;
    const wait = intervalDaysForStreak(streak) * factor * DAY_MS;
    return timeMs(next.at) >= timeMs(previous.at) + wait;
}

/** The due answers within one element's history. */
function dueAnswers(row: RetentionRow): AttemptRecord[] {
    const history = row.attempt_history ?? [];
    if (history.length < 2) return [];
    const due: AttemptRecord[] = [];
    let streak = streakBeforeHistory(row, history);
    history.forEach((attempt, i) => {
        if (i > 0 && streak !== null && wasDue(history[i - 1], streak, attempt)) {
            due.push(attempt);
        }
        if (!attempt.correct) streak = 0;
        else if (streak !== null) streak += 1;
    });
    return due;
}

/**
 * Share of due reviews answered correctly without a hint, over all rows.
 *
 * @param rows - Element rows of either storage mode, mastered ones included.
 */
export function computeRetention(rows: readonly RetentionRow[]): RetentionStats {
    const answers = rows.flatMap(dueAnswers);
    const correct = answers.filter((a) => a.correct && !a.hint_used).length;
    return {
        due: answers.length,
        correct,
        percent: answers.length > 0 ? Math.round((correct / answers.length) * 100) : null,
    };
}
