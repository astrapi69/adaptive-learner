/**
 * Work through a finished set again: every lesson starts anew, and what the
 * learner reached before stays on record (#4508).
 *
 * Each started lesson gives up its current attempt, which sets it back to
 * "not started" and keeps its best score, its attempts, their history and
 * the study time. A new run then freezes the review cards of the run before
 * it (EXP-051), and the set becomes active last, so a failure on the way
 * leaves it marked finished and the learner can ask again.
 *
 * "Repeat everything" on the learning path deletes those results instead
 * (``lib/learning-path/reset-set-results``).
 *
 * @example
 * await restartSet({source, setId}, restartSetPorts(userId));
 */

import { storeSetStatus } from "../../lib/content/browse/lifecycle/set-status-store";
import { getStorage } from "../../storage";
import type { LessonProgress } from "../../storage/types";

/** What the restart needs from its caller. */
export interface RestartSetPorts {
  /** Every lesson the learner has started, of any set. */
  listProgress: () => Promise<readonly LessonProgress[]>;
  /** Set a lesson back to "not started" without losing its record. */
  giveUpAttempt: (row: LessonProgress) => Promise<unknown>;
  /** Close the set's run and open the next one. */
  startRun: (setId: string) => Promise<unknown>;
  activate: (source: string, setId: string) => void;
}

/**
 * Start the set over.
 *
 * @throws Whatever a port throws; the set keeps its status then.
 */
export async function restartSet(
  target: { source: string; setId: string },
  ports: RestartSetPorts,
): Promise<void> {
  const started = (await ports.listProgress()).filter(
    (row) =>
      row.source === target.source &&
      row.set_id === target.setId &&
      row.status !== "abandoned",
  );
  for (const row of started) await ports.giveUpAttempt(row);
  await ports.startRun(target.setId);
  ports.activate(target.source, target.setId);
}

/** The ports of a restart in the app. */
export function restartSetPorts(userId: string): RestartSetPorts {
  const storage = getStorage();
  return {
    listProgress: () => storage.lessonProgress.list(userId),
    giveUpAttempt: ({ source, set_id, lesson_filename }) =>
      storage.lessonProgress.upsert(userId, {
        source,
        set_id,
        lesson_filename,
        mark_abandoned: true,
      }),
    startRun: (setId) => storage.elementErrors.startRun(userId, setId),
    activate: (source, setId) => storeSetStatus(source, setId, "active"),
  };
}
