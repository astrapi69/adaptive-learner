export { isFirstAttempt } from "./first-attempt";
export {
  GAMIFICATION_PREF_KEYS,
  readGamificationPrefs,
  setBadgeNotifications,
  setXpNotifications,
} from "./gamificationPref";
export type { GamificationPrefs } from "./gamificationPref";
export { calculateLessonSessionXp, computeStars } from "./lesson-xp";
export type {
  CalculateLessonSessionXpInput,
  XPAward,
  XPBreakdown,
} from "./lesson-xp";
export { buildLevelMilestones } from "./levelMilestones";
export type { LevelMilestone } from "./levelMilestones";
export { createSelectionStore } from "./selection-store";
export type { SelectionState, SelectionStore } from "./selection-store";
export { currentStreakDays } from "./streak";
export { isUnlocked } from "./unlockables";
export type { UnlockCondition, UnlockContext } from "./unlockables";
export { XP_SPENT_EVENT, emitXpSpent } from "./xp-spent-event";
export type { XpSpentDetail } from "./xp-spent-event";
