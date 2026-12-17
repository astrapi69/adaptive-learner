/**
 * SourceTheoryLink (#4137).
 *
 * The "Re-read theory" link of a runner step that carries its source
 * lesson's context (``step.review_source``, set by the review synthesis).
 * A review mixes exercises from several lessons and has no theory steps of
 * its own, so the link does not jump inside the run as the lesson page's
 * link does (#140): it opens the source lesson's related theory in a
 * dialog headed by that lesson's title, and the run keeps its step.
 *
 * Self-hiding, like the lesson page's ``ExerciseTheoryReadLink``: renders
 * nothing when the runner's policy offers no theory link, the mode hides
 * the recap (exam, timed, ...) or the step has no theory step.
 *
 * @example
 * <SourceTheoryLink testIdPrefix="review" step={step} enabled={policy.theoryLink} />
 */

import { useState } from "react";
import { BookOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import TheoryBody from "./TheoryBody";
import { useI18n } from "../../../hooks/ui/useI18n";
import { useLessonMode } from "../../../hooks/lesson/modes/useLessonMode";
import type { ContentLessonStep } from "../../../storage/types";
import type { RunnerTestIdPrefix } from "../runner/types";

export interface SourceTheoryLinkProps {
  testIdPrefix: RunnerTestIdPrefix;
  step: ContentLessonStep;
  /** The runner policy's ``theoryLink`` column. */
  enabled: boolean;
}

/** The link plus its dialog, or nothing when no theory can be offered. */
export default function SourceTheoryLink({
  testIdPrefix,
  step,
  enabled,
}: SourceTheoryLinkProps) {
  const { t } = useI18n();
  const { showTheoryRecap } = useLessonMode();
  const [open, setOpen] = useState(false);
  const source = step.review_source;
  const theory = source?.theory ?? null;
  if (
    !enabled ||
    !showTheoryRecap ||
    step.type === "theory" ||
    !source ||
    !theory
  ) {
    return null;
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto min-h-11 gap-1.5 px-3 py-1.5 text-[var(--fg-secondary)] hover:text-[var(--accent-text)]"
          data-testid={`${testIdPrefix}-theory-link`}
        >
          <BookOpen size={14} aria-hidden="true" />
          {t("lesson.exercise.reread_theory", "Re-read theory")}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[85vh] max-w-2xl overflow-y-auto"
        closeLabel={t("common.close", "Close")}
        data-testid={`${testIdPrefix}-theory-dialog`}
        // Radix links the description itself; without one, opt out of
        // ``aria-describedby`` explicitly instead of a dangling reference.
        {...(theory.title ? {} : { "aria-describedby": undefined })}
      >
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">
            {source.lesson_title}
          </DialogTitle>
          {theory.title ? (
            <DialogDescription className="wrap-anywhere">
              {theory.title}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        <TheoryBody
          testId={`${testIdPrefix}-theory-dialog-body`}
          body={theory.body ?? ""}
          exampleUrl={theory.example_url}
          exampleLabel={theory.example_label}
          examples={theory.examples}
        />
      </DialogContent>
    </Dialog>
  );
}
