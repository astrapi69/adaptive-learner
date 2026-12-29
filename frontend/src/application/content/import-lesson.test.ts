import { describe, expect, it, vi } from "vitest";

import type { ImportedSet } from "../../lib/content/lesson/fork/lesson-import";
import type {
  ContentLesson,
  ContentSetEntry,
  SaveUserSetInput,
} from "../../storage/types";
import { importLessonSet, type LessonImportPorts } from "./import-lesson";

const LESSON = {
  id: "l1",
  title: "Lesson",
  contributed_by: "Jane Doe",
  steps: [],
  cards: [],
} as unknown as ContentLesson;

const SET: ImportedSet = {
  set_id: "imported-spanish",
  title: "Spanish",
  language: "es",
  target_language: "es",
  source_language: "de",
  level: "A1",
  description: null,
  lessons: [LESSON],
};

/** Ports that write down the order they are called in. */
function ports(taken: string[] = [], failing = false) {
  const calls: string[] = [];
  const saveUserSet = vi.fn(async (input: SaveUserSetInput) => {
    calls.push("save");
    if (failing) throw new Error("disk full");
    return { id: input.set_id } as unknown as ContentSetEntry;
  });
  const seam: LessonImportPorts = {
    listOwnSetIds: async () => new Set(taken),
    saveUserSet,
    planCarryOver: async () => {
      calls.push("plan");
      return async () => {
        calls.push("apply");
      };
    },
    copyLabel: "Kopie",
  };
  return { seam, calls, saveUserSet };
}

describe("importLessonSet (#4370)", () => {
  it("saves a new set as an import and answers with its entry", async () => {
    const { seam, saveUserSet, calls } = ports();
    await expect(importLessonSet(SET, "ask", seam)).resolves.toEqual({
      status: "saved",
      entry: { id: "imported-spanish" },
      title: "Spanish",
    });
    expect(saveUserSet.mock.calls[0][0]).toMatchObject({
      set_id: "imported-spanish",
      origin: "imported",
      attribution: { author: "Jane Doe" },
      lessons: [{ id: "l1", variation_of: "l1" }],
    });
    expect(calls).toEqual(["save"]);
  });

  it("saves nothing while the id is taken and nobody decided", async () => {
    const { seam, calls } = ports(["imported-spanish"]);
    await expect(importLessonSet(SET, "ask", seam)).resolves.toEqual({
      status: "collision",
    });
    expect(calls).toEqual([]);
  });

  it("saves a copy beside the taken id, with the word of the UI", async () => {
    const { seam, saveUserSet } = ports([
      "imported-spanish",
      "imported-spanish-copy",
    ]);
    const result = await importLessonSet(SET, "copy", seam);
    expect(result).toMatchObject({ title: "Spanish (Kopie)" });
    expect(saveUserSet.mock.calls[0][0]).toMatchObject({
      set_id: "imported-spanish-copy-2",
      title: "Spanish (Kopie)",
    });
  });

  it("plans the progress before an overwrite and applies it after", async () => {
    const { seam, calls } = ports(["imported-spanish"]);
    await importLessonSet(SET, "overwrite", seam);
    expect(calls).toEqual(["plan", "save", "apply"]);
  });

  it("leaves the progress alone when the overwrite cannot be saved", async () => {
    const { seam, calls } = ports(["imported-spanish"], true);
    await expect(importLessonSet(SET, "overwrite", seam)).rejects.toThrow(
      "disk full",
    );
    expect(calls).toEqual(["plan", "save"]);
  });
});
