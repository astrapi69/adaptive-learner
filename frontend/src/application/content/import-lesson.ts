/**
 * Import a lesson set as an own set: the use case behind "Import Lesson"
 * in the Import tab (#4370, moved out of the dialog, #4233).
 *
 * An import is a fork of someone else's lessons: each gets its
 * ``variation_of`` stamp, and the set carries their credit (#2655). An own
 * set with the same id is never replaced unasked: the use case answers with
 * the collision and the caller asks again with ``overwrite`` or ``copy``.
 * An overwrite plans what happens to the learning progress before the save
 * and applies it after, so a failed save leaves it untouched (#2592).
 *
 * @example
 * const ports = lessonImportPorts(t);
 * const result = await importLessonSet(set, "ask", ports);
 * if (result.status === "collision") askTheLearner();
 * else open(result.entry);
 */

import {
  asImportedCopy,
  type ImportedSet,
} from "../../lib/content/lesson/fork/lesson-import";
import {
  buildForkAttribution,
  stampVariationOf,
} from "../../lib/content/lesson/fork/fork-provenance";
import { prepareOverwriteCarryOver } from "../../lib/content/lesson/import-remap";
import { getStorage } from "../../storage";
import {
  USER_GENERATED_SOURCE,
  type ContentLesson,
  type ContentSetEntry,
  type SaveUserSetInput,
} from "../../storage/types";

type Translate = (key: string, fallback?: string) => string;

/** What to do when an own set already uses the id. */
export type LessonImportMode = "ask" | "overwrite" | "copy";

export type LessonImportResult =
  | { status: "collision" }
  | { status: "saved"; entry: ContentSetEntry; title: string };

/** What the import needs from its caller. */
export interface LessonImportPorts {
  /** The ids of the own sets already saved. */
  listOwnSetIds: () => Promise<Set<string>>;
  saveUserSet: (input: SaveUserSetInput) => Promise<ContentSetEntry>;
  /** Plan the carry-over of the progress; the answer applies it. */
  planCarryOver: (
    setId: string,
    lessons: readonly ContentLesson[],
  ) => Promise<() => Promise<void>>;
  /** The word "copy" in the UI language. */
  copyLabel: string;
}

function inputOf(set: ImportedSet): SaveUserSetInput {
  return {
    set_id: set.set_id,
    title: set.title,
    language: set.language,
    target_language: set.target_language,
    source_language: set.source_language,
    level: set.level,
    origin: "imported",
    description: set.description,
    attribution: buildForkAttribution(null, set.lessons),
    lessons: stampVariationOf(set.lessons),
  };
}

/**
 * Save the set, or report that its id is taken.
 *
 * @throws When the save fails; nothing is changed then.
 */
export async function importLessonSet(
  set: ImportedSet,
  mode: LessonImportMode,
  ports: LessonImportPorts,
): Promise<LessonImportResult> {
  if (mode === "overwrite") {
    const carryOver = await ports.planCarryOver(set.set_id, set.lessons);
    const entry = await ports.saveUserSet(inputOf(set));
    await carryOver();
    return { status: "saved", entry, title: set.title };
  }
  const existing = await ports.listOwnSetIds();
  if (mode === "ask" && existing.has(set.set_id)) {
    return { status: "collision" };
  }
  const saved =
    mode === "copy" ? asImportedCopy(set, existing, ports.copyLabel) : set;
  const entry = await ports.saveUserSet(inputOf(saved));
  return { status: "saved", entry, title: saved.title };
}

/**
 * The ports of a lesson import in the app.
 *
 * @param ownSetIds - The own sets a host already holds, so that the check
 *   needs no request; without them the list is read.
 */
export function lessonImportPorts(
  t: Translate,
  ownSetIds?: Set<string>,
): LessonImportPorts {
  const loader = getStorage().contentLoader;
  return {
    listOwnSetIds: async () => {
      if (ownSetIds) return ownSetIds;
      try {
        const { sets } = await loader.listSets();
        return new Set(
          sets
            .filter((s) => s.source === USER_GENERATED_SOURCE)
            .map((s) => s.id),
        );
      } catch {
        // An unreadable list counts as no collision: the save goes by id.
        return new Set();
      }
    },
    saveUserSet: (input) => loader.saveUserSet(input),
    planCarryOver: (setId, lessons) =>
      prepareOverwriteCarryOver(setId, lessons, t),
    copyLabel: t("content.import_lesson.copy_suffix", "copy"),
  };
}
