/**
 * Cloze ``tiles`` mode (#3927), through ``ClozeExercise`` as the lesson
 * mounts it.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ClozeExercise from "./ClozeExercise";
import type { ContentLessonExercise } from "../../../../storage/types";

const DRILL: ContentLessonExercise = {
  id: "ex-drill",
  type: "cloze",
  prompt: "Same pattern",
  card_ids: [],
  sentence: "Ich ___ morgen ___ Kino.",
  blanks: [{ accept: ["gehe", "laufe"] }, { accept: ["ins"] }],
  cloze_mode: "tiles",
  distractors: ["geht", "im", "laufe mit"],
};

const bank = () => within(screen.getByTestId("cloze-bank"));
const tap = (word: string) =>
  fireEvent.click(bank().getByRole("button", { name: word }));
const slot = (index: number) => screen.getByTestId(`cloze-slot-${index}`);

function mount(exercise: Partial<ContentLessonExercise> = {}) {
  const onComplete = vi.fn();
  render(
    <ClozeExercise
      exercise={{ ...DRILL, ...exercise }}
      onComplete={onComplete}
    />,
  );
  return onComplete;
}

describe("ClozeExercise: tiles mode", () => {
  it("shows a word bank instead of input fields", () => {
    mount();
    expect(bank().getAllByRole("button")).toHaveLength(5);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.getByTestId("cloze-submit")).toBeDisabled();
  });

  it("fills the blanks in order and grades correct", () => {
    const onComplete = mount();
    tap("gehe");
    expect(slot(0)).toHaveTextContent("gehe");
    tap("ins");
    expect(slot(1)).toHaveTextContent("ins");
    fireEvent.click(screen.getByTestId("cloze-submit"));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        correct: 2,
        total: 2,
        raw_answer: { kind: "cloze", inputs: ["gehe", "ins"] },
      }),
    );
  });

  it("puts a word back and fills the gap it left next", () => {
    mount();
    tap("geht");
    tap("ins");
    fireEvent.click(slot(0));
    expect(slot(0)).toHaveAccessibleName("Blank 1");
    expect(slot(1)).toHaveTextContent("ins");
    expect(screen.getByTestId("cloze-submit")).toBeDisabled();
    tap("gehe");
    expect(slot(0)).toHaveAccessibleName("Blank 1: gehe");
  });

  it("ignores a used word, and any word once every blank is full", () => {
    mount();
    tap("gehe");
    tap("gehe");
    expect(slot(1)).toHaveTextContent("");
    tap("im");
    tap("ins");
    expect(slot(0)).toHaveTextContent("gehe");
    expect(slot(1)).toHaveTextContent("im");
  });

  it("marks each blank and shows the answer after a wrong word", () => {
    const onComplete = mount();
    tap("geht");
    tap("ins");
    fireEvent.click(screen.getByTestId("cloze-submit"));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ correct: 1, total: 2 }),
    );
    expect(screen.getByTestId("cloze-blank-0")).toHaveAttribute(
      "data-result",
      "wrong",
    );
    expect(screen.getByTestId("cloze-blank-1")).toHaveAttribute(
      "data-result",
      "correct",
    );
    expect(screen.queryByTestId("cloze-bank")).not.toBeInTheDocument();
    fireEvent.click(slot(0));
    expect(slot(0)).toHaveTextContent("geht");
  });

  it("offers the same answer twice when two blanks share it", () => {
    const onComplete = mount({
      sentence: "___ Hund und ___ Mann",
      blanks: [{ accept: ["der"] }, { accept: ["der"] }],
      distractors: ["die"],
    });
    const [first, second] = bank().getAllByRole("button", { name: "der" });
    fireEvent.click(second);
    expect(second).toHaveAttribute("data-used", "true");
    expect(first).toHaveAttribute("data-used", "false");
    fireEvent.click(first);
    fireEvent.click(screen.getByTestId("cloze-submit"));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ correct: 2, total: 2 }),
    );
  });

  it("keeps the focus on the tapped word and on the emptied blank", () => {
    mount();
    const tile = bank().getByRole("button", { name: "gehe" });
    tile.focus();
    fireEvent.click(tile);
    expect(tile).toHaveFocus();
    slot(0).focus();
    fireEvent.click(slot(0));
    expect(slot(0)).toHaveFocus();
  });

  it("starts over with a full bank after a retry", () => {
    mount();
    tap("geht");
    tap("im");
    fireEvent.click(screen.getByTestId("cloze-submit"));
    fireEvent.click(screen.getByTestId("cloze-retry"));
    expect(
      bank()
        .getAllByRole("button")
        .filter((tile) => tile.dataset.used === "true"),
    ).toHaveLength(0);
  });

  it("shows a reviewed answer locked and graded", () => {
    render(
      <ClozeExercise
        exercise={DRILL}
        onComplete={vi.fn()}
        reviewed={{ kind: "cloze", inputs: ["geht", "ins"] }}
      />,
    );
    expect(slot(0)).toHaveTextContent("geht");
    expect(screen.getByTestId("cloze-result")).toHaveAttribute(
      "data-result",
      "wrong",
    );
  });
});
