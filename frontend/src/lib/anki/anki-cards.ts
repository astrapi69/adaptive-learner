/**
 * From Anki notes to lesson cards (#4253).
 *
 * **Which field is the front.** A note type names its fields freely and in
 * any order; its first card's templates say which are shown. The front is
 * the first field the question side references (``{{Word}}``), the back the
 * first field only the answer side references. Further referenced fields
 * become the example (a sentence that holds the front once, so the cloze
 * generator can blank it) or the notes. A field no side references, such as
 * a running number or the stock "Add Reverse" switch, is left out. A note
 * type without readable templates is read as front, back, rest.
 *
 * **Cloze notes.** ``La capital es {{c1::Madrid}}.`` becomes one card per
 * gap: the front is the hidden text, the example the whole sentence, the
 * back the sentence with ``[...]`` in the gap. The example is what the
 * exercise generator turns into a cloze exercise. A hint
 * (``{{c1::Madrid::ciudad}}``) and the note's extra field go to the notes.
 *
 * **Field text.** Fields hold HTML. It is parsed, never inserted: only the
 * text is taken, ``<script>`` and ``<style>`` are dropped, a ``[sound:...]``
 * reference is removed, and the first ``<img>`` names the card's image.
 *
 * @example
 * const names = imageNamesOf(deck.notes);
 * const {cards, clozeCards, skipped} = notesToCards(deck.notes, images);
 */

import { CARD_SIDE_MAX_LENGTH } from "../content/lesson/draft-to-lesson";
import type { LessonCardDraft } from "../content/lesson/lesson-draft";
import {
  distinctFronts,
  EXAMPLE_MAX_LENGTH,
  NOTES_MAX_LENGTH,
} from "../content/lesson/table/table-import";
import { blankExample } from "../exercises";
import type { AnkiNote, AnkiNoteType } from "./apkg-reader";

/** The lesson cards of a deck, and what did not make it. */
export interface AnkiDeckCards {
  /** The cards of front/back notes. */
  cards: LessonCardDraft[];
  /** One card per gap of the cloze notes; ``example`` is the sentence. */
  clozeCards: LessonCardDraft[];
  /** Notes left out, by reason. */
  skipped: {
    /** No text on the front or the back. */
    empty: number;
    /** A side longer than a card side may be. */
    tooLong: number;
    /** A cloze note no gap of which can be asked (image occlusion,
     *  nested gaps, a gap text that occurs twice in its sentence). */
    unsupported: number;
  };
  /** Notes that repeat an earlier front; their back joined that card. */
  mergedNotes: number;
  /** Notes with a sound reference, which is not imported. */
  soundNotes: number;
  /** Image names without a picture in ``images``. */
  missingImages: string[];
}

const SOUND = /\[sound:[^\]]*\]/g;
/** Tags that end a line or a cell; a space keeps their words apart. */
const BREAKING_TAG = /<(?:br|div|p|li|tr|td|th|h[1-6])\b/gi;

interface FieldContent {
  text: string;
  /** The ``src`` of the first image, ``""`` without one. */
  image: string;
  sound: boolean;
}

/** The text, first image and sound flag of one field. */
function readField(html: string): FieldContent {
  const sound = html.search(SOUND) !== -1;
  const spaced = html.replace(SOUND, " ").replace(BREAKING_TAG, " $&");
  const doc = new DOMParser().parseFromString(spaced, "text/html");
  doc.querySelectorAll("script, style").forEach((node) => node.remove());
  return {
    text: (doc.body.textContent ?? "").replace(/\s+/g, " ").trim(),
    image: doc.querySelector("img")?.getAttribute("src") ?? "",
    sound,
  };
}

/** A field reference in a card template: ``{{Front}}``, ``{{cloze:Text}}``.
 *  Conditionals (``{{#Field}}``, ``{{^Field}}``, ``{{/Field}}``) are not. */
const FIELD_REFERENCE = /\{\{([^#^/{}][^{}]*)\}\}/g;

/** The indices of the fields a template shows, in template order. */
function shownFields(template: string, fieldNames: readonly string[]) {
  const indices: number[] = [];
  for (const [, reference] of template.matchAll(FIELD_REFERENCE)) {
    // Filters come before the name: ``{{type:cloze:Text}}``.
    const index = fieldNames.indexOf(reference.split(":").pop()!.trim());
    if (index !== -1 && !indices.includes(index)) indices.push(index);
  }
  return indices;
}

/** Which field is the front, which the back, and which else are shown. */
interface FieldRoles {
  front: number;
  back: number;
  others: number[];
}

function fieldRoles(noteType: AnkiNoteType, fieldCount: number): FieldRoles {
  const question = shownFields(noteType.questionTemplate, noteType.fieldNames);
  const answer = shownFields(noteType.answerTemplate, noteType.fieldNames);
  const onlyAnswer = answer.filter((index) => !question.includes(index));
  if (question.length === 0 || onlyAnswer.length === 0) {
    const all = Array.from({ length: fieldCount }, (_, index) => index);
    return { front: 0, back: 1, others: all.slice(2) };
  }
  const [front, back] = [question[0], onlyAnswer[0]];
  return {
    front,
    back,
    others: [...question, ...onlyAnswer].filter(
      (index) => index !== front && index !== back,
    ),
  };
}

/** Whether the generator can build a cloze from this sentence and front. */
function isExampleFor(text: string, front: string): boolean {
  return (
    text.length <= EXAMPLE_MAX_LENGTH &&
    !text.includes("___") &&
    text.includes(" ") &&
    blankExample(text, front) !== null
  );
}

/** The image name of a note: the first image among its shown fields. */
function imageNameOf(fields: readonly FieldContent[]): string {
  return fields.find((field) => field.image)?.image ?? "";
}

/** The shown fields of a front/back note, in the order front, back, rest. */
function shownContent(note: AnkiNote): FieldContent[] {
  const roles = fieldRoles(note.noteType, note.fields.length);
  return [roles.front, roles.back, ...roles.others].map((index) =>
    readField(note.fields[index] ?? ""),
  );
}

/** A gap of a cloze note: ``{{c1::text}}`` or ``{{c1::text::hint}}``. */
const GAP = /\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g;

/**
 * The cards of one cloze note, one per gap that can be asked. Empty when
 * none can: the note has no gap, a gap is an image occlusion or holds
 * another gap, or the sentence carries the generator's own blank marker.
 */
function clozeNoteCards(text: string, extra: string): LessonCardDraft[] {
  const gaps = [...text.matchAll(GAP)];
  const sentence = text.replace(GAP, (_gap, answer: string) => answer);
  const readable =
    gaps.length > 0 &&
    !sentence.includes("{{c") &&
    !sentence.includes("___") &&
    !sentence.includes("image-occlusion:") &&
    sentence.length <= EXAMPLE_MAX_LENGTH;
  if (!readable) return [];
  const cards: LessonCardDraft[] = [];
  for (const [, answer, hint] of gaps) {
    const front = answer.trim();
    const gapped = blankExample(sentence, front);
    const fits =
      gapped !== null &&
      front.length <= CARD_SIDE_MAX_LENGTH &&
      gapped.length <= CARD_SIDE_MAX_LENGTH;
    if (!fits || cards.some((card) => card.front === front)) continue;
    cards.push({
      id: "",
      front,
      back: gapped.replace("___", "[...]"),
      notes: [hint?.trim(), extra]
        .filter(Boolean)
        .join("\n")
        .slice(0, NOTES_MAX_LENGTH),
      example: sentence,
      image: "",
      altAnswers: [],
    });
  }
  return cards;
}

/** The text field of a cloze note and its extra text. */
function clozeContent(note: AnkiNote): { text: FieldContent; extra: string } {
  const { noteType, fields } = note;
  const shown = shownFields(noteType.questionTemplate, noteType.fieldNames);
  const textIndex = shown[0] ?? 0;
  const extras = shownFields(noteType.answerTemplate, noteType.fieldNames)
    .filter((index) => index !== textIndex)
    .map((index) => readField(fields[index] ?? "").text);
  return {
    text: readField(fields[textIndex] ?? ""),
    extra: extras.filter(Boolean).join("\n"),
  };
}

/**
 * The name a deck's set is proposed with: the top-level deck most notes sit
 * in (``Spanisch::Lektion 1`` counts for ``Spanisch``), ``""`` when no note
 * has a deck.
 */
export function deckTitleOf(notes: readonly AnkiNote[]): string {
  const counts = new Map<string, number>();
  for (const note of notes) {
    const top = note.deck.split("::")[0].trim();
    if (top) counts.set(top, (counts.get(top) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

/**
 * The image file names the notes reference, each once. Only the image a
 * card would get is named, so a deck's other media are never read.
 */
export function imageNamesOf(notes: readonly AnkiNote[]): string[] {
  const names = notes
    .filter((note) => !note.noteType.cloze)
    .map((note) => imageNameOf(shownContent(note)));
  return [...new Set(names.filter(Boolean))];
}

/**
 * Turn the notes of a deck into lesson cards.
 *
 * @param notes - The notes as {@link readApkg} returns them.
 * @param images - Data URIs of the deck's images by file name.
 */
export function notesToCards(
  notes: readonly AnkiNote[],
  images: ReadonlyMap<string, string> = new Map(),
): AnkiDeckCards {
  const deck = distinctFronts();
  const result: AnkiDeckCards = {
    cards: deck.cards,
    clozeCards: [],
    skipped: { empty: 0, tooLong: 0, unsupported: 0 },
    mergedNotes: 0,
    soundNotes: 0,
    missingImages: [],
  };
  const missing = new Set<string>();
  const nextId = () =>
    `card-${result.cards.length + result.clozeCards.length + 1}`;

  for (const note of notes) {
    if (note.noteType.cloze) {
      const { text, extra } = clozeContent(note);
      if (text.sound) result.soundNotes += 1;
      const cards = clozeNoteCards(text.text, extra);
      if (cards.length === 0) result.skipped.unsupported += 1;
      for (const card of cards)
        result.clozeCards.push({ ...card, id: nextId() });
      continue;
    }
    const shown = shownContent(note);
    if (shown.some((field) => field.sound)) result.soundNotes += 1;
    const [front, back, ...rest] = shown.map((field) => field.text);
    if (!front || !back) {
      result.skipped.empty += 1;
      continue;
    }
    if (Math.max(front.length, back.length) > CARD_SIDE_MAX_LENGTH) {
      result.skipped.tooLong += 1;
      continue;
    }
    const others = rest.filter(Boolean);
    const example = others.find((text) => isExampleFor(text, front)) ?? "";
    const imageName = imageNameOf(shown);
    const image = images.get(imageName) ?? "";
    if (imageName && !image) missing.add(imageName);
    const added = deck.add({
      id: nextId(),
      front,
      back,
      notes: others
        .filter((text) => text !== example)
        .join("\n")
        .slice(0, NOTES_MAX_LENGTH),
      example,
      image,
      altAnswers: [],
    });
    if (!added) result.mergedNotes += 1;
  }
  result.missingImages = [...missing];
  return result;
}
