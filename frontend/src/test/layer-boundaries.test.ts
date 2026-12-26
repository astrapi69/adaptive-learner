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
 * - No file under ``lib`` or ``storage`` imports from the UI layers
 *   (``components/``, ``pages/``, ``hooks/``), apart from
 *   ``UI_LAYER_ALLOWED`` (#4232): the inner layers do not depend on the
 *   outer ones, so another interface could reuse them unchanged. No file
 *   under ``storage`` imports the UI framework.
 * - The use cases under ``application`` (#4233) import no UI framework and
 *   reach only ``application``, ``lib``, ``storage`` and ``types``: what
 *   only the UI has (``t``, ``notify``) comes in as a parameter.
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
import {join, posix, relative, sep} from "node:path";

import ts from "typescript";
import {describe, expect, it} from "vitest";

const SRC_ROOT = join(__dirname, "..");
const LIB_ROOT = join(SRC_ROOT, "lib");
const LIB_FLOOR = 300;
const STORAGE_ROOT = join(SRC_ROOT, "storage");
const STORAGE_FLOOR = 80;
const APPLICATION_ROOT = join(SRC_ROOT, "application");
const APPLICATION_FLOOR = 1;

/** The top-level folders of ``frontend/src`` a use case may import from
 *  (architecture.md "Layer direction and the application layer", #4233). */
const APPLICATION_MAY_REACH = ["application", "lib", "storage", "types"];

/** lib files that import the UI framework, each with its reason; empty
 *  since #4232 (the hook moved to components/exercises/shell, the
 *  React.lazy binding to src/pwa). */
const LIB_REACT_ALLOWED: Record<string, string> = {};

/** The top-level folders of ``frontend/src`` that hold the UI. */
const UI_LAYERS = ["components", "pages", "hooks"];

/** Files under lib or storage (paths from ``frontend/src``) that import a
 *  UI layer, each with its reason; empty since #4232, which moved the 7
 *  declarations they reached for into lib. */
const UI_LAYER_ALLOWED: Record<string, string> = {};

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

/** The top-level folder of ``frontend/src`` that ``specifier``, imported by
 *  ``fromFile`` (a POSIX path from ``frontend/src``), resolves into, or
 *  ``null`` for a package. A relative specifier is resolved against the
 *  importing file, the ``@/`` alias (tsconfig ``paths``, the Vite alias)
 *  against ``frontend/src``. */
function targetFolder(fromFile: string, specifier: string): string | null {
    let target: string;
    if (specifier.startsWith("@/")) {
        target = specifier.slice(2);
    } else if (specifier.startsWith(".")) {
        target = posix.normalize(posix.join(posix.dirname(fromFile), specifier));
    } else {
        return null;
    }
    return target.split("/")[0];
}

/** Whether ``specifier``, imported by ``fromFile``, resolves into one of the
 *  UI layers; package specifiers never do. */
function reachesUiLayer(fromFile: string, specifier: string): boolean {
    const folder = targetFolder(fromFile, specifier);
    return folder !== null && UI_LAYERS.includes(folder);
}

/** The files of ``layer`` (``lib`` or ``storage``), as paths from
 *  ``frontend/src``, that import a UI layer. */
function uiLayerCrossings(layer: string, files: string[]): string[] {
    return files
        .map((rel) => `${layer}/${rel}`)
        .filter((fromFile) =>
            importSpecifiers(readFileSync(join(SRC_ROOT, fromFile), "utf-8"), fromFile).some(
                (specifier) => reachesUiLayer(fromFile, specifier),
            ),
        );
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

describe("layer boundaries of frontend/src/storage (#4232)", () => {
    const files = sourceFiles(STORAGE_ROOT);

    it(`scans at least ${STORAGE_FLOOR} storage files`, () => {
        expect(files.length, `${files.length} storage files scanned`).toBeGreaterThanOrEqual(
            STORAGE_FLOOR,
        );
    });

    it("imports no UI framework", () => {
        expect(crossings(STORAGE_ROOT, files, isReactSpecifier), `${files.length} storage files scanned`).toEqual(
            [],
        );
    });
});

describe("lib and storage import no UI layer (#4232)", () => {
    const libFiles = sourceFiles(LIB_ROOT);
    const storageFiles = sourceFiles(STORAGE_ROOT);
    const scanned = `${libFiles.length} lib and ${storageFiles.length} storage files scanned`;

    it("imports components, pages or hooks only where listed", () => {
        const found = [
            ...uiLayerCrossings("lib", libFiles),
            ...uiLayerCrossings("storage", storageFiles),
        ].sort();
        expect(found, scanned).toEqual(Object.keys(UI_LAYER_ALLOWED).sort());
    });

    it.each([
        {from: "lib/a/b.ts", specifier: "../../components/x/Y", reaches: true},
        {from: "lib/a/b.ts", specifier: "../../hooks/settings/useDevMode", reaches: true},
        {from: "storage/content/c.ts", specifier: "../../pages/P", reaches: true},
        {from: "lib/a.ts", specifier: "../components", reaches: true},
        {from: "lib/a.ts", specifier: "@/components/ui/button", reaches: true},
        {from: "lib/a/b.ts", specifier: "../components/x", reaches: false},
        {from: "lib/a.ts", specifier: "./hooks/x", reaches: false},
        {from: "lib/a/b.ts", specifier: "../../storage/types", reaches: false},
        {from: "lib/a.ts", specifier: "@/lib/x", reaches: false},
        {from: "lib/a.ts", specifier: "react", reaches: false},
        {from: "lib/a.ts", specifier: "@radix-ui/react-dialog", reaches: false},
        {from: "lib/a/b.ts", specifier: "../../components-extra/x", reaches: false},
    ])("$from imports $specifier: reaches a UI layer = $reaches", ({from, specifier, reaches}) => {
        expect(reachesUiLayer(from, specifier)).toBe(reaches);
    });
});

describe("layer boundaries of frontend/src/application (#4233)", () => {
    const files = sourceFiles(APPLICATION_ROOT);
    const scanned = `${files.length} application files scanned`;

    it(`scans at least ${APPLICATION_FLOOR} application file`, () => {
        expect(files.length, scanned).toBeGreaterThanOrEqual(APPLICATION_FLOOR);
    });

    it("imports no UI framework", () => {
        expect(crossings(APPLICATION_ROOT, files, isReactSpecifier), scanned).toEqual([]);
    });

    it("imports only from application, lib, storage and types", () => {
        const found = files.flatMap((rel) => {
            const fromFile = `application/${rel}`;
            return importSpecifiers(readFileSync(join(SRC_ROOT, fromFile), "utf-8"), fromFile)
                .filter((specifier) => {
                    const folder = targetFolder(fromFile, specifier);
                    return folder !== null && !APPLICATION_MAY_REACH.includes(folder);
                })
                .map((specifier) => `${fromFile}: ${specifier}`);
        });
        expect(found, scanned).toEqual([]);
    });

    it.each([
        {from: "application/a/b.ts", specifier: "../../lib/backup/x", folder: "lib"},
        {from: "application/a/b.ts", specifier: "../../storage", folder: "storage"},
        {from: "application/a/b.ts", specifier: "./c", folder: "application"},
        {from: "application/a/b.ts", specifier: "../../utils/notify", folder: "utils"},
        {from: "application/a/b.ts", specifier: "@/shared/feedback/X", folder: "shared"},
        {from: "application/a/b.ts", specifier: "../../hooks/ui/useI18n", folder: "hooks"},
        {from: "application/a/b.ts", specifier: "react", folder: null},
    ])("$from imports $specifier: lands in $folder", ({from, specifier, folder}) => {
        expect(targetFolder(from, specifier)).toBe(folder);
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
