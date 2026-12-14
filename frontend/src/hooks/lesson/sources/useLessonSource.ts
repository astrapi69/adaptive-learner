/**
 * useLessonSource (EXP-052 slice 4, refs #3169).
 *
 * The source adapter of the lesson viewer: normalises the page's OWN
 * ``useLesson`` and ``useLessonFlowControl`` results to the shell's
 * ``RunnerSource``. It mounts neither hook itself — the page calls each
 * exactly once and hands the results in, so the lesson state, the exit
 * dialog and the footer all read ONE instance (a second ``useLesson``
 * here would load the lesson twice and advance a different step index
 * than the page renders).
 *
 * The lesson's own chrome (options bar, mode toggle, tension, mascot,
 * combo, test mode) stays on the page and is passed into the shell as
 * render props / policy flags; the shell composes header, progress, step,
 * footer and status screens once for all six runners.
 *
 * ``lessonId`` is the lesson source (the ``source`` route param, i.e. the
 * set's slug with ``--`` restored to ``/``), not the exercise id. The
 * element-attempt deriver in ``ExerciseDispatcher`` stamps the right
 * ``lesson_id`` from the card metadata at submit time.
 *
 * What the summary needs beyond ``RunnerSource`` sits on the same object:
 * ``lesson`` (the original, non-reversed lesson for the summary screen),
 * ``lessonMode`` (the learner's practice / exam / timed choice), plus the
 * flow-control callbacks (pause, abandon, resume, start over) the shell
 * does not know about. The footer's pause wiring (``pauseDialog``) and
 * the exam flow (``delayedFeedback``) are normalised here too.
 *
 * @example
 * const lesson = useLesson({ source, setId, lessonFilename: filename, lessonMode });
 * const flowControl = useLessonFlowControl({ ... });
 * const setContext = useLessonSetContext({ source, setId, filename });
 * const source = useLessonSource({ lesson, flowControl, setContext, source, setId, lessonFilename: filename, lessonMode });
 * <LessonRunner source={source} policy={LESSON_POLICY}
 *   summary={(tallies) => <LessonSummaryScreen {...tallies} lesson={source.lesson} ... />} />
 */

import {useCallback} from "react";
import {useNavigate} from "react-router";

import type {RunnerSource, RunnerSourceStatus} from "../../../components/lesson/runner/types";
import type {ElementAttempt, LessonStepResult} from "../../../storage/types";
import type {LessonMode} from "../../../lib/learning/lessonModePref";
import {configForMode} from "../../../lib/learning/lessonModeConfig";
import {exitRouteForLesson, lessonRoute} from "../../../lib/content/browse/continue-learning";
import {useI18n} from "../../ui/useI18n";
import type {UseLessonResult} from "../session/useLesson";
import type {UseLessonFlowControlResult} from "../session/useLessonFlowControl";
import type {useLessonSetContext} from "../session/useLessonSetContext";

interface UseLessonSourceOptions {
    /** The page's single ``useLesson`` instance. */
    lesson: UseLessonResult;
    /** The page's single ``useLessonFlowControl`` instance. */
    flowControl: UseLessonFlowControlResult;
    /** The page's set context (position, set title, neighbours) for the header. */
    setContext: ReturnType<typeof useLessonSetContext>;
    source: string;
    setId: string;
    lessonFilename: string;
    lessonMode?: string;
}

export interface LessonSource extends RunnerSource {
    /** The original (non-reversed) lesson, for the summary screen. */
    lesson: UseLessonResult["lesson"];
    /** The learner's lesson mode choice (practice / exam / timed). */
    lessonMode: LessonMode | undefined;
    /** Pause the run (opens the exit dialog). */
    onPause: () => void;
    /** Abandon the run (exit without completing). */
    onAbandon: () => void;
    /** Resume an interrupted run. */
    onResume: () => void;
    /** Start the run over from step 0. */
    onStartOver: () => void;
    /** Mark the run completed (summary screen). */
    onCompleted: () => Promise<void>;
    /** Whether a resume prompt is showing. */
    showResumePrompt: boolean;
    /** Whether the resume is blocked (e.g. exam re-opened). */
    resumeBlocked: boolean;
    /** Whether the mode is locked (can't switch mid-run). */
    modeLocked: boolean;
}

/** The lesson as a ``RunnerSource`` plus lesson chrome callbacks. */
export function useLessonSource({
    lesson,
    flowControl,
    setContext,
    source,
    setId,
    lessonFilename,
    lessonMode,
}: UseLessonSourceOptions): LessonSource {
    const {t} = useI18n();
    const navigate = useNavigate();

    const steps = lesson.lesson?.steps ?? [];
    const total = steps.length;
    const index = lesson.currentStepIndex;
    const status: RunnerSourceStatus =
        lesson.status === "ready" && lesson.lesson === null ? "error" : lesson.status;
    const isSummary = status === "ready" && index >= total;
    const step = status === "ready" && !isSummary ? (steps[index] ?? null) : null;

    const recordStepAttempts = useCallback(
        async (attempts: readonly ElementAttempt[]) => {
            const result = attempts[0];
            if (result) {
                const stepResult: LessonStepResult = {
                    step_id: result.exercise_id,
                    correct: result.correct ? 1 : 0,
                    total: 1,
                    hint_used: result.hint_used,
                };
                await lesson.recordStepResult(stepResult);
            }
        },
        [lesson],
    );

    const runKey = `${source}#${setId}#${lessonFilename}`;

    return {
        status,
        error: lesson.error,
        title: lesson.lesson?.title ?? t("lesson.page_title", "Lesson"),
        step,
        cards: lesson.lesson?.cards ?? [],
        setId,
        lessonId: source,
        runKey,
        position: {index, total},
        isSummary,
        tallies: {
            correct: 0,
            total: total,
        },
        goNext: lesson.goNext,
        goPrev: lesson.goPrev,
        recordStepAttempts,
        progress: lesson.progress,
        // The footer pause: open the exit dialog while the run is in
        // progress, else leave to the set (the old LessonFooterNav trio).
        pauseDialog: {
            isInProgress: flowControl.isInProgress,
            onOpen: () => flowControl.setExitOpen(true),
            onExit: () => navigate(exitRouteForLesson(setId)),
        },
        // #1007 Phase 2 — exam hides per-question feedback: one
        // submit-and-advance button, forward-only.
        delayedFeedback: !configForMode(lessonMode as LessonMode).immediateFeedback,
        // The lesson header's set context (#2793, #3772): the shell renders
        // chrome/LessonHeader from it, byte-identical to the old page.
        lessonHeader: lesson.lesson
            ? {
                lesson: lesson.lesson,
                setTitle: setContext.setTitle,
                setTitlePending: setContext.setTitlePending,
                position: setContext.position,
                prevHref: setContext.prevLessonFilename
                    ? lessonRoute(source, setId, setContext.prevLessonFilename)
                    : null,
                nextHref: setContext.nextLessonFilename
                    ? lessonRoute(source, setId, setContext.nextLessonFilename)
                    : null,
                setHref: setId ? `/content/set/${encodeURIComponent(setId)}` : null,
            }
            : undefined,
        lesson: lesson.lesson,
        lessonMode: lessonMode as LessonMode,
        onPause: () => void flowControl.handlePauseFromDialog(),
        onAbandon: () => void flowControl.handleAbandonFromDialog(),
        onResume: () => void flowControl.handleResume(),
        onStartOver: () => void flowControl.handleStartOver(),
        onCompleted: lesson.markCompleted,
        showResumePrompt: flowControl.showResumePrompt,
        resumeBlocked: flowControl.resumeBlocked !== null,
        modeLocked: flowControl.modeLocked,
    };
}
