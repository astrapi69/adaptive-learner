/**
 * The header's theme button says in the learner's language where a tap leads
 * (#4345).
 *
 * Its label was built from English words, and it asked for the theme called
 * "dark" although six themes are dark: on Soft Pop, the default, it announced
 * the dark theme and showed the moon while the tap switched to light.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import de from "../../data/i18n/de.json";
import { THEMES } from "../../lib/theme/themes";

/** Resolve a dotted key against the real German catalog. */
function translate(key: string, fallback?: string): string {
  let node: unknown = de;
  for (const part of key.split(".")) {
    node = (node as Record<string, unknown> | undefined)?.[part];
  }
  return typeof node === "string" ? node : (fallback ?? key);
}

vi.mock("../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string) => translate(key, fallback),
    lang: "de",
  }),
}));

// It asks the storage for updates on mount, which is not this test's subject.
vi.mock("./NavContentUpdatesBadge", () => ({ default: () => null }));

import Navigation from "./Navigation";

const TO_LIGHT = "Zum hellen Farbschema wechseln";
const TO_DARK = "Zum dunklen Farbschema wechseln";

function renderWithTheme(theme: string | null): HTMLElement {
  if (theme) localStorage.setItem("adaptive-learner.theme", theme);
  render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Navigation />
    </MemoryRouter>,
  );
  return screen.getByTestId("nav-theme-toggle");
}

beforeEach(() => localStorage.clear());

describe("theme button in the header (#4345)", () => {
  it.each(THEMES.map(({ id, family }) => ({ id, family })))(
    "names the other side of $id ($family)",
    ({ id, family }) => {
      const button = renderWithTheme(id);
      const dark = family === "dark";
      expect(button).toHaveAccessibleName(dark ? TO_LIGHT : TO_DARK);
      expect(
        button.querySelector(dark ? ".lucide-sun" : ".lucide-moon"),
      ).toBeInTheDocument();
    },
  );

  it("leads where the label says, also from the default theme", () => {
    const button = renderWithTheme(null);
    expect(button).toHaveAccessibleName(TO_LIGHT);
    fireEvent.click(button);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(button).toHaveAccessibleName(TO_DARK);
  });
});
