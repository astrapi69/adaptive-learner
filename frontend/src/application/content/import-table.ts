/**
 * Import a table as a set of lessons: the use case behind "Import table"
 * in the Import tab (#4251).
 *
 * The cards become lessons with the generator's own exercise mix and are
 * saved as one own set; {@link saveCardsAsSet} holds the steps, which the
 * Anki import shares.
 *
 * @example
 * const entry = await importTable(
 *     {title: "Kapitel 1", sourceLanguage: "de", targetLanguage: "fr", level: "A1", cards},
 *     tableImportPorts(t),
 * );
 */

import type { LessonCardDraft } from "../../lib/content/lesson/lesson-draft";
import type { ContentSetEntry } from "../../storage/types";
import {
  cardsToSetPorts,
  saveCardsAsSet,
  type CardsToSetPorts,
} from "./cards-to-set";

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
export type ImportTablePorts = CardsToSetPorts;

/**
 * Build the lessons and save them as one own set.
 *
 * @returns The saved set's entry.
 * @throws When a lesson is invalid or the save fails; nothing is saved then.
 */
export function importTable(
  request: ImportTableRequest,
  ports: ImportTablePorts,
): Promise<ContentSetEntry> {
  const { cards, ...set } = request;
  return saveCardsAsSet({ ...set, groups: [{ cards }] }, ports);
}

/** The ports of a table import in the app. */
export const tableImportPorts = cardsToSetPorts;
