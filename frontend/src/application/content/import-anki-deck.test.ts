/**
 * The Anki import's use case (#4253), driven with fake ports: what is saved
 * for a deck of front/back cards and cloze cards. The order of the steps is
 * proven here, not either storage mode (architecture.md "Use cases and
 * layer direction"); the backings have their own suites.
 */

import { describe, expect, it, vi } from "vitest";

import type { LessonCardDraft } from "../../lib/content/lesson/lesson-draft";
import { DEFAULT_EXERCISE_PROMPTS } from "../../lib/exercises";
import type { ContentSetEntry, SaveUserSetInput } from "../../storage/types";
import {
  importAnkiDeck,
  type ImportAnkiDeckPorts,
  type ImportAnkiDeckRequest,
} from "./import-anki-deck";

function ports(taken: string[] = []) {
  const saveUserSet = vi.fn(
    async (input: SaveUserSetInput) =>
      ({ id: input.set_id }) as unknown as ContentSetEntry,
  );
  const seam: ImportAnkiDeckPorts = {
    listOwnSetIds: async () => new Set(taken),
    saveUserSet,
    prompts: DEFAULT_EXERCISE_PROMPTS,
    partTitle: (title, part) => `${title} - Teil ${part}`,
  };
  return { seam, saved: () => saveUserSet.mock.calls[0][0], saveUserSet };
}

const card = (over: Partial<LessonCardDraft>): LessonCardDraft => ({
  id: "",
  front: "",
  back: "",
  notes: "",
  example: "",
  image: "",
  altAnswers: [],
  ...over,
});

/** ``n`` front/back cards, ids ``card-{from}`` onwards. */
const words = (n: number, from = 1) =>
  Array.from({ length: n }, (_, i) =>
    card({ id: `card-${from + i}`, front: `palabra${i}`, back: `Wort${i}` }),
  );

/** ``n`` cloze cards as ``notesToCards`` builds them. */
const gaps = (n: number, from = 1) =>
  Array.from({ length: n }, (_, i) =>
    card({
      id: `card-${from + i}`,
      front: `verbo${i}`,
      back: `Yo [...] mucho ${i}.`,
      example: `Yo verbo${i} mucho ${i}.`,
    }),
  );

const request = (
  over: Partial<ImportAnkiDeckRequest> = {},
): ImportAnkiDeckRequest => ({
  title: "Spanisch",
  sourceLanguage: "de",
  targetLanguage: "es",
  level: "A1",
  cards: words(6),
  clozeCards: [],
  ...over,
});

const exercisesOf = (lesson: SaveUserSetInput["lessons"][number]) =>
  lesson.steps.flatMap((step) => (step.exercise ? [step.exercise] : []));

describe("importAnkiDeck", () => {
  it("saves the deck as one own set with the origin anki", async () => {
    const { seam, saved } = ports();
    await importAnkiDeck(request(), seam);
    expect(saved()).toMatchObject({
      set_id: "created-spanisch",
      title: "Spanisch",
      source_language: "de",
      target_language: "es",
      level: "A1",
      origin: "anki",
    });
    expect(saved().lessons).toHaveLength(1);
  });

  it("gives the cloze cards lessons of their own, with cloze exercises only", async () => {
    const { seam, saved } = ports();
    await importAnkiDeck(
      request({ cards: words(6), clozeCards: gaps(5, 7) }),
      seam,
    );
    const [wordLesson, clozeLesson] = saved().lessons;
    expect(saved().lessons).toHaveLength(2);
    expect(wordLesson.cards.map((c) => c.front)).toContain("palabra0");
    expect(clozeLesson.cards.map((c) => c.front)).toEqual(
      gaps(5).map((c) => c.front),
    );
    expect(new Set(exercisesOf(clozeLesson).map((e) => e.type))).toEqual(
      new Set(["cloze"]),
    );
    expect(
      new Set(exercisesOf(wordLesson).map((e) => e.type)).has("cloze"),
    ).toBe(false);
  });

  it.each([1, 4, 10, 11, 23])(
    "asks every one of %i cloze cards, its gap as the answer",
    async (n) => {
      const { seam, saved } = ports();
      await importAnkiDeck(request({ cards: [], clozeCards: gaps(n) }), seam);
      const lessons = saved().lessons;
      expect(lessons.flatMap((l) => l.cards)).toHaveLength(n);
      for (const lesson of lessons) {
        const asked = exercisesOf(lesson).flatMap((e) => e.card_ids ?? []);
        expect([...asked].sort()).toEqual(lesson.cards.map((c) => c.id).sort());
      }
      const first = exercisesOf(lessons[0])[0];
      expect(first).toMatchObject({
        type: "cloze",
        sentence: "Yo ___ mucho 0.",
        blanks: [{ accept: expect.arrayContaining(["verbo0"]) }],
      });
    },
  );

  it("numbers the lessons so the front/back cards come before the cloze cards", async () => {
    const { seam, saved } = ports();
    await importAnkiDeck(
      request({ cards: words(12), clozeCards: gaps(4, 13) }),
      seam,
    );
    const lessons = saved().lessons;
    expect(lessons.map((l) => l.id)).toEqual([
      "01-lesson",
      "02-lesson",
      "03-lesson",
    ]);
    expect(lessons.map((l) => l.title)).toEqual([
      "Spanisch - Teil 1",
      "Spanisch - Teil 2",
      "Spanisch - Teil 3",
    ]);
    expect(exercisesOf(lessons[2]).every((e) => e.type === "cloze")).toBe(true);
  });

  it("never takes the id of an existing set", async () => {
    const { seam, saved } = ports(["created-spanisch"]);
    await importAnkiDeck(request(), seam);
    expect(saved().set_id).not.toBe("created-spanisch");
  });

  it("saves nothing for a deck without cards", async () => {
    const { seam, saveUserSet } = ports();
    await expect(
      importAnkiDeck(request({ cards: [], clozeCards: [] }), seam),
    ).rejects.toThrow("no cards to save");
    expect(saveUserSet).not.toHaveBeenCalled();
  });

  it("saves nothing when a lesson is invalid", async () => {
    const { seam, saveUserSet } = ports();
    await expect(importAnkiDeck(request({ title: " " }), seam)).rejects.toThrow(
      /invalid/,
    );
    expect(saveUserSet).not.toHaveBeenCalled();
  });

  it("passes a failed save on", async () => {
    const { seam } = ports();
    seam.saveUserSet = async () => {
      throw new Error("quota");
    };
    await expect(importAnkiDeck(request(), seam)).rejects.toThrow("quota");
  });
});
