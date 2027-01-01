/**
 * The pictures of an Anki deck as card images (#4253). The scaling itself
 * (``card-image``) has its own suite; here it is a fake that records which
 * files it was given.
 */

import { describe, expect, it, vi } from "vitest";

import { readDeckImages } from "./deck-images";

const bytes = new Uint8Array([1, 2, 3]);

function deckOf(media: Record<string, Uint8Array<ArrayBuffer> | null>) {
  return { readMedia: vi.fn(async (name: string) => media[name] ?? null) };
}

/** A card image whose data URI names its file. */
const toCardImage = vi.fn(
  async (file: File) => `data:${file.type};${file.name}`,
);

describe("readDeckImages", () => {
  it("returns a card image for every named picture, with its type", async () => {
    const deck = deckOf({ "a.png": bytes, "b.JPG": bytes, "c.webp": bytes });
    const images = await readDeckImages(deck, ["a.png", "b.JPG", "c.webp"], {
      toCardImage,
    });
    expect([...images]).toEqual([
      ["a.png", "data:image/png;a.png"],
      ["b.JPG", "data:image/jpeg;b.JPG"],
      ["c.webp", "data:image/webp;c.webp"],
    ]);
  });

  it.each(["clip.mp3", "drawing.svg", "noextension", "photo.gif"])(
    "does not read %s, which is no picture the app stores",
    async (name) => {
      const deck = deckOf({ [name]: bytes });
      const images = await readDeckImages(deck, [name], { toCardImage });
      expect(images.size).toBe(0);
      expect(deck.readMedia).not.toHaveBeenCalled();
    },
  );

  it("leaves out a picture the package does not hold", async () => {
    const images = await readDeckImages(deckOf({}), ["gone.png"], {
      toCardImage,
    });
    expect(images.size).toBe(0);
  });

  it("leaves out a picture that cannot be read and goes on", async () => {
    const deck = deckOf({ "broken.png": bytes, "fine.png": bytes });
    const images = await readDeckImages(deck, ["broken.png", "fine.png"], {
      toCardImage: async (file) => {
        if (file.name === "broken.png") throw new Error("decode failed");
        return "data:image/png;fine";
      },
    });
    expect([...images.keys()]).toEqual(["fine.png"]);
  });

  it("stops taking pictures once they fill the limit", async () => {
    const deck = deckOf({ "1.png": bytes, "2.png": bytes, "3.png": bytes });
    const images = await readDeckImages(deck, ["1.png", "2.png", "3.png"], {
      toCardImage: async () => "x".repeat(40),
      maxBytes: 100,
    });
    expect([...images.keys()]).toEqual(["1.png", "2.png"]);
  });
});
