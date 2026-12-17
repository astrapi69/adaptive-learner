/**
 * loadDailyPlan in both storage modes (#3852: "works in API and Dexie mode,
 * one test per mode").
 *
 * The same learner state is set up through each backing's real surface and
 * read back through the real ``getStorage()`` implementation: Dexie over
 * fake-indexeddb with a real set download, the API client against a
 * routed ``fetch``. Both must yield the same plan: the next lesson of the
 * started set plus the due review, shortest first; and nothing from the
 * set once the learner defers it.
 */

import "fake-indexeddb/auto";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from "vitest";

import {
  _resetStorageCacheForTests,
  setPersistedStorageMode,
} from "../../storage";
import { _resetSetContextCacheForTests } from "../../storage/api-storage";
import { downloadSetDexie } from "../../storage/content/content-loader-dexie";
import { _resetDbForTests, getDb } from "../../storage/dexie/db";
import { recordElementAttemptsDexie } from "../../storage/lessons/element-errors-dexie";
import { upsertLessonProgressDexie } from "../../storage/lessons/lesson-progress-dexie";
import type { LessonProgress } from "../../storage/types";
import { lessonRoute } from "../content/browse/continue-learning";
import { storeSetStatus } from "../content/browse/lifecycle/set-status-store";
import { loadDailyPlan } from "./load-daily-plan";

const USER = "user-1";
const SOURCE = "astrapi69/adaptive-learner-content";
const BRANCH = "main";
const SET_ID = "language-fr-a1";
const FIRST = "01-greetings.json";
const SECOND = "02-numbers.json";
const ELEMENT = "bonjour";

const LESSON_FIRST = {
  id: "01-greetings",
  title: "Greetings",
  estimated_minutes: 5,
  cards: [{ id: "bonjour", front: "Bonjour", back: "Hello" }],
  steps: [{ id: "intro", type: "theory", body: "# Greetings" }],
};

const LESSON_SECOND = {
  id: "02-numbers",
  title: "Numbers",
  estimated_minutes: 8,
  cards: [{ id: "un", front: "un", back: "one" }],
  steps: [{ id: "intro", type: "theory", body: "# Numbers" }],
};

const REPO_MANIFEST = `
schema_version: '1.0'
name: Adaptive Learner Pilot
sets:
  - id: ${SET_ID}
    title: French A1
    language: fr
    level: A1
    version: '1.0.0'
    lesson_count: 2
    domain: language
`.trim();

const SET_MANIFEST = `
schema_version: '1.0'
name: French A1
sets:
  - id: ${SET_ID}
    title: French A1
    language: fr
    level: A1
    version: '1.0.0'
    lesson_count: 2
metadata:
  lessons:
    - ${FIRST}
    - ${SECOND}
`.trim();

/** Route ``fetch`` by URL path; anything unrouted answers 404. */
function installFetchMock(routes: Record<string, unknown>): Mock {
  const mock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input instanceof Request ? input.url : input);
    const path = new URL(url, "http://localhost").pathname;
    for (const [route, body] of Object.entries(routes)) {
      if (path.endsWith(route)) {
        const text = typeof body === "string" ? body : JSON.stringify(body);
        return new Response(text, {
          status: 200,
          headers: {
            "Content-Type":
              typeof body === "string" ? "text/plain" : "application/json",
          },
        });
      }
    }
    return new Response(JSON.stringify({ detail: `unmocked: ${path}` }), {
      status: 404,
    });
  });
  globalThis.fetch = mock as unknown as typeof fetch;
  return mock;
}

const OPTIONS = {
  budgetMinutes: 30,
  lessonFallback: "Lesson",
  today: "2026-12-10",
};
const SECOND_ROUTE = lessonRoute(SOURCE, SET_ID, SECOND);

const realFetch = globalThis.fetch;

beforeEach(() => {
  localStorage.clear();
  _resetStorageCacheForTests();
  _resetSetContextCacheForTests();
});

afterEach(() => {
  globalThis.fetch = realFetch;
  _resetStorageCacheForTests();
});

describe("loadDailyPlan in Dexie mode", () => {
  beforeEach(async () => {
    const db = getDb();
    try {
      await db.contentSets.clear();
      await db.contentSetFiles.clear();
      await db.lessonProgress.clear();
      await db.elementErrors.clear();
    } catch {
      /* fresh DB */
    }
    await _resetDbForTests();
    setPersistedStorageMode("dexie");

    installFetchMock({
      [`/${SOURCE}/${BRANCH}/manifest.yaml`]: REPO_MANIFEST,
      [`/${SOURCE}/${BRANCH}/sets/${SET_ID}/manifest.yaml`]: SET_MANIFEST,
      [`/${SOURCE}/${BRANCH}/sets/${SET_ID}/lessons/${FIRST}`]:
        JSON.stringify(LESSON_FIRST),
      [`/${SOURCE}/${BRANCH}/sets/${SET_ID}/lessons/${SECOND}`]:
        JSON.stringify(LESSON_SECOND),
    });
    await downloadSetDexie(SOURCE, SET_ID, [
      { source: SOURCE, branch: BRANCH },
    ]);
    await upsertLessonProgressDexie(USER, {
      source: SOURCE,
      set_id: SET_ID,
      lesson_filename: FIRST,
      mark_completed: true,
    });
    await recordElementAttemptsDexie(USER, [
      {
        set_id: SET_ID,
        lesson_id: FIRST,
        exercise_id: "ex-match",
        element_key: ELEMENT,
        element_type: "vocabulary",
        user_answer: "wrong",
        correct_answer: ELEMENT,
        correct: false,
      },
    ]);
    const past = "2020-01-01T00:00:00.000Z";
    await getDb()
      .elementErrors.where("[user_id+set_id]")
      .equals([USER, SET_ID])
      .modify((r) => {
        r.last_attempt_at = past;
        r.last_error_at = past;
        r.updated_at = past;
      });
  });

  it("plans the next lesson of the started set and the due review", async () => {
    const plan = await loadDailyPlan(USER, OPTIONS);

    expect(
      plan.packed.map((c) => [c.kind, c.title, c.estimatedMinutes]),
    ).toEqual([
      ["review", ELEMENT, 1],
      ["lesson", "Numbers", 8],
    ]);
    expect(plan.packed[1].route).toBe(SECOND_ROUTE);
  });

  it("plans no lesson from the set once the learner defers it", async () => {
    storeSetStatus(SOURCE, SET_ID, "deferred");

    const plan = await loadDailyPlan(USER, OPTIONS);

    expect(plan.packed.filter((c) => c.kind === "lesson")).toEqual([]);
  });
});

describe("loadDailyPlan in API mode", () => {
  const slug = SOURCE.replace(/\//g, "--");
  const setPath = `/api/plugins/content-loader/sets/${slug}/${SET_ID}`;
  const completedRow: LessonProgress = {
    id: "row-1",
    user_id: USER,
    source: SOURCE,
    set_id: SET_ID,
    lesson_filename: FIRST,
    status: "completed",
    step_results: {},
    score_correct: 1,
    score_total: 1,
    time_spent_seconds: 0,
    started_at: "2026-12-09T09:00:00Z",
    completed_at: "2026-12-09T09:05:00Z",
    paused_at: null,
    abandoned_at: null,
    updated_at: "2026-12-09T09:05:00Z",
  };

  beforeEach(() => {
    setPersistedStorageMode("api");
    installFetchMock({
      [`/api/users/${USER}/lesson-progress`]: [completedRow],
      [`/api/users/${USER}/element-errors/review-queue`]: [
        {
          set_id: SET_ID,
          element_key: ELEMENT,
          lesson_id: FIRST,
          overdue: true,
        },
      ],
      [`${setPath}/lessons`]: {
        set_id: SET_ID,
        source: SOURCE,
        version: "1.0.0",
        lessons: [FIRST, SECOND],
      },
      [`${setPath}/lessons/${FIRST}`]: LESSON_FIRST,
      [`${setPath}/lessons/${SECOND}`]: LESSON_SECOND,
    });
  });

  it("plans the next lesson of the started set and the due review", async () => {
    const plan = await loadDailyPlan(USER, OPTIONS);

    expect(
      plan.packed.map((c) => [c.kind, c.title, c.estimatedMinutes]),
    ).toEqual([
      ["review", ELEMENT, 1],
      ["lesson", "Numbers", 8],
    ]);
    expect(plan.packed[1].route).toBe(SECOND_ROUTE);
  });

  it("plans no lesson from the set once the learner defers it", async () => {
    storeSetStatus(SOURCE, SET_ID, "deferred");

    const plan = await loadDailyPlan(USER, OPTIONS);

    expect(plan.packed.filter((c) => c.kind === "lesson")).toEqual([]);
  });
});
