/**
 * App-specific status badges + toggles for the top Navigation bar
 * (extracted for the complexity burn-down #451). These encode
 * Adaptive-Learner concepts (app mode, the theme) and use the app
 * i18n, so they stay app-specific — unlike the generic
 * `shared/MenuToggleButton`.
 *
 * The cryptic nav status dots were removed in #852: sync pairing lives
 * in Settings > Data > Sync, and offline state is the `OfflineIndicator`
 * banner — neither belongs as a bare dot in the nav.
 */

import { Moon, Sun } from "lucide-react";
import { NavLink } from "react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "../../hooks/ui/useI18n";

/** "AI+Content" vs "Content"-only mode badge (links to the content browser). */
export function NavModeBadge({ mode }: { mode: string }) {
  const { t } = useI18n();
  // WCAG 2.5.3 (#2539): the accessible name is COMPOSED from the visible
  // badge text plus the action, never written as a parallel sentence. A
  // separate translated label drifted from the visible text (it read
  // "Modus: KI + Inhalte" against a visible "KI+Inhalte", so the visible
  // string was not even a substring) and speech input could not match it.
  const badgeText =
    mode === "ai-augmented"
      ? t("nav.mode_badge_ai", "AI+Content")
      : t("nav.mode_badge_content", "Content");
  return (
    <NavLink
      to="/content"
      // #3123 - no extra left margin on phones; the bar's gap already
      // separates the badge and the pixels are needed for the logo.
      className={`nav-mode-badge nav-mode-badge-${mode} max-sm:ml-0`}
      data-testid="nav-mode-badge"
      data-mode={mode}
      title={
        mode === "ai-augmented"
          ? t(
              "nav.mode_badge_tooltip_ai",
              "AI provider configured - exercises use AI for wrong answers + hints. Tap to browse content sets.",
            )
          : t(
              "nav.mode_badge_tooltip_content",
              "No API key configured - using pre-built content only. Add a key in Settings to enable AI features.",
            )
      }
      aria-label={`${badgeText}, ${t("nav.mode_badge_action", "browse content")}`}
    >
      {badgeText}
    </NavLink>
  );
}

/**
 * Light / dark theme toggle button. The label and the icon name the side a
 * tap leads to, so they follow ``dark``, the family of the shown theme, and
 * not the theme's id: six themes are dark (#4345).
 */
export function NavThemeToggle({
  dark,
  tooltipsOn,
  onToggle,
}: {
  dark: boolean;
  tooltipsOn: boolean;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const label = dark
    ? t("nav.theme_to_light", "Switch to light theme")
    : t("nav.theme_to_dark", "Switch to dark theme");
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      // #3339 - `shrink-0`: a crowded bar squeezed the round toggle.
      className="nav-theme-toggle max-sm:ml-0 shrink-0"
      data-testid="nav-theme-toggle"
      onClick={onToggle}
      aria-label={label}
      title={tooltipsOn ? label : undefined}
    >
      {dark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </Button>
  );
}
