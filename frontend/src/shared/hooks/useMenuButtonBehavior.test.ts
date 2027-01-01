/**
 * Where a menu-button menu opens: always inside the window (#4462).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { placeMenu } from "./useMenuButtonBehavior";

const MENU = { width: 208, height: 160 };
/** A 44 px trigger with its top left corner at the given point. */
const trigger = (left: number, top: number) => ({
  left,
  top,
  right: left + 44,
  bottom: top + 44,
});

describe("placeMenu", () => {
  beforeEach(() => {
    vi.stubGlobal("innerWidth", 375);
    vi.stubGlobal("innerHeight", 667);
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["below with room", 300, 100, MENU, 148],
    ["below when it just fits", 300, 451, MENU, 499],
    ["above when one pixel is missing", 300, 452, MENU, 288],
    [
      "at the lower edge without room on either side",
      300,
      300,
      { width: 208, height: 400 },
      259,
    ],
    [
      "at the upper edge when it is taller than the window",
      300,
      300,
      { width: 208, height: 900 },
      8,
    ],
    [
      "below while the menu is not measured yet",
      300,
      600,
      { width: 0, height: 0 },
      648,
    ],
  ])("opens %s", (_name, left, top, menu, expected) => {
    expect(placeMenu(trigger(left, top), menu).top).toBe(expected);
  });

  it.each([
    ["a right-aligned menu off the left edge", 93, "right", 159],
    ["a right-aligned menu at its trigger", 300, "right", 31],
    ["a left-aligned menu off the right edge", 300, "left", 159],
    ["a left-aligned menu at its trigger", 93, "left", 93],
  ] as const)("keeps %s", (_name, left, side, expected) => {
    expect(placeMenu(trigger(left, 100), MENU)[side]).toBe(expected);
  });
});
