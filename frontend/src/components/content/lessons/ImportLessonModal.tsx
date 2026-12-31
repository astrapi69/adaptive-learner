import ModalShell from "@/shared/feedback/ModalShell";
import {
  useLessonImport,
  type LessonImportStep,
} from "../../../hooks/content/import/useLessonImport";
import { useI18n } from "../../../hooks/ui/useI18n";
import type { ContentSetEntry } from "../../../storage/types";
import ImportLessonCheck from "./import-steps/ImportLessonCheck";
import ImportLessonDone from "./import-steps/ImportLessonDone";
import ImportLessonInsert from "./import-steps/ImportLessonInsert";

export interface ImportLessonModalProps {
  open: boolean;
  /** Close the dialog, after the import as well. */
  onCancel: () => void;
  /** Called after the set is saved; the dialog stays open on its last step. */
  onImported: () => void;
  /** Open the imported set; without it the last step offers only to close. */
  onOpenLesson?: (entry: ContentSetEntry) => void;
  /** Continue with a pasted table in Import table. */
  onContinueAsTable?: (text: string) => void;
  /** Continue with a pasted running text in the Lesson Creator. */
  onContinueAsText?: (text: string) => void;
  /** Ids of the own sets already saved, from the host's list in memory, so
   *  the check for a name collision needs no request. When omitted, the set
   *  list is read. */
  existingSetIds?: Set<string>;
}

const STEPS: readonly LessonImportStep[] = ["insert", "check", "done"];

/**
 * The Import Lesson wizard (Phase 59E, #1672, #4370): paste the answer of a
 * chat AI or choose a ``.json``, ``.zip`` or ``.txt`` file, see what it holds,
 * import it under "My Lessons". Nothing is saved before the content is
 * validated, and an own set with the same id is replaced only when the
 * learner says so. Works without a server, an account or an AI key.
 *
 * @example
 * <ImportLessonModal open={open} onCancel={close} onImported={reload} />
 */
export default function ImportLessonModal({
  open,
  onCancel,
  ...steps
}: ImportLessonModalProps) {
  const { t } = useI18n();
  return (
    <ModalShell
      open={open}
      title={t("content.import_lesson.modal_title", "Import a lesson")}
      closeLabel={t("common.close", "Close")}
      onClose={onCancel}
      testId="import-lesson-modal"
    >
      <Wizard onCancel={onCancel} {...steps} />
    </ModalShell>
  );
}

function Wizard({
  onCancel,
  onImported,
  onOpenLesson,
  onContinueAsTable,
  onContinueAsText,
  existingSetIds,
}: Omit<ImportLessonModalProps, "open">) {
  const { t } = useI18n();
  const wizard = useLessonImport({ existingSetIds, onImported });
  const names: Record<LessonImportStep, string> = {
    insert: t("content.import_lesson.step_insert", "Insert"),
    check: t("content.import_lesson.step_check", "Check"),
    done: t("content.import_lesson.step_done", "Done"),
  };
  return (
    <div className="flex flex-col gap-4">
      <p
        className="m-0 text-sm font-medium text-fg-muted"
        data-testid="import-lesson-step"
      >
        {t("content.import_lesson.step", "Step {n} of 3: {name}")
          .replace("{n}", String(STEPS.indexOf(wizard.step) + 1))
          .replace("{name}", () => names[wizard.step])}
      </p>
      {wizard.step === "insert" && (
        <ImportLessonInsert wizard={wizard} onCancel={onCancel} />
      )}
      {wizard.step === "check" && (
        <ImportLessonCheck
          wizard={wizard}
          onContinueAsTable={onContinueAsTable}
          onContinueAsText={onContinueAsText}
        />
      )}
      {wizard.step === "done" && wizard.saved && (
        <ImportLessonDone
          {...wizard.saved}
          onOpenLesson={onOpenLesson}
          onClose={onCancel}
        />
      )}
    </div>
  );
}
