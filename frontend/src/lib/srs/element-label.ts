/**
 * element-label - the learner-facing word of an SRS ``element_key`` (#4138).
 *
 * Since engine#91 the ``element_key`` of a multiple-choice option, a matching
 * pair or a cloze blank is its minted stable id (``opt-...``): good for
 * addressing a row, meaningless to read. The readable form of the same element
 * is {@link elementKeysOf} at the same position, so this module only maps one
 * to the other through the exercise that owns both.
 *
 * @example
 * ```ts
 * elementLabelOf(
 *   {type: "matching", pairs: [{left: "merci", right: "danke", stable_id: "pair-x1"}]},
 *   "pair-x1",
 * ); // -> "merci"
 * ```
 */

import { elementIdentityKeysOf } from "./element-identity";
import { elementKeysOf, type KeyBearingExercise } from "./element-keys";

/**
 * The readable text of ``elementKey`` within ``exercise``, or ``null`` when it
 * cannot be named: the key is not one of the exercise's elements (the content
 * moved on), the type is unknown here, or the readable key is empty. A row
 * stored before stable ids existed carries its text as the key and resolves to
 * itself.
 */
export function elementLabelOf(
  exercise: KeyBearingExercise,
  elementKey: string,
): string | null {
  const identities = elementIdentityKeysOf(exercise);
  const readable = elementKeysOf(exercise);
  if (identities === null || readable === null) return null;
  const index = identities.indexOf(elementKey);
  if (index < 0) return null;
  return readable[index] || null;
}
