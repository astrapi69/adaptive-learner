/**
 * Reads one literal property out of ``vite.config.ts`` as a value.
 *
 * Importing the config in a test would run the whole plugin stack, and
 * searching its text accepts a comment or a commented-out line as proof
 * (#4307). This parses the file and evaluates only the named property, so a
 * comment counts for nothing.
 *
 * The property must occur exactly once and refer to nothing outside itself;
 * otherwise this throws, so a test never passes without having looked.
 *
 * @example
 * const triggers = viteConfigLiteral<string[]>("forceRerunTriggers");
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

export function viteConfigLiteral<T>(
  property: string,
  source: string = readFileSync(join(process.cwd(), "vite.config.ts"), "utf-8"),
): T {
  const file = ts.createSourceFile(
    "vite.config.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  const found: ts.Expression[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && node.name.getText() === property) {
      found.push(node.initializer);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (found.length !== 1) {
    throw new Error(
      `vite.config.ts has ${found.length} "${property}" properties, expected 1`,
    );
  }
  const script = ts.transpile(`const value = (${found[0].getText()});`, {
    target: ts.ScriptTarget.ES2022,
  });
  return new Function(`${script}\nreturn value;`)() as T;
}
