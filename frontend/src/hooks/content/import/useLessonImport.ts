/**
 * State of the Import Lesson wizard (#4370): insert a text or a file, check
 * what it holds, import it. The reading rules live in
 * ``lib/content/lesson/fork/lesson-import``, the save in the
 * ``importLessonSet`` use case.
 *
 * @example
 * const wizard = useLessonImport({onImported: reload});
 * <textarea value={wizard.text} onChange={(e) => wizard.setText(e.target.value)} />
 */

import { useState } from "react";

import {
  importLessonSet,
  lessonImportPorts,
  type LessonImportMode,
} from "../../../application/content";
import {
  parseImportFile,
  parseImportText,
  type ImportParseResult,
} from "../../../lib/content/lesson/fork/lesson-import";
import type { ContentSetEntry } from "../../../storage/types";
import { readFromClipboard } from "../../../utils/clipboard";
import { notify } from "../../../utils/notify";
import { useI18n } from "../../ui/useI18n";

/** The wizard's steps, in order. */
export type LessonImportStep = "insert" | "check" | "done";

export interface UseLessonImportOptions {
  /** The own sets the host already holds; without them they are read. */
  existingSetIds?: Set<string>;
  /** Called after the set is saved. */
  onImported: () => void;
}

/** Drive the Import Lesson wizard. */
export function useLessonImport({
  existingSetIds,
  onImported,
}: UseLessonImportOptions) {
  const { t } = useI18n();
  const [step, setStep] = useState<LessonImportStep>("insert");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportParseResult | null>(null);
  const [fromText, setFromText] = useState(false);
  const [collision, setCollision] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clipboardBlocked, setClipboardBlocked] = useState(false);
  const [saved, setSaved] = useState<{
    entry: ContentSetEntry;
    title: string;
  } | null>(null);

  function show(next: ImportParseResult, isText: boolean) {
    setResult(next);
    setFromText(isText);
    setCollision(false);
    setStep("check");
  }

  async function loadFile(file: File) {
    setText("");
    show(await parseImportFile(file), false);
  }

  /** Paste and check at once, so that the copied answer needs one tap. */
  async function pasteFromClipboard() {
    const pasted = await readFromClipboard();
    setClipboardBlocked(pasted === null);
    if (!pasted) return;
    setText(pasted);
    show(parseImportText(pasted), true);
  }

  async function run(mode: LessonImportMode) {
    if (!result?.set) return;
    setCollision(false);
    setBusy(true);
    try {
      const outcome = await importLessonSet(
        result.set,
        mode,
        lessonImportPorts(t, existingSetIds),
      );
      if (outcome.status === "collision") {
        setCollision(true);
        return;
      }
      setSaved(outcome);
      setStep("done");
      notify.success(t("content.import_lesson.imported", "Lesson imported."));
      onImported();
    } catch (error) {
      notify.error(
        t("content.import_lesson.failed", "Could not import the lesson."),
        { error },
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    step,
    text,
    setText,
    /** Check the text in the field. */
    check: () => show(parseImportText(text), true),
    loadFile,
    pasteFromClipboard,
    clipboardBlocked,
    result,
    /** The result is about the text in the field, not about a file. */
    fromText,
    collision,
    leaveCollision: () => setCollision(false),
    back: () => setStep("insert"),
    busy,
    run,
    saved,
  };
}

/** What {@link useLessonImport} returns. */
export type LessonImport = ReturnType<typeof useLessonImport>;
