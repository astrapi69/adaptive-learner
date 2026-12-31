/**
 * The record of retired sets the learner was told about (#4148).
 *
 * The content page tells the learner once about a set its source no
 * longer offers; this record keeps it from coming back on the next load.
 * It survives a restore like the other mode-agnostic display records.
 */

import { beforeEach, describe, expect, it } from "vitest";

import { MANAGED_USER_DATA_KEYS } from "../dexie/dexie-user-data";
import {
  RETIRED_SETS_NOTICED_KEY,
  readRetiredSetsNoticed,
  recordRetiredSetsNoticed,
} from "./retired-sets-noticed";

/** A Storage double; the store reads and writes through it only. */
function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

let storage: Storage;

beforeEach(() => {
  storage = memoryStorage();
});

describe("the record of told retired sets (#4148)", () => {
  it("is empty before anything was told", () => {
    expect(readRetiredSetsNoticed(storage)).toEqual(new Set());
  });

  it("keeps what was recorded, and earlier records with it", () => {
    recordRetiredSetsNoticed(["jane/a::first"], storage);
    recordRetiredSetsNoticed(["jane/a::second", "jane/a::first"], storage);

    expect(readRetiredSetsNoticed(storage)).toEqual(
      new Set(["jane/a::first", "jane/a::second"]),
    );
  });

  it.each([
    ["not JSON", "{"],
    ["not a list", '{"jane/a::gone": true}'],
  ])("reads a stored value that is %s as nothing told", (_label, raw) => {
    storage.setItem(RETIRED_SETS_NOTICED_KEY, raw);

    expect(readRetiredSetsNoticed(storage)).toEqual(new Set());
  });

  it("is registered as managed user data, so it survives a restore", () => {
    expect(MANAGED_USER_DATA_KEYS).toContain(RETIRED_SETS_NOTICED_KEY);
  });
});
