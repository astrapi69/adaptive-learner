/**
 * The one entry for today's missions (#3852).
 *
 * With the daily plan off this is the draw, as before (``getDaily``). With
 * the plan on, the first call of a learner's day derives the missions from
 * the plan and hands them to storage as a get-or-create: the first write of
 * a day wins there, so a day already drawn or proposed stays as it is.
 * Whatever fails or derives nothing falls back to the draw, so a day always
 * has missions.
 *
 * The plan is read once per learner and day in this tab; later calls only
 * refresh the stored day. A call that arrives while the first one is still
 * proposing waits for it, so the draw cannot overtake the proposal.
 */

import { loadDailyPlan } from "../daily-plan/load-daily-plan";
import { readGamificationPrefs } from "../gamification/gamificationPref";
import { getStorage } from "../../storage";
import type {
  MissionDailyOptions,
  MissionDailyResult,
} from "../../storage/types";
import { planMissionTemplateIds } from "./plan-missions";

const proposedDays = new Map<string, Promise<void>>();

/**
 * Load today's missions, from the daily plan when it is on.
 *
 * @param userId - The learner.
 * @param options - Day, count and mix, passed on to storage unchanged.
 * @returns The day's missions and those that newly completed.
 * @throws Whatever the draw throws; a failing proposal falls back to it.
 *
 * @example
 * const result = await loadTodaysMissions(userId, { todayIso: localTodayIso(lang), count: 2 });
 */
export async function loadTodaysMissions(
  userId: string,
  options: MissionDailyOptions = {},
): Promise<MissionDailyResult> {
  if (!readGamificationPrefs().dailyPlanEnabled) {
    return getStorage().missions.getDaily(userId, options);
  }
  const key = `${userId}|${options.todayIso ?? ""}`;
  const proposing = proposedDays.get(key);
  if (proposing) {
    await proposing;
    return getStorage().missions.getDaily(userId, options);
  }
  const result = proposeFromPlan(userId, options);
  proposedDays.set(
    key,
    result.then(
      () => undefined,
      () => undefined,
    ),
  );
  return result;
}

async function proposeFromPlan(
  userId: string,
  options: MissionDailyOptions,
): Promise<MissionDailyResult> {
  const templateIds = await planTemplateIds(userId, options.count);
  if (templateIds.length === 0) {
    return getStorage().missions.getDaily(userId, options);
  }
  try {
    return await getStorage().missions.getOrCreateDaily(
      userId,
      templateIds,
      options,
    );
  } catch (error) {
    console.warn(
      "[missions] the daily plan's proposal was refused, drawing instead",
      error,
    );
    return getStorage().missions.getDaily(userId, options);
  }
}

/** The plan's template ids, or none when the plan cannot be read. Titles do
 *  not count here, so no translated lesson fallback is needed. */
async function planTemplateIds(
  userId: string,
  count: number | undefined,
): Promise<string[]> {
  const prefs = readGamificationPrefs();
  try {
    const plan = await loadDailyPlan(userId, {
      budgetMinutes: prefs.dailyGoalMinutes,
      lessonFallback: "",
      newShare: prefs.dailyPlanNewShare,
    });
    return planMissionTemplateIds(plan, { count });
  } catch (error) {
    console.warn(
      "[missions] the daily plan could not be read, drawing instead",
      error,
    );
    return [];
  }
}

/** Forget which days were proposed. Tests only. */
export function _resetTodaysMissionsForTests(): void {
  proposedDays.clear();
}
