/**
 * #3852 - the daily plan derives the day's missions.
 *
 * The plans are built by ``packDailyPlan`` from candidates in the shape
 * ``loadDailyPlan`` produces, so the fixtures cannot drift from what the
 * dashboard really hands over.
 */

import { describe, expect, it } from "vitest";

import {
  packDailyPlan,
  type DailyPlanCandidate,
} from "../daily-plan/daily-plan";
import { getTemplate } from "./catalog";
import { isSupportedCheck } from "./checks";
import { planMissionTemplateIds } from "./plan-missions";

function lesson(n: number, minutes = 5): DailyPlanCandidate {
  return {
    id: `bundled:test#set-a#lesson-${n}.json`,
    title: `Lesson ${n}`,
    estimatedMinutes: minutes,
    kind: "lesson",
    route: `/content/bundled%3Atest/set-a/lesson-${n}.json`,
  };
}

function review(n: number): DailyPlanCandidate {
  return {
    id: `review#set-a#el-${n}`,
    title: `el-${n}`,
    estimatedMinutes: 1,
    kind: "review",
    route: "/review/set-a",
  };
}

const lessons = (count: number) =>
  Array.from({ length: count }, (_, i) => lesson(i + 1));
const reviews = (count: number) =>
  Array.from({ length: count }, (_, i) => review(i + 1));

describe("planMissionTemplateIds (#3852)", () => {
  it.each([
    {
      name: "one planned lesson",
      budget: 10,
      items: lessons(1),
      want: ["complete-1-lesson"],
    },
    {
      name: "two planned lessons",
      budget: 10,
      items: lessons(2),
      want: ["complete-2-lessons"],
    },
    {
      name: "three planned lessons",
      budget: 20,
      items: lessons(3),
      want: ["complete-3-lessons"],
    },
    {
      name: "five planned lessons still ask for three",
      budget: 25,
      items: lessons(5),
      want: ["complete-3-lessons"],
    },
    {
      name: "a 15-minute goal adds the 15-minute mission",
      budget: 15,
      items: lessons(1),
      want: ["complete-1-lesson", "learn-15-minutes"],
    },
    {
      name: "a 30-minute goal adds the 30-minute mission",
      budget: 30,
      items: lessons(2),
      want: ["complete-2-lessons", "learn-30-minutes"],
    },
    {
      name: "five due reviews add the 5-element review",
      budget: 10,
      items: [...lessons(1), ...reviews(5)],
      want: ["complete-1-lesson", "review-5-elements"],
    },
    {
      name: "ten due reviews add the 10-element review",
      budget: 30,
      items: [...lessons(1), ...reviews(10)],
      want: ["complete-1-lesson", "review-10-elements", "learn-30-minutes"],
    },
    {
      name: "four due reviews are too few for a review mission",
      budget: 10,
      items: [...lessons(1), ...reviews(4)],
      want: ["complete-1-lesson"],
    },
    {
      name: "reviews alone",
      budget: 10,
      items: reviews(6),
      want: ["review-5-elements"],
    },
  ])("$name", ({ budget, items, want }) => {
    expect(planMissionTemplateIds(packDailyPlan(budget, 0, items))).toEqual(
      want,
    );
  });

  it("derives nothing from a plan with nothing packed", () => {
    expect(planMissionTemplateIds(packDailyPlan(30, 0, []))).toEqual([]);
  });

  it("derives nothing once the day's budget is spent", () => {
    expect(planMissionTemplateIds(packDailyPlan(30, 30, lessons(2)))).toEqual(
      [],
    );
  });

  it("counts only what fits today, not the overflow", () => {
    const plan = packDailyPlan(10, 0, [
      lesson(1, 5),
      lesson(2, 5),
      lesson(3, 20),
    ]);
    expect(plan.overflow).toHaveLength(1);
    expect(planMissionTemplateIds(plan)).toEqual(["complete-2-lessons"]);
  });

  it("keeps the learner's mission count, the lesson mission first", () => {
    const plan = packDailyPlan(30, 0, [...lessons(2), ...reviews(5)]);
    expect(planMissionTemplateIds(plan, { count: 1 })).toEqual([
      "complete-2-lessons",
    ]);
    expect(planMissionTemplateIds(plan, { count: 2 })).toEqual([
      "complete-2-lessons",
      "review-5-elements",
    ]);
  });

  it("only ever names catalog missions the progress check supports", () => {
    const plan = packDailyPlan(30, 0, [...lessons(3), ...reviews(10)]);
    const ids = planMissionTemplateIds(plan);
    expect(ids.length).toBeLessThanOrEqual(3);
    for (const id of ids) {
      const template = getTemplate(id);
      expect(template, id).toBeDefined();
      expect(isSupportedCheck(template!.check_function), id).toBe(true);
    }
  });
});
