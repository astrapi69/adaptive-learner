/**
 * The daily plan's missions (#3852): the day's missions follow what the plan
 * packed for today instead of the seeded draw.
 *
 * Every mission comes from the catalog by its progress check, so a renamed
 * or retargeted template moves with the catalog:
 *
 * - the lessons packed today ask for the lesson mission with the largest
 *   target that fits their number (``lessons_completed_today``);
 * - the reviews packed today ask for the review mission with the largest
 *   target that fits theirs (``elements_reviewed_today``), none below the
 *   smallest target;
 * - a daily goal that equals a minutes mission's target asks for that
 *   mission (``minutes_learned_today``), so the mission repeats the
 *   learner's own goal.
 *
 * Overflow counts for nothing, and a plan with nothing packed derives
 * nothing: the caller then falls back to the draw.
 */

import type { DailyPlan } from "../daily-plan/daily-plan";
import { getTemplates } from "./catalog";
import { isSupportedCheck } from "./checks";
import { MAX_MISSIONS_PER_DAY } from "./proposal";
import type { MissionTemplate } from "./types";

const LESSONS_CHECK = "lessons_completed_today";
const REVIEWS_CHECK = "elements_reviewed_today";
const MINUTES_CHECK = "minutes_learned_today";

/**
 * The template ids the plan asks for: lessons first, then reviews, then the
 * minutes mission, cut to the learner's mission count.
 *
 * @param plan - Today's packed plan, as ``loadDailyPlan`` returns it.
 * @param options.count - The learner's mission count (1-3); default 3.
 * @returns Catalog ids with a supported progress check, possibly empty.
 *
 * @example
 * const ids = planMissionTemplateIds(plan, { count: prefs.count });
 * if (ids.length > 0) await storage.missions.getOrCreateDaily(userId, ids, options);
 */
export function planMissionTemplateIds(
  plan: DailyPlan,
  options: { count?: number } = {},
): string[] {
  if (plan.packed.length === 0) return [];
  const lessons = plan.packed.filter((item) => item.kind === "lesson").length;
  const reviews = plan.packed.filter((item) => item.kind === "review").length;
  const ids = [
    largestTargetAtMost(LESSONS_CHECK, lessons),
    largestTargetAtMost(REVIEWS_CHECK, reviews),
    exactTarget(MINUTES_CHECK, plan.budgetMinutes),
  ].filter((id): id is string => id !== undefined);
  const count = Math.max(
    1,
    Math.min(MAX_MISSIONS_PER_DAY, options.count ?? MAX_MISSIONS_PER_DAY),
  );
  return ids.slice(0, count);
}

function supportedTemplates(checkFunction: string): MissionTemplate[] {
  if (!isSupportedCheck(checkFunction)) return [];
  return getTemplates().filter(
    (template) => template.check_function === checkFunction,
  );
}

function largestTargetAtMost(
  checkFunction: string,
  amount: number,
): string | undefined {
  const fitting = supportedTemplates(checkFunction)
    .filter((template) => template.target_value <= amount)
    .sort((a, b) => b.target_value - a.target_value);
  return fitting[0]?.id;
}

function exactTarget(
  checkFunction: string,
  amount: number,
): string | undefined {
  return supportedTemplates(checkFunction).find(
    (template) => template.target_value === amount,
  )?.id;
}
