/**
 * The lesson page's own composition pieces (EXP-052 slice 4, refs #3169).
 *
 * The page is a routing wrapper under 120 lines: route params, the mode
 * choice, ``useLessonRun`` and the slots. Everything the shell does not
 * know about lives here, props-driven off the run bag:
 *
 * - ``LessonChrome`` — the chrome between header and step: test-mode
 *   banner, no-profile notice, playful hint, the sticky progress/options
 *   row, timed status, exam/reverse/mentor notices.
 * - ``LessonDialogs`` — the exit, resume and hearts dialogs (portals).
 * - ``LessonStepSlot`` — the ``stepContent`` render prop's body: the
 *   lesson's ``LessonStepView`` wired to the SHELL's step state, so the
 *   footer's Check/Next and the exercise share one state machine.
 * - ``LessonSummarySlot`` — the ``summary`` render prop's body.
 */

import { useNavigate } from "react-router";

import type { UseLessonFlowControlResult } from "../../hooks/lesson/session/useLessonFlowControl";
import type { LessonTension } from "../../hooks/lesson/useLessonTension";
import type { LessonRun } from "../../hooks/lesson/useLessonRun";
import type { LessonMode } from "../../lib/learning/lessonModePref";
import { configForMode } from "../../lib/learning/lessonModeConfig";
import { exitRouteForLesson } from "../../lib/content/browse/continue-learning";
import { useI18n } from "../../hooks/ui/useI18n";
import { isPlayableExerciseStep } from "../../lib/lesson/lesson-step-state";
import type { ContentLesson, ContentLessonStep } from "../../storage/types";
import type { RunnerStepState } from "../../components/lesson/runner/types";

import LessonExitDialog from "../../components/lesson/dialogs/LessonExitDialog";
import LessonResumeDialog from "../../components/lesson/dialogs/LessonResumeDialog";
import LessonHeartsDialog from "../../components/lesson/dialogs/LessonHeartsDialog";
import LessonTimedStatus from "../../components/lesson/chrome/LessonTimedStatus";
import TestModeBanner from "../../components/lesson/testmode/TestModeBanner";
import TestModeActivationZone from "../../components/lesson/testmode/TestModeActivationZone";
import LessonReverseNote from "../../components/lesson/chrome/LessonReverseNote";
import LessonSummaryScreen from "../../components/lesson/summary/LessonSummaryScreen";
import LessonMentorNote from "../../components/lesson/mentor/LessonMentorNote";
import LessonStepView from "../../components/lesson/steps/LessonStepView";
import LessonNoProfileNotice from "../../components/lesson/LessonNoProfileNotice";
import LessonExamNotice from "../../components/lesson/LessonExamNotice";
import LessonTensionChrome from "../../components/lesson/chrome/tension/LessonTensionChrome";
import LessonComboChip from "../../components/lesson/chrome/LessonCombo";
import LessonMascot from "../../components/lesson/mascot/LessonMascot";
import LessonOptionsBar from "../../components/lesson/chrome/LessonOptionsBar";
import LessonProgressBar from "../../components/lesson/chrome/LessonProgressBar";
import PlayfulModeHint from "../../components/lesson/chrome/PlayfulModeHint";

interface LessonChromeProps {
  run: LessonRun;
  played: ContentLesson;
  step: ContentLessonStep | null;
  source: string;
  setId: string;
  filename: string;
  lessonMode: LessonMode;
  onModeChange: (mode: LessonMode) => void;
}

/** The lesson chrome between the shell's header and its step content. */
export function LessonChrome({
  run,
  played,
  step,
  source,
  setId,
  filename,
  lessonMode,
  onModeChange,
}: LessonChromeProps) {
  const {
    lessonResult,
    sourceResult,
    flowControl,
    setContext,
    autoRead,
    timed,
    tension,
    playful,
    combo,
    comboBonusXp,
    learnerUserId,
  } = run;
  const {
    tts,
    autoRead: autoReadOn,
    toggleAutoRead,
    startContinuous,
    isContinuous,
    continuousAvailable,
  } = autoRead;
  const isSummary = sourceResult.isSummary;
  const currentStepIndex = lessonResult.currentStepIndex;
  const isExerciseStep = isPlayableExerciseStep(step);
  return (
    <>
      {/* #2319 — visible while test mode is active (preview build only). */}
      <TestModeBanner />
      {/* #3364 — without a learner profile nothing here is saved. */}
      <LessonNoProfileNotice userId={learnerUserId ?? ""} />
      {/* #2844 — one-time playful-mode discovery hint at the lesson start. */}
      {!isSummary && currentStepIndex === 0 && <PlayfulModeHint />}

      {/* #959 / #1942 — the sticky progress + options row above the step. */}
      <div
        className="sticky top-0 z-10 flex flex-wrap items-start gap-2 bg-bg-primary py-3"
        data-testid="lesson-progress-options-row"
      >
        <TestModeActivationZone>
          <LessonProgressBar
            isSummary={isSummary}
            currentStepIndex={currentStepIndex}
            totalSteps={played.steps.length}
            playful={playful}
            className="my-0 min-w-[8rem] flex-1"
          />
        </TestModeActivationZone>

        {playful && (
          <LessonComboChip
            combo={combo}
            showBest={isSummary}
            bonusXp={comboBonusXp}
          />
        )}

        <LessonTensionChrome tension={tension} />

        <LessonMascot large={isSummary} />

        {/* #4109 — max-w-full: a shrink-0 item takes its max-content width,
            which for the OPEN panel is the unwrapped mode row; capped at the
            row's width the panel wraps its rows on a narrow phone. */}
        <LessonOptionsBar
          isSummary={isSummary}
          className="max-w-full shrink-0"
          userId={learnerUserId ?? ""}
          source={source}
          setId={setId}
          filename={filename}
          title={lessonResult.lesson!.title}
          setTitle={setContext.setTitle ?? ""}
          lessonMode={lessonMode}
          onModeChange={onModeChange}
          modeLocked={flowControl.modeLocked}
          showReadAloud={configForMode(lessonMode).showReadAloud}
          lesson={lessonResult.lesson!}
          tts={tts}
          autoRead={autoReadOn}
          toggleAutoRead={toggleAutoRead}
          startContinuous={startContinuous}
          isContinuous={isContinuous}
          continuousAvailable={continuousAvailable}
        />
      </div>

      <LessonTimedStatus
        lessonMode={lessonMode}
        isSummary={isSummary}
        isExerciseStep={isExerciseStep}
        remainingSeconds={timed.remainingSeconds}
        limitSeconds={timed.limitSeconds}
        bonusSeconds={timed.bonusSeconds}
        timedOut={timed.timedOut}
      />

      {/* The exam/reverse/mentor notices read the lesson mode off the
          shell's LessonModeProvider (one provider around chrome + step,
          as the old page had it). */}
      {isSummary ? null : (
        <>
          <LessonExamNotice
            lessonMode={lessonMode}
            progress={lessonResult.progress ?? null}
            steps={played.steps}
            currentStepIndex={currentStepIndex}
          />
          <LessonReverseNote
            reverseMode={configForMode(lessonMode).cardDirection === "reverse"}
            isExerciseStep={isExerciseStep}
            step={step}
          />
          {step && (
            <LessonMentorNote
              key={`mentor-${step.id}`}
              source={source}
              setId={setId}
              filename={filename}
              stepId={step.id}
            />
          )}
        </>
      )}
    </>
  );
}

interface LessonDialogsProps {
  flowControl: UseLessonFlowControlResult;
  tension: LessonTension;
  lessonTitle: string;
  setId: string;
}

/** The exit, resume and hearts dialogs (portals; order is layout-irrelevant). */
export function LessonDialogs({
  flowControl,
  tension,
  lessonTitle,
  setId,
}: LessonDialogsProps) {
  const navigate = useNavigate();
  return (
    <>
      <LessonExitDialog
        open={flowControl.exitOpen}
        onContinue={() => flowControl.setExitOpen(false)}
        onPause={() => void flowControl.handlePauseFromDialog()}
        onAbandon={() => void flowControl.handleAbandonFromDialog()}
      />
      <LessonResumeDialog
        open={flowControl.showResumePrompt}
        lessonTitle={lessonTitle}
        blockReason={flowControl.resumeBlocked}
        onResume={() => void flowControl.handleResume()}
        onStartOver={() => void flowControl.handleStartOver()}
      />
      <LessonHeartsDialog
        open={tension.depleted}
        onRetry={() => {
          tension.resetHearts();
          void flowControl.handleStartOver();
        }}
        onExit={() => navigate(exitRouteForLesson(setId))}
      />
    </>
  );
}

interface LessonStepSlotProps {
  /** The shell's step state — the one two-phase state machine. */
  stepState: RunnerStepState;
  run: LessonRun;
  played: ContentLesson;
  step: ContentLessonStep | null;
  source: string;
  setId: string;
  filename: string;
}

/** The stepContent render prop's body: LessonStepView on the shell's state. */
export function LessonStepSlot({
  stepState,
  run,
  played,
  step,
  source,
  setId,
  filename,
}: LessonStepSlotProps) {
  const { t } = useI18n();
  const { lessonResult, navigation, autoRead, learnerUserId } = run;
  if (!step) return null;
  const isLastStep = lessonResult.currentStepIndex + 1 === played.steps.length;
  return (
    <LessonStepView
      step={step}
      lesson={played}
      setId={setId}
      lessonFilename={filename}
      source={source}
      tts={autoRead.tts}
      precedingTheoryIndex={navigation.precedingTheoryIndex}
      theoryReturnIndex={navigation.theoryReturnIndex}
      openTheoryFromExercise={navigation.openTheoryFromExercise}
      returnToExercise={navigation.returnToExercise}
      goToStepById={lessonResult.goToStepById}
      enteredReviewed={stepState.enteredReviewed}
      reviewedRaw={stepState.reviewedRaw}
      progress={lessonResult.progress ?? null}
      exerciseRef={stepState.exerciseRef}
      learnerUserId={learnerUserId}
      onInteraction={stepState.setAnswerable}
      onChecked={() => stepState.setChecked(true)}
      recordStepResult={lessonResult.recordStepResult}
      onAdvance={lessonResult.goNext}
      advanceLabel={
        isLastStep
          ? t("lesson.action.finish", "Finish lesson")
          : t("lesson.button.next", "Continue")
      }
    />
  );
}

interface LessonSummarySlotProps {
  run: LessonRun;
  played: ContentLesson;
  lessonMode: LessonMode;
  source: string;
  setSlug: string;
  setId: string;
  filename: string;
}

/** The summary render prop's body: the lesson's own summary screen. */
export function LessonSummarySlot({
  run,
  played,
  lessonMode,
  source,
  setSlug,
  setId,
  filename,
}: LessonSummarySlotProps) {
  const {
    lessonResult,
    setContext,
    timed,
    tension,
    comboBonusXp,
    learnerUserId,
  } = run;
  return (
    <LessonSummaryScreen
      lesson={played}
      originalLesson={lessonResult.lesson!}
      progress={lessonResult.progress ?? null}
      lessonMode={lessonMode}
      timedStats={lessonMode === "timed" ? timed.stats : null}
      nextLessonFilename={setContext.nextLessonFilename}
      userId={learnerUserId ?? ""}
      setId={setId}
      setTitle={setContext.setTitle ?? ""}
      source={source}
      setSlug={setSlug}
      lessonFilename={filename}
      setDomain={setContext.setDomain}
      setBook={setContext.setBook}
      setEvaluation={setContext.setEvaluation}
      comboBonusXp={comboBonusXp}
      fullHeartsRun={tension.fullHeartsRun}
      markCompleted={lessonResult.markCompleted}
      markRestarted={lessonResult.markRestarted}
      goToStep={lessonResult.goToStep}
    />
  );
}
