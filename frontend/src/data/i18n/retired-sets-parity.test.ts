/**
 * The notice about a set its source no longer offers (#4148) is translated
 * in every catalog. In the English fallback, a learner of another language
 * could take it for a loss, while it says the opposite.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const LANGUAGES = ["de", "el", "es", "fr", "hi", "id", "ja", "ko", "pt", "tr"];

function notices(lang: string): Record<string, string> {
  const catalog = JSON.parse(
    readFileSync(join(__dirname, `${lang}.json`), "utf-8"),
  ) as { content?: { retired_sets?: Record<string, string> } };
  return catalog.content?.retired_sets ?? {};
}

describe("content.retired_sets is localized in every catalog (#4148)", () => {
  it.each(LANGUAGES)("%s: both notices are translated and name the set", (lang) => {
    const english = notices("en");
    const { notice, notice_one: one } = notices(lang);
    expect(notice).toContain("{count}");
    expect(one).toContain("{title}");
    expect(notice).not.toBe(english.notice);
    expect(one).not.toBe(english.notice_one);
  });
});
