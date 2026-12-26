/**
 * Guard: the ``forceRerunTriggers`` entries that close the #1620 class
 * (readFileSync guard tests invisible to ``vitest --changed``'s module
 * graph) must stay in ``vite.config.ts``. Removing one silently reopens
 * the green-PR-red-develop window for that file class (#1614 index.html,
 * #1665 global.css). The list is read as a value, so a
 * commented-out entry counts as removed (#4307).
 */

import { describe, expect, it } from "vitest";

import { viteConfigLiteral } from "./vite-config-literal";

const TRIGGERS = viteConfigLiteral<string[]>("forceRerunTriggers");

describe("forceRerunTriggers close the #1620 readFileSync-guard class", () => {
  it.each([
    ["**/index.html", "ios-zoom-guard reads index.html (#1614)"],
    [
      "**/src/styles/**/*.css",
      "style pins read global.css + styles/legacy (#1665)",
    ],
    ["**/src/data/**/*.json", "i18n/mission-catalog guards read bundled JSON"],
  ])("keeps %s (%s)", (glob) => {
    expect(TRIGGERS).toContain(glob);
  });

  it("keeps Vitest's default triggers (an override REPLACES the defaults)", () => {
    expect(TRIGGERS).toContain("**/package.json/**");
    expect(TRIGGERS).toContain("**/{vitest,vite}.config.*/**");
  });

  it("keeps the file-form variants (the /**-suffixed defaults never match the files themselves)", () => {
    expect(TRIGGERS).toContain("**/package.json");
    expect(TRIGGERS).toContain("**/{vitest,vite}.config.*");
  });
});
