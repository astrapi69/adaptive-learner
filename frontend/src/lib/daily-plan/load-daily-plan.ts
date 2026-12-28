/**
 * load-daily-plan: the storage reads behind the daily plan card (#3852).
 *
 * Reads the learner's lesson progress, the ordered lesson list of every set
 * with progress, the content of each planned lesson and the review queue,
 * all through ``getStorage()``, and packs them into the day's budget
 * (``planLessonTargets`` + ``packDailyPlan``). The set status comes from the
 * mode-agnostic set-status store. Both storage modes therefore take the
 * same path; the per-mode tests pin that.
 *
 * Every read is failure-tolerant: an unreachable storage surface leaves its
 * part of the plan empty instead of breaking the card.
 *
 * @example
 * const plan = await loadDailyPlan("u1", { budgetMinutes: 30, lessonFallback: "Lesson" });
 * plan.packed; // what fits today, shortest first
 */

import { getStorage } from "../../storage";
import type { IStorageService, LessonProgress } from "../../storage/types";
import {
  lessonRoute,
  resolveLessonTitle,
} from "../content/browse/continue-learning";
import { getSetStatus } from "../content/browse/lifecycle/set-status-store";
import { loadReviewQueue } from "../review/review-queue";
import {
  packDailyPlan,
  type DailyPlan,
  type DailyPlanCandidate,
} from "./daily-plan";
import {
  planLessonTargets,
  planSetKey,
  type PlanLessonTarget,
} from "./plan-lessons";

export interface LoadDailyPlanOptions {
  /** The learner's daily goal in minutes. */
  budgetMinutes: number;
  /** Translated label for a lesson whose title is opaque. */
  lessonFallback: string;
  /** The day the spent minutes count for, ``YYYY-MM-DD`` (UTC);
   *  defaults to today. */
  today?: string;
  /** Percent of the budget kept for new lessons; ``null`` or absent packs
   *  shortest first (#3852). */
  newShare?: number | null;
}

/** Run an async read, swallowing failures (including a synchronous throw
 *  from a missing storage namespace), so one unreachable storage surface
 *  never breaks the whole plan. */
async function safeRead<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

/** Ordered lesson filenames of every set with progress, keyed by
 *  planSetKey. A set whose listing fails is left out, so it offers no new
 *  lesson. */
async function lessonListsBySet(
  rows: LessonProgress[],
  storage: IStorageService,
): Promise<Map<string, string[]>> {
  const sets = new Map(rows.map((r) => [planSetKey(r.source, r.set_id), r]));
  const lists = new Map<string, string[]>();
  for (const [key, row] of sets) {
    const listing = await storage.contentLoader
      ?.listLessons(row.source, row.set_id)
      .catch(() => null);
    if (listing) lists.set(key, listing.lessons);
  }
  return lists;
}

/** Build packing candidates from the planned lessons. Each lesson needs
 *  its content fetched for ``estimated_minutes`` + title; a lesson whose
 *  content cannot be loaded is left out. */
async function lessonCandidates(
  targets: PlanLessonTarget[],
  storage: IStorageService,
  lessonFallback: string,
): Promise<DailyPlanCandidate[]> {
  const out: DailyPlanCandidate[] = [];
  for (const target of targets) {
    const lesson = await storage.contentLoader
      ?.getLesson(target.source, target.setId, target.filename)
      .catch(() => null);
    if (!lesson) continue;
    out.push({
      id: `${target.source}#${target.setId}#${target.filename}`,
      title: resolveLessonTitle(lesson, target.filename, lessonFallback),
      estimatedMinutes: lesson.estimated_minutes,
      kind: "lesson",
      route: lessonRoute(target.source, target.setId, target.filename),
      paused: target.paused,
    });
  }
  return out;
}

/** Minutes already spent today, from the progress rows touched today. */
function spentMinutesToday(rows: LessonProgress[], today: string): number {
  const seconds = rows
    .filter((r) => r.updated_at.startsWith(today))
    .reduce((sum, r) => sum + (r.time_spent_seconds ?? 0), 0);
  return Math.round(seconds / 60);
}

/**
 * Read everything the daily plan needs and pack it into the budget.
 *
 * @param userId - The learner whose plan is built.
 * @param options - Budget, fallback title and the day to count.
 * @returns The packed plan; empty when nothing can be read.
 */
export async function loadDailyPlan(
  userId: string,
  options: LoadDailyPlanOptions,
): Promise<DailyPlan> {
  const storage = getStorage();
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const [progress, reviewQueue] = await Promise.all([
    safeRead(() => storage.lessonProgress?.list(userId) ?? Promise.resolve([])),
    safeRead(() => loadReviewQueue(userId)),
  ]);
  const rows: LessonProgress[] = progress ?? [];

  const lessonLists = await safeRead(() => lessonListsBySet(rows, storage));
  const targets = planLessonTargets(
    rows,
    lessonLists ?? new Map(),
    (source, setId) => getSetStatus(source, setId) ?? "active",
  );
  const lessonCands = await lessonCandidates(
    targets,
    storage,
    options.lessonFallback,
  );

  const reviewCands: DailyPlanCandidate[] = (reviewQueue ?? []).map((r) => ({
    id: `review#${r.set_id}#${r.element_key}`,
    title: r.element_key,
    estimatedMinutes: 1,
    kind: "review",
    route: `/review/${encodeURIComponent(r.set_id)}`,
  }));

  return packDailyPlan(
    options.budgetMinutes,
    spentMinutesToday(rows, today),
    [...lessonCands, ...reviewCands],
    options.newShare ?? null,
  );
}
