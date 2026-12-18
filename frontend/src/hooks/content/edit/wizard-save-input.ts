/**
 * The Create-Lesson wizard's save payload: the built lesson and the
 * ``SaveUserSetInput`` that persists it, chosen by the authoring flow
 * (edit #1740, book text #1743/#1949, extension #1852, or the card-driven
 * standard flow).
 *
 * Split out of ``CreateLesson`` (#3270), whose ``saveLocally`` keeps the
 * side effects (the saving flag, the storage write, the notices) while the
 * flow-to-payload mapping lives here.
 *
 * @example
 * ```ts
 * const {lesson, input} = buildWizardSaveInput(
 *   {meta, cards, exercises, bookMode, extMode, bookLessons, bookFields},
 *   editContext,
 * );
 * ```
 */
import {
  buildLessonFromDraft,
  buildUserSetInput,
  preservedTheorySteps,
} from "../../../lib/content/lesson/draft-to-lesson";
import {
  mergeEditedLessonIntoSet,
  withPreservedSetBook,
} from "../../../lib/content/lesson/edit/edit-session";
import {
  buildBookLessons,
  buildBookLessonsUserSetInput,
  normalizeBook,
} from "../../../lib/content/lesson/book-to-lesson";
import { buildExtensionUserSetInput } from "../../../lib/content/lesson/user-set-input";
import { buildExtensionLesson } from "../../../lib/exercises";
import type { GeneratedBookLesson } from "../../../lib/ai/generation/generate-book-lessons";
import type {
  LessonCardDraft,
  LessonMeta,
} from "../../../lib/content/lesson/lesson-draft";
import type { BookFields } from "../../../components/create-lesson/book";
import { getStorage } from "../../../storage";
import {
  USER_GENERATED_SOURCE,
  type ContentLesson,
  type ContentLessonExercise,
  type SaveUserSetInput,
} from "../../../storage/types";
import type { EditContext } from "./useEditLessonSession";

/** The wizard state a save reads. */
export interface WizardSaveState {
  meta: LessonMeta;
  cards: LessonCardDraft[];
  exercises: ContentLessonExercise[];
  bookMode: boolean;
  extMode: boolean;
  bookLessons: GeneratedBookLesson[];
  bookFields: BookFields;
}

/** The lesson the save writes, and the set input that carries it. */
export interface WizardSavePayload {
  lesson: ContentLesson;
  input: SaveUserSetInput;
}

/**
 * Edit mode (#1740): reuse the existing set id + lesson filename so the
 * save OVERWRITES in place (progress keyed on the filename survives),
 * preserve the lesson's authored theory, and carry any sibling lessons the
 * wizard doesn't touch.
 */
function buildEditPayload(
  { meta, cards, exercises }: WizardSaveState,
  editContext: EditContext,
): WizardSavePayload {
  const lesson = buildLessonFromDraft(
    { meta, cards, exercises },
    {
      id: editContext.lessonId,
      theorySteps: preservedTheorySteps(editContext.originalSteps, meta),
      // #3543 - purpose, resources, the variation pair and any later
      // schema field survive the edit.
      carryFrom: editContext.lessons[editContext.editIndex],
    },
  );
  // #1971 — for a multi-lesson set, replace only the edited lesson and
  // preserve the SET-level metadata from the original entry (so editing a
  // non-first lesson never renames the set). #1989 — also carry the
  // set-level book block (buildUserSetInput drops it, which would wipe
  // sets[].book on every edit-save).
  const input = mergeEditedLessonIntoSet(
    withPreservedSetBook(
      buildUserSetInput({ meta, cards, exercises }, lesson, {
        setId: editContext.setId,
        origin: editContext.origin,
      }),
      editContext.entry,
    ),
    editContext,
    lesson,
  );
  return { lesson, input };
}

/**
 * Build the lesson and its save input for the active authoring flow.
 * ``editContext`` wins over the mode flags: an edit always overwrites the
 * lesson it was opened on.
 */
export function buildWizardSaveInput(
  state: WizardSaveState,
  editContext: EditContext | null,
): WizardSavePayload {
  const { meta, cards, exercises } = state;
  if (editContext) return buildEditPayload(state, editContext);
  if (state.bookMode) {
    // #1949 — one lesson per generated entry (single = 1, batch = N) in a
    // single set.
    const builtLessons = buildBookLessons(meta, state.bookLessons);
    return {
      lesson: builtLessons[0],
      input: buildBookLessonsUserSetInput(
        meta,
        builtLessons,
        normalizeBook(state.bookFields),
      ),
    };
  }
  if (state.extMode) {
    const extInput = { meta, exercises };
    const lesson = buildExtensionLesson(extInput);
    return { lesson, input: buildExtensionUserSetInput(extInput, lesson) };
  }
  const lesson = buildLessonFromDraft({ meta, cards, exercises });
  return {
    lesson,
    input: buildUserSetInput({ meta, cards, exercises }, lesson),
  };
}

/**
 * #1740 — the set ids already taken by user-generated sets, so a new set
 * or a "save as copy" never collides with an existing lesson. A failed read
 * yields an empty set.
 */
export async function listExistingUserSetIds(): Promise<Set<string>> {
  try {
    const list = await getStorage().contentLoader.listSets();
    return new Set(
      list.sets
        .filter((s) => s.source === USER_GENERATED_SOURCE)
        .map((s) => s.id),
    );
  } catch {
    return new Set();
  }
}
