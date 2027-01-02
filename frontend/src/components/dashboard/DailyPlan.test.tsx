/**
 * Tests for DailyPlan (#3852).
 *
 * Pins:
 * - userId empty → renders nothing.
 * - loading → renders nothing.
 * - No candidates → empty state.
 * - In-progress lessons + due reviews are packed into the daily budget,
 *   shortest first, with overflow for what does not fit.
 * - Already-spent time reduces the budget.
 * - The next lesson of a started set is planned; a deferred set adds none.
 */

import "@testing-library/jest-dom/vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DailyPlan from "./DailyPlan";
import { lessonRoute } from "../../lib/content/browse/continue-learning";
import { storeSetStatus } from "../../lib/content/browse/lifecycle/set-status-store";
import { GAMIFICATION_PREF_KEYS } from "../../lib/gamification/gamificationPref";
import type { LessonProgress } from "../../storage/types";

const listProgressMock = vi.fn();
const getLessonMock = vi.fn();
const listLessonsMock = vi.fn();
const reviewQueueMock = vi.fn();

vi.mock("../../storage", () => ({
  getStorage: () => ({
    lessonProgress: { list: listProgressMock },
    contentLoader: { getLesson: getLessonMock, listLessons: listLessonsMock },
    elementErrors: { reviewQueue: reviewQueueMock },
  }),
}));

/** Catalog values that differ from the English fallback, so a test can
 *  tell a translated label from a hardcoded one. */
const TRANSLATED: Record<string, string> = {
  "content.continue_learning.lesson_fallback": "Lektion",
  "dashboard.daily_plan.minutes": "{n} Min",
  "dashboard.daily_plan.start": "Heutige Einheit starten",
};

vi.mock("../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (k: string, fb: string) => TRANSLATED[k] ?? fb,
    lang: "de",
  }),
}));

function progress(
  over: Partial<LessonProgress> & {
    set_id: string;
    lesson_filename: string;
    updated_at: string;
  },
): LessonProgress {
  return {
    id: `${over.set_id}#${over.lesson_filename}`,
    user_id: "u1",
    source: over.source ?? "owner/repo",
    status: "in_progress",
    step_results: {},
    score_correct: 0,
    score_total: 1,
    time_spent_seconds: 0,
    started_at: "2026-06-01T09:00:00Z",
    completed_at: null,
    paused_at: null,
    abandoned_at: null,
    ...over,
  };
}

function renderPlan(props: { userId?: string }) {
  return render(
    <MemoryRouter>
      <DailyPlan userId={props.userId ?? "u1"} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  listProgressMock.mockReset();
  getLessonMock.mockReset();
  listLessonsMock.mockReset();
  reviewQueueMock.mockReset();
  localStorage.clear();
  // The plan is off by default (#3852); every test below except the
  // switched-off one renders it switched on.
  localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled, "true");
  listProgressMock.mockResolvedValue([]);
  getLessonMock.mockResolvedValue(null);
  listLessonsMock.mockResolvedValue({
    set_id: "fr-a1",
    source: "owner/repo",
    version: null,
    lessons: [],
  });
  reviewQueueMock.mockResolvedValue([]);
});

describe("DailyPlan", () => {
  it("renders nothing when userId is empty", () => {
    renderPlan({ userId: "" });
    expect(screen.queryByTestId("daily-plan-card")).not.toBeInTheDocument();
  });

  it("shows empty state when there are no candidates", async () => {
    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(
      screen.getByText("Nothing planned for today yet."),
    ).toBeInTheDocument();
  });

  it("packs in-progress lessons into the budget", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "03.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T09:00:00Z",
      }),
    ]);
    getLessonMock
      .mockResolvedValueOnce({
        title: "Long lesson",
        estimated_minutes: 20,
        steps: [],
        cards: [],
      })
      .mockResolvedValueOnce({
        title: "Short lesson",
        estimated_minutes: 5,
        steps: [],
        cards: [],
      });
    reviewQueueMock.mockResolvedValue([]);

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(screen.getByText("Short lesson")).toBeInTheDocument();
    expect(screen.getByText("Long lesson")).toBeInTheDocument();
  });

  it("puts lessons that do not fit into overflow", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Very long lesson",
      estimated_minutes: 45,
      steps: [],
      cards: [],
    });
    reviewQueueMock.mockResolvedValue([]);

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(screen.getByText("Does not fit today")).toBeInTheDocument();
    expect(screen.getByText("Very long lesson")).toBeInTheDocument();
  });

  it("respects already-spent time", async () => {
    const today = new Date().toISOString().slice(0, 10);
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: `${today}T10:00:00Z`,
        time_spent_seconds: 1500, // 25 minutes spent today
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Lesson",
      estimated_minutes: 10,
      steps: [],
      cards: [],
    });
    reviewQueueMock.mockResolvedValue([]);

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    // Budget 30, spent 25 → 5 left → 10-minute lesson does not fit → overflow
    expect(screen.getByText("Does not fit today")).toBeInTheDocument();
  });

  it.each([
    { spent: 0, text: "0 of 30 minutes used (0%)" },
    { spent: 15, text: "15 of 30 minutes used (50%)" },
  ])(
    "counts only the minutes used, not the planned ones: $text (#4513)",
    async ({ spent, text }) => {
      listProgressMock.mockResolvedValue([
        progress({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          updated_at: new Date().toISOString(),
          time_spent_seconds: spent * 60,
        }),
      ]);
      getLessonMock.mockResolvedValue({
        title: "Lesson",
        estimated_minutes: 10,
        steps: [],
        cards: [],
      });
      reviewQueueMock.mockResolvedValue([]);

      renderPlan({});
      expect(await screen.findByText(text)).toBeInTheDocument();
      expect(screen.getByText("Today")).toBeInTheDocument();
    },
  );

  it("includes due reviews as 1-minute candidates", async () => {
    listProgressMock.mockResolvedValue([]);
    reviewQueueMock.mockResolvedValue([
      {
        id: "r1",
        user_id: "u1",
        set_id: "fr-a1",
        lesson_id: "01",
        exercise_id: "ex1",
        element_key: "greeting-cloze-1",
        element_type: "cloze",
        user_answer: "",
        correct_answer: "bonjour",
        error_count: 2,
        correct_streak: 0,
        last_error_at: null,
        last_attempt_at: "2026-06-01T09:00:00Z",
        suggested_review_at: "2026-06-01T09:00:00Z",
        overdue: true,
      },
    ]);

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(screen.getByText("greeting-cloze-1")).toBeInTheDocument();
  });

  it("labels a lesson with an opaque title with the translated fallback", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "3f2504e0-4f89-11d3-9a0c-0305e82c3301.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: null,
      estimated_minutes: 5,
      steps: [],
      cards: [],
    });

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(screen.getByText("Lektion")).toBeInTheDocument();
    expect(screen.queryByText("Lesson")).not.toBeInTheDocument();
  });

  it("shows the minutes of a planned item with the translated unit", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Short lesson",
      estimated_minutes: 5,
      steps: [],
      cards: [],
    });

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId("daily-plan-card")).toBeInTheDocument(),
    );
    expect(screen.getByText("5 Min")).toBeInTheDocument();
    expect(screen.queryByText("5 min")).not.toBeInTheDocument();
  });
});

describe("DailyPlan switch and start button (#3852)", () => {
  it("renders nothing and reads no storage while the plan is switched off", async () => {
    localStorage.removeItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled);
    renderPlan({});
    await act(async () => {});
    expect(screen.queryByTestId("daily-plan-card")).not.toBeInTheDocument();
    expect(listProgressMock).not.toHaveBeenCalled();
  });

  it("starts with the paused lesson, even when a shorter lesson is planned", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
      progress({
        set_id: "fr-a1",
        lesson_filename: "02.json",
        updated_at: "2026-06-03T09:00:00Z",
        status: "paused",
      }),
    ]);
    getLessonMock.mockImplementation(
      async (_source: string, _setId: string, filename: string) =>
        filename === "02.json"
          ? {
              title: "Paused lesson",
              estimated_minutes: 12,
              steps: [],
              cards: [],
            }
          : {
              title: "Short lesson",
              estimated_minutes: 5,
              steps: [],
              cards: [],
            },
    );

    renderPlan({});
    const start = await screen.findByRole("link", {
      name: "Heutige Einheit starten",
    });
    expect(start).toHaveAttribute(
      "href",
      lessonRoute("owner/repo", "fr-a1", "02.json"),
    );
  });

  it("starts with the first planned item when nothing is paused", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Short lesson",
      estimated_minutes: 5,
      steps: [],
      cards: [],
    });

    renderPlan({});
    const start = await screen.findByTestId("daily-plan-start");
    expect(start).toHaveAttribute(
      "href",
      lessonRoute("owner/repo", "fr-a1", "01.json"),
    );
  });

  it("shows no start button when nothing fits today", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Very long lesson",
      estimated_minutes: 45,
      steps: [],
      cards: [],
    });

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByText("Very long lesson")).toBeInTheDocument(),
    );
    expect(screen.queryByTestId("daily-plan-start")).not.toBeInTheDocument();
  });
});

describe("DailyPlan lessons from the active sets (#3852)", () => {
  it("plans the next lesson of a started set and starts with it", async () => {
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        status: "completed",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    listLessonsMock.mockResolvedValue({
      set_id: "fr-a1",
      source: "owner/repo",
      version: null,
      lessons: ["01.json", "02.json"],
    });
    getLessonMock.mockImplementation(
      async (_source: string, _setId: string, filename: string) =>
        filename === "02.json"
          ? { title: "Numbers", estimated_minutes: 8, steps: [], cards: [] }
          : null,
    );

    renderPlan({});
    await waitFor(() =>
      expect(screen.getByText("Numbers")).toBeInTheDocument(),
    );
    expect(listLessonsMock).toHaveBeenCalledWith("owner/repo", "fr-a1");
    expect(screen.getByTestId("daily-plan-start")).toHaveAttribute(
      "href",
      lessonRoute("owner/repo", "fr-a1", "02.json"),
    );
  });

  it("leaves out the lessons of a set the learner deferred", async () => {
    storeSetStatus("owner/repo", "fr-a1", "deferred");
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "02.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Deferred lesson",
      estimated_minutes: 5,
      steps: [],
      cards: [],
    });

    renderPlan({});
    await waitFor(() =>
      expect(
        screen.getByText("Nothing planned for today yet."),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByText("Deferred lesson")).not.toBeInTheDocument();
  });
});

describe("DailyPlan share of new material (#3852)", () => {
  const LESSON_PACKED = "daily-plan-packed-owner-repo-fr-a1-01-json";
  const LESSON_OVERFLOW = "daily-plan-overflow-owner-repo-fr-a1-01-json";

  beforeEach(() => {
    localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyGoalMinutes, "10");
    listProgressMock.mockResolvedValue([
      progress({
        set_id: "fr-a1",
        lesson_filename: "01.json",
        updated_at: "2026-06-03T10:00:00Z",
      }),
    ]);
    getLessonMock.mockResolvedValue({
      title: "Greetings",
      estimated_minutes: 5,
      steps: [],
      cards: [],
    });
    reviewQueueMock.mockResolvedValue(
      Array.from({ length: 10 }, (_, i) => ({
        id: `r${i}`,
        user_id: "u1",
        set_id: "fr-a1",
        lesson_id: "01",
        exercise_id: "ex1",
        element_key: `element-${i}`,
        element_type: "cloze",
        user_answer: "",
        correct_answer: "bonjour",
        error_count: 2,
        correct_streak: 0,
        last_error_at: null,
        last_attempt_at: "2026-06-01T09:00:00Z",
        suggested_review_at: "2026-06-01T09:00:00Z",
        overdue: true,
      })),
    );
  });

  it("leaves the lesson for tomorrow when reviews fill the budget automatically", async () => {
    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId(LESSON_OVERFLOW)).toBeInTheDocument(),
    );
    expect(screen.queryByTestId(LESSON_PACKED)).not.toBeInTheDocument();
  });

  it("plans the lesson when the learner gives new material half the budget", async () => {
    localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyPlanNewShare, "50");
    renderPlan({});
    await waitFor(() =>
      expect(screen.getByTestId(LESSON_PACKED)).toBeInTheDocument(),
    );
    expect(screen.queryByTestId(LESSON_OVERFLOW)).not.toBeInTheDocument();
  });
});
