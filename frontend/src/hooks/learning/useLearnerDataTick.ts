import { useEffect, useState } from "react";

import { subscribeContentChanged } from "../../lib/content/browse/lifecycle/content-change-event";
import { subscribeLessonProgressChanged } from "../../lib/lesson/progress/progress-change-event";
import { REVIEWS_CHANGED_EVENT } from "../../lib/review/reviewsChanged";

/**
 * A counter that advances when the learner's data changes in this tab:
 * a lesson-progress write (#3075), a change of the review cards, or sets
 * that arrived in the background (#4349).
 *
 * Put it in the dependency list of a data-loading effect and the effect
 * re-runs on each change, so an open surface does not keep the snapshot it
 * read on mount.
 *
 * @example
 * const dataTick = useLearnerDataTick();
 * useEffect(() => { void load(); }, [userId, dataTick]);
 */
export function useLearnerDataTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const advance = () => setTick((value) => value + 1);
    const offProgress = subscribeLessonProgressChanged(advance);
    const offContent = subscribeContentChanged(advance);
    window.addEventListener(REVIEWS_CHANGED_EVENT, advance);
    return () => {
      offProgress();
      offContent();
      window.removeEventListener(REVIEWS_CHANGED_EVENT, advance);
    };
  }, []);
  return tick;
}
