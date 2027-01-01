/**
 * The SQLite engine (sql.js) for the Anki export and import, loaded on
 * first use and kept. The module and its WebAssembly file come through
 * dynamic imports, so a session that never touches an Anki file pays for
 * neither.
 *
 * @example
 * const SQL = await loadSqlJs();
 * const db = new SQL.Database(bytes);
 */

import type { SqlJsStatic } from "sql.js";

let cached: SqlJsStatic | null = null;

/** Load sql.js once; later calls return the same instance. */
export async function loadSqlJs(): Promise<SqlJsStatic> {
  if (cached !== null) return cached;
  const initSqlJs = (await import("sql.js")).default;
  // Vite bundles the .wasm alongside the .js when imported via
  // ?url; this resolves to the asset URL at build time.
  const wasmUrl = (await import("sql.js/dist/sql-wasm.wasm?url"))
    .default as string;
  // The option is required by @types/sql.js 1.16 although sql.js treats a
  // missing one as true (sql-wasm.js 1.17.0: ``!== false``). Naming the
  // default keeps the math functions the app has always built decks with.
  cached = await initSqlJs({
    locateFile: () => wasmUrl,
    useOldExtensionFunctions: true,
  });
  return cached;
}
