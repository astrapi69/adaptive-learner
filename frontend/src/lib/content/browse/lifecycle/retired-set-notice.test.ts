/**
 * The one notice about sets their source no longer offers (#4148).
 *
 * Owner decision of 2026-12-23: the learner is told once, as for retired
 * elements (#2188); the set stays playable where it is. This module picks
 * the retired sets not told yet and builds the text; the record of told
 * sets is pinned in ``storage/content/retired-sets-noticed.test.ts``.
 */

import { describe, expect, it } from "vitest";

import {
  retiredSetKey,
  retiredSetsNotice,
  unnoticedRetiredSets,
} from "./retired-set-notice";

function set(
  id: string,
  over: { source?: string; retired?: boolean; title?: string } = {},
) {
  return {
    source: over.source ?? "jane/a",
    id,
    title: over.title ?? id,
    retired: over.retired,
  };
}

/** The fallback text itself, as ``t`` returns it without a catalog. */
const t = (_key: string, fallback: string): string => fallback;

describe("unnoticedRetiredSets (#4148)", () => {
  it("returns the retired sets, and only those, while nothing was told", () => {
    const sets = [
      set("gone", { retired: true }),
      set("kept", { retired: false }),
      set("plain"),
    ];

    expect(
      unnoticedRetiredSets(sets, new Set()).map((entry) => entry.id),
    ).toEqual(["gone"]);
  });

  it("leaves out a retired set the learner was told about", () => {
    const told = set("told", { retired: true });
    const fresh = set("fresh", { retired: true });

    expect(
      unnoticedRetiredSets([told, fresh], new Set([retiredSetKey(told)])),
    ).toEqual([fresh]);
  });

  it("keys a set by its source, so the same id from another source is told separately", () => {
    const told = set("gone", { retired: true });
    const other = set("gone", { source: "bob/b", retired: true });

    expect(retiredSetKey(told)).toBe("jane/a::gone");
    expect(
      unnoticedRetiredSets([other], new Set([retiredSetKey(told)])),
    ).toEqual([other]);
  });
});

describe("retiredSetsNotice (#4148)", () => {
  it("names the set when there is one", () => {
    expect(retiredSetsNotice([set("gone", { title: "Psychologie" })], t)).toBe(
      '"Psychologie" is no longer offered by its source. It stays in your content, and you can keep learning with it.',
    );
  });

  it("counts the sets when there are several", () => {
    expect(retiredSetsNotice([set("a"), set("b"), set("c")], t)).toBe(
      "3 of your sets are no longer offered by their source. They stay in your content, and you can keep learning with them.",
    );
  });
});
