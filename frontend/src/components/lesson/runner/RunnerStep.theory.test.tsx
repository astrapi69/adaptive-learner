/**
 * #4137 — the runner offers the theory of a step's source lesson.
 *
 * A review step carries ``review_source`` (the source lesson's title and its
 * related theory step). When the runner's policy allows the theory link and
 * the mode shows the recap, ``RunnerStep`` renders the lesson page's
 * "Re-read theory" link; it opens that theory in a dialog headed by the
 * source lesson's title, so the run keeps its step. A matching step gets the
 * link through the dispatcher's ``theoryLink`` prop (its top button row,
 * #2453), as on the lesson page.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRef, isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LessonModeProvider } from "../../../hooks/lesson/modes/useLessonMode";
import type { ContentLessonStep } from "../../../storage/types";
import type { ExerciseHandle } from "../../exercises";
import RunnerStep from "./RunnerStep";
import type { RunnerSource } from "./types";

const dispatcherProps = vi.fn();

vi.mock("../../exercises/shell/ExerciseDispatcher", async (orig) => {
  const actual =
    await orig<typeof import("../../exercises/shell/ExerciseDispatcher")>();
  const { forwardRef } = await import("react");
  type Props = { theoryLink?: ReactNode };
  const Mock = forwardRef<unknown, Props>((props, _ref) => {
    dispatcherProps(props);
    return <div data-testid="mock-exercise">{props.theoryLink}</div>;
  });
  Mock.displayName = "MockExerciseDispatcher";
  return { ...actual, ExerciseDispatcher: Mock };
});

const THEORY: ContentLessonStep = {
  id: "theory-rhythm",
  type: "theory",
  title: "Integration als Rhythmus",
  body: "Integration heißt Fluss, nicht Fixierung.",
  exercise: null,
};

function reviewStep(
  type: "cloze" | "matching",
  theory: ContentLessonStep | null = THEORY,
): ContentLessonStep {
  const exercise =
    type === "cloze"
      ? {
          id: "ex-a",
          type: "cloze" as const,
          prompt: "Fill in",
          card_ids: [],
          sentence: "___ beaucoup",
          blanks: [{ accept: ["merci"] }],
          distractors: [],
        }
      : {
          id: "ex-m",
          type: "matching" as const,
          prompt: "Ordne jede Aussage dem Begriff zu.",
          card_ids: [],
          pairs: [{ left: "Integration", right: "Fluss, nicht Fixierung" }],
          distractors: [],
        };
  return {
    id: `review-${exercise.id}`,
    type: "exercise",
    title: null,
    exercise,
    review_source: { lesson_title: "Lektion 3: Integration", theory },
  };
}

function makeSource(step: ContentLessonStep): RunnerSource {
  return {
    status: "ready",
    error: null,
    title: "Review session",
    step,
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

function mount(
  step: ContentLessonStep,
  theoryLink: boolean,
  mode: "practice" | "exam" = "practice",
) {
  return render(
    <LessonModeProvider mode={mode}>
      <RunnerStep
        testIdPrefix="review"
        step={step}
        source={makeSource(step)}
        exerciseRef={createRef<ExerciseHandle>()}
        enteredReviewed={false}
        reviewedRaw={null}
        stored={undefined}
        onInteraction={vi.fn()}
        onChecked={vi.fn()}
        onScored={vi.fn()}
        theoryLink={theoryLink}
      />
    </LessonModeProvider>,
  );
}

beforeEach(() => {
  dispatcherProps.mockClear();
});

describe("#4137 RunnerStep offers the source lesson's theory", () => {
  it("shows the re-read-theory link on a review step that carries a theory step", () => {
    mount(reviewStep("cloze"), true);
    expect(screen.getByTestId("review-theory-link")).toBeInTheDocument();
  });

  it("opens the theory in a dialog headed by the source lesson's title", async () => {
    mount(reviewStep("cloze"), true);
    fireEvent.click(screen.getByTestId("review-theory-link"));
    const dialog = await screen.findByTestId("review-theory-dialog");
    expect(
      within(dialog).getByText("Lektion 3: Integration"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Integration als Rhythmus"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByTestId("review-theory-dialog-body"),
    ).toHaveTextContent("Integration heißt Fluss, nicht Fixierung.");
    // The run keeps its step: the exercise stays mounted under the dialog.
    expect(screen.getByTestId("mock-exercise")).toBeInTheDocument();
  });

  it("offers no link when the policy does not allow it", () => {
    mount(reviewStep("cloze"), false);
    expect(screen.queryByTestId("review-theory-link")).not.toBeInTheDocument();
  });

  it("offers no link when the source lesson has no theory step", () => {
    mount(reviewStep("cloze", null), true);
    expect(screen.queryByTestId("review-theory-link")).not.toBeInTheDocument();
  });

  it("offers no link in a mode without the theory recap (exam)", () => {
    mount(reviewStep("cloze"), true, "exam");
    expect(screen.queryByTestId("review-theory-link")).not.toBeInTheDocument();
  });

  it("hands a matching step the link for its top button row (#2453), not the chrome", () => {
    mount(reviewStep("matching"), true);
    const passed = dispatcherProps.mock.calls.at(-1)?.[0]?.theoryLink;
    expect(isValidElement(passed)).toBe(true);
    // Rendered once, inside the (mock) matching renderer.
    expect(screen.getAllByTestId("review-theory-link")).toHaveLength(1);
    expect(
      within(screen.getByTestId("mock-exercise")).getByTestId(
        "review-theory-link",
      ),
    ).toBeInTheDocument();
  });
});
