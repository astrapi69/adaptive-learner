/**
 * Regression pin for the My-Lessons empty-space-on-a-phone bug (#4342).
 *
 * ``.content-set-meta`` carries ``flex: 1 1 280px`` for the row layout
 * (a 280px basis as the item's width). At ``max-width: 600px`` the row
 * turns into a column, and that basis silently becomes a 280px HEIGHT,
 * leaving roughly 200px of empty space on every card. The basis must be
 * reset where the direction changes.
 *
 * happy-dom does not run layout, so a rendered-card assertion cannot
 * catch this; pin the CSS rule inside the media query directly.
 */

import { describe, expect, it } from "vitest";

import { readLegacyCssSum } from "./legacy-css-sum";

const CSS = readLegacyCssSum().replace(/\/\*[\s\S]*?\*\//g, "");

/** Extract every ``@media (max-width: 600px)`` body by brace counting
 *  (nested rules make a plain regex unreliable). */
function narrowMediaBodies(): string[] {
  const bodies: string[] = [];
  let from = 0;
  for (;;) {
    const start = CSS.indexOf("@media (max-width: 600px)", from);
    if (start === -1) break;
    let depth = 0;
    let i = CSS.indexOf("{", start);
    const bodyStart = i + 1;
    for (; i < CSS.length; i++) {
      if (CSS[i] === "{") depth++;
      else if (CSS[i] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    bodies.push(CSS.slice(bodyStart, i));
    from = i + 1;
  }
  return bodies;
}

describe(".content-set-meta in the narrow-column media query (#4342)", () => {
  it("resets the flex basis where the row becomes a column", () => {
    // Find the media query that flips .content-set-row to a column and
    // assert it also resets the .content-set-meta basis (280px width would
    // otherwise become a 280px height, the ~200px empty space).
    const body = narrowMediaBodies().find((b) =>
      b.includes(".content-set-row"),
    );
    expect(body).toBeDefined();
    expect(body).toMatch(
      /\.content-set-meta\s*\{[^}]*flex:\s*1\s+1\s+auto/,
    );
  });
});
