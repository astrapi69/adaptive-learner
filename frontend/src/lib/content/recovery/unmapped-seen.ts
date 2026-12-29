/**
 * Which cards the learner has already been told cannot be relinked (#4365).
 *
 * Kept in the browser per learner and set, as the number of cards at that
 * moment: the notice stays away until MORE cards are affected. The key rides
 * the backup's local-storage snapshot like every other preference.
 */

const KEY = "adaptive-learner.recovery_unmapped_seen";

function readAll(): Record<string, number> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return stored && typeof stored === "object" && !Array.isArray(stored)
      ? (stored as Record<string, number>)
      : {};
  } catch {
    return {};
  }
}

/** The number of cards of ``setId`` the learner was last told about. */
export function unmappedSeen(userId: string, setId: string): number {
  const seen = readAll()[`${userId}/${setId}`];
  return typeof seen === "number" ? seen : 0;
}

/** Remember that the learner was told about ``count`` cards of ``setId``. */
export function markUnmappedSeen(
  userId: string,
  setId: string,
  count: number,
): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...readAll(), [`${userId}/${setId}`]: count }),
    );
  } catch {
    /* no-op: storage unavailable, the notice simply shows again */
  }
}
