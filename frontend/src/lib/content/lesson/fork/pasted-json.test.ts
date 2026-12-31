import { describe, expect, it } from "vitest";

import { findJson } from "./pasted-json";

describe("findJson (#4370)", () => {
  it.each([
    ["bare JSON", '{"id": "a"}', [{ id: "a" }]],
    [
      "a code fence between sentences",
      'Here is it:\n```json\n{"id": "a"}\n```\nHave fun!',
      [{ id: "a" }],
    ],
    [
      "several values in one answer",
      '{"id": "a"}\nand\n{"id": "b"}',
      [{ id: "a" }, { id: "b" }],
    ],
    ["a list", '[{"id": "a"}, {"id": "b"}]', [[{ id: "a" }, { id: "b" }]]],
    [
      "brackets and escaped quotes inside a string",
      '{"body": "a } \\" ] { b"}',
      [{ body: 'a } " ] { b' }],
    ],
    [
      "a sentence with brackets before it",
      'See [1] and {name}: {"id": "a"}',
      [{ id: "a" }],
    ],
  ])("reads %s", (_label, text, values) => {
    expect(findJson(text)).toEqual({ values, error: null, truncated: false });
  });

  it.each([
    ["no text", ""],
    ["a sentence", "Hello there [1], {name}."],
  ])("finds nothing in %s", (_label, text) => {
    expect(findJson(text)).toEqual({
      values: [],
      error: null,
      truncated: false,
    });
  });

  it.each([
    ["between two values", '{"id": "a", "cards": [{"id": "c1"},'],
    ["inside a string", '{"id": "a", "title": "Spani'],
    ["with the fence closed after it", '```json\n{"id": "a",\n```'],
  ])("says that JSON cut off %s is truncated", (_label, text) => {
    expect(findJson(text)).toEqual({
      values: [],
      error: null,
      truncated: true,
    });
  });

  it("keeps the complete value before one that is cut off", () => {
    const found = findJson('{"id": "a"}\n{"id": "b", "ti');
    expect(found.values).toEqual([{ id: "a" }]);
    expect(found.truncated).toBe(true);
  });

  it.each([
    ["a trailing comma", '{"id": "a",}'],
    ["a quote nobody escaped", '{"title": "the "word"}'],
    ["typographic quotes", "{“id”: “a”}"],
  ])("reports %s as broken, not as cut off", (_label, text) => {
    const found = findJson(text);
    expect(found.values).toEqual([]);
    expect(found.truncated).toBe(false);
    expect(found.error).toMatch(/JSON/i);
  });
});
