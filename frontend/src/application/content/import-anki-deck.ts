/**
 * Import an Anki deck as a set of lessons: the use case behind "Import
 * Anki deck" in the Import tab (#4253).
 *
 * The front/back cards become lessons with the generator's own exercise
 * mix; the cloze cards become lessons of cloze exercises, one per gap. The
 * set is saved with the origin ``anki``, which keeps it out of the
 * community share: a deck is often someone else's work.
 * {@link saveCardsAsSet} holds the steps, which the table import shares.
 *
 * @example
 * const {cards, clozeCards} = notesToCards(deck.notes, images);
 * const entry = await importAnkiDeck(
 *     {title: "Spanisch", sourceLanguage: "de", targetLanguage: "es", level: "A1", cards, clozeCards},
 *     ankiImportPorts(t),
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
export interface ImportAnkiDeckRequest {
  title: string;
  /** The language the learner speaks. */
  sourceLanguage: string;
  /** The language learned; the same as the source for knowledge content. */
  targetLanguage: string;
  level: string;
  /** The cards of front/back notes. */
  cards: readonly LessonCardDraft[];
  /** One card per gap of the cloze notes, with the sentence as example. */
  clozeCards: readonly LessonCardDraft[];
}

/** What the import needs from its caller. */
export type ImportAnkiDeckPorts = CardsToSetPorts;

/**
 * Build the lessons and save them as one own set.
 *
 * @returns The saved set's entry.
 * @throws When there is no card, a lesson is invalid or the save fails;
 *   nothing is saved then.
 */
export function importAnkiDeck(
  request: ImportAnkiDeckRequest,
  ports: ImportAnkiDeckPorts,
): Promise<ContentSetEntry> {
  const { cards, clozeCards, ...set } = request;
  return saveCardsAsSet(
    {
      ...set,
      groups: [{ cards }, { cards: clozeCards, types: ["cloze"] }],
      origin: "anki",
    },
    ports,
  );
}

/** The ports of an Anki import in the app. */
export const ankiImportPorts = cardsToSetPorts;
