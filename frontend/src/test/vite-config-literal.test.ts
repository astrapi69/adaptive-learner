import { describe, expect, it } from "vitest";

import { viteConfigLiteral } from "./vite-config-literal";

describe("viteConfigLiteral", () => {
  it("evaluates the property and ignores comments (#4307)", () => {
    const source = `export default { test: { list: [
      "a", // "b"
      // "c",
    ] } };`;
    expect(viteConfigLiteral("list", source)).toEqual(["a"]);
  });

  it.each([
    ["missing", "export default {};"],
    ["commented out", "export default { /* list: [] */ };"],
    ["ambiguous", "export default { list: [], b: { list: [] } };"],
  ])("throws when the property is %s", (_name, source) => {
    expect(() => viteConfigLiteral("list", source)).toThrow('"list"');
  });

  it("throws when the value refers to something outside itself", () => {
    expect(() => viteConfigLiteral("list", "({ list: [OUTSIDE] })")).toThrow(
      "OUTSIDE",
    );
  });
});
