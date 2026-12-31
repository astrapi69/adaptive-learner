/**
 * #3852 - the one entry for today's missions.
 *
 * With the daily plan on, the first call of a day derives the missions from
 * the plan and hands them to storage as a get-or-create; whatever fails or
 * derives nothing falls back to the draw (``getDaily``), so missions exist
 * every day. With the plan off nothing changes: the draw, as before.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  packDailyPlan,
  type DailyPlan,
  type DailyPlanCandidate,
} from "../daily-plan/daily-plan";
import { setDailyPlanEnabled } from "../gamification/gamificationPref";

const getDaily = vi.fn();
const getOrCreateDaily = vi.fn();
const loadDailyPlan = vi.fn();

vi.mock("../../storage", () => ({
  getStorage: () => ({ missions: { getDaily, getOrCreateDaily } }),
}));

vi.mock("../daily-plan/load-daily-plan", () => ({
  loadDailyPlan: (...args: unknown[]) => loadDailyPlan(...args),
}));

import {
  _resetTodaysMissionsForTests,
  loadTodaysMissions,
} from "./load-todays-missions";

const USER = "u1";
const TODAY = "2026-12-16";
const DRAWN = { missions: [{ id: "drawn" }], newlyCompleted: [] };
const PROPOSED = { missions: [{ id: "proposed" }], newlyCompleted: [] };

function lesson(n: number): DailyPlanCandidate {
  return {
    id: `bundled:test#set-a#lesson-${n}.json`,
    title: `Lesson ${n}`,
    estimatedMinutes: 5,
    kind: "lesson",
    route: `/content/bundled%3Atest/set-a/lesson-${n}.json`,
  };
}

const TWO_LESSONS: DailyPlan = packDailyPlan(30, 0, [lesson(1), lesson(2)]);
const EMPTY: DailyPlan = packDailyPlan(30, 0, []);

beforeEach(() => {
  localStorage.clear();
  _resetTodaysMissionsForTests();
  getDaily.mockReset().mockResolvedValue(DRAWN);
  getOrCreateDaily.mockReset().mockResolvedValue(PROPOSED);
  loadDailyPlan.mockReset().mockResolvedValue(TWO_LESSONS);
});

afterEach(() => {
  localStorage.clear();
});

describe("loadTodaysMissions (#3852)", () => {
  it("draws as before when the daily plan is off", async () => {
    const result = await loadTodaysMissions(USER, {
      todayIso: TODAY,
      count: 2,
    });

    expect(result).toBe(DRAWN);
    expect(getDaily).toHaveBeenCalledWith(USER, { todayIso: TODAY, count: 2 });
    expect(loadDailyPlan).not.toHaveBeenCalled();
    expect(getOrCreateDaily).not.toHaveBeenCalled();
  });

  it("hands the plan's missions to storage for the learner's day", async () => {
    setDailyPlanEnabled(true);

    const result = await loadTodaysMissions(USER, { todayIso: TODAY });

    expect(result).toBe(PROPOSED);
    expect(getOrCreateDaily).toHaveBeenCalledWith(
      USER,
      ["complete-2-lessons", "learn-30-minutes"],
      { todayIso: TODAY },
    );
    expect(getDaily).not.toHaveBeenCalled();
  });

  it("keeps the learner's mission count", async () => {
    setDailyPlanEnabled(true);

    await loadTodaysMissions(USER, { todayIso: TODAY, count: 1 });

    expect(getOrCreateDaily).toHaveBeenCalledWith(
      USER,
      ["complete-2-lessons"],
      {
        todayIso: TODAY,
        count: 1,
      },
    );
  });

  it("draws when the plan derives nothing", async () => {
    setDailyPlanEnabled(true);
    loadDailyPlan.mockResolvedValue(EMPTY);

    const result = await loadTodaysMissions(USER, { todayIso: TODAY });

    expect(result).toBe(DRAWN);
    expect(getOrCreateDaily).not.toHaveBeenCalled();
  });

  it("draws when the proposal is refused", async () => {
    setDailyPlanEnabled(true);
    getOrCreateDaily.mockRejectedValue(
      new Error("400 Unknown mission template"),
    );

    const result = await loadTodaysMissions(USER, {
      todayIso: TODAY,
      count: 3,
    });

    expect(result).toBe(DRAWN);
    expect(getDaily).toHaveBeenCalledWith(USER, { todayIso: TODAY, count: 3 });
  });

  it("draws when the plan cannot be read", async () => {
    setDailyPlanEnabled(true);
    loadDailyPlan.mockRejectedValue(new Error("storage down"));

    const result = await loadTodaysMissions(USER, { todayIso: TODAY });

    expect(result).toBe(DRAWN);
  });

  it("reads the plan once per learner and day, then only refreshes", async () => {
    setDailyPlanEnabled(true);
    await loadTodaysMissions(USER, { todayIso: TODAY });

    const again = await loadTodaysMissions(USER, { todayIso: TODAY });

    expect(again).toBe(DRAWN);
    expect(loadDailyPlan).toHaveBeenCalledTimes(1);
    expect(getOrCreateDaily).toHaveBeenCalledTimes(1);
    expect(getDaily).toHaveBeenCalledTimes(1);
  });

  it("reads the plan again on the next day", async () => {
    setDailyPlanEnabled(true);
    await loadTodaysMissions(USER, { todayIso: TODAY });

    await loadTodaysMissions(USER, { todayIso: "2026-12-17" });

    expect(loadDailyPlan).toHaveBeenCalledTimes(2);
    expect(getOrCreateDaily).toHaveBeenLastCalledWith(
      USER,
      ["complete-2-lessons", "learn-30-minutes"],
      { todayIso: "2026-12-17" },
    );
  });

  it("propagates a failing draw so the caller can report it", async () => {
    getDaily.mockRejectedValue(new Error("offline"));

    await expect(loadTodaysMissions(USER, { todayIso: TODAY })).rejects.toThrow(
      "offline",
    );
  });
});
