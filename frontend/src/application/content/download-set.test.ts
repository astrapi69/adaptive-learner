/**
 * The guarded set download (#4336), on both real storage backings.
 *
 * ``useContentSetActions.update-guard.test.ts`` and
 * ``held-set-download.test.tsx`` drive the use case through its screens on a
 * faked storage. This file runs it on ``getStorage()`` itself, once as the
 * server backing (its HTTP calls answered here) and once as the browser
 * backing (IndexedDB), so "nothing is downloaded before the answer" is
 * proven in both modes (#2053).
 */

import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyHeldDownload,
  requestSetDownload,
  setDownloadPorts,
  type SetDownloadPorts,
} from "./download-set";
import { _resetStorageCacheForTests } from "../../storage";
import { _resetDbForTests, getDb } from "../../storage/dexie/db";
import type { LessonProgressRow } from "../../storage/dexie/db-rows";
import type { ContentSetEntry } from "../../storage/types";

const TARGET = { source: "jane/held-demo", setId: "helddemo" };

/** The source's current version: lesson 02 only, lesson 01 is gone. */
const SOURCE_FILES: Record<string, string> = {
  "manifest.yaml": `
schema_version: "1.3"
sets:
  - id: helddemo
    title: "Held Demo"
    target_language: fr
    source_language: de
    level: A1
    version: "2.0.0"
    lesson_count: 1
    domain: language
    path: sets/de/helddemo
`,
  "sets/de/helddemo/manifest.yaml": `
metadata:
  lessons:
    - "02.json"
`,
  "sets/de/helddemo/lessons/02.json": JSON.stringify({
    id: "02",
    title: "Begrüßung",
    target_language: "fr",
    source_language: "de",
    cards: [],
    steps: [{ id: "s1", type: "theory", title: "T", body: "Text" }],
  }),
};

function progressIn(lesson: string): LessonProgressRow {
  const at = "2026-12-01T10:00:00Z";
  return {
    id: "p1",
    user_id: "u1",
    source: TARGET.source,
    set_id: TARGET.setId,
    lesson_filename: lesson,
    status: "completed",
    step_results: {},
    started_at: at,
    updated_at: at,
    completed_at: at,
  } as unknown as LessonProgressRow;
}

let serverProgress: LessonProgressRow[];
let serverWrites: string[];

/** GitHub's raw host for both modes; the app's own server for the API mode. */
async function answer(input: RequestInfo | URL, init?: RequestInit) {
  const url = String(input instanceof Request ? input.url : input);
  const { hostname } = new URL(url, "http://localhost");
  if (hostname === "raw.githubusercontent.com") {
    const body = SOURCE_FILES[url.split("/main/")[1]];
    return new Response(body ?? "", { status: body ? 200 : 404 });
  }
  if ((init?.method ?? "GET") !== "GET") serverWrites.push(url);
  if (url.includes("/lesson-progress")) return Response.json(serverProgress);
  if (url.includes("/download")) return Response.json({ id: TARGET.setId });
  return Response.json([]);
}

const MODES = [
  {
    mode: "api",
    seed: async (row: LessonProgressRow) => void serverProgress.push(row),
    isDownloaded: async () => serverWrites.some((u) => u.includes("/download")),
  },
  {
    mode: "dexie",
    seed: async (row: LessonProgressRow) =>
      void (await getDb().lessonProgress.put(row)),
    isDownloaded: async () => (await getDb().contentSets.count()) > 0,
  },
] as const;

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem("adaptive-learner.user_id", "u1");
  serverProgress = [];
  serverWrites = [];
  vi.stubGlobal("fetch", vi.fn(answer));
  await _resetDbForTests();
  await getDb().contentSets.clear();
  await getDb().contentSetFiles.clear();
  await getDb().lessonProgress.clear();
});

afterEach(() => {
  localStorage.clear();
  _resetStorageCacheForTests();
  vi.unstubAllGlobals();
});

describe.each(MODES)("a set download, $mode mode", (backing) => {
  beforeEach(() => {
    localStorage.setItem("adaptive-learner.storage_mode", backing.mode);
    _resetStorageCacheForTests();
  });

  it("holds a version that drops a lesson with progress, until the yes", async () => {
    await backing.seed(progressIn("01.json"));
    const ports = setDownloadPorts();

    const outcome = await requestSetDownload(TARGET, ports);

    if (outcome.status !== "held") throw new Error("not held");
    expect(outcome.held.impact.lostLessons).toEqual(["01.json"]);
    expect(await backing.isDownloaded()).toBe(false);

    await applyHeldDownload(outcome.held, true, ports);
    expect(await backing.isDownloaded()).toBe(true);
  });

  it.each([
    ["without progress in the set", null],
    ["when the lesson with progress is still offered", "02.json"],
  ])("downloads at once %s", async (_case, lesson) => {
    if (lesson) await backing.seed(progressIn(lesson));
    const outcome = await requestSetDownload(TARGET, setDownloadPorts());
    expect(outcome.status).toBe("downloaded");
    expect(await backing.isDownloaded()).toBe(true);
  });
});

describe("a set download, steps", () => {
  function ports(over: Partial<SetDownloadPorts> = {}): SetDownloadPorts {
    return {
      userId: "u1",
      assess: vi.fn(async () => null),
      plan: vi.fn(),
      download: vi.fn(async () => ({ id: "helddemo" }) as ContentSetEntry),
      migrateKeys: vi.fn(async () => undefined),
      archiveRetired: vi.fn(async () => 0),
      carryOver: vi.fn(async () => 0),
      retireUnservable: vi.fn(async () => undefined),
      ...over,
    };
  }

  it("downloads when the comparison itself fails", async () => {
    const outcome = await requestSetDownload(
      TARGET,
      ports({ assess: () => Promise.reject(new Error("offline")) }),
    );
    expect(outcome.status).toBe("downloaded");
  });

  it("passes a failed download on and leaves the rows alone", async () => {
    const failing = ports({
      download: () => Promise.reject(new Error("HTTP 500")),
    });
    await expect(requestSetDownload(TARGET, failing)).rejects.toThrow(
      "HTTP 500",
    );
    expect(failing.migrateKeys).not.toHaveBeenCalled();
  });

  it("downloads without touching rows when nobody is signed in", async () => {
    const anonymous = ports({ userId: null });
    const outcome = await requestSetDownload(TARGET, anonymous);
    expect(outcome.status).toBe("downloaded");
    expect(anonymous.migrateKeys).not.toHaveBeenCalled();
    expect(anonymous.archiveRetired).not.toHaveBeenCalled();
  });
});
