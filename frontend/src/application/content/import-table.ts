/**
 * Import a table as a set of lessons: the use case behind "Import table"
 * in the Import tab (#4251).
 *
 * The cards are split into lessons, each lesson gets exercises from the
 * Lesson Creator's generator and is built and validated by its builder
 * (``validateGeneratedLesson``: engine shape and rules), then all of them
 * are saved as one own set. An invalid lesson stops the import before
 * anything is written. The set id avoids every existing one, so a second
 * import never overwrites the first.
 *
 * @example
 * const entry = await importTable(
 *     {title: "Kapitel 1", sourceLanguage: "de", targetLanguage: "fr", level: "A1", cards},
 *     tableImportPorts(t),
 * );
 */

import {
    buildLessonFromDraft,
    buildUserSetInput,
    draftCardsToGeneratorCards,
    resolveCreateSetId,
} from "../../lib/content/lesson/draft-to-lesson";
import {localizedExercisePrompts} from "../../lib/content/lesson/exercise/exercise-prompts";
import type {LessonCardDraft, LessonMeta} from "../../lib/content/lesson/lesson-draft";
import {chunkCards} from "../../lib/content/lesson/table/table-import";
import {
    DEFAULT_EXERCISE_GEN_CONFIG,
    generateExercises,
    type ExercisePrompts,
} from "../../lib/exercises";
import {getStorage} from "../../storage";
import {
    USER_GENERATED_SOURCE,
    type ContentLesson,
    type ContentSetEntry,
    type SaveUserSetInput,
} from "../../storage/types";

type Translate = (key: string, fallback?: string) => string;

/** What is imported. */
export interface ImportTableRequest {
    title: string;
    /** The language the learner speaks. */
    sourceLanguage: string;
    /** The language learned; the same as the source for knowledge content. */
    targetLanguage: string;
    level: string;
    cards: readonly LessonCardDraft[];
}

/** What the import needs from its caller. */
export interface ImportTablePorts {
    /** The ids of the own sets already saved. */
    listOwnSetIds: () => Promise<Set<string>>;
    saveUserSet: (input: SaveUserSetInput) => Promise<ContentSetEntry>;
    /** The exercise instructions, in the UI language. */
    prompts: ExercisePrompts;
    /** The title of lesson ``part`` when the table fills several. */
    partTitle: (title: string, part: number) => string;
}

function metaOf(request: ImportTableRequest): LessonMeta {
    const knowledge = request.sourceLanguage === request.targetLanguage;
    return {
        title: request.title.trim(),
        titleNative: "",
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
        level: knowledge ? "" : request.level,
        description: "",
        author: "",
        domain: knowledge ? "knowledge" : "language",
    };
}

/** Cards per matching exercise: a lesson over five cards is halved, so no
 *  card is left over as a group of one, which the generator drops. */
function matchingGroupSize(cards: number): number {
    return cards > 5 ? Math.ceil(cards / 2) : cards;
}

function buildLessons(
    request: ImportTableRequest,
    meta: LessonMeta,
    ports: ImportTablePorts,
): ContentLesson[] {
    const chunks = chunkCards(request.cards);
    const digits = Math.max(2, String(chunks.length).length);
    return chunks.map((cards, i) => {
        const exercises = generateExercises(
            draftCardsToGeneratorCards(cards),
            {...DEFAULT_EXERCISE_GEN_CONFIG, matchingGroupSize: matchingGroupSize(cards.length)},
            {prompts: ports.prompts},
        );
        if (chunks.length === 1) return buildLessonFromDraft({meta, cards, exercises});
        const title = ports.partTitle(meta.title, i + 1);
        return buildLessonFromDraft(
            {meta: {...meta, title}, cards, exercises},
            {id: `${String(i + 1).padStart(digits, "0")}-lesson`},
        );
    });
}

/**
 * Build the lessons and save them as one own set.
 *
 * @returns The saved set's entry.
 * @throws When a lesson is invalid or the save fails; nothing is saved then.
 */
export async function importTable(
    request: ImportTableRequest,
    ports: ImportTablePorts,
): Promise<ContentSetEntry> {
    const meta = metaOf(request);
    const lessons = buildLessons(request, meta, ports);
    const setId = resolveCreateSetId(
        meta,
        {bookMode: false, extMode: false},
        await ports.listOwnSetIds(),
    );
    const input = buildUserSetInput({meta, cards: [], exercises: []}, lessons[0], {setId});
    return ports.saveUserSet({...input, lessons});
}

/** The ports of a table import in the app. */
export function tableImportPorts(t: Translate): ImportTablePorts {
    const loader = getStorage().contentLoader;
    return {
        listOwnSetIds: async () => {
            const {sets} = await loader.listSets();
            return new Set(
                sets.filter((s) => s.source === USER_GENERATED_SOURCE).map((s) => s.id),
            );
        },
        saveUserSet: (input) => loader.saveUserSet(input),
        prompts: localizedExercisePrompts(t),
        partTitle: (title, part) =>
            t("content.save_lesson.part_title", "{title} - Part {n}")
                .replace("{title}", () => title)
                .replace("{n}", String(part)),
    };
}
