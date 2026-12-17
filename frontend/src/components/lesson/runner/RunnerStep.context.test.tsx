/**
 * #4139 - a runner step hands the run's lesson context to the exercise.
 *
 * The lesson page passes the lesson's domain and language pair to the
 * ``ExerciseDispatcher`` (``LessonStepView``); the matching renderer picks
 * its column labels from them (#149, #2392) and the dispatcher its speech
 * language. A runner step passed none, so a knowledge set's matching step in
 * review read "Term / Translation" and a language set's lost its language
 * names. Pinned here: today the dispatcher gets none of the three.
 */

import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/react";
import { createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContentLessonStep } from "../../../storage/types";
import type { ExerciseHandle } from "../../exercises";
import RunnerStep from "./RunnerStep";
import type { RunnerSource } from "./types";

const dispatcherProps = vi.fn();

vi.mock("../../exercises/shell/ExerciseDispatcher", async (orig) => {
  const actual =
    await orig<typeof import("../../exercises/shell/ExerciseDispatcher")>();
  const { forwardRef } = await import("react");
  const Mock = forwardRef<unknown, Record<string, unknown>>((props, _ref) => {
    dispatcherProps(props);
    return <div data-testid="mock-exercise" />;
  });
  Mock.displayName = "MockExerciseDispatcher";
  return { ...actual, ExerciseDispatcher: Mock };
});

const STEP: ContentLessonStep = {
  id: "review-ex-m",
  type: "exercise",
  title: null,
  exercise: {
    id: "ex-m",
    type: "matching",
    prompt: "Ordne jede Aussage dem Begriff zu.",
    card_ids: [],
    pairs: [
      { left: "Integration", right: "Fluss, nicht Fixierung" },
      { left: "Ziel", right: "Ausgewogenheit statt Maximierung" },
    ],
    distractors: [],
  },
};

function makeSource(): RunnerSource {
  return {
    status: "ready",
    error: null,
    title: "Review session",
    step: STEP,
    cards: [],
    setId: "psychologie",
    lessonId: "03-integration.json",
    runKey: "psychologie#0",
    position: { index: 0, total: 1 },
    isSummary: false,
    tallies: { correct: 0, total: 0 },
    goNext: vi.fn(),
    recordStepAttempts: vi.fn().mockResolvedValue(undefined),
  };
}

function mount(source: RunnerSource) {
  return render(
    <RunnerStep
      testIdPrefix="review"
      step={STEP}
      source={source}
      exerciseRef={createRef<ExerciseHandle>()}
      enteredReviewed={false}
      reviewedRaw={null}
      stored={undefined}
      onInteraction={vi.fn()}
      onChecked={vi.fn()}
      onScored={vi.fn()}
    />,
  );
}

function lastProps(): Record<string, unknown> {
  const calls = dispatcherProps.mock.calls;
  return calls[calls.length - 1][0] as Record<string, unknown>;
}

describe("#4139 RunnerStep passes the lesson context to the exercise", () => {
  beforeEach(() => dispatcherProps.mockClear());

  it("today hands the dispatcher no domain and no pair", () => {
    mount(makeSource());
    const props = lastProps();
    expect(props.domain).toBeUndefined();
    expect(props.sourceLanguage).toBeUndefined();
    expect(props.targetLanguage).toBeUndefined();
  });
});
