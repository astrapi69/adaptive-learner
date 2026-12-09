/**
 * ApiStorage delegation tests (Phase 10A).
 *
 * Verifies that every IStorageService method routes to the
 * matching fetch call on the FastAPI backend. We don't re-test
 * the apiCall URL/error helpers (client.test.ts covers those);
 * here we just pin that the storage layer is a faithful
 * pass-through.
 */

import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

import {apiStorage} from "./api-storage";

interface MockCall {
    url: string;
    method: string;
    body: unknown;
}

let calls: MockCall[];

beforeEach(() => {
    calls = [];
    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : (input as URL).toString();
        let body: unknown = undefined;
        if (typeof init?.body === "string") {
            try {
                body = JSON.parse(init.body);
            } catch {
                body = init.body;
            }
        }
        calls.push({
            url,
            method: (init?.method ?? "GET").toUpperCase(),
            body,
        });
        return new Response("{}", {status: 200});
    }) as unknown as typeof fetch;
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("ApiStorage delegation", () => {
    it("exposes mode 'api'", () => {
        expect(apiStorage.mode).toBe("api");
    });

    it("users.create POSTs to /api/users", async () => {
        await apiStorage.users.create({name: "Asterios"});
        expect(calls[0].url).toBe("/api/users");
        expect(calls[0].method).toBe("POST");
        expect(calls[0].body).toEqual({name: "Asterios"});
    });

    it("users.get fetches /api/users/{id}", async () => {
        await apiStorage.users.get("u1");
        expect(calls[0].url).toBe("/api/users/u1");
        expect(calls[0].method).toBe("GET");
    });

    it("users.projects.list and .create route correctly", async () => {
        await apiStorage.users.projects.list("u1");
        expect(calls[0].url).toBe("/api/users/u1/projects");
        expect(calls[0].method).toBe("GET");

        await apiStorage.users.projects.create("u1", {
            topic: "T",
            goal: "G",
            timeframe: "F",
            daily_minutes: 10,
        });
        expect(calls[1].url).toBe("/api/users/u1/projects");
        expect(calls[1].method).toBe("POST");
    });

    it("users.findMostRecent reads /api/identity and maps to RecoveryHint", async () => {
        // Phase 41B: identity.yaml -> RecoveryHint adapter.
        const responseBody = JSON.stringify({
            user_id: "u-restored",
            active_project_id: "p-restored",
            language: "de",
            last_seen: "2026-05-23T10:00:00Z",
        });
        global.fetch = vi.fn(async (input: RequestInfo | URL) => {
            const url = typeof input === "string" ? input : (input as URL).toString();
            calls.push({url, method: "GET", body: undefined});
            return new Response(responseBody, {status: 200});
        }) as unknown as typeof fetch;

        const hint = await apiStorage.users.findMostRecent();
        expect(calls[0].url).toBe("/api/identity");
        expect(hint).toEqual({
            userId: "u-restored",
            projectId: "p-restored",
            language: "de",
        });
    });

    it("backup.import asks the server for a reset only when a reset is chosen (#3787)", async () => {
        const payload = {format: "adaptive-learner-backup"} as never;

        await apiStorage.backup.import("u1", payload);
        await apiStorage.backup.import("u1", payload, {mode: "merge"});
        await apiStorage.backup.import("u1", payload, {mode: "reset"});

        expect(calls.map((call) => call.url)).toEqual([
            "/api/backup/import?user_id=u1",
            "/api/backup/import?user_id=u1",
            "/api/backup/import?user_id=u1&mode=reset",
        ]);
        expect(calls.every((call) => call.method === "POST")).toBe(true);
    });

    it("reset POSTs the confirmation token to /api/reset", async () => {
        // Phase 41F Danger Zone: pass-through to the backend.
        // The 400 gate on wrong tokens is server-side.
        global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = typeof input === "string" ? input : (input as URL).toString();
            let body: unknown = undefined;
            if (typeof init?.body === "string") {
                body = JSON.parse(init.body);
            }
            calls.push({url, method: (init?.method ?? "GET").toUpperCase(), body});
            return new Response(
                JSON.stringify({reset: true, tables_cleared: 25}),
                {status: 200},
            );
        }) as unknown as typeof fetch;
        const result = await apiStorage.reset("RESET");
        expect(calls[0].url).toBe("/api/reset");
        expect(calls[0].method).toBe("POST");
        expect(calls[0].body).toEqual({confirmation: "RESET"});
        expect(result.reset).toBe(true);
        expect(result.tables_cleared).toBe(25);
    });

    it("users.findMostRecent returns null on 404 (no identity.yaml)", async () => {
        global.fetch = vi.fn(async () => {
            return new Response(
                JSON.stringify({detail: "No persisted identity found."}),
                {status: 404},
            );
        }) as unknown as typeof fetch;
        const hint = await apiStorage.users.findMostRecent();
        expect(hint).toBeNull();
    });

    it("projects.get + update", async () => {
        await apiStorage.projects.get("p1");
        expect(calls[0].url).toBe("/api/projects/p1");
        await apiStorage.projects.update("p1", {topic: "T2"});
        expect(calls[1].method).toBe("PATCH");
    });

    it("settings.get + setApiKey + deleteApiKey", async () => {
        await apiStorage.settings.get("u1");
        expect(calls[0].url).toBe("/api/settings/u1");

        await apiStorage.settings.setApiKey("u1", {
            provider: "anthropic",
            key: "sk-x",
        });
        expect(calls[1].url).toBe("/api/settings/u1/api-key");
        expect(calls[1].method).toBe("POST");

        await apiStorage.settings.deleteApiKey("u1", "anthropic");
        expect(calls[2].url).toBe("/api/settings/u1/api-key/anthropic");
        expect(calls[2].method).toBe("DELETE");
    });

    it("settings.getApp returns an empty record without firing a network call", async () => {
        const config = await apiStorage.settings.getApp();
        expect(config).toEqual({});
        expect(calls).toHaveLength(0);
    });

    it("settings.getAvailableModels passes provider as a query parameter", async () => {
        await apiStorage.settings.getAvailableModels("u1", "openai");
        expect(calls[0].url).toBe("/api/settings/u1/available-models?provider=openai");
        expect(calls[0].method).toBe("GET");
    });

    it("assessment.questions encodes lang", async () => {
        await apiStorage.assessment.questions("de");
        expect(calls[0].url).toBe("/api/plugins/assessment/questions?lang=de");
    });

    it("session lifecycle routes", async () => {
        await apiStorage.session.start({project_id: "p1"});
        expect(calls[0].url).toBe("/api/plugins/session/start");

        await apiStorage.session.message("s1", {role: "user", content: "hi"});
        expect(calls[1].url).toBe("/api/plugins/session/s1/message");

        await apiStorage.session.rate("s1", {
            understanding: 4,
            stress: 2,
            method_fit: 5,
        });
        expect(calls[2].url).toBe("/api/plugins/session/s1/rate");

        await apiStorage.session.end("s1");
        expect(calls[3].url).toBe("/api/plugins/session/s1/end");

        await apiStorage.session.switchRecommendation("s1");
        expect(calls[4].url).toBe("/api/plugins/session/switch-recommendation/s1");

        await apiStorage.session.acceptSwitch("s1", {
            to_method: "dialogic",
            reason: "fit",
        });
        expect(calls[5].url).toBe("/api/plugins/session/s1/switch");
    });

    it("tracking + tools routes", async () => {
        await apiStorage.tracking.progress("p1");
        expect(calls[0].url).toBe("/api/plugins/tracking/progress/p1");

        await apiStorage.tracking.commits("p1");
        expect(calls[1].url).toBe("/api/plugins/tracking/commits/p1");

        await apiStorage.tools.recommendations("p1", "en");
        expect(calls[2].url).toBe("/api/plugins/tools/recommendations/p1?lang=en");

        await apiStorage.tools.spaced("p1", "en");
        expect(calls[3].url).toBe("/api/plugins/tools/spaced/p1?lang=en");
    });

    it("curricula CRUD + topics/lessons routes", async () => {
        await apiStorage.curricula.list("u1");
        expect(calls[0].url).toBe("/api/users/u1/curricula");

        await apiStorage.curricula.get("c1");
        expect(calls[1].url).toBe("/api/curricula/c1");

        await apiStorage.curricula.createTopic("c1", {title: "T"});
        expect(calls[2].url).toBe("/api/curricula/c1/topics");
        expect(calls[2].method).toBe("POST");

        await apiStorage.curricula.createLesson("c1", {title: "L"});
        expect(calls[3].url).toBe("/api/curricula/c1/lessons");

        await apiStorage.topics.update("t1", {title: "T2"});
        expect(calls[4].url).toBe("/api/topics/t1");
        expect(calls[4].method).toBe("PATCH");

        await apiStorage.lessons.remove("l1");
        expect(calls[5].url).toBe("/api/lessons/l1");
        expect(calls[5].method).toBe("DELETE");
    });
});

describe("#3790/3792 lesson-completed transition", () => {
    const progressBody: import("../storage/types/content").LessonProgressUpsertBody = {
        source: "astrapi69/adaptive-learner-content",
        set_id: "set-1",
        lesson_filename: "lesson.json",
        mark_completed: true,
    };

    const inProgressRow = {
        id: "lp-1",
        user_id: "u1",
        source: progressBody.source,
        set_id: progressBody.set_id,
        lesson_filename: progressBody.lesson_filename,
        status: "in_progress",
        completed_at: null,
    };

    const completedRow = {
        ...inProgressRow,
        status: "completed",
        completed_at: "2026-12-09T09:00:00Z",
    };

    function mockFetchSequence(responses: {status: number; body: unknown}[]) {
        let i = 0;
        global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = typeof input === "string" ? input : (input as URL).toString();
            let body: unknown = undefined;
            if (typeof init?.body === "string") {
                try {
                    body = JSON.parse(init.body);
                } catch {
                    body = init.body;
                }
            }
            const r = responses[i++];
            calls.push({
                url,
                method: (init?.method ?? "GET").toUpperCase(),
                body,
            });
            return new Response(JSON.stringify(r.body), {status: r.status});
        }) as unknown as typeof fetch;
    }

    it("evaluates badges when a lesson flips to completed", async () => {
        mockFetchSequence([
            {status: 200, body: inProgressRow},        // GET before-state
            {status: 200, body: completedRow},          // POST upsert
            {status: 200, body: {earned: [], upgrades: []}}, // POST badge eval
        ]);
        const result = await apiStorage.lessonProgress.upsert("u1", progressBody);
        expect(result.status).toBe("completed");
        const badgeCall = calls.find(
            (c) => c.url === "/api/plugins/gamification/badges/u1/evaluate" && c.method === "POST",
        );
        expect(badgeCall).toBeDefined();
    });

    it("does NOT evaluate badges when the lesson was already completed", async () => {
        mockFetchSequence([
            {status: 200, body: completedRow},          // GET before-state (already completed)
            {status: 200, body: completedRow},          // POST upsert
        ]);
        await apiStorage.lessonProgress.upsert("u1", progressBody);
        const badgeCall = calls.find(
            (c) => c.url === "/api/plugins/gamification/badges/u1/evaluate" && c.method === "POST",
        );
        expect(badgeCall).toBeUndefined();
    });

    it("does NOT evaluate badges when the upsert does not complete the lesson", async () => {
        const notCompletedRow = {...completedRow, status: "in_progress"};
        mockFetchSequence([
            {status: 200, body: inProgressRow},         // GET before-state
            {status: 200, body: notCompletedRow},       // POST upsert (still in_progress)
        ]);
        await apiStorage.lessonProgress.upsert("u1", {...progressBody, mark_completed: false});
        const badgeCall = calls.find(
            (c) => c.url === "/api/plugins/gamification/badges/u1/evaluate" && c.method === "POST",
        );
        expect(badgeCall).toBeUndefined();
    });
});
