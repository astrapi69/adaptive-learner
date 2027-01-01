/**
 * useLessonRun (EXP-052 slice 4, refs #3169).
 *
 * The lesson page's hook composition, extracted so the page stays a
 * routing wrapper under 120 lines: every hook the lesson viewer mounts,
 * each exactly ONCE (useLesson, useLessonFlowControl and the source
 * adapter here; the two-phase step state in the LessonRunner shell).
 * The page hands the returned bag to its chrome / step / summary slots
 * (``pages/lesson/LessonChrome.tsx``).
 *
 * The ``checked`` mirror reports the shell's graded-answer flag upward
 * (``onCheckedChange``) for the tension and timed chrome, which run at
 * page level and cannot read the shell's state directly.
 */

import { useEffect, useMemo, useState } from "react";

import { useLessonSource } from "./sources";
import { useLessonFlowControl } from "./session/useLessonFlowControl";
import { useLessonAutoRead } from "./audio/useLessonAutoRead";
import { useLessonNavigation } from "./session/useLessonNavigation";
import { useLessonSetContext } from "./session/useLessonSetContext";
import { useLessonCombo } from "./useLessonCombo";
import { useLessonTension } from "./useLessonTension";
import { useTimedLesson } from "./modes/useTimedLesson";
import { usePlayfulMode } from "../settings/usePlayfulMode";
import { readLearnerState } from "../../lib/learning/learnerState";
import { maybeReverseLesson } from "../../lib/reverse/reverse-lesson";
import { configForMode } from "../../lib/learning/lessonModeConfig";
import type { LessonMode } from "../../lib/learning/lessonModePref";
import { useLessonMotivation } from "./session/useLessonMotivation";
import { comboBonusForRun } from "../../lib/learning/playful/playfulComboXpPref";
import { useLesson } from "./session/useLesson";
import { useI18n } from "../ui/useI18n";
import { withTheoryReturn } from "../../lib/lesson/navigation/theory-return";
import { exitRouteForLesson } from "../../lib/content/browse/continue-learning";

interface UseLessonRunOptions {
  source: string;
  setId: string;
  filename: string;
  lessonMode: LessonMode;
}

/** Everything the lesson page and its slots read, from one mount each. */
export function useLessonRun({
  source,
  setId,
  filename,
  lessonMode,
}: UseLessonRunOptions) {
  // The shell owns the two-phase step state; the tension and timed
  // chrome react to the graded answer through this mirror.
  const [checked, setChecked] = useState(false);
  const { t } = useI18n();

  const lessonResult = useLesson({
    source,
    setId,
    lessonFilename: filename,
    lessonMode,
  });
  // #1013: one transform for the run, memoized so the exercise on the page
  // keeps its identity across renders. ``useLesson`` keeps the original for
  // the progress; the step ids are the same.
  const played = useMemo(
    () =>
      maybeReverseLesson(
        lessonResult.lesson,
        configForMode(lessonMode).cardDirection,
      ),
    [lessonResult.lesson, lessonMode],
  );
  const flowControl = useLessonFlowControl({
    status: lessonResult.status,
    progress: lessonResult.progress,
    markPaused: lessonResult.markPaused,
    markAbandoned: lessonResult.markAbandoned,
    markResumed: lessonResult.markResumed,
    markRestarted: lessonResult.markRestarted,
    autosave: lessonResult.autosave,
    goToStep: lessonResult.goToStep,
    exitTo: exitRouteForLesson(setId),
    atSummary:
      lessonResult.currentStepIndex >= (lessonResult.lesson?.steps.length ?? 0),
    lessonMode,
  });
  const learnerUserId = useMemo(() => readLearnerState().userId, []);
  const setContext = useLessonSetContext({ source, setId, filename });
  const lessonSource = useLessonSource({
    lesson: lessonResult,
    played,
    flowControl,
    setContext,
    source,
    setId,
    lessonFilename: filename,
    lessonMode,
  });
  const autoRead = useLessonAutoRead({
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
    showResumePrompt: flowControl.showResumePrompt,
    goToStep: lessonResult.goToStep,
  });
  const navigation = useLessonNavigation({
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
    goToStep: lessonResult.goToStep,
  });
  // #4168: on a theory opened from an exercise, the footer and Enter
  // lead back to the exercise, like the step's own top button.
  const sourceResult = withTheoryReturn(
    lessonSource,
    navigation.theoryReturnIndex,
    navigation.returnToExercise,
    t("lesson.exercise.back_to_exercise", "Back to exercise"),
  );

  const playful = usePlayfulMode();
  const { combo, resetCombo } = useLessonCombo(playful);
  const comboBonusXp = comboBonusForRun(combo.bonusEligible);
  useEffect(() => {
    resetCombo();
  }, [source, setId, filename, resetCombo]);

  const tension = useLessonTension({
    playful,
    lesson: lessonResult.lesson,
    playedLesson: played,
    currentStepIndex: lessonResult.currentStepIndex,
    lessonMode,
    checked,
    source,
    setId,
    filename,
  });
  const timed = useTimedLesson({
    enabled: lessonMode === "timed",
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
    checked,
    progress: lessonResult.progress,
    recordStepResult: lessonResult.recordStepResult,
    goNext: lessonResult.goNext,
  });
  useLessonMotivation({
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
  });

  return {
    checked,
    setChecked,
    lessonResult,
    played,
    flowControl,
    sourceResult,
    learnerUserId,
    setContext,
    autoRead,
    navigation,
    playful,
    combo,
    comboBonusXp,
    tension,
    timed,
  };
}

/** The bag the page's slots consume. */
export type LessonRun = ReturnType<typeof useLessonRun>;
