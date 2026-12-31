/**
 * Source / target language pickers for the import-detail page (extracted
 * from ImportDetail for the complexity burn-down #419).
 *
 * v1.54.0 — the language pair is set BEFORE analysis so it flows through
 * the whole pipeline. Source = chat language (app default); target =
 * detected learning language. Both editable. Markup + testids preserved.
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "../../hooks/ui/useI18n";
import { languageOptions } from "../../lib/content/language/language-options";

interface ImportLanguagePickersProps {
  sourceLang: string;
  targetLang: string;
  onSourceChange: (value: string) => void;
  onTargetChange: (value: string) => void;
  t: (key: string, fallback?: string) => string;
}

/** The chat-language + learning-language select pair. */
export default function ImportLanguagePickers({
  sourceLang,
  targetLang,
  onSourceChange,
  onTargetChange,
  t,
}: ImportLanguagePickersProps) {
  const { lang } = useI18n();
  return (
    <div
      className="import-language-pickers flex flex-wrap gap-4 mt-4"
      data-testid="import-language-pickers"
    >
      <div className="flex flex-col gap-2">
        <span
          className="text-[0.95rem] font-medium"
          id="import-source-language-label"
        >
          {t("import.chat_language", "Chat language (you speak)")}
        </span>
        <Select value={sourceLang || undefined} onValueChange={onSourceChange}>
          <SelectTrigger
            data-testid="import-source-language"
            aria-labelledby="import-source-language-label"
          >
            <SelectValue
              placeholder={t("import.select_language", "Select a language…")}
            />
          </SelectTrigger>
          <SelectContent>
            {languageOptions(lang).map((opt) => (
              <SelectItem key={opt.code} value={opt.code}>
                {opt.name} ({opt.code})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <span
          className="text-[0.95rem] font-medium"
          id="import-target-language-label"
        >
          {t("import.learning_language", "Learning language")}
        </span>
        <Select value={targetLang || undefined} onValueChange={onTargetChange}>
          <SelectTrigger
            data-testid="import-target-language"
            aria-labelledby="import-target-language-label"
          >
            <SelectValue
              placeholder={t("import.select_language", "Select a language…")}
            />
          </SelectTrigger>
          <SelectContent>
            {languageOptions(lang).map((opt) => (
              <SelectItem key={opt.code} value={opt.code}>
                {opt.name} ({opt.code})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
