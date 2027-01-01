/**
 * Table import: from a pasted or loaded table to lesson cards (#4251).
 *
 * A table has any columns in any order. {@link detectColumns} proposes a
 * {@link ColumnRole} per column from the header row (the app's own column
 * names in any UI language), {@link rowsToCards} reads the rows through the
 * roles the user settled on, and {@link chunkCards} splits a long table into
 * lessons short enough that every card gets practised: the exercise
 * generator caps a lesson at ten exercises.
 *
 * The image column holds file names. The files themselves are picked beside
 * the table and stored inside the cards, because an own set has no
 * ``assets/`` folder and web images are blocked by the app's security
 * policy; a name without a picked file is reported.
 *
 * @example
 * const rows = parseTable("Wort;Übersetzung;Satz\nHaus;house;Das Haus ist alt.");
 * const {cards} = rowsToCards(rows.slice(1), ["front", "back", "example"]);
 */

import { HEADER_BACK, HEADER_FRONT, headerWord } from "./csv-cards";
import { CARD_SIDE_MAX_LENGTH, MIN_CARDS_FOR_SAVE } from "../draft-to-lesson";
import type { LessonCardDraft } from "../lesson-draft";

/** What a table column holds. */
export type ColumnRole =
  "front" | "back" | "example" | "image" | "notes" | "ignore";

/** The roles a column can take, in the order the mapping offers them and
 *  the order a table without a header is read in. */
export const COLUMN_ROLES: readonly ColumnRole[] = [
  "front",
  "back",
  "example",
  "image",
  "notes",
  "ignore",
];

/** Most cards in one imported lesson: two matching groups of five, so
 *  every card is in at least one exercise. */
const MAX_CARDS_PER_LESSON = 10;

/** ``Card.notes`` and ``Exercise.sentence`` caps of the lesson schema. */
export const NOTES_MAX_LENGTH = 2000;
export const EXAMPLE_MAX_LENGTH = 1000;

/** Header names per role beyond front and back: the ``example_label``,
 *  ``image_label`` and ``notes_label`` base words of every UI catalog,
 *  lower case. */
const HEADER_WORDS: Readonly<Record<string, ReadonlySet<string>>> = {
  front: HEADER_FRONT,
  back: HEADER_BACK,
  example: new Set([
    "example",
    "example sentence",
    "beispiel",
    "beispielsatz",
    "παράδειγμα",
    "παράδειγμα πρότασης",
    "ejemplo",
    "frase de ejemplo",
    "exemple",
    "phrase d'exemple",
    "उदाहरण",
    "उदाहरण वाक्य",
    "contoh",
    "kalimat contoh",
    "例文",
    "예문",
    "exemplo",
    "frase de exemplo",
    "örnek",
    "örnek cümle",
  ]),
  image: new Set([
    "image",
    "picture",
    "bild",
    "εικόνα",
    "imagen",
    "छवि",
    "gambar",
    "画像",
    "이미지",
    "imagem",
    "görsel",
  ]),
  notes: new Set([
    "notes",
    "note",
    "notizen",
    "notiz",
    "σημειώσεις",
    "notas",
    "नोट्स",
    "catatan",
    "メモ",
    "메모",
    "notlar",
  ]),
};

/** The role a header cell names, or ``null`` for an unknown name. */
function roleOfHeader(cell: string): ColumnRole | null {
  const word = headerWord(cell);
  const match = Object.entries(HEADER_WORDS).find(([, words]) =>
    words.has(word),
  );
  return match ? (match[0] as ColumnRole) : null;
}

/** The proposed reading of a table. */
export interface DetectedColumns {
  /** Whether the first row names the columns. */
  hasHeader: boolean;
  /** One role per column. */
  roles: ColumnRole[];
}

/**
 * Propose the column roles. Two known names in the first row make it a
 * header and assign the columns it names, the others are ignored; without
 * them the columns are read as front, back, example, image, notes.
 */
export function detectColumns(rows: readonly string[][]): DetectedColumns {
  const width = Math.max(0, ...rows.map((row) => row.length));
  const columns = Array.from({ length: width }, (_, i) => i);
  const named = columns.map((i) => roleOfHeader(rows[0]?.[i] ?? ""));
  if (named.filter((role) => role !== null).length < 2) {
    return {
      hasHeader: false,
      roles: columns.map((i) => COLUMN_ROLES[i] ?? "ignore"),
    };
  }
  const roles = named.map((role, i) =>
    role !== null && named.indexOf(role) === i ? role : "ignore",
  );
  return { hasHeader: true, roles };
}

/** Give column ``index`` the role; a role belongs to one column, so the
 *  column that had it is ignored from then on. */
export function assignRole(
  roles: readonly ColumnRole[],
  index: number,
  role: ColumnRole,
): ColumnRole[] {
  return roles.map((current, i) => {
    if (i === index) return role;
    return current === role ? "ignore" : current;
  });
}

/** The cards a table yields, and what did not make it. */
export interface TableCards {
  cards: LessonCardDraft[];
  /** Rows without a front or back, or with a text over the schema's cap. */
  skippedRows: number;
  /** Rows that repeat an earlier front; their back joins that card. */
  mergedRows: number;
  /** File names from the image column without a picked image. */
  missingImages: string[];
}

/** Add a repeated front's row to the card that has the front. */
function mergeInto(card: LessonCardDraft, repeat: LessonCardDraft): void {
  const answers = [card.back, ...(card.altAnswers ?? [])];
  if (!answers.includes(repeat.back))
    card.altAnswers = [...answers.slice(1), repeat.back];
  card.notes ||= repeat.notes;
  card.example ||= repeat.example;
  card.image ||= repeat.image;
}

/**
 * Cards by their front, for sources where a front can repeat: a matching
 * exercise needs distinct terms (compared without case), so a repeated
 * front becomes one card. The further backs are accepted answers of the
 * first card, and its empty fields are filled.
 *
 * @example
 * const deck = distinctFronts();
 * deck.add(card) || merged++;
 * deck.cards;
 */
export function distinctFronts() {
  const cards: LessonCardDraft[] = [];
  const byFront = new Map<string, LessonCardDraft>();
  return {
    cards,
    /** Add the card; ``false`` when it joined an earlier card instead. */
    add(card: LessonCardDraft): boolean {
      const earlier = byFront.get(card.front.toLowerCase());
      if (earlier) {
        mergeInto(earlier, card);
        return false;
      }
      byFront.set(card.front.toLowerCase(), card);
      cards.push(card);
      return true;
    },
  };
}

/** The key an image is looked up by: its file name without folders, lower case. */
export function imageKey(name: string): string {
  return (name.split(/[\\/]/).pop() ?? "").trim().toLowerCase();
}

/**
 * Read data rows (without the header) through their column roles.
 *
 * Rows with the same front become one card, because a matching exercise
 * needs distinct terms (compared without case): the further backs are
 * accepted answers of the first, and its empty fields are filled.
 *
 * An example with a literal ``___`` is left out: the cloze generator uses
 * it as the blank marker, and a second one makes the exercise invalid.
 *
 * @param rows - The data rows.
 * @param roles - One role per column.
 * @param images - Data URIs of the picked images by {@link imageKey}.
 */
export function rowsToCards(
  rows: readonly string[][],
  roles: readonly ColumnRole[],
  images: ReadonlyMap<string, string> = new Map(),
): TableCards {
  const deck = distinctFronts();
  const result: TableCards = {
    cards: deck.cards,
    skippedRows: 0,
    mergedRows: 0,
    missingImages: [],
  };
  const missing = new Set<string>();
  for (const row of rows) {
    const cell = (role: ColumnRole) => row[roles.indexOf(role)] ?? "";
    const [front, back, notes, example] = [
      cell("front"),
      cell("back"),
      cell("notes"),
      cell("example"),
    ];
    const tooLong =
      front.length > CARD_SIDE_MAX_LENGTH ||
      back.length > CARD_SIDE_MAX_LENGTH ||
      notes.length > NOTES_MAX_LENGTH ||
      example.length > EXAMPLE_MAX_LENGTH;
    if (!front || !back || tooLong) {
      result.skippedRows += 1;
      continue;
    }
    const imageName = cell("image");
    const image = images.get(imageKey(imageName)) ?? "";
    if (imageName && !image) missing.add(imageName);
    const card: LessonCardDraft = {
      id: `card-${result.cards.length + 1}`,
      front,
      back,
      notes,
      example: example.includes("___") ? "" : example,
      image,
      altAnswers: [],
    };
    if (!deck.add(card)) result.mergedRows += 1;
  }
  result.missingImages = [...missing];
  return result;
}

/** Whether a table has enough cards for a lesson. */
export function enoughCards(cards: readonly LessonCardDraft[]): boolean {
  return cards.length >= MIN_CARDS_FOR_SAVE;
}

/**
 * Split the cards into lessons of at most ten, in table order and as even
 * as possible, so the last lesson is never a remainder of one or two cards.
 */
export function chunkCards(
  cards: readonly LessonCardDraft[],
): LessonCardDraft[][] {
  const lessons = Math.ceil(cards.length / MAX_CARDS_PER_LESSON);
  return Array.from({ length: lessons }, (_, i) =>
    cards.slice(
      Math.floor((i * cards.length) / lessons),
      Math.floor(((i + 1) * cards.length) / lessons),
    ),
  );
}

/**
 * Decode a table file. A CSV that Excel saves on Windows is often not
 * UTF-8: bytes that are invalid as UTF-8 are read as Windows-1252, and a
 * UTF-16 byte order mark ("Unicode text") is honoured.
 */
export function decodeTableFile(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff)
    return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
