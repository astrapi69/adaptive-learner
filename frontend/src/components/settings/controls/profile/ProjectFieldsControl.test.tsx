/**
 * ProjectFieldsControl (#4386) — the Settings > Learning editor for the
 * active project's fields (topic, goal, timeframe, daily minutes,
 * current problem). Loads the active project from learnerState +
 * projects.get and saves through projects.update, in both storage modes.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getProject = vi.fn();
const updateProject = vi.fn();
const notifyError = vi.hoisted(() => vi.fn());

vi.mock("../../../../utils/notify", () => ({
  notify: { error: notifyError },
}));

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

beforeEach(() => vi.clearAllMocks());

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

  it("offers nothing to save when the project cannot be loaded", async () => {
    getProject.mockRejectedValue(new Error("gone"));
    render(<ProjectFieldsControl />);
    expect(
      await screen.findByTestId("project-fields-load-failed"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("project-fields-save")).toBeNull();
    expect(updateProject).not.toHaveBeenCalled();
  });

  it("tells the learner when saving fails", async () => {
    const reason = new Error("disk full");
    getProject.mockResolvedValue(PROJECT);
    updateProject.mockRejectedValue(reason);
    render(<ProjectFieldsControl />);
    fireEvent.click(await screen.findByTestId("project-fields-save"));
    await waitFor(() =>
      expect(notifyError).toHaveBeenCalledWith(expect.any(String), {
        error: reason,
      }),
    );
    expect(screen.queryByTestId("project-fields-saved")).toBeNull();
  });

  it.each([
    ["blank topic", "topic", " "],
    ["blank goal", "goal", ""],
    ["blank timeframe", "timeframe", ""],
    ["no minutes", "daily-minutes", "0"],
    ["part of a minute", "daily-minutes", "1.5"],
  ])("cannot save with %s", async (_name, field, value) => {
    getProject.mockResolvedValue(PROJECT);
    render(<ProjectFieldsControl />);
    fireEvent.change(await screen.findByTestId(`project-field-${field}`), {
      target: { value },
    });
    expect(screen.getByTestId("project-fields-save")).toBeDisabled();
  });
});
