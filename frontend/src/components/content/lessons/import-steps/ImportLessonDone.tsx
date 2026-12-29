/**
 * Step 3 of the Import Lesson wizard (#4370): the lesson is saved, open it.
 *
 * @example
 * <ImportLessonDone entry={entry} title="Spanish" onClose={close} />
 */

import { Button } from "@/components/ui/button";
import { useI18n } from "../../../../hooks/ui/useI18n";
import type { ContentSetEntry } from "../../../../storage/types";
import { IMPORT_BUTTON_ROW } from "../table-import-styles";

export interface ImportLessonDoneProps {
  entry: ContentSetEntry;
  title: string;
  onOpenLesson?: (entry: ContentSetEntry) => void;
  onClose: () => void;
}

export default function ImportLessonDone({
  entry,
  title,
  onOpenLesson,
  onClose,
}: ImportLessonDoneProps) {
  const { t } = useI18n();
  return (
    <>
      <p className="m-0 text-fg-primary" data-testid="import-lesson-done">
        {t(
          "content.import_lesson.done_body",
          '"{title}" is now under My Lessons.',
        ).replace("{title}", () => title)}
      </p>
      <div className={IMPORT_BUTTON_ROW}>
        <Button
          type="button"
          variant={onOpenLesson ? "secondary" : "default"}
          data-testid="import-lesson-close"
          onClick={onClose}
        >
          {t("common.close", "Close")}
        </Button>
        {onOpenLesson && (
          <Button
            type="button"
            data-testid="import-lesson-open"
            onClick={() => onOpenLesson(entry)}
          >
            {t("content.import_lesson.open", "Open lesson")}
          </Button>
        )}
      </div>
    </>
  );
}
