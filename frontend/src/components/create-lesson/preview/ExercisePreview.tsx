/**
 * ExercisePreview (#4141): the exercise being edited in the Lesson Creator,
 * rendered as the learner sees it.
 *
 * It mounts the real renderer through ``ExerciseDispatcher``, so the author
 * can answer it, inside an {@link ExerciseSandboxProvider}: nothing is
 * recorded (``onComplete`` is a no-op, a hint reveal spends no XP and marks
 * nothing). The preview follows the draft after {@link PREVIEW_DELAY_MS}, not
 * on every keystroke, and each update mounts the renderer afresh so no
 * answer state from the previous draft carries over. While the draft does not
 * pass the editor's check it shows a hint instead of a half-built exercise.
 *
 * @example
 * ```tsx
 * <ExercisePreview exercise={normalizeExerciseEdit(draft)} valid={issue.valid}
 *     targetLanguage="fr" sourceLanguage="de" domain="language" />
 * ```
 */

import {useEffect, useState} from "react";

import {ExerciseDispatcher} from "../../exercises/shell/ExerciseDispatcher";
import {ExerciseSandboxProvider} from "../../exercises/shell/exercise-sandbox";
import FormHint from "../../../shared/forms/FormHint";
import {useI18n} from "../../../hooks/ui/useI18n";
import type {LessonMeta} from "../../../lib/content/lesson/lesson-draft";
import type {ContentLessonExercise} from "../../../storage/types";

/** How long the draft has to stay unchanged before the preview follows it. */
export const PREVIEW_DELAY_MS = 300;

export interface ExercisePreviewProps {
    /** The draft as it would be saved (already normalized). */
    exercise: ContentLessonExercise;
    /** Whether the draft passes the editor's check. */
    valid: boolean;
    /** The lesson's language pair and domain, for renderers that name them. */
    targetLanguage?: string | null;
    sourceLanguage?: string | null;
    domain?: string | null;
    /** Override of {@link PREVIEW_DELAY_MS}. */
    delayMs?: number;
}

/** The lesson context a preview renders in, threaded from the creator. */
export type ExercisePreviewContext = Pick<
    ExercisePreviewProps,
    "targetLanguage" | "sourceLanguage" | "domain"
>;

/**
 * The preview context of a lesson draft's metadata; an empty language or
 * domain (not chosen yet) becomes ``null``, the renderers' "not given".
 *
 * @example previewContextOf(meta) // {targetLanguage: "fr", sourceLanguage: "de", domain: "language"}
 */
export function previewContextOf(
    meta: Pick<LessonMeta, "targetLanguage" | "sourceLanguage" | "domain">,
): ExercisePreviewContext {
    return {
        targetLanguage: meta.targetLanguage || null,
        sourceLanguage: meta.sourceLanguage || null,
        domain: meta.domain || null,
    };
}

interface Shown {
    exercise: ContentLessonExercise;
    valid: boolean;
    /** Bumped on every update, the renderer's key: a fresh mount each time. */
    version: number;
}

const noop = async (): Promise<void> => {};

export default function ExercisePreview({
    exercise,
    valid,
    targetLanguage = null,
    sourceLanguage = null,
    domain = null,
    delayMs = PREVIEW_DELAY_MS,
}: ExercisePreviewProps) {
    const {t} = useI18n();
    const [shown, setShown] = useState<Shown>({exercise, valid, version: 0});

    useEffect(() => {
        if (exercise === shown.exercise && valid === shown.valid) return;
        const show = () =>
            setShown((prev) => ({exercise, valid, version: prev.version + 1}));
        // An incomplete draft is recorded at once, so completing it again
        // waits for the delay instead of flashing the last complete one.
        if (!valid) {
            show();
            return;
        }
        const timer = window.setTimeout(show, delayMs);
        return () => window.clearTimeout(timer);
    }, [exercise, valid, delayMs, shown]);

    const title = t("create_lesson.preview.title", "Preview");
    // The hint shows as soon as the draft is incomplete, before the effect.
    const ready = valid && shown.valid;

    return (
        <section
            aria-label={title}
            className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
            data-testid="create-lesson-preview"
        >
            <h3 className="text-base font-semibold text-fg-primary">{title}</h3>
            <FormHint as="p">
                {t(
                    "create_lesson.preview.sandbox_note",
                    "Try the exercise here: nothing is saved, and it earns no XP.",
                )}
            </FormHint>
            {ready ? (
                <ExerciseSandboxProvider>
                    <ExerciseDispatcher
                        key={shown.version}
                        step={{
                            id: `preview-${shown.exercise.id}`,
                            type: "exercise",
                            exercise: shown.exercise,
                        }}
                        setId="preview"
                        lessonId="preview"
                        source=""
                        targetLanguage={targetLanguage}
                        sourceLanguage={sourceLanguage}
                        domain={domain}
                        onComplete={noop}
                    />
                </ExerciseSandboxProvider>
            ) : (
                <FormHint as="p" data-testid="create-lesson-preview-incomplete">
                    {t(
                        "create_lesson.preview.incomplete",
                        "The preview appears once the exercise fields are complete.",
                    )}
                </FormHint>
            )}
        </section>
    );
}
