/**
 * Enter on the lesson summary with the default settings (#4360).
 *
 * The compact summary (#3124) does not render the next-steps card, so the
 * plain "Next lesson" button is the way on and Enter has to activate it. The
 * card's own Enter binding is pinned in ``NextStepSuggestions.test.tsx``.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  onNextLesson.mockClear();
  sessionErrorsMock.mockReturnValue([row("ex-s1", false)]);
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    })),
  );
});

vi.mock("../../../hooks/learning/useNextStepSuggestions", () => ({
  useNextStepSuggestions: () => ({
    loading: false,
    nextLesson: { available: false, isPaused: false },
    errorReplay: { available: false, errorCount: 0 },
    adaptiveLesson: { available: false, focusTag: null, errorCount: 0 },
    reviewSession: { available: false, dueCount: 0 },
    setComplete: false,
    primaryAction: "next",
  }),
}));

// The summary's side reads (streak, missions, ...) answer empty: this file
// pins only the fix-mistakes decision, not those surfaces.
vi.mock("../../../storage", () => ({
  getStorage: () =>
    new Proxy(
      {},
      { get: () => new Proxy({}, { get: () => vi.fn(async () => undefined) }) },
    ),
}));

const sessionErrorsMock = vi.fn();
vi.mock("../../../hooks/learning/useLessonSessionErrors", () => ({
  useLessonSessionErrors: () => sessionErrorsMock(),
}));

vi.mock("../../exercises", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  CorrectionBlock: ({ onComplete }: { onComplete: () => void }) => (
    <button type="button" data-testid="finish-drills" onClick={onComplete} />
  ),
}));

import LessonSummary from "./LessonSummary";
import { setLessonShortcutsEnabled } from "../../../lib/lesson/prefs/lessonShortcutsPref";
import { setSummarySectionEnabled } from "../../../lib/learning/summarySectionsPref";
import type {
  ContentLesson,
  ElementError,
  LessonProgress,
} from "../../../storage/types";

function exerciseStep(id: string) {
  return {
    id,
    type: "exercise",
    title: null,
    body: null,
    exercise: {
      id: `ex-${id}`,
      type: "free_text",
      prompt: "Translate",
      card_ids: [],
      accept: ["hola"],
      distractors: [],
    },
  };
}

const LESSON = {
  id: "l1",
  title: "Greetings",
  estimated_minutes: 5,
  cards: [],
  steps: [exerciseStep("s1"), exerciseStep("s2"), exerciseStep("s3")],
} as unknown as ContentLesson;

/** s1 and s2 failed in this run, s3 was right. */
function makeProgress(): LessonProgress {
  return {
    id: "p1",
    user_id: "u1",
    source: "bundled:x",
    set_id: "set1",
    lesson_filename: "01-greetings.json",
    status: "completed",
    lesson_mode: "practice",
    step_results: {
      s1: { correct: 0, total: 1, attempts: 1, user_answer: "ola" },
      s2: { correct: 0, total: 1, attempts: 1, user_answer: "hello" },
      s3: { correct: 1, total: 1, attempts: 1 },
    },
    score_correct: 1,
    score_total: 3,
    time_spent_seconds: 60,
    started_at: "2026-10-06T10:00:00Z",
    updated_at: "2026-10-06T10:01:00Z",
    completed_at: null,
    paused_at: null,
    abandoned_at: null,
  } as unknown as LessonProgress;
}

/** A live SRS row for ``exerciseId``; ``corrected`` = last answer right. */
function row(exerciseId: string, corrected: boolean): ElementError {
  return {
    id: exerciseId,
    user_id: "u1",
    set_id: "set1",
    lesson_id: "01-greetings.json",
    exercise_id: exerciseId,
    element_key: `${exerciseId}-k`,
    element_type: "vocabulary",
    user_answer: "x",
    correct_answer: "hola",
    error_count: 1,
    correct_streak: corrected ? 1 : 0,
    last_error_at: null,
    last_attempt_at: "2026-10-06T10:00:00Z",
    mastered: false,
    mastered_at: null,
    created_at: "2026-10-06T10:00:00Z",
    updated_at: "2026-10-06T10:00:00Z",
  } as ElementError;
}

const onNextLesson = vi.fn();

function renderSummary(nextLessonFilename: string | null = "02-family.json") {
  return render(
    <MemoryRouter>
      <LessonSummary
        lesson={LESSON}
        progress={makeProgress()}
        lessonMode="practice"
        nextLessonFilename={nextLessonFilename}
        userId="u1"
        setId="set1"
        setTitle="Set One"
        source="bundled:x"
        setSlug="x"
        lessonFilename="01-greetings.json"
        onNextLesson={onNextLesson}
        onRepeat={vi.fn()}
        onExit={vi.fn()}
      />
    </MemoryRouter>,
  );
}

const pressEnter = (init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(window, { key: "Enter", ...init });

describe("compact summary: Enter goes on (#4360)", () => {
  it("starts the next lesson with the default settings", () => {
    renderSummary();
    pressEnter();
    expect(onNextLesson).toHaveBeenCalledTimes(1);
  });

  it("does nothing after the last lesson of the set", () => {
    renderSummary(null);
    pressEnter();
    expect(onNextLesson).not.toHaveBeenCalled();
  });

  it("does nothing when the Enter shortcut is switched off", () => {
    setLessonShortcutsEnabled(false);
    renderSummary();
    pressEnter();
    expect(onNextLesson).not.toHaveBeenCalled();
  });

  it("ignores a held key, so the last step's Enter cannot skip the summary", () => {
    renderSummary();
    pressEnter({ repeat: true });
    expect(onNextLesson).not.toHaveBeenCalled();
  });

  it("leaves Enter to a focused button", () => {
    renderSummary();
    screen.getByTestId("lesson-summary-repeat").focus();
    pressEnter();
    expect(onNextLesson).not.toHaveBeenCalled();
  });

  it("stays on the page during the correction round and goes on after it", () => {
    renderSummary();
    fireEvent.click(screen.getByTestId("lesson-summary-fix-mistakes"));
    pressEnter();
    expect(onNextLesson).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("finish-drills"));
    pressEnter();
    expect(onNextLesson).toHaveBeenCalledTimes(1);
  });

  it("leaves Enter to the next-steps card when that is shown", () => {
    setSummarySectionEnabled("next_steps", true);
    renderSummary();
    pressEnter();
    expect(onNextLesson).not.toHaveBeenCalled();
  });
});
