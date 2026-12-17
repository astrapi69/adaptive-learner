/**
 * #4139 - the synthesised review lesson carries its set's domain and
 * language pair.
 *
 * The review runner hands the synthesised lesson to the exercise renderers.
 * Without a domain a knowledge set's matching step read "Term / Translation"
 * (the owner's report of 2026-12-17: "Integration / Ziel / Integration als
 * Rhythmus" under BEGRIFF / ÜBERSETZUNG). A review plays one set, and every
 * lesson of a set carries the set's domain and pair (injected at load), so
 * the synthesis takes them over from its source lessons.
 */

import { describe, expect, it } from "vitest";

import { synthesizeReviewLesson } from "./review-lesson";
import type {
  ContentLesson,
  ContentLessonExercise,
  ReviewQueueItem,
} from "../../storage/types";

const MATCHING: ContentLessonExercise = {
  id: "ex-match",
  type: "matching",
  prompt: "Ordne jede Aussage dem Begriff zu.",
  card_ids: [],
  pairs: [
    { left: "Integration", right: "Fluss, nicht Fixierung" },
    { left: "Ziel", right: "Ausgewogenheit statt Maximierung" },
  ],
  distractors: [],
};

function sourceLesson(context: Partial<ContentLesson>): ContentLesson {
  return {
    id: "03-integration.json",
    title: "Lektion 3: Integration",
    description: null,
    estimated_minutes: 10,
    cards: [],
    steps: [
      { id: "step-match", type: "exercise", title: null, exercise: MATCHING },
    ],
    ...context,
  };
}

function queueItem(): ReviewQueueItem {
  return {
    id: "row-1",
    user_id: "user-1",
    set_id: "psychologie-integration",
    lesson_id: "03-integration.json",
    exercise_id: "ex-match",
    element_key: "Integration",
    element_type: "vocabulary",
    user_answer: "",
    correct_answer: "Fluss, nicht Fixierung",
    error_count: 1,
    correct_streak: 0,
    last_error_at: "2026-12-16T00:00:00Z",
    last_attempt_at: "2026-12-16T00:00:00Z",
    suggested_review_at: "2026-12-17T00:00:00Z",
    overdue: true,
  };
}

function synthesize(context: Partial<ContentLesson>): ContentLesson {
  return synthesizeReviewLesson(
    [queueItem()],
    new Map([["03-integration.json", sourceLesson(context)]]),
    { title: "Wiederholungssitzung" },
  );
}

describe("#4139 the review lesson carries its set's context", () => {
  it("today drops a knowledge set's domain and pair", () => {
    const lesson = synthesize({
      domain: "psychology",
      source_language: "de",
      target_language: "de",
    });
    expect(lesson.domain).toBeUndefined();
    expect(lesson.source_language).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });

  it("today drops a language set's pair", () => {
    const lesson = synthesize({
      domain: "language",
      source_language: "en",
      target_language: "fr",
    });
    expect(lesson.source_language).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });

  it("sets nothing when the source lesson carries nothing", () => {
    const lesson = synthesize({});
    expect(lesson.domain).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });
});
