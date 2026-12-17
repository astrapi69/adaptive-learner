/**
 * #4139 - the synthesised shuffle lesson carries its set's domain and
 * language pair, as the review lesson does: the runner hands it to the
 * exercise renderers, which pick their wording and speech language from it.
 */

import { describe, expect, it } from "vitest";

import { buildShuffleLesson, type ShuffleSourceLesson } from "./shuffle-lesson";
import type { ContentLesson } from "../../storage/types";

function source(
  lessonId: string,
  context: Partial<ContentLesson>,
): ShuffleSourceLesson {
  const lesson: ContentLesson = {
    id: lessonId,
    title: `Lesson ${lessonId}`,
    description: null,
    estimated_minutes: 5,
    cards: [],
    steps: [
      {
        id: `${lessonId}-ex`,
        type: "exercise",
        title: null,
        exercise: {
          id: `${lessonId}-ex`,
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
  };
  return { lessonId, title: lesson.title, lesson };
}

describe("#4139 the shuffle lesson carries its set's context", () => {
  it("today drops the domain and pair of its source lessons", () => {
    const lesson = buildShuffleLesson(
      [
        source("01.json", {
          domain: "psychology",
          source_language: "de",
          target_language: "de",
        }),
        source("02.json", {
          domain: "psychology",
          source_language: "de",
          target_language: "de",
        }),
      ],
      { title: "Shuffle", rng: () => 0.5 },
    );
    expect(lesson.domain).toBeUndefined();
    expect(lesson.source_language).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });

  it("sets nothing when no source lesson carries a field", () => {
    const lesson = buildShuffleLesson([source("01.json", {})], {
      title: "Shuffle",
      rng: () => 0.5,
    });
    expect(lesson.domain).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });
});
