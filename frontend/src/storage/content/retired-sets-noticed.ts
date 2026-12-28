/**
 * Which retired sets the learner was told about (#4148).
 *
 * The listing flags a cached set as ``retired`` when its source answered
 * without listing it, and the content page tells the learner once
 * (``lib/content/browse/lifecycle/retired-set-notice``). This store keeps
 * the keys of the sets already named, so the notice does not come back on
 * the next load or refresh.
 *
 * A local display record like the set-status store: one localStorage key,
 * mirrored into the Dexie ``userData`` store and registered in
 * ``MANAGED_USER_DATA_KEYS``, so it behaves the same in both storage modes
 * and rides the backup's localStorage snapshot. It lives in the storage
 * layer because it writes the Dexie mirror (#4175: ``lib`` reaches
 * ``storage/dexie`` only from its baseline). Reads tolerate corrupt or
 * absent storage (nothing told yet); writes swallow quota errors (the
 * worst case is the notice once more). Tests pass an explicit ``storage``
 * and stay free of the Dexie mirror.
 *
 * @example
 * const noticed = readRetiredSetsNoticed();
 * recordRetiredSetsNoticed(["jane/a::psych-intro"]);
 */

import { mirrorUserData } from "../dexie/dexie-user-data";

/** localStorage key; registered in ``MANAGED_USER_DATA_KEYS``. */
export const RETIRED_SETS_NOTICED_KEY = "adaptive-learner.retired-sets-noticed";

function resolveStorage(override?: Storage): Storage | null {
  if (override) return override;
  if (typeof localStorage !== "undefined") return localStorage;
  return null;
}

function read(storage: Storage): Set<string> {
  try {
    const raw = storage.getItem(RETIRED_SETS_NOTICED_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter((key): key is string => typeof key === "string"),
    );
  } catch {
    return new Set();
  }
}

/**
 * The keys of the retired sets the learner was told about.
 *
 * @param storage - Override of ``localStorage`` (tests).
 */
export function readRetiredSetsNoticed(storage?: Storage): Set<string> {
  const store = resolveStorage(storage);
  return store ? read(store) : new Set();
}

/**
 * Add ``keys`` to the record (idempotent; earlier keys stay).
 *
 * @param keys - The ``source::set-id`` keys of the sets just named.
 * @param storage - Override of ``localStorage`` (tests); without it the
 *   record is mirrored into the Dexie ``userData`` store.
 */
export function recordRetiredSetsNoticed(
  keys: Iterable<string>,
  storage?: Storage,
): void {
  const store = resolveStorage(storage);
  if (!store) return;
  const noticed = read(store);
  const before = noticed.size;
  for (const key of keys) noticed.add(key);
  if (noticed.size === before) return;
  try {
    const raw = JSON.stringify([...noticed].sort());
    store.setItem(RETIRED_SETS_NOTICED_KEY, raw);
    if (storage === undefined)
      void mirrorUserData(RETIRED_SETS_NOTICED_KEY, raw);
  } catch {
    /* quota / disabled storage: the notice may show once more */
  }
}
