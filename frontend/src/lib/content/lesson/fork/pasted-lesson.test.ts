/** Reading a pasted lesson (#4370): what an AI's answer may look like. */

import { describe, expect, it } from "vitest";

import { generateLessonFromAnalysis } from "../../analysis/analysis-to-lesson";
import { buildContentSetText, lessonJson } from "../lesson-export";
import { MAX_IMPORT_FILE_SIZE, parseImportText } from "./lesson-import";

const lesson = (id = "analysis-1", title = "Spanish travel") => ({
  ...generateLessonFromAnalysis(
    {
      topic: title,
      summary: "Ordering food.",
      vocabulary: [
        ["la cuenta", "the bill"],
        ["el agua", "the water"],
        ["la calle", "the street"],
        ["izquierda", "left"],
      ].map(([word, translation]) => ({
        word,
        translation,
        example: `${word}.`,
      })),
    },
    { id },
  ),
  id,
  title,
});

describe("parseImportText - a lesson (#4370)", () => {
  it.each([
    ["bare", (json: string) => json],
    [
      "in a code fence with sentences around it",
      (json: string) =>
        `Sure, here is it:\n\n\`\`\`json\n${json}\n\`\`\`\n\nHave fun!`,
    ],
    ["in a list", (json: string) => `[${json}]`],
    ["below lessons", (json: string) => `{"lessons": [${json}]}`],
  ])("reads one %s", (_label, wrap) => {
    const result = parseImportText(wrap(lessonJson(lesson())));
    expect(result.ok).toBe(true);
    expect(result.skipped).toBeUndefined();
    expect(result.set).toMatchObject({
      set_id: "imported-spanish-travel",
      title: "Spanish travel",
    });
    expect(result.set?.lessons).toHaveLength(1);
  });

  it("puts several lessons of one answer into one set, in their order", () => {
    const result = parseImportText(
      [lesson("l1", "One"), lesson("l2", "Two")]
        .map((one) => `Lesson:\n${lessonJson(one)}`)
        .join("\n\n"),
    );
    expect(result.set?.title).toBe("One");
    expect(result.set?.lessons.map(({ title }) => title)).toEqual([
      "One",
      "Two",
    ]);
  });

  it("numbers a repeated lesson id, so that no lesson replaces another", () => {
    const result = parseImportText(
      ["One", "Two", "Three"]
        .map((title) => lessonJson(lesson("lesson", title)))
        .join("\n"),
    );
    expect(result.set?.lessons.map(({ id }) => id)).toEqual([
      "lesson",
      "lesson-2",
      "lesson-3",
    ]);
  });

  it("reads a set in text form with its manifest", () => {
    const meta = {
      set_id: "mein-set",
      title: "Mein Set",
      language: "es",
      target_language: "es",
      source_language: "de",
      level: "A1",
      description: null,
    };
    const result = parseImportText(
      `Von mir:\n${buildContentSetText(meta, [lesson()])}`,
    );
    expect(result.set).toMatchObject({ title: "Mein Set", level: "A1" });
  });

  it.each([
    ["is broken", '{"id": "x",}'],
    ["fails the schema", '{"id": "x", "title": "Broken"}'],
    ["is cut off", '{"id": "x", "title": "Bro'],
  ])("keeps the valid lesson when the other one %s", (_label, other) => {
    const result = parseImportText(`${lessonJson(lesson())}\n${other}`);
    expect(result.ok).toBe(true);
    expect(result.set?.lessons).toHaveLength(1);
    expect(result.skipped).toHaveLength(1);
  });
});

describe("parseImportText - what is no lesson (#4370)", () => {
  const RUNNING_TEXT =
    "Classical conditioning pairs a neutral stimulus with one that already " +
    "causes a reaction. After some repetitions the neutral one is enough.";

  it.each([
    [
      "an answer that was cut off",
      lessonJson(lesson()).slice(0, 200),
      "truncated",
    ],
    ["a table with tabs", "a\tA\nb\tB\nc\tC\nd\tD", "table"],
    ["a table with semicolons", "a;A\nb;B\nc;C\nd;D", "table"],
    ["a list of words without a second column", "a\nb\nc\nd", "unknown"],
    ["a table with too few rows for a lesson", "a;A\nb;B\nc;C", "unknown"],
    ["running text", RUNNING_TEXT, "text"],
    ["a word", "Hello", "unknown"],
    ["nothing", "   ", "unknown"],
    ["an empty list", "[]", "unknown"],
  ])("recognises %s", (_label, text, problem) => {
    const result = parseImportText(text);
    expect(result.ok).toBe(false);
    expect(result.problem).toBe(problem);
  });

  it.each([
    ["broken JSON", '{"id": "x",}', /invalid JSON/i],
    ["a lesson with missing parts", '{"id": "x", "title": "X"}', /steps/i],
    ["a list of words", '["a", "b"]', /not a lesson/i],
    ["an empty text set", '{"lessons": []}', /holds no lesson/i],
  ])("says what is wrong with %s", (_label, text, reason) => {
    const result = parseImportText(text);
    expect(result.ok).toBe(false);
    expect(result.problem).toBeUndefined();
    expect(result.error).toMatch(reason);
  });

  it("refuses a text over the size limit before reading it", () => {
    const result = parseImportText("a".repeat(MAX_IMPORT_FILE_SIZE + 1));
    expect(result.error).toMatch(/too large/i);
  });
});
