import { useEffect, useRef } from "react";

import { getStorage } from "../../storage";
import type { LessonProgress, XPState } from "../../storage/types";

/**
 * Credits the XP of mistakes the learner fixed after the lesson (#4485).
 *
 * The lesson's XP are credited before the correction round; once corrections
 * raise the stars the summary shows, the storage adds what is missing. It
 * keeps the credited stars, so opening the summary again adds nothing.
 *
 * @param stars - the stars shown, ``firstPassStars`` those without corrections.
 * @param onCredited - receives the XP state after the credit.
 * @example
 * useCorrectionCredit({userId, progress, stars, firstPassStars, onCredited});
 */
export function useCorrectionCredit({
  userId,
  progress,
  stars,
  firstPassStars,
  onCredited,
}: {
  userId: string | null | undefined;
  progress: LessonProgress | null;
  stars: number;
  firstPassStars: number;
  onCredited: (state: XPState) => void;
}): void {
  const report = useRef(onCredited);
  report.current = onCredited;
  const due = progress?.status === "completed" && stars > firstPassStars;
  const { source, set_id, lesson_filename } = progress ?? {};
  useEffect(() => {
    if (!due || !userId || !source || !set_id || !lesson_filename) return;
    let cancelled = false;
    void (async () => {
      try {
        const state = await getStorage().gamification.creditLessonCorrections(
          userId,
          { source, set_id, lesson_filename },
        );
        if (!cancelled) report.current(state);
      } catch (error) {
        console.warn("crediting corrected mistakes failed", error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [due, stars, userId, source, set_id, lesson_filename]);
}
