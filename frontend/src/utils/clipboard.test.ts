import { afterEach, describe, expect, it } from "vitest";

import { canReadClipboard, readFromClipboard } from "./clipboard";

const setClipboard = (value: unknown) =>
  Object.defineProperty(navigator, "clipboard", { value, configurable: true });

afterEach(() => setClipboard(undefined));

describe("reading the clipboard (#4370)", () => {
  it.each([
    ["text", { readText: async () => "copied" }, true, "copied"],
    ["an empty clipboard", { readText: async () => "" }, true, ""],
    [
      "a refusal",
      {
        readText: async () => {
          throw new Error("NotAllowedError");
        },
      },
      true,
      null,
    ],
    ["a browser that can only write", { writeText: () => {} }, false, null],
    ["a page without a clipboard", undefined, false, null],
  ])("answers for %s", async (_label, clipboard, offered, text) => {
    setClipboard(clipboard);
    expect(canReadClipboard()).toBe(offered);
    await expect(readFromClipboard()).resolves.toBe(text);
  });
});
