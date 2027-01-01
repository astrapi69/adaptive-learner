/**
 * The origin of an own set, read from its catalog entry (#4253).
 *
 * An own set is rewritten whole whenever it changes: an edit, a deleted
 * lesson, an applied AI suggestion, generated exercises. Every rewrite
 * passes the origin on, and this is the one place that reads it, so a
 * rewrite never turns a set into something it is not: the badge in "My
 * Lessons", the route of the Edit button and the share block of an Anki
 * deck all depend on it.
 *
 * @example
 * await loader.saveUserSet({...input, origin: originOfSet(entry)});
 */

import {
  USER_LESSON_ORIGINS,
  type ContentSetEntry,
  type UserLessonOrigin,
} from "../../../storage/types";

type OriginSource = Pick<ContentSetEntry, "domain"> | null | undefined;

/**
 * The origin the set was saved with.
 *
 * @param entry - The set's catalog entry.
 * @param fallback - The origin of an entry without a known one.
 */
export function originOfSet(
  entry: OriginSource,
  fallback: UserLessonOrigin = "imported",
): UserLessonOrigin {
  return (
    USER_LESSON_ORIGINS.find((origin) => origin === entry?.domain) ?? fallback
  );
}

/**
 * Whether the community share is closed for the set. An Anki deck is often
 * someone else's work, and the app cannot tell whose.
 */
export function isShareBlocked(entry: OriginSource): boolean {
  return entry?.domain === "anki";
}

/**
 * The origin of a set made from other sets, a copy or a combination: it
 * stays an Anki deck as soon as one of them is one, so copying or combining
 * does not open the community share for it.
 *
 * @param sources - The sets the new one is made from.
 * @param made - The origin such a set has otherwise.
 */
export function derivedOrigin(
  sources: readonly OriginSource[],
  made: UserLessonOrigin,
): UserLessonOrigin {
  return sources.some(isShareBlocked) ? "anki" : made;
}
