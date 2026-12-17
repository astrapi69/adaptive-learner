/**
 * #4139 - the endless stream reports its set's lesson context.
 *
 * Endless practice plays exercises from every lesson of a set as one stream
 * and builds no lesson of its own. The exercise renderers still need the
 * set's domain and language pair (matching column labels, speech language),
 * so the hook reports them from the lessons it loaded.
 */

import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ContentLesson } from "../../../storage/types";

const hoisted = vi.hoisted(() => ({
  lessons: {} as Record<string, unknown>,
}));

vi.mock("../../../lib/learning/learnerState", () => ({
  readLearnerState: () => ({ userId: "user-1" }),
}));

vi.mock("../../../storage", () => ({
  getStorage: () => ({
    elementErrors: {
      list: vi.fn().mockResolvedValue([]),
      recordBulk: vi.fn().mockResolvedValue([]),
    },
    contentLoader: {
      listSets: vi
        .fn()
        .mockResolvedValue({ sets: [{ id: "set-1", source: "repo" }] }),
      listLessons: vi.fn().mockImplementation(async () => ({
        lessons: Object.keys(hoisted.lessons),
      })),
      getLesson: vi
        .fn()
        .mockImplementation(
          async (_s: string, _set: string, file: string) =>
            hoisted.lessons[file],
        ),
    },
  }),
}));

vi.mock("../../../lib/review/review-queue", () => ({
  loadReviewQueue: vi.fn().mockResolvedValue([]),
}));

import { useEndlessLesson } from "./useEndlessLesson";

function lessonOf(
  file: string,
  context: Partial<ContentLesson>,
): ContentLesson {
  return {
    id: file,
    title: file,
    estimated_minutes: 1,
    cards: [],
    steps: [
      {
        id: `${file}-s0`,
        type: "exercise",
        title: null,
        exercise: {
          id: `${file}-ex0`,
          type: "matching",
          prompt: "Match",
          card_ids: [],
          pairs: [
            { left: "a", right: "b" },
            { left: "c", right: "d" },
          ],
          distractors: [],
        },
      },
    ],
    ...context,
  } as ContentLesson;
}

describe("#4139 useEndlessLesson reports the lesson context", () => {
  it("takes the domain and pair of the lessons it loaded", async () => {
    hoisted.lessons = {
      "01.json": lessonOf("01.json", {
        domain: "psychology",
        source_language: "de",
        target_language: "de",
      }),
    };
    const { result } = renderHook(() =>
      useEndlessLesson({ setId: "set-1", title: "Endless" }),
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.lessonContext).toEqual({
      domain: "psychology",
      sourceLanguage: "de",
      targetLanguage: "de",
    });
  });
});
