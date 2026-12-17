/**
 * Tests for elementLabelOf (#4138): the learner-facing word of an SRS
 * element_key. Fixtures follow the shape the content ships since engine#91:
 * minted stable ids on pairs, blanks and options, authored text next to them.
 */

import { describe, expect, it } from "vitest";
import { elementLabelOf } from "./element-label";
import type { ContentLessonExercise } from "../../storage/types";

function ex(partial: Partial<ContentLessonExercise>): ContentLessonExercise {
  return {
    id: "ex-1",
    prompt: "p",
    card_ids: [],
    distractors: [],
    ...partial,
  } as ContentLessonExercise;
}

describe("elementLabelOf", () => {
  it("resolves a matching pair id to the pair's left text", () => {
    const matching = ex({
      type: "matching",
      pairs: [
        { left: "merci", right: "danke", stable_id: "pair-mxach1i604pqc" },
        {
          left: "bonjour",
          right: "guten Tag",
          stable_id: "pair-mxach1i604uaq",
        },
      ],
    });
    expect(elementLabelOf(matching, "pair-mxach1i604uaq")).toBe("bonjour");
  });

  it("resolves a multiple choice option id to the option text", () => {
    const choice = ex({
      type: "multiple_choice",
      options: [
        { text: "la maison", correct: true, stable_id: "opt-mxach1i604pqc" },
        { text: "le chat", correct: false, stable_id: "opt-mxach1i604uaq" },
      ],
    });
    expect(elementLabelOf(choice, "opt-mxach1i604pqc")).toBe("la maison");
  });

  it("joins the texts of several correct options like the collapsed key does", () => {
    const choice = ex({
      type: "multiple_choice",
      options: [
        { text: "b", correct: true, stable_id: "opt-bbbb0001" },
        { text: "a", correct: true, stable_id: "opt-aaaa0001" },
      ],
    });
    expect(elementLabelOf(choice, "opt-aaaa0001, opt-bbbb0001")).toBe("a, b");
  });

  it("resolves a cloze blank id to the blank's canonical answer", () => {
    const cloze = ex({
      type: "cloze",
      sentence: "Je ___ ici.",
      blanks: [{ accept: ["suis", "es"], stable_id: "blank-mxach1i604pqc" }],
    });
    expect(elementLabelOf(cloze, "blank-mxach1i604pqc")).toBe("suis");
  });

  it("resolves a pre-stable-id text key to itself", () => {
    const matching = ex({
      type: "matching",
      pairs: [{ left: "merci", right: "danke" }],
    });
    expect(elementLabelOf(matching, "merci")).toBe("merci");
  });

  it("returns null for a key the exercise does not carry", () => {
    const matching = ex({
      type: "matching",
      pairs: [{ left: "merci", right: "danke", stable_id: "pair-x1" }],
    });
    expect(elementLabelOf(matching, "pair-gone")).toBeNull();
  });

  it("returns null when the exercise type is unknown here", () => {
    expect(
      elementLabelOf(ex({ type: "ext:acme-unknown" as never }), "k"),
    ).toBeNull();
  });

  it("returns null when the readable key is empty", () => {
    const cloze = ex({
      type: "cloze",
      sentence: "___",
      blanks: [{ accept: [], stable_id: "blank-x1" }],
    });
    expect(elementLabelOf(cloze, "blank-x1")).toBeNull();
  });
});
