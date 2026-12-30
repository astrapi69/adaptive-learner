/**
 * Same-tab signal that the device holds other content than before (#4349).
 *
 * A restore downloads its sets in the background, while the dashboard is
 * already open and has read its cards without them. Whoever changes the
 * content without leaving the page announces it here, and the surfaces that
 * show lesson titles or due reviews read again. Mirrors
 * ``LESSON_PROGRESS_CHANGE_EVENT`` (#3075).
 */

/** Window event dispatched after sets were downloaded in the background. */
export const CONTENT_CHANGE_EVENT = "adaptive-learner:content-changed";

/** Announce that the device's content changed. Never throws. */
export function notifyContentChanged(): void {
  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(CONTENT_CHANGE_EVENT));
    }
  } catch {
    /* no-op: a listener-less or windowless environment has nobody to tell */
  }
}

/**
 * Subscribe to content changes; returns the unsubscribe function.
 *
 * @example
 * useEffect(() => subscribeContentChanged(() => void refresh()), [refresh]);
 */
export function subscribeContentChanged(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(CONTENT_CHANGE_EVENT, listener);
  return () => window.removeEventListener(CONTENT_CHANGE_EVENT, listener);
}
