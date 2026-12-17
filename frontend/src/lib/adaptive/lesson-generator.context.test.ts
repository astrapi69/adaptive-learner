/**
 * #4139 - the generated adaptive lesson carries its set's domain and
 * language pair, taken over from the cached lessons it draws from, so the
 * runner's exercise renderers pick the set's wording and speech language.
 */

import { describe, expect, it } from "vitest";

import { generateAdaptiveLesson } from "./lesson-generator";
import type { ErrorAnalysis } from "./types";
import type { ContentLesson } from "../../storage/types";

const NOW = "2026-12-17T12:00:00Z";

const NO_ERRORS: ErrorAnalysis = {
  prioritized_elements: [],
  error_clusters: [],
  weakness_profile: {},
  suggested_focus: [],
  total_errors: 0,
  active_elements: 0,
};

function cached(context: Partial<ContentLesson>): Map<string, ContentLesson> {
  return new Map([
    [
      "01.json",
      {
        id: "01.json",
        title: "Lektion 1",
        description: null,
        estimated_minutes: 5,
        cards: [],
        steps: [],
        ...context,
      },
    ],
  ]);
}

describe("#4139 the adaptive lesson carries its set's context", () => {
  it("today drops the domain and pair of the cached lessons", () => {
    const lesson = generateAdaptiveLesson(NO_ERRORS, [], {
      lessons: cached({
        domain: "psychology",
        source_language: "de",
        target_language: "de",
      }),
      title: "Adaptive",
      set_id: "psychologie",
      now: NOW,
    });
    expect(lesson.domain).toBeUndefined();
    expect(lesson.source_language).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });

  it("sets nothing when no cached lesson carries a field", () => {
    const lesson = generateAdaptiveLesson(NO_ERRORS, [], {
      lessons: cached({}),
      title: "Adaptive",
      set_id: "psychologie",
      now: NOW,
    });
    expect(lesson.domain).toBeUndefined();
    expect(lesson.target_language).toBeUndefined();
  });
});
