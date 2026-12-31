/**
 * Step 2 of the Import Lesson wizard (#4370): what the text or file holds.
 * A lesson is shown with its numbers, a fault with a message the learner can
 * hand back to the AI, and a table or a running text with the way to the
 * place that reads it.
 *
 * @example
 * <ImportLessonCheck wizard={wizard} onContinueAsTable={openTableImport} />
 */

import { Button } from "@/components/ui/button";
import type { LessonImport } from "../../../../hooks/content/import/useLessonImport";
import { useI18n } from "../../../../hooks/ui/useI18n";
import type {
  ImportedSet,
  ImportParseResult,
} from "../../../../lib/content/lesson/fork/lesson-import";
import FormHint from "../../../../shared/forms/FormHint";
import { copyToClipboard } from "../../../../utils/clipboard";
import { notify } from "../../../../utils/notify";
import ImportLessonText from "./ImportLessonText";
import { IMPORT_BUTTON_ROW } from "../table-import-styles";

export interface ImportLessonCheckProps {
  wizard: LessonImport;
  onContinueAsTable?: (text: string) => void;
  onContinueAsText?: (text: string) => void;
}

export default function ImportLessonCheck({
  wizard,
  onContinueAsTable,
  onContinueAsText,
}: ImportLessonCheckProps) {
  const { result, collision } = wizard;
  if (!result) return null;
  return (
    <>
      <div aria-live="polite" className="flex flex-col gap-2">
        {result.set && <Preview set={result.set} />}
        <Skipped result={result} />
        {!result.ok && (
          <Problem
            result={result}
            text={wizard.text}
            onContinueAsTable={onContinueAsTable}
            onContinueAsText={onContinueAsText}
          />
        )}
      </div>
      {!result.ok && wizard.fromText && <ImportLessonText wizard={wizard} />}
      {collision ? <Collision wizard={wizard} /> : <Actions wizard={wizard} />}
    </>
  );
}

function Preview({ set }: { set: ImportedSet }) {
  const { t } = useI18n();
  const exercises = set.lessons.reduce(
    (sum, lesson) =>
      sum + lesson.steps.filter((step) => step.type === "exercise").length,
    0,
  );
  return (
    <>
      <FormHint data-testid="import-lesson-preview">
        {t(
          "content.import_lesson.preview",
          "{title} · {lang} · Lessons: {lessons} · Exercises: {exercises}",
        )
          .replace("{title}", () => set.title)
          .replace("{lang}", set.language.toUpperCase())
          .replace("{lessons}", String(set.lessons.length))
          .replace("{exercises}", String(exercises))}
      </FormHint>
      {set.lessons.length > 1 && (
        <ol
          className="m-0 list-decimal pl-6 text-sm text-fg-primary"
          data-testid="import-lesson-list"
        >
          {set.lessons.map((lesson) => (
            <li key={lesson.id}>{lesson.title}</li>
          ))}
        </ol>
      )}
    </>
  );
}

function Skipped({ result }: { result: ImportParseResult }) {
  const { t } = useI18n();
  if (!result.skipped?.length) return null;
  return (
    <FormHint variant="warning" data-testid="import-lesson-skipped">
      {t(
        "content.import_lesson.skipped",
        "{n} lesson(s) were skipped because they failed validation.",
      ).replace("{n}", String(result.skipped.length))}
    </FormHint>
  );
}

/** The message for each cause, in the UI language. */
function useProblemText(result: ImportParseResult): string {
  const { t } = useI18n();
  switch (result.problem) {
    case "truncated":
      return t(
        "content.import_lesson.truncated",
        "The answer is incomplete. Ask the AI for the whole lesson.",
      );
    case "table":
      return t(
        "content.import_lesson.looks_like_table",
        "This looks like a table, not a finished lesson.",
      );
    case "text":
      return t(
        "content.import_lesson.looks_like_text",
        'This is running text, not a finished lesson. "Create a lesson" can have the AI turn it into one; that needs an AI key.',
      );
    case "unknown":
      return t(
        "content.import_lesson.unknown",
        "No lesson found. You can paste a lesson as JSON, a set in text form, a table, or a longer text.",
      );
    default:
      return `${t("content.import_lesson.invalid", "Cannot be imported")}: ${result.error ?? ""}`;
  }
}

function Problem({
  result,
  text,
  onContinueAsTable,
  onContinueAsText,
}: Omit<ImportLessonCheckProps, "wizard"> & {
  result: ImportParseResult;
  text: string;
}) {
  const { t } = useI18n();
  const message = useProblemText(result);
  const forAi = !result.problem || result.problem === "truncated";

  async function copyMessage() {
    const copied = await copyToClipboard(
      t(
        "content.import_lesson.message_for_ai",
        "Adaptive Learner could not import the lesson: {error} Please correct this and answer with the complete JSON.",
      ).replace("{error}", () => `${result.error}.`),
    );
    if (copied) {
      notify.success(
        t("content.import_lesson.message_copied", "Message copied."),
      );
    }
  }

  return (
    <>
      <FormHint
        variant="warning"
        data-testid="import-lesson-error"
        role="alert"
      >
        {message}
      </FormHint>
      <div className="flex flex-wrap gap-2">
        {forAi && (
          <Button
            type="button"
            variant="secondary"
            data-testid="import-lesson-copy-message"
            onClick={() => void copyMessage()}
          >
            {t(
              "content.import_lesson.copy_message",
              "Copy the message for the AI",
            )}
          </Button>
        )}
        {result.problem === "table" && text && onContinueAsTable && (
          <Button
            type="button"
            data-testid="import-lesson-continue-table"
            onClick={() => onContinueAsTable(text)}
          >
            {t(
              "content.import_lesson.continue_table",
              "Continue in Import table",
            )}
          </Button>
        )}
        {result.problem === "text" && text && onContinueAsText && (
          <Button
            type="button"
            data-testid="import-lesson-continue-text"
            onClick={() => onContinueAsText(text)}
          >
            {t(
              "content.import_lesson.continue_text",
              "Continue in Create a lesson",
            )}
          </Button>
        )}
      </div>
    </>
  );
}

function Actions({ wizard }: { wizard: LessonImport }) {
  const { t } = useI18n();
  const correcting = !wizard.result?.ok && wizard.fromText;
  return (
    <div className={IMPORT_BUTTON_ROW}>
      <Button
        type="button"
        variant="secondary"
        data-testid="import-lesson-back"
        onClick={wizard.back}
        disabled={wizard.busy}
      >
        {t("common.back", "Back")}
      </Button>
      {correcting && (
        <Button
          type="button"
          variant="secondary"
          data-testid="import-lesson-check"
          onClick={wizard.check}
          disabled={!wizard.text.trim()}
        >
          {t("content.import_lesson.check", "Check")}
        </Button>
      )}
      <Button
        type="button"
        data-testid="import-lesson-confirm"
        onClick={() => void wizard.run("ask")}
        disabled={wizard.busy || !wizard.result?.ok}
      >
        {wizard.busy
          ? t("common.loading", "Loading…")
          : t("content.import_lesson.import", "Import")}
      </Button>
    </div>
  );
}

function Collision({ wizard }: { wizard: LessonImport }) {
  const { t } = useI18n();
  return (
    <div data-testid="import-lesson-collision">
      <p className="text-[0.95rem] font-medium">
        {t(
          "content.import_lesson.collision_title",
          "This lesson already exists",
        )}
      </p>
      <FormHint>
        {t(
          "content.import_lesson.collision_body",
          "A saved lesson set already uses this identifier. Overwrite it, import a separate copy, or cancel?",
        )}
      </FormHint>
      <FormHint data-testid="import-lesson-copy-progress-note">
        {t(
          "create_lesson.copy_progress_note",
          "A copy starts without learning progress; the original keeps its progress and review cards.",
        )}
      </FormHint>
      <div className={IMPORT_BUTTON_ROW}>
        <Button
          type="button"
          variant="secondary"
          data-testid="import-lesson-cancel"
          onClick={wizard.leaveCollision}
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          data-testid="import-lesson-copy"
          onClick={() => void wizard.run("copy")}
        >
          {t("content.import_lesson.copy", "Import as copy")}
        </Button>
        <Button
          type="button"
          data-testid="import-lesson-overwrite"
          onClick={() => void wizard.run("overwrite")}
        >
          {t("content.import_lesson.overwrite", "Overwrite")}
        </Button>
      </div>
    </div>
  );
}
