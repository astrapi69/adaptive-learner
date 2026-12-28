/**
 * daily-plan: daily-budget packing algorithm (#3852).
 *
 * Pure, storage-mode-agnostic packing: given a daily budget, the time already
 * spent today, and a list of candidates (lessons with ``estimated_minutes``
 * and reviews), it greedily packs the shortest-first into the remaining
 * budget, or, with a share of new material set, splits the budget between
 * lessons and reviews first. Anything that does not fit lands in
 * ``overflow``.
 *
 * Grounded in the lesson-length audit (#3850): ``estimated_minutes`` is
 * present on 100% of lessons (no fallback needed), but a single whole lesson
 * exceeds a 10-15 minute daily budget in 89% / 20% of the corpus, so the
 * planner must never assume "one lesson fits one day"; overflow is explicit.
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
  /** True for a lesson the learner paused; "Start today's unit" continues
   *  it first (#3852). */
  paused?: boolean;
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

const minutesOf = (items: DailyPlanCandidate[]): number =>
  items.reduce((sum, c) => sum + c.estimatedMinutes, 0);

const shortestFirst = (items: DailyPlanCandidate[]): DailyPlanCandidate[] =>
  [...items].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);

/** Greedy fill of already sorted items into ``budget`` minutes. */
function fill(
  sorted: DailyPlanCandidate[],
  budget: number,
): { packed: DailyPlanCandidate[]; rest: DailyPlanCandidate[] } {
  const packed: DailyPlanCandidate[] = [];
  const rest: DailyPlanCandidate[] = [];
  let used = 0;
  for (const c of sorted) {
    if (used + c.estimatedMinutes <= budget) {
      packed.push(c);
      used += c.estimatedMinutes;
    } else {
      rest.push(c);
    }
  }
  return { packed, rest };
}

/**
 * Fill with a fixed share of new material: lessons get ``newShare`` percent
 * of ``remaining``, reviews the rest, each shortest first; whatever either
 * part leaves unused then takes the leftovers of both, shortest first.
 */
function fillWithShare(
  sorted: DailyPlanCandidate[],
  remaining: number,
  newShare: number,
): { packed: DailyPlanCandidate[]; rest: DailyPlanCandidate[] } {
  const newBudget = Math.round((remaining * newShare) / 100);
  const lessons = fill(
    sorted.filter((c) => c.kind === "lesson"),
    newBudget,
  );
  const reviews = fill(
    sorted.filter((c) => c.kind !== "lesson"),
    remaining - newBudget,
  );
  const first = [...lessons.packed, ...reviews.packed];
  const spill = fill(
    shortestFirst([...lessons.rest, ...reviews.rest]),
    remaining - minutesOf(first),
  );
  return {
    packed: shortestFirst([...first, ...spill.packed]),
    rest: spill.rest,
  };
}

/**
 * Pack candidates into the daily budget. Overflow goes to ``overflow``;
 * nothing is silently dropped.
 *
 * Without ``newShare`` (the automatic choice) the shortest items go first.
 * With ``newShare`` (percent, 0-100) that part of the remaining budget is
 * kept for lessons and the rest for reviews; time one part does not use
 * goes to the other (#3852).
 *
 * @example
 * packDailyPlan(30, 0, candidates);      // shortest first
 * packDailyPlan(30, 0, candidates, 50);  // half new lessons, half reviews
 */
export function packDailyPlan(
  budgetMinutes: number,
  spentMinutes: number,
  candidates: DailyPlanCandidate[],
  newShare: number | null = null,
): DailyPlan {
  const remaining = Math.max(0, budgetMinutes - spentMinutes);
  const sorted = shortestFirst(candidates);
  const { packed, rest } =
    newShare === null
      ? fill(sorted, remaining)
      : fillWithShare(sorted, remaining, newShare);
  const packedMinutes = minutesOf(packed);

  return {
    budgetMinutes,
    spentMinutes,
    remainingMinutes: remaining - packedMinutes,
    packed,
    packedMinutes,
    overflow: rest,
    overflowMinutes: minutesOf(rest),
  };
}

/**
 * The item "Start today's unit" opens (#3852): a paused lesson that fits
 * today is continued first, otherwise the first packed item. ``null`` when
 * nothing fits today; a paused lesson in ``overflow`` is never started.
 *
 * @example
 * const next = nextPlanItem(packDailyPlan(30, 0, candidates));
 * if (next) navigate(next.route);
 */
export function nextPlanItem(plan: DailyPlan): DailyPlanCandidate | null {
  return plan.packed.find((c) => c.paused) ?? plan.packed[0] ?? null;
}
