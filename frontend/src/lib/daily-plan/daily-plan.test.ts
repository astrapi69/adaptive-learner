/**
 * daily-plan: tests for the daily-budget packing algorithm (#3852).
 *
 * Packs lessons (with ``estimated_minutes``) and reviews into the learner's
 * daily budget. Per the lesson-length audit (#3850): the field is present on
 * 100% of lessons, so no fallback is needed; but a single whole lesson
 * exceeds a 10-15 minute budget in most of the corpus, so the planner must
 * handle overflow: shortest-first greedy packing, overflow list for the
 * rest.
 */

import { describe, expect, it } from "vitest";

import { nextPlanItem, packDailyPlan, type DailyPlanCandidate } from "./daily-plan";

function lesson(
  id: string,
  title: string,
  minutes: number,
): DailyPlanCandidate {
  return {
    id,
    title,
    estimatedMinutes: minutes,
    kind: "lesson",
    route: `/content/learn/${id}`,
  };
}

function review(
  id: string,
  title: string,
): DailyPlanCandidate {
  return {
    id,
    title,
    estimatedMinutes: 1,
    kind: "review",
    route: `/review/${id}`,
  };
}

describe("packDailyPlan", () => {
  it("packs everything that fits, shortest first", () => {
    const plan = packDailyPlan(
      30, // budget
      0, // spent
      [
        lesson("l1", "Long", 20),
        lesson("l2", "Short", 5),
        lesson("l3", "Medium", 10),
      ],
    );

    expect(plan.packed.map((p) => p.id)).toEqual(["l2", "l3"]);
    expect(plan.packedMinutes).toBe(15);
    expect(plan.overflow.map((p) => p.id)).toEqual(["l1"]);
    expect(plan.remainingMinutes).toBe(15);
  });

  it("respects already-spent time, shortest first", () => {
    const plan = packDailyPlan(
      30, // budget
      20, // spent, only 10 left
      [
        lesson("l1", "Five", 5),
        lesson("l2", "Six", 6),
        lesson("l3", "Four", 4),
      ],
    );

    // shortest first: l3 (4) + l1 (5) = 9 <= 10; l2 (6) would make 15 > 10
    expect(plan.packed.map((p) => p.id)).toEqual(["l3", "l1"]);
    expect(plan.packedMinutes).toBe(9);
    expect(plan.overflow.map((p) => p.id)).toEqual(["l2"]);
    expect(plan.remainingMinutes).toBe(1);
  });

  it("handles an empty candidate list", () => {
    const plan = packDailyPlan(30, 0, []);
    expect(plan.packed).toEqual([]);
    expect(plan.overflow).toEqual([]);
    expect(plan.packedMinutes).toBe(0);
    expect(plan.remainingMinutes).toBe(30);
  });

  it("treats spent time above budget as zero remaining", () => {
    const plan = packDailyPlan(30, 45, [lesson("l1", "Any", 5)]);
    expect(plan.packed).toEqual([]);
    expect(plan.overflow.map((p) => p.id)).toEqual(["l1"]);
    expect(plan.remainingMinutes).toBe(0);
  });

  it("exactly fills the budget when a lesson matches the remainder", () => {
    const plan = packDailyPlan(
      30,
      10, // 20 left, one 20-minute lesson fills it exactly
      [lesson("l1", "Exact", 20)],
    );
    expect(plan.packed.map((p) => p.id)).toEqual(["l1"]);
    expect(plan.packedMinutes).toBe(20);
    expect(plan.remainingMinutes).toBe(0);
    expect(plan.overflow).toEqual([]);
  });

  it("counts reviews as 1-minute candidates", () => {
    const plan = packDailyPlan(
      5,
      0,
      [review("r1", "Review one"), review("r2", "Review two"), lesson("l1", "Lesson", 5)],
    );
    // reviews (1 min each) sort before the 5-minute lesson
    expect(plan.packed.map((p) => p.id)).toEqual(["r1", "r2"]);
    expect(plan.packedMinutes).toBe(2);
    expect(plan.overflow.map((p) => p.id)).toEqual(["l1"]);
  });

  it("returns stable fields", () => {
    const plan = packDailyPlan(30, 5, [lesson("l1", "X", 10)]);
    expect(plan.budgetMinutes).toBe(30);
    expect(plan.spentMinutes).toBe(5);
  });
});

describe("nextPlanItem", () => {
  const paused = (id: string, minutes: number): DailyPlanCandidate => ({
    ...lesson(id, id, minutes),
    paused: true,
  });

  it("continues a paused lesson first, even when a shorter item is packed (#3852)", () => {
    const plan = packDailyPlan(30, 0, [review("r1", "R"), lesson("l1", "L", 5), paused("p1", 12)]);
    expect(plan.packed[0].id).toBe("r1");
    expect(nextPlanItem(plan)?.id).toBe("p1");
  });

  it("starts with the first packed item when nothing is paused", () => {
    const plan = packDailyPlan(30, 0, [lesson("l1", "L", 12), review("r1", "R")]);
    expect(nextPlanItem(plan)?.id).toBe("r1");
  });

  it("does not start a paused lesson that does not fit today", () => {
    const plan = packDailyPlan(10, 0, [paused("p1", 20), lesson("l1", "L", 5)]);
    expect(plan.overflow.map((c) => c.id)).toEqual(["p1"]);
    expect(nextPlanItem(plan)?.id).toBe("l1");
  });

  it.each([
    ["nothing is planned", [] as DailyPlanCandidate[], 30],
    ["nothing fits the budget", [lesson("l1", "L", 20)], 10],
  ])("returns null when %s", (_case, candidates, budget) => {
    expect(nextPlanItem(packDailyPlan(budget, 0, candidates))).toBeNull();
  });
});
