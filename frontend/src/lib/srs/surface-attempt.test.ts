import { describe, expect, it } from "vitest";

import type { ElementAttempt } from "../../storage/types";
import { stampSurface } from "./surface-attempt";

const base: ElementAttempt = {
  set_id: "s",
  lesson_id: "l",
  exercise_id: "e",
  element_key: "k",
  correct: true,
};

describe("stampSurface (#4255)", () => {
  it("stamps the surface on every attempt", () => {
    const out = stampSurface([base, { ...base, element_key: "k2" }], "endless");
    expect(out.map((a) => a.context)).toEqual(["endless", "endless"]);
    expect(out[0].review_run_id).toBeUndefined();
  });

  it("stamps the review run when one is given", () => {
    const [out] = stampSurface([base], "review", "run-1");
    expect(out).toMatchObject({ context: "review", review_run_id: "run-1" });
  });

  it("never mutates the input", () => {
    const input = [{ ...base }];
    stampSurface(input, "lesson");
    expect(input[0].context).toBeUndefined();
  });

  it("returns an empty list for no attempts", () => {
    expect(stampSurface([], "lesson")).toEqual([]);
  });
});
