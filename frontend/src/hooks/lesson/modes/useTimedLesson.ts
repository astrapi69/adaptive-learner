/**
 * useTimedLesson (#1009).
 *
 * Encapsulates the timed-mode orchestration so the lesson player stays
 * thin: it owns the per-question countdown length (per exercise type ×
 * difficulty + a carried correct-answer bonus), the timeout handler
 * (records the unanswered question as wrong, then auto-advances after a
 * short pause), the correct-answer bonus, and the per-question timing
 * records that feed the end-of-run stats.
 *
 * The rules live in the pure reducer of ``lib/lesson/modes/timed-run`` (#4177);
 * this hook keeps the React parts: the state hook, the one-second
 * interval, the pause timer, and recording the result.
 *
 * Inert unless ``enabled`` (the lesson is in timed mode): the countdown is
 * never active, no effect fires, and ``limitSeconds`` is 0 — so practice
 * and exam runs are completely unaffected.
 */

import {useEffect, useReducer, useRef, useState} from "react";

import {storedStepResult} from "../../../lib/lesson/lesson-step-state";
import {
    forcedWrongTotal,
    INITIAL_TIMED_RUN,
    isCaptured,
    questionLimitSeconds,
    timedRunReducer,
} from "../../../lib/lesson/modes/timed-run";
import {
    summarizeTimedRun,
    TIMED_TIMEOUT_PAUSE_SECONDS,
    readTimedDifficulty,
    type ExerciseType,
    type TimedRunStats,
} from "../../../lib/learning/timedMode";
import type {
    ContentLesson,
    LessonProgress,
    LessonStepResult,
} from "../../../storage/types";

export interface UseTimedLessonOptions {
    enabled: boolean;
    lesson: ContentLesson | null;
    currentStepIndex: number;
    /** True once the active step's answer has been checked. */
    checked: boolean;
    progress: LessonProgress | null;
    recordStepResult: (result: LessonStepResult) => Promise<void>;
    goNext: () => void;
}

export interface UseTimedLesson {
    /** The current question's countdown length (0 when inactive). */
    limitSeconds: number;
    /** Whole seconds remaining on the current question. */
    remainingSeconds: number;
    /** True while the "time's up" message shows before auto-advance. */
    timedOut: boolean;
    /** Bonus seconds added to the CURRENT question from the previous
     *  correct answer (0 when none). Drives the "+Ns bonus" badge. */
    bonusSeconds: number;
    /** End-of-run timing summary (accumulated across the run). */
    stats: TimedRunStats;
}

/**
 * Wire the timed-mode countdown + bonus + stats for the lesson player.
 *
 * @param options - See {@link UseTimedLessonOptions}.
 */
export function useTimedLesson({
    enabled,
    lesson,
    currentStepIndex,
    checked,
    progress,
    recordStepResult,
    goNext,
}: UseTimedLessonOptions): UseTimedLesson {
    const [difficulty] = useState(readTimedDifficulty);
    const [run, dispatch] = useReducer(timedRunReducer, INITIAL_TIMED_RUN);
    const advanceTimerRef = useRef<number | null>(null);

    const steps = lesson?.steps ?? null;
    const step =
        steps && currentStepIndex < steps.length
            ? steps[currentStepIndex]
            : null;
    const exercise = step?.exercise ?? null;
    const isExerciseStep =
        enabled && exercise != null && step != null && step.type !== "theory";
    const timedExercise = isExerciseStep ? exercise : null;

    // Render-phase reset on a new step (React's "storing information from
    // previous renders"): the reducer snapshots the earned bonus as this
    // question's applied bonus and restarts the clock; a pending
    // auto-advance of the previous step is cancelled.
    if (run.stepIndex !== currentStepIndex) {
        dispatch({
            type: "step_entered",
            stepIndex: currentStepIndex,
            enabled,
            baseLimitSeconds: questionLimitSeconds(timedExercise, difficulty, 0),
            now: Date.now(),
        });
        if (advanceTimerRef.current !== null) {
            window.clearTimeout(advanceTimerRef.current);
            advanceTimerRef.current = null;
        }
    }

    const limitSeconds = questionLimitSeconds(
        timedExercise,
        difficulty,
        run.appliedBonus,
    );
    const captured = isCaptured(run, currentStepIndex);

    // The one-second countdown. Runs only on an unanswered, not-timed-out
    // timed exercise step with time left. Freezes (no tick) once the answer
    // is checked; stops at 0.
    const counting =
        isExerciseStep && !checked && !run.timedOut && limitSeconds > 0;
    const ticking = counting && run.remaining > 0;
    useEffect(() => {
        if (!ticking) return;
        const tick = window.setInterval(() => dispatch({type: "tick"}), 1000);
        return () => window.clearInterval(tick);
    }, [ticking, currentStepIndex]);

    // Time ran out: score the question wrong, show the pause, then advance.
    const expired = counting && run.remaining === 0;
    useEffect(() => {
        if (!expired || captured || step == null || exercise == null) return;
        dispatch({
            type: "timed_out",
            stepIndex: currentStepIndex,
            exerciseType: exercise.type as ExerciseType,
            limitSeconds,
        });
        void recordStepResult({
            step_id: step.id,
            correct: 0,
            total: forcedWrongTotal(exercise),
            attempts: 1,
        });
        advanceTimerRef.current = window.setTimeout(() => {
            advanceTimerRef.current = null;
            dispatch({type: "pause_ended"});
            goNext();
        }, TIMED_TIMEOUT_PAUSE_SECONDS * 1000);
    }, [
        expired,
        captured,
        step,
        exercise,
        currentStepIndex,
        limitSeconds,
        recordStepResult,
        goNext,
    ]);

    // Capture the answered question (timing + correct-answer bonus) once the
    // result has landed in ``progress``. The reducer records it once per step.
    useEffect(() => {
        if (!isExerciseStep || !checked || exercise == null || captured) return;
        const stored = storedStepResult(lesson, currentStepIndex, progress);
        if (!stored) return; // wait for the upsert to land
        dispatch({
            type: "answered",
            stepIndex: currentStepIndex,
            exerciseType: exercise.type as ExerciseType,
            correct: stored.correct,
            total: stored.total,
            now: Date.now(),
        });
    }, [
        isExerciseStep,
        checked,
        exercise,
        captured,
        lesson,
        currentStepIndex,
        progress,
    ]);

    // Tear down the pending auto-advance on unmount.
    useEffect(() => {
        return () => {
            if (advanceTimerRef.current !== null) {
                window.clearTimeout(advanceTimerRef.current);
            }
        };
    }, []);

    return {
        limitSeconds,
        remainingSeconds: run.remaining,
        timedOut: run.timedOut,
        bonusSeconds: isExerciseStep ? run.appliedBonus : 0,
        stats: summarizeTimedRun(run.records),
    };
}
