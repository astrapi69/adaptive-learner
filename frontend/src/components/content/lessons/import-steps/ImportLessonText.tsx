/**
 * The text field of the Import Lesson wizard (#4370), shown to insert the
 * lesson and again to correct it.
 *
 * @example
 * <ImportLessonText wizard={wizard} />
 */

import type { LessonImport } from "../../../../hooks/content/import/useLessonImport";
import { useI18n } from "../../../../hooks/ui/useI18n";
import FormHint from "../../../../shared/forms/FormHint";
import { TABLE_IMPORT_FIELD } from "../table-import-styles";

export default function ImportLessonText({ wizard }: { wizard: LessonImport }) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
      {t("content.import_lesson.paste_label", "Paste the lesson")}
      <textarea
        rows={8}
        className={`${TABLE_IMPORT_FIELD} font-normal`}
        value={wizard.text}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => wizard.setText(event.target.value)}
        data-testid="import-lesson-text"
      />
      <FormHint as="span">
        {t(
          "content.import_lesson.paste_hint",
          "Copy the AI's whole answer and paste it here. Text before and after the code does not matter.",
        )}
      </FormHint>
    </label>
  );
}
