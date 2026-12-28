/**
 * #3852 - in API mode the daily plan hands its missions to the missions
 * plugin: ``POST /plugins/missions/today/{user_id}?today=<day>`` with the
 * template ids as the only body field, the same ``today`` the draw
 * (``GET /today``) gets.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./client";

interface Captured {
  url: string;
  method: string;
  body: unknown;
}

let calls: Captured[];

beforeEach(() => {
  calls = [];
  global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: typeof input === "string" ? input : (input as URL).toString(),
      method: init?.method ?? "GET",
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    return new Response(JSON.stringify({ missions: [], newly_completed: [] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as unknown as typeof fetch;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("api.missions.getOrCreateDaily (#3852)", () => {
  it("posts the template ids for the learner's day", async () => {
    await api.missions.getOrCreateDaily(
      "u 1",
      ["complete-1-lesson", "learn-15-minutes"],
      {
        todayIso: "2026-12-16",
      },
    );

    expect(calls).toEqual([
      {
        url: "/api/plugins/missions/today/u%201?today=2026-12-16",
        method: "POST",
        body: { template_ids: ["complete-1-lesson", "learn-15-minutes"] },
      },
    ]);
  });

  it("sends no day when none is given, so the server's day applies", async () => {
    await api.missions.getOrCreateDaily("u1", ["complete-1-lesson"]);

    expect(calls[0].url).toBe("/api/plugins/missions/today/u1");
  });
});
