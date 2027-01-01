/**
 * The set review's "Practise mistakes" action follows the open mistakes: it is
 * disabled when the review page behind it would be empty (#4332);
 * the lessons are listed by title (#4463).
 */

import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LessonProgress } from "../../storage/types";
import type { ElementError } from "../../storage/types/learning/element-errors";

const listErrors = vi.fn();
const getLesson = vi.fn();

const PROGRESS = {
  set_id: "s1",
  lesson_filename: "01.json",
  status: "completed",
  time_spent_seconds: 60,
} as LessonProgress;

vi.mock("../../lib/learning/learnerState", () => ({
  readLearnerState: () => ({ userId: "u1" }),
}));
vi.mock("../../hooks/learning/useOtherUsersNotice", () => ({
  useOtherUsersNotice: () => [],
}));
vi.mock("../../hooks/learning/useElementLabels", () => ({
  useElementLabels: () => new Map(),
}));
vi.mock("../../hooks/ui/useI18n", () => ({
  useI18n: () => ({ t: (key: string, fallback?: string) => fallback ?? key }),
}));
vi.mock("../../storage", () => ({
  getStorage: () => ({
    elementErrors: { list: listErrors },
    lessonProgress: { list: () => Promise.resolve([PROGRESS]) },
    contentLoader: {
      listSets: () =>
        Promise.resolve({ sets: [{ id: "s1", source: "a/b", title: "S" }] }),
      getLesson,
    },
  }),
}));

import SetSummary from "./SetSummary";

function row(overrides: Partial<ElementError>): ElementError {
  return {
    id: "e1",
    user_id: "u1",
    set_id: "s1",
    lesson_id: "01.json",
    exercise_id: "x1",
    element_key: "el",
    element_type: "vocabulary",
    user_answer: "wrong",
    correct_answer: "right",
    error_count: 1,
    correct_streak: 0,
    mastered: false,
    mastered_at: null,
    last_error_at: "2026-06-10T12:00:00Z",
    last_attempt_at: "2026-06-10T12:00:00Z",
    ...overrides,
  } as ElementError;
}

async function findPractice(rows: ElementError[]) {
  listErrors.mockResolvedValue(rows);
  render(
    <MemoryRouter initialEntries={["/content/set-summary/s1"]}>
      <Routes>
        <Route path="/content/set-summary/:setId" element={<SetSummary />} />
      </Routes>
    </MemoryRouter>,
  );
  return screen.findByTestId("set-summary-practice");
}

describe("SetSummary practise action", () => {
  beforeEach(() => {
    listErrors.mockReset();
    getLesson.mockReset().mockRejectedValue(new Error("not cached"));
  });

  it.each([
    ["a set without a mistake", [row({ error_count: 0 })]],
    ["a set without a tracked element", []],
    ["a set whose mistakes are all mastered", [row({ mastered: true })]],
  ])("is disabled after %s", async (_name, rows) => {
    const practice = await findPractice(rows);
    expect(practice.tagName).toBe("BUTTON");
    expect(practice).toBeDisabled();
  });

  it("links to the review while a mistake from an earlier run is open", async () => {
    const practice = await findPractice([
      row({ correct_streak: 1 }),
      row({ id: "e2", element_key: "el2", error_count: 0 }),
    ]);
    expect(practice).toHaveAttribute("href", "/review/s1");
  });

  it("lists a lesson by its title, and by its file name when it cannot be loaded", async () => {
    getLesson.mockImplementation((_source, _set, lessonId) =>
      lessonId === "01.json"
        ? Promise.resolve({ title: "Greetings", steps: [] })
        : Promise.reject(new Error("not cached")),
    );
    await findPractice([row({}), row({ id: "e2", lesson_id: "02.json" })]);
    const lessons = screen.getByTestId("set-summary-by-lesson");
    await waitFor(() => expect(lessons).toHaveTextContent("Greetings"));
    expect(lessons).not.toHaveTextContent("01.json");
    expect(lessons).toHaveTextContent("02.json");
  });
});
