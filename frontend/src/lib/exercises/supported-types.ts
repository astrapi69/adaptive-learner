/**
 * The exercise types this app can render and score.
 *
 * Two sets, kept apart on purpose: the core set is locked to the schema's
 * closed core enum, the adopted ``ext:`` set to the load guard's
 * ``SUPPORTED_EXTENSIONS`` (#1579). Both are pinned by the dispatcher
 * parity test (``ExerciseDispatcher.type-parity.test.ts``): everything
 * loadable is renderable. ``ExerciseDispatcher`` routes each type to its
 * renderer; the lesson step state reads the same sets, so they live below
 * the UI (#4232).
 *
 * @example
 * ```ts
 * import {SUPPORTED_EXERCISE_TYPES} from "../exercises/supported-types";
 * SUPPORTED_EXERCISE_TYPES.has("cloze"); // true
 * ```
 */

/** The core exercise types the app renders. */
export const SUPPORTED_EXERCISE_TYPES: ReadonlySet<string> = new Set([
    "matching",
    "picture_choice",
    "free_text",
    "word_tiles",
    "cloze",
    "multiple_choice",
]);

/** The ext: extension types this app has ADOPTED (#1579) - kept
 *  separate from the core set because the parity gate locks
 *  SUPPORTED_EXERCISE_TYPES to the schema's closed core enum, while
 *  this set is locked to the load guard's SUPPORTED_EXTENSIONS
 *  (dispatcher and guard must agree: everything loadable is renderable). */
export const SUPPORTED_EXT_EXERCISE_TYPES: ReadonlySet<string> = new Set([
    "ext:al-categorization",
    "ext:al-error-correction",
    "ext:al-reading-comprehension",
    "ext:al-graded-quiz",
    "ext:al-dictation",
    "ext:al-image-description",
    "ext:al-speak-and-record",
    "ext:al-audio-choice",
    "ext:al-audio-tiles",
    "ext:al-ordering",
    "ext:al-parsons",
    "ext:al-hotspot",
]);
