/**
 * The origin of an own set (#4253): read as it was saved, so that no
 * rewrite of the set changes it, and the share block that hangs on it.
 */

import { describe, expect, it } from "vitest";

import {
  USER_LESSON_ORIGINS,
  type ContentSetEntry,
} from "../../../storage/types";
import { derivedOrigin, isShareBlocked, originOfSet } from "./set-origin";

const entry = (domain: string) => ({ domain }) as ContentSetEntry;

describe("originOfSet", () => {
  it.each([...USER_LESSON_ORIGINS])("reads %s as saved", (origin) => {
    expect(originOfSet(entry(origin))).toBe(origin);
    expect(originOfSet(entry(origin), "analysis")).toBe(origin);
  });

  it.each(["language", "knowledge", ""])(
    "falls back for the domain %j, which is no origin",
    (domain) => {
      expect(originOfSet(entry(domain))).toBe("imported");
      expect(originOfSet(entry(domain), "analysis")).toBe("analysis");
    },
  );

  it("falls back without an entry", () => {
    expect(originOfSet(null)).toBe("imported");
    expect(originOfSet(undefined, "authored")).toBe("authored");
  });
});

describe("isShareBlocked", () => {
  it("blocks a set imported from Anki and no other", () => {
    const blocked = USER_LESSON_ORIGINS.filter((origin) =>
      isShareBlocked(entry(origin)),
    );
    expect(blocked).toEqual(["anki"]);
    expect(isShareBlocked(entry("language"))).toBe(false);
    expect(isShareBlocked(null)).toBe(false);
  });
});

describe("derivedOrigin", () => {
  it("stays Anki as soon as one source is an Anki set", () => {
    expect(derivedOrigin([entry("authored"), entry("anki")], "authored")).toBe(
      "anki",
    );
    expect(derivedOrigin([entry("anki")], "imported")).toBe("anki");
  });

  it("is the given origin otherwise", () => {
    expect(
      derivedOrigin([entry("authored"), entry("analysis")], "authored"),
    ).toBe("authored");
    expect(derivedOrigin([], "imported")).toBe("imported");
    expect(derivedOrigin([null, undefined], "imported")).toBe("imported");
  });
});
