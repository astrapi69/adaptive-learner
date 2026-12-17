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
 * Below 640 px or with the keyboard open (``useCompactHeader``), the
 * session and back-button variants of an indexed run collapse into the
 * compact header (#3173, #4098): the back button and an Options
 * disclosure on one line, the title, the subtitle and the header extension
 * inside the disclosure.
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

import { useCompactHeader } from "./useCompactHeader";
import { useI18n } from "../../../hooks/ui/useI18n";
import LessonHeader from "../chrome/LessonHeader";
import LessonOptionsPanel from "../chrome/LessonOptionsPanel";
import type {
  RunnerHeaderExtraRenderer,
  RunnerPolicy,
  RunnerSource,
} from "./types";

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

/** The exit's back button under ``{prefix}-back-btn``, in both header forms. */
function BackButton({ back, testId }: { back: BackAction; testId: string }) {
  return (
    <button
      type="button"
      className="lesson-back-btn"
      onClick={back.onBack}
      data-testid={testId}
      aria-label={back.label}
    >
      <BookOpen size={16} aria-hidden="true" />
      {back.label}
    </button>
  );
}

interface CompactHeaderProps {
  testId: (suffix: string) => string;
  source: RunnerSource;
  back: BackAction | null;
  headerExtra?: RunnerHeaderExtraRenderer;
}

/**
 * The compact header for a narrow viewport or an open keyboard (#3173,
 * #4098): one line with the back button and the Options disclosure, whose
 * body holds what left the line (the title, the subtitle under
 * ``{prefix}-subtitle``, the header extension). The step stays in the
 * progress row right below, so the line repeats no position. The ``<h1>``
 * stays in the DOM, visually hidden, so the page keeps its heading for
 * screen readers; the title in the panel is hidden from them instead of
 * being read twice. The disclosure is ``LessonOptionsPanel`` (#1625), the
 * one the lesson already uses, under the runner's testid prefix.
 */
function CompactHeader({
  testId,
  source,
  back,
  headerExtra,
}: CompactHeaderProps) {
  return (
    <header
      className="lesson-header lesson-header--compact"
      data-testid={testId("compact-header")}
    >
      <h1 className="sr-only">{source.title}</h1>
      <LessonOptionsPanel
        summary=""
        className="px-0"
        testIdBase={testId("compact-options")}
        leading={
          back ? (
            <BackButton back={back} testId={testId("back-btn")} />
          ) : undefined
        }
      >
        <p
          aria-hidden="true"
          className="font-semibold text-fg-primary"
          data-testid={testId("compact-title")}
        >
          {source.title}
        </p>
        {source.subtitle && (
          <p className="lesson-description" data-testid={testId("subtitle")}>
            {source.subtitle}
          </p>
        )}
        {headerExtra?.(source)}
      </LessonOptionsPanel>
    </header>
  );
}

/** Session header (back button, title, subtitle) or the lesson's own header. */
export default function RunnerHeader({
  policy,
  source,
  headerExtra,
}: RunnerHeaderProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const testId = (suffix: string) => `${policy.testIdPrefix}-${suffix}`;
  const back = backActionOf(policy.exit, source.backTo, navigate, t);
  // Call unconditionally so the Hooks rules stay satisfied; the result is
  // only used when source.position exists (non-Endless runs).
  const { isCompact } = useCompactHeader();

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

  // On narrow viewports or with the keyboard open the header collapses to
  // one line (#3173, #4098). The full header stays on desktop, and the
  // Endless stream (no position) keeps it everywhere.
  if (isCompact && source.position) {
    return (
      <CompactHeader
        testId={testId}
        source={source}
        back={back}
        headerExtra={headerExtra}
      />
    );
  }

  return (
    <header className="lesson-header">
      {back && <BackButton back={back} testId={testId("back-btn")} />}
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
