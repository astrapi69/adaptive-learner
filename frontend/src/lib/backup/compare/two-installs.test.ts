/**
 * #4350 - every install seeds its badges and subjects with ids of its own.
 * Two backups with the same content must compare as identical all the same.
 */

import { describe, expect, it } from "vitest";

import { diffBackups, filterChangedTables } from "../backup-diff";
import type { BackupPayload } from "../../../types/domain";

type Rows = Record<string, Record<string, unknown>[]>;

function payload(data: Rows): BackupPayload {
  return {
    format: "adaptive-learner-backup",
    version: "1.13.0",
    app_version: "2.20.2",
    created_at: "2026-12-30T12:00:00Z",
    user_id: "u-1",
    storage_mode: "api",
    data,
    stats: { total_records: 0, tables: {} },
  };
}

/** What an install writes: its own ids (``prefix``) and its own seed time. */
function install(prefix: string, seededAt: string): Rows {
  const seeded = { created_at: seededAt, updated_at: seededAt };
  const subject = (id: string, parent: string | null, name: string) => ({
    id: `${prefix}-${id}`,
    parent_id: parent && `${prefix}-${parent}`,
    name,
    icon: "book",
    ...seeded,
  });
  return {
    badges: ["first_session", "streak_7"].map((key) => ({
      id: `${prefix}-${key}`,
      key,
      icon: "rocket",
      tier_thresholds: null,
      ...seeded,
    })),
    subjects: [
      subject("lang", null, "Languages"),
      subject("lang-basics", "lang", "Basics"),
      subject("maths", null, "Mathematics"),
      subject("maths-basics", "maths", "Basics"),
    ],
    user_badges: [
      {
        id: "earned-1",
        user_id: "u-1",
        badge_id: `${prefix}-streak_7`,
        tier: "gold",
        earned_at: "2026-12-28T10:37:22.034Z",
      },
    ],
    project_subjects: [
      {
        id: "link-1",
        project_id: "p-1",
        subject_id: `${prefix}-maths-basics`,
        created_at: "2026-12-28T10:00:00Z",
      },
    ],
  };
}

const changedTables = async (a: Rows, b: Rows) =>
  filterChangedTables((await diffBackups(payload(a), payload(b))).tables);

describe("comparing backups of two installs (#4350)", () => {
  const first = () => install("a", "2026-01-01T00:00:00+00:00");
  const second = () => install("b", "2026-12-01T00:00:00+00:00");

  it("finds no difference when only the seeded ids and seed times differ", async () => {
    expect(await changedTables(first(), second())).toEqual([]);
  });

  it("still lists a badge or a subject that only one side has", async () => {
    const b = second();
    b.badges.push({ id: "b-new", key: "new_badge" });
    b.subjects = b.subjects.filter((row) => row.id !== "b-lang-basics");
    const byTable = Object.fromEntries(
      (await changedTables(first(), b)).map((table) => [table.table, table]),
    );
    expect(Object.keys(byTable).sort()).toEqual(["badges", "subjects"]);
    expect(byTable.badges.added).toHaveLength(1);
    expect(byTable.badges.removed).toHaveLength(0);
    expect(byTable.subjects.removed).toHaveLength(1);
    expect(byTable.subjects.added).toHaveLength(0);
  });

  it("still lists an earned badge that changed, by its field", async () => {
    const b = second();
    b.user_badges[0].tier = "silver";
    const [table] = await changedTables(first(), b);
    expect(table.table).toBe("user_badges");
    expect(table.changed[0].fields.map((change) => change.field)).toEqual([
      "tier",
    ]);
  });

  it("leaves rows alone that both sides hold under the same id", async () => {
    const b = first();
    b.badges[0].created_at = "2026-06-01T00:00:00+00:00";
    const [table] = await changedTables(first(), b);
    expect(table.changed[0].fields.map((change) => change.field)).toEqual([
      "created_at",
    ]);
  });

  it("survives subjects whose parents form a circle", async () => {
    const circle = (prefix: string): Rows => ({
      subjects: [
        { id: `${prefix}-1`, parent_id: `${prefix}-2`, name: "One" },
        { id: `${prefix}-2`, parent_id: `${prefix}-1`, name: "Two" },
      ],
    });
    await expect(
      changedTables(circle("a"), circle("b")),
    ).resolves.toBeDefined();
  });

  it.each([
    {
      name: "a moment written by the browser and by the server",
      browser: "2026-12-28T10:37:22.034Z",
      server: "2026-12-28T10:37:22.034000+00:00",
    },
    {
      name: "a JSON column parsed by the browser and kept as text by the server",
      browser: { gold: { threshold: 500 } },
      server: '{"gold": {"threshold": 500}}',
    },
  ])("treats $name as the same value", async ({ browser, server }) => {
    const row = (value: unknown) => ({
      badges: [{ id: "x", key: "x", value }],
    });
    expect(await changedTables(row(browser), row(server))).toEqual([]);
  });

  it.each([
    ["2026-12-28T10:37:22.034Z", "2026-12-28T10:37:23.034Z"],
    ["2026", "2026.0"],
    [{ gold: 1 }, '{"gold": 2}'],
    [{ gold: 1 }, "no json"],
  ])("keeps %j and %j apart", async (a, b) => {
    const row = (value: unknown) => ({
      badges: [{ id: "x", key: "x", value }],
    });
    expect(await changedTables(row(a), row(b))).toHaveLength(1);
  });
});
