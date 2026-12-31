/**
 * Typed wrapper around localStorage for the active-learner state.
 *
 * The v0.1.0 product is a single-user desktop install with no
 * login flow: the user_id + project_id resolved after onboarding
 * are the "current learner". We park them in localStorage so the
 * Dashboard / Session / Settings pages can read them without
 * threading them through every navigation hop.
 *
 * Keys are namespaced (``adaptive-learner.*``) so a future
 * multi-user expansion can clear them all in one sweep.
 */

const KEY_USER_ID = "adaptive-learner.user_id";
const KEY_PROJECT_ID = "adaptive-learner.project_id";
const KEY_LANGUAGE = "adaptive-learner.language";

interface LearnerState {
  userId: string | null;
  projectId: string | null;
  language: string | null;
}

/** Read the current learner's user id, project id, and language from
 *  localStorage. Any field is ``null`` when not yet set. */
export function readLearnerState(): LearnerState {
  return {
    userId: localStorage.getItem(KEY_USER_ID),
    projectId: localStorage.getItem(KEY_PROJECT_ID),
    language: localStorage.getItem(KEY_LANGUAGE),
  };
}

/** Persist the active learner's user id. */
export function setUserId(userId: string): void {
  localStorage.setItem(KEY_USER_ID, userId);
}

/** Persist the active learner's current project id. */
export function setProjectId(projectId: string): void {
  localStorage.setItem(KEY_PROJECT_ID, projectId);
}

/** Persist the active learner's UI language. */
export function setLanguage(lang: string): void {
  localStorage.setItem(KEY_LANGUAGE, lang);
}

/** Remove all learner-state keys in one sweep (e.g. on sign-out /
 *  reset). */
export function clearLearnerState(): void {
  localStorage.removeItem(KEY_USER_ID);
  localStorage.removeItem(KEY_PROJECT_ID);
  localStorage.removeItem(KEY_LANGUAGE);
}

const APP_KEY_PREFIX = "adaptive-learner.";
/** Mirrors ``STORAGE_MODE_KEY`` in ``storage/index.ts``: the chosen
 *  storage backing is device configuration, not learner data. */
const KEY_STORAGE_MODE = "adaptive-learner.storage_mode";

/**
 * Remove every ``adaptive-learner.*`` localStorage key except the storage
 * mode (#3368): learner state, the GitHub and content-repo tokens,
 * contributions, mentor notes and every other browser-local store. Keys
 * of other apps on the same origin stay.
 *
 * @example
 * await getStorage().reset("RESET");
 * clearAllAppLocalStorage();
 */
export function clearAllAppLocalStorage(): void {
  const doomed: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (
      key !== null &&
      key.startsWith(APP_KEY_PREFIX) &&
      key !== KEY_STORAGE_MODE
    ) {
      doomed.push(key);
    }
  }
  for (const key of doomed) localStorage.removeItem(key);
}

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
