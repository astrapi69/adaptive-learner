/**
 * Unit tests for the localStorage-backed gamification prefs
 * (Phase 29D).
 */

import {beforeEach, describe, expect, it} from "vitest";

import {
    GAMIFICATION_PREF_KEYS,
    readGamificationPrefs,
    setBadgeNotifications,
    setDailyGoalMinutes,
    setDailyPlanEnabled,
    setDailySessionGoal,
    setXpNotifications,
} from "./gamificationPref";

beforeEach(() => {
    localStorage.clear();
});

describe("readGamificationPrefs", () => {
    it("reads sensible defaults when nothing is persisted", () => {
        const prefs = readGamificationPrefs();
        expect(prefs.xpNotifications).toBe(true);
        expect(prefs.badgeNotifications).toBe(true);
        expect(prefs.dailySessionGoal).toBe(1);
        expect(prefs.dailyGoalMinutes).toBe(30);
    });

    it("keeps the daily plan off until the learner turns it on (#3852)", () => {
        expect(readGamificationPrefs().dailyPlanEnabled).toBe(false);
    });

    it.each([
        ["true", true],
        ["false", false],
        ["yes", false],
    ])("reads the daily plan switch stored as %j as %s (#3852)", (stored, expected) => {
        localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled, stored);
        expect(readGamificationPrefs().dailyPlanEnabled).toBe(expected);
    });

    it("reads persisted values", () => {
        localStorage.setItem(GAMIFICATION_PREF_KEYS.xpNotifications, "false");
        localStorage.setItem(GAMIFICATION_PREF_KEYS.badgeNotifications, "false");
        localStorage.setItem(GAMIFICATION_PREF_KEYS.dailySessionGoal, "3");
        localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyGoalMinutes, "45");
        const prefs = readGamificationPrefs();
        expect(prefs.xpNotifications).toBe(false);
        expect(prefs.badgeNotifications).toBe(false);
        expect(prefs.dailySessionGoal).toBe(3);
        expect(prefs.dailyGoalMinutes).toBe(45);
    });
});

describe("setters", () => {
    it("setXpNotifications persists", () => {
        setXpNotifications(false);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.xpNotifications),
        ).toBe("false");
    });

    it("setBadgeNotifications persists", () => {
        setBadgeNotifications(false);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.badgeNotifications),
        ).toBe("false");
    });

    it("setDailySessionGoal clamps to [1, 10]", () => {
        setDailySessionGoal(0);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailySessionGoal),
        ).toBe("1");
        setDailySessionGoal(100);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailySessionGoal),
        ).toBe("10");
        setDailySessionGoal(5);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailySessionGoal),
        ).toBe("5");
    });

    it("setDailyGoalMinutes clamps to [5, 600]", () => {
        setDailyGoalMinutes(0);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailyGoalMinutes),
        ).toBe("5");
        setDailyGoalMinutes(1000);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailyGoalMinutes),
        ).toBe("600");
        setDailyGoalMinutes(45);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailyGoalMinutes),
        ).toBe("45");
    });

    it("setDailyPlanEnabled persists both states (#3852)", () => {
        setDailyPlanEnabled(true);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled),
        ).toBe("true");
        setDailyPlanEnabled(false);
        expect(
            localStorage.getItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled),
        ).toBe("false");
    });
});
