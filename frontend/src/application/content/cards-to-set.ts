/**
 * Save cards as an own set of lessons: what the table import (#4251) and
 * the Anki import (#4253) share.
 *
 * The cards of each group are split into lessons, each lesson gets
 * exercises from the Lesson Creator's generator and is built and validated
 * by its builder (``validateGeneratedLesson``: engine shape and rules),
 * then all of them are saved as one own set. An invalid lesson stops the
 * import before anything is written. The set id avoids every existing one,
 * so a second import never overwrites the first.
 *
 * A group can name the exercise types its cards get; a lesson never mixes
 * the cards of two groups.
 *
 * @example
 * const entry = await saveCardsAsSet(
 *     {title: "Kapitel 1", sourceLanguage: "de", targetLanguage: "fr", level: "A1", groups: [{cards}]},
 *     cardsToSetPorts(t),
 * );
 */

import {
  buildLessonFromDraft,
  buildUserSetInput,
  draftCardsToGeneratorCards,
  resolveCreateSetId,
} from "../../lib/content/lesson/draft-to-lesson";
import { localizedExercisePrompts } from "../../lib/content/lesson/exercise/exercise-prompts";
import type {
  LessonCardDraft,
  LessonMeta,
} from "../../lib/content/lesson/lesson-draft";
import { chunkCards } from "../../lib/content/lesson/table/table-import";
import {
  DEFAULT_EXERCISE_GEN_CONFIG,
  generateExercises,
  type ExerciseGenConfig,
  type ExercisePrompts,
  type GeneratableType,
} from "../../lib/exercises";
import { getStorage } from "../../storage";
import {
  USER_GENERATED_SOURCE,
  type ContentLesson,
  type ContentSetEntry,
  type SaveUserSetInput,
  type UserLessonOrigin,
} from "../../storage/types";

type Translate = (key: string, fallback?: string) => string;

/** How long a set's title may be: the schema's 200 less the room the
 *  " - Part N" suffix of its lessons needs. */
export const SET_TITLE_MAX_LENGTH = 150;

/** Cards that share their lessons and their exercise types. */
interface CardGroup {
  cards: readonly LessonCardDraft[];
  /** The exercise types these cards get, one exercise per card and type at
   *  most; the generator's own mix when absent. */
  types?: GeneratableType[];
}

/** What is saved. */
export interface CardsToSetRequest {
  title: string;
  /** The language the learner speaks. */
  sourceLanguage: string;
  /** The language learned; the same as the source for knowledge content. */
  targetLanguage: string;
  level: string;
  groups: readonly CardGroup[];
  /** Where the set comes from; a set the user made when absent. */
  origin?: UserLessonOrigin;
}

/** What the save needs from its caller. */
export interface CardsToSetPorts {
  /** The ids of the own sets already saved. */
  listOwnSetIds: () => Promise<Set<string>>;
  saveUserSet: (input: SaveUserSetInput) => Promise<ContentSetEntry>;
  /** The exercise instructions, in the UI language. */
  prompts: ExercisePrompts;
  /** The title of lesson ``part`` when the cards fill several. */
  partTitle: (title: string, part: number) => string;
}

function metaOf(request: CardsToSetRequest): LessonMeta {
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

/** The generator's settings for one lesson. Named types get room for one
 *  exercise per card, so no card of a cloze lesson goes unasked. */
function generatorConfig(
  cards: number,
  types: GeneratableType[] | undefined,
): ExerciseGenConfig {
  return {
    ...DEFAULT_EXERCISE_GEN_CONFIG,
    matchingGroupSize: matchingGroupSize(cards),
    ...(types ? { types, count: cards * types.length } : {}),
  };
}

function buildLessons(
  request: CardsToSetRequest,
  meta: LessonMeta,
  ports: CardsToSetPorts,
): ContentLesson[] {
  const chunks = request.groups.flatMap((group) =>
    chunkCards(group.cards).map((cards) => ({ cards, types: group.types })),
  );
  const digits = Math.max(2, String(chunks.length).length);
  return chunks.map(({ cards, types }, i) => {
    const exercises = generateExercises(
      draftCardsToGeneratorCards(cards),
      generatorConfig(cards.length, types),
      { prompts: ports.prompts },
    );
    if (chunks.length === 1)
      return buildLessonFromDraft({ meta, cards, exercises });
    const title = ports.partTitle(meta.title, i + 1);
    return buildLessonFromDraft(
      { meta: { ...meta, title }, cards, exercises },
      { id: `${String(i + 1).padStart(digits, "0")}-lesson` },
    );
  });
}

/**
 * Build the lessons and save them as one own set.
 *
 * @returns The saved set's entry.
 * @throws When there is no card, a lesson is invalid or the save fails;
 *   nothing is saved then.
 */
export async function saveCardsAsSet(
  request: CardsToSetRequest,
  ports: CardsToSetPorts,
): Promise<ContentSetEntry> {
  const meta = metaOf(request);
  const lessons = buildLessons(request, meta, ports);
  if (lessons.length === 0) throw new Error("no cards to save");
  const setId = resolveCreateSetId(
    meta,
    { bookMode: false, extMode: false },
    await ports.listOwnSetIds(),
  );
  const input = buildUserSetInput(
    { meta, cards: [], exercises: [] },
    lessons[0],
    { setId, origin: request.origin },
  );
  return ports.saveUserSet({ ...input, lessons });
}

/** The ports of such a save in the app. */
export function cardsToSetPorts(t: Translate): CardsToSetPorts {
  const loader = getStorage().contentLoader;
  return {
    listOwnSetIds: async () => {
      const { sets } = await loader.listSets();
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
