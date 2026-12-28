/**
 * Download or update a content set without costing progress unasked: the use
 * case behind every download the learner starts (#2128, #4336).
 *
 * The incoming version is compared with the learner's progress first. When
 * it would orphan some, nothing is downloaded and the caller gets a
 * {@link HeldSetDownload} to put before the learner; {@link applyHeldDownload}
 * carries out a "yes". Without a conflict the set is downloaded at once.
 * After a download the learner's rows move to the keys of the new version
 * (#2130, #3960) and declared retirements are archived (#2188).
 *
 * Errors of the download itself pass through to the caller.
 *
 * @example
 * const ports = setDownloadPorts();
 * const outcome = await requestSetDownload({source, setId}, ports);
 * if (outcome.status === "held" && (await ask(outcome.held))) {
 *     await applyHeldDownload(outcome.held, true, ports);
 * }
 */

import { archiveDeclaredRetirements } from "../../lib/content/update/archive-declared-retirements";
import {
  assessSetUpdate,
  type SetUpdateAssessment,
} from "../../lib/content/update/assess-set-update";
import { migrateSetElementKeys } from "../../lib/content/update/element-key-migration";
import {
  planSetUpdate,
  type SetUpdatePlan,
} from "../../lib/content/update/plan-set-update";
import { migrateSetExerciseIds } from "../../lib/content/update/stable-id-migration";
import type { UpdateImpact } from "../../lib/content/update/update-impact";
import { readLearnerState } from "../../lib/learning/learnerState";
import { retireUnservableInSet } from "../../lib/review/retire-unservable";
import { getStorage } from "../../storage";
import type { ContentSetEntry } from "../../storage/types";

/** Lessons loaded so far, for a progress bar. */
export type SetDownloadProgress = (progress: {
  current: number;
  total: number;
}) => void;

/** Which set. */
export interface SetDownloadTarget {
  source: string;
  setId: string;
}

/** A download that waits for the learner's decision. */
export interface HeldSetDownload extends SetDownloadTarget {
  /** What the new version would cost. */
  impact: UpdateImpact;
  /** The PROPOSED re-keying (#2308): an inference, applied only on a yes. */
  plan: SetUpdatePlan;
  /** Exercises the author declared retired; archived after the download. */
  retiredIds: readonly string[];
}

/** A finished download. */
export interface SetDownloadResult {
  entry: ContentSetEntry;
  /** Rows archived because the author retired their exercise. */
  archived: number;
}

/** What became of a request. */
export type SetDownloadOutcome =
  | { status: "held"; held: HeldSetDownload }
  | ({ status: "downloaded" } & SetDownloadResult);

/** What became of the offered carry-over: the rows re-keyed, ``"failed"``,
 *  or ``null`` when nothing was to be carried. */
export type CarryOverResult = number | "failed" | null;

/** What a download needs from its caller. */
export interface SetDownloadPorts {
  /** The active learner, or ``null``. */
  userId: string | null;
  assess: (target: SetDownloadTarget) => Promise<SetUpdateAssessment | null>;
  plan: (
    target: SetDownloadTarget,
    assessment: SetUpdateAssessment,
  ) => Promise<SetUpdatePlan>;
  download: (
    target: SetDownloadTarget,
    onProgress?: SetDownloadProgress,
  ) => Promise<ContentSetEntry>;
  /** Move the learner's rows onto the version-stable keys; idempotent. */
  migrateKeys: (userId: string, target: SetDownloadTarget) => Promise<void>;
  /** Archive the rows of retired exercises; returns how many. */
  archiveRetired: (
    userId: string,
    setId: string,
    retiredIds: readonly string[],
  ) => Promise<number>;
  /** Re-key the rows the plan assigns with confidence; returns how many. */
  carryOver: (userId: string, plan: SetUpdatePlan) => Promise<number>;
  /** Take the rows no question can be built for out of the due counts. */
  retireUnservable: (
    userId: string,
    target: SetDownloadTarget,
  ) => Promise<void>;
}

const EMPTY_PLAN: SetUpdatePlan = {
  exercise: { certain: [], uncertain: [] },
  element: { certain: [], uncertain: [] },
};

/**
 * Download a set, or hold it when its version would cost progress.
 *
 * A failed comparison does not trap a download the learner asked for (the
 * background sync holds on failure instead); a failed plan still holds it,
 * the question then just offers nothing to carry over.
 *
 * @param target - The set.
 * @param ports - Storage, comparison and key migration.
 * @param onProgress - Called per loaded lesson.
 */
export async function requestSetDownload(
  target: SetDownloadTarget,
  ports: SetDownloadPorts,
  onProgress?: SetDownloadProgress,
): Promise<SetDownloadOutcome> {
  const assessment = await ports.assess(target).catch(() => null);
  if (assessment?.impact.breaking) {
    const plan = await ports.plan(target, assessment).catch(() => EMPTY_PLAN);
    const { impact, retiredIds } = assessment;
    return { status: "held", held: { ...target, impact, plan, retiredIds } };
  }
  const result = await applySetDownload(
    target,
    assessment?.retiredIds ?? [],
    ports,
    onProgress,
  );
  return { status: "downloaded", ...result };
}

/**
 * Download a set that was already compared, and settle the learner's rows.
 * Callers outside this module use it only after an own comparison.
 */
export async function applySetDownload(
  target: SetDownloadTarget,
  retiredIds: readonly string[],
  ports: SetDownloadPorts,
  onProgress?: SetDownloadProgress,
): Promise<SetDownloadResult> {
  const entry = await ports.download(target, onProgress);
  if (!ports.userId) return { entry, archived: 0 };
  // Migration first, so the archival meets rows on their settled keys.
  await ports.migrateKeys(ports.userId, target);
  const archived = await ports.archiveRetired(
    ports.userId,
    target.setId,
    retiredIds,
  );
  return { entry, archived };
}

/**
 * Carry out a held download the learner agreed to.
 *
 * The content comes FIRST: if the re-keying then fails, the rows are
 * orphaned as they would be without it, instead of pointing at keys no
 * version has. The rows nothing could be assigned for leave the due counts
 * last, so a re-keyed row is judged under its new key (#3952).
 *
 * @param held - The held download.
 * @param carryOver - Whether to apply the plan's certain assignments.
 */
export async function applyHeldDownload(
  held: HeldSetDownload,
  carryOver: boolean,
  ports: SetDownloadPorts,
  onProgress?: SetDownloadProgress,
): Promise<SetDownloadResult & { carried: CarryOverResult }> {
  const result = await applySetDownload(
    held,
    held.retiredIds,
    ports,
    onProgress,
  );
  if (!ports.userId) return { ...result, carried: null };
  const certain =
    held.plan.exercise.certain.length + held.plan.element.certain.length;
  const carried: CarryOverResult =
    carryOver && certain > 0
      ? await ports
          .carryOver(ports.userId, held.plan)
          .catch(() => "failed" as const)
      : null;
  await ports.retireUnservable(ports.userId, held);
  return { ...result, carried };
}

/** Re-key exercise ids, then element keys: the element plan names the
 *  exercise by the id the first step gives it (AUTH-05). */
async function carryPlanOver(
  userId: string,
  plan: SetUpdatePlan,
): Promise<number> {
  const { elementErrors } = getStorage();
  const exercise = await elementErrors.remapExerciseIds(
    userId,
    plan.exercise.certain,
  );
  const element = await elementErrors.remapKeys(userId, plan.element.certain);
  return exercise.applied + element.applied;
}

/** The ports of a set download in the app, for the learner active now. */
export function setDownloadPorts(): SetDownloadPorts {
  return {
    userId: readLearnerState().userId,
    assess: ({ source, setId }) => assessSetUpdate(source, setId),
    plan: ({ source, setId }, { impact, incomingLessons }) =>
      planSetUpdate(source, setId, impact, incomingLessons),
    download: ({ source, setId }, onProgress) => {
      const loader = getStorage().contentLoader;
      return onProgress
        ? loader.downloadSet(source, setId, onProgress)
        : loader.downloadSet(source, setId);
    },
    // Best effort: rows that keep their key are retried by the next download
    // or sync.
    migrateKeys: async (userId, { source, setId }) => {
      await migrateSetExerciseIds(userId, source, setId).catch(() => undefined);
      await migrateSetElementKeys(userId, source, setId).catch(() => undefined);
    },
    archiveRetired: archiveDeclaredRetirements,
    carryOver: carryPlanOver,
    retireUnservable: async (userId, { source, setId }) => {
      await retireUnservableInSet(userId, source, setId);
    },
  };
}
