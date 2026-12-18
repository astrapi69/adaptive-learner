/**
 * #4139 - the lesson context an exercise renderer reads in a runner.
 *
 * The matching renderer picks its column labels from the lesson's domain and
 * language pair (#149, #2392), and the dispatcher speaks in the target
 * language. A runner (review, shuffle, endless, adaptive, error replay) plays
 * a lesson it synthesised or a stream, so it has to carry that context over
 * from the lessons it was built from.
 */

import { describe, expect, it } from "vitest";

import {
  inheritedContextFields,
  lessonContextOf,
  NO_LESSON_CONTEXT,
} from "./lesson-context";

describe("lessonContextOf (#4139)", () => {
  it("maps a lesson's domain and language pair", () => {
    expect(
      lessonContextOf({
        domain: "psychology",
        source_language: "de",
        target_language: "de",
      }),
    ).toEqual({
      domain: "psychology",
      sourceLanguage: "de",
      targetLanguage: "de",
    });
  });

  it.each([
    ["no lesson", null],
    ["an undefined lesson", undefined],
    ["a lesson without the fields", {}],
  ])("gives the empty context for %s", (_name, lesson) => {
    expect(lessonContextOf(lesson)).toEqual(NO_LESSON_CONTEXT);
  });
});

describe("inheritedContextFields (#4139)", () => {
  it("takes the fields of the first lesson that carries any", () => {
    expect(
      inheritedContextFields([
        undefined,
        {},
        { domain: "language", source_language: "de", target_language: "fr" },
        { domain: "psychology" },
      ]),
    ).toEqual({
      domain: "language",
      source_language: "de",
      target_language: "fr",
    });
  });

  it("copies only the fields the lesson carries", () => {
    expect(inheritedContextFields([{ target_language: "es" }])).toEqual({
      target_language: "es",
    });
  });

  it("gives nothing when no lesson carries a field", () => {
    expect(inheritedContextFields([])).toEqual({});
    expect(inheritedContextFields([undefined, {}])).toEqual({});
  });
});
