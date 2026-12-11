/**
 * Gamification preferences (Phase 29D).
 *
 * Persists user-toggleable preferences in localStorage. These
 * are presentation-only flags that don't influence the XP /
 * badge / streak ALGORITHMS — they only gate the visibility of
 * toasts + the daily goal hint. The streak weekend-mode flag
 * lives in the backend ``user_streaks`` row because it changes
 * the streak walk; everything else is client-local.
 *
 * Defaults:
 *   - xp_notifications: ON
 *   - badge_notifications: ON
 *   - daily_session_goal: 1
 *   - daily_plan_enabled: OFF (#3852: the plan is opt-in; off keeps
 *     free learning)
 *   - daily_plan_new_share: automatic (#3852: shortest items first,
 *     no fixed share of new material)
 */

const KEY_XP_NOTIF = "adaptive-learner.gamification.xp_notifications";
const KEY_BADGE_NOTIF = "adaptive-learner.gamification.badge_notifications";
const KEY_DAILY_GOAL = "adaptive-learner.gamification.daily_session_goal";
const KEY_DAILY_GOAL_MINUTES = "adaptive-learner.gamification.daily_goal_minutes";
const KEY_DAILY_PLAN_ENABLED = "adaptive-learner.gamification.daily_plan_enabled";
const KEY_DAILY_PLAN_NEW_SHARE = "adaptive-learner.gamification.daily_plan_new_share";

/** The fixed shares of new material (percent) the daily plan offers (#3852). */
export const DAILY_PLAN_NEW_SHARES = [25, 50, 75] as const;

/** A fixed share of new material in percent. */
export type DailyPlanNewShare = (typeof DAILY_PLAN_NEW_SHARES)[number];

export interface GamificationPrefs {
    xpNotifications: boolean;
    badgeNotifications: boolean;
    dailySessionGoal: number;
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
        xpNotifications: readBool(KEY_XP_NOTIF, true),
        badgeNotifications: readBool(KEY_BADGE_NOTIF, true),
        dailySessionGoal: readNumber(KEY_DAILY_GOAL, 1),
        dailyGoalMinutes: readNumber(KEY_DAILY_GOAL_MINUTES, 30),
        dailyPlanEnabled: readBool(KEY_DAILY_PLAN_ENABLED, false),
        dailyPlanNewShare: readNewShare(),
    };
}

/** Persist the XP-notification toggle to localStorage. */
export function setXpNotifications(enabled: boolean): void {
    try {
        localStorage.setItem(KEY_XP_NOTIF, enabled ? "true" : "false");
    } catch {
        /* no-op */
    }
}

/** Persist the badge-notification toggle to localStorage. */
export function setBadgeNotifications(enabled: boolean): void {
    try {
        localStorage.setItem(KEY_BADGE_NOTIF, enabled ? "true" : "false");
    } catch {
        /* no-op */
    }
}

/**
 * Persist the daily session goal to localStorage, clamped to
 * the 1-10 range.
 */
export function setDailySessionGoal(goal: number): void {
    try {
        const clamped = Math.max(1, Math.min(10, Math.floor(goal)));
        localStorage.setItem(KEY_DAILY_GOAL, String(clamped));
    } catch {
        /* no-op */
    }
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
        localStorage.setItem(KEY_DAILY_PLAN_NEW_SHARE, share === null ? "auto" : String(share));
    } catch {
        /* no-op */
    }
}

export const GAMIFICATION_PREF_KEYS = {
    xpNotifications: KEY_XP_NOTIF,
    badgeNotifications: KEY_BADGE_NOTIF,
    dailySessionGoal: KEY_DAILY_GOAL,
    dailyGoalMinutes: KEY_DAILY_GOAL_MINUTES,
    dailyPlanEnabled: KEY_DAILY_PLAN_ENABLED,
    dailyPlanNewShare: KEY_DAILY_PLAN_NEW_SHARE,
} as const;
