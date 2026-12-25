/**
 * The due-review log and the review-run time in browser mode (#4255).
 *
 * Mirrors the backend ``app.services.retention``: an answer enters the log
 * when its element was due, that is when the interval for the streak before
 * the answer (shortened by the hint factor after a hint-assisted answer,
 * lengthened by the exam factor after a correct exam answer) had passed
 * since the previous answer. Every due answer is logged, the re-review after
 * a mistake included. The log is append-only and copies the identity of the
 * element, so it outlives reset, retired or deleted element rows.
 *
 * @example
 * const entry = dueReviewFor(existingRow, attempt, nowIso, {setVersion: null, appVersion: "2.19.0", lessonSeconds: 600});
 * if (entry) await db.dueReviews.add(entry);
 */

import {getDb} from "../dexie/db";
import type {ElementErrorRow, ReviewRunRow} from "../dexie/db-rows";
import type {DueReview, ElementAttempt} from "../types/learning/element-errors";
import {
    EXAM_INTERVAL_FACTOR,
    HINT_INTERVAL_FACTOR,
    intervalDaysForStreak,
} from "../../lib/srs/schedule";
import {setRunKey} from "./set-runs-dexie";

const DAY_MS = 86_400_000;

/** The interval the next answer falls due under, and when it falls due. */
export function dueStateOf(row: ElementErrorRow): {dueAt: Date; intervalDays: number} {
    let interval = intervalDaysForStreak(row.correct_streak ?? 0);
    if (row.hint_used) interval *= HINT_INTERVAL_FACTOR;
    if (row.last_attempt_exam) interval *= EXAM_INTERVAL_FACTOR;
    const dueAt = new Date(Date.parse(row.last_attempt_at) + interval * DAY_MS);
    return {dueAt, intervalDays: interval};
}

/** What a log row records beyond the element row and the attempt. */
export interface DueReviewStamp {
    setVersion: string | null;
    appVersion: string;
    /** The learner's lesson time so far, in seconds. */
    lessonSeconds: number;
}

/**
 * The log row for an answer to ``row``, or ``null`` when it was not due.
 * ``row`` must still hold the state BEFORE the answer is applied.
 */
export function dueReviewFor(
    row: ElementErrorRow,
    attempt: ElementAttempt,
    nowIso: string,
    stamp: DueReviewStamp,
): DueReview | null {
    const {dueAt, intervalDays} = dueStateOf(row);
    const answeredMs = Date.parse(nowIso);
    if (answeredMs < dueAt.getTime()) return null;
    return {
        id: crypto.randomUUID(),
        user_id: row.user_id,
        set_id: row.set_id,
        set_version: stamp.setVersion,
        run_id: row.run_id ?? 1,
        lesson_id: row.lesson_id,
        exercise_id: row.exercise_id,
        exercise_type: attempt.exercise_type ?? null,
        element_key: row.element_key,
        direction: row.direction ?? "target_to_source",
        element_type: attempt.element_type ?? row.element_type,
        context: attempt.context ?? null,
        review_run_id: attempt.review_run_id ?? null,
        answered_at: nowIso,
        due_at: dueAt.toISOString(),
        interval_days: intervalDays,
        overdue_days: (answeredMs - dueAt.getTime()) / DAY_MS,
        correct: attempt.correct,
        hint_used: attempt.hint_used === true,
        exam: attempt.exam === true,
        prev_hint_used: row.hint_used === true,
        prev_exam: row.last_attempt_exam === true,
        streak_before: row.correct_streak ?? 0,
        error_count_before: row.error_count ?? 0,
        attempt_count_before: row.attempt_count ?? 0,
        lesson_seconds_before: Math.max(0, stamp.lessonSeconds),
        app_version: stamp.appVersion,
    };
}

/** The running build's version; ``"unknown"`` where the build define is absent. */
export function currentAppVersion(): string {
    return typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "unknown";
}

/** The set's content version at the start of the run, or null. */
export async function setVersionOfRunDexie(
    userId: string,
    setId: string,
    runId: number,
): Promise<string | null> {
    const run = await getDb().setRuns.get(setRunKey(userId, setId, runId));
    return run?.content_version_at_start ?? null;
}

/** The learner's lesson time so far: ``time_spent_seconds`` over every lesson. */
export async function lessonSecondsOfDexie(userId: string): Promise<number> {
    const rows = await getDb().lessonProgress.where("user_id").equals(userId).toArray();
    return rows.reduce((sum, row) => sum + Math.max(0, row.time_spent_seconds ?? 0), 0);
}

/** The user's due-review log, oldest answer first. */
export async function listDueReviewsDexie(userId: string): Promise<DueReview[]> {
    return getDb()
        .dueReviews.where("[user_id+answered_at]")
        .between([userId, ""], [userId, "\uffff"])
        .toArray();
}

/** Every review run of the user. */
export async function listReviewRunsDexie(userId: string): Promise<ReviewRunRow[]> {
    return getDb().reviewRuns.where("user_id").equals(userId).toArray();
}

/**
 * Add ``seconds`` to a review run, creating it on first use. Atomic: the
 * read and the write share one transaction, so two tabs cannot lose time.
 */
export async function addReviewTimeDexie(
    userId: string,
    reviewRunId: string,
    setId: string,
    seconds: number,
): Promise<ReviewRunRow> {
    const db = getDb();
    const add = Math.max(0, Math.round(seconds));
    return db.transaction("rw", db.reviewRuns, async () => {
        const nowIso = new Date().toISOString();
        const existing = await db.reviewRuns.get(reviewRunId);
        if (existing && existing.user_id !== userId) {
            throw new Error(`Review run ${reviewRunId} belongs to another user`);
        }
        const next: ReviewRunRow = existing
            ? {...existing, seconds: existing.seconds + add, updated_at: nowIso}
            : {
                  id: reviewRunId,
                  user_id: userId,
                  set_id: setId,
                  started_at: nowIso,
                  seconds: add,
                  updated_at: nowIso,
              };
        await db.reviewRuns.put(next);
        return next;
    });
}
