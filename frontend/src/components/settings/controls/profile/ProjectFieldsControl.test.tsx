/**
 * ProjectFieldsControl (#4386) — the Settings > Learning editor for the
 * active project's fields (topic, goal, timeframe, daily minutes,
 * current problem). Loads the active project from learnerState +
 * projects.get and saves through projects.update, in both storage modes.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const getProject = vi.fn();
const updateProject = vi.fn();

vi.mock("../../../../storage", () => ({
  getStorage: () => ({
    projects: {
      get: getProject,
      update: updateProject,
    },
  }),
}));

vi.mock("../../../../lib/learning/learnerState", () => ({
  readLearnerState: () => ({ userId: "u1", projectId: "p1", language: "de" }),
}));

vi.mock("../../../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    lang: "de",
    setLang: vi.fn(),
  }),
}));

import ProjectFieldsControl from "./ProjectFieldsControl";
import type { LearningProject } from "../../../../types/domain";

const PROJECT: LearningProject = {
  id: "p1",
  user_id: "u1",
  topic: "Spanish",
  goal: "Hold a conversation",
  timeframe: "3 months",
  daily_minutes: 20,
  current_problem: "Vocabulary",
  active: true,
  kind: "standard",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("ProjectFieldsControl (#4386)", () => {
  it("loads the active project's fields into the inputs", async () => {
    getProject.mockResolvedValue(PROJECT);
    render(<ProjectFieldsControl />);
    expect(await screen.findByTestId("project-field-topic")).toHaveValue(
      "Spanish",
    );
    expect(screen.getByTestId("project-field-goal")).toHaveValue(
      "Hold a conversation",
    );
    expect(screen.getByTestId("project-field-timeframe")).toHaveValue(
      "3 months",
    );
    expect(screen.getByTestId("project-field-daily-minutes")).toHaveValue(20);
    expect(screen.getByTestId("project-field-current-problem")).toHaveValue(
      "Vocabulary",
    );
  });

  it("saves the edited fields through projects.update", async () => {
    getProject.mockResolvedValue(PROJECT);
    updateProject.mockResolvedValue({ ...PROJECT, topic: "French" });
    render(<ProjectFieldsControl />);
    await screen.findByTestId("project-field-topic");
    fireEvent.change(screen.getByTestId("project-field-topic"), {
      target: { value: "French" },
    });
    fireEvent.change(screen.getByTestId("project-field-daily-minutes"), {
      target: { value: "30" },
    });
    fireEvent.click(screen.getByTestId("project-fields-save"));
    await waitFor(() => {
      expect(updateProject).toHaveBeenCalledWith("p1", {
        topic: "French",
        goal: "Hold a conversation",
        timeframe: "3 months",
        daily_minutes: 30,
        current_problem: "Vocabulary",
      });
    });
    expect(
      await screen.findByTestId("project-fields-saved"),
    ).toBeInTheDocument();
  });
});
