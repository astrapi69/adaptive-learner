/**
 * Tests for useTimedLesson (#1009): inert unless enabled, the per-question
 * limit, and the timeout path (records the question wrong, then
 * auto-advances after the pause). Uses fake timers for the countdown.
 */

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTimedLesson } from "./useTimedLesson";
import type { ContentLesson } from "../../../storage/types";

const LESSON: ContentLesson = {
  id: "l1",
  title: "T",
  estimated_minutes: 5,
  cards: [],
  steps: [
    {
      id: "s0",
      type: "exercise",
      exercise: {
        id: "e0",
        type: "cloze",
        prompt: "p",
        card_ids: [],
        blanks: [{ answers: ["x"] }],
        distractors: [],
      },
    },
  ],
} as unknown as ContentLesson;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

function opts(over: Record<string, unknown> = {}) {
  return {
    enabled: true,
    lesson: LESSON,
    currentStepIndex: 0,
    checked: false,
    progress: null,
    recordStepResult: vi.fn().mockResolvedValue(undefined),
    goNext: vi.fn(),
    ...over,
  };
}

describe("useTimedLesson", () => {
  it("is inert when disabled", () => {
    const { result } = renderHook(() =>
      useTimedLesson(opts({ enabled: false }) as never),
    );
    expect(result.current.limitSeconds).toBe(0);
  });

  it("computes the per-type limit when enabled (cloze = 20s)", () => {
    const { result } = renderHook(() => useTimedLesson(opts() as never));
    expect(result.current.limitSeconds).toBe(20);
    expect(result.current.remainingSeconds).toBe(20);
  });

  it("on timeout records the question wrong and auto-advances", () => {
    const o = opts();
    renderHook(() => useTimedLesson(o as never));

    // Run the full countdown (20s) → onExpire fires forced-wrong.
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(o.recordStepResult).toHaveBeenCalledWith(
      expect.objectContaining({ step_id: "s0", correct: 0, total: 1 }),
    );
    expect(o.goNext).not.toHaveBeenCalled();

    // After the 3s "time's up" pause, it auto-advances.
    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(o.goNext).toHaveBeenCalledTimes(1);
  });
});

describe("the clock of the first question", () => {
  it.each([
    ["the lesson loads after the page", { lesson: null }],
    ["the timed mode is switched on during the question", { enabled: false }],
  ])("starts with the full time when %s", (_name, before) => {
    const o = opts();
    const { result, rerender } = renderHook(
      (props: object) => useTimedLesson({ ...o, ...props } as never),
      { initialProps: before as object },
    );
    rerender({});
    expect(result.current.remainingSeconds).toBe(20);
    expect(result.current.timedOut).toBe(false);
    act(() => {
      vi.advanceTimersByTime(19_000);
    });
    expect(result.current.remainingSeconds).toBe(1);
    expect(o.recordStepResult).not.toHaveBeenCalled();
  });
});

/**
 * Behaviour pins for the #4177 reducer extraction: what the hook does
 * across steps (bonus carry, timing records, freeze on check), so moving
 * its rules into a pure module cannot change them unnoticed.
 */
function clozeStep(id: string) {
  return {
    id,
    type: "exercise",
    exercise: {
      id: `e-${id}`,
      type: "cloze",
      prompt: "p",
      card_ids: [],
      blanks: [{ answers: ["x"] }],
      distractors: [],
    },
  };
}

const RUN: ContentLesson = {
  id: "l2",
  title: "T",
  estimated_minutes: 5,
  cards: [],
  steps: [
    clozeStep("s0"),
    clozeStep("s1"),
    clozeStep("s2"),
    { id: "t3", type: "theory", content: "x" },
  ],
} as unknown as ContentLesson;

function answered(stepId: string, correct: number, total = 1) {
  return { step_results: { [stepId]: { correct, total, attempts: 1 } } };
}

function runOpts(over: Record<string, unknown> = {}) {
  return opts({ lesson: RUN, ...over });
}

/** Render the hook with props a test can change step by step. */
function renderRun(initialProps: Record<string, unknown>) {
  return renderHook(
    (p: Record<string, unknown>) => useTimedLesson(p as never),
    { initialProps },
  );
}

describe("useTimedLesson across a run (#4177 pins)", () => {
  it("counts down once a second and freezes when the answer is checked", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(result.current.remainingSeconds).toBe(15);

    rerender({ ...o, checked: true });
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(result.current.remainingSeconds).toBe(15);
    expect(o.recordStepResult).not.toHaveBeenCalled();
  });

  it("carries the bonus of a fully correct answer to the next question only", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    act(() => {
      vi.advanceTimersByTime(4_000);
    });
    rerender({ ...o, checked: true, progress: answered("s0", 1) });

    // Earned now, applied to the NEXT question: this one is unchanged.
    expect(result.current.limitSeconds).toBe(20);
    expect(result.current.bonusSeconds).toBe(0);
    expect(result.current.stats).toMatchObject({
      total: 1,
      answeredInTime: 1,
      averageSeconds: 4,
    });

    rerender({ ...o, currentStepIndex: 1, progress: answered("s0", 1) });
    expect(result.current.limitSeconds).toBe(25);
    expect(result.current.remainingSeconds).toBe(25);
    expect(result.current.bonusSeconds).toBe(5);
  });

  it("carries no bonus after a wrong or partly right answer", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    rerender({ ...o, checked: true, progress: answered("s0", 1, 2) });
    rerender({ ...o, currentStepIndex: 1, progress: answered("s0", 1, 2) });
    expect(result.current.limitSeconds).toBe(20);
    expect(result.current.bonusSeconds).toBe(0);
  });

  it("waits for the stored result before it records the answer", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    rerender({ ...o, checked: true });
    expect(result.current.stats.total).toBe(0);
    rerender({ ...o, checked: true, progress: answered("s0", 1) });
    expect(result.current.stats.total).toBe(1);
    rerender({ ...o, checked: true, progress: answered("s0", 1) });
    expect(result.current.stats.total).toBe(1);
  });

  it("a timeout shows the pause, scores wrong, drops the bonus and records the limit", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    rerender({ ...o, checked: true, progress: answered("s0", 1) });
    rerender({ ...o, currentStepIndex: 1, progress: answered("s0", 1) });
    expect(result.current.limitSeconds).toBe(25);

    act(() => {
      vi.advanceTimersByTime(25_000);
    });
    expect(result.current.timedOut).toBe(true);
    expect(result.current.remainingSeconds).toBe(0);
    expect(o.recordStepResult).toHaveBeenCalledTimes(1);
    expect(o.recordStepResult).toHaveBeenCalledWith(
      expect.objectContaining({ step_id: "s1", correct: 0, total: 1 }),
    );
    expect(result.current.stats).toMatchObject({
      total: 2,
      answeredInTime: 1,
      slowest: { seconds: 25, type: "cloze" },
    });

    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(result.current.timedOut).toBe(false);
    expect(o.goNext).toHaveBeenCalledTimes(1);

    rerender({ ...o, currentStepIndex: 2, progress: answered("s0", 1) });
    expect(result.current.limitSeconds).toBe(20);
    expect(result.current.bonusSeconds).toBe(0);
    expect(result.current.remainingSeconds).toBe(20);
  });

  it("a step change during the pause cancels the pending auto-advance", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(result.current.timedOut).toBe(true);

    rerender({ ...o, currentStepIndex: 1 });
    expect(result.current.timedOut).toBe(false);
    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(o.goNext).not.toHaveBeenCalled();
  });

  it("a theory step has no countdown and shows no bonus", () => {
    const o = runOpts();
    const { result, rerender } = renderRun(o);
    rerender({ ...o, checked: true, progress: answered("s0", 1) });
    rerender({ ...o, currentStepIndex: 3, progress: answered("s0", 1) });
    expect(result.current.limitSeconds).toBe(0);
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.bonusSeconds).toBe(0);
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(o.recordStepResult).not.toHaveBeenCalled();
  });

  it("when disabled no countdown runs and nothing is recorded", () => {
    const o = runOpts({ enabled: false });
    const { result } = renderHook(() => useTimedLesson(o as never));
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.timedOut).toBe(false);
    expect(result.current.stats.total).toBe(0);
    expect(o.recordStepResult).not.toHaveBeenCalled();
    expect(o.goNext).not.toHaveBeenCalled();
  });
});
