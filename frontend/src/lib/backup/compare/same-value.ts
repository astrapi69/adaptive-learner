/**
 * Equality of two backup values that the browser and the server write
 * differently (#4350).
 */

const INSTANT =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** Two ISO strings with a time zone that name the same moment. */
export function isSameInstant(a: unknown, b: unknown): boolean {
  return (
    typeof a === "string" &&
    typeof b === "string" &&
    INSTANT.test(a) &&
    INSTANT.test(b) &&
    Date.parse(a) === Date.parse(b)
  );
}

/**
 * ``value`` parsed when it is JSON text and ``other`` is an object: the
 * server keeps such a column as text, the browser parsed.
 */
export function parsedLike(value: unknown, other: unknown): unknown {
  if (typeof value !== "string" || typeof other !== "object" || !other) {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
