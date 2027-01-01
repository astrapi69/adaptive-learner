/**
 * A lesson of any exercises, for the specs on the exercise types
 * (#4357 wave 5).
 *
 * @example
 * await openLesson(page, { id: "a", type: "ext:al-ordering", ... });
 * await check(page);
 */

import { expect, type Locator, type Page } from "@playwright/test";

import { importOwnSet, lessonLink } from "./own-set";

/** A plain square as an embedded image. */
export const picture = (color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="${color}"/></svg>`,
  )}`;

/** An embedded sound clip; the card ``spoken`` carries it. */
export const CLIP =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

/** A lesson of these exercises; an entry with a ``body`` is a theory step. */
export const exerciseLesson = (...entries: { type?: string }[]) => ({
  requires_extensions: [
    ...new Set(
      entries.flatMap(({ type }) =>
        type?.startsWith("ext:") ? `${type}@1` : [],
      ),
    ),
  ].sort(),
  cards: [
    { id: "easy", front: "un", back: "eins", difficulty: 1 },
    { id: "plain", front: "deux", back: "zwei" },
    { id: "spoken", front: "trois", back: "drei", audio: CLIP },
  ],
  steps: entries.map((entry, i) =>
    "body" in entry
      ? { ...entry, id: `t${i}` }
      : { id: `s${i}`, type: "exercise", exercise: entry },
  ),
});

/** Import the lesson three times (a set needs two, some tests play all) and open the first. */
export async function openLesson(
  page: Page,
  ...entries: { type?: string }[]
): Promise<void> {
  await importOwnSet(page, ["01", "02", "03"], () =>
    exerciseLesson(...entries),
  );
  await page.goto(lessonLink("01"));
  await expect(page.getByTestId("lesson-page")).toBeVisible();
}

/** The buttons of the lesson's footer. */
export const check = (page: Page) => page.getByTestId("lesson-check").click();
export const next = (page: Page) => page.getByTestId("lesson-next").click();

export const THEMES = [
  "amethyst-haze",
  "catppuccin-latte",
  "catppuccin-mocha",
  "dark",
  "forest",
  "graphite",
  "high-contrast",
  "light",
  "ocean",
  "sepia",
  "soft-pop",
  "supabase",
];

/** The contrast of an element's text on its own background in one theme. */
export const contrastIn = (locator: Locator, theme: string): Promise<number> =>
  locator.evaluate((el, name) => {
    document.documentElement.dataset.theme = name;
    const canvas = document.createElement("canvas").getContext("2d")!;
    const light = (color: string) => {
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(el);
    const [a, b] = [light(style.color), light(style.backgroundColor)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }, theme);
