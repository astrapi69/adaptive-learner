/**
 * The restore's downloads of the sets a backup names (#4145).
 *
 * The restore of the rows runs at once; the named sets are downloaded
 * afterwards, while the learner goes on. The learner is told once when the
 * downloads start, once when they are done, and once, by name, about the
 * sets that could not be downloaded; those stay "not downloaded" and can be
 * downloaded from the learning path (owner decision on #4145, 2026-12-23).
 *
 * A download here does what a download from the set's card does after it:
 * the learner's rows move onto the set's stable ids (#2130, #3960), so a
 * restored set in a newer version keeps its progress keyed as the app
 * expects.
 *
 * @example
 * void restoreContentReferences(payload, {
 *     loader: contentReferenceLoader(userId),
 *     online: navigator.onLine,
 *     t,
 *     notify,
 * });
 */

import {getStorage} from "../../../storage";
import type {BackupPayload, ContentSetReference} from "../../../types/domain";
import {migrateSetElementKeys} from "../../content/update/element-key-migration";
import {migrateSetExerciseIds} from "../../content/update/stable-id-migration";
import {
    downloadContentReferences,
    type ContentReferenceLoader,
    type ReferenceDownloads,
} from "./contentReferences";

/** The i18n lookup the notices are built with. */
type Translate = (key: string, fallback: string) => string;

/** Where the notices go: ``notify`` in the app. */
export interface ReferenceNotifier {
    info(message: string): unknown;
    success(message: string): unknown;
    warning(message: string): unknown;
}

function titleOf(ref: ContentSetReference): string {
    return ref.title !== undefined && ref.title !== "" ? ref.title : ref.set_id;
}

/** The notice before the downloads: the set's title, or the count. */
export function downloadingNotice(refs: readonly ContentSetReference[], t: Translate): string {
    if (refs.length === 1) {
        return t(
            "backup.restore_content_downloading_one",
            'Downloading "{title}" from the backup…',
        ).replace("{title}", titleOf(refs[0]));
    }
    return t(
        "backup.restore_content_downloading",
        "Downloading {count} sets from the backup…",
    ).replace("{count}", String(refs.length));
}

/** The notice about the sets that were downloaded. */
export function downloadedNotice(refs: readonly ContentSetReference[], t: Translate): string {
    if (refs.length === 1) {
        return t(
            "backup.restore_content_downloaded_one",
            '"{title}" from the backup is downloaded.',
        ).replace("{title}", titleOf(refs[0]));
    }
    return t(
        "backup.restore_content_downloaded",
        "{count} sets from the backup are downloaded.",
    ).replace("{count}", String(refs.length));
}

/** The one notice that names the sets that could not be downloaded. */
export function failedNotice(refs: readonly ContentSetReference[], t: Translate): string {
    if (refs.length === 1) {
        return t(
            "backup.restore_content_failed_one",
            '"{title}" from the backup could not be downloaded. Download it when you are online.',
        ).replace("{title}", titleOf(refs[0]));
    }
    return t(
        "backup.restore_content_failed",
        "{count} sets from the backup could not be downloaded: {titles}. Download them when you are online.",
    )
        .replace("{count}", String(refs.length))
        .replace("{titles}", refs.map(titleOf).join(", "));
}

/**
 * The content loader of the storage in use, with the stable-id moves a
 * download from the set's card runs after it (best effort, as there).
 *
 * @param userId - The learner the backup was restored for.
 */
export function contentReferenceLoader(userId: string): ContentReferenceLoader {
    const loader = getStorage().contentLoader;
    return {
        listSets: () => loader.listSets(),
        downloadSet: async (source, setId) => {
            const entry = await loader.downloadSet(source, setId);
            const keep = (err: unknown) =>
                console.warn(`[Backup] ${source}/${setId}: the rows keep their keys.`, err);
            await migrateSetExerciseIds(userId, source, setId).catch(keep);
            await migrateSetElementKeys(userId, source, setId).catch(keep);
            return entry;
        },
    };
}

/**
 * Download the sets the restored backup names and tell the learner.
 *
 * @param payload - The restored backup.
 * @param deps - The loader, whether the device is online, the i18n lookup
 *   and where the notices go.
 */
export async function restoreContentReferences(
    payload: BackupPayload,
    deps: {
        loader: ContentReferenceLoader;
        online: boolean;
        t: Translate;
        notify: ReferenceNotifier;
    },
): Promise<ReferenceDownloads> {
    const result = await downloadContentReferences(
        payload.content_set_refs,
        deps.loader,
        deps.online,
        (pending) => deps.notify.info(downloadingNotice(pending, deps.t)),
    );
    if (result.downloaded.length > 0) deps.notify.success(downloadedNotice(result.downloaded, deps.t));
    if (result.failed.length > 0) deps.notify.warning(failedNotice(result.failed, deps.t));
    return result;
}
