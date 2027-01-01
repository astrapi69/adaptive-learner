import "fake-indexeddb/auto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getDb } from "../../storage/dexie/db";
import { apiStorage } from "../../storage/api-storage";
import { dexieStorage } from "../../storage/dexie-storage";
import * as storageModule from "../../storage";
import type { LessonProgress } from "../../storage/types";
import {
  restartSet,
  restartSetPorts,
  type RestartSetPorts,
} from "./restart-set";

const SET = { source: "owner/repo", setId: "fr-a1" };

const row = (over: Partial<LessonProgress>) =>
  ({
    source: SET.source,
    set_id: SET.setId,
    lesson_filename: "01.json",
    status: "completed",
    ...over,
  }) as LessonProgress;

describe("restartSet", () => {
  function fakePorts(rows: LessonProgress[], log: string[] = []) {
    const ports: RestartSetPorts = {
      listProgress: async () => rows,
      giveUpAttempt: async (r) => log.push(`lesson ${r.lesson_filename}`),
      startRun: async (setId) => log.push(`run ${setId}`),
      activate: (source, setId) => log.push(`active ${source} ${setId}`),
    };
    return { ports, log };
  }

  it("starts every begun lesson of the set over, then the run, then the set", async () => {
    const { ports, log } = fakePorts([
      row({}),
      row({ lesson_filename: "02.json", status: "paused" }),
      row({ lesson_filename: "03.json", status: "abandoned" }),
      row({ lesson_filename: "04.json", set_id: "fr-a2" }),
      row({ lesson_filename: "05.json", source: "other/repo" }),
    ]);
    await restartSet(SET, ports);
    expect(log).toEqual([
      "lesson 01.json",
      "lesson 02.json",
      "run fr-a1",
      "active owner/repo fr-a1",
    ]);
  });

  it("opens a run for a set without any started lesson", async () => {
    const { ports, log } = fakePorts([]);
    await restartSet(SET, ports);
    expect(log).toEqual(["run fr-a1", "active owner/repo fr-a1"]);
  });

  it.each(["giveUpAttempt", "startRun"] as const)(
    "leaves the set finished when %s fails",
    async (step) => {
      const { ports, log } = fakePorts([row({})]);
      ports[step] = vi.fn().mockRejectedValue(new Error("disk full"));
      await expect(restartSet(SET, ports)).rejects.toThrow("disk full");
      expect(log.join()).not.toContain("active");
    },
  );
});

describe("a lesson given up and started again (browser storage)", () => {
  const USER = "learner-1";
  const LESSON = {
    source: SET.source,
    set_id: SET.setId,
    lesson_filename: "01.json",
  };
  const write = (body: object) =>
    dexieStorage.lessonProgress.upsert(USER, { ...LESSON, ...body });

  beforeEach(async () => {
    await getDb().lessonProgress.clear();
    await write({ step_result: { step_id: "s1", correct: 3, total: 4 } });
    await write({ mark_completed: true });
  });

  it("keeps best score, attempts and history", async () => {
    const before = await write({});
    expect(await write({ mark_abandoned: true })).toMatchObject({
      status: "abandoned",
      step_results: {},
      score_total: 0,
      attempts: 1,
      best_score_correct: 3,
      best_score_total: 4,
      attempt_history: before.attempt_history,
    });
  });

  it.each([
    ["an answer", { step_result: { step_id: "s1", correct: 1, total: 4 } }],
    ["a step further", { current_step: 2 }],
  ])("is under way again after %s, so it can be paused", async (_, body) => {
    await write({ mark_abandoned: true });
    expect(await write(body)).toMatchObject({
      status: "in_progress",
      abandoned_at: null,
    });
    expect((await write({ mark_paused: true })).status).toBe("paused");
  });

  it("stays given up when only time is written", async () => {
    await write({ mark_abandoned: true });
    expect((await write({ time_spent_seconds_delta: 5 })).status).toBe(
      "abandoned",
    );
  });
});

describe("restartSetPorts", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("asks the server for the same two steps", async () => {
    const calls: unknown[] = [];
    vi.spyOn(storageModule, "getStorage").mockReturnValue(apiStorage);
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      const isList = url.endsWith("/lesson-progress") && !init?.body;
      if (init?.method === "POST")
        calls.push([
          url.replace(/.*\/users\//, ""),
          JSON.parse(String(init.body)),
        ]);
      return new Response(JSON.stringify(isList ? [row({})] : {}));
    });
    await restartSet(SET, restartSetPorts("learner-1"));
    expect(calls).toEqual([
      [
        "learner-1/lesson-progress",
        {
          source: "owner/repo",
          set_id: "fr-a1",
          lesson_filename: "01.json",
          mark_abandoned: true,
        },
      ],
      [expect.stringContaining("/set-runs"), expect.anything()],
    ]);
  });
});
