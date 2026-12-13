/**
 * /lesson/:setSlug/:setId/:filename — lesson viewer
 * (Phase 44 / EXP-002 / 3B — F-102 + F-103; on the LessonRunner shell since
 * EXP-052 slice 4, refs #3169).
 *
 * Walks the user through a downloaded lesson step-by-step. The page owns only
 * its route params and the hook calls; the shell composes header, progress,
 * step, footer and status screens once for all six runners. The lesson's own
 * chrome (options bar, mode toggle, tension, mascot, combo, test mode, timed
 * status, step view, TTS mini player, dialogs) is passed in as ``children``
 * so the shell stays generic.
 *
 * Storage-mode-agnostic: the underlying ``useLesson`` hook routes through
 * ``getStorage().contentLoader.*`` / ``lessonProgress.*`` so the page works
 * in API mode AND Dexie-mode (GitHub Pages).
 */

import {useCallback, useMemo, useRef, useState} from "react";
import {useNavigate, useParams} from "react-router";

import {LessonRunner, LESSON_POLICY} from "../../components/lesson/runner";
import {useLessonSource} from "../../hooks/lesson/sources";
import {useLessonFlowControl} from "../../hooks/lesson/session/useLessonFlowControl";
import {useLessonStepState} from "../../hooks/lesson/session/useLessonStepState";
import {useLessonAutoRead} from "../../hooks/lesson/audio/useLessonAutoRead";
import {useLessonNavigation} from "../../hooks/lesson/session/useLessonNavigation";
import {useLessonSetContext} from "../../hooks/lesson/session/useLessonSetContext";
import {useLessonCombo} from "../../hooks/lesson/useLessonCombo";
import {useLessonTension} from "../../hooks/lesson/useLessonTension";
import {useTimedLesson} from "../../hooks/lesson/modes/useTimedLesson";
import {usePlayfulMode} from "../../hooks/settings/usePlayfulMode";
import {useI18n} from "../../hooks/ui/useI18n";
import {readLearnerState} from "../../lib/learning/learnerState";
import {exitRouteForLesson, lessonRoute} from "../../lib/content/browse/continue-learning";
import {maybeReverseLesson} from "../../lib/reverse/reverse-lesson";
import {configForMode} from "../../lib/learning/lessonModeConfig";
import type {LessonMode} from "../../lib/learning/lessonModePref";
import {readDefaultLessonMode} from "../../lib/learning/lessonModePref";
import {useLessonWakeLock} from "../../hooks/lesson/session/useLessonWakeLock";
import {useLessonMotivation} from "../../hooks/lesson/session/useLessonMotivation";
import {isPlayableExerciseStep} from "../../lib/lesson/lesson-step-state";
import {comboBonusForRun} from "../../lib/learning/playful/playfulComboXpPref";
import {clearHintUsage} from "../../lib/hints/hint-usage";
import {useOrientationReanchor} from "../../hooks/lesson/interaction/useOrientationReanchor";
import {useStepReanchor} from "../../hooks/lesson/interaction/useStepReanchor";
import {useLesson} from "../../hooks/lesson/session/useLesson";

import LessonResumeDialog from "../../components/lesson/dialogs/LessonResumeDialog";
import LessonExitDialog from "../../components/lesson/dialogs/LessonExitDialog";
import LessonHeartsDialog from "../../components/lesson/dialogs/LessonHeartsDialog";
import LessonTimedStatus from "../../components/lesson/chrome/LessonTimedStatus";
import {LessonModeProvider} from "../../hooks/lesson/modes/useLessonMode";
import {TestModeProvider} from "../../hooks/lesson/modes/useTestMode";
import TestModeBanner from "../../components/lesson/testmode/TestModeBanner";
import TestModeActivationZone from "../../components/lesson/testmode/TestModeActivationZone";
import LessonReverseNote from "../../components/lesson/chrome/LessonReverseNote";
import LessonSummaryScreen from "../../components/lesson/summary/LessonSummaryScreen";
import LessonHeader from "../../components/lesson/chrome/LessonHeader";
import LessonMentorNote from "../../components/lesson/mentor/LessonMentorNote";
import LessonStepView from "../../components/lesson/steps/LessonStepView";
import {FooterStatusProvider} from "../../components/lesson/runner/footer-status";
import LessonTtsMiniPlayerSlot from "../../components/lesson/tts/LessonTtsMiniPlayerSlot";
import LessonStatusView, {
  resolveLessonStatusKind,
} from "../../components/lesson/steps/LessonStatusView";
import LessonNoProfileNotice from "../../components/lesson/LessonNoProfileNotice";
import LessonExamNotice from "../../components/lesson/LessonExamNotice";
import LessonTensionChrome from "../../components/lesson/chrome/tension/LessonTensionChrome";
import LessonCombo from "../../components/lesson/chrome/LessonCombo";
import LessonMascot from "../../components/lesson/mascot/LessonMascot";
import LessonOptionsBar from "../../components/lesson/chrome/LessonOptionsBar";
import LessonProgressBar from "../../components/lesson/chrome/LessonProgressBar";
import PlayfulModeHint from "../../components/lesson/chrome/PlayfulModeHint";

interface UrlParams {
  setSlug: string;
  setId: string;
  filename: string;
  [key: string]: string | undefined;
}

export default function LessonPage() {
  const params = useParams<UrlParams>();
  const navigate = useNavigate();
  const {t} = useI18n();

  const source = useMemo(
    () => (params.setSlug ?? "").replace(/--/g, "/"),
    [params.setSlug],
  );
  const setId = params.setId ?? "";
  const filename = params.filename ?? "";

  const [lessonMode, setLessonMode] = useState<LessonMode>(() =>
    readDefaultLessonMode(),
  );

  const lessonResult = useLesson({source, setId, lessonFilename: filename, lessonMode});
  const flowControl = useLessonFlowControl({
    status: lessonResult.status,
    progress: lessonResult.progress,
    markPaused: lessonResult.markPaused,
    markAbandoned: lessonResult.markAbandoned,
    markResumed: lessonResult.markResumed,
    markRestarted: lessonResult.markRestarted,
    autosave: lessonResult.autosave,
    goToStep: lessonResult.goToStep,
    atSummary: lessonResult.currentStepIndex >= (lessonResult.lesson?.steps.length ?? 0),
    lessonMode,
  });

  const learnerUserId = useMemo(() => readLearnerState().userId, []);

  const sourceResult = useLessonSource({
    source,
    setId,
    lessonFilename: filename,
    lessonMode,
  });

  const stepState = useLessonStepState({
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
    progress: lessonResult.progress,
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

  const setContext = useLessonSetContext({
    source,
    setId,
    filename,
  });

  const playful = usePlayfulMode();
  const {combo, resetCombo} = useLessonCombo(playful);
  const comboBonusXp = comboBonusForRun(combo.bonusEligible);
  useCallback(() => {
    resetCombo();
  }, [source, setId, filename, resetCombo]);

  const tension = useLessonTension({
    playful,
    lesson: lessonResult.lesson,
    playedLesson: maybeReverseLesson(
      lessonResult.lesson,
      configForMode(lessonMode).cardDirection,
    ),
    currentStepIndex: lessonResult.currentStepIndex,
    lessonMode,
    checked: stepState.checked,
    source,
    setId,
    filename,
  });

  const timed = useTimedLesson({
    enabled: lessonMode === "timed",
    lesson: lessonResult.lesson,
    currentStepIndex: lessonResult.currentStepIndex,
    checked: stepState.checked,
    progress: lessonResult.progress,
    recordStepResult: lessonResult.recordStepResult,
    goNext: lessonResult.goNext,
  });

  const {
    precedingTheoryIndex,
    theoryReturnIndex,
    openTheoryFromExercise,
    returnToExercise,
  } = navigation;

  const {
    nextLessonFilename,
    prevLessonFilename,
    position,
    setTitle,
    setTitlePending,
    setDomain,
    setBook,
    setEvaluation,
  } = setContext;

  const {tts, autoRead: autoReadOn, toggleAutoRead, endReadAloud, startContinuous, isContinuous,
    theoryBlock, readTheoryStepAt, continuousAvailable} = autoRead;

  // Derived values used before and after early returns.
  const isAtSummary = lessonResult.currentStepIndex >= (lessonResult.lesson?.steps.length ?? 0);
  const isSummary = sourceResult.isSummary;
  const played = lessonResult.lesson
    ? (maybeReverseLesson(
        lessonResult.lesson,
        configForMode(lessonMode).cardDirection,
      ) as NonNullable<typeof lessonResult.lesson>)
    : null;
  const totalSteps = played?.steps.length ?? 0;
  const step = sourceResult.step;
  const isExerciseStep = isPlayableExerciseStep(step);
  const isLastStep = lessonResult.currentStepIndex + 1 === totalSteps;

  const statusKind = resolveLessonStatusKind(
    source,
    setId,
    filename,
    lessonResult.status,
    lessonResult.lesson,
  );

  // --- Hooks that must run unconditionally (before any early return) ---
  useLessonWakeLock(statusKind, lessonResult.currentStepIndex, played!);
  const stepScrollRef = useRef<HTMLDivElement>(null);
  useStepReanchor(stepScrollRef, lessonResult.currentStepIndex, !flowControl.showResumePrompt);
  useOrientationReanchor(stepScrollRef, !flowControl.showResumePrompt);
  useLessonMotivation({lesson: lessonResult.lesson, currentStepIndex: lessonResult.currentStepIndex});

  // Early returns.
  if (statusKind) return <LessonStatusView kind={statusKind} error={lessonResult.error} />;
  if (lessonResult.lesson === null) return null;

  // --- After early returns, lesson is non-null ---
  stepState.enterStateRef.current = {
    isSummary,
    isExerciseStep,
    checked: stepState.checked,
    enteredReviewed: stepState.enteredReviewed,
    answerable: stepState.answerable,
    delayedFeedback: !configForMode(lessonMode).immediateFeedback,
    goNext: lessonResult.goNext,
  };

  const prevLessonHref = prevLessonFilename
    ? lessonRoute(source, setId, prevLessonFilename)
    : null;
  const nextLessonHref = nextLessonFilename
    ? lessonRoute(source, setId, nextLessonFilename)
    : null;

  return (
    <TestModeProvider>
    <main id="main" className="lesson-page flex flex-col min-h-full">
      <FooterStatusProvider>
        {/* Lesson chrome above the shell: playful hint, profile notice, dialogs. */}
        {!isSummary && lessonResult.currentStepIndex === 0 && <PlayfulModeHint />}
        <LessonNoProfileNotice userId={learnerUserId ?? ""} />
        <LessonExitDialog
          open={flowControl.exitOpen}
          onContinue={() => flowControl.setExitOpen(false)}
          onPause={() => void flowControl.handlePauseFromDialog()}
          onAbandon={() => void flowControl.handleAbandonFromDialog()}
        />
        <LessonResumeDialog
          open={flowControl.showResumePrompt}
          lessonTitle={lessonResult.lesson.title}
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
        <div ref={stepScrollRef} aria-hidden="true" className="scroll-mt-4" />

        <LessonRunner
          source={sourceResult}
          policy={LESSON_POLICY}
          stepContent={
            step ? (
              <LessonStepView
                step={step!}
                lesson={played!}
                setId={setId}
                lessonFilename={filename}
                source={source}
                tts={tts}
                precedingTheoryIndex={precedingTheoryIndex}
                theoryReturnIndex={theoryReturnIndex}
                openTheoryFromExercise={openTheoryFromExercise}
                returnToExercise={returnToExercise}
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
            ) : null
          }
          summary={(tallies) => (
            <LessonSummaryScreen
              lesson={played!}
              originalLesson={lessonResult.lesson!}
              progress={lessonResult.progress ?? null}
              lessonMode={lessonMode}
              timedStats={lessonMode === "timed" ? timed.stats : null}
              nextLessonFilename={nextLessonFilename}
              userId={learnerUserId ?? ""}
              setId={setId}
              setTitle={setTitle ?? ""}
              source={source}
              setSlug={params.setSlug ?? ""}
              lessonFilename={filename}
              setDomain={setDomain}
              setBook={setBook}
              setEvaluation={setEvaluation}
              comboBonusXp={comboBonusXp}
              fullHeartsRun={tension.fullHeartsRun}
              markCompleted={lessonResult.markCompleted}
              markRestarted={lessonResult.markRestarted}
              goToStep={lessonResult.goToStep}
            />
          )}
        >
          {/* Lesson chrome between progress and footer: options bar, combo, tension, mascot,
              timed status, exam notice, reverse note. */}
          <div className="sticky top-0 z-10 flex flex-wrap items-start gap-2 bg-bg-primary py-3"
               data-testid="lesson-progress-options-row">
            <TestModeActivationZone>
              <LessonProgressBar
                isSummary={isSummary}
                currentStepIndex={lessonResult.currentStepIndex}
                totalSteps={totalSteps}
                playful={playful}
                className="my-0 min-w-[8rem] flex-1"
              />
            </TestModeActivationZone>

            {playful && (
              <LessonCombo combo={combo} showBest={isSummary} bonusXp={comboBonusXp} />
            )}

            <LessonTensionChrome tension={tension} />

            <LessonMascot large={isSummary} />

            <LessonOptionsBar
              isSummary={isSummary}
              className="shrink-0"
              userId={learnerUserId ?? ""}
              source={source}
              setId={setId}
              filename={filename}
              title={lessonResult.lesson.title}
              setTitle={setTitle ?? ""}
              lessonMode={lessonMode}
              onModeChange={setLessonMode}
              modeLocked={flowControl.modeLocked}
              showReadAloud={configForMode(lessonMode).showReadAloud}
              lesson={lessonResult.lesson}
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

          <LessonModeProvider mode={lessonMode}>
            {isSummary ? null : (
              <>
                <LessonExamNotice
                  lessonMode={lessonMode}
                  progress={lessonResult.progress ?? null}
                  steps={played!.steps}
                  currentStepIndex={lessonResult.currentStepIndex}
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
          </LessonModeProvider>
        </LessonRunner>

        {/* Floating read-aloud mini-player below the shell. */}
        <LessonTtsMiniPlayerSlot
          tts={tts}
          theoryBlock={theoryBlock}
          currentStepIndex={lessonResult.currentStepIndex}
          onReadStepAt={readTheoryStepAt}
          onEnd={endReadAloud}
        />
      </FooterStatusProvider>
    </main>
    </TestModeProvider>
  );
}
