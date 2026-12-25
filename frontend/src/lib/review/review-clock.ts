/**
 * review-clock: the time of one review run (#4255, stage 2).
 *
 * "Learning minute" is lesson time plus review time. Lesson time is the
 * wall-clock time per step, taken when an answer is written
 * (``useLesson``'s step clock, #3364); this clock measures a review run
 * the same way so both add like with like. Seconds of a write that failed
 * are handed back and carried by the next one.
 *
 * Pure: the time source is injected, so tests need no fake timers.
 *
 * @example
 * const clock = createReviewClock(() => performance.now());
 * const seconds = clock.consume(); // on each recorded answer
 * clock.totalSeconds();             // the run so far
 */

/** The step clock of one review run. */
export interface ReviewClock {
    /** Seconds since the last consume (or the start), plus any given back. */
    consume(): number;
    /** Return the seconds of a failed write; the next consume carries them. */
    giveBack(seconds: number): void;
    /** Start the step clock anew without counting the time since the last step. */
    restart(): void;
    /** Seconds consumed in this run, minus those given back. */
    totalSeconds(): number;
}

/** Create the clock of a review run, started now. */
export function createReviewClock(now: () => number): ReviewClock {
    let stepStart = now();
    let pending = 0;
    let total = 0;
    return {
        consume() {
            const current = now();
            const seconds = Math.max(0, Math.round((current - stepStart) / 1000)) + pending;
            stepStart = current;
            pending = 0;
            total += seconds;
            return seconds;
        },
        giveBack(seconds) {
            const returned = Math.max(0, seconds);
            pending += returned;
            total -= returned;
        },
        restart() {
            stepStart = now();
        },
        totalSeconds() {
            return total;
        },
    };
}
