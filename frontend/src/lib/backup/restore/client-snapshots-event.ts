/**
 * Same-tab signal that a restore rewrote the settings in ``localStorage``
 * (#4346).
 *
 * The colour theme and the language are read once, when their hook mounts.
 * A restore writes both keys while the app is running, so it announces the
 * write here, and the hooks read again instead of keeping the old values
 * until a reload. Mirrors ``LESSON_PROGRESS_CHANGE_EVENT`` (#3075).
 */

/** Window event dispatched after a restore applied the client snapshots. */
export const CLIENT_SNAPSHOTS_RESTORED_EVENT =
  "adaptive-learner:client-snapshots-restored";

/** Announce that a restore rewrote the stored settings. Never throws. */
export function notifyClientSnapshotsRestored(): void {
  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(CLIENT_SNAPSHOTS_RESTORED_EVENT));
    }
  } catch {
    /* no-op: a listener-less or windowless environment has nobody to tell */
  }
}

/**
 * Subscribe to restored settings; returns the unsubscribe function.
 *
 * @example
 * useEffect(() => subscribeClientSnapshotsRestored(() => setChoice(read())), []);
 */
export function subscribeClientSnapshotsRestored(
  listener: () => void,
): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(CLIENT_SNAPSHOTS_RESTORED_EVENT, listener);
  return () =>
    window.removeEventListener(CLIENT_SNAPSHOTS_RESTORED_EVENT, listener);
}
