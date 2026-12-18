/**
 * backup-export (#1806) — direct module pins.
 *
 * Complements the hub-level round-trips in backup.test.ts with the
 * export edges those don't pin: GLOBAL tables travel in full, the
 * ``via_*`` chains exclude another user's world, and an empty
 * content cache exports as an empty (not missing) block.
 */

import "fake-indexeddb/auto";

import {afterEach, beforeEach, describe, expect, it} from "vitest";

import {createDexieBackup, getDexieBackupStats} from "./backup-export";
import {_resetDbForTests, getDb, nowIso} from "../dexie/db";
import {dexieStorage} from "../dexie-storage";

beforeEach(async () => {
    await _resetDbForTests();
    // fake-indexeddb keeps its data across _resetDbForTests (it only
    // closes the handle), so the seeded fixed-id rows must be cleared
    // explicitly or they collide on the next test's add().
    const db = getDb();
    await Promise.all(
        [db.users, db.learningProjects, db.learningSessions, db.badges, db.subjects, db.contentSets, db.contentSetFiles].map(
            (table) => table.clear(),
        ),
    );
});

afterEach(async () => {
    await _resetDbForTests();
});

/** Seed two users, each with a project + a session, plus global rows. */
async function seedTwoWorlds() {
    const db = getDb();
    const now = nowIso();
    await db.users.bulkAdd([
        {id: "u-1", name: "Aster", language: "de", created_at: now, updated_at: now},
        {id: "u-2", name: "Other", language: "en", created_at: now, updated_at: now},
    ] as never);
    await db.learningProjects.bulkAdd([
        {id: "p-1", user_id: "u-1", topic: "Bayes", status: "active", created_at: now, updated_at: now},
        {id: "p-2", user_id: "u-2", topic: "Chess", status: "active", created_at: now, updated_at: now},
    ] as never);
    await db.learningSessions.bulkAdd([
        {id: "s-1", project_id: "p-1", method: "deductive", status: "active", started_at: now},
        {id: "s-2", project_id: "p-2", method: "inductive", status: "active", started_at: now},
    ] as never);
    await db.badges.bulkAdd([
        {id: "b-1", key: "first_session", updated_at: now},
        {id: "b-2", key: "streak_3", updated_at: now},
    ] as never);
    await db.subjects.bulkAdd([
        {id: "subj-1", name: "Mathematik", updated_at: now},
    ] as never);
    return db;
}

describe("createDexieBackup scoping", () => {
    it("carries GLOBAL tables in full while user tables stay scoped", async () => {
        await seedTwoWorlds();
        const payload = await createDexieBackup("u-1", "9.9.9");
        expect(payload.data.badges).toHaveLength(2);
        expect(payload.data.subjects).toHaveLength(1);
        expect(payload.data.users).toHaveLength(1);
        expect(payload.data.users[0].id).toBe("u-1");
        expect(payload.data.learning_projects.map((row) => row.id)).toEqual([
            "p-1",
        ]);
    });

    it("excludes the other user's sessions via the project chain", async () => {
        await seedTwoWorlds();
        const payload = await createDexieBackup("u-1", "9.9.9");
        expect(payload.data.learning_sessions.map((row) => row.id)).toEqual([
            "s-1",
        ]);
    });

    it("exports an empty content cache as an empty block with zero stats", async () => {
        await seedTwoWorlds();
        const payload = await createDexieBackup("u-1", "9.9.9");
        expect(payload.content_sets).toEqual([]);
        expect(payload.stats.content_sets).toBe(0);
    });
});

describe("getDexieBackupStats scoping", () => {
    it("counts only the requesting user's rows plus the global tables", async () => {
        await seedTwoWorlds();
        const stats = await getDexieBackupStats("u-1");
        expect(stats.tables.users).toBe(1);
        expect(stats.tables.learning_projects).toBe(1);
        expect(stats.tables.learning_sessions).toBe(1);
        expect(stats.tables.badges).toBe(2);
        expect(stats.total_records).toBe(
            Object.values(stats.tables).reduce((sum, n) => sum + n, 0),
        );
    });
});

/** #3790 — measure-first: two user ids on one device, what the export
 *  takes and what it leaves behind. The views (dashboard / set view /
 *  statistics) read the same user-scoped rows, so they see exactly what
 *  the export carries: the current user's part only. */
describe("#3790 measure-first: two identities on one device", () => {
    async function seedTwoUsersWithProgress() {
        const db = getDb();
        const now = nowIso();
        await db.users.bulkAdd([
            {id: "u-1", name: "Aster", language: "de", created_at: now, updated_at: now},
            {id: "u-2", name: "Other", language: "en", created_at: now, updated_at: now},
        ] as never);
        await db.learningProjects.bulkAdd([
            {id: "p-1", user_id: "u-1", topic: "Psychology", status: "active", created_at: now, updated_at: now},
            {id: "p-2", user_id: "u-2", topic: "Chess", status: "active", created_at: now, updated_at: now},
        ] as never);
        // lesson_progress rows: one set per user (scope "user")
        const source = "astrapi69/adaptive-learner-content";
        await dexieStorage.lessonProgress.upsert("u-1", {
            source,
            set_id: "psych-intro",
            lesson_filename: "01-greetings.json",
            current_step: 3,
            step_event: {kind: "step", step_index: 3, step_id: "s3"},
        });
        await dexieStorage.lessonProgress.upsert("u-2", {
            source,
            set_id: "psych-intro",
            lesson_filename: "01-greetings.json",
            current_step: 1,
        });
        // element_errors rows: one error per user (scope "user")
        await dexieStorage.elementErrors.recordBulk("u-1", [
            {
                set_id: "psych-intro",
                lesson_id: "01-greetings.json",
                exercise_id: "ex-1",
                element_key: "der",
                element_type: "vocabulary",
                user_answer: "die",
                correct_answer: "der",
                correct: false,
            },
        ] as never);
        await dexieStorage.elementErrors.recordBulk("u-2", [
            {
                set_id: "psych-intro",
                lesson_id: "01-greetings.json",
                exercise_id: "ex-1",
                element_key: "schach",
                element_type: "vocabulary",
                user_answer: "figure",
                correct_answer: "piece",
                correct: false,
            },
        ] as never);
        return db;
    }

    it("export takes only the current user's progress rows", async () => {
        await seedTwoUsersWithProgress();
        const payload = await createDexieBackup("u-1", "9.9.9");
        expect(payload.data.lesson_progress.map((r) => r.user_id)).toEqual(["u-1"]);
        expect(payload.data.element_errors.map((r) => r.user_id)).toEqual(["u-1"]);
        // the other user's part is not in the file at all
        expect(payload.data.lesson_progress.some((r) => r.user_id === "u-2")).toBe(false);
        expect(payload.data.element_errors.some((r) => r.user_id === "u-2")).toBe(false);
    });

    it("stats count only the requesting user's progress", async () => {
        await seedTwoUsersWithProgress();
        const stats = await getDexieBackupStats("u-1");
        expect(stats.tables.lesson_progress).toBe(1);
        expect(stats.tables.element_errors).toBe(1);
        const statsU2 = await getDexieBackupStats("u-2");
        expect(statsU2.tables.lesson_progress).toBe(1);
        expect(statsU2.tables.element_errors).toBe(1);
    });
});
