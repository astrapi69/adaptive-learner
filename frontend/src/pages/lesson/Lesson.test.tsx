/**
 * Tests for the Lesson viewer page
 * (Phase 44 / EXP-002 / 3B — F-102 + F-103; on the LessonRunner shell since
 * EXP-052 slice 4, refs #3169).
 *
 * Pins each load state (loading / not-cached / ready /
 * summary) renders the right testid + key affordances. The
 * exercise placeholder shows when the page hits a step type
 * commits 4-6 will fill in.
 */

import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const useLessonMock = vi.fn();
const useLessonSourceMock = vi.fn();
const useLessonFlowControlMock = vi.fn();
const useLessonAutoReadMock = vi.fn();
const useLessonNavigationMock = vi.fn();
const useLessonSetContextMock = vi.fn();
const useLessonComboMock = vi.fn();
const useLessonTensionMock = vi.fn();
const useTimedLessonMock = vi.fn();
const usePlayfulModeMock = vi.fn();
const listLessonsMock = vi.fn();
const notifyErrorMock = vi.fn();

let summaryOverride: boolean | null = null;
let answerableValue = true;
let checkedValue = false;
let enteredReviewedValue = false;
let reviewedRawValue: RawAnswer | null = null;
// The flow-control mock's real setExitOpen, stashed so the mocked source's
// pauseDialog.onOpen can open the same dialog the page renders (the real
// useLessonSource wires pauseDialog to the page's flowControl instance).
let flowControlSetExitOpen: ((open: boolean) => void) | null = null;

vi.mock("../../hooks/lesson/session/useLesson", () => ({
  useLesson: () => useLessonMock(),
}));
vi.mock("../../hooks/lesson/sources", () => ({
  useLessonSource: () => useLessonSourceMock(),
}));
// Real React state for exitOpen so clicking the footer pause re-renders
// the page and opens the dialog, exactly as the real hook does.
vi.mock("../../hooks/lesson/session/useLessonFlowControl", async () => {
  const { useState } = await import("react");
  return {
    useLessonFlowControl: () => {
      const base = useLessonFlowControlMock();
      const [exitOpen, setExitOpen] = useState(false);
      flowControlSetExitOpen = setExitOpen;
      return {
        ...base,
        exitOpen,
        setExitOpen,
        handlePauseFromDialog: () => setExitOpen(true),
      };
    },
  };
});
// Real React state for answerable/checked, seeded from the module-level
// test variables: setAnswerable/setChecked trigger a re-render like the
// real hook, so the two-phase Check→Next flow works under test.
vi.mock("../../hooks/lesson/session/useLessonStepState", async () => {
  const { useRef, useState } = await import("react");
  return {
    useLessonStepState: () => {
      const [answerable, setAnswerable] = useState(answerableValue);
      const [checked, setChecked] = useState(checkedValue);
      return {
        exerciseRef: useRef(null),
        answerable,
        setAnswerable,
        checked,
        setChecked,
        enteredReviewed: enteredReviewedValue,
        reviewedRaw: reviewedRawValue,
        enterStateRef: useRef({ current: null }),
      };
    },
  };
});
vi.mock("../../hooks/lesson/audio/useLessonAutoRead", () => ({
  useLessonAutoRead: () => useLessonAutoReadMock(),
}));
vi.mock("../../hooks/lesson/session/useLessonNavigation", () => ({
  useLessonNavigation: () => useLessonNavigationMock(),
}));
vi.mock("../../hooks/lesson/session/useLessonSetContext", () => ({
  useLessonSetContext: () => useLessonSetContextMock(),
}));
vi.mock("../../hooks/lesson/useLessonCombo", () => ({
  useLessonCombo: () => useLessonComboMock(),
}));
vi.mock("../../hooks/lesson/useLessonTension", () => ({
  useLessonTension: () => useLessonTensionMock(),
}));
vi.mock("../../hooks/lesson/modes/useTimedLesson", () => ({
  useTimedLesson: () => useTimedLessonMock(),
}));
vi.mock("../../hooks/settings/usePlayfulMode", () => ({
  usePlayfulMode: () => usePlayfulModeMock(),
}));
vi.mock("../../hooks/lesson/session/useLessonWakeLock", () => ({
  useLessonWakeLock: vi.fn(),
}));
vi.mock("../../hooks/lesson/session/useLessonMotivation", () => ({
  useLessonMotivation: vi.fn(),
}));

// #1787 — the summary mark-complete failure path must toast; capture it.
vi.mock("../../utils/notify", () => ({
  notify: {
    error: (...args: unknown[]) => notifyErrorMock(...args),
    success: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

// Phase 46A — LessonPage now fetches the set's lesson list
// via getStorage().contentLoader.listLessons to compute the
// "Next lesson" button. Tests stub it to a single-lesson set
// by default; per-test overrides set a multi-lesson list when
// they want to assert the Next button surface.
vi.mock("../../storage", () => ({
  getStorage: () => ({
    contentLoader: {
      listSets: vi.fn(),
      downloadSet: vi.fn(),
      listLessons: listLessonsMock,
      getLesson: vi.fn(),
    },
  }),
}));

import LessonPage from "./Lesson";
import { setSummarySectionEnabled } from "../../lib/learning/summarySectionsPref";
import type { ContentLessonExercise, RawAnswer } from "../../storage/types";

const LESSON = {
  id: "01-greetings",
  title: "Greetings",
  description: "Basic French greetings.",
  estimated_minutes: 10,
  cards: [],
  steps: [
    {
      id: "intro",
      type: "theory" as const,
      title: "Intro",
      body: "# Welcome\n\nBasic greetings.",
    },
    {
      id: "ex-1",
      type: "exercise" as const,
      title: "Match the words",
      exercise: {
        id: "ex-1",
        type: "matching" as const,
        prompt: "Match the words.",
        card_ids: [],
        distractors: [],
      },
    },
  ],
};

const PROGRESS = {
  id: "row-1",
  user_id: "user-1",
  source: "astrapi69/adaptive-learner-content",
  set_id: "language-fr-a1",
  lesson_filename: "01-greetings.json",
  status: "in_progress" as const,
  step_results: {},
  score_correct: 0,
  score_total: 0,
  time_spent_seconds: 0,
  run_time_seconds: 0,
  started_at: "2026-05-26T00:00:00Z",
  updated_at: "2026-05-26T00:00:00Z",
  completed_at: null,
};

function renderAtPath(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/lesson/:setSlug/:setId/:filename"
          element={<LessonPage />}
        />
        <Route path="/content" element={<div data-testid="content-stub" />} />
      </Routes>
    </MemoryRouter>,
  );
}

const VALID_PATH =
  "/lesson/astrapi69--adaptive-learner-content/language-fr-a1/01-greetings.json";

beforeEach(() => {
  summaryOverride = null;
  answerableValue = true;
  checkedValue = false;
  enteredReviewedValue = false;
  reviewedRawValue = null;
  flowControlSetExitOpen = null;
  useLessonMock.mockReset();
  useLessonSourceMock.mockReset();
  useLessonFlowControlMock.mockReset();
  useLessonAutoReadMock.mockReset();
  useLessonNavigationMock.mockReset();
  useLessonSetContextMock.mockReset();
  useLessonComboMock.mockReset();
  useLessonTensionMock.mockReset();
  useTimedLessonMock.mockReset();
  usePlayfulModeMock.mockReset();
  listLessonsMock.mockReset();
  localStorage.clear();
  // Default: single-lesson set so the "Next lesson" button
  // hides. Tests that assert the button override per-test.
  listLessonsMock.mockResolvedValue({
    set_id: "language-fr-a1",
    source: "astrapi69/adaptive-learner-content",
    version: "1.0.0",
    lessons: ["01-greetings.json"],
  });

  // Default source: mirrors summaryOverride. Tests that mount an exercise
  // step override useLessonSourceMock explicitly.
  useLessonSourceMock.mockImplementation(() => {
    const isSummary = summaryOverride === true;
    const step = isSummary ? null : LESSON.steps[0];
    return {
      status: "ready",
      error: null,
      title: "Greetings",
      step,
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: isSummary ? "x#y#z-summary" : "x#y#z",
      position: isSummary ? { index: 2, total: 2 } : { index: 0, total: 2 },
      isSummary,
      tallies: { correct: 0, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: LESSON,
      lessonMode: "practice",
      pauseDialog: {
        isInProgress: true,
        onOpen: () => flowControlSetExitOpen?.(true),
        onExit: vi.fn(),
      },
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    };
  });

  // Default flow control
  useLessonFlowControlMock.mockReturnValue({
    exitOpen: false,
    setExitOpen: vi.fn(),
    isInProgress: true,
    modeLocked: false,
    showResumePrompt: false,
    resumeBlocked: null,
    handleResume: vi.fn(),
    handleStartOver: vi.fn(),
    handlePauseFromDialog: vi.fn(),
    handleAbandonFromDialog: vi.fn(),
  });

  // Step state comes from the real-state mock above, seeded by
  // answerableValue / checkedValue / enteredReviewedValue (reset here).

  // Default auto read
  useLessonAutoReadMock.mockReturnValue({
    tts: { enabled: false },
    autoRead: false,
    toggleAutoRead: vi.fn(),
    endReadAloud: vi.fn(),
    startContinuous: vi.fn(),
    isContinuous: false,
    theoryBlock: null,
    readTheoryStepAt: vi.fn(),
    continuousAvailable: false,
  });

  // Default navigation
  useLessonNavigationMock.mockReturnValue({
    precedingTheoryIndex: null,
    theoryReturnIndex: null,
    openTheoryFromExercise: vi.fn(),
    returnToExercise: vi.fn(),
  });

  // Default set context
  useLessonSetContextMock.mockReturnValue({
    nextLessonFilename: null,
    prevLessonFilename: null,
    position: null,
    setTitle: null,
    setTitlePending: false,
    setDomain: null,
    setBook: null,
    setEvaluation: null,
  });

  // Default combo
  useLessonComboMock.mockReturnValue({
    combo: { bonusEligible: 0 },
    resetCombo: vi.fn(),
  });

  // Default tension
  useLessonTensionMock.mockReturnValue({
    depleted: false,
    resetHearts: vi.fn(),
    fullHeartsRun: false,
  });

  // Default timed
  useTimedLessonMock.mockReturnValue({
    remainingSeconds: 0,
    limitSeconds: 0,
    bonusSeconds: 0,
    timedOut: false,
    stats: null,
  });

  // Default playful
  usePlayfulModeMock.mockReturnValue({});
});

function _readyWithSource(
  stepIndex: number,
  step: (typeof LESSON.steps)[number] | null,
  progressOverride = PROGRESS,
) {
  useLessonMock.mockReturnValue({
    status: "ready",
    lesson: LESSON,
    progress: progressOverride,
    currentStepIndex: stepIndex,
    error: null,
    goNext: vi.fn(),
    goPrev: vi.fn(),
    goToStep: vi.fn(),
    goToStepById: vi.fn(),
    recordStepResult: vi.fn(),
    markCompleted: vi.fn(),
    markPaused: vi.fn(),
    markAbandoned: vi.fn(),
    markResumed: vi.fn(),
    markRestarted: vi.fn(),
    autosave: vi.fn(),
    refresh: vi.fn(),
  });
  useLessonSourceMock.mockReturnValue({
    status: "ready",
    error: null,
    title: "Greetings",
    step,
    cards: [],
    setId: "language-fr-a1",
    lessonId: "astrapi69/adaptive-learner-content",
    runKey: step === null ? "x#y#z-summary" : "x#y#z",
    position:
      step === null ? { index: 2, total: 2 } : { index: stepIndex, total: 2 },
    isSummary: step === null,
    tallies: { correct: 0, total: 2 },
    goNext: vi.fn(),
    goPrev: vi.fn(),
    recordStepAttempts: vi.fn(),
    progress: null,
    lesson: LESSON,
    lessonMode: "practice",
    onPause: vi.fn(),
    onAbandon: vi.fn(),
    onResume: vi.fn(),
    onStartOver: vi.fn(),
    onCompleted: vi.fn(),
    showResumePrompt: false,
    resumeBlocked: false,
    modeLocked: false,
  });
}

describe("LessonPage: load states", () => {
  it("renders loading state", () => {
    useLessonMock.mockReturnValue({
      status: "loading",
      lesson: null,
      progress: null,
      currentStepIndex: 0,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-loading")).toBeInTheDocument();
  });

  it("renders not-cached state with link to /content", () => {
    useLessonMock.mockReturnValue({
      status: "not-cached",
      lesson: null,
      progress: null,
      currentStepIndex: 0,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-not-cached")).toBeInTheDocument();
    expect(screen.getByTestId("lesson-goto-content")).toBeInTheDocument();
  });

  it("renders error state", () => {
    useLessonMock.mockReturnValue({
      status: "error",
      lesson: null,
      progress: null,
      currentStepIndex: 0,
      error: "boom",
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-error")).toBeInTheDocument();
  });
});

describe("LessonPage: ready state rendering", () => {
  function _ready(stepIndex: number, progressOverride = PROGRESS) {
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: progressOverride,
      currentStepIndex: stepIndex,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
  }

  it("renders the theory step with its markdown body", () => {
    _readyWithSource(0, LESSON.steps[0]);
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-page")).toBeInTheDocument();
    expect(screen.getAllByTestId("lesson-step-intro")[0]).toBeInTheDocument();
    expect(screen.getAllByTestId("lesson-theory-body")[0]).toBeInTheDocument();
    expect(screen.getByTestId("lesson-theory-body")).toHaveTextContent(
      /Welcome/,
    );
  });

  // #2768 — mentor-mode Phase 2: the per-step note control renders for a
  // lesson from the user-generated source and stays absent for downloaded
  // content ("wired vs. working": the component alone existing proves
  // nothing about the page actually mounting it).
  it("mounts the mentor-note control for a user-generated lesson (#2768)", () => {
    _ready(0);
    renderAtPath("/lesson/user-generated/my-set/01-greetings.json");
    expect(screen.getByTestId("lesson-mentor-note")).toBeInTheDocument();
  });

  it("mounts no mentor-note control for a downloaded lesson (#2768)", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    expect(screen.queryByTestId("lesson-mentor-note")).toBeNull();
  });

  it("renders the matching exercise on an exercise step (commit 6)", () => {
    // The LESSON fixture's exercise has no pairs, so the
    // matching component's empty-state surfaces. That's
    // enough to pin that the dispatcher routed correctly.
    _readyWithSource(1, LESSON.steps[1]);
    renderAtPath(VALID_PATH);
    expect(screen.getAllByTestId("matching-empty")[0]).toBeInTheDocument();
  });

  // #1625 — the mode/display settings are bundled into a collapsible
  // group; it starts collapsed so the exercise sits higher on mobile,
  // while the progress indicator stays visible regardless.
  it("bundles the mode settings into a collapsed options panel by default", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    const toggle = screen.getByTestId("lesson-options-toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    // The mode toggle is mounted (state preserved) but not shown while
    // the group is collapsed.
    expect(screen.getByTestId("lesson-mode-toggle")).not.toBeVisible();
    // "Step n of m" stays visible in the collapsed state.
    expect(screen.getAllByTestId("lesson-progress-bar")[0]).toBeVisible();
  });

  it("reveals the mode controls when the options panel is expanded", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    fireEvent.click(screen.getByTestId("lesson-options-toggle"));
    expect(screen.getByTestId("lesson-options-toggle")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByTestId("lesson-mode-toggle")).toBeVisible();
    // The progress bar remains visible in the expanded state too.
    expect(screen.getAllByTestId("lesson-progress-bar")[0]).toBeVisible();
  });

  // #1942 — the progress indicator and the Options button belong in ONE
  // flex row (progress grows, Options sits beside it) instead of the
  // Options button stacking on its own line below the bar. DOM-structure
  // pin: both live under the same flex-row container.
  it("places the progress bar and options button in one flex row (#1942)", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    const row = screen.getByTestId("lesson-progress-options-row");
    const progressBar = screen.getAllByTestId("lesson-progress-bar")[0];
    const optionsPanel = screen.getByTestId("lesson-options-panel");
    // Both share the same row container...
    expect(row).toContainElement(progressBar);
    expect(row).toContainElement(optionsPanel);
    // ...and that container lays them out in a flex row.
    expect(row.className).toContain("flex");
    // The progress bar grows to take the available width so the Options
    // button sits beside it rather than under it.
    expect(progressBar.className).toContain("flex-1");
  });

  function _renderWithStep(exercise: ContentLessonExercise) {
    const lesson = {
      ...LESSON,
      steps: [
        {
          id: exercise.id,
          type: "exercise" as const,
          exercise,
        },
      ],
    };
    const step = lesson.steps[0];
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson,
      progress: PROGRESS,
      currentStepIndex: 0,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: lesson.title,
      step,
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 0, total: 1 },
      isSummary: false,
      tallies: { correct: 0, total: 1 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    renderAtPath(VALID_PATH);
  }

  it("dispatcher routes picture_choice to the picture component", () => {
    _renderWithStep({
      id: "ex-pic",
      type: "picture_choice",
      prompt: "Pick the cat.",
      card_ids: [],
      images: [
        { src: "a.png", label: "Cat", is_correct: "true" },
        { src: "b.png", label: "Dog" },
      ],
      distractors: [],
    });
    expect(screen.getAllByTestId("picture-exercise")[0]).toBeInTheDocument();
  });

  it("dispatcher routes free_text to the free-text component (Phase 45)", () => {
    _renderWithStep({
      id: "ex-free",
      type: "free_text",
      prompt: "How do you say 'thanks' in French?",
      card_ids: [],
      accept: ["Merci"],
      distractors: [],
    });
    expect(screen.getAllByTestId("free-text-exercise")[0]).toBeInTheDocument();
    // Placeholder must NOT also fire — exclusive routing.
    expect(
      screen.queryByTestId("lesson-exercise-placeholder-free_text"),
    ).not.toBeInTheDocument();
  });

  it("dispatcher routes word_tiles to the word-tiles component (Phase 45)", () => {
    _renderWithStep({
      id: "ex-tiles",
      type: "word_tiles",
      prompt: "Arrange the words.",
      card_ids: [],
      tiles: ["Au", "revoir"],
      distractors: [],
    });
    expect(screen.getAllByTestId("word-tiles-exercise")[0]).toBeInTheDocument();
    expect(
      screen.queryByTestId("lesson-exercise-placeholder-word_tiles"),
    ).not.toBeInTheDocument();
  });

  it("renders the coming-soon placeholder for unknown future types", () => {
    // Defensive regression-pin: if a future schema_version
    // ships a new ExerciseType and a lesson lands in the
    // cache before its renderer exists, the placeholder
    // must fire so the user can skip the step. v1.35.0
    // shipped cloze (Phase 52D), so we simulate a still-
    // future "ordering" type by casting the runtime string;
    // TypeScript's compile-time union doesn't include it.
    _renderWithStep({
      id: "ex-future",
      type: "ordering" as unknown as ContentLessonExercise["type"],
      prompt: "Put these words in order.",
      card_ids: [],
      distractors: [],
    });
    expect(
      screen.getAllByTestId("lesson-exercise-placeholder-ordering")[0],
    ).toBeInTheDocument();
  });

  it("records a step result when the matching exercise completes", async () => {
    const recordStepResult = vi.fn().mockResolvedValue(undefined);
    const lessonWithPairs = {
      ...LESSON,
      steps: [
        LESSON.steps[0],
        {
          ...LESSON.steps[1],
          exercise: {
            ...LESSON.steps[1].exercise!,
            pairs: [{ left: "A", right: "1" }],
          },
        },
      ],
    };
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: lessonWithPairs,
      progress: PROGRESS,
      currentStepIndex: 1,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult,
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: lessonWithPairs.title,
      step: lessonWithPairs.steps[1],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 1, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: lessonWithPairs,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    answerableValue = false;
    renderAtPath(VALID_PATH);
    // BUG P1 — the exercise no longer carries its own submit
    // button in the Lesson (controlled) flow; the shared
    // "Prüfen" button drives evaluation. It is disabled until
    // the answer is checkable, then grades on click.
    expect(screen.queryByTestId("matching-submit")).toBeNull();
    const checkBtn = screen.getByTestId("lesson-check");
    expect(checkBtn).toBeDisabled();
    fireEvent.click(screen.getByTestId("matching-left-0"));
    fireEvent.click(screen.getByTestId("matching-right-0"));
    await waitFor(() => expect(checkBtn).not.toBeDisabled());
    fireEvent.click(checkBtn);
    await waitFor(() => {
      // #167 bug 1 — recordStepResult now carries a readable
      // user_answer for matching: the learner's pairings as
      // "left -> right" (reconstructed from the raw answer).
      expect(recordStepResult).toHaveBeenCalledWith({
        step_id: "ex-1",
        correct: 1,
        total: 1,
        user_answer: "A -> 1",
        // BUG P1 / Problem 2 — the raw answer is persisted
        // so a revisit can re-render the locked visual.
        raw_answer: { kind: "matching", matches: [[0, 0]] },
        // #594 Hint Economy — no hint revealed in this run.
        hint_used: false,
      });
    });
    // After grading, the button advances (Problem 1 phase 2).
    await waitFor(() =>
      expect(screen.getByTestId("lesson-next")).toBeInTheDocument(),
    );
  });

  it("revisiting a completed exercise step renders it locked + Weiter (Problem 2)", () => {
    const lessonWithPairs = {
      ...LESSON,
      steps: [
        LESSON.steps[0],
        {
          ...LESSON.steps[1],
          exercise: {
            ...LESSON.steps[1].exercise!,
            pairs: [
              { left: "A", right: "1" },
              { left: "B", right: "2" },
            ],
          },
        },
      ],
    };
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: lessonWithPairs,
      progress: {
        ...PROGRESS,
        step_results: {
          "ex-1": {
            correct: 2,
            total: 2,
            attempts: 1,
            completed_at: "2026-05-26T00:00:00Z",
            raw_answer: {
              kind: "matching",
              matches: [
                [0, 0],
                [1, 1],
              ],
            },
          },
        },
      },
      currentStepIndex: 1,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: lessonWithPairs.title,
      step: lessonWithPairs.steps[1],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 1, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: lessonWithPairs,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    answerableValue = false;
    checkedValue = true;
    enteredReviewedValue = true;
    // The real hook reconstructs reviewedRaw from the persisted row;
    // the seeded mock carries the same raw answer for the locked visual.
    reviewedRawValue = {
      kind: "matching",
      matches: [
        [0, 0],
        [1, 1],
      ],
    };
    renderAtPath(VALID_PATH);
    // The completed step renders its locked result, not a
    // fresh, re-answerable exercise.
    expect(screen.getByTestId("matching-result")).toHaveAttribute(
      "data-result",
      "correct",
    );
    // The button skips the "Check" phase and advances directly.
    expect(screen.queryByTestId("lesson-check")).toBeNull();
    expect(screen.getByTestId("lesson-next")).toBeInTheDocument();
  });

  it("legacy completed step (no raw_answer) shows the fallback panel", () => {
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: {
        ...PROGRESS,
        step_results: {
          "ex-1": {
            correct: 1,
            total: 1,
            attempts: 1,
            completed_at: "2026-05-26T00:00:00Z",
          },
        },
      },
      currentStepIndex: 1,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: "Greetings",
      step: LESSON.steps[1],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 1, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: LESSON,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    answerableValue = false;
    checkedValue = true;
    enteredReviewedValue = true;
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-reviewed-fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("lesson-check")).toBeNull();
    expect(screen.getByTestId("lesson-next")).toBeInTheDocument();
  });

  it("shows exactly one favorite toggle on the summary — no duplicate (#1648)", () => {
    // A learner id is required for LessonFavoriteToggle to render at all,
    // and the favorites row is off in the compact default (#3124).
    localStorage.setItem("adaptive-learner.user_id", "user-1");
    setSummarySectionEnabled("favorite", true);
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 3, score_total: 4 });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-summary")).toBeInTheDocument();
    // Only the labelled summary-favorite row remains; the isolated
    // top-right star is gone.
    expect(screen.getAllByTestId("lesson-favorite-toggle")).toHaveLength(1);
    expect(screen.getByTestId("lesson-summary-favorite")).toBeInTheDocument();
  });

  it("renders the summary view at index past last step", () => {
    summaryOverride = true;
    _ready(2, {
      ...PROGRESS,
      score_correct: 3,
      score_total: 4,
      time_spent_seconds: 180,
      // #3747 - the summary shows the run's time; both stores emit it.
      run_time_seconds: 180,
    });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-summary")).toBeInTheDocument();
    expect(screen.getByTestId("lesson-summary-score")).toHaveTextContent(
      "3 / 4",
    );
    expect(screen.getByTestId("lesson-summary-time")).toHaveTextContent(/3/);
  });

  it("summary surfaces 2 stars at the 75% boundary", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 3, score_total: 4 });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-summary")).toHaveAttribute(
      "data-stars",
      "2",
    );
    expect(screen.getByTestId("lesson-summary-star-1")).toHaveAttribute(
      "data-earned",
      "true",
    );
    expect(screen.getByTestId("lesson-summary-star-2")).toHaveAttribute(
      "data-earned",
      "true",
    );
    expect(screen.getByTestId("lesson-summary-star-3")).toHaveAttribute(
      "data-earned",
      "false",
    );
  });

  it("summary surfaces 3 stars + the celebration class at 100%", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 4, score_total: 4 });
    renderAtPath(VALID_PATH);
    const summary = screen.getByTestId("lesson-summary");
    expect(summary).toHaveAttribute("data-stars", "3");
    expect(summary.className).toContain("is-celebrating");
  });

  it("summary fires confetti + a celebration message on a perfect run", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 4, score_total: 4 });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("confetti")).toBeInTheDocument();
    const message = screen.getByTestId("lesson-summary-message");
    expect(message).toHaveAttribute("data-stars", "3");
    expect(message.textContent?.trim().length).toBeGreaterThan(0);
  });

  it("summary shows no confetti below 3 stars but still shows a message", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 1, score_total: 4 });
    renderAtPath(VALID_PATH);
    expect(screen.queryByTestId("confetti")).not.toBeInTheDocument();
    const message = screen.getByTestId("lesson-summary-message");
    expect(message).toHaveAttribute("data-stars", "0");
    expect(message.textContent?.trim().length).toBeGreaterThan(0);
  });

  it("summary surfaces 0 stars below 50% (no celebration)", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 1, score_total: 4 });
    renderAtPath(VALID_PATH);
    const summary = screen.getByTestId("lesson-summary");
    expect(summary).toHaveAttribute("data-stars", "0");
    expect(summary.className).not.toContain("is-celebrating");
    for (const n of [1, 2, 3]) {
      expect(screen.getByTestId(`lesson-summary-star-${n}`)).toHaveAttribute(
        "data-earned",
        "false",
      );
    }
  });

  it("summary renders the score bar with the right ARIA progressbar value", () => {
    summaryOverride = true;
    _ready(2, { ...PROGRESS, score_correct: 3, score_total: 4 });
    renderAtPath(VALID_PATH);
    const bar = screen.getByTestId("lesson-summary-score-bar");
    expect(bar).toHaveAttribute("aria-valuenow", "75");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("summary renders the per-exercise breakdown row for each exercise step", () => {
    // The answers overview is off in the compact default (#3124).
    setSummarySectionEnabled("answers", true);
    summaryOverride = true;
    _ready(2, {
      ...PROGRESS,
      score_correct: 1,
      score_total: 1,
      step_results: {
        "ex-1": {
          correct: 1,
          total: 1,
          attempts: 1,
          completed_at: "2026-05-27T00:01:00Z",
        },
      },
    });
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-summary-breakdown")).toBeInTheDocument();
    const row = screen.getByTestId("lesson-summary-breakdown-ex-1");
    expect(row).toHaveAttribute("data-status", "correct");
    expect(row).toHaveTextContent(/1\s*\/\s*1/);
  });

  it("breakdown row reveals the canonical answer when an exercise was wrong", () => {
    setSummarySectionEnabled("answers", true);
    summaryOverride = true;
    const lessonWithPairs = {
      ...LESSON,
      steps: [
        LESSON.steps[0],
        {
          ...LESSON.steps[1],
          exercise: {
            ...LESSON.steps[1].exercise!,
            pairs: [
              { left: "Bonjour", right: "Hello" },
              { left: "Merci", right: "Thanks" },
            ],
          },
        },
      ],
    };
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: lessonWithPairs,
      progress: {
        ...PROGRESS,
        score_correct: 1,
        score_total: 2,
        step_results: {
          "ex-1": {
            correct: 1,
            total: 2,
            attempts: 1,
            completed_at: "2026-05-27T00:01:00Z",
          },
        },
      },
      currentStepIndex: 2,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: "Greetings",
      step: null,
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 2, total: 2 },
      isSummary: true,
      tallies: { correct: 1, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: lessonWithPairs,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    renderAtPath(VALID_PATH);
    const row = screen.getByTestId("lesson-summary-breakdown-ex-1");
    expect(row).toHaveAttribute("data-status", "wrong");
    expect(row).toHaveTextContent(/Bonjour/);
    expect(row).toHaveTextContent(/Hello/);
  });

  it("breakdown row marks unattempted exercise steps as such", () => {
    setSummarySectionEnabled("answers", true);
    summaryOverride = true;
    _ready(2, {
      ...PROGRESS,
      // No step_results entry for ex-1 → unattempted.
      step_results: {},
    });
    renderAtPath(VALID_PATH);
    const row = screen.getByTestId("lesson-summary-breakdown-ex-1");
    expect(row).toHaveAttribute("data-status", "unattempted");
  });

  it("Practice again restarts the row then returns to step 0 (#983)", async () => {
    const goToStep = vi.fn();
    const markRestarted = vi.fn().mockResolvedValue(undefined);
    summaryOverride = true;
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: PROGRESS,
      currentStepIndex: 2,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep,
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      autosave: vi.fn(),
      markRestarted,
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    fireEvent.click(screen.getByTestId("lesson-summary-repeat"));
    // #983 — restart FIRST (clears the run so the next completion counts
    // as a fresh attempt), then jump back to the first step.
    expect(markRestarted).toHaveBeenCalled();
    await waitFor(() => expect(goToStep).toHaveBeenCalledWith(0));
  });

  it("Next lesson button hides when the set has only this lesson", async () => {
    // Default listLessonsMock returns a single-lesson set.
    summaryOverride = true;
    _ready(2);
    renderAtPath(VALID_PATH);
    // listLessons resolves asynchronously; verify the absence
    // after a microtask tick.
    await waitFor(() => {
      expect(listLessonsMock).toHaveBeenCalled();
    });
    expect(screen.queryByTestId("lesson-summary-next")).not.toBeInTheDocument();
  });

  it("Next lesson surfaces in the smart card when the set has a successor", async () => {
    // The smart cards are off in the compact default (#3124).
    setSummarySectionEnabled("next_steps", true);
    listLessonsMock.mockResolvedValue({
      set_id: "language-fr-a1",
      source: "astrapi69/adaptive-learner-content",
      version: "1.0.0",
      lessons: ["01-greetings.json", "02-numbers.json"],
    });
    summaryOverride = true;
    _ready(2);
    renderAtPath(VALID_PATH);
    // Phase 64 — the next-lesson action now lives inside the
    // NextStepSuggestions card as a router Link to the
    // successor; the standalone fallback button stays hidden.
    const cta = await screen.findByTestId("next-step-cta-next");
    expect(cta).toBeInTheDocument();
    expect(cta.getAttribute("href")).toContain("02-numbers.json");
    expect(screen.queryByTestId("lesson-summary-next")).not.toBeInTheDocument();
  });

  it("disables Previous on step 0", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-prev")).toBeDisabled();
  });

  it("Next button reads 'Finish' on the last step", async () => {
    _readyWithSource(1, LESSON.steps[1]);
    renderAtPath(VALID_PATH);
    // The last step is an exercise, so the shared button
    // starts in the "Check" phase; once graded it advances
    // and reads "Finish". The real-state step mock flips
    // checked through the exercise's onChecked on submit.
    const checkBtn = await screen.findByTestId("lesson-check");
    await waitFor(() => expect(checkBtn).not.toBeDisabled());
    fireEvent.click(checkBtn);
    const nextBtn = await screen.findByTestId("lesson-next");
    expect(nextBtn).toHaveTextContent(/Finish/i);
  });

  it("calls goNext when Next is clicked", () => {
    const goNext = vi.fn();
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: PROGRESS,
      currentStepIndex: 0,
      error: null,
      goNext,
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: "Greetings",
      step: LESSON.steps[0],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 0, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      // The real adapter maps goNext straight from useLesson.
      goNext,
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: LESSON,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    // Step 0 is theory: the footer shows Next alone (no Check phase).
    renderAtPath(VALID_PATH);
    act(() => {
      fireEvent.click(screen.getByTestId("lesson-next"));
    });
    expect(goNext).toHaveBeenCalled();
  });

  it("reaching the summary calls markCompleted without a click (#3792)", async () => {
    // #1787 — an anonymous run is skipped, so the test needs a learner in
    // localStorage (read at mount).
    localStorage.setItem("adaptive-learner.user_id", "user-1");
    summaryOverride = true;
    const markCompleted = vi.fn().mockResolvedValue(undefined);
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: PROGRESS,
      currentStepIndex: 2,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted,
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    await waitFor(() => {
      expect(markCompleted).toHaveBeenCalled();
    });
  });

  it("a failed completion on the summary surfaces a toast (#1787, #3792)", async () => {
    localStorage.setItem("adaptive-learner.user_id", "user-1");
    notifyErrorMock.mockReset();
    summaryOverride = true;
    const markCompleted = vi
      .fn()
      .mockRejectedValue(new Error("IndexedDB write failed"));
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: PROGRESS,
      currentStepIndex: 2,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted,
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    renderAtPath(VALID_PATH);
    await waitFor(() => {
      expect(markCompleted).toHaveBeenCalled();
      expect(notifyErrorMock).toHaveBeenCalledTimes(1);
    });
    // The reason travels with the toast (report dialog, dev mode), never
    // in the production text (#1787, #3374).
    expect(notifyErrorMock.mock.calls[0][1]).toMatchObject({
      error: { message: expect.stringMatching(/IndexedDB write failed/) },
    });
  });
});

// ---------------------------------------------------------------------------
// BUG P1 — single two-phase button per exercise step.
//
// Regression-pin: the Lesson (controlled) flow must render EXACTLY ONE
// flow button — the shared two-phase "Prüfen" → "Weiter" button — and
// NONE of the exercise renderers may surface their own internal submit
// ("Antwort prüfen") button. This pins all 5 exercise types through the
// real ExerciseDispatcher + real renderers (only useLesson + getStorage
// are mocked), so a future renderer that forgets the `!controlled` gate
// fails loudly here.
// ---------------------------------------------------------------------------
describe("BUG P1: exactly one two-phase button, no internal submit", () => {
  const INTERNAL_SUBMIT_TESTIDS = [
    "matching-submit",
    "picture-submit",
    "free-text-submit",
    "word-tiles-submit",
    "cloze-submit",
  ];

  function _mountExercise(exercise: ContentLessonExercise) {
    const lesson = {
      ...LESSON,
      steps: [{ id: exercise.id, type: "exercise" as const, exercise }],
    };
    const step = lesson.steps[0];
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson,
      progress: PROGRESS,
      currentStepIndex: 0,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn().mockResolvedValue(undefined),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: lesson.title,
      step,
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 0, total: 1 },
      isSummary: false,
      tallies: { correct: 0, total: 1 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    // The real-state step mock seeds answerable from answerableValue:
    // before answering, the shared Check button is disabled.
    answerableValue = false;
    renderAtPath(VALID_PATH);
  }

  const CASES: Array<{ name: string; exercise: ContentLessonExercise }> = [
    {
      name: "matching",
      exercise: {
        id: "ex-m",
        type: "matching",
        prompt: "Match.",
        card_ids: [],
        pairs: [{ left: "A", right: "1" }],
        distractors: [],
      },
    },
    {
      name: "picture_choice",
      exercise: {
        id: "ex-p",
        type: "picture_choice",
        prompt: "Pick.",
        card_ids: [],
        images: [
          { src: "a.svg", label: "Apple", is_correct: "true" },
          { src: "b.svg", label: "Banana" },
        ],
        distractors: [],
      },
    },
    {
      name: "free_text",
      exercise: {
        id: "ex-f",
        type: "free_text",
        prompt: "Translate.",
        card_ids: [],
        accept: ["hola"],
        distractors: [],
      },
    },
    {
      name: "word_tiles",
      exercise: {
        id: "ex-w",
        type: "word_tiles",
        prompt: "Order.",
        card_ids: [],
        tiles: ["yo", "hablo"],
        distractors: [],
      },
    },
    {
      name: "cloze",
      exercise: {
        id: "ex-c",
        type: "cloze",
        prompt: "Fill.",
        card_ids: [],
        sentence: "Yo ___ español.",
        blanks: [{ accept: ["hablo"] }],
        cloze_mode: "type",
        distractors: [],
      },
    },
  ];

  for (const { name, exercise } of CASES) {
    it(`${name}: renders no internal submit button (controlled)`, () => {
      _mountExercise(exercise);
      for (const testid of INTERNAL_SUBMIT_TESTIDS) {
        expect(screen.queryByTestId(testid)).toBeNull();
      }
    });

    it(`${name}: shows exactly one flow button, in the disabled "Check" phase before answering`, () => {
      _mountExercise(exercise);
      // The shared two-phase button is in the "Check" phase…
      const checkBtn = screen.getByTestId("lesson-check");
      expect(checkBtn).toBeInTheDocument();
      // …disabled until the answer is checkable…
      expect(checkBtn).toBeDisabled();
      // …and the "Next" phase of the SAME button is not yet present.
      expect(screen.queryByTestId("lesson-next")).toBeNull();
      // No internal submit button competes with it.
      for (const testid of INTERNAL_SUBMIT_TESTIDS) {
        expect(screen.queryByTestId(testid)).toBeNull();
      }
    });
  }

  it("free_text: the one button advances to the 'Weiter' phase after a check", async () => {
    const lesson = {
      ...LESSON,
      steps: [
        {
          id: "ex-f",
          type: "exercise" as const,
          exercise: {
            id: "ex-f",
            type: "free_text",
            prompt: "Translate.",
            card_ids: [],
            accept: ["hola"],
            distractors: [],
          },
        },
      ],
    };
    const step = lesson.steps[0];
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson,
      progress: PROGRESS,
      currentStepIndex: 0,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn().mockResolvedValue(undefined),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: lesson.title,
      step,
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 0, total: 1 },
      isSummary: false,
      tallies: { correct: 0, total: 1 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson,
      lessonMode: "practice",
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    answerableValue = false;
    renderAtPath(VALID_PATH);
    // Phase 1 — disabled "Check"; no internal submit, no "Next".
    const checkBtn = screen.getByTestId("lesson-check");
    expect(checkBtn).toBeDisabled();
    expect(screen.queryByTestId("free-text-submit")).toBeNull();
    // Answer → the single button enables.
    fireEvent.change(screen.getByTestId("free-text-input"), {
      target: { value: "hola" },
    });
    await waitFor(() => expect(checkBtn).not.toBeDisabled());
    // Click "Check" → the SAME button slot flips to "Next" ("Weiter").
    fireEvent.click(checkBtn);
    await waitFor(() =>
      expect(screen.getByTestId("lesson-next")).toBeInTheDocument(),
    );
    // The "Check" phase is gone (one button, two phases — never both).
    expect(screen.queryByTestId("lesson-check")).toBeNull();
    // Still no internal submit button.
    expect(screen.queryByTestId("free-text-submit")).toBeNull();
  });
});

describe("LessonPage: exam mode on the runner shell (slice 4, #1007 Phase 2)", () => {
  it("exam renders ONE submit-and-advance button, forward-only, and it submits + advances", () => {
    localStorage.setItem("adaptive-learner.lesson.default_mode", "exam");
    const goNext = vi.fn();
    _readyWithSource(1, LESSON.steps[1]);
    // The adapter normalises the exam choice onto the source; the mock
    // mirrors it (delayedFeedback + the learner's mode for the provider).
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: "Greetings",
      step: LESSON.steps[1],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: 1, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      goNext,
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: LESSON,
      lessonMode: "exam",
      delayedFeedback: true,
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
    renderAtPath(VALID_PATH);
    // One forward button, no Check phase and no Previous (exam is
    // forward-only); the source's delayedFeedback drives the shell.
    expect(screen.queryByTestId("lesson-check")).toBeNull();
    expect(screen.queryByTestId("lesson-prev")).toBeNull();
    const next = screen.getByTestId("lesson-next");
    // answerableValue seeds true: the exam button is enabled.
    fireEvent.click(next);
    // Submit-and-advance: the exercise grades AND the run advances in
    // one click (the per-question feedback never paints).
    expect(goNext).toHaveBeenCalled();
  });
});

describe("LessonPage: button icons + 'Lektion pausieren' rename", () => {
  function _ready(stepIndex: number) {
    useLessonMock.mockReturnValue({
      status: "ready",
      lesson: LESSON,
      progress: PROGRESS,
      currentStepIndex: stepIndex,
      error: null,
      goNext: vi.fn(),
      goPrev: vi.fn(),
      goToStep: vi.fn(),
      goToStepById: vi.fn(),
      recordStepResult: vi.fn(),
      markCompleted: vi.fn(),
      markPaused: vi.fn(),
      markAbandoned: vi.fn(),
      markResumed: vi.fn(),
      markRestarted: vi.fn(),
      autosave: vi.fn(),
      refresh: vi.fn(),
    });
    useLessonSourceMock.mockReturnValue({
      status: "ready",
      error: null,
      title: "Greetings",
      step: LESSON.steps[stepIndex],
      cards: [],
      setId: "language-fr-a1",
      lessonId: "astrapi69/adaptive-learner-content",
      runKey: "x#y#z",
      position: { index: stepIndex, total: 2 },
      isSummary: false,
      tallies: { correct: 0, total: 2 },
      goNext: vi.fn(),
      goPrev: vi.fn(),
      recordStepAttempts: vi.fn(),
      progress: null,
      lesson: LESSON,
      lessonMode: "practice",
      pauseDialog: {
        isInProgress: true,
        onOpen: () => flowControlSetExitOpen?.(true),
        onExit: vi.fn(),
      },
      onPause: vi.fn(),
      onAbandon: vi.fn(),
      onResume: vi.fn(),
      onStartOver: vi.fn(),
      onCompleted: vi.fn(),
      showResumePrompt: false,
      resumeBlocked: false,
      modeLocked: false,
    });
  }

  it("the pause control lives in the footer, icon-only, labelled 'Pause lesson' (#1642)", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    // Moved out of the header.
    expect(screen.queryByTestId("lesson-back-btn")).toBeNull();
    const pause = screen.getByTestId("lesson-pause-btn");
    expect(pause).toHaveAttribute("aria-label", "Pause lesson");
    // Icon-only in the footer — no visible text label, icon present.
    expect(pause).not.toHaveTextContent("Pause");
    expect(pause.querySelector("svg")).not.toBeNull();
    // 44px touch target via shadcn Button size="icon" (size-11).
    expect(pause).toHaveClass("size-11");
  });

  it("clicking the footer pause opens the exit dialog (unchanged Phase 63 behavior)", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    expect(screen.queryByTestId("lesson-exit-dialog")).toBeNull();
    // The footer pause goes through the source's pauseDialog.onOpen,
    // which the default mock wires to the flow control's real setExitOpen.
    fireEvent.click(screen.getByTestId("lesson-pause-btn"));
    expect(screen.getByTestId("lesson-exit-dialog")).toBeInTheDocument();
  });

  it("the Previous button is icon-only on mobile (label hidden) with a 44px target", () => {
    _ready(0);
    renderAtPath(VALID_PATH);
    const prev = screen.getByTestId("lesson-prev");
    expect(prev).toHaveAttribute("aria-label", "Previous");
    // 44px touch target now via shadcn Button (min-h-11 = 44px).
    expect(prev).toHaveClass("min-h-11");
    expect(prev).toHaveClass("min-w-[44px]");
    expect(prev.querySelector("span.hidden.md\\:inline")).toHaveTextContent(
      "Previous",
    );
    // The icon is always present (the affordance on mobile).
    expect(prev.querySelector("svg")).not.toBeNull();
  });

  it("the Check button always keeps its text label plus an icon", () => {
    _ready(1); // exercise step, not yet checked -> Check button shows
    renderAtPath(VALID_PATH);
    const check = screen.getByTestId("lesson-check");
    expect(check).toHaveTextContent("Check");
    expect(check.querySelector("svg")).not.toBeNull();
    // 44px touch target now via shadcn Button (min-h-11 = 44px).
    expect(check).toHaveClass("min-h-11");
  });
});

describe("LessonPage: theory opened from an exercise (#4168)", () => {
  /** The theory step intro as a ready source whose goNext is a spy. */
  function theorySourceWithSpy() {
    _readyWithSource(0, LESSON.steps[0]);
    const base = (
      useLessonSourceMock.getMockImplementation() as () => object
    )();
    const goNext = vi.fn();
    useLessonSourceMock.mockReturnValue({ ...base, goNext });
    return goNext;
  }

  /** The learner followed "Re-read theory" on exercise ex-1 (index 1) and
   *  now reads the theory step intro (index 0): the navigation remembers
   *  index 1 as the way back. */
  function readTheoryFromExercise() {
    const goNext = theorySourceWithSpy();
    const returnToExercise = vi.fn();
    useLessonNavigationMock.mockReturnValue({
      precedingTheoryIndex: null,
      theoryReturnIndex: 1,
      openTheoryFromExercise: vi.fn(),
      returnToExercise,
    });
    return { goNext, returnToExercise };
  }

  it("the footer forward button returns to the exercise, like the top button", () => {
    const { goNext, returnToExercise } = readTheoryFromExercise();
    renderAtPath(VALID_PATH);
    fireEvent.click(screen.getByTestId("lesson-next"));
    expect(returnToExercise).toHaveBeenCalledTimes(1);
    expect(goNext).not.toHaveBeenCalled();
  });

  it("the footer forward button says where it leads", () => {
    readTheoryFromExercise();
    renderAtPath(VALID_PATH);
    expect(screen.getByTestId("lesson-next")).toHaveTextContent(
      "Back to exercise",
    );
  });

  it("a theory step reached by plain navigation keeps the ordinary Next", () => {
    const goNext = theorySourceWithSpy();
    renderAtPath(VALID_PATH);
    fireEvent.click(screen.getByTestId("lesson-next"));
    expect(goNext).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("lesson-next")).toHaveTextContent("Next");
  });
});
