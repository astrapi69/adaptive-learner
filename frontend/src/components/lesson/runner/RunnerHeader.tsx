/**
 * RunnerHeader (EXP-052 slices 1 and 3, refs #3169).
 *
 * The header of the runner shell in the variant the policy's ``exit``
 * selects:
 *
 * - ``{ backTo }`` (the four session runners): the session variant the
 *   pages render today, byte for byte: a back button to one fixed route
 *   under ``{prefix}-back-btn``, the full title as ``<h1>``, the subtitle
 *   under ``{prefix}-subtitle`` when the source carries one, then the
 *   optional header extension. The label reads the shared
 *   ``runner.back_to_dashboard`` (#3203): the same condition on every
 *   session runner, one catalog home.
 * - ``"back-button"`` (Error Replay, slice 3): the same session variant,
 *   labelled "Back to lesson" (``lesson.action.back_to_lesson``), leaving
 *   to the destination the source supplies (``RunnerSource.backTo``: the
 *   lesson the replay came from, or a flash round's origin). Without one
 *   no back button renders: a guessed history step could leave the app.
 * - ``"set-link"`` (the lesson, slice 4): the lesson variant, byte-identical
 *   to ``chrome/LessonHeader.tsx`` (position row, set link, compact title,
 *   credit) because it RENDERS that component from the source's
 *   ``lessonHeader`` set context. Without the context only the title shows.
 *
 * Every title, fixed or content text, breaks a long word instead of
 * widening the page (#2761, #3406): the base ``:where(h1)`` rule in
 * ``legacy/01-base.css`` hyphenates at a syllable and falls back to
 * ``overflow-wrap: anywhere``, so iOS WebKit no longer clips the sticky
 * footer's Next button (#1834 class). The ``<h1>`` itself stays unclassed.
 *
 * @example
 * <RunnerHeader policy={REVIEW_POLICY} source={source} headerExtra={headerExtra} />
 */

import { BookOpen } from "lucide-react";
import { useNavigate, type NavigateFunction } from "react-router";

import { useCompactHeader } from "../../../hooks/ui/useCompactHeader";
import { useI18n } from "../../../hooks/ui/useI18n";
import LessonHeader from "../chrome/LessonHeader";
import type { RunnerHeaderExtraRenderer, RunnerPolicy, RunnerSource } from "./types";

export interface RunnerHeaderProps {
  policy: Pick<RunnerPolicy, "testIdPrefix" | "exit">;
  source: RunnerSource;
  headerExtra?: RunnerHeaderExtraRenderer;
}

type Translate = (key: string, fallback?: string) => string;

interface BackAction {
  label: string;
  onBack: () => void;
}

/** The back button of the policy's exit, or ``null`` when there is none to render. */
function backActionOf(
  exit: RunnerPolicy["exit"],
  backTo: string | undefined,
  navigate: NavigateFunction,
  t: Translate,
): BackAction | null {
  // The lesson's "set-link" exit has no back button; its header is the
  // LessonHeader variant above (this fallback only serves a source
  // without the set context).
  if (exit === "set-link") return null;
  if (exit === "back-button") {
    if (!backTo) return null;
    return {
      label: t("lesson.action.back_to_lesson", "Back to lesson"),
      onBack: () => navigate(backTo),
    };
  }
  return {
    label: t("runner.back_to_dashboard", "Back to Dashboard"),
    onBack: () => navigate(exit.backTo),
  };
}

/** Compact single-line header for narrow viewports or open keyboard (#3173).
 *
 * Shows position + step on one line plus an Options button. The full header
 * (set link, title, credit) moves into the options panel. Called only when
 * the runner is in compact mode; mounts ``useCompactHeader`` unconditionally
 * so the React Hooks rules stay satisfied.
 */
export function CompactHeader({
  policy,
  source,
}: {
  policy: Pick<RunnerPolicy, "testIdPrefix" | "exit">;
  source: RunnerSource;
}) {
  const {t} = useI18n();
  const navigate = useNavigate();
  const testId = (suffix: string) => `${policy.testIdPrefix}-${suffix}`;
  const {isCompact} = useCompactHeader();
  const back = backActionOf(policy.exit, source.backTo, navigate, t);

  // isCompact is always true here (the caller guards on it); keep the check
  // defensive so the component never renders the full header by mistake.
  if (!isCompact || !source.position) return null;

  return (
    <header
      className="lesson-header lesson-header--compact"
      data-testid={testId("compact-header")}
    >
      {back && (
        <button
          type="button"
          className="lesson-back-btn"
          onClick={back.onBack}
          data-testid={testId("back-btn")}
          aria-label={back.label}
        >
          <BookOpen size={16} aria-hidden="true" />
          {back.label}
        </button>
      )}
      {/* Single line: "Lektion 1 of 16 · Schritt 7 of 8" */}
      <div
        className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm text-fg-muted"
        data-testid={testId("compact-position")}
      >
        <span data-testid={testId("compact-position-label")}>
          {t("lesson.position", "Lesson {current} of {total}")
            .replace("{current}", String(source.position.index))
            .replace("{total}", String(source.position.total))}
        </span>
        <span data-testid={testId("compact-step-label")}>
          {t("lesson.step", "Step {current} of {total}")
            .replace("{current}", String(source.position.index + 1))
            .replace("{total}", String(source.position.total))}
          </span>
        </div>
      <button
        type="button"
        className="lesson-options-btn"
        data-testid={testId("compact-options")}
        aria-label={t("lesson.action.options", "Options")}
        title={t("lesson.action.options", "Options")}
      >
        <span className="sr-only">{t("lesson.action.options", "Options")}</span>
      </button>
    </header>
  );
}

/** Session header (back button, title, subtitle) or the lesson's own header. */
export default function RunnerHeader({ policy, source, headerExtra }: RunnerHeaderProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const testId = (suffix: string) => `${policy.testIdPrefix}-${suffix}`;
  const back = backActionOf(policy.exit, source.backTo, navigate, t);
  // Call unconditionally so the Hooks rules stay satisfied; the result is
  // only used when source.position exists (non-Endless runs).
  const {isCompact} = useCompactHeader();

  // The lesson (slice 4): render the existing LessonHeader from the
  // source's set context — one component, byte-identical markup.
  if (policy.exit === "set-link" && source.lessonHeader) {
    const h = source.lessonHeader;
    return (
      <LessonHeader
        lesson={h.lesson}
        setTitle={h.setTitle}
        setTitlePending={h.setTitlePending}
        position={h.position}
        prevHref={h.prevHref}
        nextHref={h.nextHref}
        setHref={h.setHref}
      />
    );
  }

  // On narrow viewports or with the keyboard open the header collapses to a
  // single line: position + step, with the set link and lesson title moving
  // into the options panel (#3173). The full header stays on desktop.
  if (isCompact && source.position) {
    return <CompactHeader policy={policy} source={source} />;
  }

  return (
    <header className="lesson-header">
      {back && (
        <button
          type="button"
          className="lesson-back-btn"
          onClick={back.onBack}
          data-testid={testId("back-btn")}
          aria-label={back.label}
        >
          <BookOpen size={16} aria-hidden="true" />
          {back.label}
        </button>
      )}
      <h1>{source.title}</h1>
      {source.subtitle && (
        <p className="lesson-description" data-testid={testId("subtitle")}>
          {source.subtitle}
        </p>
      )}
      {headerExtra?.(source)}
    </header>
  );
}
