/**
 * The pictures of an Anki deck as card images (#4253).
 *
 * A card image is stored inside its lesson as a small data URI
 * (``card-image``: at most 512 px and 150 kB), so a deck's pictures are
 * scaled down like a picture the user picks by hand. A picture that is
 * missing from the package, of a type the app does not store, or not
 * readable as a picture is left out; the import names how many cards stay
 * without one. So is every picture past {@link DECK_IMAGES_MAX_BYTES}: the
 * saved set has to fit into one request.
 *
 * @example
 * const images = await readDeckImages(deck, imageNamesOf(deck.notes));
 * const {cards} = notesToCards(deck.notes, images);
 */

import {
  ACCEPTED_CARD_IMAGE_TYPES,
  processCardImageFile,
} from "../content/lesson/card-image";
import type { AnkiPackage } from "./apkg-reader";

/** All card images of one import together, as stored. */
const DECK_IMAGES_MAX_BYTES = 30 * 1024 * 1024;

const TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** The MIME type of a picture the app stores, ``""`` for any other file. */
function imageTypeOf(name: string): string {
  const type = TYPE_BY_EXTENSION[name.split(".").pop()?.toLowerCase() ?? ""];
  return type && ACCEPTED_CARD_IMAGE_TYPES.includes(type) ? type : "";
}

/** What {@link readDeckImages} needs besides the deck. */
export interface ReadDeckImagesOptions {
  /** Turns a picture file into a stored card image; tests pass their own. */
  toCardImage?: (file: File) => Promise<string>;
  /** The limit of all images together; tests pass a small one. */
  maxBytes?: number;
}

/**
 * Read the named pictures of a deck as card images.
 *
 * @param deck - The opened package.
 * @param names - The picture file names the cards use.
 * @returns The data URIs by file name; a picture left out has no entry.
 */
export async function readDeckImages(
  deck: Pick<AnkiPackage, "readMedia">,
  names: readonly string[],
  {
    toCardImage = processCardImageFile,
    maxBytes = DECK_IMAGES_MAX_BYTES,
  }: ReadDeckImagesOptions = {},
): Promise<Map<string, string>> {
  const images = new Map<string, string>();
  let stored = 0;
  for (const name of names) {
    const type = imageTypeOf(name);
    const bytes = type ? await deck.readMedia(name) : null;
    if (bytes === null) continue;
    try {
      const image = await toCardImage(new File([bytes], name, { type }));
      if (stored + image.length > maxBytes) break;
      stored += image.length;
      images.set(name, image);
    } catch {
      // Not readable as a picture: the card stays without one, and the
      // import's summary counts it among the missing images.
    }
  }
  return images;
}
