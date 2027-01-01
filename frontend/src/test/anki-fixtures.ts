/**
 * The Anki packages the import tests read, and the SQLite engine to read
 * them with (#4253). The packages are written by Anki's own exporter
 * (``scripts/make_anki_fixtures.py``), so a test reads what Anki writes.
 *
 * @example
 * const deck = await readApkg(ankiFixture("legacy.apkg"), {loadSql: loadTestSql});
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import initSqlJs, { type SqlJsStatic } from "sql.js";

/** Vitest runs in ``frontend/``. */
const FRONTEND = process.cwd();
/** One copy for the unit tests, the browser spec and the tester who loads
 *  a package by hand (``e2e/fixtures/README.md``). */
const FIXTURES = join(FRONTEND, "../e2e/fixtures/import-anki");
const WASM = join(FRONTEND, "node_modules/sql.js/dist/sql-wasm.wasm");

/** The packages ``scripts/make_anki_fixtures.py`` writes. */
export type AnkiFixtureName =
  "legacy.apkg" | "current.apkg" | "legacy-no-media.apkg";

let engine: Promise<SqlJsStatic> | null = null;

/**
 * sql.js with its WebAssembly file read from disk: the app's loader asks
 * Vite for the file's URL, which a unit test has no server for.
 */
export function loadTestSql(): Promise<SqlJsStatic> {
  engine ??= initSqlJs({
    wasmBinary: new Uint8Array(readFileSync(WASM)).buffer,
  });
  return engine;
}

/** The bytes of a package. */
export function ankiFixtureBytes(
  name: AnkiFixtureName,
): Uint8Array<ArrayBuffer> {
  return new Uint8Array(readFileSync(join(FIXTURES, name)));
}

/** A package as the file the user chooses. */
export function ankiFixture(name: AnkiFixtureName): File {
  return new File([ankiFixtureBytes(name)], name);
}
