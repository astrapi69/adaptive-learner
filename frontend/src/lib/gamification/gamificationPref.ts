/**
 * Gamification preferences (Phase 29D).
 *
 * Persists user-toggleable preferences in localStorage. These
 * are presentation-only flags that don't influence the XP /
 * badge / streak ALGORITHMS — they only carry the daily goal and
 * whether the daily plan shows. The streak weekend-mode flag
 * lives in the backend ``user_streaks`` row because it changes
 * the streak walk; everything else is client-local.
 *
 * Defaults:
 *   - daily_goal_minutes: 30 (#3851; it replaced the session-count goal)
 *   - daily_plan_enabled: OFF (#3852: the plan is opt-in; off keeps
 *     free learning)
 *   - daily_plan_new_share: automatic (#3852: shortest items first,
 *     no fixed share of new material)
 */

const KEY_DAILY_GOAL_MINUTES =
  "adaptive-learner.gamification.daily_goal_minutes";
const KEY_DAILY_PLAN_ENABLED =
  "adaptive-learner.gamification.daily_plan_enabled";
const KEY_DAILY_PLAN_NEW_SHARE =
  "adaptive-learner.gamification.daily_plan_new_share";

/** The fixed shares of new material (percent) the daily plan offers (#3852). */
export const DAILY_PLAN_NEW_SHARES = [25, 50, 75] as const;

/** A fixed share of new material in percent. */
export type DailyPlanNewShare = (typeof DAILY_PLAN_NEW_SHARES)[number];

export interface GamificationPrefs {
  dailyGoalMinutes: number;
  /** Whether the dashboard shows the daily plan card (#3852). */
  dailyPlanEnabled: boolean;
  /** Percent of the daily plan kept for new lessons, or ``null`` for the
   *  automatic shortest-first packing (#3852). */
  dailyPlanNewShare: DailyPlanNewShare | null;
}

function readNewShare(): DailyPlanNewShare | null {
  try {
    const raw = localStorage.getItem(KEY_DAILY_PLAN_NEW_SHARE);
    return DAILY_PLAN_NEW_SHARES.find((share) => String(share) === raw) ?? null;
  } catch {
    return null;
  }
}

function readBool(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    /* no-op */
  }
  return fallback;
}

function readNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  } catch {
    /* no-op */
  }
  return fallback;
}

/** Read all gamification preferences from localStorage, falling back to the defaults. */
export function readGamificationPrefs(): GamificationPrefs {
  return {
    dailyGoalMinutes: readNumber(KEY_DAILY_GOAL_MINUTES, 30),
    dailyPlanEnabled: readBool(KEY_DAILY_PLAN_ENABLED, false),
    dailyPlanNewShare: readNewShare(),
  };
}

/**
 * Persist the daily goal in minutes to localStorage, clamped to
 * the 5-600 range (5 minutes minimum, 10 hours maximum).
 */
export function setDailyGoalMinutes(goal: number): void {
  try {
    const clamped = Math.max(5, Math.min(600, Math.floor(goal)));
    localStorage.setItem(KEY_DAILY_GOAL_MINUTES, String(clamped));
  } catch {
    /* no-op */
  }
}

/** Persist the daily plan switch (#3852) to localStorage. */
export function setDailyPlanEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(KEY_DAILY_PLAN_ENABLED, enabled ? "true" : "false");
  } catch {
    /* no-op */
  }
}

/**
 * Persist the daily plan's share of new material (#3852): one of
 * ``DAILY_PLAN_NEW_SHARES``, or ``null`` for the automatic packing.
 */
export function setDailyPlanNewShare(share: DailyPlanNewShare | null): void {
  try {
    localStorage.setItem(
      KEY_DAILY_PLAN_NEW_SHARE,
      share === null ? "auto" : String(share),
    );
  } catch {
    /* no-op */
  }
}

export const GAMIFICATION_PREF_KEYS = {
  dailyGoalMinutes: KEY_DAILY_GOAL_MINUTES,
  dailyPlanEnabled: KEY_DAILY_PLAN_ENABLED,
  dailyPlanNewShare: KEY_DAILY_PLAN_NEW_SHARE,
} as const;
