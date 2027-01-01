/**
 * "Import a table" (#4251): paste a table or choose a CSV/TSV file, say
 * what its columns hold, and get lessons with exercises in "My Lessons",
 * without the Lesson Creator's steps and without AI.
 *
 * @example
 * <ImportTableModal open={open} onCancel={close} onImported={reload} />
 */

import { Button } from "@/components/ui/button";
import ModalShell from "@/shared/feedback/ModalShell";
import {
  useTableImport,
  type TableImport,
} from "../../../../hooks/content/import/useTableImport";
import { useI18n } from "../../../../hooks/ui/useI18n";
import { ACCEPTED_CARD_IMAGE_TYPES } from "../../../../lib/content/lesson/card-image";
import FormHint from "../../../../shared/forms/FormHint";
import SetDataFields from "./SetDataFields";
import TableColumnMapping from "./TableColumnMapping";
import { IMPORT_BUTTON_ROW, TABLE_IMPORT_FIELD } from "../table-import-styles";

export interface ImportTableModalProps {
  open: boolean;
  onCancel: () => void;
  /** Called after the lessons are saved. */
  onImported: () => void;
  /** A table to start with (#4370). */
  initialText?: string;
}

/** The dialog; its state starts fresh each time it opens. */
export default function ImportTableModal({
  open,
  onCancel,
  onImported,
  initialText,
}: ImportTableModalProps) {
  const { t } = useI18n();
  return (
    <ModalShell
      open={open}
      title={t("content.import_table.modal_title", "Import a table")}
      closeLabel={t("common.close", "Close")}
      onClose={onCancel}
      testId="import-table-modal"
    >
      <ImportTableForm
        onCancel={onCancel}
        onImported={onImported}
        initialText={initialText}
      />
    </ModalShell>
  );
}

function ImportTableForm({
  onCancel,
  onImported,
  initialText,
}: Omit<ImportTableModalProps, "open">) {
  const { t } = useI18n();
  const table = useTableImport({ onImported, initialText });
  const hasTable = table.rows.length > 0;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (table.canImport) void table.submit();
      }}
    >
      <TableSource table={table} />
      {hasTable && <TableColumnMapping table={table} />}
      {hasTable && table.roles.includes("image") && (
        <ImagePicker table={table} />
      )}
      {hasTable && (
        <SetDataFields
          title={table.title}
          onTitle={table.setTitle}
          pair={table.pair}
          onPair={table.setPair}
          level={table.level}
          onLevel={table.setLevel}
          testIdPrefix="import-table"
        />
      )}
      <div className={IMPORT_BUTTON_ROW}>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          data-testid="import-table-cancel"
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          disabled={!table.canImport}
          data-testid="import-table-confirm"
        >
          {table.busy
            ? t("common.loading", "Loading…")
            : t("content.import_lesson.import", "Import")}
        </Button>
      </div>
    </form>
  );
}

function TableSource({ table }: { table: TableImport }) {
  const { t } = useI18n();
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
        {t("content.import_table.paste_label", "Paste the table")}
        <textarea
          rows={5}
          className={`${TABLE_IMPORT_FIELD} font-normal`}
          value={table.text}
          onChange={(e) => table.setText(e.target.value)}
          data-testid="import-table-text"
        />
        <FormHint>
          {t(
            "content.import_table.paste_hint",
            "Copy the cells from Excel, LibreOffice or Google Sheets, one card per row.",
          )}
        </FormHint>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
        {t("content.import_table.file_label", "Or choose a CSV or TSV file")}
        <input
          type="file"
          accept=".csv,.tsv,.txt"
          className="font-normal"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void table.loadFile(file);
          }}
          data-testid="import-table-file"
        />
      </label>
    </>
  );
}

function ImagePicker({ table }: { table: TableImport }) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
      {t(
        "content.import_table.images_label",
        "Choose the image files named in the table",
      )}
      <input
        type="file"
        multiple
        accept={ACCEPTED_CARD_IMAGE_TYPES.join(",")}
        className="font-normal"
        disabled={table.busy}
        onChange={(e) =>
          void table.loadImages(Array.from(e.target.files ?? []))
        }
        data-testid="import-table-images"
      />
      <FormHint>
        {t(
          "content.import_table.images_hint",
          "The images become part of the lessons. Web addresses are not loaded.",
        )}
      </FormHint>
    </label>
  );
}
