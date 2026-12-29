/**
 * State of the "Import a table" dialog (#4251): the table text, the column
 * roles, the picked images and the lesson data, plus the derived cards.
 * The reading rules live in ``lib/content/lesson/table/table-import``, the save
 * in the ``importTable`` use case.
 *
 * @example
 * const table = useTableImport({onImported: closeAndReload});
 * <textarea value={table.text} onChange={(e) => table.setText(e.target.value)} />
 */

import { useMemo, useState } from "react";

import { importTable, tableImportPorts } from "../../../application/content";
import { processCardImageFile } from "../../../lib/content/lesson/card-image";
import { parseTable } from "../../../lib/content/lesson/table/csv-cards";
import {
  assignRole,
  chunkCards,
  decodeTableFile,
  detectColumns,
  enoughCards,
  imageKey,
  rowsToCards,
  type ColumnRole,
} from "../../../lib/content/lesson/table/table-import";
import { LANGUAGE_OPTIONS } from "../../../lib/content/language/language-options";
import { notify } from "../../../utils/notify";
import { useI18n } from "../../ui/useI18n";

export interface UseTableImportOptions {
  /** Called after the set is saved. */
  onImported: () => void;
  /** A table the dialog starts with, for example one pasted elsewhere. */
  initialText?: string;
}

/** The learner's language and the first other one. */
function defaultPair(lang: string): { source: string; target: string } {
  const app = (lang || "en").split("-")[0];
  const source = LANGUAGE_OPTIONS.some((o) => o.code === app) ? app : "en";
  return {
    source,
    target: LANGUAGE_OPTIONS.find((o) => o.code !== source)?.code ?? source,
  };
}

/** Pick images by file name; a file that cannot be read is left out and
 *  so shows up among the missing ones. */
async function readImages(files: readonly File[]): Promise<{
  images: Map<string, string>;
  unreadable: string[];
}> {
  const images = new Map<string, string>();
  const unreadable: string[] = [];
  for (const file of files) {
    try {
      images.set(imageKey(file.name), await processCardImageFile(file));
    } catch {
      unreadable.push(file.name);
    }
  }
  return { images, unreadable };
}

/** Drive the table import dialog. */
export function useTableImport({
  onImported,
  initialText = "",
}: UseTableImportOptions) {
  const { t, lang } = useI18n();
  const [text, setTextState] = useState(initialText);
  const [initial] = useState(() => detectColumns(parseTable(initialText)));
  const [hasHeader, setHasHeader] = useState(initial.hasHeader);
  const [roles, setRoles] = useState<ColumnRole[]>(initial.roles);
  const [images, setImages] = useState<Map<string, string>>(new Map());
  const [title, setTitle] = useState("");
  const [pair, setPair] = useState(() => defaultPair(lang));
  const [level, setLevel] = useState("A1");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => parseTable(text), [text]);
  const table = useMemo(
    () => rowsToCards(rows.slice(hasHeader ? 1 : 0), roles, images),
    [rows, hasHeader, roles, images],
  );
  const mapped = roles.includes("front") && roles.includes("back");

  /** Take a new table. The mapping is proposed anew only when the table's
   *  columns change, so fixing a typo keeps the user's own mapping. */
  function setText(next: string) {
    const before = detectColumns(rows);
    const now = detectColumns(parseTable(next));
    setTextState(next);
    if (JSON.stringify(before) !== JSON.stringify(now)) {
      setHasHeader(now.hasHeader);
      setRoles(now.roles);
    }
  }

  async function loadFile(file: File) {
    try {
      setText(decodeTableFile(new Uint8Array(await file.arrayBuffer())));
    } catch (error) {
      notify.error(
        t("content.import_table.file_failed", "Could not read the file."),
        { error },
      );
      return;
    }
    setTitle((current) => current || file.name.replace(/\.[^.]+$/, ""));
  }

  async function loadImages(files: readonly File[]) {
    setBusy(true);
    const read = await readImages(files);
    setImages((current) => new Map([...current, ...read.images]));
    setBusy(false);
    if (read.unreadable.length > 0) {
      notify.error(
        t(
          "content.import_table.images_unreadable",
          "These images could not be read: {names}",
        ).replace("{names}", () => read.unreadable.join(", ")),
      );
    }
  }

  async function submit() {
    setBusy(true);
    try {
      await importTable(
        {
          title,
          sourceLanguage: pair.source,
          targetLanguage: pair.target,
          level,
          cards: table.cards,
        },
        tableImportPorts(t),
      );
      notify.success(
        t(
          "content.import_table.imported",
          "Table imported. The lessons are in My Lessons.",
        ),
      );
      onImported();
    } catch (error) {
      notify.error(
        t("content.import_table.failed", "Could not import the table."),
        { error },
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    text,
    setText,
    loadFile,
    rows,
    hasHeader,
    setHasHeader,
    roles,
    setRole: (index: number, role: ColumnRole) =>
      setRoles((r) => assignRole(r, index, role)),
    mapped,
    table,
    lessonCount: chunkCards(table.cards).length,
    enoughCards: enoughCards(table.cards),
    loadImages,
    title,
    setTitle,
    pair,
    setPair,
    level,
    setLevel,
    busy,
    canImport:
      !busy && mapped && enoughCards(table.cards) && title.trim() !== "",
    submit,
  };
}

/** What {@link useTableImport} returns. */
export type TableImport = ReturnType<typeof useTableImport>;
