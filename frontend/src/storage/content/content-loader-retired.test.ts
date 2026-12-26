/**
 * ``listSetsDexie`` marks a cached set its source no longer offers as
 * retired (#4148).
 *
 * Owner decision of 2026-12-23: only a source that answered counts. A
 * source that is offline, answers with an error or serves a manifest
 * that cannot be read never retires anything, and a cached set from a
 * source the listing did not ask (a learner's own set, a set downloaded
 * from a source that is not configured) is not retired either. Retired
 * is a flag beside the lifecycle status: the set stays listed.
 *
 * The API-mode half of the same rule is pinned in the content-loader
 * plugin's ``TestRetiredSets`` (lessons/content-storage.md, #2053).
 *
 * The same answer decides ``offered`` (#4145): a set its answering source
 * lists, downloaded or not. The backup references only an offered set and
 * carries every other one in full; the API half is ``TestOfferedSets``.
 */

import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listSetsDexie } from "./content-loader-listing";
import { _resetDbForTests, getDb } from "../dexie/db";
import { USER_GENERATED_SOURCE } from "../types";
import type { ContentSetsList } from "../types";

const SOURCE = "jane/a";
const SOURCES = [{ source: SOURCE, branch: "main" }];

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

/** Cache version 1.0.0 of ``setId`` from ``source``. */
async function cache(source: string, setId: string): Promise<void> {
  await getDb().contentSets.put({
    id: `${source.replace(/\//g, "--")}/${setId}/1.0.0`,
    source,
    branch: "main",
    set_id: setId,
    version: "1.0.0",
    title: setId,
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
    manifest_yaml: manifest(setId),
  });
}

/** Every listed set's retired flag, keyed ``source#id``. */
function retiredOf(list: ContentSetsList): Record<string, boolean> {
  return Object.fromEntries(
    list.sets.map((entry) => [
      `${entry.source}#${entry.id}`,
      entry.retired === true,
    ]),
  );
}

/** Every listed set's offered flag, keyed ``source#id``. */
function offeredOf(list: ContentSetsList): Record<string, boolean> {
  return Object.fromEntries(
    list.sets.map((entry) => [
      `${entry.source}#${entry.id}`,
      entry.offered === true,
    ]),
  );
}

/** ``fetch`` answering every manifest request with ``respond()``. */
function serve(respond: () => Promise<Response>): void {
  vi.stubGlobal("fetch", vi.fn(respond));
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

describe("listSetsDexie and sets their source no longer offers (#4148)", () => {
  it("marks a cached set its answered source no longer lists as retired", async () => {
    await cache(SOURCE, "kept");
    await cache(SOURCE, "gone");
    serve(async () => new Response(manifest("kept"), { status: 200 }));

    const list = await listSetsDexie(SOURCES);

    expect(retiredOf(list)).toEqual({
      [`${SOURCE}#kept`]: false,
      [`${SOURCE}#gone`]: true,
    });
  });

  it.each([
    ["answers 404", async () => new Response("not found", { status: 404 })],
    [
      "is unreachable",
      async (): Promise<Response> => {
        throw new TypeError("Failed to fetch");
      },
    ],
    [
      "serves an unreadable manifest",
      async () => new Response("sets: [", { status: 200 }),
    ],
    [
      "serves a manifest without a set list",
      async () =>
        new Response("schema_version: '1.0'\nname: Test\n", { status: 200 }),
    ],
  ])("retires nothing while the source %s", async (_label, respond) => {
    await cache(SOURCE, "gone");
    serve(respond);

    const list = await listSetsDexie(SOURCES);

    expect(retiredOf(list)).toEqual({ [`${SOURCE}#gone`]: false });
  });

  it("does not retire a cached set from a source it did not ask", async () => {
    await cache("kim/elsewhere", "downloaded-elsewhere");
    serve(async () => new Response(manifest("kept"), { status: 200 }));

    const list = await listSetsDexie(SOURCES);

    expect(retiredOf(list)).toEqual({
      [`${SOURCE}#kept`]: false,
      "kim/elsewhere#downloaded-elsewhere": false,
    });
  });

  it("does not retire a learner's own set", async () => {
    await cache(USER_GENERATED_SOURCE, "my-lesson");
    serve(async () => new Response(manifest("kept"), { status: 200 }));

    const list = await listSetsDexie(SOURCES);

    expect(retiredOf(list)[`${USER_GENERATED_SOURCE}#my-lesson`]).toBe(false);
  });
});

describe("listSetsDexie and the sets an answering source offers (#4145)", () => {
  it("marks every set an answered source lists as offered, downloaded or not", async () => {
    await cache(SOURCE, "kept");
    await cache(SOURCE, "gone");
    serve(async () => new Response(manifest("kept", "fresh"), { status: 200 }));

    const list = await listSetsDexie(SOURCES);

    expect(offeredOf(list)).toEqual({
      [`${SOURCE}#kept`]: true,
      [`${SOURCE}#fresh`]: true,
      [`${SOURCE}#gone`]: false,
    });
  });

  it.each([
    ["answers 404", async () => new Response("not found", { status: 404 })],
    [
      "is unreachable",
      async (): Promise<Response> => {
        throw new TypeError("Failed to fetch");
      },
    ],
    [
      "serves an unreadable manifest",
      async () => new Response("sets: [", { status: 200 }),
    ],
  ])("offers nothing while the source %s", async (_label, respond) => {
    await cache(SOURCE, "kept");
    serve(respond);

    const list = await listSetsDexie(SOURCES);

    expect(offeredOf(list)).toEqual({ [`${SOURCE}#kept`]: false });
  });

  it("does not offer a set from a source it did not ask, nor a learner's own set", async () => {
    await cache("kim/elsewhere", "downloaded-elsewhere");
    await cache(USER_GENERATED_SOURCE, "my-lesson");
    serve(async () => new Response(manifest("kept"), { status: 200 }));

    const list = await listSetsDexie(SOURCES);

    expect(offeredOf(list)).toEqual({
      [`${SOURCE}#kept`]: true,
      "kim/elsewhere#downloaded-elsewhere": false,
      [`${USER_GENERATED_SOURCE}#my-lesson`]: false,
    });
  });
});
