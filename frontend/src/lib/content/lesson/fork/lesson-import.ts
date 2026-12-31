/**
 * Lesson import (Phase 59E / v1.42.0).
 *
 * Parses + validates a shared lesson file — a single ``.json`` lesson
 * or a content set, as ``.zip`` (manifest.yaml + lessons/) or as the
 * ``.txt`` a browser without ZIP sharing sends (#4276) — into a set
 * ready to save under "My Lessons" (origin = "imported"). The same text can
 * be pasted instead (#4370), with whatever a chat AI wrote around it. Closes the
 * sharing loop: User A exports (59D), User B imports here. No server,
 * no account, fully offline.
 *
 * Validation happens BEFORE import: a malformed file returns a
 * specific error message rather than corrupting the cache. Lessons
 * are validated with the same invariant checker the generator uses
 * (``validateGeneratedLesson``), so an imported lesson is held to the
 * exact schema the viewer expects.
 */

import type { ContentLesson } from "../../../../storage/types";
import {
  slugify,
  validateGeneratedLesson,
} from "../../analysis/analysis-to-lesson";
import { SET_TEXT_FORMAT, type SetTextFile } from "../lesson-export";
import { parseTable } from "../table/csv-cards";
import {
  parseManifest,
  resolveLanguagePair,
  type ParsedManifest,
} from "../../engine";
import { findJson } from "./pasted-json";

export interface ImportedSet {
  set_id: string;
  title: string;
  /** Legacy mirror of ``target_language`` (kept for callers that read it). */
  language: string;
  /** The language taught (#3244: read from the manifest's canonical key,
   *  the legacy ``language`` alias only as a fallback). */
  target_language: string;
  /** The language the learner already speaks; ``"en"`` when the manifest
   *  names none. */
  source_language: string;
  level: string;
  description: string | null;
  lessons: ContentLesson[];
}

/** One lesson dropped from a partial set import, with the specific
 *  reason it failed validation (surfaced to the user). */
interface SkippedLesson {
  /** File name inside the ZIP (e.g. ``lessons/02-broken.json``). */
  file: string;
  error: string;
}

/**
 * What a text that is no importable lesson looks like (#4370):
 * ``truncated`` JSON that ends too early, a ``table`` (Import table reads
 * it), running ``text`` (the Lesson Creator can have an AI write a lesson
 * from it), or ``unknown``.
 */
type ImportProblem = "truncated" | "table" | "text" | "unknown";

export interface ImportParseResult {
  ok: boolean;
  set?: ImportedSet;
  /** Set when ``ok`` is false and the cause is not a fault in the lesson. */
  problem?: ImportProblem;
  /** Specific, human-readable failure when ``ok`` is false. */
  error?: string;
  /** Non-empty on a PARTIAL set import: some lessons validated and were
   *  kept (in ``set``), these failed and were skipped. Absent when every
   *  lesson imported cleanly. */
  skipped?: SkippedLesson[];
}

/**
 * Maximum accepted import file size (5 MiB). A shared lesson JSON or a
 * content-set ZIP is small; anything larger is refused BEFORE parsing so
 * a broken or hostile file cannot exhaust memory. Guards both the ``.json``
 * and ``.zip`` paths.
 */
export const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024;

function importSetId(seed: string): string {
  const slug = slugify(seed) || "lesson";
  return `imported-${slug}`;
}

/**
 * Slug-safe set id derived from ``setId`` that does not collide with any
 * id in ``existing``. Appends ``-copy``, then ``-copy-2``, ``-copy-3`` …
 * Used by the "import as a copy" collision choice so an imported set never
 * silently overwrites an existing one.
 */
export function nextCopySetId(setId: string, existing: Set<string>): string {
  let candidate = `${setId}-copy`;
  let n = 2;
  while (existing.has(candidate)) {
    candidate = `${setId}-copy-${n}`;
    n += 1;
  }
  return candidate;
}

/**
 * Return a COPY of ``set`` with a fresh, non-colliding id and a
 * ``"{title} ({copyLabel})"`` title, for the "import as a copy" choice on
 * a name collision. The original is left untouched. ``copyLabel`` is the
 * localized word for "copy" (defaults to the English literal so pure
 * callers/tests need not pass it).
 */
export function asImportedCopy(
  set: ImportedSet,
  existing: Set<string>,
  copyLabel = "copy",
): ImportedSet {
  return {
    ...set,
    set_id: nextCopySetId(set.set_id, existing),
    title: `${set.title} (${copyLabel})`,
  };
}

/** Validate a parsed value as a ContentLesson; returns the lesson or
 *  throws with a specific message. */
function asValidLesson(value: unknown): ContentLesson {
  if (!value || typeof value !== "object") {
    throw new Error("not a lesson object");
  }
  const lesson = value as ContentLesson;
  // Throws ``generated lesson invalid: ...`` on any schema breach.
  validateGeneratedLesson(lesson);
  return lesson;
}

function isSetTextFile(value: unknown): value is Partial<SetTextFile> {
  return (value as { format?: unknown } | null)?.format === SET_TEXT_FORMAT;
}

/** Shorter than this is no text a lesson could be written from. */
const MIN_RUNNING_TEXT = 100;

/** As many rows as a lesson needs cards. */
const MIN_TABLE_ROWS = 4;

function looksLikeTable(text: string): boolean {
  const rows = parseTable(text);
  const widths = rows.map((row) => row.filter((cell) => cell.trim()).length);
  return (
    rows.length >= MIN_TABLE_ROWS &&
    Math.min(...widths) >= 2 &&
    Math.max(...widths) - Math.min(...widths) <= 1
  );
}

/** Say what a text without a readable JSON value is. */
function describeOther(text: string, error: string | null): ImportParseResult {
  if (error !== null || text.startsWith("{")) {
    return { ok: false, error: `invalid JSON: ${error ?? "not an object"}` };
  }
  const problem = looksLikeTable(text)
    ? "table"
    : text.length >= MIN_RUNNING_TEXT
      ? "text"
      : "unknown";
  return {
    ok: false,
    problem,
    error: "invalid JSON: the text is not a lesson",
  };
}

/** The lessons in a value: itself, a list of them, or ``{lessons: [...]}``. */
function lessonsIn(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  const { lessons, steps } = value as { lessons?: unknown; steps?: unknown };
  return Array.isArray(lessons) && steps === undefined ? lessons : [value];
}

/** A set around lessons that came without a manifest. */
function setOf(lessons: ContentLesson[]): ImportedSet {
  const [first] = lessons;
  // #3395: the lesson's own pair, resolved like a manifest's; a lesson
  // that names none keeps the en/en the ZIP path also falls back to.
  // The lesson schema allows ``null`` here, the engine reads absent.
  const pair = resolveLanguagePair({
    target_language: first.target_language ?? undefined,
    source_language: first.source_language ?? undefined,
  });
  const targetLanguage = pair.target || "en";
  return {
    set_id: importSetId(first.title || first.id),
    title: first.title,
    language: targetLanguage,
    target_language: targetLanguage,
    source_language: pair.source,
    level: "imported",
    description: lessons.length === 1 ? (first.description ?? null) : null,
    lessons: withUniqueIds(lessons),
  };
}

/** A lesson is stored under its id, so a repeated one gets a number. */
function withUniqueIds(lessons: ContentLesson[]): ContentLesson[] {
  const taken = new Set<string>();
  return lessons.map((lesson) => {
    let id = lesson.id;
    for (let n = 2; taken.has(id); n += 1) id = `${lesson.id}-${n}`;
    taken.add(id);
    return id === lesson.id ? lesson : { ...lesson, id };
  });
}

/** Validate each lesson; keep the valid ones and name the others. */
function sortOut(sources: LessonSource[]): {
  lessons: ContentLesson[];
  skipped: SkippedLesson[];
} {
  const lessons: ContentLesson[] = [];
  const skipped: SkippedLesson[] = [];
  for (const source of sources) {
    try {
      lessons.push(asValidLesson(source.read()));
    } catch (err) {
      skipped.push({ file: source.file, error: (err as Error).message });
    }
  }
  return { lessons, skipped };
}

/**
 * Parse a pasted or loaded text (#4370): a content set as text, one or
 * several lessons as JSON, each with or without other text around it.
 *
 * @param text - What the learner pasted, or the content of a file.
 * @returns The set to import, or what stands in its way.
 *
 * @example
 * const result = parseImportText(answerOfTheAi);
 * if (result.ok) save(result.set);
 * else if (result.problem === "table") openTableImport(answerOfTheAi);
 */
export function parseImportText(text: string): ImportParseResult {
  if (text.length > MAX_IMPORT_FILE_SIZE) return tooLarge();
  const trimmed = text.trim();
  const found = findJson(trimmed);
  const setText = found.values.find(isSetTextFile);
  if (setText) return parseTextSet(setText);
  if (found.values.length === 0) {
    return found.truncated
      ? { ok: false, problem: "truncated", error: "the JSON ends too early" }
      : describeOther(trimmed, found.error);
  }
  const { lessons, skipped } = sortOut(
    found.values.flatMap(lessonsIn).map((lesson, index) => ({
      file: (lesson as { title?: string } | null)?.title ?? `#${index + 1}`,
      read: () => lesson,
    })),
  );
  if (found.error) skipped.push({ file: "JSON", error: found.error });
  if (found.truncated) {
    skipped.push({ file: "JSON", error: "the JSON ends too early" });
  }
  if (lessons.length === 0) {
    return {
      ok: false,
      error: skipped[0]?.error ?? "the text holds no lesson",
    };
  }
  return {
    ok: true,
    set: setOf(lessons),
    skipped: skipped.length > 0 ? skipped : undefined,
  };
}

/** One lesson of a set before validation. */
interface LessonSource {
  /** Name shown when the lesson is skipped. */
  file: string;
  /** The parsed lesson; throws when its text is not JSON. */
  read: () => unknown;
}

/** Parse a content set sent as text (#4276). */
function parseTextSet(setFile: Partial<SetTextFile>): ImportParseResult {
  if (typeof setFile.manifest !== "string") {
    return { ok: false, error: "the set file has no manifest" };
  }
  const lessons = Array.isArray(setFile.lessons) ? setFile.lessons : [];
  if (lessons.length === 0) {
    return { ok: false, error: "the set file has no lessons" };
  }
  return assembleSet(
    setFile.manifest,
    lessons.map((lesson: ContentLesson | null, index) => ({
      file: `lessons/${lesson?.id ?? index + 1}.json`,
      read: () => lesson,
    })),
  );
}

/** Parse a ``.zip`` content set (manifest.yaml + lessons/*.json). */
async function parseZipSet(file: File): Promise<ImportParseResult> {
  let zip;
  try {
    const JSZipMod = (await import("jszip")).default;
    zip = await JSZipMod.loadAsync(await file.arrayBuffer());
  } catch (err) {
    return { ok: false, error: `not a valid ZIP: ${(err as Error).message}` };
  }
  const manifestFile = zip.file("manifest.yaml");
  if (!manifestFile) {
    return { ok: false, error: "ZIP is missing manifest.yaml" };
  }
  const lessonFiles = Object.keys(zip.files).filter(
    (name) => name.startsWith("lessons/") && name.endsWith(".json"),
  );
  if (lessonFiles.length === 0) {
    return { ok: false, error: "ZIP has no lessons/*.json files" };
  }
  const sources = await Promise.all(
    lessonFiles.sort().map(async (name) => {
      const text = await zip.files[name].async("string");
      return { file: name, read: (): unknown => JSON.parse(text) };
    }),
  );
  return assembleSet(await manifestFile.async("string"), sources);
}

/** Build the set from its manifest and at least one lesson, whatever
 *  file they came in. */
function assembleSet(
  manifestText: string,
  sources: LessonSource[],
): ImportParseResult {
  // #3395 - the engine's manifest parser, not a second YAML read with its
  // own shape: one deserialiser for every manifest the app reads.
  let manifest: ParsedManifest;
  try {
    manifest = parseManifest(manifestText) ?? {};
  } catch (err) {
    return {
      ok: false,
      error: `invalid manifest.yaml: ${(err as Error).message}`,
    };
  }
  const setMeta = manifest.sets?.[0];
  if (!setMeta) {
    return { ok: false, error: "manifest.yaml has no sets" };
  }

  // Partial import (#1672): keep the lessons that validate, collect the
  // ones that don't with a specific reason. A set with SOME valid lessons
  // imports the valid ones + reports the skipped; a set with NONE fails.
  const { lessons, skipped } = sortOut(sources);
  if (lessons.length === 0) {
    return {
      ok: false,
      error: `no valid lessons (${skipped.length} invalid); first: ${skipped[0].error}`,
    };
  }

  const title = setMeta.title || manifest.name || "Imported set";
  // #3244: the canonical pair first, the pre-v1.2 ``language`` alias as a
  // fallback - the same resolution the engine applies to every manifest.
  const pair = resolveLanguagePair(setMeta);
  const targetLanguage = pair.target || "en";
  return {
    ok: true,
    set: {
      set_id: importSetId(setMeta.id || title),
      title,
      language: targetLanguage,
      target_language: targetLanguage,
      source_language: pair.source,
      level: setMeta.level || "imported",
      description: setMeta.description ?? manifest.description ?? null,
      lessons,
    },
    skipped: skipped.length > 0 ? skipped : undefined,
  };
}

function tooLarge(): ImportParseResult {
  const maxMiB = Math.round(MAX_IMPORT_FILE_SIZE / (1024 * 1024));
  return { ok: false, error: `file too large (max ${maxMiB} MiB)` };
}

/** Parse + validate an import file by extension. Refuses an oversized file
 *  before parsing (memory-safety guard, #1672). */
export async function parseImportFile(file: File): Promise<ImportParseResult> {
  if (file.size > MAX_IMPORT_FILE_SIZE) return tooLarge();
  const name = file.name.toLowerCase();
  if (name.endsWith(".zip")) return parseZipSet(file);
  if (name.endsWith(".json") || name.endsWith(".txt"))
    return parseImportText(await file.text());
  return {
    ok: false,
    error: "unsupported file type (expected .json, .zip or .txt)",
  };
}
