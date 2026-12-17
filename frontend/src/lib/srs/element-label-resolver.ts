/**
 * element-label-resolver - readable labels for a batch of SRS rows (#4138).
 *
 * An ``element_key`` is a minted id since engine#91 (see {@link elementLabelOf});
 * the words live in the source lessons. This resolver loads each
 * ``(set_id, lesson_id)`` once through an injected loader, finds the row's
 * exercise under either of its ids and asks {@link elementLabelOf}. Lib code
 * stays storage-free: the caller supplies the loader (see
 * {@link makeLessonLoader} for the ``contentLoader`` shape).
 *
 * A lesson that cannot be loaded (set updated, cache evicted, offline) simply
 * yields no labels; callers fall back to the row's ``correct_answer``.
 *
 * @example
 * ```ts
 * const labels = await resolveElementLabels(rows, makeLessonLoader(getStorage().contentLoader));
 * labels.get(elementLabelKey(row)); // "merci" | undefined
 * ```
 */

import type { ContentLesson, ContentSetsList } from "../../storage/types";
import { elementLabelOf } from "./element-label";
import { matchesExerciseIdentity } from "./exercise-identity";

/** The row fields that address one element. */
export interface LabelRow {
  set_id: string;
  lesson_id: string;
  exercise_id: string;
  element_key: string;
}

/** Loads one source lesson; rejects when it is not available. */
export type LessonLoader = (
  setId: string,
  lessonId: string,
) => Promise<ContentLesson>;

/** Map key of a row inside the result of {@link resolveElementLabels}. */
export function elementLabelKey(row: LabelRow): string {
  return [row.set_id, row.lesson_id, row.exercise_id, row.element_key].join(
    "#",
  );
}

/** The slice of ``IContentLoaderNamespace`` the loader needs. */
export interface LessonSource {
  listSets(): Promise<Pick<ContentSetsList, "sets">>;
  getLesson(
    source: string,
    setId: string,
    filename: string,
  ): Promise<ContentLesson>;
}

/**
 * A {@link LessonLoader} over a content loader: the set's ``source`` is read
 * from ``listSets()`` once, lazily; an unknown set rejects.
 */
export function makeLessonLoader(loader: LessonSource): LessonLoader {
  let sources: Promise<Map<string, string>> | null = null;
  const sourceOf = async (setId: string): Promise<string> => {
    sources ??= loader
      .listSets()
      .then(({ sets }) => new Map(sets.map((set) => [set.id, set.source])));
    const source = (await sources).get(setId);
    if (!source) throw new Error(`set ${setId} is not available`);
    return source;
  };
  return async (setId, lessonId) =>
    loader.getLesson(await sourceOf(setId), setId, lessonId);
}

function findLabel(lesson: ContentLesson, row: LabelRow): string | null {
  for (const step of lesson.steps) {
    const exercise = step.exercise;
    if (exercise && matchesExerciseIdentity(exercise, row.exercise_id)) {
      return elementLabelOf(exercise, row.element_key);
    }
  }
  return null;
}

/**
 * Resolve the readable label of every row it can. Rows it cannot name are
 * absent from the result. Never rejects: a loader failure drops that lesson.
 */
export async function resolveElementLabels(
  rows: readonly LabelRow[],
  loadLesson: LessonLoader,
): Promise<Map<string, string>> {
  const byLesson = new Map<string, LabelRow[]>();
  for (const row of rows) {
    const key = `${row.set_id}#${row.lesson_id}`;
    byLesson.set(key, [...(byLesson.get(key) ?? []), row]);
  }
  const labels = new Map<string, string>();
  for (const group of byLesson.values()) {
    let lesson: ContentLesson;
    try {
      lesson = await loadLesson(group[0].set_id, group[0].lesson_id);
    } catch {
      continue;
    }
    for (const row of group) {
      const label = findLabel(lesson, row);
      if (label) labels.set(elementLabelKey(row), label);
    }
  }
  return labels;
}
