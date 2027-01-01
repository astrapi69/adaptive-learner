/**
 * The column mapping of the table import (#4251): one row per column with
 * its name, sample values and the role select, then what the table yields.
 * Presentational; the state comes from ``useTableImport``.
 *
 * @example
 * <TableColumnMapping table={useTableImport({onImported})} />
 */

import { useI18n } from "../../../../hooks/ui/useI18n";
import type { TableImport } from "../../../../hooks/content/import/useTableImport";
import {
  COLUMN_ROLES,
  type ColumnRole,
} from "../../../../lib/content/lesson/table/table-import";
import FormHint from "../../../../shared/forms/FormHint";
import { TABLE_IMPORT_FIELD } from "../table-import-styles";

const ROLE_FALLBACKS: Record<ColumnRole, string> = {
  front: "Front (learned)",
  back: "Back (your language)",
  example: "Example sentence",
  image: "Image (file name)",
  notes: "Notes",
  ignore: "Ignore",
};

/** Rows shown as a sample of each column. */
const SAMPLE_ROWS = 3;

/** The header switch and one role select per column. */
export default function TableColumnMapping({ table }: { table: TableImport }) {
  const { t } = useI18n();
  const samples = table.rows
    .slice(table.hasHeader ? 1 : 0)
    .slice(0, SAMPLE_ROWS);
  return (
    <fieldset
      className="m-0 flex flex-col gap-3 border-0 p-0"
      data-testid="import-table-mapping"
    >
      <legend className="mb-2 p-0 text-sm font-medium text-fg-primary">
        {t("content.import_table.mapping", "What is in the columns?")}
      </legend>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={table.hasHeader}
          onChange={(e) => table.setHasHeader(e.target.checked)}
          data-testid="import-table-header"
        />
        {t(
          "content.import_table.has_header",
          "The first row holds the column names",
        )}
      </label>
      {table.roles.map((role, index) => {
        const name =
          (table.hasHeader && table.rows[0]?.[index]) ||
          t("content.import_table.column", "Column {n}").replace(
            "{n}",
            String(index + 1),
          );
        return (
          <label
            key={index}
            className="flex flex-col gap-1 sm:grid sm:grid-cols-2 sm:items-center sm:gap-3"
          >
            <span className="min-w-0">
              <span className="block break-words text-sm font-medium text-fg-primary">
                {name}
              </span>
              <span className="block truncate text-xs text-fg-muted">
                {samples
                  .map((row) => row[index])
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <select
              className={TABLE_IMPORT_FIELD}
              value={role}
              onChange={(e) =>
                table.setRole(index, e.target.value as ColumnRole)
              }
              data-testid={`import-table-role-${index}`}
            >
              {COLUMN_ROLES.map((option) => (
                <option key={option} value={option}>
                  {t(
                    `content.import_table.role_${option}`,
                    ROLE_FALLBACKS[option],
                  )}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      <TableImportSummary table={table} />
    </fieldset>
  );
}

/** What the mapped table yields, and what is left out and why. */
function TableImportSummary({ table }: { table: TableImport }) {
  const { t } = useI18n();
  const { cards, skippedRows, mergedRows, missingImages } = table.table;
  if (!table.mapped) {
    return (
      <FormHint variant="warning" data-testid="import-table-unmapped">
        {t(
          "content.import_table.unmapped",
          "Assign one column to the front and one to the back.",
        )}
      </FormHint>
    );
  }
  return (
    <div aria-live="polite" className="flex flex-col gap-1">
      <FormHint data-testid="import-table-summary">
        {t(
          "content.import_table.summary",
          "Cards: {cards} · Lessons: {lessons}",
        )
          .replace("{cards}", String(cards.length))
          .replace("{lessons}", String(table.lessonCount))}
      </FormHint>
      {!table.enoughCards && (
        <FormHint variant="warning" data-testid="import-table-too-few">
          {t(
            "content.import_table.too_few",
            "A lesson needs at least 4 cards.",
          )}
        </FormHint>
      )}
      {skippedRows > 0 && (
        <FormHint variant="warning" data-testid="import-table-skipped">
          {t(
            "content.import_table.skipped",
            "Rows left out: {n}. The front or back is missing, or a text is too long.",
          ).replace("{n}", String(skippedRows))}
        </FormHint>
      )}
      {mergedRows > 0 && (
        <FormHint data-testid="import-table-merged">
          {t(
            "content.import_table.merged",
            "Rows with a repeated front: {n}. Each front becomes one card that accepts all its translations.",
          ).replace("{n}", String(mergedRows))}
        </FormHint>
      )}
      {missingImages.length > 0 && (
        <FormHint variant="warning" data-testid="import-table-missing-images">
          {t(
            "content.import_table.missing_images",
            "Images without a file: {n}. Choose the files below, or these cards stay without an image.",
          ).replace("{n}", String(missingImages.length))}
        </FormHint>
      )}
    </div>
  );
}
