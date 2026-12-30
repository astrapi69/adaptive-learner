/**
 * The warning after a restore names the tab where AI keys are entered (#4388).
 *
 * Compared with the tab's own label in every catalog, so that a renamed tab
 * cannot leave the warning pointing at a tab that does not exist.
 */

import { describe, expect, it } from "vitest";

interface Catalog {
  backup: { api_keys_skipped: string };
  settings: { tab_ai: string };
}

const CATALOGS = Object.entries(
  import.meta.glob<Catalog>("../../../data/i18n/*.json", {
    eager: true,
    import: "default",
  }),
).map(([path, catalog]) => ({
  lang: path.replace(/^.*\/|\.json$/g, ""),
  catalog,
}));

describe("backup.api_keys_skipped (#4388)", () => {
  it("reads the shipped catalogs", () => {
    expect(CATALOGS.map(({ lang }) => lang)).toEqual(
      expect.arrayContaining(["de", "en"]),
    );
  });

  it.each(CATALOGS)("$lang names the AI tab by its label", ({ catalog }) => {
    expect(catalog.backup.api_keys_skipped).toContain(
      `> ${catalog.settings.tab_ai}`,
    );
  });
});
