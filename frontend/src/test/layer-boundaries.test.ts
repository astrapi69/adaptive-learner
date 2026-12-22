/**
 * Frontend layer boundaries, pinned by an import scan (#4175, family rule
 * DC-035).
 *
 * ``frontend/src/lib`` holds the app's own rules and stays free of the UI
 * framework, and reaches the browser store only through the storage layer
 * (architecture.md "Persistence - dual storage abstraction"). Two scans
 * hold that, each against a list that only shrinks: the scan must find
 * exactly the listed files, so a fixed crossing fails until its entry goes,
 * and a new one fails until it is fixed.
 *
 * - No file under ``lib`` imports ``react``, ``react-dom`` or
 *   ``react-router``, apart from ``LIB_REACT_ALLOWED``.
 * - The files under ``lib`` that import ``storage/dexie`` are exactly
 *   ``LIB_DEXIE_ALLOWED``: most are the mode-agnostic stores of the #2053
 *   pattern (localStorage plus a Dexie ``userData`` mirror). Whether they
 *   move under ``storage/`` is a separate step; until then no new one comes.
 *
 * Specifiers are read from the TypeScript syntax tree (static and type-only
 * ``import`` / ``export ... from``, dynamic ``import()``), so comments and
 * ordinary strings never count. Tests are not scanned.
 *
 * Cadence: the scan reads files through ``fs``, so ``vitest --changed`` on a
 * PR never selects it (the #1620 class); ``ci.yml`` runs it as a fixed step
 * on every frontend PR, beside the build-context guard.
 *
 * Gate contract (quality-checks.md, #2083): seeded sources prove the
 * detection, the run reports how many files it read, and a scan of fewer
 * files than the floor fails instead of reading as clean.
 */

import {readdirSync, readFileSync, statSync} from "node:fs";
import {join, relative, sep} from "node:path";

import ts from "typescript";
import {describe, expect, it} from "vitest";

const LIB_ROOT = join(__dirname, "..", "lib");
const LIB_FLOOR = 300;

/** lib files that import the UI framework, each with its reason. */
const LIB_REACT_ALLOWED: Record<string, string> = {
    "exercises/useControlledExercise.ts":
        "a React hook (the renderers' shared submit lifecycle) that lives in lib, not in hooks/",
    "pwa/lazy-route.ts":
        "the app binding of a React.lazy wrapper from @astrapi69/pwa-update-react; a type import",
};

/** lib files that import storage/dexie: the baseline of #4175, measured on
 *  develop 3806bc275. */
const LIB_DEXIE_ALLOWED: readonly string[] = [
    "ai/providers/resolve-provider.ts",
    "arcade/ticket-store.ts",
    "avatar/avatar-photo-stash.ts",
    "backup/localStorageSnapshot.ts",
    "content/browse/lifecycle/dismissed-sets.ts",
    "content/browse/lifecycle/set-status-store.ts",
    "content/browse/prefs/continue-dismissed-store.ts",
    "content/browse/prefs/lesson-order-store.ts",
    "content/placement/contribution-history.ts",
    "content/validation/ai-fix-undo-store.ts",
    "gamification/selection-store.ts",
    "learning-path/custom-paths.ts",
    "learning-repo/load-context-dexie.ts",
    "lesson/mentor-notes-store.ts",
    "voice/speech-recording-evicted-store.ts",
];

const REACT_PACKAGES = ["react", "react-dom", "react-router"];

/** Every module specifier a source imports, read from the syntax tree. */
function importSpecifiers(source: string, fileName = "x.ts"): string[] {
    const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, false);
    const found: string[] = [];
    const visit = (node: ts.Node): void => {
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            ts.isStringLiteral(node.moduleSpecifier)
        ) {
            found.push(node.moduleSpecifier.text);
        } else if (
            ts.isCallExpression(node) &&
            node.expression.kind === ts.SyntaxKind.ImportKeyword &&
            node.arguments[0] &&
            ts.isStringLiteral(node.arguments[0])
        ) {
            found.push(node.arguments[0].text);
        }
        ts.forEachChild(node, visit);
    };
    visit(file);
    return found;
}

/** Whether a specifier names one of the UI framework packages. */
function isReactSpecifier(specifier: string): boolean {
    return REACT_PACKAGES.some((pkg) => specifier === pkg || specifier.startsWith(`${pkg}/`));
}

/** Whether a specifier reaches into the Dexie storage implementation. */
function isDexieSpecifier(specifier: string): boolean {
    return /(^|\/)storage\/dexie(\/|$)/.test(specifier);
}

/** Non-test ``.ts`` / ``.tsx`` files under ``root``, as POSIX paths. */
function sourceFiles(root: string): string[] {
    const out: string[] = [];
    const walk = (dir: string): void => {
        for (const name of readdirSync(dir)) {
            const full = join(dir, name);
            if (statSync(full).isDirectory()) {
                if (name !== "__tests__") walk(full);
            } else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) && !name.endsWith(".d.ts")) {
                out.push(relative(root, full).split(sep).join("/"));
            }
        }
    };
    walk(root);
    return out.sort();
}

/** The files under ``root`` with at least one specifier ``matches`` accepts. */
function crossings(root: string, files: string[], matches: (s: string) => boolean): string[] {
    return files.filter((rel) =>
        importSpecifiers(readFileSync(join(root, rel), "utf-8"), rel).some(matches),
    );
}

describe("layer boundaries of frontend/src/lib (#4175)", () => {
    const files = sourceFiles(LIB_ROOT);

    it(`scans at least ${LIB_FLOOR} lib files`, () => {
        expect(files.length, `${files.length} lib files scanned`).toBeGreaterThanOrEqual(LIB_FLOOR);
    });

    it("imports the UI framework only where listed", () => {
        expect(crossings(LIB_ROOT, files, isReactSpecifier), `${files.length} lib files scanned`).toEqual(
            Object.keys(LIB_REACT_ALLOWED).sort(),
        );
    });

    it("imports storage/dexie only from the baseline", () => {
        expect(crossings(LIB_ROOT, files, isDexieSpecifier), `${files.length} lib files scanned`).toEqual(
            [...LIB_DEXIE_ALLOWED].sort(),
        );
    });
});

describe("the import scan reads the syntax tree (#4175)", () => {
    it.each([
        {name: "static import", source: 'import {useState} from "react";', expected: ["react"]},
        {name: "type-only import", source: 'import type {Ref} from "react";', expected: ["react"]},
        {name: "re-export", source: 'export {db} from "../../storage/dexie/db";', expected: ["../../storage/dexie/db"]},
        {name: "dynamic import", source: 'const m = await import("react-dom/client");', expected: ["react-dom/client"]},
        {name: "comment and string ignored", source: '// import x from "react"\nconst s = "storage/dexie";', expected: []},
    ])("$name", ({source, expected}) => {
        expect(importSpecifiers(source)).toEqual(expected);
    });

    it.each([
        {specifier: "react", react: true, dexie: false},
        {specifier: "react-router", react: true, dexie: false},
        {specifier: "react-dom/client", react: true, dexie: false},
        {specifier: "react-markdown", react: false, dexie: false},
        {specifier: "../../storage/dexie", react: false, dexie: true},
        {specifier: "../storage/dexie/db", react: false, dexie: true},
        {specifier: "../storage/dexie-extra", react: false, dexie: false},
        {specifier: "../../storage", react: false, dexie: false},
    ])("$specifier: react=$react dexie=$dexie", ({specifier, react, dexie}) => {
        expect(isReactSpecifier(specifier)).toBe(react);
        expect(isDexieSpecifier(specifier)).toBe(dexie);
    });
});
