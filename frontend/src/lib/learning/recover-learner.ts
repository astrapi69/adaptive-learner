import {
  readLearnerState,
  setLanguage,
  setProjectId,
  setUserId,
} from "./learnerState";

/** Which learner the storage knows, as ``users.findMostRecent`` answers. */
interface RecoverableLearner {
  userId: string;
  projectId: string | null;
  language: string | null;
}

/** The part of the storage the recovery reads. */
export interface RecoveryUsers {
  findMostRecent(): Promise<RecoverableLearner | null>;
  get(userId: string): Promise<unknown>;
}

/** A stalled storage must not keep the app from starting (#2573). */
const START_TIMEOUT_MS = 3000;

/** Both pages have their own recovery: the start page restores and moves on
 *  to the dashboard, the onboarding creates or adopts a learner. */
const PATHS_WITH_OWN_RECOVERY = new Set(["", "/", "/onboarding"]);

/**
 * The most recent learner of this storage, or ``null`` when there is none or
 * the hint points at a learner who no longer exists.
 */
export async function findRecoverableLearner(
  users: RecoveryUsers,
): Promise<RecoverableLearner | null> {
  const hint = await users.findMostRecent();
  if (hint === null) return null;
  try {
    await users.get(hint.userId);
  } catch {
    return null;
  }
  return hint;
}

/** Make ``learner`` the current one of this browser. */
export function adoptLearner(learner: RecoverableLearner): void {
  setUserId(learner.userId);
  if (learner.projectId) setProjectId(learner.projectId);
  if (learner.language) setLanguage(learner.language);
}

/**
 * Restore the learner before the first page is shown (#4399).
 *
 * The pages read the learner's id once and record nothing without it, so a
 * lesson opened by its direct link in a new browser was played for nothing.
 * Never rejects and ends after ``timeoutMs`` at the latest: without an
 * answer the app starts as it did before.
 *
 * @example
 * await recoverLearnerBeforeStart(getStorage().users, "/review/fr-a1");
 */
export async function recoverLearnerBeforeStart(
  users: RecoveryUsers,
  path: string,
  timeoutMs: number = START_TIMEOUT_MS,
): Promise<void> {
  if (readLearnerState().userId || PATHS_WITH_OWN_RECOVERY.has(path)) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), timeoutMs);
  });
  try {
    const learner = await Promise.race([
      findRecoverableLearner(users),
      timeout,
    ]);
    if (learner) adoptLearner(learner);
  } catch (err) {
    console.warn("[learner] could not look up the learner at start", err);
  } finally {
    clearTimeout(timer);
  }
}
