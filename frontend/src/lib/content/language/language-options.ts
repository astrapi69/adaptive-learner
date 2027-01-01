/**
 * Shared language + CEFR-level option lists for the content
 * authoring surfaces (Save-as-Offline-Lesson modal, the standalone
 * Lesson Creator, …). Extracted in Phase 65 (EXP-021) so the
 * Lesson Creator and the save modal share one source of truth.
 *
 * The BCP-47 ``code`` is what gets stored on the content set.
 */

import { ENGINE_CEFR_LEVELS } from "../engine";
import { languageDisplayName } from "./language-names";

export interface LanguageOption {
  code: string;
  /** English name, for texts sent to an AI provider. A list a person reads
   *  takes its names from {@link languageOptions}. */
  englishName: string;
}

export const LANGUAGE_OPTIONS: ReadonlyArray<LanguageOption> = [
  { code: "en", englishName: "English" },
  { code: "de", englishName: "German" },
  { code: "fr", englishName: "French" },
  { code: "es", englishName: "Spanish" },
  { code: "it", englishName: "Italian" },
  { code: "pt", englishName: "Portuguese" },
  { code: "el", englishName: "Greek" },
  { code: "tr", englishName: "Turkish" },
  { code: "ja", englishName: "Japanese" },
  { code: "zh", englishName: "Chinese" },
  { code: "ru", englishName: "Russian" },
  { code: "nl", englishName: "Dutch" },
  { code: "ar", englishName: "Arabic" },
];

/**
 * The offered languages with their names in the app language ``displayLang``
 * (#4343): ``languageOptions("de")`` names ``fr`` "Französisch".
 */
export function languageOptions(
  displayLang: string,
): Array<{ code: string; name: string }> {
  return LANGUAGE_OPTIONS.map(({ code }) => ({
    code,
    name: languageDisplayName(code, displayLang),
  }));
}

/** The CEFR bands a language set can declare: the engine's list (#3399),
 *  re-exported under the name the level selects import. */
export const CEFR_LEVELS: readonly string[] = ENGINE_CEFR_LEVELS;

/** The learner's language and the language learned. */
export interface LanguagePair {
  source: string;
  target: string;
}

/**
 * The pair an import starts with: the learner's language is the app's, the
 * language learned the first other one offered.
 *
 * @example
 * defaultLanguagePair("de-AT"); // {source: "de", target: "en"}
 */
export function defaultLanguagePair(lang: string): LanguagePair {
  const app = (lang || "en").split("-")[0];
  const source = LANGUAGE_OPTIONS.some((o) => o.code === app) ? app : "en";
  return {
    source,
    target: LANGUAGE_OPTIONS.find((o) => o.code !== source)?.code ?? source,
  };
}
