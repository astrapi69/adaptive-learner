/**
 * The timed mode's reducer on its own (#4177): no React, no timers, no
 * clock. The hook-level behaviour stays pinned in useTimedLesson.test.tsx.
 */

import { describe, expect, it } from "vitest";

import {
  forcedWrongTotal,
  INITIAL_TIMED_RUN,
  isCaptured,
  questionLimitSeconds,
  timedRunReducer,
  type TimedRunAction,
  type TimedRunState,
} from "./timed-run";
import { TIMED_BONUS_SECONDS } from "../../learning/timedMode";
import type { ContentLessonExercise } from "../../../storage/types";

function exercise(over: Partial<ContentLessonExercise>): ContentLessonExercise {
  return {
    id: "e",
    type: "cloze",
    prompt: "p",
    ...over,
  } as ContentLessonExercise;
}

function play(
  actions: TimedRunAction[],
  from = INITIAL_TIMED_RUN,
): TimedRunState {
  return actions.reduce(timedRunReducer, from);
}

const enter = (
  stepIndex: number,
  over: Partial<Extract<TimedRunAction, { type: "step_entered" }>> = {},
): TimedRunAction => ({
  type: "step_entered",
  stepIndex,
  enabled: true,
  baseLimitSeconds: 20,
  now: 1_000_000,
  ...over,
});

const answer = (
  stepIndex: number,
  correct: number,
  total: number,
  now = 1_004_000,
): TimedRunAction => ({
  type: "answered",
  stepIndex,
  exerciseType: "cloze",
  correct,
  total,
  now,
});

const timeOut = (stepIndex: number, limitSeconds = 20): TimedRunAction => ({
  type: "timed_out",
  stepIndex,
  exerciseType: "cloze",
  limitSeconds,
});

describe("questionLimitSeconds", () => {
  it.each([
    ["no timed exercise", null, 5, 0],
    ["cloze at normal", exercise({ type: "cloze" }), 0, 20],
    ["cloze plus the applied bonus", exercise({ type: "cloze" }), 5, 25],
    [
      "matching counts its pairs",
      exercise({ type: "matching", pairs: [{}, {}, {}] as never }),
      0,
      24,
    ],
    ["matching without pairs counts one", exercise({ type: "matching" }), 0, 8],
  ])("%s", (_name, ex, bonus, expected) => {
    expect(questionLimitSeconds(ex, "normal", bonus)).toBe(expected);
  });

  it("scales with the difficulty", () => {
    expect(
      questionLimitSeconds(exercise({ type: "cloze" }), "relaxed", 0),
    ).toBe(40);
    expect(questionLimitSeconds(exercise({ type: "cloze" }), "fast", 0)).toBe(
      14,
    );
  });
});

describe("forcedWrongTotal", () => {
  it.each([
    [
      "matching counts pairs",
      exercise({ type: "matching", pairs: [{}, {}] as never }),
      2,
    ],
    ["matching without pairs is one", exercise({ type: "matching" }), 1],
    [
      "cloze counts blanks",
      exercise({ type: "cloze", blanks: [{}, {}, {}] as never }),
      3,
    ],
    ["cloze without blanks is one", exercise({ type: "cloze" }), 1],
    ["any other type is one", exercise({ type: "free_text" }), 1],
  ])("%s", (_name, ex, expected) => {
    expect(forcedWrongTotal(ex)).toBe(expected);
  });
});

describe("timedRunReducer: step_entered", () => {
  it("starts the countdown at the base limit and the clock at now", () => {
    const run = play([enter(0)]);
    expect(run).toMatchObject({
      stepIndex: 0,
      remaining: 20,
      appliedBonus: 0,
      timedOut: false,
      stepStartedAt: 1_000_000,
    });
  });

  it("applies the carried bonus to the new question", () => {
    const run = play([enter(0), answer(0, 1, 1), enter(1)]);
    expect(run.appliedBonus).toBe(TIMED_BONUS_SECONDS);
    expect(run.remaining).toBe(20 + TIMED_BONUS_SECONDS);
  });

  it("applies no bonus outside the timed mode", () => {
    const run = play([enter(0), answer(0, 1, 1), enter(1, { enabled: false })]);
    expect(run.appliedBonus).toBe(0);
    expect(run.remaining).toBe(20);
  });

  it("a step without a countdown stays at 0, bonus or not", () => {
    const run = play([
      enter(0),
      answer(0, 1, 1),
      enter(1, { baseLimitSeconds: 0 }),
    ]);
    expect(run.remaining).toBe(0);
  });

  it("ends a running pause", () => {
    const run = play([enter(0), timeOut(0), enter(1)]);
    expect(run.timedOut).toBe(false);
  });
});

describe("timedRunReducer: tick", () => {
  it("takes one second off", () => {
    expect(play([enter(0), { type: "tick" }, { type: "tick" }]).remaining).toBe(
      18,
    );
  });

  it("never goes below 0 and keeps the same state at 0", () => {
    const atZero = play([enter(0, { baseLimitSeconds: 1 }), { type: "tick" }]);
    expect(atZero.remaining).toBe(0);
    expect(timedRunReducer(atZero, { type: "tick" })).toBe(atZero);
  });
});

describe("timedRunReducer: answered", () => {
  it.each([
    ["fully correct carries the bonus", 2, 2, TIMED_BONUS_SECONDS],
    ["partly right carries none", 1, 2, 0],
    ["wrong carries none", 0, 1, 0],
    ["an empty result carries none", 0, 0, 0],
  ])("%s", (_name, correct, total, bonus) => {
    expect(play([enter(0), answer(0, correct, total)]).carriedBonus).toBe(
      bonus,
    );
  });

  it("records the whole seconds taken, in time", () => {
    const run = play([enter(0), answer(0, 1, 1, 1_004_400)]);
    expect(run.records).toEqual([{ type: "cloze", seconds: 4, inTime: true }]);
    expect(isCaptured(run, 0)).toBe(true);
  });

  it("never records negative seconds", () => {
    const run = play([enter(0), answer(0, 1, 1, 999_000)]);
    expect(run.records[0].seconds).toBe(0);
  });

  it("changes nothing for a step already captured", () => {
    const once = play([enter(0), answer(0, 1, 1)]);
    expect(timedRunReducer(once, answer(0, 0, 1))).toBe(once);
    expect(timedRunReducer(once, timeOut(0))).toBe(once);
  });

  it("does not change the running countdown", () => {
    const run = play([enter(0), { type: "tick" }, answer(0, 1, 1)]);
    expect(run.remaining).toBe(19);
    expect(run.appliedBonus).toBe(0);
  });
});

describe("timedRunReducer: timed_out and pause_ended", () => {
  it("records the full limit as not in time, drops the bonus, starts the pause", () => {
    const run = play([enter(0), answer(0, 1, 1), enter(1), timeOut(1, 25)]);
    expect(run.timedOut).toBe(true);
    expect(run.carriedBonus).toBe(0);
    expect(run.records[1]).toEqual({
      type: "cloze",
      seconds: 25,
      inTime: false,
    });
    expect(isCaptured(run, 1)).toBe(true);
  });

  it("a second timeout of the same step changes nothing", () => {
    const once = play([enter(0), timeOut(0)]);
    expect(timedRunReducer(once, timeOut(0))).toBe(once);
  });

  it("pause_ended ends the pause and is a no-op without one", () => {
    const paused = play([enter(0), timeOut(0)]);
    expect(timedRunReducer(paused, { type: "pause_ended" }).timedOut).toBe(
      false,
    );
    const running = play([enter(0)]);
    expect(timedRunReducer(running, { type: "pause_ended" })).toBe(running);
  });

  it("does not change the state it was given", () => {
    const before = play([enter(0)]);
    const snapshot = JSON.stringify(before);
    play([timeOut(0), answer(0, 1, 1), { type: "tick" }], before);
    expect(JSON.stringify(before)).toBe(snapshot);
  });
});
