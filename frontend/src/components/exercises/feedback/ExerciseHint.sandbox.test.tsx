/**
 * #4141 — revealing a hint inside an exercise sandbox records nothing.
 *
 * The Lesson Creator's preview renders the real renderers, and the hint's
 * reveal is the one renderer path that writes for the learner: it spends
 * the configured XP and marks the exercise as hinted for the SRS layer.
 * Outside a sandbox both happen (pinned here first, the reveal had no test);
 * inside one neither does, while the hint itself still shows.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const spendXp = vi.fn(async () => {});

vi.mock("../../../lib/hints/hintPref", () => ({
  readHintsEnabled: () => true,
  readHintXpCost: () => 5,
}));

vi.mock("../../../storage", () => ({
  getStorage: () => ({ gamification: { spendXp } }),
}));

import ExerciseHint from "./ExerciseHint";
import { ExerciseSandboxProvider } from "../shell/exercise-sandbox";
import { clearHintUsage, wasHintUsed } from "../../../lib/hints/hint-usage";
import { setUserId } from "../../../lib/learning/learnerState";
import type { ContentLessonExercise } from "../../../storage/types";

const FREE_TEXT: ContentLessonExercise = {
  id: "ex-hint",
  type: "free_text",
  prompt: "How do you say 'Thank you'?",
  card_ids: [],
  accept: ["Merci"],
  distractors: [],
};

beforeEach(() => {
  localStorage.clear();
  setUserId("learner-1");
  spendXp.mockClear();
  clearHintUsage();
});

describe("ExerciseHint reveal (#594, #4141)", () => {
  it("outside a sandbox: spends the XP cost and marks the hint as used", () => {
    render(<ExerciseHint exercise={FREE_TEXT} submitted={false} />);
    expect(screen.getByTestId("exercise-hint-reveal")).toHaveTextContent(
      "5 XP",
    );
    fireEvent.click(screen.getByTestId("exercise-hint-reveal"));
    expect(spendXp).toHaveBeenCalledWith("learner-1", 5, "hint_revealed");
    expect(wasHintUsed("ex-hint")).toBe(true);
  });

  it("inside a sandbox: shows the hint, spends nothing, marks nothing", () => {
    render(
      <ExerciseSandboxProvider>
        <ExerciseHint exercise={FREE_TEXT} submitted={false} />
      </ExerciseSandboxProvider>,
    );
    // #4343 - the preview charges nothing, so the button names no price.
    expect(screen.getByTestId("exercise-hint-reveal")).not.toHaveTextContent(
      "XP",
    );
    fireEvent.click(screen.getByTestId("exercise-hint-reveal"));
    expect(screen.getByTestId("exercise-hint-hint-0")).toBeInTheDocument();
    expect(spendXp).not.toHaveBeenCalled();
    expect(wasHintUsed("ex-hint")).toBe(false);
  });
});
