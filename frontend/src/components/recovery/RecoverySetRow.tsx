/**
 * One affected set inside {@link RecoveryNotice} (#2161). Owns the two
 * user-triggered choices for its set and shows the NUMERIC result (a partial
 * relink is a valid, visible outcome). Restart is destructive, so it asks for
 * an inline confirm first. A set whose cards cannot be relinked any more
 * (#4365) gets ``onAcknowledge`` instead of ``onRestore``: it says how many
 * cards that are and offers to confirm. After either action completes it calls ``onDone`` so
 * the parent re-assesses and the notice reflects the new state.
 */

import { useState } from "react";

import { useI18n } from "../../hooks/ui/useI18n";
import { languageDisplayName } from "../../lib/content/language/language-names";
import { notify } from "../../utils/notify";
import type { RecoveryOutcome } from "../../lib/content/recovery/jkz-recovery-service";

type Translate = (key: string, fallback?: string) => string;

interface RecoverySetRowProps {
  setId: string;
  cardCount: number;
  /** Relink the cards; absent when none of them can be relinked. */
  onRestore?: () => Promise<RecoveryOutcome>;
  /** The learner has read that the cards cannot be relinked. */
  onAcknowledge?: () => void;
  onRestart: () => Promise<void>;
  onDone: () => void | Promise<void>;
  t: Translate;
}

/** The language each of the three known incident sets teaches, all at A1. */
const SET_LANGUAGES: Record<string, string> = {
  "ja-a1-from-de": "ja",
  "ko-a1-from-de": "ko",
  "zh-a1-from-de": "zh",
};

/** The set's name in the app language (#4348), "Japanisch A1" in German; the
 *  raw id for any other set. */
function setName(setId: string, displayLang: string): string {
  const language = SET_LANGUAGES[setId];
  return language ? `${languageDisplayName(language, displayLang)} A1` : setId;
}

export default function RecoverySetRow({
  setId,
  cardCount,
  onRestore,
  onAcknowledge,
  onRestart,
  onDone,
  t,
}: RecoverySetRowProps) {
  const { lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  async function runRestore(onRestore: () => Promise<RecoveryOutcome>) {
    setBusy(true);
    try {
      const outcome = await onRestore();
      notify.success(
        t(
          "content.recovery.restore_result",
          "Relinked {applied} review cards ({skipped} were already correct).",
        )
          .replace("{applied}", String(outcome.applied))
          .replace("{skipped}", String(outcome.skipped)),
      );
      if (outcome.unmapped > 0) {
        notify.info(
          t(
            "content.recovery.restore_unmapped",
            "{unmapped} cards could not be relinked because the lesson changed again; they were left unchanged.",
          ).replace("{unmapped}", String(outcome.unmapped)),
        );
      }
      await onDone();
    } catch (err) {
      notify.error(t("content.recovery.failed", "Something went wrong."), {
        error: err,
      });
    } finally {
      setBusy(false);
    }
  }

  async function runRestart() {
    setBusy(true);
    try {
      await onRestart();
      notify.success(
        t(
          "content.recovery.restart_result",
          "Set reset. You can start it from the beginning.",
        ),
      );
      await onDone();
    } catch (err) {
      notify.error(t("content.recovery.failed", "Something went wrong."), {
        error: err,
      });
    } finally {
      setBusy(false);
      setConfirmRestart(false);
    }
  }

  return (
    <li
      className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-bg-surface px-3 py-2"
      data-testid={`recovery-set-${setId}`}
    >
      <span className="font-medium text-fg-primary">
        {setName(setId, lang)}
      </span>
      <span className="text-fg-muted">
        {(onRestore
          ? t("content.recovery.set_cards", "{count} affected review cards")
          : t(
              "content.recovery.unmapped_cards",
              "Cards that can no longer be relinked: {count}",
            )
        ).replace("{count}", String(cardCount))}
      </span>
      <span className="flex-1" />
      {confirmRestart ? (
        <>
          <span className="text-fg-secondary">
            {t(
              "content.recovery.restart_confirm",
              "Start fresh? Saved progress and review cards for this set are removed.",
            )}
          </span>
          <button
            type="button"
            className="rounded-md bg-[var(--danger)] px-3 py-1 font-medium text-[var(--danger-fg)] transition-colors hover:opacity-90 disabled:opacity-60"
            onClick={runRestart}
            disabled={busy}
            data-testid={`recovery-restart-confirm-${setId}`}
          >
            {t("content.recovery.restart_confirm_yes", "Yes, start fresh")}
          </button>
          <button
            type="button"
            className="rounded-md border border-border px-3 py-1 text-fg-primary transition-colors hover:bg-bg-elevated disabled:opacity-60"
            onClick={() => setConfirmRestart(false)}
            disabled={busy}
            data-testid={`recovery-restart-cancel-${setId}`}
          >
            {t("content.recovery.restart_cancel", "Cancel")}
          </button>
        </>
      ) : (
        <>
          {onRestore && (
            <button
              type="button"
              className="rounded-md bg-accent px-3 py-1 font-medium text-accent-fg transition-colors hover:opacity-90 disabled:opacity-60"
              onClick={() => runRestore(onRestore)}
              disabled={busy}
              data-testid={`recovery-restore-${setId}`}
            >
              {busy
                ? t("content.recovery.working", "Working…")
                : t("content.recovery.restore", "Relink review cards")}
            </button>
          )}
          {onAcknowledge && (
            <button
              type="button"
              className="rounded-md bg-accent px-3 py-1 font-medium text-accent-fg transition-colors hover:opacity-90 disabled:opacity-60"
              onClick={() => {
                onAcknowledge();
                void onDone();
              }}
              disabled={busy}
              data-testid={`recovery-acknowledge-${setId}`}
            >
              {t("content.recovery.unmapped_dismiss", "Got it")}
            </button>
          )}
          <button
            type="button"
            className="rounded-md border border-border px-3 py-1 text-fg-primary transition-colors hover:bg-bg-elevated disabled:opacity-60"
            onClick={() => setConfirmRestart(true)}
            disabled={busy}
            data-testid={`recovery-restart-${setId}`}
          >
            {t("content.recovery.restart", "Start set fresh")}
          </button>
        </>
      )}
    </li>
  );
}
