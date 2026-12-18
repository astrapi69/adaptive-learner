/**
 * localStorage snapshot for backups (P1 offline-parity, Teil A).
 *
 * The `.alb`/`.json` backup covers the IndexedDB / SQLite tables, but a
 * large class of persistent user data lives in `localStorage` and was NOT
 * portable: contributions + contributor name, every voice / feedback /
 * gamification-notification / reminder / hint / review preference, the
 * learning-direction strategy, source languages, Curriculum-Builder custom
 * paths, etc. On a browser reset or a device migration these were lost.
 *
 * This module captures a flat `{key: value}` snapshot of the app's
 * `localStorage` (the `adaptive-learner.` namespace) into the backup
 * payload on export, and writes it back on import. It is the single place
 * that decides what is and isn't safe to carry — secrets are NEVER
 * snapshotted, in either direction.
 *
 * Both storage modes use this: the frontend always has `localStorage`, so
 * the snapshot rides in the `BackupPayload` regardless of whether the
 * payload itself came from the backend (API mode) or Dexie.
 */

import {MANAGED_USER_DATA_KEYS, mirrorUserData} from "../../storage/dexie/dexie-user-data";

/**
 * Substring patterns (case-insensitive) whose `localStorage` keys are
 * NEVER written into a backup and NEVER applied on import.
 *
 *  - `github_token` / `content_repo_token`: credentials, deliberately kept
 *    out of the exportable config (EXP-023).
 *  - `api_key` / `apikey` / `secret` / `password`: any key material.
 *  - `storage_mode`: a per-DEVICE boot setting, not user learning data —
 *    restoring it across devices/modes could force a storage mode the
 *    target can't serve (e.g. API mode onto a PWA-only install).
 *  - `last_backup_at`: a transient bookkeeping marker the export itself
 *    writes. Snapshotting it makes a backup non-deterministic (a second
 *    export in the same session differs from the first by this timestamp)
 *    and it carries no learning data — exclude it (#792 regression).
 *  - #3429, state that belongs to THIS device, not to the learner:
 *    `sync-queue` (API-mode writes queued while offline; restored on
 *    another device they would be posted again, stale), the
 *    `search_index::` and `media-resources` caches (refetched anyway),
 *    the auto-backup bookkeeping (`auto_backup_session_counter`,
 *    `auto_backup_last_at`; the `auto_backup_enabled` preference still
 *    travels) and the LAN-sync cursor `sync.last_sync_at` (restored
 *    elsewhere it could make that device skip changes). The diagnostics
 *    keys stay carried on purpose (#2785) but are never restored (#3789).
 */
export const BACKUP_EXCLUDED_LOCALSTORAGE_PATTERNS: readonly string[] = [
    "github_token",
    "content_repo_token",
    "api_key",
    "apikey",
    "secret",
    "password",
    "storage_mode",
    "last_backup_at",
    "sync-queue",
    "search_index::",
    "media-resources",
    "auto_backup_session_counter",
    "auto_backup_last_at",
    "sync.last_sync_at",
];

/**
 * The active learner of THIS device (#3785). Exact keys, never carried and
 * never applied: a backup restored through Settings lands under the local
 * learner, and writing the backup's ids here switched the app to a learner
 * the database did not hold. The first-run restore sets both itself before
 * it imports.
 */
const BACKUP_IDENTITY_LOCALSTORAGE_KEYS: readonly string[] = [
    "adaptive-learner.user_id",
    "adaptive-learner.project_id",
];

/** App namespace — only our own keys are snapshotted, never third-party. */
const APP_PREFIX = "adaptive-learner.";

/**
 * The diagnostic recorder and its switches (#3789): `vv_diag` (the switch),
 * `vv_diag_log`, `vv_diag_panel`, `vv_diag_fab`, `vv_diag_fab_pos`. They are
 * CARRIED in a backup (a phone's log can still be read from its backup file)
 * but never restored: the restoring device keeps its own log and switch.
 */
const BACKUP_DIAGNOSTICS_KEY_PREFIX = "adaptive-learner.vv_diag";

/** True for a diagnostics key, which a backup carries but never restores. */
function isDiagnosticsLocalStorageKey(key: string): boolean {
    return key.startsWith(BACKUP_DIAGNOSTICS_KEY_PREFIX);
}

/** True when a key must not be written back by a restore: everything
 *  {@link isExcludedLocalStorageKey} covers, plus the diagnostics keys. */
function isNeverRestoredLocalStorageKey(key: string): boolean {
    return isExcludedLocalStorageKey(key) || isDiagnosticsLocalStorageKey(key);
}

/** True when a key must be excluded from backup/restore (a secret, a
 *  device-local boot setting or the device's active learner).
 *  Case-insensitive substring match, exact match for the identity keys. */
export function isExcludedLocalStorageKey(key: string): boolean {
    if (BACKUP_IDENTITY_LOCALSTORAGE_KEYS.includes(key)) return true;
    const lower = key.toLowerCase();
    return BACKUP_EXCLUDED_LOCALSTORAGE_PATTERNS.some((pattern) =>
        lower.includes(pattern),
    );
}

/**
 * Capture every backup-eligible `localStorage` entry as a flat record.
 * Only `adaptive-learner.`-namespaced keys are included, and the secret /
 * device-local exclusions are applied. Never throws (a locked-down
 * `localStorage` yields an empty snapshot).
 */
export function captureLocalStorageSnapshot(): Record<string, string> {
    const snapshot: Record<string, string> = {};
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key === null) continue;
            if (!key.startsWith(APP_PREFIX)) continue;
            if (isExcludedLocalStorageKey(key)) continue;
            const value = localStorage.getItem(key);
            if (value !== null) snapshot[key] = value;
        }
    } catch {
        /* localStorage unavailable — return whatever was collected */
    }
    return snapshot;
}

/**
 * Write a snapshot back into `localStorage`, overwriting existing values
 * (settings are restored as saved: a setting changed after the backup returns
 * to the backup's value, #3789). The diagnostics keys are never written (the
 * device keeps its own log and switch). The same exclusion filter is
 * re-applied here as defense-in-depth, so a hand-edited backup that smuggled
 * a secret key cannot inject it. Returns the number of keys applied. Never
 * throws.
 *
 * @param snapshot - The `local_storage` block from a backup payload, or
 *   `undefined`/`null` for a legacy backup (then this is a no-op).
 */
export function applyLocalStorageSnapshot(
    snapshot: Record<string, string> | undefined | null,
): number {
    if (snapshot === null || snapshot === undefined || typeof snapshot !== "object") {
        return 0;
    }
    let applied = 0;
    try {
        for (const [key, value] of Object.entries(snapshot)) {
            if (typeof key !== "string" || typeof value !== "string") continue;
            if (!key.startsWith(APP_PREFIX)) continue;
            if (isNeverRestoredLocalStorageKey(key)) continue;
            localStorage.setItem(key, value);
            applied++;
        }
    } catch {
        /* localStorage unavailable — partial apply is acceptable */
    }
    return applied;
}

/**
 * Return a copy of `payload` with a fresh `local_storage` snapshot
 * attached. Used by the full-backup export paths so the downloaded
 * `.alb`/`.json` carries the user's preferences + contributions.
 */
export function withLocalStorageSnapshot<
    T extends {local_storage?: Record<string, string>},
>(payload: T): T {
    return {...payload, local_storage: captureLocalStorageSnapshot()};
}

/**
 * Return ``snapshot`` with every occurrence of ``sourceUserId`` in a value
 * replaced by ``targetUserId`` (#3785). Several stores keep a map keyed by
 * the user id (avatar frames, arcade unlocks and tickets, the avatar photo
 * stash); a backup of another learner restored onto the local one would
 * otherwise keep those entries under an id nobody reads. User ids are
 * UUIDs, so a plain string replacement cannot hit anything else.
 *
 * @example
 * rehomeLocalStorageSnapshot({k: '{"u-b":1}'}, "u-b", "u-a"); // {k: '{"u-a":1}'}
 */
export function rehomeLocalStorageSnapshot(
    snapshot: Record<string, string> | undefined | null,
    sourceUserId: string | null,
    targetUserId: string,
): Record<string, string> | undefined | null {
    if (snapshot == null || typeof snapshot !== "object") return snapshot;
    if (sourceUserId === null || sourceUserId === "" || sourceUserId === targetUserId) {
        return snapshot;
    }
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(snapshot)) {
        out[key] = typeof value === "string" ? value.split(sourceUserId).join(targetUserId) : value;
    }
    return out;
}

/**
 * Restore a backup's snapshot: {@link applyLocalStorageSnapshot}, then write
 * every applied key that the Dexie ``userData`` store manages into that store
 * too (#3369). In browser mode the boot reconcile lets a Dexie row win over
 * localStorage, so without the mirror each restored managed key (set status,
 * lesson order, mentor notes, purchases, ...) reverted at the next app start.
 * Outside browser mode the mirror is a no-op. Returns the number of keys
 * applied; never throws.
 *
 * @example
 * await restoreLocalStorageSnapshot(payload.local_storage);
 */
export async function restoreLocalStorageSnapshot(
    snapshot: Record<string, string> | undefined | null,
): Promise<number> {
    const applied = applyLocalStorageSnapshot(snapshot);
    if (applied === 0 || snapshot === null || snapshot === undefined) return applied;
    const managed = new Set<string>(MANAGED_USER_DATA_KEYS);
    for (const [key, value] of Object.entries(snapshot)) {
        if (!managed.has(key) || typeof value !== "string") continue;
        if (isNeverRestoredLocalStorageKey(key)) continue;
        await mirrorUserData(key, value);
    }
    return applied;
}
