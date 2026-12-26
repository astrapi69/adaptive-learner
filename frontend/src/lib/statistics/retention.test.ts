/**
 * Tests for the retention figure (#4255). Rows carry the shapes the two
 * storage modes really return: Dexie writes every timestamp with ``Z``; the
 * backend sends ``created_at`` without a zone and ``attempt_history[].at``
 * with ``+00:00``.
 */

import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { _resetDbForTests, getDb } from "../../storage/dexie/db";
import {
  listElementErrorsDexie,
  recordElementAttemptsDexie,
} from "../../storage/lessons/element-errors-dexie";
import type { AttemptRecord } from "../../storage/types";
import { computeRetention, type RetentionRow } from "./retention";

const START = Date.UTC(2026, 0, 1, 12);
const DAY = 86_400_000;

function at(day: number): string {
  return new Date(START + day * DAY).toISOString();
}

/** ``[day, correct, hint]`` */
type Try = [number, boolean, boolean?];

/** A row as the recorder leaves it after ``tries``; ``kept`` cuts the buffer. */
function row(
  tries: Try[],
  over: Partial<RetentionRow> = {},
  kept = 10,
): RetentionRow {
  const history: AttemptRecord[] = tries.map(([day, correct, hint]) => ({
    correct,
    hint_used: hint ?? false,
    at: at(day),
  }));
  let streak = 0;
  for (const [, correct] of tries) streak = correct ? streak + 1 : 0;
  return {
    correct_streak: streak,
    created_at: at(tries[0]?.[0] ?? 0),
    attempt_history: history.slice(-kept),
    ...over,
  };
}

describe("computeRetention", () => {
  it.each<[string, Try[], { due: number; correct: number }]>([
    ["a single attempt has no review", [[0, true]], { due: 0, correct: 0 }],
    [
      "just before the 1-day interval",
      [
        [0, false],
        [0.99, true],
      ],
      { due: 0, correct: 0 },
    ],
    [
      "exactly at the 1-day interval",
      [
        [0, false],
        [1, true],
      ],
      { due: 1, correct: 1 },
    ],
    [
      "streak 1 waits 3 days: 2 is early",
      [
        [0, true],
        [2, true],
      ],
      { due: 0, correct: 0 },
    ],
    [
      "streak 1 waits 3 days: 3 is due",
      [
        [0, true],
        [3, true],
      ],
      { due: 1, correct: 1 },
    ],
    [
      "streak 2 waits 7 days",
      [
        [0, true],
        [3, true],
        [9.9, true],
      ],
      { due: 1, correct: 1 },
    ],
    [
      "a hint halves the wait",
      [
        [0, true, true],
        [1.5, true],
      ],
      { due: 1, correct: 1 },
    ],
    [
      "wrong at the due review",
      [
        [0, true],
        [3, false],
      ],
      { due: 1, correct: 0 },
    ],
    [
      "right only with a hint",
      [
        [0, true],
        [3, true, true],
      ],
      { due: 1, correct: 0 },
    ],
    [
      "the retry minutes later is not due",
      [
        [0, true],
        [3, false],
        [3.001, true],
      ],
      { due: 1, correct: 0 },
    ],
    [
      "an early answer restarts the wait",
      [
        [0, true],
        [2, true],
        [5, true],
      ],
      { due: 0, correct: 0 },
    ],
  ])("%s", (_name, tries, expected) => {
    expect(computeRetention([row(tries)])).toMatchObject(expected);
  });

  it("sums over elements and rounds the percentage", () => {
    const rows = [
      row([
        [0, true],
        [3, true],
      ]),
      row([
        [0, true],
        [3, true],
      ]),
      row([
        [0, true],
        [3, false],
      ]),
    ];
    expect(computeRetention(rows)).toEqual({ due: 3, correct: 2, percent: 67 });
  });

  it.each([
    ["no rows", []],
    ["a row without a history", [{ correct_streak: 1, created_at: at(0) }]],
    ["an empty history", [row([])]],
    [
      "unreadable times",
      [
        {
          ...row([
            [0, true],
            [3, true],
          ]),
          attempt_history: [
            { correct: true, at: "x" },
            { correct: true, at: "y" },
          ],
        },
      ],
    ],
  ] as Array<[string, RetentionRow[]]>)(
    "has no percentage for %s",
    (_name, rows) => {
      expect(computeRetention(rows)).toEqual({
        due: 0,
        correct: 0,
        percent: null,
      });
    },
  );

  it("derives the streak before an error-free cut buffer from the stored streak", () => {
    // Streak 2 before the buffer: 4 days would be due at streak 1, not at 3.
    const cut = row(
      [
        [-20, true],
        [-10, true],
        [0, true],
        [4, true],
      ],
      {},
      2,
    );
    expect(computeRetention([cut]).due).toBe(0);
  });

  it("skips a cut buffer up to its first error, then counts", () => {
    const cut = row(
      [
        [-9, true],
        [0, true],
        [3, true],
        [10, false],
        [11, true],
      ],
      {},
      4,
    );
    expect(computeRetention([cut])).toMatchObject({ due: 1, correct: 1 });
  });

  it("does not read a pre-#603 row as complete although few attempts are counted", () => {
    // The row is older than its history; attempt_count started at 0 then.
    const legacy = row(
      [
        [0, true],
        [4, false],
        [5, true],
      ],
      { created_at: at(-60) },
    );
    expect(computeRetention([legacy])).toMatchObject({ due: 1, correct: 1 });
  });

  it("reads the backend's zone-less created_at as UTC", () => {
    const api: RetentionRow = {
      correct_streak: 0,
      created_at: "2026-01-01T12:00:00.383692",
      attempt_history: [
        {
          correct: true,
          hint_used: false,
          at: "2026-01-01T12:00:00.383692+00:00",
        },
        {
          correct: false,
          hint_used: false,
          at: "2026-01-05T12:00:00.396346+00:00",
        },
      ],
    };
    expect(computeRetention([api])).toEqual({ due: 1, correct: 0, percent: 0 });
  });
});

describe("computeRetention over rows DexieStorage recorded", () => {
  beforeEach(async () => {
    await getDb()
      .elementErrors.clear()
      .catch(() => undefined);
    await _resetDbForTests();
    vi.useFakeTimers({ toFake: ["Date"] });
  });
  afterEach(() => vi.useRealTimers());

  it("counts the due answers of the recorder's own history", async () => {
    for (const [day, correct] of [
      [0, true],
      [3, true],
      [10, false],
      [10.001, true],
    ] as const) {
      vi.setSystemTime(START + day * DAY);
      await recordElementAttemptsDexie("u1", [
        {
          set_id: "s",
          lesson_id: "l",
          exercise_id: "e",
          element_key: "k",
          correct,
        },
      ]);
    }
    const rows = await listElementErrorsDexie("u1", { includeMastered: true });
    expect(computeRetention(rows)).toEqual({ due: 2, correct: 1, percent: 50 });
  });
});
