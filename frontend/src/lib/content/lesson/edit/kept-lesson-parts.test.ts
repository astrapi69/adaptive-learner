/** What an edit in the lesson creator keeps of the lesson. */

import { describe, expect, it } from "vitest";

import type { ContentLesson } from "../../../../storage/types";
import { buildLessonFromDraft, lessonToDraftInput } from "../draft-to-lesson";

const text = (id: string, body = `Text ${id}.`) => ({
  id,
  type: "theory",
  title: id,
  body,
});
const exercise = (id: string) => ({
  id,
  type: "free_text",
  prompt: `Frage ${id}`,
  accept: ["ja"],
});
const task = (id: string, ref: string) => ({
  id: `own-${id}`,
  type: "exercise",
  title: `Aufgabe ${id}`,
  theory_ref: ref,
  exercise: exercise(id),
});
const CARD = {
  id: "c1",
  stable_id: "card-0001",
  front: "print",
  back: "gibt aus",
  hint: "Ausgabe",
  audio: "assets/audio/print.mp3",
  difficulty: 2,
  tags: ["python"],
  media_type: "code",
  code_language: "python",
  code_snippet: "print('hi')",
  expected_output: "hi",
};
const lessonOf = (steps: object[], extra: object = {}) =>
  ({
    id: "01",
    title: "Lektion",
    description: "Worum es geht",
    target_language: "fr",
    source_language: "de",
    cards: [CARD],
    steps,
    ...extra,
  }) as unknown as ContentLesson;
const INTERLEAVED = lessonOf([
  text("t1"),
  task("a", "t1"),
  text("t2"),
  task("b", "t2"),
]);

/** Save an edit of the lesson; ``change`` edits the draft. */
function save(
  lesson: ContentLesson,
  change: (draft: ReturnType<typeof lessonToDraftInput>) => void = () => {},
) {
  const draft = lessonToDraftInput(lesson);
  change(draft);
  return buildLessonFromDraft(draft, { id: lesson.id, carryFrom: lesson });
}
const ids = (lesson: ContentLesson) => lesson.steps.map((step) => step.id);

describe("the steps of an edited lesson", () => {
  it("saves an unchanged lesson with the same steps in the same order", () => {
    expect(save(INTERLEAVED).steps).toEqual(INTERLEAVED.steps);
  });

  it("adds no opening text to a lesson that has none", () => {
    const lesson = lessonOf([task("a", "x"), task("b", "x")]);
    expect(ids(save(lesson))).toEqual(["own-a", "own-b"]);
  });

  it.each([
    ["deleted", ["b"], ["t1", "t2", "own-b"]],
    ["swapped", ["b", "a"], ["t1", "own-b", "t2", "own-a"]],
    [
      "added at the end",
      ["a", "b", "n"],
      ["t1", "own-a", "t2", "own-b", "step-ex-2-n"],
    ],
    [
      "added between",
      ["a", "n", "b"],
      ["t1", "own-a", "t2", "step-ex-1-n", "own-b"],
    ],
  ])(
    "keeps the texts in place when an exercise is %s",
    (_name, order, want) => {
      const saved = save(INTERLEAVED, (draft) => {
        const all = [
          ...draft.exercises,
          exercise("n") as (typeof draft.exercises)[number],
        ];
        draft.exercises = order.map((id) => all.find((ex) => ex.id === id)!);
      });
      expect(ids(saved)).toEqual(want);
    },
  );

  it("writes its own opening text anew after a rename, an authored one never", () => {
    const rename = (body: string) =>
      save(
        lessonOf([
          { ...text("theory-intro", body), title: "Lektion" },
          task("a", "theory-intro"),
        ]),
        (draft) => {
          draft.meta.title = "Neuer Titel";
        },
      ).steps[0].body;
    expect(rename("# Lektion\n\nWorum es geht")).toBe(
      "# Neuer Titel\n\nWorum es geht",
    );
    expect(rename("# Passiv\n\nEine lange Erklärung.")).toBe(
      "# Passiv\n\nEine lange Erklärung.",
    );
  });
});

describe("the cards of an edited lesson", () => {
  it("keep the fields the creator does not show", () => {
    const saved = save(INTERLEAVED, (draft) => {
      draft.cards[0].back = "schreibt auf den Bildschirm";
    });
    expect(saved.cards[0]).toMatchObject({
      ...CARD,
      back: "schreibt auf den Bildschirm",
    });
  });

  it("start without them when the card is new", () => {
    const saved = save(INTERLEAVED, (draft) => {
      draft.cards.push({ ...draft.cards[0], id: "c2" });
    });
    expect(saved.cards[1]).toMatchObject({ id: "c2", tags: [] });
    expect(saved.cards[1]).not.toHaveProperty("stable_id");
  });
});
