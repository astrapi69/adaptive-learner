/**
 * The scored outcome of one exercise (#4232: declared below the UI, so the
 * lesson rules in ``lib`` read it without importing a component module).
 *
 * The exercise renderers produce it on submit; ``exercise-control.ts``
 * re-exports it beside the rest of the control contract.
 *
 * @example
 * ```ts
 * const scored: ExerciseScored = {correct: 1, total: 1, attempts: []};
 * ```
 */

import type {ElementAttempt, RawAnswer} from "../../storage/types";

/** The scored outcome an exercise reports on submit. Extends
 *  the original ``{correct, total, attempts}`` shape with the
 *  optional ``raw_answer`` the controlled (Lesson) path
 *  persists for the locked revisit state. Older consumers
 *  (Review / AdaptiveLesson) ignore the extra field. */
export interface ExerciseScored {
    correct: number;
    total: number;
    attempts: ElementAttempt[];
    raw_answer?: RawAnswer;
}
