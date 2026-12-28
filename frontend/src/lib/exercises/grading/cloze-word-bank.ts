/**
 * The word bank of a ``cloze`` in ``tiles`` mode (#3927).
 *
 * The bank holds the first accepted answer of every blank plus the
 * ``distractors``. Two blanks with the same answer give the same word twice.
 * The answer itself stays a list of words, one per blank, like in the other
 * cloze modes; which of two equal tiles was tapped only matters on screen.
 * Pure and framework-free.
 */

import { normalizeClozeChoice } from "./cloze-select-grading";
import { seededShuffle } from "./seeded-shuffle";
import type { ContentLessonExercise } from "../../../storage/types";

/** The tiles of the bank, in an order that is stable per exercise.
 *
 * @example
 * buildClozeWordBank(exercise); // ["gehe", "ins", "geht", "Kino"]
 */
export function buildClozeWordBank(
  exercise: Pick<ContentLessonExercise, "id" | "blanks" | "distractors">,
): string[] {
  const answers = (exercise.blanks ?? []).map((blank) => blank.accept[0] ?? "");
  return seededShuffle(
    [...answers, ...(exercise.distractors ?? [])],
    `${exercise.id}#tiles`,
  );
}

/** Which tile fills each blank; ``null`` for an empty blank. ``tapped``
 *  names the tile the learner took per blank. Where it is unknown (a
 *  reviewed answer) the first free tile with the same word stands in. */
export function tilesInBlanks(
  inputs: readonly string[],
  bank: readonly string[],
  tapped: readonly (number | null)[],
): (number | null)[] {
  const taken = new Set<number>();
  const filled = inputs.map((word, blank) => {
    const tile = tapped[blank] ?? null;
    if (word === "" || tile === null || bank[tile] !== word) return null;
    taken.add(tile);
    return tile;
  });
  return filled.map((tile, blank) => {
    if (tile !== null || inputs[blank] === "") return tile;
    const free = bank.findIndex(
      (word, index) => word === inputs[blank] && !taken.has(index),
    );
    if (free === -1) return null;
    taken.add(free);
    return free;
  });
}

/** True iff the tile is one of the blank's accepted answers. No typo is
 *  forgiven, the learner did not type; case counts only when the exercise
 *  declares ``case_sensitive``, as the engine's rules compare it. */
export function isClozeTileCorrect(
  tile: string,
  accept: readonly string[],
  caseSensitive: boolean,
): boolean {
  const fold = (value: string): string => {
    const choice = normalizeClozeChoice(value);
    return caseSensitive ? choice : choice.toLowerCase();
  };
  const picked = fold(tile);
  return picked !== "" && accept.some((entry) => fold(entry) === picked);
}
