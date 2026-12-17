/**
 * The lesson context an exercise renderer reads (#4139): the lesson's domain
 * and language pair.
 *
 * The matching renderer picks its column labels from them (#149, #2392) and
 * the dispatcher speaks in the target language. The lesson page passes them
 * from its lesson (``LessonStepView``); a runner (review, shuffle, endless,
 * adaptive, error replay) plays a lesson it synthesised or a stream, so it
 * carries them over from the lessons it was built from. Every lesson of a set
 * carries the set's domain and pair (injected at load), and a run plays one
 * set, so the first lesson that carries a field speaks for the run.
 *
 * Library-grade: pure, no app-state imports.
 *
 * @example
 * const context = lessonContextOf(review.lesson);
 * <ExerciseDispatcher domain={context.domain} targetLanguage={context.targetLanguage} ... />
 */

import type { ContentLesson } from "../../storage/types";

/** The fields of a lesson the exercise renderers read. */
export type LessonContextFields = Partial<
  Pick<ContentLesson, "domain" | "source_language" | "target_language">
>;

/** The context in the dispatcher's prop names; ``null`` where unknown. */
export interface LessonContext {
  domain: string | null;
  sourceLanguage: string | null;
  targetLanguage: string | null;
}

/** No domain and no pair: the renderers fall back to their neutral wording. */
export const NO_LESSON_CONTEXT: LessonContext = {
  domain: null,
  sourceLanguage: null,
  targetLanguage: null,
};

/**
 * The context of one lesson.
 *
 * @param lesson - The lesson, or nothing while it loads.
 * @returns Its domain and pair, ``null`` for each field it lacks.
 */
export function lessonContextOf(
  lesson: LessonContextFields | null | undefined,
): LessonContext {
  return {
    domain: lesson?.domain ?? null,
    sourceLanguage: lesson?.source_language ?? null,
    targetLanguage: lesson?.target_language ?? null,
  };
}

/**
 * The context fields a synthesised lesson takes over from the lessons it is
 * built from: those of the first lesson that carries any.
 *
 * @param lessons - The source lessons; missing ones (evicted) are skipped.
 * @returns Only the fields that lesson carries, ready to spread into a lesson.
 */
export function inheritedContextFields(
  lessons: Iterable<LessonContextFields | null | undefined>,
): LessonContextFields {
  for (const lesson of lessons) {
    if (!lesson) continue;
    const fields: LessonContextFields = {};
    if (lesson.domain != null) fields.domain = lesson.domain;
    if (lesson.source_language != null)
      fields.source_language = lesson.source_language;
    if (lesson.target_language != null)
      fields.target_language = lesson.target_language;
    if (Object.keys(fields).length > 0) return fields;
  }
  return {};
}
