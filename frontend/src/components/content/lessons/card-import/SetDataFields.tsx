/**
 * The fields an import asks for before it saves a set: the title, the
 * language learned, the learner's language and, for a language set, the
 * level. Shared by the table import (#4251) and the Anki import (#4253).
 *
 * @example
 * <SetDataFields
 *   title={title} onTitle={setTitle}
 *   pair={pair} onPair={setPair}
 *   level={level} onLevel={setLevel}
 *   testIdPrefix="import-table"
 * />
 */

import { SET_TITLE_MAX_LENGTH } from "../../../../application/content";
import { useI18n } from "../../../../hooks/ui/useI18n";
import {
  CEFR_LEVELS,
  languageOptions,
  type LanguagePair,
} from "../../../../lib/content/language/language-options";
import { TABLE_IMPORT_FIELD } from "../table-import-styles";

export interface SetDataFieldsProps {
  title: string;
  onTitle: (title: string) => void;
  pair: LanguagePair;
  onPair: (pair: LanguagePair) => void;
  level: string;
  onLevel: (level: string) => void;
  /** Prefix of the fields' test ids: ``{prefix}-title``, ``-target``,
   *  ``-source``, ``-level``. */
  testIdPrefix: string;
}

/** The title, language pair and level of the set to save. */
export default function SetDataFields({
  title,
  onTitle,
  pair,
  onPair,
  level,
  onLevel,
  testIdPrefix,
}: SetDataFieldsProps) {
  const { t } = useI18n();
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
        {t("content.save_lesson.title_label", "Lesson title")} *
        <input
          type="text"
          required
          maxLength={SET_TITLE_MAX_LENGTH}
          className={`${TABLE_IMPORT_FIELD} font-normal`}
          value={title}
          onChange={(e) => onTitle(e.target.value)}
          data-testid={`${testIdPrefix}-title`}
        />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <LanguageSelect
          label={t("content.save_lesson.target_lang_label", "Language learned")}
          value={pair.target}
          onChange={(target) => onPair({ ...pair, target })}
          testId={`${testIdPrefix}-target`}
        />
        <LanguageSelect
          label={t("content.save_lesson.source_lang_label", "Your language")}
          value={pair.source}
          onChange={(source) => onPair({ ...pair, source })}
          testId={`${testIdPrefix}-source`}
        />
        {pair.source !== pair.target && (
          <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
            {t("content.save_lesson.level_label", "Level")}
            <select
              className={`${TABLE_IMPORT_FIELD} font-normal`}
              value={level}
              onChange={(e) => onLevel(e.target.value)}
              data-testid={`${testIdPrefix}-level`}
            >
              {CEFR_LEVELS.map((cefr) => (
                <option key={cefr} value={cefr}>
                  {cefr}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </>
  );
}

interface LanguageSelectProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
  testId: string;
}

function LanguageSelect({
  label,
  value,
  onChange,
  testId,
}: LanguageSelectProps) {
  const { lang } = useI18n();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
      {label}
      <select
        className={`${TABLE_IMPORT_FIELD} font-normal`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={testId}
      >
        {languageOptions(lang).map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
