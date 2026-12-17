/**
 * useElementLabels - readable labels for SRS rows, resolved from their source
 * lessons (#4138).
 *
 * Wraps {@link resolveElementLabels} for a view: it re-resolves when the rows
 * change, ignores a result that arrives after the rows changed or the view
 * unmounted, and yields an empty map until (and unless) labels are found, so
 * the caller's fallback chain (answer text, then key) always has something to
 * show.
 *
 * @example
 * ```tsx
 * const labels = useElementLabels(review.weakAreas.map(toLabelRow), loadLesson);
 * ```
 */

import { useEffect, useRef, useState } from "react";

import {
  resolveElementLabels,
  type LabelRow,
  type LessonLoader,
} from "../../lib/srs/element-label-resolver";

const NO_LABELS: ReadonlyMap<string, string> = new Map();

/** ``rows`` must be referentially stable (memoised) between renders. */
export function useElementLabels(
  rows: readonly LabelRow[],
  loadLesson: LessonLoader,
): ReadonlyMap<string, string> {
  const [labels, setLabels] = useState<ReadonlyMap<string, string>>(NO_LABELS);
  const loaderRef = useRef(loadLesson);
  loaderRef.current = loadLesson;

  useEffect(() => {
    if (rows.length === 0) {
      setLabels(NO_LABELS);
      return;
    }
    let cancelled = false;
    void resolveElementLabels(rows, (setId, lessonId) =>
      loaderRef.current(setId, lessonId),
    ).then((resolved) => {
      if (!cancelled) setLabels(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [rows]);

  return labels;
}
