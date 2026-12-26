/**
 * The one notice about sets their source no longer offers (#4148).
 *
 * The listing flags a cached set as ``retired`` when its source answered
 * without listing it. Owner decision of 2026-12-23: the set stays playable
 * where it is, nothing is archived, and the learner is told once, as for
 * retired elements (#2188). This module decides which retired sets still
 * need telling and builds the text; which sets were told is recorded by
 * ``storage/content/retired-sets-noticed``. Pure: no storage, no React.
 *
 * @example
 * const unnoticed = unnoticedRetiredSets(sets, readRetiredSetsNoticed());
 * if (unnoticed.length > 0) {
 *   notify.info(retiredSetsNotice(unnoticed, t));
 *   recordRetiredSetsNoticed(unnoticed.map(retiredSetKey));
 * }
 */

/** The fields of a listing entry the notice needs. */
export interface RetirableSet {
  source: string;
  id: string;
  title: string;
  retired?: boolean;
}

/** The i18n lookup the notice text is built with. */
export type Translate = (key: string, fallback: string) => string;

/**
 * The record key of a set: source-scoped, as in the set-status store, so
 * the same id from two sources is told separately.
 */
export function retiredSetKey(entry: RetirableSet): string {
  return `${entry.source}::${entry.id}`;
}

/**
 * The retired sets among ``entries`` the learner was not told about yet.
 *
 * @param entries - The listing, as the page shows it.
 * @param noticed - The keys of the sets already told (``retiredSetKey``).
 */
export function unnoticedRetiredSets<T extends RetirableSet>(
  entries: readonly T[],
  noticed: ReadonlySet<string>,
): T[] {
  return entries.filter(
    (entry) => entry.retired === true && !noticed.has(retiredSetKey(entry)),
  );
}

/**
 * The text of the notice: the set's title when there is one, the count
 * when there are several (the split of the other-users notice, #4171).
 *
 * @param entries - The retired sets the learner is told about, at least one.
 * @param t - The i18n lookup.
 */
export function retiredSetsNotice(
  entries: readonly RetirableSet[],
  t: Translate,
): string {
  if (entries.length === 1) {
    return t(
      "content.retired_sets.notice_one",
      '"{title}" is no longer offered by its source. It stays in your content, and you can keep learning with it.',
    ).replace("{title}", entries[0].title);
  }
  return t(
    "content.retired_sets.notice",
    "{count} of your sets are no longer offered by their source. They stay in your content, and you can keep learning with them.",
  ).replace("{count}", String(entries.length));
}
