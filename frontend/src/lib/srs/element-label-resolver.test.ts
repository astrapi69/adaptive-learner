/**
 * Tests for resolveElementLabels (#4138): rows -> readable labels through the
 * source lessons, loaded once per (set, lesson) through an injected loader.
 */

import { describe, expect, it, vi } from "vitest";
import {
  elementLabelKey,
  makeLessonLoader,
  resolveElementLabels,
  type LabelRow,
} from "./element-label-resolver";
import type { ContentLesson, ContentLessonExercise } from "../../storage/types";

const matching = {
  id: "ex-match",
  stable_id: "exercise-abc123",
  type: "matching",
  prompt: "p",
  card_ids: [],
  distractors: [],
  pairs: [
    { left: "merci", right: "danke", stable_id: "pair-mxach1i604pqc" },
    { left: "bonjour", right: "guten Tag", stable_id: "pair-mxach1i604uaq" },
  ],
} as unknown as ContentLessonExercise;

const lesson = {
  id: "L1",
  title: "L1",
  description: null,
  estimated_minutes: 5,
  cards: [],
  steps: [{ id: "s1", type: "exercise", title: null, exercise: matching }],
} as unknown as ContentLesson;

function row(over: Partial<LabelRow> = {}): LabelRow {
  return {
    set_id: "fr-a1",
    lesson_id: "01.json",
    exercise_id: "exercise-abc123",
    element_key: "pair-mxach1i604uaq",
    ...over,
  };
}

describe("resolveElementLabels", () => {
  it("maps a row to the readable text of its element", async () => {
    const loadLesson = vi.fn().mockResolvedValue(lesson);
    const labels = await resolveElementLabels([row()], loadLesson);
    expect(labels.get(elementLabelKey(row()))).toBe("bonjour");
  });

  it("also finds the exercise by its authored id (pre-switch rows)", async () => {
    const labels = await resolveElementLabels(
      [row({ exercise_id: "ex-match" })],
      vi.fn().mockResolvedValue(lesson),
    );
    expect(labels.get(elementLabelKey(row({ exercise_id: "ex-match" })))).toBe(
      "bonjour",
    );
  });

  it("loads each lesson once however many rows point into it", async () => {
    const loadLesson = vi.fn().mockResolvedValue(lesson);
    await resolveElementLabels(
      [row(), row({ element_key: "pair-mxach1i604pqc" })],
      loadLesson,
    );
    expect(loadLesson).toHaveBeenCalledTimes(1);
    expect(loadLesson).toHaveBeenCalledWith("fr-a1", "01.json");
  });

  it("gives no label for a lesson that fails to load, and keeps the others", async () => {
    const loadLesson = vi.fn().mockImplementation(async (_set, lessonId) => {
      if (lessonId === "gone.json") throw new Error("not cached");
      return lesson;
    });
    const gone = row({ lesson_id: "gone.json" });
    const labels = await resolveElementLabels([gone, row()], loadLesson);
    expect(labels.has(elementLabelKey(gone))).toBe(false);
    expect(labels.get(elementLabelKey(row()))).toBe("bonjour");
  });

  it("gives no label when the exercise or the element is gone from the lesson", async () => {
    const labels = await resolveElementLabels(
      [row({ exercise_id: "other" }), row({ element_key: "pair-removed" })],
      vi.fn().mockResolvedValue(lesson),
    );
    expect(labels.size).toBe(0);
  });
});

describe("makeLessonLoader", () => {
  it("reads the set's source from listSets once and loads the lesson from it", async () => {
    const listSets = vi
      .fn()
      .mockResolvedValue({ sets: [{ id: "fr-a1", source: "owner/content" }] });
    const getLesson = vi.fn().mockResolvedValue(lesson);
    const load = makeLessonLoader({ listSets, getLesson });
    await load("fr-a1", "01.json");
    await load("fr-a1", "02.json");
    expect(listSets).toHaveBeenCalledTimes(1);
    expect(getLesson).toHaveBeenCalledWith("owner/content", "fr-a1", "02.json");
  });

  it("rejects for a set that is not in the list", async () => {
    const load = makeLessonLoader({
      listSets: vi.fn().mockResolvedValue({ sets: [] }),
      getLesson: vi.fn(),
    });
    await expect(load("gone", "01.json")).rejects.toThrow();
  });
});
