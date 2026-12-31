/**
 * LessonSummaryScreen (#1790 — extracted from Lesson.tsx).
 *
 * The whole end-of-lesson screen: the summary card (score, correction
 * round, next-step actions) plus the "Vertiefe das Thema" resources,
 * with the summary flows wired here: the completion, run once when the
 * summary is reached (#3792; snapshot -> markCompleted with the
 * #1787/#1788 error toast -> badge/milestone celebration -> missions
 * refresh), the next-lesson navigation, and the #983 practice-again
 * restart.
 * The page passes the lesson-session callbacks; navigation + i18n
 * come from the hooks here.
 */

import { exitRouteForLesson } from "../../../lib/content/browse/continue-learning";
import { useCallback, useEffect, useRef, type ComponentProps } from "react";
import { useNavigate } from "react-router";

import LessonSummary from "./LessonSummary";
import LessonResources from "../steps/LessonResources";
import { useI18n } from "../../../hooks/ui/useI18n";
import {
  captureCelebrationSnapshot,
  celebrateProgressSince,
} from "../../../lib/feedback/celebration-stats";
import { loadTodaysMissions } from "../../../lib/missions/load-todays-missions";
import { readMissionPrefs } from "../../../lib/missions/missionPref";
import { localTodayIso } from "../../../lib/missions/schedule";
import { celebrateMissions } from "../../../lib/praise/celebration-bus";
import { notify } from "../../../utils/notify";
import type { ContentLesson, ContentSetBook } from "../../../storage/types";

type SummaryPassThroughProps = Pick<
  ComponentProps<typeof LessonSummary>,
  | "lesson"
  | "progress"
  | "lessonMode"
  | "timedStats"
  | "nextLessonFilename"
  | "userId"
  | "setId"
  | "setTitle"
  | "setEvaluation"
  | "source"
  | "setSlug"
  | "lessonFilename"
  | "comboBonusXp"
  | "fullHeartsRun"
>;

export interface LessonSummaryScreenProps extends SummaryPassThroughProps {
  /** The ORIGINAL lesson (not the reverse-mode transform) for the
   *  resources section, which reads authored media references. */
  originalLesson: ContentLesson;
  setDomain: string | null;
  setBook: ContentSetBook | null;
  markCompleted: (options?: { comboBonusXp?: number }) => Promise<unknown>;
  markRestarted: () => Promise<unknown>;
  goToStep: (stepIndex: number) => void;
}

/**
 * Render the end-of-lesson summary + resources with the summary
 * actions wired.
 *
 * @example
 * <LessonSummaryScreen lesson={played} originalLesson={lesson}
 *     markCompleted={markCompleted} ... />
 */
export default function LessonSummaryScreen({
  originalLesson,
  setDomain,
  setBook,
  markCompleted,
  markRestarted,
  goToStep,
  ...summaryProps
}: LessonSummaryScreenProps) {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const { userId, setSlug, setId, nextLessonFilename, comboBonusXp } =
    summaryProps;

  // One completion write per mount, whoever asks first (#4324).
  const completionWrite = useRef<Promise<unknown> | null>(null);
  const writeCompletion = useCallback(() => {
    completionWrite.current ??= markCompleted({ comboBonusXp });
    return completionWrite.current;
  }, [markCompleted, comboBonusXp]);

  const handleMarkComplete = useCallback(async () => {
    // Snapshot gamification before completion so
    // any milestone / badge crossed by the award
    // can be detected + celebrated afterwards.
    const before = await captureCelebrationSnapshot(userId);
    try {
      await writeCompletion();
    } catch (err) {
      // #1787 — a failed completion write was invisible on the
      // summary (the hook's error state only renders for load
      // failures). Surface it; the reason travels to the report
      // dialog and shows in dev mode (#3374).
      notify.error(
        t(
          "lesson.summary.mark_complete_failed",
          "Saving the completion failed",
        ),
        { error: err },
      );
      return;
    }
    await celebrateProgressSince(
      userId,
      before,
      (badge) => ({
        name: t(badge.name_key, badge.key),
        description: t(badge.description_key, ""),
      }),
      (badge, newTier) => ({
        name: t(badge.name_key, badge.key),
        message: t(`gamification.tier.${newTier}`, newTier),
      }),
    );
    // Refresh daily missions so any whose progress
    // the just-completed lesson advanced flip to
    // complete (+ award their bonus XP). Best-effort.
    // Same settings as the Missions card (#4092): none
    // while missions are off, else the learner's count
    // and mix, which the day's first call assigns.
    const missionPrefs = readMissionPrefs();
    if (userId && missionPrefs.enabled) {
      try {
        const r = await loadTodaysMissions(userId, {
          count: missionPrefs.count,
          difficultyMix: missionPrefs.difficultyMix,
          todayIso: localTodayIso(lang),
        });
        const allComplete =
          r.missions.length > 0 && r.missions.every((m) => m.completed);
        celebrateMissions({
          newlyCompletedCount: r.newlyCompleted.length,
          allComplete,
          lang,
        });
      } catch {
        /* missions are supplementary */
      }
    }
  }, [userId, writeCompletion, t, lang]);

  // #3792 - reaching the summary completes the lesson. Only a "Mark as
  // complete" button used to write it, so a learner who went on with "Next
  // lesson" kept every finished lesson in_progress (later paused) and got no
  // lesson XP, no mission progress and no flash round. Once per mount: the
  // screen unmounts when "Practice again" leaves the summary, so a new run
  // completes again. A revisited, completed lesson is left alone, and an
  // anonymous run (#1787) has nowhere to persist it.
  const isCompleted = summaryProps.progress?.status === "completed";
  const completionRequested = useRef(false);
  useEffect(() => {
    if (isCompleted || !userId || completionRequested.current) return;
    completionRequested.current = true;
    void handleMarkComplete();
  }, [isCompleted, userId, handleMarkComplete]);

  // #4324 - the completion waits for the celebration snapshot. A learner
  // who leaves the page before that would lose it, so leaving sends it.
  useEffect(() => {
    if (isCompleted || !userId) return;
    const onLeave = () => void writeCompletion().catch(() => undefined);
    window.addEventListener("beforeunload", onLeave);
    window.addEventListener("pagehide", onLeave);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [isCompleted, userId, writeCompletion]);

  return (
    <>
      <LessonSummary
        {...summaryProps}
        onNextLesson={() => {
          if (nextLessonFilename) {
            navigate(`/lesson/${setSlug}/${setId}/${nextLessonFilename}`);
          }
        }}
        onRepeat={() => {
          // #983 — "Practice again": restart the row (clears step
          // results + score, status -> in_progress) so the next
          // completion is recorded as a fresh attempt and the
          // improvement vs the prior run can be shown. attempts /
          // best_score / attempt_history are preserved by the
          // storage layer. Then jump back to the first step.
          void markRestarted().then(() => goToStep(0));
        }}
        // #2811 - back to the set the learner just worked through, not a
        // flat content list; a lesson without a set keeps the old target.
        onExit={() => navigate(exitRouteForLesson(setId))}
      />
      <LessonResources
        lesson={originalLesson}
        setDomain={setDomain}
        setBook={setBook}
      />
    </>
  );
}
