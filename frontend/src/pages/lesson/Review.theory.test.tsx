/**
 * #4137 — the review page offers each step's source-lesson theory.
 *
 * Wiring proof for the review runner: ``REVIEW_POLICY.theoryLink`` reaches
 * ``RunnerStep`` through the real ``LessonRunner`` and ``RunnerContent``, so
 * a synthesised step that carries ``review_source`` shows "Re-read theory",
 * and the link opens the source lesson's theory without leaving the run.
 * ``useReviewLesson`` and ``ExerciseDispatcher`` are minimal mocks; the
 * synthesis itself is pinned in ``review-lesson.theory.test.ts``.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => {
  const theory = {
    id: "theory-rhythm",
    type: "theory" as const,
    title: "Integration als Rhythmus",
    body: "Integration heißt Fluss, nicht Fixierung.",
    exercise: null,
  };
  const step = (id: string, withTheory: boolean) => ({
    id,
    type: "exercise" as const,
    title: null,
    review_lesson_id: "03-integration.json",
    review_source: {
      lesson_title: "Lektion 3: Integration",
      theory: withTheory ? theory : null,
    },
    exercise: {
      id: id.replace("review-", "ex-"),
      type: "cloze" as const,
      prompt: "Fill in",
      card_ids: [],
      sentence: "___ beaucoup",
      blanks: [{ accept: ["merci"] }],
      distractors: [],
    },
  });
  return {
    LESSON: {
      id: "review-psychologie",
      title: "Review session",
      description: null,
      estimated_minutes: 1,
      cards: [],
      steps: [step("review-s0", true), step("review-s1", false)],
    },
    index: { value: 0 },
  };
});

vi.mock("../../hooks/lesson/modes/useReviewLesson", () => ({
  useReviewLesson: () => ({
    status: "ready",
    lesson: hoisted.LESSON,
    queue: [{ element_key: "merci", error_count: 1 }],
    currentStepIndex: hoisted.index.value,
    dueCount: 1,
    error: null,
    goNext: vi.fn(),
    goPrev: vi.fn(),
    goToStep: vi.fn(),
    recordStepAttempts: vi.fn().mockResolvedValue(undefined),
    sessionScoreCorrect: 0,
    sessionScoreTotal: 0,
    remaining: 1,
    reload: vi.fn(),
  }),
}));

vi.mock("../../components/exercises/shell/ExerciseDispatcher", async (orig) => {
  const actual =
    await orig<
      typeof import("../../components/exercises/shell/ExerciseDispatcher")
    >();
  const { forwardRef } = await import("react");
  const Mock = forwardRef<unknown, object>((_props, _ref) => (
    <div data-testid="mock-exercise" />
  ));
  Mock.displayName = "MockExerciseDispatcher";
  return { ...actual, ExerciseDispatcher: Mock };
});

import ReviewPage from "./Review";

function mount() {
  return render(
    <MemoryRouter initialEntries={["/review/psychologie"]}>
      <Routes>
        <Route path="/review/:setId" element={<ReviewPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("#4137 the review page offers the source lesson's theory", () => {
  it("shows the link on a step whose source lesson has theory and opens it in place", async () => {
    hoisted.index.value = 0;
    mount();
    fireEvent.click(await screen.findByTestId("review-theory-link"));
    const dialog = await screen.findByTestId("review-theory-dialog");
    expect(
      within(dialog).getByText("Lektion 3: Integration"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByTestId("review-theory-dialog-body"),
    ).toHaveTextContent("Integration heißt Fluss, nicht Fixierung.");
    expect(screen.getByTestId("review-step-review-s0")).toBeInTheDocument();
  });

  it("shows no link on a step whose source lesson has no theory", async () => {
    hoisted.index.value = 1;
    mount();
    await screen.findByTestId("review-step-review-s1");
    expect(screen.queryByTestId("review-theory-link")).not.toBeInTheDocument();
  });
});
