/**
 * useCompactHeader (#3173) — decides whether the runner header should
 * collapse into a single compact line on narrow viewports or while the
 * keyboard covers the field.
 *
 * On phones the full header (set link, lesson title, position row,
 * credit) competes with the keyboard for screen real estate. This hook
 * reports ``true`` when the header should switch to its compact form:
 * a single line carrying position + step, with the set link and lesson
 * title moving into the options panel.
 *
 * Two independent triggers, OR-combined:
 *   - narrow viewport: ``window.innerWidth < 640px`` (phone width)
 *   - keyboard open:   ``visualViewport.height < 0.6 * screen.height``
 *
 * Returns a boolean plus the raw measurements so callers can log them
 * through the #1569 probe.
 */

import { useCallback, useEffect, useState } from "react";

import {
  appendVvLogEntry,
  vvDiagEnabled,
} from "../../../lib/diagnostics/vv-log";

/** Below this width the header goes compact, regardless of keyboard state. */
const COMPACT_BREAKPOINT_PX = 640;

/** The keyboard is considered open when the visual viewport shrinks below
 *  this share of the screen height. Matches the #3173 brainstorm. */
const KEYBOARD_OPEN_FRACTION = 0.6;

/** One measurement of the viewport/keyboard state. */
export interface CompactHeaderMeasure {
  innerWidth: number;
  screenHeight: number;
  visualViewportHeight: number;
  isCompact: boolean;
  reason: "narrow" | "keyboard" | "both" | "none";
}

export function useCompactHeader(): {
  /** True when the header should render compactly. */
  isCompact: boolean;
  /** The last measurement, for diagnostics logging. */
  measure: CompactHeaderMeasure;
} {
  const [measure, setMeasure] = useState<CompactHeaderMeasure>(() => {
    const { innerWidth, screen } = window;
    const vvH = window.visualViewport?.height ?? screen.height;
    const keyboardOpen = vvH < screen.height * KEYBOARD_OPEN_FRACTION;
    const narrow = innerWidth < COMPACT_BREAKPOINT_PX;
    const isCompact = narrow || keyboardOpen;
    return {
      innerWidth,
      screenHeight: screen.height,
      visualViewportHeight: vvH,
      isCompact,
      reason:
        narrow && keyboardOpen
          ? "both"
          : narrow
            ? "narrow"
            : keyboardOpen
              ? "keyboard"
              : "none",
    };
  });

  const recompute = useCallback(() => {
    const { innerWidth, screen } = window;
    const vvH = window.visualViewport?.height ?? screen.height;
    const keyboardOpen = vvH < screen.height * KEYBOARD_OPEN_FRACTION;
    const narrow = innerWidth < COMPACT_BREAKPOINT_PX;
    const isCompact = narrow || keyboardOpen;
    const next: CompactHeaderMeasure = {
      innerWidth,
      screenHeight: screen.height,
      visualViewportHeight: vvH,
      isCompact,
      reason:
        narrow && keyboardOpen
          ? "both"
          : narrow
            ? "narrow"
            : keyboardOpen
              ? "keyboard"
              : "none",
    };
    setMeasure(next);
    if (vvDiagEnabled() && next.isCompact) {
      appendVvLogEntry({
        kind: "hook",
        ts: Date.now(),
        fix: document.documentElement.dataset.vvfix ?? "off",
        decision: `compact-header:${next.reason}`,
        delta: next.visualViewportHeight,
        applied: next.isCompact ? 1 : 0,
        rootY: next.innerWidth,
      });
    }
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    recompute();
    window.addEventListener("resize", recompute);
    viewport?.addEventListener("resize", recompute);
    return () => {
      window.removeEventListener("resize", recompute);
      viewport?.removeEventListener("resize", recompute);
    };
  }, [recompute]);

  return { isCompact: measure.isCompact, measure };
}
