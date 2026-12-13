/**
 * useLessonSource (EXP-052 slice 4, refs #3169).
 *
 * The source adapter of the lesson viewer: calls ``useLesson`` exactly as
 * the page did and normalises its result to the shell's ``RunnerSource``.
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
 * does not know about.
 *
 * @example
 * const source = useLessonSource({ source, setId, lessonFilename: filename, lessonMode });
 * <LessonRunner source={source} policy={LESSON_POLICY}
 *   summary={(tallies) => <LessonSummaryScreen {...tallies} lesson={source.lesson} ... />} />
 */

import {useCallback} from "react";

import type {RunnerSource, RunnerSourceStatus} from "../../../components/lesson/runner/types";
import type {ContentLesson, ElementAttempt, LessonStepResult} from "../../../storage/types";
import type {LessonMode} from "../../../lib/learning/lessonModePref";
import {useI18n} from "../../ui/useI18n";
import {useLesson} from "../session/useLesson";
import {useLessonFlowControl} from "../session/useLessonFlowControl";

interface UseLessonSourceOptions {
    source: string;
    setId: string;
    lessonFilename: string;
    lessonMode?: string;
}

export interface LessonSource extends RunnerSource {
    /** The original (non-reversed) lesson, for the summary screen. */
    lesson: ContentLesson | null;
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
    source,
    setId,
    lessonFilename,
    lessonMode,
}: UseLessonSourceOptions): LessonSource {
    const {t} = useI18n();
    const lesson = useLesson({
        source,
        setId,
        lessonFilename: lessonFilename,
        lessonMode: lessonMode as LessonMode,
    });

    const {
        modeLocked,
        showResumePrompt,
        resumeBlocked,
        handleResume,
        handleStartOver,
        handlePauseFromDialog,
        handleAbandonFromDialog,
    } = useLessonFlowControl({
        status: lesson.status,
        progress: lesson.progress,
        markPaused: lesson.markPaused,
        markAbandoned: lesson.markAbandoned,
        markResumed: lesson.markResumed,
        markRestarted: lesson.markRestarted,
        autosave: lesson.autosave,
        goToStep: lesson.goToStep,
        atSummary: lesson.currentStepIndex >= (lesson.lesson?.steps.length ?? 0),
        lessonMode: lessonMode as LessonMode,
    });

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
        lesson: lesson.lesson,
        lessonMode: lessonMode as LessonMode,
        onPause: () => void handlePauseFromDialog(),
        onAbandon: () => void handleAbandonFromDialog(),
        onResume: () => void handleResume(),
        onStartOver: () => void handleStartOver(),
        onCompleted: lesson.markCompleted,
        showResumePrompt,
        resumeBlocked: resumeBlocked !== null,
        modeLocked,
    };
}
