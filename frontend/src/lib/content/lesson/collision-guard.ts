/**
 * #4023 — set-id collision guard for create paths.
 *
 * Derives the title-based set id for a new lesson (core, book upload,
 * extension wizard) and, when it collides with an id already in ``existing``,
 * mints a fresh non-colliding id (appended ``-copy``, ``-copy-2`` …), exactly
 * as ``save as copy`` and import already do via ``nextCopySetId``. The create
 * path must never silently replace an existing user set via ``saveUserSet``.
 *
 * Edit mode is excluded: it deliberately reuses ``editContext.setId`` and
 * overwrites in place, so callers pass ``editContext === undefined`` implicitly
 * by only calling this on create paths.
 */

import { draftSetId } from "./draft-to-lesson";
import { bookSetId } from "./book-to-lesson";
import { extensionSetId } from "./user-set-input";
import { nextCopySetId } from "./fork/lesson-import";
import type { LessonMeta } from "./lesson-draft";

/** Resolve a title-based set id for a create path, avoiding a collision with
 *  any id already in ``existing``. Returns a fresh non-colliding id when
 *  needed. */
export function resolveCreateSetId(
    meta: LessonMeta,
    { bookMode, extMode }: { bookMode: boolean; extMode: boolean },
    existing: Set<string>,
): string {
    const candidate =
        bookMode ? bookSetId(meta) :
        extMode ? extensionSetId(meta) :
        draftSetId(meta);
    return existing.has(candidate) ? nextCopySetId(candidate, existing) : candidate;
}
