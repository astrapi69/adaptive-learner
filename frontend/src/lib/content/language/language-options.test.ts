/**
 * #4343 - the authoring surfaces list the languages in the language of the
 * app, not in English.
 */

import { describe, expect, it } from "vitest";

import { LANGUAGE_OPTIONS, languageOptions } from "./language-options";

describe("languageOptions", () => {
  it("names the languages in the language of the app", () => {
    const names = Object.fromEntries(
      languageOptions("de").map((option) => [option.code, option.name]),
    );
    expect(names).toMatchObject({
      de: "Deutsch",
      en: "Englisch",
      fr: "Französisch",
      zh: "Chinesisch",
    });
  });

  it("keeps the English names in the English app", () => {
    expect(languageOptions("en").map((option) => option.name)).toEqual(
      LANGUAGE_OPTIONS.map((option) => option.englishName),
    );
  });

  it("offers the same codes in the same order in every language", () => {
    expect(languageOptions("el").map((option) => option.code)).toEqual(
      LANGUAGE_OPTIONS.map((option) => option.code),
    );
  });
});
