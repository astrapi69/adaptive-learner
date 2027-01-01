/**
 * Read an Anki deck package (``.apkg``) in the legacy format (#4253).
 *
 * A package is a ZIP. Which file holds the deck depends on the format
 * (``rslib/src/import_export/package/meta.rs`` in ankitects/anki, and the
 * packages Anki 26.11 writes, measured 2027-01-01):
 *
 * | File | Format | Read here |
 * |---|---|---|
 * | ``collection.anki21b`` | current: compressed (zstd), schema 18 | no, refused |
 * | ``collection.anki21`` | legacy, schema 11 | yes |
 * | ``collection.anki2`` | legacy, schema 11 | yes, when it is the only one |
 *
 * The order matters: Anki puts a placeholder ``collection.anki2`` into
 * every package it writes, with the one note "Please update to the latest
 * Anki version". Reading that file from a current-format package would
 * import that note as the deck, so the current format is recognised first
 * and refused; Anki's export dialog offers the legacy format as "Support
 * older Anki versions".
 *
 * Media sit in the ZIP under numbers; the entry ``media`` maps each number
 * to its file name (JSON in the legacy format).
 *
 * A deck is a file from somewhere else, so every size is bounded
 * ({@link APKG_LIMITS}): the file before it is read, the collection and each
 * media file while they are unpacked, since a ZIP entry can unpack to far
 * more than its packed size.
 *
 * @example
 * const deck = await readApkg(file);
 * deck.notes[0].fields; // ["hola", "hallo"]
 * const png = await deck.readMedia("casa.png");
 */

import type JSZip from "jszip";
import type { Database as SqlJsDatabase, SqlJsStatic } from "sql.js";

import { ANKI_FIELD_SEPARATOR } from "./apkg-schema";
import { loadSqlJs } from "./sql-js";

/** Why a file could not be read as a deck. */
export type AnkiPackageProblem =
  /** Not a ZIP, or a ZIP without a collection. */
  | "not_a_package"
  /** Anki's current format; the legacy export is needed. */
  | "current_format"
  /** A collection that is damaged or not in the schema read here. */
  | "unreadable"
  /** The file or its collection is larger than {@link APKG_LIMITS} allows. */
  | "too_large";

/** Thrown by {@link readApkg}; ``problem`` says which hint the user needs. */
export class AnkiPackageError extends Error {
  readonly problem: AnkiPackageProblem;

  constructor(problem: AnkiPackageProblem, detail: string) {
    super(`Anki package ${problem}: ${detail}`);
    this.name = "AnkiPackageError";
    this.problem = problem;
  }
}

/** A note type: the fields of its notes, whether they are cloze notes, and
 *  the first card's two sides, which say which field is shown where. */
export interface AnkiNoteType {
  name: string;
  cloze: boolean;
  /** The field names in field order. */
  fieldNames: string[];
  /** The first card's question side, with ``{{Field}}`` references. */
  questionTemplate: string;
  /** The first card's answer side. */
  answerTemplate: string;
}

/** One note as the deck stores it; the fields still hold Anki's HTML. */
export interface AnkiNote {
  id: number;
  noteType: AnkiNoteType;
  fields: string[];
  tags: string[];
  /** The deck of the note's first card, ``""`` for a note without cards. */
  deck: string;
}

/** What a package holds. */
export interface AnkiPackage {
  /** The notes in the order they were created. */
  notes: AnkiNote[];
  /** The file names of the media. */
  mediaNames: string[];
  /** The bytes of a media file, ``null`` when the package has none by that
   *  name or the file is larger than the limit. */
  readMedia: (name: string) => Promise<Uint8Array<ArrayBuffer> | null>;
}

/** How large a package and its parts may be, in bytes. */
export interface ApkgLimits {
  /** The ``.apkg`` file. */
  file: number;
  /** The unpacked collection. */
  collection: number;
  /** One unpacked media file. */
  media: number;
}

const MIB = 1024 * 1024;

/** The limits in the app. The file limit is the server's request limit,
 *  which the saved set has to fit under. */
export const APKG_LIMITS: ApkgLimits = {
  file: 50 * MIB,
  collection: 100 * MIB,
  media: 20 * MIB,
};

/** What {@link readApkg} can be given besides the file. */
export interface ReadApkgOptions {
  /** The SQLite engine; tests pass their own. */
  loadSql?: () => Promise<SqlJsStatic>;
  /** The size limits; tests pass small ones. */
  limits?: ApkgLimits;
}

const CURRENT_COLLECTION = "collection.anki21b";
const LEGACY_COLLECTIONS = ["collection.anki21", "collection.anki2"] as const;
const MEDIA_MAP = "media";

/** ``col.models``: note types by id. */
type ModelsJson = Record<
  string,
  {
    name?: string;
    type?: number;
    flds?: { name?: string; ord?: number }[];
    tmpls?: { ord?: number; qfmt?: string; afmt?: string }[];
  }
>;
/** ``col.decks``: decks by id. */
type DecksJson = Record<string, { name?: string }>;

const UNKNOWN_NOTE_TYPE: AnkiNoteType = {
  name: "",
  cloze: false,
  fieldNames: [],
  questionTemplate: "",
  answerTemplate: "",
};

const byOrd = (a: { ord?: number }, b: { ord?: number }) =>
  (a.ord ?? 0) - (b.ord ?? 0);

function noteTypesOf(models: ModelsJson): Map<string, AnkiNoteType> {
  return new Map(
    Object.entries(models).map(([id, model]) => {
      const firstCard = [...(model.tmpls ?? [])].sort(byOrd)[0];
      return [
        id,
        {
          name: model.name ?? "",
          cloze: model.type === 1,
          fieldNames: [...(model.flds ?? [])]
            .sort(byOrd)
            .map((field) => field.name ?? ""),
          questionTemplate: firstCard?.qfmt ?? "",
          answerTemplate: firstCard?.afmt ?? "",
        },
      ];
    }),
  );
}

const NOTES_QUERY = `
  SELECT n.id, n.mid, n.tags, n.flds,
         (SELECT c.did FROM cards c WHERE c.nid = n.id ORDER BY c.ord LIMIT 1)
  FROM notes n
  ORDER BY n.id`;

/** Read the notes of an opened collection. Throws what SQLite or the JSON
 *  parser throws; the caller turns that into ``unreadable``. */
function readNotes(db: SqlJsDatabase): AnkiNote[] {
  const [col] = db.exec("SELECT models, decks FROM col");
  const [models, decks] = col.values[0] as [string, string];
  const noteTypes = noteTypesOf(JSON.parse(models) as ModelsJson);
  if (noteTypes.size === 0) throw new Error("the collection has no note types");
  const deckNames = JSON.parse(decks) as DecksJson;
  const [rows] = db.exec(NOTES_QUERY);
  return (rows?.values ?? []).map((row) => {
    const [id, noteTypeId, tags, fields, deckId] = row as [
      number,
      number,
      string,
      string,
      number | null,
    ];
    return {
      id,
      noteType: noteTypes.get(String(noteTypeId)) ?? UNKNOWN_NOTE_TYPE,
      fields: fields.split(ANKI_FIELD_SEPARATOR),
      tags: tags.split(" ").filter(Boolean),
      deck: deckId === null ? "" : (deckNames[String(deckId)]?.name ?? ""),
    };
  });
}

/** The media names of a legacy package by their ZIP entry; a missing or
 *  damaged map means a deck without media, not a broken deck. */
function mediaEntries(mapJson: string | null): Map<string, string> {
  if (mapJson === null) return new Map();
  try {
    const map = JSON.parse(mapJson) as Record<string, unknown>;
    return new Map(
      Object.entries(map).flatMap(([entry, name]) =>
        typeof name === "string" ? [[name, entry] as const] : [],
      ),
    );
  } catch {
    return new Map();
  }
}

/** ``internalStream`` is documented API of a ZIP entry (JSZip, "ZipObject
 *  API, internalStream(type)") that the typings of 3.10 leave out. */
type StreamableEntry = JSZip.JSZipObject & {
  internalStream: (type: "uint8array") => JSZip.JSZipStreamHelper<Uint8Array>;
};

/**
 * Unpack a ZIP entry, giving up as soon as it yields more than ``maxBytes``.
 * The size the ZIP declares for an entry is not trusted; the bytes are
 * counted as they come.
 *
 * @returns The bytes, ``null`` when the entry is larger than ``maxBytes``.
 */
function unpack(
  entry: JSZip.JSZipObject,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer> | null> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let size = 0;
    const stream = (entry as StreamableEntry).internalStream("uint8array");
    stream
      .on("data", (chunk) => {
        size += chunk.length;
        if (size > maxBytes) {
          stream.pause();
          resolve(null);
        } else {
          chunks.push(chunk);
        }
      })
      .on("error", reject)
      .on("end", () => {
        const bytes = new Uint8Array(size);
        let offset = 0;
        for (const chunk of chunks) {
          bytes.set(chunk, offset);
          offset += chunk.length;
        }
        resolve(bytes);
      })
      .resume();
  });
}

/** Open the collection and read its notes; the database is closed again. */
function notesOf(SQL: SqlJsStatic, collection: Uint8Array): AnkiNote[] {
  try {
    const db = new SQL.Database(collection);
    try {
      return readNotes(db);
    } finally {
      db.close();
    }
  } catch (error) {
    throw new AnkiPackageError("unreadable", String(error));
  }
}

/**
 * Read a deck package.
 *
 * @param file - The ``.apkg`` file.
 * @returns The notes and access to the media.
 * @throws AnkiPackageError with the problem the user is told about.
 */
export async function readApkg(
  file: Blob,
  { loadSql = loadSqlJs, limits = APKG_LIMITS }: ReadApkgOptions = {},
): Promise<AnkiPackage> {
  if (file.size > limits.file)
    throw new AnkiPackageError("too_large", `the file has ${file.size} bytes`);
  const JSZipModule = (await import("jszip")).default;
  const zip = await JSZipModule.loadAsync(
    new Uint8Array(await file.arrayBuffer()),
  ).catch((error: unknown) => {
    throw new AnkiPackageError("not_a_package", String(error));
  });
  if (zip.file(CURRENT_COLLECTION) !== null)
    throw new AnkiPackageError("current_format", CURRENT_COLLECTION);
  const entry = LEGACY_COLLECTIONS.map((name) => zip.file(name)).find(
    (found) => found !== null,
  );
  if (!entry)
    throw new AnkiPackageError("not_a_package", "no collection in the ZIP");

  const collection = await unpack(entry, limits.collection).catch(
    (error: unknown) => {
      throw new AnkiPackageError("unreadable", String(error));
    },
  );
  if (collection === null)
    throw new AnkiPackageError("too_large", `${entry.name} unpacked`);
  const notes = notesOf(await loadSql(), collection);

  const mapEntry = zip.file(MEDIA_MAP);
  const mapJson = mapEntry
    ? await unpack(mapEntry, limits.media).catch(() => null)
    : null;
  const media = mediaEntries(
    mapJson === null ? null : new TextDecoder().decode(mapJson),
  );
  return {
    notes,
    mediaNames: [...media.keys()],
    readMedia: async (name) => {
      const number = media.get(name);
      const found = number === undefined ? null : zip.file(number);
      return found ? unpack(found, limits.media).catch(() => null) : null;
    },
  };
}
