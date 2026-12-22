/**
 * The way back from a theory opened from an exercise (#4168).
 *
 * "Re-read theory" on an exercise jumps back to the theory step and
 * remembers the exercise (``theoryReturnIndex``). While that theory is
 * shown, every forward action leads back to the exercise: the top
 * "Back to exercise" button, the footer's forward button and the Enter
 * key. This module rewires the run source's forward action; the shell
 * reads ``goNext`` for both the footer and Enter, so one place decides.
 */

/** The part of a run source this module reads and replaces. */
export interface ForwardAction {
    goNext: () => void;
    /** Label of the forward button when it does not lead to the next step. */
    nextLabel?: string;
}

/**
 * The source with its forward action pointing back to the exercise while
 * the theory was opened from one; the same source otherwise.
 *
 * @param source The run source the shell renders.
 * @param theoryReturnIndex The exercise the theory was opened from, or
 *   ``null`` when the theory was reached in order.
 * @param returnToExercise Jumps back to that exercise.
 * @param backLabel The forward button's label on the way back.
 * @returns ``source`` unchanged when there is no way back, otherwise a
 *   copy whose ``goNext`` is ``returnToExercise`` and whose ``nextLabel``
 *   is ``backLabel``.
 *
 * @example
 * const runSource = withTheoryReturn(
 *     source, navigation.theoryReturnIndex, navigation.returnToExercise,
 *     t("lesson.exercise.back_to_exercise", "Back to exercise"),
 * );
 */
export function withTheoryReturn<S extends ForwardAction>(
    source: S,
    theoryReturnIndex: number | null,
    returnToExercise: () => void,
    backLabel: string,
): S & ForwardAction {
    if (theoryReturnIndex === null) return source;
    return {...source, goNext: returnToExercise, nextLabel: backLabel};
}
