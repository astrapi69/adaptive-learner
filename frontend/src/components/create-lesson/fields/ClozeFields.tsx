/**
 * The cloze part of the inline exercise editor: the sentence, the accepted
 * answers per blank, how the learner answers and, where words are offered,
 * the wrong ones (#3927).
 *
 * @example
 * <ClozeFields draft={draft} onPatch={(next) => setDraft({ ...draft, ...next })} />
 */

import { cn } from "@/lib/utils";
import { useI18n } from "../../../hooks/ui/useI18n";
import FormHint from "../../../shared/forms/FormHint";
import StringListEditor from "../../../shared/forms/StringListEditor";
import { suggestClozeSentence } from "../../../lib/ai/suggest/exercise-suggest";
import { countClozeMarkers } from "../../../lib/exercises";
import type {
  ContentLessonClozeBlank,
  ContentLessonExercise,
} from "../../../storage/types";
import AiSuggestButton from "./AiSuggestButton";

export interface ClozeFieldsProps {
  draft: ContentLessonExercise;
  onPatch: (patch: Partial<ContentLessonExercise>) => void;
}

type AnswerMode = "type" | "select" | "tiles";

/** The answer form of a cloze with blanks; ``null`` for ``multiselect``,
 *  which has no blanks and cannot switch without losing its answers. */
function answerMode(draft: ContentLessonExercise): AnswerMode | null {
  if (draft.cloze_mode === "multiselect") return null;
  return draft.cloze_mode ?? "type";
}

/** Typing, picking an option, or the word bank. The wrong answers stay in
 *  the draft when the author switches, so switching back loses nothing. */
function AnswerModeChoice({
  id,
  mode,
  onChange,
}: {
  id: string;
  mode: AnswerMode;
  onChange: (mode: AnswerMode) => void;
}) {
  const { t } = useI18n();
  const choices: { value: AnswerMode; label: string }[] = [
    {
      value: "type",
      label: t("create_lesson.exercises.edit.cloze_mode_type", "Type"),
    },
    {
      value: "select",
      label: t(
        "create_lesson.exercises.edit.cloze_mode_select",
        "Pick an option",
      ),
    },
    {
      value: "tiles",
      label: t("create_lesson.exercises.edit.cloze_mode_tiles", "Word bank"),
    },
  ];
  return (
    <fieldset
      className="m-0 flex flex-col gap-1.5 border-0 p-0"
      data-testid={`exercise-edit-cloze-mode-${id}`}
    >
      <legend className="text-sm font-medium text-fg-primary">
        {t(
          "create_lesson.exercises.edit.cloze_mode_label",
          "How do learners answer?",
        )}
      </legend>
      <div className="flex w-fit max-w-full flex-wrap rounded-md border border-border bg-bg-elevated p-0.5">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={cn(
              "relative inline-flex min-h-11 cursor-pointer items-center rounded-[0.3rem] px-3 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
              mode === choice.value
                ? "bg-accent text-[var(--accent-fg)]"
                : "text-fg-secondary hover:text-fg-primary",
            )}
          >
            <input
              type="radio"
              name={`exercise-edit-cloze-mode-radio-${id}`}
              className="sr-only"
              checked={mode === choice.value}
              data-testid={`exercise-edit-cloze-mode-${choice.value}-${id}`}
              onChange={() => onChange(choice.value)}
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The wrong words offered beside the answers. */
function WrongAnswers({
  id,
  values,
  optional,
  onChange,
}: {
  id: string;
  values: string[];
  optional: boolean;
  onChange: (values: string[]) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-1.5">
      <StringListEditor
        values={values}
        onChange={onChange}
        label={t(
          "create_lesson.exercises.edit.cloze_wrong_label",
          "Wrong answers",
        )}
        addButtonLabel={t("create_lesson.exercises.edit.accept_add", "Add")}
        removeItemLabel={t(
          "create_lesson.exercises.edit.cloze_wrong_remove",
          "Remove wrong answer",
        )}
        placeholder={t(
          "create_lesson.exercises.edit.cloze_wrong_placeholder",
          "Wrong answer",
        )}
        testIdPrefix={`exercise-edit-cloze-wrong-${id}`}
      />
      {optional && (
        <FormHint as="p">
          {t(
            "create_lesson.exercises.edit.cloze_wrong_tiles_hint",
            "Optional. Without wrong answers, only the order of the words is left to find.",
          )}
        </FormHint>
      )}
    </div>
  );
}

export default function ClozeFields({ draft, onPatch }: ClozeFieldsProps) {
  const { t } = useI18n();
  const id = draft.id;
  const markers = countClozeMarkers(draft.sentence);
  const blanks = draft.blanks ?? [];
  const mode = answerMode(draft);

  // Offer an AI sentence only while the sentence is still the conversion's
  // bare placeholder (a single ``___`` and nothing else) and there is an
  // answer to build around — never over a sentence the author already wrote.
  const clozeAnswer = blanks[0]?.accept?.[0]?.trim() ?? "";
  const sentenceIsPlaceholder = (draft.sentence ?? "").trim() === "___";
  const canSuggestSentence = clozeAnswer.length > 0 && sentenceIsPlaceholder;

  function setBlankAccept(index: number, accept: string[]) {
    const next: ContentLessonClozeBlank[] = [];
    for (let i = 0; i < markers; i++) {
      const source = blanks[i] ?? { accept: [] };
      next.push(i === index ? { ...source, accept } : source);
    }
    onPatch({ blanks: next });
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="form-field flex flex-col gap-1.5">
        <span className="text-sm font-medium text-fg-primary">
          {t(
            "create_lesson.exercises.edit.sentence_label",
            "Sentence (use ___ for each blank)",
          )}
        </span>
        <textarea
          rows={2}
          maxLength={1000}
          value={draft.sentence ?? ""}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          data-testid={`exercise-edit-sentence-${id}`}
          onChange={(e) => onPatch({ sentence: e.target.value })}
        />
        <FormHint as="span">
          {t(
            "create_lesson.exercises.edit.sentence_hint",
            "Mark each blank with ___ (three underscores).",
          )}
        </FormHint>
      </label>
      {canSuggestSentence && (
        <AiSuggestButton
          run={(provider) => suggestClozeSentence(draft, provider)}
          isEmpty={(sentence) => sentence === null}
          onResult={(sentence) => {
            if (sentence) onPatch({ sentence });
          }}
          label={t(
            "create_lesson.suggest.cloze_sentence",
            "Suggest a sentence with AI",
          )}
          emptyLabel={t(
            "create_lesson.suggest.cloze_sentence_empty",
            "No usable sentence — write one by hand.",
          )}
          testId={`exercise-edit-cloze-suggest-${id}`}
        />
      )}
      {Array.from({ length: markers }, (_v, i) => (
        <StringListEditor
          key={i}
          values={blanks[i]?.accept ?? []}
          onChange={(next) => setBlankAccept(i, next)}
          label={t(
            "create_lesson.exercises.edit.blank_label",
            "Blank {n}: accepted answers",
          ).replace("{n}", String(i + 1))}
          addButtonLabel={t("create_lesson.exercises.edit.accept_add", "Add")}
          removeItemLabel={t(
            "create_lesson.exercises.edit.accept_remove",
            "Remove accepted answer",
          )}
          placeholder={t(
            "create_lesson.exercises.edit.accept_placeholder",
            "Accepted answer",
          )}
          testIdPrefix={`exercise-edit-blank-${id}-${i}`}
        />
      ))}
      {mode && (
        <AnswerModeChoice
          id={id}
          mode={mode}
          onChange={(cloze_mode) => onPatch({ cloze_mode })}
        />
      )}
      {(mode === "select" || mode === "tiles") && (
        <WrongAnswers
          id={id}
          values={draft.distractors ?? []}
          optional={mode === "tiles"}
          onChange={(distractors) => onPatch({ distractors })}
        />
      )}
    </div>
  );
}
