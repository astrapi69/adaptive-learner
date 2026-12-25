/**
 * srs/surface-attempt — stamp where an answer was given onto element
 * attempts (#4255).
 *
 * The due-review log behind the retention figure records, for every due
 * answer, the surface it came from (a lesson, the review page, an endless
 * run, ...) and, on the review page, the review run it belongs to. Like
 * {@link stampExamAttempts} this is a pure mapper the ``recordBulk`` call
 * site applies before persisting; the recorder only copies the values.
 *
 * @example
 * ```ts
 * await storage.elementErrors.recordBulk(
 *   userId,
 *   stampSurface(stampHintUsage(attempts), "review", reviewRunId),
 * );
 * ```
 */

import type { AttemptSurface, ElementAttempt } from "../../storage/types";

/**
 * Return a copy of ``attempts`` with ``context`` set to ``surface`` and,
 * when given, ``review_run_id`` set to ``reviewRunId``. Pure: never mutates
 * the input.
 *
 * @param attempts - The element attempts to stamp.
 * @param surface - Where the answers were given.
 * @param reviewRunId - The review run the answers belong to, if any.
 */
export function stampSurface(
  attempts: readonly ElementAttempt[],
  surface: AttemptSurface,
  reviewRunId?: string,
): ElementAttempt[] {
  return attempts.map((attempt) => ({
    ...attempt,
    context: surface,
    ...(reviewRunId ? { review_run_id: reviewRunId } : {}),
  }));
}
