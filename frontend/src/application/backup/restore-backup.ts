/**
 * Restore a backup: the use case behind Settings > Data > Restore and the
 * first-run restore on the onboarding screen (#4233).
 *
 * A restore is three steps, always in this order: the storage import, then
 * the client-side blocks (localStorage snapshot, plugin settings, AI check
 * reports; #3412), then, in the background, the downloads of the content
 * sets the backup names instead of carrying (#4145). The steps live in the
 * storage backings and in ``lib/backup``; this module owns their order and
 * the hand-over, so both screens run the same restore and a new interface
 * reuses it instead of repeating it.
 *
 * What only the caller has comes in as ports: the storage namespace, the
 * content loader, whether the device is online, the i18n lookup and where
 * the notices go. {@link browserRestorePorts} builds them for the app.
 *
 * @example
 * const {summary, references} = await restoreBackup(
 *     {userId, payload, mode: "merge"},
 *     browserRestorePorts(userId, {t, notify}),
 * );
 * void references;
 */

import {
  restoreClientSnapshots,
  type ClientSnapshotsApplied,
} from "../../lib/backup/portableBackup";
import { CLIENT_SNAPSHOTS_RESTORED } from "../../hooks/ui/useTheme";
import type { Translate } from "../../lib/backup/backupVersionNotice";
import {
  contentReferenceLoader,
  restoreContentReferences,
} from "../../lib/backup/references";
import type { ReferenceDownloads } from "../../lib/backup/references/contentReferences";
import type {
  ReferenceNotifier,
  RestoreLoader,
} from "../../lib/backup/references/contentReferenceRestore";
import { getStorage } from "../../storage";
import type { IBackupNamespace } from "../../storage/types";
import type {
  BackupPayload,
  RestoreMode,
  RestoreSummary,
} from "../../types/domain";

/** What is restored, and for whom. */
export interface RestoreBackupRequest {
  /** The local learner the backup is restored into. */
  userId: string;
  /** The parsed backup. */
  payload: BackupPayload;
  /** ``merge`` keeps what the device has; ``reset`` replaces it. */
  mode: RestoreMode;
}

/** What a restore needs from its caller. */
export interface RestoreBackupPorts {
  /** The storage the backup is imported into. */
  backup: IBackupNamespace;
  /** Downloads the sets the backup names. */
  loader: RestoreLoader;
  /** Whether the device is online; offline, the downloads are reported as failed. */
  online: boolean;
  /** The i18n lookup the download notices are built with. */
  t: Translate;
  /** Where the download notices go. */
  notify: ReferenceNotifier;
}

/** What a restore did. */
export interface RestoreBackupResult {
  /** The storage import's counts and errors. */
  summary: RestoreSummary;
  /** The client-side blocks applied. */
  clientApplied: ClientSnapshotsApplied;
  /** The background downloads of the named sets; the restore does not wait for them. */
  references: Promise<ReferenceDownloads>;
}

/**
 * Run a restore: import, then the client-side blocks, then start the
 * downloads. A failing step stops the restore and its error is passed on;
 * the steps before it stay applied (a reset's import is all or nothing).
 *
 * @param request - The learner, the backup and the mode.
 * @param ports - The storage, loader, connectivity, i18n and notices.
 * @returns The import summary, the client blocks applied and the pending downloads.
 */
export async function restoreBackup(
  request: RestoreBackupRequest,
  ports: RestoreBackupPorts,
): Promise<RestoreBackupResult> {
  const { userId, payload, mode } = request;
  const summary =
    mode === "reset"
      ? await ports.backup.import(userId, payload, { mode: "reset" })
      : await ports.backup.import(userId, payload);
  const clientApplied = await restoreClientSnapshots(payload, userId);
  // Tell any mounted useTheme (and other listeners) that the stored
  // theme / language may have changed, so ``data-theme`` updates without
  // a page reload (#4346).
  if (
    typeof window !== "undefined" &&
    typeof window.dispatchEvent === "function"
  ) {
    window.dispatchEvent(new CustomEvent(CLIENT_SNAPSHOTS_RESTORED));
  }
  const references = restoreContentReferences(payload, {
    loader: ports.loader,
    online: ports.online,
    t: ports.t,
    notify: ports.notify,
  });
  return { summary, clientApplied, references };
}

/**
 * The ports of a restore in the app: the storage in use, its content
 * loader for ``userId``, and the browser's connectivity.
 *
 * @param userId - The learner the backup is restored into.
 * @param ui - The i18n lookup and the notices of the calling screen.
 */
export function browserRestorePorts(
  userId: string,
  ui: { t: Translate; notify: ReferenceNotifier },
): RestoreBackupPorts {
  return {
    backup: getStorage().backup,
    loader: contentReferenceLoader(userId),
    online: navigator.onLine,
    t: ui.t,
    notify: ui.notify,
  };
}
