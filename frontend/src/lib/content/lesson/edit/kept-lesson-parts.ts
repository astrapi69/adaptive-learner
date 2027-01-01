/**
 * What an edit keeps of the lesson it started from.
 *
 * The lesson creator shows neither the texts of a lesson nor every field of
 * its steps and cards, so a save takes those from the edited lesson instead
 * of writing them anew.
 */

import type {
  ContentLesson,
  ContentLessonCard,
  ContentLessonExercise,
  ContentLessonStep,
} from "../../../../storage/types";
import type { LessonCardDraft } from "../lesson-draft";

const INTRO_ID = "theory-intro";

/** The opening step the creator writes from title and description. */
export function buildIntroStep(
  title: string,
  description: string,
): ContentLessonStep {
  const heading = title.trim();
  const text = description.trim();
  return {
    id: INTRO_ID,
    type: "theory",
    title: heading,
    body: `# ${heading}` + (text ? `\n\n${text}` : ""),
  };
}

const exerciseStep = (
  exercise: ContentLessonExercise,
  index: number,
): ContentLessonStep => ({
  id: `step-ex-${index}-${exercise.id}`,
  type: "exercise",
  title: null,
  body: null,
  exercise,
});

/**
 * The steps of a lesson with the exercises of the draft.
 *
 * Without ``original`` they are the intro and the exercises. With it, every
 * text stays where it was and every exercise keeps its step (id, title, link
 * to its text). The draft decides the order of the exercises; a new one
 * follows the one it was put behind. Only an intro the creator wrote itself
 * is written anew, so that it shows a changed title.
 *
 * @example
 * // text, exercise a, text, exercise b; the author deletes a and adds c
 * lessonSteps([b, c], intro, lesson); // -> text, text, b, c
 */
export function lessonSteps(
  exercises: ContentLessonExercise[],
  intro: ContentLessonStep,
  original?: ContentLesson,
): ContentLessonStep[] {
  if (!original) return [intro, ...exercises.map(exerciseStep)];
  const own = new Map(
    original.steps.flatMap((step) =>
      step.type === "exercise" && step.exercise
        ? [[step.exercise.id, step] as const]
        : [],
    ),
  );
  const written = exercises.map((exercise, index) => {
    const step = own.get(exercise.id);
    return step ? { ...step, exercise } : exerciseStep(exercise, index);
  });
  const isOwn = (step: ContentLessonStep) => own.has(step.exercise?.id ?? "");
  const kept = new Set(exercises.map((exercise) => exercise.id));
  const ownIntro = buildIntroStep(original.title, original.description ?? "");

  const steps: ContentLessonStep[] = [];
  for (const step of original.steps) {
    if (step.type !== "exercise") {
      const generated = step.id === INTRO_ID && step.body === ownIntro.body;
      steps.push(generated ? { ...step, ...intro } : step);
    } else if (kept.has(step.exercise?.id ?? "")) {
      const next = written.findIndex(isOwn);
      steps.push(...written.splice(0, next + 1));
    }
  }
  steps.push(...written);
  return steps.length > 0 ? steps : [intro];
}

/** The lesson cards of the draft; an edited card keeps the fields the
 *  creator does not show (its stable id, sound, code, hint, tags). */
export function lessonCards(
  cards: LessonCardDraft[],
  original?: ContentLesson,
): ContentLessonCard[] {
  const before = new Map(original?.cards.map((card) => [card.id, card]));
  return cards.map((card) => ({
    tags: [],
    ...before.get(card.id),
    id: card.id,
    front: card.front.trim(),
    back: card.back.trim(),
    notes: card.notes.trim() || null,
    image: card.image.trim() || null,
    // #3072 - `null` is the schema default and keeps old lessons
    // byte-identical through an edit round trip.
    token_roles: card.tokenRoles?.length ? card.tokenRoles : null,
  }));
}
