/**
 * The store side of "generate exercises for a set" (AIX-06): the set is
 * rewritten whole after each lesson, and the rewrite keeps what the set is
 * (#4253). Before, every origin but "adaptive" and "imported" came back as
 * "analysis", which moved the set's badge and the route of its Edit button.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const listLessons = vi.fn();
const getLesson = vi.fn();
const saveUserSet = vi.fn();

vi.mock("../../../storage", () => ({
  getStorage: () => ({
    contentLoader: { listLessons, getLesson, saveUserSet },
  }),
}));

import type { ContentLesson, ContentSetEntry } from "../../../storage/types";
import type { ResolvedAiProvider } from "../providers/resolve-provider";
import { buildSetBatchDeps } from "./set-batch-deps";

const LESSON = {
  id: "01-lesson",
  title: "Tiere",
  estimated_minutes: 5,
  cards: [{ id: "c1", front: "perro", back: "Hund", tags: [] }],
  steps: [{ id: "intro", type: "theory", title: "Tiere", body: "Der Hund." }],
} as unknown as ContentLesson;

const ENTRY: ContentSetEntry = {
  source: "user-generated",
  branch: "",
  id: "my-set",
  title: "Meine Tiere",
  title_native: "Mis animales",
  language: "es",
  target_language: "es",
  source_language: "de",
  level: "A1",
  domain: "imported",
  version: "1.0.0",
  lesson_count: 1,
  description: "Eigene Karten",
  tags: [],
  cover_image: null,
  cached_version: "1.0.0",
  update_available: false,
};

const CONFIG = {
  provider: "anthropic",
  model: "test-model",
  apiKey: "test-key",
} as unknown as ResolvedAiProvider;

/** Load the set's lessons and save the first one again, as a batch does. */
async function resave(domain: string) {
  const deps = buildSetBatchDeps({ ...ENTRY, domain }, CONFIG, "Fill the gap");
  const [first] = await deps.loadLessons();
  await deps.saveLessonExercises(first, []);
  expect(saveUserSet).toHaveBeenCalledOnce();
  return saveUserSet.mock.calls[0][0];
}

beforeEach(() => {
  vi.clearAllMocks();
  listLessons.mockResolvedValue({ lessons: ["01-lesson.json"] });
  getLesson.mockResolvedValue(LESSON);
  saveUserSet.mockResolvedValue(ENTRY);
});

describe("buildSetBatchDeps", () => {
  it("rewrites the whole set under its own id", async () => {
    const saved = await resave("imported");
    expect(saved).toMatchObject({
      set_id: "my-set",
      title: "Meine Tiere",
      title_native: "Mis animales",
      target_language: "es",
      source_language: "de",
      level: "A1",
    });
    expect(saved.lessons).toEqual([LESSON]);
  });

  it.each(["analysis", "adaptive", "imported", "authored", "anki"])(
    "keeps the origin %s",
    async (origin) => {
      expect((await resave(origin)).origin).toBe(origin);
    },
  );

  it("saves a set without a known origin as an analysis set", async () => {
    expect((await resave("language")).origin).toBe("analysis");
  });
});
