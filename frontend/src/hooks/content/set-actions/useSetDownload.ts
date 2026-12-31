/**
 * Download and update of a set for the /content page, split out of
 * ``useContentSetActions`` (#3271): the row's download state, the toasts and
 * the #2985 badge invalidation around the ``download-set`` use case, the
 * #2128 update guard that holds a breaking update behind a quantified
 * confirmation, and the #3001 "update every set" run on the same path.
 *
 * @example
 * const download = useSetDownload({ setSets, setPerSetState });
 * await download.handleDownload(entry); // may open the update guard
 * await download.confirmUpdate(true);   // apply + carry progress over
 */

import { useState } from "react";

import {
  applyHeldDownload,
  applySetDownload,
  requestSetDownload,
  setDownloadPorts,
  type CarryOverResult,
  type HeldSetDownload,
  type SetDownloadResult,
} from "../../../application/content";
import { invalidateContentUpdateCount } from "../../../lib/content/browse/content-updates-badge";
import { undismissSet } from "../../../lib/content/browse/lifecycle/dismissed-sets";
import type { ContentSetEntry } from "../../../storage/types";
import { notify } from "../../../utils/notify";
import { useI18n } from "../../ui/useI18n";
import { useUpdateAllSets } from "../update";
import { notifySetDownload } from "./notify-set-download";
import { setKey } from "./set-entry";
import type { SetSetsDispatch } from "./types";

interface UseSetDownloadDeps {
  setSets: SetSetsDispatch;
  /** Per-set download status, owned by the data hook. */
  setPerSetState: React.Dispatch<
    React.SetStateAction<
      Record<
        string,
        import("../../../components/content/browser/ContentSetRow").DownloadState
      >
    >
  >;
}

/** A held breaking update awaiting the learner's decision (#2128). */
interface UpdateGuardState extends HeldSetDownload {
  entry: ContentSetEntry;
}

/** What a run of the use case did; ``null`` when it was held instead. */
type Applied = SetDownloadResult & { carried?: CarryOverResult };

function targetOf(entry: ContentSetEntry) {
  return { source: entry.source, setId: entry.id };
}

/** Download/update handlers + the held-update guard for set rows. */
export function useSetDownload({
  setSets,
  setPerSetState,
}: UseSetDownloadDeps) {
  const { t } = useI18n();
  const [updateGuard, setUpdateGuard] = useState<UpdateGuardState | null>(null);

  /** Run one download and show it on the set's row. ``quiet`` suppresses
   *  the per-set toasts so a bulk caller (#3001) can report one summary
   *  instead; returns whether it succeeded. */
  const track = async (
    entry: ContentSetEntry,
    run: () => Promise<Applied | null>,
    quiet = false,
  ): Promise<boolean> => {
    const key = setKey(entry);
    const show = (state: "idle" | "downloading" | "done" | "error") =>
      setPerSetState((prev) => ({ ...prev, [key]: state }));
    show("downloading");
    try {
      const applied = await run();
      if (!applied) {
        show("idle");
        return false;
      }
      notifySetDownload(t, applied);
      // #1709 — an explicit re-download revives a previously deleted set;
      // clear the stale dismissal record (the cached state wins anyway, this
      // just keeps the store tidy).
      undismissSet(entry.source, entry.id);
      setSets((prev) =>
        prev.map((row) =>
          row.source === entry.source && row.id === entry.id
            ? applied.entry
            : row,
        ),
      );
      // #2985 — the applied update lowers the header badge's count; drop
      // the session cache so the badge refreshes live instead of showing
      // the pre-update count until a full app reload.
      invalidateContentUpdateCount();
      show("done");
      // #1410 — click-through: this toast sits bottom-right over the lesson
      // footer's action button when the user opens the set right away
      // (fully covering it in landscape); passThrough keeps the button
      // tappable for the toast's whole lifetime.
      if (!quiet) {
        notify.success(
          t("content.toast.downloaded", "Set downloaded and ready to use."),
          { passThrough: true },
        );
      }
      return true;
    } catch (err) {
      show("error");
      if (!quiet) {
        notify.error(
          t("content.error.download_failed", "Could not download the set."),
          { error: err },
        );
      }
      return false;
    }
  };

  // #2128 — a manual "Update" of a set the learner is studying is held
  // behind a quantified confirmation when it would orphan progress.
  const handleDownload = async (entry: ContentSetEntry) => {
    await track(entry, async () => {
      const outcome = await requestSetDownload(
        targetOf(entry),
        setDownloadPorts(),
      );
      if (outcome.status === "downloaded") return outcome;
      setUpdateGuard({ entry, ...outcome.held });
      return null;
    });
  };

  // #3001 — header "Aktualisieren": apply every pending update in bulk. The
  // bulk run compares each set itself and skips the ones to be asked about.
  const { updatingAll, handleUpdateAll } = useUpdateAllSets({
    applyDownload: (entry, retiredIds, quiet) =>
      track(
        entry,
        () => applySetDownload(targetOf(entry), retiredIds, setDownloadPorts()),
        quiet,
      ),
  });

  // #2128 — the learner confirmed a held update: apply it now. #2308 —
  // ``carryOver`` re-keys the rows the plan could assign with confidence.
  const confirmUpdate = async (carryOver = false) => {
    const held = updateGuard;
    setUpdateGuard(null);
    if (!held) return;
    await track(held.entry, () =>
      applyHeldDownload(held, carryOver, setDownloadPorts()),
    );
  };
  const dismissUpdateGuard = () => setUpdateGuard(null);

  return {
    updatingAll,
    handleUpdateAll,
    updateGuard,
    confirmUpdate,
    dismissUpdateGuard,
    handleDownload,
  };
}
