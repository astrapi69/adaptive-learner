/**
 * Set export for the /content page (Phase 59D), split out of
 * ``useContentSetActions`` (#3271): a single-lesson set downloads as one
 * lesson JSON, anything larger as the content-set ZIP. "Send" (#4249) hands
 * the set to the system share sheet, as the ZIP or, where the browser does
 * not share ZIP files, as a ``.txt`` (#4276); without a share sheet the ZIP
 * is downloaded.
 *
 * @example
 * const { handleExportJson, handleExportSet } = useSetExport();
 * await handleExportSet(entry); // always the ZIP
 * await handleSendSet(entry);   // through the share sheet
 */

import { MAX_IMPORT_FILE_SIZE } from "../../../lib/content/lesson/fork/lesson-import";
import {
  buildContentSetText,
  buildContentSetZip,
  contentSetFileName,
  contentSetTextFileName,
  downloadLessonJson,
  triggerDownload,
  type ExportSetMeta,
} from "../../../lib/content/lesson/lesson-export";
import { shareFileOrDownload, sharesZipFiles } from "../../../lib/share";
import type { ContentLesson, ContentSetEntry } from "../../../storage/types";
import { notify } from "../../../utils/notify";
import { useI18n } from "../../ui/useI18n";
import { fetchSetLessons } from "./set-entry";

/** The set metadata the export ZIP carries. */
const exportMeta = (entry: ContentSetEntry): ExportSetMeta => ({
  set_id: entry.id,
  title: entry.title,
  language: entry.language,
  target_language: entry.target_language,
  source_language: entry.source_language,
  level: entry.level,
  description: entry.description,
});

/** The file "Send" hands to the share sheet. A ``.txt`` the import would
 *  refuse as too large falls back to the smaller ZIP. */
async function sendableFile(
  entry: ContentSetEntry,
  lessons: ContentLesson[],
): Promise<{ blob: Blob; filename: string }> {
  if (!sharesZipFiles()) {
    const blob = new Blob([buildContentSetText(exportMeta(entry), lessons)], {
      type: "text/plain",
    });
    if (blob.size <= MAX_IMPORT_FILE_SIZE) {
      return { blob, filename: contentSetTextFileName(entry.title) };
    }
  }
  return {
    blob: await buildContentSetZip(exportMeta(entry), lessons),
    filename: contentSetFileName(entry.title),
  };
}

/** Export handlers for a set row. */
export function useSetExport() {
  const { t } = useI18n();

  const handleExportJson = async (entry: ContentSetEntry) => {
    try {
      const lessons = await fetchSetLessons(entry);
      if (lessons.length === 1) {
        downloadLessonJson(lessons[0]);
      } else {
        const blob = await buildContentSetZip(exportMeta(entry), lessons);
        triggerDownload(blob, contentSetFileName(entry.title));
      }
      notify.success(t("content.my_lessons.exported", "Lesson exported."));
    } catch (err) {
      notify.error(
        t("content.error.export_failed", "Could not export the lesson set."),
        { error: err },
      );
    }
  };

  const handleExportSet = async (entry: ContentSetEntry) => {
    try {
      const lessons = await fetchSetLessons(entry);
      const blob = await buildContentSetZip(exportMeta(entry), lessons);
      triggerDownload(blob, contentSetFileName(entry.title));
      notify.success(t("content.my_lessons.exported", "Lesson exported."));
    } catch (err) {
      notify.error(
        t("content.error.export_failed", "Could not export the lesson set."),
        { error: err },
      );
    }
  };

  const handleSendSet = async (entry: ContentSetEntry) => {
    try {
      const lessons = await fetchSetLessons(entry);
      const { blob, filename } = await sendableFile(entry, lessons);
      const outcome = await shareFileOrDownload(blob, filename, entry.title, {
        download: async () =>
          triggerDownload(
            await buildContentSetZip(exportMeta(entry), lessons),
            contentSetFileName(entry.title),
          ),
      });
      if (outcome !== "cancelled") {
        notify.success(t("content.my_lessons.exported", "Lesson exported."));
      }
    } catch (err) {
      notify.error(
        t("content.error.export_failed", "Could not export the lesson set."),
        { error: err },
      );
    }
  };

  return { handleExportJson, handleExportSet, handleSendSet };
}
