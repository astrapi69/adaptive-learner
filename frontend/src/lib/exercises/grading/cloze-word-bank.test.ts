import { describe, expect, it } from "vitest";

import {
  buildClozeWordBank,
  isClozeTileCorrect,
  tilesInBlanks,
} from "./cloze-word-bank";

describe("buildClozeWordBank", () => {
  it("holds each blank's first answer plus the distractors, a shared answer twice", () => {
    const exercise = {
      id: "ex",
      blanks: [{ accept: ["der", "Der"] }, { accept: ["der"] }],
      distractors: ["die"],
    };
    const bank = buildClozeWordBank(exercise);
    expect([...bank].sort()).toEqual(["der", "der", "die"]);
    expect(buildClozeWordBank(exercise)).toEqual(bank);
  });

  it("is empty without blanks and distractors", () => {
    expect(
      buildClozeWordBank({ id: "ex", blanks: null, distractors: [] }),
    ).toEqual([]);
  });
});

describe("tilesInBlanks", () => {
  const bank = ["der", "die", "der"];
  it.each([
    ["nothing placed", ["", ""], [], [null, null]],
    ["the tapped one of two equal tiles", ["der", ""], [2], [2, null]],
    ["a reviewed answer", ["der", "der"], [], [0, 2]],
    [
      "a tapped tile is not handed out twice",
      ["der", "der"],
      [null, 0],
      [2, 0],
    ],
    ["a stale tap after a reset", ["die"], [0], [1]],
    ["a word that left the bank", ["das"], [], [null]],
  ])("%s", (_name, inputs, tapped, expected) => {
    expect(tilesInBlanks(inputs, bank, tapped)).toEqual(expected);
  });
});

describe("isClozeTileCorrect", () => {
  it.each([
    ["any accepted answer", "ging", ["gehe", "ging"], false, true],
    ["a near miss", "geht", ["gehe"], false, false],
    ["case, by default", "der", ["Der"], false, true],
    ["case, when it is taught", "der", ["Der"], true, false],
    ["an empty blank", "", [""], false, false],
  ])("%s", (_name, tile, accept, caseSensitive, expected) => {
    expect(isClozeTileCorrect(tile, accept, caseSensitive)).toBe(expected);
  });
});
