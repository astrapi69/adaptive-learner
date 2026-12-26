/**
 * #3852 - the browser checks a plan's mission proposal by the rules the
 * backend applies (``adaptive_learner_missions/proposal.py``), so a
 * proposal the server would refuse is refused in Dexie mode too.
 */

import { describe, expect, it } from "vitest";

import { MissionProposalError, validateMissionProposal } from "./proposal";

const WEEKDAY = { isWeekend: false };
const WEEKEND = { isWeekend: true };

describe("validateMissionProposal (#3852)", () => {
  it("returns the catalog templates in the proposed order", () => {
    const templates = validateMissionProposal(
      ["learn-15-minutes", "complete-1-lesson"],
      WEEKDAY,
    );
    expect(templates.map((t) => t.id)).toEqual([
      "learn-15-minutes",
      "complete-1-lesson",
    ]);
  });

  it.each([
    { name: "no ids", ids: [] as string[] },
    {
      name: "four ids",
      ids: [
        "complete-1-lesson",
        "learn-15-minutes",
        "try-new-set",
        "keep-streak",
      ],
    },
    { name: "a repeated id", ids: ["complete-1-lesson", "complete-1-lesson"] },
    { name: "an unknown id", ids: ["complete-1-lesson", "no-such-template"] },
    {
      name: "an unsupported progress check",
      ids: ["complete-1-lesson", "use-cloze"],
    },
    {
      name: "the weekend mission on a weekday",
      ids: ["complete-1-lesson", "weekend-learner"],
    },
  ])("refuses $name", ({ ids }) => {
    expect(() => validateMissionProposal(ids, WEEKDAY)).toThrow(
      MissionProposalError,
    );
  });

  it("allows the weekend mission on a weekend", () => {
    const templates = validateMissionProposal(
      ["complete-1-lesson", "weekend-learner"],
      WEEKEND,
    );
    expect(templates.map((t) => t.id)).toEqual([
      "complete-1-lesson",
      "weekend-learner",
    ]);
  });

  it("says which rule the proposal broke", () => {
    expect(() =>
      validateMissionProposal(["no-such-template"], WEEKDAY),
    ).toThrow(/no-such-template/);
  });
});
