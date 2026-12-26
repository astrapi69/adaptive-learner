import { screen } from "@testing-library/react";

/**
 * Every control on screen that offers a hint, whatever its test id: buttons
 * and links with "hint" in their accessible name. An exercise shows one
 * (#3168), and none after the check.
 *
 * @example
 * expect(hintControls()).toHaveLength(1);
 */
export function hintControls(): HTMLElement[] {
  return [
    ...screen.queryAllByRole("button", { name: /hint/i }),
    ...screen.queryAllByRole("link", { name: /hint/i }),
  ];
}
