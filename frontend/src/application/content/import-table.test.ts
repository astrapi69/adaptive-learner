import { describe, expect, it, vi } from "vitest";

import { rowsToCards } from "../../lib/content/lesson/table/table-import";
import { DEFAULT_EXERCISE_PROMPTS } from "../../lib/exercises";
import type { ContentSetEntry, SaveUserSetInput } from "../../storage/types";
import {
  importTable,
  type ImportTablePorts,
  type ImportTableRequest,
} from "./import-table";

const PNG = "data:image/png;base64,iVBORw0KGgo=";

function ports(taken: string[] = []) {
  const saveUserSet = vi.fn(
    async (input: SaveUserSetInput) =>
      ({ id: input.set_id }) as unknown as ContentSetEntry,
  );
  const seam: ImportTablePorts = {
    listOwnSetIds: async () => new Set(taken),
    saveUserSet,
    prompts: DEFAULT_EXERCISE_PROMPTS,
    partTitle: (title, part) => `${title} - Teil ${part}`,
  };
  return { seam, saved: () => saveUserSet.mock.calls[0][0], saveUserSet };
}

const table = (n: number, extra: (i: number) => string[] = () => []) =>
  rowsToCards(
    Array.from({ length: n }, (_, i) => [`wort${i}`, `word${i}`, ...extra(i)]),
    ["front", "back", "example", "image"],
    new Map([["a.png", PNG]]),
  ).cards;

const request = (
  over: Partial<ImportTableRequest> = {},
): ImportTableRequest => ({
  title: "Kapitel 1",
  sourceLanguage: "en",
  targetLanguage: "de",
  level: "A2",
  cards: table(6),
  ...over,
});

const typesOf = (input: SaveUserSetInput) =>
  new Set(
    input.lessons.flatMap((l) =>
      l.steps.flatMap((s) => (s.exercise ? [s.exercise.type] : [])),
    ),
  );

describe("importTable", () => {
  it("saves one lesson as one own set", async () => {
    const { seam, saved } = ports();
    await importTable(request(), seam);
    expect(saved()).toMatchObject({
      set_id: "created-kapitel-1",
      title: "Kapitel 1",
      source_language: "en",
      target_language: "de",
      level: "A2",
      origin: "authored",
    });
    expect(saved().lessons).toHaveLength(1);
    expect(typesOf(saved())).toEqual(
      new Set(["matching", "free_text", "multiple_choice"]),
    );
  });

  it("builds all six exercise types from example and image columns", async () => {
    const { seam, saved } = ports();
    await importTable(
      request({ cards: table(6, (i) => [`Das wort${i} hier.`, "a.png"]) }),
      seam,
    );
    expect(typesOf(saved()).size).toBe(6);
  });

  it.each([4, 6, 7, 10, 11, 16, 25])(
    "practises every card of a table of %i",
    async (n) => {
      const { seam, saved } = ports();
      await importTable(
        request({ cards: table(n, (i) => [`Das wort${i} hier.`, "a.png"]) }),
        seam,
      );
      for (const lesson of saved().lessons) {
        const practised = new Set(
          lesson.steps.flatMap((s) => s.exercise?.card_ids ?? []),
        );
        expect(lesson.cards.filter((c) => !practised.has(c.id))).toEqual([]);
      }
      expect(saved().lessons.flatMap((l) => l.cards)).toHaveLength(n);
    },
  );

  it("numbers the lessons of a long table so they sort in table order", async () => {
    const { seam, saved } = ports();
    await importTable(request({ cards: table(105) }), seam);
    const ids = saved().lessons.map((l) => l.id);
    expect(ids).toHaveLength(11);
    expect([...ids].sort()).toEqual(ids);
    expect(saved().lessons[1].title).toBe("Kapitel 1 - Teil 2");
  });

  it("never takes the id of an existing set", async () => {
    const { seam, saved } = ports(["created-kapitel-1"]);
    await importTable(request(), seam);
    expect(saved().set_id).not.toBe("created-kapitel-1");
  });

  it("marks a table in one language as knowledge content", async () => {
    const { seam, saved } = ports();
    await importTable(request({ sourceLanguage: "de" }), seam);
    expect(saved().lessons[0].domain).toBe("knowledge");
    expect(saved().level).toBe("");
  });

  it("accepts repeated translations and a non-Latin title", async () => {
    const { seam, saveUserSet } = ports();
    const same = rowsToCards(
      [
        ["a", "x"],
        ["b", "x"],
        ["c", "x"],
        ["d", "x"],
        ["a", "y"],
      ],
      ["front", "back"],
    ).cards;
    await importTable(request({ title: "Κεφάλαιο 1", cards: same }), seam);
    expect(saveUserSet).toHaveBeenCalledOnce();
  });

  it("saves nothing when a lesson is invalid", async () => {
    const { seam, saveUserSet } = ports();
    await expect(importTable(request({ title: " " }), seam)).rejects.toThrow(
      /invalid/,
    );
    expect(saveUserSet).not.toHaveBeenCalled();
  });

  it("passes a failed save on", async () => {
    const { seam } = ports();
    seam.saveUserSet = async () => {
      throw new Error("quota");
    };
    await expect(importTable(request(), seam)).rejects.toThrow("quota");
  });
});
