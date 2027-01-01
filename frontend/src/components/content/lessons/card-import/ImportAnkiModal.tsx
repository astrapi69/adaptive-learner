/**
 * "Import Anki deck" (#4253): choose a deck package (``.apkg``) exported
 * from Anki and get its cards as lessons with exercises in "My Lessons",
 * without AI. The first stage reads the legacy export; a package in Anki's
 * current format is recognised and answered with how to export it instead.
 *
 * @example
 * <ImportAnkiModal open={open} onCancel={close} onImported={reload} />
 */

import { Button } from "@/components/ui/button";
import ModalShell from "@/shared/feedback/ModalShell";
import {
  useAnkiImport,
  type AnkiImport,
} from "../../../../hooks/content/import/useAnkiImport";
import { useI18n } from "../../../../hooks/ui/useI18n";
import {
  APKG_LIMITS,
  type AnkiPackageProblem,
} from "../../../../lib/anki/apkg-reader";
import FormHint from "../../../../shared/forms/FormHint";
import SetDataFields from "./SetDataFields";
import { IMPORT_BUTTON_ROW } from "../table-import-styles";

export interface ImportAnkiModalProps {
  open: boolean;
  onCancel: () => void;
  /** Called after the lessons are saved. */
  onImported: () => void;
}

/** The dialog; its state starts fresh each time it opens. */
export default function ImportAnkiModal({
  open,
  onCancel,
  onImported,
}: ImportAnkiModalProps) {
  const { t } = useI18n();
  return (
    <ModalShell
      open={open}
      title={t("content.import_anki.modal_title", "Import an Anki deck")}
      closeLabel={t("common.close", "Close")}
      onClose={onCancel}
      testId="import-anki-modal"
    >
      <ImportAnkiForm onCancel={onCancel} onImported={onImported} />
    </ModalShell>
  );
}

function ImportAnkiForm({
  onCancel,
  onImported,
}: Omit<ImportAnkiModalProps, "open">) {
  const { t } = useI18n();
  const anki = useAnkiImport({ onImported });
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (anki.canImport) void anki.submit();
      }}
    >
      <DeckFile anki={anki} />
      {anki.problem && <DeckProblem problem={anki.problem} />}
      {anki.deck && <DeckSummary anki={anki} />}
      {anki.deck && (
        <SetDataFields
          title={anki.title}
          onTitle={anki.setTitle}
          pair={anki.pair}
          onPair={anki.setPair}
          level={anki.level}
          onLevel={anki.setLevel}
          testIdPrefix="import-anki"
        />
      )}
      {anki.deck && (
        <FormHint data-testid="import-anki-rights">
          {t(
            "content.import_anki.rights_hint",
            "A deck is often someone else's work, so an imported deck cannot be shared with the community.",
          )}
        </FormHint>
      )}
      <div className={IMPORT_BUTTON_ROW}>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          data-testid="import-anki-cancel"
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          disabled={!anki.canImport}
          data-testid="import-anki-confirm"
        >
          {anki.busy
            ? t("common.loading", "Loading…")
            : t("content.import_lesson.import", "Import")}
        </Button>
      </div>
    </form>
  );
}

function DeckFile({ anki }: { anki: AnkiImport }) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-fg-primary">
      {t("content.import_anki.file_label", "Choose an Anki deck (.apkg)")}
      <input
        type="file"
        accept=".apkg"
        className="font-normal"
        disabled={anki.busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void anki.loadFile(file);
        }}
        data-testid="import-anki-file"
      />
      <FormHint>
        {t(
          "content.import_anki.file_hint",
          'Export the deck in Anki as an .apkg file with "Support older Anki versions" switched on.',
        )}
      </FormHint>
    </label>
  );
}

/** Why the chosen file was not read, and what to do about it. */
function DeckProblem({ problem }: { problem: AnkiPackageProblem }) {
  const { t } = useI18n();
  const messages: Record<AnkiPackageProblem, string> = {
    current_format: t(
      "content.import_anki.problem_current_format",
      'This file is in Anki\'s current format, which cannot be read yet. Export the deck again in Anki with "Support older Anki versions" switched on.',
    ),
    not_a_package: t(
      "content.import_anki.problem_not_a_package",
      "This file is not an Anki deck package (.apkg).",
    ),
    unreadable: t(
      "content.import_anki.problem_unreadable",
      "The deck in this file could not be read.",
    ),
    too_large: t(
      "content.import_anki.problem_too_large",
      "The deck is too large. A file of up to {max} MB can be imported.",
    ).replace("{max}", String(APKG_LIMITS.file / (1024 * 1024))),
  };
  return (
    <FormHint
      variant="warning"
      role="alert"
      data-testid="import-anki-problem"
      data-problem={problem}
    >
      {messages[problem]}
    </FormHint>
  );
}

/** What the deck yields, and what is left out and why. */
function DeckSummary({ anki }: { anki: AnkiImport }) {
  const { t } = useI18n();
  if (!anki.deck) return null;
  const { skipped, mergedNotes, soundNotes, missingImages } = anki.deck;
  const skippedNotes = skipped.empty + skipped.tooLong + skipped.unsupported;
  return (
    <div aria-live="polite" className="flex flex-col gap-1">
      <FormHint data-testid="import-anki-summary">
        {t(
          "content.import_table.summary",
          "Cards: {cards} · Lessons: {lessons}",
        )
          .replace("{cards}", String(anki.cardCount))
          .replace("{lessons}", String(anki.lessonCount))}
      </FormHint>
      {!anki.enoughCards && (
        <FormHint variant="warning" data-testid="import-anki-too-few">
          {t(
            "content.import_table.too_few",
            "A lesson needs at least 4 cards.",
          )}
        </FormHint>
      )}
      {skippedNotes > 0 && (
        <FormHint variant="warning" data-testid="import-anki-skipped">
          {t(
            "content.import_anki.skipped",
            "Notes left out: {n}. A side is empty, a text is too long, or a cloze note has no gap that can be asked.",
          ).replace("{n}", String(skippedNotes))}
        </FormHint>
      )}
      {mergedNotes > 0 && (
        <FormHint data-testid="import-anki-merged">
          {t(
            "content.import_anki.merged",
            "Notes with a repeated front: {n}. Each front becomes one card that accepts all its translations.",
          ).replace("{n}", String(mergedNotes))}
        </FormHint>
      )}
      {soundNotes > 0 && (
        <FormHint data-testid="import-anki-sound">
          {t(
            "content.import_anki.sound",
            "Notes with audio: {n}. Audio is not imported; these cards come without it.",
          ).replace("{n}", String(soundNotes))}
        </FormHint>
      )}
      {missingImages.length > 0 && (
        <FormHint variant="warning" data-testid="import-anki-missing-images">
          {t(
            "content.import_anki.missing_images",
            "Pictures that could not be taken over: {n}. These cards stay without a picture.",
          ).replace("{n}", String(missingImages.length))}
        </FormHint>
      )}
    </div>
  );
}
