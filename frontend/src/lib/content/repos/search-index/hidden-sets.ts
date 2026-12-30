/**
 * Which sets a list shows when the manifest marks some as hidden
 * (#1707, #4419).
 *
 * ``visibility: "hidden"`` marks a test set: something the people who work
 * on the app need and learners do not. Every list drops such a set, unless
 * Developer Mode is on. This hides a set, it does not protect it.
 */

import type { SetVisibility } from "../../../../storage/types";

/** Whether the manifest marks the set as a test set. */
export function isHiddenSet(set: { visibility?: SetVisibility }): boolean {
  return set.visibility === "hidden";
}

/**
 * The sets a list may show. Returns the same array when nothing is dropped,
 * so effects keyed on it do not run again.
 *
 * @example
 * const shown = listableSets(allSets, isDevMode());
 */
export function listableSets<T extends { visibility?: SetVisibility }>(
  sets: T[],
  devMode: boolean,
): T[] {
  if (devMode || !sets.some(isHiddenSet)) return sets;
  return sets.filter((set) => !isHiddenSet(set));
}
