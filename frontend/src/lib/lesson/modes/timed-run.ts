/**
 * The timed mode's rules as a pure reducer (#4177, family rule DC-035).
 *
 * The per-question countdown, the correct-answer bonus carried to the next
 * question, the timeout that scores a question wrong, and the timing
 * records behind the end-of-run stats: state in, action in, next state out.
 * No React, no storage, no timers and no clock: whoever drives the run
 * (today ``useTimedLesson``) sends the tick and the current time as
 * actions, and does the side effects (recording the result, advancing).
 *
 * @example
 * ```ts
 * let run = INITIAL_TIMED_RUN;
 * run = timedRunReducer(run, {
 *   type: "step_entered", stepIndex: 0, enabled: true,
 *   baseLimitSeconds: 20, now: Date.now(),
 * });
 * run = timedRunReducer(run, {type: "tick"}); // run.remaining === 19
 * ```
 */

import {
  TIMED_BONUS_SECONDS,
  timeLimitSeconds,
  type ExerciseType,
  type TimedDifficulty,
  type TimedQuestionRecord,
} from "../../learning/timedMode";
import type { ContentLessonExercise } from "../../../storage/types";

/** One timed run, from the first step to the end. */
export interface TimedRunState {
  /** The step the run was last reset for (-1 before the first step). */
  stepIndex: number;
  /** The limit without bonus the clock was last started with. */
  baseLimitSeconds: number;
  /** Bonus seconds earned by the last answer, for the next question. */
  carriedBonus: number;
  /** Bonus seconds applied to the current question, fixed at its start. */
  appliedBonus: number;
  /** Whole seconds left on the current question. */
  remaining: number;
  /** True while the "time's up" pause shows before the auto-advance. */
  timedOut: boolean;
  /** Epoch milliseconds the current question started. */
  stepStartedAt: number;
  /** Steps whose timing is recorded, answered or timed out. */
  captured: readonly number[];
  /** One record per captured step, in the order they were captured. */
  records: readonly TimedQuestionRecord[];
}

/** What can happen to a timed run. */
export type TimedRunAction =
  | {
      type: "step_entered";
      stepIndex: number;
      /** False outside the timed mode: no bonus is applied. */
      enabled: boolean;
      /** The question's limit without bonus, 0 when it has no countdown. */
      baseLimitSeconds: number;
      now: number;
    }
  | { type: "tick" }
  | {
      type: "timed_out";
      stepIndex: number;
      exerciseType: ExerciseType;
      /** The limit that ran out, bonus included. */
      limitSeconds: number;
    }
  | {
      type: "answered";
      stepIndex: number;
      exerciseType: ExerciseType;
      correct: number;
      total: number;
      now: number;
    }
  | { type: "pause_ended" };

/** A run before its first step. */
export const INITIAL_TIMED_RUN: TimedRunState = {
  stepIndex: -1,
  baseLimitSeconds: 0,
  carriedBonus: 0,
  appliedBonus: 0,
  remaining: 0,
  timedOut: false,
  stepStartedAt: 0,
  captured: [],
  records: [],
};

/**
 * The countdown length for a question: the per-type limit at the run's
 * difficulty plus the bonus applied to it, or 0 without a timed exercise.
 *
 * @param exercise - The question's exercise, ``null`` when the step has no
 *   countdown (a theory step, or the timed mode is off).
 * @param difficulty - The run's timed difficulty.
 * @param appliedBonus - Bonus seconds carried into this question.
 */
export function questionLimitSeconds(
  exercise: ContentLessonExercise | null,
  difficulty: TimedDifficulty,
  appliedBonus: number,
): number {
  if (!exercise) return 0;
  return (
    timeLimitSeconds(
      exercise.type as ExerciseType,
      difficulty,
      exercise.pairs?.length ?? 1,
    ) + appliedBonus
  );
}

/**
 * The ``total`` a timed-out question scores against, mirroring each
 * renderer's own scoring: matching counts pairs, cloze counts blanks, every
 * other type is one.
 *
 * @param exercise - The question that ran out of time.
 */
export function forcedWrongTotal(exercise: ContentLessonExercise): number {
  if (exercise.type === "matching") return exercise.pairs?.length ?? 1;
  if (exercise.type === "cloze") return exercise.blanks?.length ?? 1;
  return 1;
}

/**
 * True when the step's timing is already recorded, so an answer or a
 * timeout for it changes nothing.
 *
 * @param run - The run.
 * @param stepIndex - The step to ask about.
 */
export function isCaptured(run: TimedRunState, stepIndex: number): boolean {
  return run.captured.includes(stepIndex);
}

/**
 * The next state of a timed run.
 *
 * - ``step_entered``: the bonus earned so far becomes this question's
 *   applied bonus (so an answer never changes the running countdown), the
 *   clock restarts and the pause ends.
 * - ``tick``: one second less, never below 0.
 * - ``timed_out``: records the full limit as not in time and drops the
 *   carried bonus; once per step.
 * - ``answered``: records the seconds taken and carries the bonus only after
 *   a fully correct answer; once per step.
 * - ``pause_ended``: the "time's up" pause is over.
 *
 * @param run - The current state.
 * @param action - What happened.
 */
export function timedRunReducer(
  run: TimedRunState,
  action: TimedRunAction,
): TimedRunState {
  switch (action.type) {
    case "step_entered": {
      const appliedBonus = action.enabled ? run.carriedBonus : 0;
      return {
        ...run,
        stepIndex: action.stepIndex,
        baseLimitSeconds: action.baseLimitSeconds,
        appliedBonus,
        remaining:
          action.baseLimitSeconds > 0
            ? action.baseLimitSeconds + appliedBonus
            : 0,
        timedOut: false,
        stepStartedAt: action.now,
      };
    }
    case "tick":
      return run.remaining > 0 ? { ...run, remaining: run.remaining - 1 } : run;
    case "timed_out":
      if (isCaptured(run, action.stepIndex)) return run;
      return {
        ...run,
        carriedBonus: 0,
        timedOut: true,
        captured: [...run.captured, action.stepIndex],
        records: [
          ...run.records,
          {
            type: action.exerciseType,
            seconds: action.limitSeconds,
            inTime: false,
          },
        ],
      };
    case "answered": {
      if (isCaptured(run, action.stepIndex)) return run;
      const fullyCorrect = action.total > 0 && action.correct === action.total;
      return {
        ...run,
        carriedBonus: fullyCorrect ? TIMED_BONUS_SECONDS : 0,
        captured: [...run.captured, action.stepIndex],
        records: [
          ...run.records,
          {
            type: action.exerciseType,
            seconds: Math.max(
              0,
              Math.round((action.now - run.stepStartedAt) / 1000),
            ),
            inTime: true,
          },
        ],
      };
    }
    case "pause_ended":
      return run.timedOut ? { ...run, timedOut: false } : run;
  }
}
