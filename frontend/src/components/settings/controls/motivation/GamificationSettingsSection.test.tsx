/**
 * Unit tests for GamificationSettingsSection (#3851).
 *
 * Covers the daily-goal-in-minutes control with its progress ring,
 * the minutes input, and persistence via setDailyGoalMinutes.
 */

import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen, fireEvent} from "@testing-library/react";

import GamificationSettingsSection from "./GamificationSettingsSection";

const listLessonProgress = vi.fn();
const getStreak = vi.fn();

vi.mock("../../../../storage", () => ({
    getStorage: () => ({
        lessonProgress: {list: listLessonProgress},
        gamification: {getStreak},
    }),
}));
vi.mock("../../../../lib/learning/learnerState", () => ({
    readLearnerState: () => ({userId: "u1"}),
}));

const renderSection = () => {
    return render(<GamificationSettingsSection />);
};

beforeEach(() => {
    localStorage.clear();
    listLessonProgress.mockReset();
    getStreak.mockReset();
    getStreak.mockResolvedValue({weekend_mode: false});
    listLessonProgress.mockResolvedValue([]);
});

describe("GamificationSettingsSection", () => {
    it("renders the daily goal minutes input", () => {
        renderSection();
        expect(
            screen.getByTestId("settings-daily-goal-minutes-input"),
        ).toBeInTheDocument();
    });

    it("renders the daily goal progress ring", () => {
        renderSection();
        expect(
            screen.getByTestId("daily-goal-progress-ring"),
        ).toBeInTheDocument();
    });

    it("persists the daily goal minutes via setDailyGoalMinutes", () => {
        renderSection();
        const input = screen.getByTestId(
            "settings-daily-goal-minutes-input",
        );
        fireEvent.change(input, {target: {value: "45"}});
        expect(
            localStorage.getItem(
                "adaptive-learner.gamification.daily_goal_minutes",
            ),
        ).toBe("45");
    });

    it("clamps the daily goal minutes to [5, 600]", () => {
        renderSection();
        const input = screen.getByTestId(
            "settings-daily-goal-minutes-input",
        );
        fireEvent.change(input, {target: {value: "0"}});
        expect(
            localStorage.getItem(
                "adaptive-learner.gamification.daily_goal_minutes",
            ),
        ).toBe("5");
        fireEvent.change(input, {target: {value: "1000"}});
        expect(
            localStorage.getItem(
                "adaptive-learner.gamification.daily_goal_minutes",
            ),
        ).toBe("600");
    });

    it("shows today's progress in the ring", async () => {
        const today = new Date().toISOString().slice(0, 10);
        listLessonProgress.mockResolvedValue([
            {
                id: "lp-1",
                user_id: "u1",
                source: "s",
                set_id: "set",
                lesson_filename: "lesson.json",
                status: "completed",
                time_spent_seconds: 900, // 15 minutes
                updated_at: `${today}T10:00:00Z`,
            },
        ]);
        renderSection();
        await screen.findByTestId("daily-goal-progress-ring");
        const ring = screen.getByTestId("daily-goal-progress-ring");
        expect(ring).toHaveAttribute("aria-valuenow", "15");
        expect(ring).toHaveAttribute("aria-valuemax", "30");
    });

    it("shows the daily plan switch off by default (#3852)", () => {
        renderSection();
        expect(screen.getByTestId("settings-daily-plan-toggle")).not.toBeChecked();
    });

    it("shows a stored daily plan switch as on (#3852)", () => {
        localStorage.setItem("adaptive-learner.gamification.daily_plan_enabled", "true");
        renderSection();
        expect(screen.getByTestId("settings-daily-plan-toggle")).toBeChecked();
    });

    it("persists both states of the daily plan switch (#3852)", () => {
        renderSection();
        const toggle = screen.getByTestId("settings-daily-plan-toggle");
        fireEvent.click(toggle);
        expect(toggle).toBeChecked();
        expect(
            localStorage.getItem("adaptive-learner.gamification.daily_plan_enabled"),
        ).toBe("true");
        fireEvent.click(toggle);
        expect(toggle).not.toBeChecked();
        expect(
            localStorage.getItem("adaptive-learner.gamification.daily_plan_enabled"),
        ).toBe("false");
    });

    it("offers the share of new material only while the plan is on (#3852)", () => {
        renderSection();
        expect(screen.queryByTestId("settings-daily-plan-new-share")).not.toBeInTheDocument();
        fireEvent.click(screen.getByTestId("settings-daily-plan-toggle"));
        const select = screen.getByTestId("settings-daily-plan-new-share");
        expect(select).toHaveValue("auto");
        expect(
            Array.from((select as HTMLSelectElement).options).map((o) => o.value),
        ).toEqual(["auto", "25", "50", "75"]);
    });

    it("persists the chosen share of new material (#3852)", () => {
        localStorage.setItem("adaptive-learner.gamification.daily_plan_enabled", "true");
        renderSection();
        const select = screen.getByTestId("settings-daily-plan-new-share");
        fireEvent.change(select, {target: {value: "50"}});
        expect(select).toHaveValue("50");
        expect(
            localStorage.getItem("adaptive-learner.gamification.daily_plan_new_share"),
        ).toBe("50");
        fireEvent.change(select, {target: {value: "auto"}});
        expect(
            localStorage.getItem("adaptive-learner.gamification.daily_plan_new_share"),
        ).toBe("auto");
    });
});
