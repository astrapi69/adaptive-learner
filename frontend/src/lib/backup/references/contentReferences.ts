/**
 * Downloaded sets as references in a backup (#4145).
 *
 * A downloaded set its source still offers can be downloaded again, so the
 * backup names it (source, set id, version) instead of carrying its files,
 * and a restore downloads it. Own sets, retired sets (#4148) and sets whose
 * source does not answer at export go in full: nothing else could bring them
 * back. The option "Include downloaded content" puts every set in full
 * (owner decisions on #4145, 2026-12-23).
 *
 * Both storage modes share this module: the API export and the Dexie export
 * carry every cached set, and the references are made from that afterwards,
 * from the listing's ``offered`` flag. The restore downloads through the
 * same ``downloadSet`` the learning path uses.
 *
 * @example
 * const payload = await withContentReferences(exported, getStorage().contentLoader);
 * ...
 * const {held, failed} = await downloadContentReferences(payload.content_set_refs, loader, navigator.onLine);
 */

import type {ContentSetEntry, ContentSetSource} from "../../../storage/types";
import {USER_GENERATED_SOURCE} from "../../../storage/types";
import type {BackupPayload, ContentSetBackupEntry, ContentSetReference} from "../../../types/domain";
import {compareVersions} from "../../utils/updateChecker";

/** The part of the content loader the export needs. */
export interface ContentListing {
    listSets(): Promise<{sets: ContentSetEntry[]; sources: ContentSetSource[]}>;
}

/** What one restore download came to: the set is downloaded, or the update
 *  guard holds it (#2128) because its current version would orphan progress
 *  the backup brought back. */
export type ReferenceOutcome = "downloaded" | "held";

/** The part of the content loader the restore needs. */
export interface ContentReferenceLoader extends ContentListing {
    downloadSet(source: string, setId: string): Promise<ReferenceOutcome>;
}

/** What a restore's downloads came to. A set the device already held is in
 *  none of the lists. */
export interface ReferenceDownloads {
    downloaded: ContentSetReference[];
    /** Held by the update guard; downloading it from My content asks. */
    held: ContentSetReference[];
    /** Its source is not connected on this device, so it is not listed there. */
    unconnected: ContentSetReference[];
    /** Offline, the listing failed, or the download failed. */
    failed: ContentSetReference[];
}

function setKey(source: string, setId: string): string {
    return `${source}#${setId}`;
}

function titleOf(entry: ContentSetBackupEntry, listing: ContentSetEntry): string {
    if (listing.title) return listing.title;
    const carried = entry.meta?.title;
    return typeof carried === "string" && carried !== "" ? carried : entry.set_id;
}

/**
 * Split a backup's sets into the ones it carries and the ones it names. A
 * set is named when the listing reports it as ``offered`` and it is not an
 * own set; every cached version of it then goes, and the reference keeps the
 * newest. Every other set is carried as it is.
 */
export function partitionContentSets(
    entries: readonly ContentSetBackupEntry[],
    listing: readonly ContentSetEntry[],
): {sets: ContentSetBackupEntry[]; refs: ContentSetReference[]} {
    const offered = new Map<string, ContentSetEntry>();
    for (const entry of listing) {
        if (entry.offered === true && entry.source !== USER_GENERATED_SOURCE) {
            offered.set(setKey(entry.source, entry.id), entry);
        }
    }
    const sets: ContentSetBackupEntry[] = [];
    const refs = new Map<string, ContentSetReference>();
    for (const entry of entries) {
        const key = setKey(entry.source, entry.set_id);
        const listed = offered.get(key);
        if (listed === undefined) {
            sets.push(entry);
            continue;
        }
        const named = refs.get(key);
        if (named !== undefined && compareVersions(named.version, entry.version) >= 0) {
            continue;
        }
        const ref: ContentSetReference = {
            source: entry.source,
            set_id: entry.set_id,
            version: entry.version,
            title: titleOf(entry, listed),
        };
        if (entry.branch !== undefined) ref.branch = entry.branch;
        refs.set(key, ref);
    }
    return {sets, refs: [...refs.values()]};
}

/**
 * The backup with every offered downloaded set named instead of carried. A
 * listing that fails leaves every set in full; a backup without a set block,
 * or with no offered set, comes back as it was.
 */
export async function withContentReferences(
    payload: BackupPayload,
    loader: ContentListing,
): Promise<BackupPayload> {
    if (!Array.isArray(payload.content_sets)) return payload;
    let listing: ContentSetEntry[];
    try {
        listing = (await loader.listSets()).sets;
    } catch (err) {
        console.warn("[Backup] The sources did not answer; every set goes in full.", err);
        return payload;
    }
    const {sets, refs} = partitionContentSets(payload.content_sets, listing);
    if (refs.length === 0) return payload;
    return {
        ...payload,
        content_sets: sets,
        content_set_refs: refs,
        stats: {...payload.stats, content_sets: sets.length, content_set_refs: refs.length},
    };
}

function isReference(value: unknown): value is ContentSetReference {
    if (typeof value !== "object" || value === null) return false;
    const ref = value as Record<string, unknown>;
    return (
        typeof ref.source === "string" &&
        typeof ref.set_id === "string" &&
        (ref.title === undefined || typeof ref.title === "string")
    );
}

/** The block's references, one per set; an entry that is no reference is dropped. */
function uniqueReferences(refs: readonly ContentSetReference[] | undefined): ContentSetReference[] {
    const unique = new Map<string, ContentSetReference>();
    for (const ref of Array.isArray(refs) ? refs : []) {
        if (isReference(ref)) unique.set(setKey(ref.source, ref.set_id), ref);
    }
    return [...unique.values()];
}

/** The sets the device holds and the sources it has configured, or null
 *  when the listing fails. */
async function deviceContent(
    loader: ContentReferenceLoader,
): Promise<{held: Set<string>; configured: Set<string>} | null> {
    try {
        const listing = await loader.listSets();
        return {
            held: new Set(
                listing.sets
                    .filter((entry) => entry.cached_version !== null)
                    .map((entry) => setKey(entry.source, entry.id)),
            ),
            configured: new Set(listing.sources.map((source) => source.source)),
        };
    } catch (err) {
        console.warn("[Backup] The sources did not answer; no set was downloaded.", err);
        return null;
    }
}

/**
 * Download the sets a restored backup names (#4145). A set the device holds
 * is skipped. A set is downloaded only from a source connected on this
 * device after the restore: the official sources and the connected
 * repositories, which include the ones the same backup's ``plugin_settings``
 * restored. Only a set such a source lists can be downloaded, so the
 * downloads are bounded by what the connected sources offer. A set of a
 * source that is not connected is named as unconnected, since this device
 * does not list it. Offline, or when the listing fails, nothing is tried and
 * every set is named as failed, so the learner can download it later.
 *
 * @param refs - The backup's ``content_set_refs`` block.
 * @param loader - The content loader of the storage in use.
 * @param online - Whether the device is online (``navigator.onLine``).
 * @param onStart - Told once which sets are about to be downloaded, before
 *   the first download; not called when there is none.
 */
export async function downloadContentReferences(
    refs: readonly ContentSetReference[] | undefined,
    loader: ContentReferenceLoader,
    online: boolean,
    onStart?: (pending: readonly ContentSetReference[]) => void,
): Promise<ReferenceDownloads> {
    const result: ReferenceDownloads = {downloaded: [], held: [], unconnected: [], failed: []};
    const unique = uniqueReferences(refs);
    if (unique.length === 0) return result;
    const device = online ? await deviceContent(loader) : null;
    if (device === null) {
        result.failed.push(...unique);
        return result;
    }
    const pending: ContentSetReference[] = [];
    for (const ref of unique) {
        if (device.held.has(setKey(ref.source, ref.set_id))) continue;
        if (device.configured.has(ref.source)) pending.push(ref);
        else result.unconnected.push(ref);
    }
    if (pending.length > 0) onStart?.(pending);
    for (const ref of pending) {
        try {
            const outcome = await loader.downloadSet(ref.source, ref.set_id);
            result[outcome].push(ref);
        } catch (err) {
            console.warn(`[Backup] ${ref.source}/${ref.set_id} could not be downloaded.`, err);
            result.failed.push(ref);
        }
    }
    return result;
}
