/**
 * ``listSetsDexie`` over several sources (#3773): the manifest fetches of
 * the sources run at the same time, while the result keeps the source
 * order (a later source still wins a same-id collision) and a failing
 * source still falls back to its cached rows.
 */

import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listSetsDexie } from "./content-loader-listing";
import { _resetDbForTests, getDb } from "../dexie/db";

const SOURCES = [
  { source: "jane/a", branch: "main" },
  { source: "bob/b", branch: "main" },
  { source: "kim/c", branch: "main" },
];

/** A repo manifest advertising ``ids``, each at version 1.0.0. */
function manifest(...ids: string[]): string {
  return [
    "schema_version: '1.0'",
    "name: Test",
    "sets:",
    ...ids.flatMap((id) => [
      `  - id: ${id}`,
      `    title: ${id}`,
      "    language: fr",
      "    level: A1",
      "    version: '1.0.0'",
      "    lesson_count: 1",
      "    domain: language",
    ]),
  ].join("\n");
}

const MANIFESTS: Record<string, string | null> = {
  "jane/a": manifest("set-a", "shared"),
  "bob/b": manifest("set-b", "shared"),
  "kim/c": manifest("set-c"),
};

/** The manifest body (or ``null`` for a 404) of the source in ``url``. */
function bodyFor(url: string): string | null {
  const source = SOURCES.find((s) => url.includes(`/${s.source}/`));
  return source ? MANIFESTS[source.source] : null;
}

function respond(url: string): Response {
  const body = bodyFor(url);
  return body === null
    ? new Response("not found", { status: 404 })
    : new Response(body, { status: 200 });
}

beforeEach(async () => {
  const db = getDb();
  try {
    await db.contentSets.clear();
  } catch {
    /* fresh DB, nothing to clear */
  }
  await _resetDbForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("listSetsDexie over several sources (#3773)", () => {
  it("starts every source's manifest fetch before the first one answers", async () => {
    const held: Array<{ url: string; release: () => void }> = [];
    const fetchMock = vi.fn(
      (input: RequestInfo | URL) =>
        new Promise<Response>((resolve) => {
          const url = String(input);
          held.push({ url, release: () => resolve(respond(url)) });
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const listing = listSetsDexie(SOURCES);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const started = fetchMock.mock.calls.length;

    // Answer in reverse order, so the order of the result cannot come
    // from the order the answers arrive in.
    for (const call of [...held].reverse()) call.release();
    // Fetches started one after another only begin once the previous one
    // answered: keep answering until every source has been asked.
    while (held.length < SOURCES.length) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      for (const call of held) call.release();
    }
    for (const call of held) call.release();
    const result = await listing;

    expect(started).toBe(SOURCES.length);
    expect(result.sets.map((s) => s.id)).toEqual([
      "set-a",
      "shared",
      "set-b",
      "set-c",
    ]);
  });

  it("keeps the source order and lets the later source win a collision", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => respond(String(input))),
    );

    const result = await listSetsDexie(SOURCES);

    expect(result.sets.map((s) => `${s.id}@${s.source}`)).toEqual([
      "set-a@jane/a",
      "shared@bob/b",
      "set-b@bob/b",
      "set-c@kim/c",
    ]);
  });

  it("falls back to the cached rows of a source whose manifest fails", async () => {
    await getDb().contentSets.put({
      id: "kim--c/cached-c/1.0.0",
      source: "kim/c",
      branch: "main",
      set_id: "cached-c",
      version: "1.0.0",
      title: "cached-c",
      language: "fr",
      target_language: "fr",
      source_language: "en",
      level: "A1",
      domain: "language",
      lesson_count: 1,
      description: null,
      tags: "[]",
      cover_image: null,
      downloaded_at: "2026-12-22T00:00:00Z",
      manifest_yaml: manifest("cached-c"),
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        return url.includes("/kim/c/")
          ? new Response("not found", { status: 404 })
          : respond(url);
      }),
    );

    const result = await listSetsDexie(SOURCES);

    expect(result.sets.map((s) => s.id)).toEqual([
      "set-a",
      "shared",
      "set-b",
      "cached-c",
    ]);
    expect(result.sets.find((s) => s.id === "cached-c")?.cached_version).toBe(
      "1.0.0",
    );
  });
});
