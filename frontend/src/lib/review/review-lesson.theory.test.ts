/**
 * #4137 — a review step carries the context of the lesson it came from.
 *
 * A review mixes exercises from several lessons of a set and used to serve
 * each one bare: no lesson title, no theory ("No theory steps"). The learner
 * then has nothing to relate a statement like "Integration als Rhythmus" to.
 * ``_buildReviewStep`` now annotates every step with ``review_source``: the
 * source lesson's title and the theory step that lesson relates to the
 * exercise, found by ``findRelatedTheoryIndex``, the same lookup the lesson
 * page's "Re-read theory" link uses (#140, #634, #709).
 */

import { describe, expect, it } from "vitest";

import { _buildReviewStep, synthesizeReviewLesson } from "./review-lesson";
import type {
  ContentLesson,
  ContentLessonExercise,
  ContentLessonStep,
  ReviewQueueItem,
} from "../../storage/types";

const INTRO: ContentLessonStep = {
  id: "theory-intro",
  type: "theory",
  title: "Worum es geht",
  body: "Ein allgemeiner Einstieg ohne die Begriffe der Übung.",
  exercise: null,
};

const RHYTHM: ContentLessonStep = {
  id: "theory-rhythm",
  type: "theory",
  title: "Integration als Rhythmus",
  body: "Integration heißt Fluss, nicht Fixierung: Ausgewogenheit statt Maximierung.",
  exercise: null,
};

function matching(
  id: string,
  extra: Partial<ContentLessonExercise> = {},
): ContentLessonExercise {
  return {
    id,
    type: "matching",
    prompt: "Ordne jede Aussage dem Begriff zu.",
    card_ids: [],
    pairs: [{ left: "Integration", right: "Fluss, nicht Fixierung" }],
    distractors: [],
    ...extra,
  };
}

function freeText(id: string): ContentLessonExercise {
  return {
    id,
    type: "free_text",
    prompt: "Wie heißt das Prinzip?",
    card_ids: ["card-1"],
    accept: ["Integration"],
    distractors: [],
  };
}

function exerciseStep(
  exercise: ContentLessonExercise,
  extra: Partial<ContentLessonStep> = {},
): ContentLessonStep {
  return {
    id: `step-${exercise.id}`,
    type: "exercise",
    title: null,
    exercise,
    ...extra,
  };
}

function lesson(
  steps: ContentLessonStep[],
  title = "Lektion 3: Integration",
): ContentLesson {
  return {
    id: "03-integration.json",
    title,
    description: null,
    estimated_minutes: 10,
    cards: [
      {
        id: "card-1",
        front: "Integration",
        back: "Wirkung im Zusammenspiel",
      } as ContentLesson["cards"][number],
    ],
    steps,
  };
}

function queueItem(overrides: Partial<ReviewQueueItem> = {}): ReviewQueueItem {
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
    ...overrides,
  };
}

describe("#4137 review steps carry their source lesson's context", () => {
  it("a replayed exercise carries the source lesson title and its related theory step", () => {
    const source = lesson([INTRO, RHYTHM, exerciseStep(matching("ex-match"))]);
    const step = _buildReviewStep(queueItem(), source);
    expect(step).not.toBeNull();
    expect(step!.review_source).toEqual({
      lesson_title: "Lektion 3: Integration",
      theory: RHYTHM,
    });
  });

  it("a cloze generated from a free-text exercise carries the same context", () => {
    const source = lesson([RHYTHM, exerciseStep(freeText("ex-free"))]);
    const step = _buildReviewStep(
      queueItem({
        exercise_id: "ex-free",
        element_key: "Integration",
        correct_answer: "Integration",
      }),
      source,
    );
    expect(step).not.toBeNull();
    expect(step!.review_source?.lesson_title).toBe("Lektion 3: Integration");
    expect(step!.review_source?.theory?.id).toBe("theory-rhythm");
  });

  it("a source lesson without theory still names itself, with no theory step", () => {
    const source = lesson([exerciseStep(matching("ex-match"))]);
    const step = _buildReviewStep(queueItem(), source);
    expect(step!.review_source).toEqual({
      lesson_title: "Lektion 3: Integration",
      theory: null,
    });
  });

  it("the author's theory_ref wins over the nearer theory step (#709)", () => {
    const source = lesson([
      RHYTHM,
      INTRO,
      exerciseStep(matching("ex-match"), { theory_ref: "theory-rhythm" }),
    ]);
    const step = _buildReviewStep(queueItem(), source);
    expect(step!.review_source?.theory?.id).toBe("theory-rhythm");
  });

  it("a theory step placed after the exercise is not offered", () => {
    const source = lesson([exerciseStep(matching("ex-match")), RHYTHM]);
    const step = _buildReviewStep(queueItem(), source);
    expect(step!.review_source?.theory).toBeNull();
  });

  it("every synthesised step names the lesson it came from", () => {
    const first = lesson([RHYTHM, exerciseStep(matching("ex-a"))], "Lektion 1");
    // A different question: the #664 dedup would merge two identical ones.
    const second = lesson(
      [
        INTRO,
        exerciseStep(
          matching("ex-b", {
            pairs: [{ left: "Ziel", right: "Ausgewogenheit" }],
          }),
        ),
      ],
      "Lektion 2",
    );
    const out = synthesizeReviewLesson(
      [
        queueItem({ lesson_id: "L1", exercise_id: "ex-a", element_key: "x" }),
        queueItem({ lesson_id: "L2", exercise_id: "ex-b", element_key: "y" }),
      ],
      new Map([
        ["L1", first],
        ["L2", second],
      ]),
      { title: "Review" },
    );
    expect(out.steps.map((s) => s.review_source?.lesson_title)).toEqual([
      "Lektion 1",
      "Lektion 2",
    ]);
  });
});
