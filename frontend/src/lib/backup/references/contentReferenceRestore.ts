/**
 * The restore's downloads of the sets a backup names (#4145).
 *
 * The restore of the rows runs at once; the named sets are downloaded
 * afterwards, while the learner goes on. The learner is told once when the
 * downloads start, once when they are done, and once per reason, by name,
 * about the sets that were not downloaded; those stay "not downloaded" and
 * can be downloaded from My content (owner decision on #4145, 2026-12-23).
 *
 * A reference downloads the set's current version, and the learner's
 * progress follows it as after any update: the update guard (#2128) holds a
 * set whose current version would orphan progress the backup brought back,
 * as the background sync holds it, so the learner decides on the set's card
 * and can carry the progress over (#2308). A download that goes through does
 * what a download from the card does after it: the rows move onto the set's
 * stable ids (#2130, #3960), the exercises its author retired are archived
 * (#2188), its dismissal is cleared (#1709) and the update badge refreshes
 * (#2985).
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
import {invalidateContentUpdateCount} from "../../content/browse/content-updates-badge";
import {undismissSet} from "../../content/browse/lifecycle/dismissed-sets";
import {archiveDeclaredRetirements} from "../../content/update/archive-declared-retirements";
import {assessSetUpdate} from "../../content/update/assess-set-update";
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

/** A restore's loader, which also counts the rows its downloads archived. */
export interface RestoreLoader extends ContentReferenceLoader {
    archived(): number;
}

function titleOf(ref: ContentSetReference): string {
    return ref.title !== undefined && ref.title !== "" ? ref.title : ref.set_id;
}

/** Put ``value`` in for ``placeholder`` as it is written: a replacement
 *  string would read ``$&`` and its kin in a title as patterns. */
function fill(text: string, placeholder: string, value: string): string {
    return text.replace(placeholder, () => value);
}

/** The text of a notice: the set's title for one, the count and every title
 *  for several. */
function setsNotice(
    refs: readonly ContentSetReference[],
    t: Translate,
    one: [key: string, fallback: string],
    several: [key: string, fallback: string],
): string {
    if (refs.length === 1) return fill(t(...one), "{title}", titleOf(refs[0]));
    const text = fill(t(...several), "{count}", String(refs.length));
    return fill(text, "{titles}", refs.map(titleOf).join(", "));
}

/** The notice before the downloads: the set's title, or the count. */
export function downloadingNotice(refs: readonly ContentSetReference[], t: Translate): string {
    return setsNotice(
        refs,
        t,
        ["backup.restore_content_downloading_one", 'Downloading "{title}" from the backup…'],
        ["backup.restore_content_downloading", "Downloading {count} sets from the backup…"],
    );
}

/** The notice about the sets that were downloaded. */
export function downloadedNotice(refs: readonly ContentSetReference[], t: Translate): string {
    return setsNotice(
        refs,
        t,
        ["backup.restore_content_downloaded_one", '"{title}" from the backup is downloaded.'],
        ["backup.restore_content_downloaded", "{count} sets from the backup are downloaded."],
    );
}

/** The one notice that names the sets that could not be downloaded. */
export function failedNotice(refs: readonly ContentSetReference[], t: Translate): string {
    return setsNotice(
        refs,
        t,
        [
            "backup.restore_content_failed_one",
            '"{title}" from the backup could not be downloaded. Download it when you are online.',
        ],
        [
            "backup.restore_content_failed",
            "{count} sets from the backup could not be downloaded: {titles}. Download them when you are online.",
        ],
    );
}

/** The one notice that names the sets the update guard held (#2128). */
export function heldNotice(refs: readonly ContentSetReference[], t: Translate): string {
    return setsNotice(
        refs,
        t,
        [
            "backup.restore_content_held_one",
            '"{title}" from the backup was not downloaded because its current version changes exercises you have progress in. Download it in My content to decide what happens to that progress.',
        ],
        [
            "backup.restore_content_held",
            "{count} sets from the backup were not downloaded because their current version changes exercises you have progress in: {titles}. Download them in My content to decide what happens to that progress.",
        ],
    );
}

/** The one notice that names the sets whose source is not connected here. */
export function unconnectedNotice(refs: readonly ContentSetReference[], t: Translate): string {
    const text = setsNotice(
        refs,
        t,
        [
            "backup.restore_content_unconnected_one",
            '"{title}" from the backup could not be downloaded because its source {source} is not connected on this device. Connect it under Settings, Content repositories.',
        ],
        [
            "backup.restore_content_unconnected",
            "{count} sets from the backup could not be downloaded because their sources are not connected on this device: {titles}. Connect the sources under Settings, Content repositories.",
        ],
    );
    return refs.length === 1 ? fill(text, "{source}", refs[0].source) : text;
}

/** The notice about the exercises the downloads archived (#2188). */
function archivedNotice(archived: number, t: Translate): string {
    return fill(
        t(
            "content.update_guard.retired_archived",
            "{count} exercises were retired by the author; the related progress is archived.",
        ),
        "{count}",
        String(archived),
    );
}

/**
 * The content loader of the storage in use, with the update guard before a
 * download and what a download from the set's card runs after it (best
 * effort, as there).
 *
 * @param userId - The learner the backup was restored for.
 */
export function contentReferenceLoader(userId: string): RestoreLoader {
    const loader = getStorage().contentLoader;
    let archived = 0;
    return {
        listSets: () => loader.listSets(),
        downloadSet: async (source, setId) => {
            const assessment = await assessSetUpdate(source, setId);
            if (assessment?.impact.breaking) return "held";
            await loader.downloadSet(source, setId);
            const keep = (err: unknown) =>
                console.warn(`[Backup] ${source}/${setId}: the rows keep their keys.`, err);
            await migrateSetExerciseIds(userId, source, setId).catch(keep);
            await migrateSetElementKeys(userId, source, setId).catch(keep);
            archived += await archiveDeclaredRetirements(userId, setId, assessment?.retiredIds ?? []);
            undismissSet(source, setId);
            invalidateContentUpdateCount();
            return "downloaded";
        },
        archived: () => archived,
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
        loader: ContentReferenceLoader & Partial<Pick<RestoreLoader, "archived">>;
        online: boolean;
        t: Translate;
        notify: ReferenceNotifier;
    },
): Promise<ReferenceDownloads> {
    const {loader, t, notify} = deps;
    const result = await downloadContentReferences(
        payload.content_set_refs,
        loader,
        deps.online,
        (pending) => notify.info(downloadingNotice(pending, t)),
    );
    if (result.downloaded.length > 0) notify.success(downloadedNotice(result.downloaded, t));
    const archived = loader.archived?.() ?? 0;
    if (archived > 0) notify.info(archivedNotice(archived, t));
    if (result.held.length > 0) notify.warning(heldNotice(result.held, t));
    if (result.unconnected.length > 0) notify.warning(unconnectedNotice(result.unconnected, t));
    if (result.failed.length > 0) notify.warning(failedNotice(result.failed, t));
    return result;
}
