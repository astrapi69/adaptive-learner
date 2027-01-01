/**
 * plan-lessons: which lessons the daily plan offers (#3852).
 *
 * The plan draws from the learner's active sets: lessons in flight
 * (in progress or paused) and, per started set, the next lesson after the
 * most recently completed one. Sets the learner deferred or marked done
 * contribute nothing.
 */

import { describe, expect, it } from "vitest";

import type { LessonProgress, SetStatus } from "../../storage/types";
import { planLessonTargets, planSetKey } from "./plan-lessons";

function row(
  over: Partial<LessonProgress> & {
    set_id: string;
    lesson_filename: string;
    updated_at: string;
  },
): LessonProgress {
  return {
    id: `${over.set_id}#${over.lesson_filename}`,
    user_id: "u1",
    source: "owner/repo",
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

const FR = planSetKey("owner/repo", "fr-a1");
const LESSONS = new Map([[FR, ["01.json", "02.json", "03.json"]]]);
const allActive = (): SetStatus => "active";

describe("planLessonTargets", () => {
  it("offers the lessons in flight of an active set, paused ones flagged", () => {
    const targets = planLessonTargets(
      [
        row({
          set_id: "fr-a1",
          lesson_filename: "02.json",
          updated_at: "2026-06-03T10:00:00Z",
        }),
        row({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          status: "paused",
          updated_at: "2026-06-03T09:00:00Z",
        }),
      ],
      LESSONS,
      allActive,
    );

    expect(targets).toEqual([
      {
        source: "owner/repo",
        setId: "fr-a1",
        filename: "02.json",
        paused: false,
        isNew: false,
      },
      {
        source: "owner/repo",
        setId: "fr-a1",
        filename: "01.json",
        paused: true,
        isNew: false,
      },
    ]);
  });

  it("offers the next lesson after the most recently completed one as new", () => {
    const targets = planLessonTargets(
      [
        row({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          status: "completed",
          updated_at: "2026-06-03T10:00:00Z",
        }),
      ],
      LESSONS,
      allActive,
    );

    expect(targets).toEqual([
      {
        source: "owner/repo",
        setId: "fr-a1",
        filename: "02.json",
        paused: false,
        isNew: true,
      },
    ]);
  });

  it.each([
    ["the last lesson only", ["03"], "01.json"],
    ["every lesson", ["01", "02", "03"], null],
  ])(
    "after %s of the set offers the first open one (#4461)",
    (_name, done, next) => {
      const targets = planLessonTargets(
        done.map((id) =>
          row({
            set_id: "fr-a1",
            lesson_filename: `${id}.json`,
            status: "completed",
            updated_at: `2026-06-${id}T10:00:00Z`,
          }),
        ),
        LESSONS,
        allActive,
      );

      expect(targets.map((target) => target.filename)).toEqual(
        next === null ? [] : [next],
      );
    },
  );

  it("offers nothing new when the set's lesson list is unknown", () => {
    const targets = planLessonTargets(
      [
        row({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          status: "completed",
          updated_at: "2026-06-03T10:00:00Z",
        }),
      ],
      new Map(),
      allActive,
    );

    expect(targets).toEqual([]);
  });

  it("passes over a completed next lesson and offers the open one after it (#4461)", () => {
    const targets = planLessonTargets(
      [
        // 02 was finished before, then the learner repeated 01.
        row({
          set_id: "fr-a1",
          lesson_filename: "02.json",
          status: "completed",
          updated_at: "2026-06-02T10:00:00Z",
        }),
        row({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          status: "completed",
          updated_at: "2026-06-03T10:00:00Z",
        }),
      ],
      LESSONS,
      allActive,
    );

    expect(targets).toEqual([
      {
        source: "owner/repo",
        setId: "fr-a1",
        filename: "03.json",
        paused: false,
        isNew: true,
      },
    ]);
  });

  it("offers a paused next lesson once, as the lesson in flight", () => {
    const targets = planLessonTargets(
      [
        row({
          set_id: "fr-a1",
          lesson_filename: "02.json",
          status: "paused",
          updated_at: "2026-06-02T10:00:00Z",
        }),
        row({
          set_id: "fr-a1",
          lesson_filename: "01.json",
          status: "completed",
          updated_at: "2026-06-03T10:00:00Z",
        }),
      ],
      LESSONS,
      allActive,
    );

    expect(targets).toEqual([
      {
        source: "owner/repo",
        setId: "fr-a1",
        filename: "02.json",
        paused: true,
        isNew: false,
      },
    ]);
  });

  it("ignores abandoned lessons", () => {
    const targets = planLessonTargets(
      [
        row({
          set_id: "fr-a1",
          lesson_filename: "02.json",
          status: "abandoned",
          updated_at: "2026-06-03T10:00:00Z",
        }),
      ],
      LESSONS,
      allActive,
    );

    expect(targets).toEqual([]);
  });

  it.each<SetStatus>(["deferred", "completed"])(
    "offers nothing from a set marked %s",
    (status) => {
      const targets = planLessonTargets(
        [
          row({
            set_id: "fr-a1",
            lesson_filename: "02.json",
            updated_at: "2026-06-03T10:00:00Z",
          }),
          row({
            set_id: "fr-a1",
            lesson_filename: "01.json",
            status: "completed",
            updated_at: "2026-06-02T10:00:00Z",
          }),
        ],
        LESSONS,
        () => status,
      );

      expect(targets).toEqual([]);
    },
  );
});
