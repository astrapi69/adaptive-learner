/**
 * plan-lessons: which lessons the daily plan offers (#3852).
 *
 * The plan draws from the learner's active sets: every lesson in flight
 * (in progress or paused) and, per started set, the next open lesson after
 * the most recently completed one, the same one the "Continue learning"
 * section proposes (``resolveContinueAction``). A set the learner deferred
 * or marked done contributes nothing; abandoned lessons are skipped.
 *
 * Pure and storage-mode-agnostic: the component reads the progress rows,
 * the per-set lesson lists and the set status, and feeds them in.
 *
 * @example
 * const lessonsBySet = new Map([[planSetKey("owner/repo", "fr-a1"), ["01.json", "02.json"]]]);
 * const targets = planLessonTargets(rows, lessonsBySet, (source, setId) =>
 *   getSetStatus(source, setId) ?? "active",
 * );
 */

import {
  completedLessons,
  groupRecentProgress,
  resolveContinueAction,
} from "../content/browse/continue-learning";
import type { LessonProgress, SetStatus } from "../../storage/types";

/** One lesson the plan offers, before its content is loaded. */
export interface PlanLessonTarget {
  source: string;
  setId: string;
  filename: string;
  /** The learner paused this lesson; "Start today's unit" continues it first. */
  paused: boolean;
  /** Not started yet: the next lesson of a started set. */
  isNew: boolean;
}

/** Key of a set in the ``lessonsBySet`` map: ``source#setId``. */
export function planSetKey(source: string, setId: string): string {
  return `${source}#${setId}`;
}

/**
 * The lessons the daily plan offers: lessons in flight first (in row
 * order), then one new lesson per started active set.
 *
 * @param rows - The learner's lesson-progress rows.
 * @param lessonsBySet - Ordered lesson filenames per set, keyed by
 *   {@link planSetKey}; a set missing here offers no new lesson.
 * @param statusOf - The lifecycle status of a set; only ``"active"`` sets
 *   contribute.
 */
export function planLessonTargets(
  rows: readonly LessonProgress[],
  lessonsBySet: ReadonlyMap<string, readonly string[]>,
  statusOf: (source: string, setId: string) => SetStatus,
): PlanLessonTarget[] {
  const active = rows.filter((r) => statusOf(r.source, r.set_id) === "active");
  const inFlight = active
    .filter((r) => r.status === "in_progress" || r.status === "paused")
    .map((r) => ({
      source: r.source,
      setId: r.set_id,
      filename: r.lesson_filename,
      paused: r.status === "paused",
      isNew: false,
    }));

  const touched = new Set(
    active
      .filter((r) => r.status !== "abandoned")
      .map((r) => `${planSetKey(r.source, r.set_id)}#${r.lesson_filename}`),
  );
  const next = groupRecentProgress(active, active.length).flatMap((group) => {
    const action = resolveContinueAction(
      group.mostRecent,
      lessonsBySet.get(planSetKey(group.source, group.setId)) ?? [],
      completedLessons(active, group.source, group.setId),
    );
    const key = `${planSetKey(group.source, group.setId)}#${action.targetFilename}`;
    if (action.mode !== "next" || touched.has(key)) return [];
    return [
      {
        source: group.source,
        setId: group.setId,
        filename: action.targetFilename,
        paused: false,
        isNew: true,
      },
    ];
  });

  return [...inFlight, ...next];
}
