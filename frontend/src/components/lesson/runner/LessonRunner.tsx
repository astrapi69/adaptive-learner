/**
 * LessonRunner (EXP-052 slices 1 and 2, refs #3169).
 *
 * The one shell every run renders through: source (where the steps
 * come from), policy (what this kind of run shows and allows) and the
 * summary render prop, plus an optional header extension. The shell
 * composes, once, what six pages used to build each for themselves:
 * the status screens, the header, the #959 scroll anchor, the progress
 * bar (or a stream's stat line), the step (the controlled exercise, or
 * a theory step's content with Next alone, #3224), the summary at
 * exactly one place, the policy-driven footer, the pinned
 * lesson mode, the two-phase step state with the Enter shortcut, the
 * step and orientation re-anchoring and the per-run hint clear.
 *
 * The three ``true`` literals of the policy (``enterShortcut``,
 * ``reanchor``, ``clearHints``) are not switches: the step-state hook
 * (which owns the Enter listener) is mounted unconditionally, the
 * re-anchor hooks take the literal as their gate, the hint clear runs
 * per run key. What the persisting lesson adds (options bar, theory
 * link, its own chrome) arrives with slice 4.
 *
 * A stream source (Endless, ``position: null``, slice 2) is a full
 * member, not a special path: its ``streamStep`` counter keys the
 * per-step reset and the re-anchor (a stream may repeat a card with the
 * same id); it has no answered-step lock, because the lock exists for
 * Previous and a stream has none, so a repeated card is a new attempt;
 * and its pause control hides the step (answer kept) behind a notice
 * and switches Enter off while paused.
 *
 * A run may have sections (slice 3, Error Replay's "try again" round over
 * the still-wrong exercises): a new ``sectionKey`` re-opens the steps the
 * previous section answered (same step ids) while hint usage stays per
 * run. The graded result reaches the source through ``onStepScored`` for
 * the source whose tally needs more than the element attempts.
 *
 * @example
 * <LessonRunner
 *   source={useReviewSource({ setId, limit })}
 *   policy={REVIEW_POLICY}
 *   summary={(tallies) => <ReviewSummaryPanel {...tallies} />}
 * />
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useOrientationReanchor } from "../../../hooks/lesson/interaction/useOrientationReanchor";
import { useStepReanchor } from "../../../hooks/lesson/interaction/useStepReanchor";
import { useScreenWakeLock } from "../../../hooks/system/useScreenWakeLock";
import { readKeepScreenOn } from "../../../lib/lesson/prefs/keepScreenOnPref";
import { LessonModeProvider } from "../../../hooks/lesson/modes/useLessonMode";
import { useLessonStepState } from "../../../hooks/lesson/session/useLessonStepState";
import { clearHintUsage } from "../../../lib/hints/hint-usage";
import { isPlayableExerciseStep } from "../../../lib/lesson/lesson-step-state";
import type { LessonMode } from "../../../lib/learning/lessonModePref";
import type { StepResultsSource } from "../../../hooks/lesson/session/useLessonStepState";
import RunnerFooter from "./RunnerFooter";
import { FooterStatusProvider } from "./footer-status";
import RunnerHeader from "./RunnerHeader";
import RunnerContent from "./RunnerContent";
import RunnerProgress from "./RunnerProgress";
import RunnerStatusView, { resolveRunnerStatusKind } from "./RunnerStatusView";
import type {
  RunnerHeaderExtraRenderer,
  RunnerPolicy,
  RunnerSource,
  RunnerStepContentRenderer,
  RunnerStepState,
  RunnerSummaryRenderer,
} from "./types";
import { useRunStepResults, type RunStepResults } from "./useRunStepResults";

export interface LessonRunnerProps {
  source: RunnerSource;
  policy: RunnerPolicy;
  /** Renders the end-of-run summary from the tallies the source reports. */
  summary: RunnerSummaryRenderer;
  /** Optional header extension (transparency block, countdown ring). */
  headerExtra?: RunnerHeaderExtraRenderer;
  /** Lesson chrome (options bar, tension, mascot, combo, timed status) that
   *  the shell does not know about; rendered between progress and step,
   *  where the lesson's sticky options row has always sat. Only slice 4
   *  (lesson) consumes this; the other five runners leave it out. */
  children?: ReactNode;
  /** Optional step-content render prop (slice 4, the lesson's locked-step
   *  UI via LessonStepView). Receives the shell's OWN step state, so the
   *  page's step view and the footer share one two-phase state machine;
   *  the shell mounts useLessonStepState exactly once. Without it the
   *  shell renders RunnerStep. */
  stepContent?: RunnerStepContentRenderer;
  /** Reports the shell's ``checked`` flag upward (slice 4): the lesson's
   *  tension and timed chrome react to the graded answer, and only the
   *  shell knows when it flips. */
  onCheckedChange?: (checked: boolean) => void;
}

/** The policy's pinned mode around the chrome and content; ``"inherit"``
 *  (slice 4, the lesson) provides the learner's own choice off the source. */
function RunnerMode({
  mode,
  inheritMode,
  children,
}: {
  mode: RunnerPolicy["mode"];
  inheritMode?: LessonMode;
  children: ReactNode;
}) {
  const resolved = mode === "inherit" ? (inheritMode ?? "practice") : mode;
  return <LessonModeProvider mode={resolved}>{children}</LessonModeProvider>;
}

/**
 * The shell's step counter: the position index of an indexed run, the
 * stream's own ``streamStep`` otherwise (0 before the first advance).
 */
function stepIndexOf(source: RunnerSource): number {
  return source.position?.index ?? source.streamStep ?? 0;
}

/**
 * Identity of the run-local step results: the run, narrowed to its current
 * section when the source has sections (slice 3, Error Replay's retry
 * round). A new section re-opens the steps; hint usage stays per run.
 */
function resultsKeyOf(source: RunnerSource): string {
  return source.sectionKey === undefined
    ? source.runKey
    : `${source.runKey}#${source.sectionKey}`;
}

/**
 * The #1790 lock's results source: the lesson's persisted row, or this
 * run's own results. A stream has no Previous, so there is nothing to
 * lock: a repeated card is a new attempt, not a re-entered step.
 */
function progressOf(
  policy: RunnerPolicy,
  source: RunnerSource,
  runResults: RunStepResults,
): StepResultsSource | null {
  if (policy.persistProgress) return source.progress ?? null;
  if (source.position === null) return null;
  return runResults.progress;
}

/** The status screens under the policy's catalog keys (slice 3). */
function PolicyStatusView({
  policy,
  kind,
  error,
}: {
  policy: RunnerPolicy;
  kind: NonNullable<ReturnType<typeof resolveRunnerStatusKind>>;
  error: string | null;
}) {
  return (
    <RunnerStatusView
      testIdPrefix={policy.testIdPrefix}
      i18nNamespace={policy.i18nNamespace}
      pageTitleKey={policy.pageTitleKey}
      emptyBodyKey={policy.emptyBodyKey}
      loadFailedKey={policy.loadFailedKey}
      notCachedBodyKey={policy.notCachedBodyKey}
      missingParamsKey={policy.missingParamsKey}
      kind={kind}
      error={error}
    />
  );
}

/**
 * The footer wired to the source (slice 4): the Endless toggle pause, the
 * lesson's exit-dialog pause, and the exam submit-and-advance flow all
 * read off the source, so the shell's own body stays one composition.
 */
function RunnerFooterForRun({
  source,
  policy,
  stepState,
  index,
  total,
}: {
  source: RunnerSource;
  policy: RunnerPolicy;
  stepState: RunnerStepState;
  index: number;
  total: number;
}) {
  const { exerciseRef, answerable, checked, enteredReviewed } = stepState;
  const submitAndAdvance = () => {
    exerciseRef.current?.submit();
    source.goNext();
  };
  return (
    <RunnerFooter
      policy={policy}
      isSummary={source.isSummary}
      isExerciseStep={isPlayableExerciseStep(source.step)}
      checked={checked}
      enteredReviewed={enteredReviewed}
      answerable={answerable}
      isLastStep={index + 1 === total}
      currentStepIndex={index}
      delayedFeedback={source.delayedFeedback}
      isInProgress={source.pauseDialog?.isInProgress}
      goPrev={source.goPrev}
      goNext={source.goNext}
      nextLabel={source.nextLabel}
      onCheck={() => exerciseRef.current?.submit()}
      paused={source.pause?.paused}
      onPause={
        source.pause ? source.pause.onToggle : source.pauseDialog?.onOpen
      }
      onExit={source.pauseDialog?.onExit}
      onEnd={source.pause?.onEnd}
      onSubmitAndAdvance={submitAndAdvance}
    />
  );
}

/** The runner shell: status view, or the composed frame under ``{prefix}-page``. */
export default function LessonRunner({
  source,
  policy,
  summary,
  headerExtra,
  children,
  stepContent,
  onCheckedChange,
}: LessonRunnerProps) {
  const prefix = policy.testIdPrefix;
  const index = stepIndexOf(source);
  const total = source.position?.total ?? 0;
  const stepId = source.step?.id ?? null;
  const paused = source.pause?.paused ?? false;

  const runResults = useRunStepResults(resultsKeyOf(source));
  const progress = progressOf(policy, source, runResults);
  const stepState = useLessonStepState({
    currentStepIndex: index,
    stepId,
    progress,
  });
  const { exerciseRef, answerable, checked, enteredReviewed, enterStateRef } =
    stepState;

  // Slice 4: the lesson's tension / timed chrome reacts to the graded
  // answer; the shell reports every flip (including the per-step reset).
  useEffect(() => {
    onCheckedChange?.(checked);
  }, [checked, onCheckedChange]);

  const stepScrollRef = useRef<HTMLDivElement>(null);
  // The lesson's resume prompt overlays the step view: the re-anchor
  // waits until the learner chose (the old page's !showResumePrompt gate).
  const reanchor = policy.reanchor && !source.showResumePrompt;
  useStepReanchor(stepScrollRef, index, reanchor);
  useOrientationReanchor(stepScrollRef, reanchor);

  // #594 / #3196: hint usage is per run, cleared when the run starts.
  useEffect(() => {
    clearHintUsage();
  }, [source.runKey]);

  const statusKind = resolveRunnerStatusKind(
    source.setId !== "",
    source.status,
  );
  // #3358 — the runner modes keep the screen on like a lesson does.
  const [keepScreenOn] = useState(readKeepScreenOn);
  useScreenWakeLock(keepScreenOn && statusKind === null && !source.isSummary);
  if (statusKind) {
    return (
      <PolicyStatusView
        policy={policy}
        kind={statusKind}
        error={source.error}
      />
    );
  }

  const isExerciseStep = isPlayableExerciseStep(source.step);
  enterStateRef.current = paused
    ? null
    : {
        isSummary: source.isSummary,
        isExerciseStep,
        checked,
        enteredReviewed,
        answerable,
        // #1007 Phase 2 — exam: Enter submits + advances in one keystroke.
        delayedFeedback: source.delayedFeedback ?? false,
        goNext: source.goNext,
      };

  const runnerStepState: RunnerStepState = {
    exerciseRef,
    answerable,
    checked,
    enteredReviewed,
    reviewedRaw: stepState.reviewedRaw,
    setAnswerable: stepState.setAnswerable,
    setChecked: stepState.setChecked,
  };

  return (
    <main
      id="main"
      className="lesson-page flex flex-col min-h-full"
      data-testid={`${prefix}-page`}
    >
      <FooterStatusProvider>
        <RunnerHeader
          policy={policy}
          source={source}
          headerExtra={headerExtra}
        />
        <div
          ref={stepScrollRef}
          aria-hidden="true"
          className="scroll-mt-4"
          data-testid={`${prefix}-step-anchor`}
        />
        {!children && (
          <RunnerProgress
            testIdPrefix={prefix}
            i18nNamespace={policy.i18nNamespace}
            position={source.position}
            isSummary={source.isSummary}
            tallies={source.tallies}
          />
        )}
        <RunnerMode mode={policy.mode} inheritMode={source.lessonMode}>
          {children}
          <RunnerContent
            source={source}
            policy={policy}
            summary={summary}
            stepIndex={index}
            stepContent={stepContent ? stepContent(runnerStepState) : undefined}
            stepProps={{
              exerciseRef,
              enteredReviewed,
              reviewedRaw: stepState.reviewedRaw,
              stored: stepId ? progress?.step_results?.[stepId] : undefined,
              onInteraction: stepState.setAnswerable,
              onChecked: () => stepState.setChecked(true),
              onScored: (scoredStepId, scored) => {
                runResults.record(scoredStepId, scored);
                source.onStepScored?.(scoredStepId, scored);
              },
            }}
          />
        </RunnerMode>
        <RunnerFooterForRun
          source={source}
          policy={policy}
          stepState={runnerStepState}
          index={index}
          total={total}
        />
      </FooterStatusProvider>
    </main>
  );
}
