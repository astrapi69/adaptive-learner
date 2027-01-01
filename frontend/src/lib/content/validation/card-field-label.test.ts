import { describe, expect, it } from "vitest";

import { cardFieldLabel } from "./card-field-label";

const t = (key: string) => `<${key}>`;

describe("cardFieldLabel", () => {
  it.each([
    ["front", "<anki.front>"],
    ["back", "<anki.back>"],
    ["notes", "<export.report.notes>"],
  ])("names the card field %s in the app language", (field, label) => {
    expect(cardFieldLabel(t, field)).toBe(label);
  });

  it.each(["distractors", "", "toString"])(
    "keeps a field the app has no word for: '%s'",
    (field) => {
      expect(cardFieldLabel(t, field)).toBe(field);
    },
  );
});
