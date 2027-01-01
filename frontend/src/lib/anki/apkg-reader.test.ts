/**
 * Reading an Anki deck package (#4253), against packages Anki 26.11 wrote
 * (``e2e/fixtures/import-anki``, described in ``e2e/fixtures/README.md``):
 * the legacy export is read, the current format is recognised and refused,
 * and every size is bounded.
 */

import JSZip from "jszip";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  ankiFixture,
  ankiFixtureBytes,
  loadTestSql,
  type AnkiFixtureName,
} from "../../test/anki-fixtures";
import {
  AnkiPackageError,
  APKG_LIMITS,
  readApkg,
  type AnkiPackage,
  type AnkiPackageProblem,
  type ReadApkgOptions,
} from "./apkg-reader";

const withSql: ReadApkgOptions = { loadSql: loadTestSql };

/** The problem a file is refused with, ``"none"`` when it is read. */
async function problemOf(
  file: Blob,
  options: ReadApkgOptions = withSql,
): Promise<AnkiPackageProblem | "none"> {
  try {
    await readApkg(file, options);
    return "none";
  } catch (error) {
    if (error instanceof AnkiPackageError) return error.problem;
    throw error;
  }
}

/** A ZIP of the given entries as the file the user chooses. */
async function zipOf(
  entries: Record<string, string | Uint8Array>,
): Promise<File> {
  const zip = new JSZip();
  for (const [name, content] of Object.entries(entries))
    zip.file(name, content);
  return new File([await zip.generateAsync({ type: "arraybuffer" })], "x.apkg");
}

/** The unpacked entries of a fixture, to build variants from. */
async function entriesOf(
  name: AnkiFixtureName,
): Promise<Record<string, Uint8Array>> {
  const zip = await JSZip.loadAsync(ankiFixtureBytes(name));
  const entries: Record<string, Uint8Array> = {};
  for (const entry of Object.values(zip.files))
    entries[entry.name] = await entry.async("uint8array");
  return entries;
}

describe("readApkg on a legacy export", () => {
  let deck: AnkiPackage;
  beforeAll(async () => {
    deck = await readApkg(ankiFixture("legacy.apkg"), withSql);
  });

  it("reads every note, in the order they were created", () => {
    expect(deck.notes).toHaveLength(13);
    expect(deck.notes.map((note) => note.fields[0]).slice(0, 3)).toEqual([
      "hola",
      "<b>gracias</b>",
      "la casa<br>(sustantivo)",
    ]);
  });

  it("reads the real collection, not the placeholder beside it", () => {
    const text = deck.notes.flatMap((note) => note.fields).join(" ");
    expect(text).not.toContain("Please update to the latest Anki version");
  });

  it("keeps a field's HTML, its tags and its deck as stored", () => {
    const greeting = deck.notes[3];
    expect(greeting.fields).toEqual([
      "buenos d&iacute;as",
      "guten&nbsp;Morgen [sound:hola.mp3]",
    ]);
    expect(greeting.tags).toEqual(["mañana", "saludo"]);
    expect(greeting.deck).toBe("Spanisch Grundwortschatz::Lektion 1");
    expect(deck.notes[1].tags).toEqual([]);
  });

  it("names each note's type with its fields and first card", () => {
    const types = new Map(
      deck.notes.map((note) => [note.noteType.name, note.noteType]),
    );
    expect([...types.keys()]).toEqual([
      "Basic",
      "Basic (and reversed card)",
      "Cloze",
      "Basic (optional reversed card)",
      "Vocabulary",
    ]);
    expect(types.get("Basic")).toMatchObject({
      cloze: false,
      fieldNames: ["Front", "Back"],
      questionTemplate: "{{Front}}",
    });
    expect(types.get("Basic")?.answerTemplate).toContain("{{Back}}");
    expect(types.get("Cloze")).toMatchObject({
      cloze: true,
      fieldNames: ["Text", "Back Extra"],
      questionTemplate: "{{cloze:Text}}",
    });
    expect(types.get("Vocabulary")).toMatchObject({
      cloze: false,
      fieldNames: ["Nr", "Word", "Meaning", "Example"],
      questionTemplate: "{{Word}}",
      answerTemplate: "{{FrontSide}}<hr id=answer>{{Meaning}}<br>{{Example}}",
    });
  });

  it("puts a cloze note into the deck of its first card", () => {
    const cloze = deck.notes.find((note) => note.noteType.cloze);
    expect(cloze?.deck).toBe("Spanisch Grundwortschatz");
  });

  it("gives the media by their file names", async () => {
    expect([...deck.mediaNames].sort()).toEqual(["casa.png", "hola.mp3"]);
    const picture = await deck.readMedia("casa.png");
    expect([...(picture ?? [])].slice(0, 4)).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(picture).toHaveLength(73);
    expect(await deck.readMedia("missing.png")).toBeNull();
  });
});

describe("readApkg on other packages", () => {
  it("reads a legacy export without media", async () => {
    const deck = await readApkg(ankiFixture("legacy-no-media.apkg"), withSql);
    expect(deck.notes).toHaveLength(13);
    expect(deck.mediaNames).toEqual([]);
    expect(await deck.readMedia("casa.png")).toBeNull();
  });

  it("reads a package that holds collection.anki2 only", async () => {
    const { "collection.anki21": collection } = await entriesOf("legacy.apkg");
    const deck = await readApkg(
      await zipOf({ "collection.anki2": collection }),
      withSql,
    );
    expect(deck.notes).toHaveLength(13);
    expect(deck.mediaNames).toEqual([]);
  });

  it("leaves out a media entry whose name is not text", async () => {
    const entries = await entriesOf("legacy.apkg");
    const deck = await readApkg(
      await zipOf({ ...entries, media: '{"0": 5, "1": "casa.png"}' }),
      withSql,
    );
    expect(deck.mediaNames).toEqual(["casa.png"]);
  });

  it("reads a deck whose media map is damaged as a deck without media", async () => {
    const entries = await entriesOf("legacy.apkg");
    const deck = await readApkg(
      await zipOf({ ...entries, media: "not json" }),
      withSql,
    );
    expect(deck.notes).toHaveLength(13);
    expect(deck.mediaNames).toEqual([]);
  });
});

describe("readApkg refuses", () => {
  it("the current format, although it holds a collection.anki2", async () => {
    const entries = await entriesOf("current.apkg");
    expect(Object.keys(entries)).toContain("collection.anki2");
    expect(await problemOf(ankiFixture("current.apkg"))).toBe("current_format");
  });

  it.each<[string, () => Promise<Blob>, AnkiPackageProblem]>([
    ["a file that is no ZIP", async () => new Blob(["hola"]), "not_a_package"],
    [
      "a ZIP without a collection",
      () => zipOf({ "readme.txt": "hola" }),
      "not_a_package",
    ],
    [
      "a collection that is no database",
      () => zipOf({ "collection.anki21": "not a database" }),
      "unreadable",
    ],
  ])("%s", async (_case, file, problem) => {
    expect(await problemOf(await file())).toBe(problem);
  });

  it("a file over the limit without reading it", async () => {
    const arrayBuffer = vi.fn();
    const huge = { size: APKG_LIMITS.file + 1, arrayBuffer } as unknown as Blob;
    expect(await problemOf(huge)).toBe("too_large");
    expect(arrayBuffer).not.toHaveBeenCalled();
  });

  it("a collection that unpacks to more than the limit", async () => {
    const limits = { ...APKG_LIMITS, collection: 1024 };
    expect(
      await problemOf(ankiFixture("legacy.apkg"), { ...withSql, limits }),
    ).toBe("too_large");
  });

  it("a media file over the limit, and only that one", async () => {
    // The media map has 31 bytes, the recording 24, the picture 73.
    const deck = await readApkg(ankiFixture("legacy.apkg"), {
      ...withSql,
      limits: { ...APKG_LIMITS, media: 50 },
    });
    expect(await deck.readMedia("casa.png")).toBeNull();
    expect(await deck.readMedia("hola.mp3")).toHaveLength(24);
  });
});
