/**
 * Step 1 of the Import Lesson wizard (#4370): paste the text or choose a file.
 *
 * @example
 * <ImportLessonInsert wizard={wizard} onCancel={close} />
 */

import { ClipboardPaste } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { LessonImport } from "../../../../hooks/content/import/useLessonImport";
import { useI18n } from "../../../../hooks/ui/useI18n";
import FormHint from "../../../../shared/forms/FormHint";
import { canReadClipboard } from "../../../../utils/clipboard";
import ImportLessonText from "./ImportLessonText";
import { IMPORT_BUTTON_ROW } from "../table-import-styles";

export interface ImportLessonInsertProps {
  wizard: LessonImport;
  onCancel: () => void;
}

export default function ImportLessonInsert({
  wizard,
  onCancel,
}: ImportLessonInsertProps) {
  const { t } = useI18n();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (wizard.text.trim()) wizard.check();
      }}
    >
      {canReadClipboard() && (
        <Button
          type="button"
          variant="secondary"
          className="min-h-11"
          data-testid="import-lesson-paste"
          onClick={() => void wizard.pasteFromClipboard()}
        >
          <ClipboardPaste aria-hidden="true" />
          {t("content.import_lesson.paste_button", "Paste from the clipboard")}
        </Button>
      )}
      <div aria-live="polite">
        {wizard.clipboardBlocked && (
          <FormHint variant="warning" data-testid="import-lesson-paste-blocked">
            {t(
              "content.import_lesson.paste_blocked",
              "The browser does not allow reading the clipboard. Tap into the field and paste the text there.",
            )}
          </FormHint>
        )}
      </div>
      <ImportLessonText wizard={wizard} />
      <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
        {t(
          "content.import_lesson.choose_file",
          "Or choose a .json, .zip or .txt file",
        )}
        <input
          type="file"
          accept=".json,.zip,.txt"
          className="font-normal"
          data-testid="import-lesson-file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void wizard.loadFile(file);
          }}
        />
      </label>
      <div className={IMPORT_BUTTON_ROW}>
        <Button
          type="button"
          variant="secondary"
          data-testid="import-lesson-cancel"
          onClick={onCancel}
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          data-testid="import-lesson-check"
          disabled={!wizard.text.trim()}
        >
          {t("content.import_lesson.check", "Check")}
        </Button>
      </div>
    </form>
  );
}
