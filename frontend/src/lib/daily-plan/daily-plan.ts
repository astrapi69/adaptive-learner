/**
 * daily-plan — daily-budget packing algorithm (#3852).
 *
 * Pure, storage-mode-agnostic packing: given a daily budget, the time already
 * spent today, and a list of candidates (lessons with ``estimated_minutes``
 * and reviews), it greedily packs the shortest-first into the remaining
 * budget. Anything that does not fit lands in ``overflow``.
 *
 * Grounded in the lesson-length audit (#3850): ``estimated_minutes`` is
 * present on 100% of lessons (no fallback needed), but a single whole lesson
 * exceeds a 10-15 minute daily budget in 89% / 20% of the corpus, so the
 * planner must never assume "one lesson fits one day" — overflow is explicit.
 */

export interface DailyPlanCandidate {
  /** Stable id: ``source#setId#lesson_filename`` for lessons,
   *  ``review#set_id#element_key`` for reviews. */
  id: string;
  title: string;
  /** Minutes the item is expected to take. Lessons carry
   *  ``estimated_minutes``; reviews are costed at 1 minute each. */
  estimatedMinutes: number;
  kind: "lesson" | "review";
  route: string;
}

export interface DailyPlan {
  budgetMinutes: number;
  spentMinutes: number;
  /** ``budgetMinutes - spentMinutes``, floored at 0. */
  remainingMinutes: number;
  /** Candidates that fit in the remaining budget, shortest first. */
  packed: DailyPlanCandidate[];
  /** Sum of ``estimatedMinutes`` over ``packed``. */
  packedMinutes: number;
  /** Candidates that did not fit. */
  overflow: DailyPlanCandidate[];
  /** Sum of ``estimatedMinutes`` over ``overflow``. */
  overflowMinutes: number;
}

/** Default cost per review element (one exercise question). */
const REVIEW_MINUTES = 1;

/** Pack candidates into the daily budget, shortest first. Overflow goes to
 *  ``overflow``; nothing is silently dropped. */
export function packDailyPlan(
  budgetMinutes: number,
  spentMinutes: number,
  candidates: DailyPlanCandidate[],
): DailyPlan {
  const remaining = Math.max(0, budgetMinutes - spentMinutes);
  const sorted = [...candidates].sort(
    (a, b) => a.estimatedMinutes - b.estimatedMinutes,
  );

  const packed: DailyPlanCandidate[] = [];
  const overflow: DailyPlanCandidate[] = [];
  let packedMinutes = 0;
  let overflowMinutes = 0;

  for (const c of sorted) {
    if (packedMinutes + c.estimatedMinutes <= remaining) {
      packed.push(c);
      packedMinutes += c.estimatedMinutes;
    } else {
      overflow.push(c);
      overflowMinutes += c.estimatedMinutes;
    }
  }

  return {
    budgetMinutes,
    spentMinutes,
    remainingMinutes: remaining - packedMinutes,
    packed,
    packedMinutes,
    overflow,
    overflowMinutes,
  };
}

/** Cost a candidate for packing: lessons use their ``estimated_minutes``,
 *  reviews are flat-rated. Exported so callers can build candidates from
 *  raw data without importing the internals. */
export function candidateMinutes(c: DailyPlanCandidate): number {
  return c.kind === "review" ? REVIEW_MINUTES : c.estimatedMinutes;
}
