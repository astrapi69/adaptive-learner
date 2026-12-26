/**
 * Content-set restore for the Dexie backup (#1806 — extracted from
 * backup.ts).
 *
 * Restores the install-global content cache carried in a backup
 * (#130): a set already present locally is skipped; a missing set is
 * written to ``contentSets`` + ``contentSetFiles``. An own set that is
 * present gets the lessons the device lacks (#3932). For API-origin
 * backups without Dexie ``meta`` the row is recovered from the
 * carried ``manifest.yaml`` (#134) so titles + language pairs survive
 * instead of collapsing to the raw ``set_id``.
 */

import {parseManifest, resolveLanguagePair} from "../../lib/content/engine";

import {nowIso, type AdaptiveLearnerDB} from "../dexie/db";
import type {ContentSetRow, ContentSetFileRow} from "../dexie/db";
import type {ContentSetBackupEntry, ContentSetReference, RestoreMode} from "../../types/domain";
import {USER_GENERATED_SOURCE} from "../types";

/** Slugify a ``owner/name`` source the same way the content cache key
 *  does (matches the backend ``slugify_source`` + Dexie ``cacheKey``). */
function slugifyContentSource(source: string): string {
    return source.replace(/\//g, "--");
}

/**
 * Add the lessons of a backed-up own set that the device's copy lacks
 * (#3932). An own set always carries the same version, so its key cannot
 * tell the backup's set from the device's; the lessons are compared
 * instead. A lesson both sides hold keeps the device's version: a lesson
 * carries no timestamp, and the device is the side in use (owner decision
 * on #3787). One ``rw`` transaction, so the count never disagrees with the
 * files. Returns how many lessons were added.
 */
async function addMissingLessons(
    db: AdaptiveLearnerDB,
    setPk: string,
    entry: ContentSetBackupEntry,
): Promise<number> {
    return db.transaction("rw", db.contentSets, db.contentSetFiles, async () => {
        const present = await db.contentSetFiles.where("set_pk").equals(setPk).toArray();
        const held = new Set(present.map((file) => file.filename));
        const missing: ContentSetFileRow[] = entry.files
            .filter((file) => file.filename.startsWith("lessons/") && !held.has(file.filename))
            .map((file) => ({
                id: `${setPk}#${file.filename}`,
                set_pk: setPk,
                filename: file.filename,
                body: file.body,
                encoding: file.encoding,
            }));
        if (missing.length === 0) return 0;
        await db.contentSetFiles.bulkPut(missing);
        const lessonCount =
            present.filter((file) => file.filename.startsWith("lessons/")).length + missing.length;
        await db.contentSets.where("id").equals(setPk).modify({lesson_count: lessonCount});
        return missing.length;
    });
}

/**
 * The reset's deleting half for the sets: every cached set goes except the
 * downloaded ones the backup names (#4145), every cached version of those.
 * An own set is never named; a reference to one keeps nothing. One ``rw``
 * transaction, so rows and files never disagree.
 */
async function removeSetsNotNamed(
    db: AdaptiveLearnerDB,
    refs: readonly ContentSetReference[] | undefined,
): Promise<void> {
    const named = new Set(
        (Array.isArray(refs) ? refs : [])
            .filter((ref) => typeof ref?.source === "string" && typeof ref?.set_id === "string")
            .filter((ref) => ref.source !== USER_GENERATED_SOURCE)
            .map((ref) => `${ref.source}#${ref.set_id}`),
    );
    await db.transaction("rw", db.contentSets, db.contentSetFiles, async () => {
        if (named.size === 0) {
            await db.contentSets.clear();
            await db.contentSetFiles.clear();
            return;
        }
        const gone = (await db.contentSets.toArray())
            .filter((row) => !named.has(`${row.source}#${row.set_id}`))
            .map((row) => row.id);
        await db.contentSets.bulkDelete(gone);
        await db.contentSetFiles.where("set_pk").anyOf(gone).delete();
    });
}

/**
 * Restore downloaded content sets into IndexedDB (#130). A set already
 * present locally is skipped, except an own set, which gets the lessons
 * it lacks (#3932); a missing set is written to ``contentSets``
 * + ``contentSetFiles``. When the entry carries Dexie ``meta`` (a
 * Dexie-origin backup) the row is restored verbatim; otherwise (an
 * API-origin backup) a minimal row is synthesised from the manifest so
 * the lesson viewer — which reads ``contentSetFiles`` — can open lessons.
 */
export async function restoreDexieContentSets(
    db: AdaptiveLearnerDB,
    entries: ContentSetBackupEntry[] | undefined,
    mode: RestoreMode = "merge",
    refs?: readonly ContentSetReference[],
): Promise<{restored: number; skipped: number; errors: string[]}> {
    const result = {restored: 0, skipped: 0, errors: [] as string[]};
    if (!Array.isArray(entries)) {
        // A backup without the block says nothing about the sets; a reset
        // leaves them as they are too.
        return result;
    }
    if (mode === "reset") {
        // #3787 - the sets end up exactly as in the backup, own and
        // downloaded alike: every set goes, then the backup's are written.
        // #4145 - a set the backup names stays, so it need not be
        // downloaded again.
        await removeSetsNotNamed(db, refs);
    }
    for (const entry of entries) {
        const label = `${entry.source}/${entry.set_id}@v${entry.version}`;
        try {
            const setPk =
                typeof entry.meta?.id === "string" && entry.meta.id !== ""
                    ? (entry.meta.id as string)
                    : `${slugifyContentSource(entry.source)}/${entry.set_id}/${entry.version}`;
            if ((await db.contentSets.get(setPk)) != null) {
                const added =
                    entry.source === USER_GENERATED_SOURCE
                        ? await addMissingLessons(db, setPk, entry)
                        : 0;
                if (added > 0) result.restored += 1;
                else result.skipped += 1;
                continue;
            }
            const row = buildContentSetRow(setPk, entry);
            const files: ContentSetFileRow[] = entry.files.map((file) => ({
                id: `${setPk}#${file.filename}`,
                set_pk: setPk,
                filename: file.filename,
                body: file.body,
                encoding: file.encoding,
            }));
            await db.transaction("rw", db.contentSets, db.contentSetFiles, async () => {
                await db.contentSets.put(row);
                await db.contentSetFiles.bulkPut(files);
            });
            result.restored += 1;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            result.errors.push(`${label}: ${message}`);
        }
    }
    return result;
}

/** Minimal shape of a content-set entry inside a ``manifest.yaml``
 *  (a subset of the content-loader's ``ParsedSet``) — the fields a
 *  restore needs to rebuild a ``ContentSetRow``. */
interface ManifestSetMeta {
    id?: string;
    title?: string;
    title_native?: string | null;
    language?: string;
    target_language?: string;
    source_language?: string;
    level?: string;
    domain?: string;
    description?: string | null;
    lesson_count?: number;
    tags?: string[];
    cover_image?: string | null;
    book?: ContentSetRow["book"];
    attribution?: ContentSetRow["attribution"];
    visibility?: ContentSetRow["visibility"];
    review_status?: ContentSetRow["review_status"];
    evaluation?: ContentSetRow["evaluation"];
}

/** Extract a set's metadata from a ``manifest.yaml`` body (#134).
 *
 *  Handles BOTH the real downloaded shape and the restore-synthesised
 *  shape, where the title lives under ``sets[].title`` (matched by
 *  ``set_id``, else the first set), with a root ``name`` / ``title``
 *  as a last resort. The previous ``/^title:/m`` regex only matched a
 *  root-level ``title:`` — which the synthesised manifest never has
 *  (it carries ``name:`` at the root and ``title:`` nested under
 *  ``sets``), so the title silently fell back to the raw ``set_id``.
 *
 *  Returns ``null`` when the body is absent / unparseable so the
 *  caller falls back to the carried ``meta`` or the ``set_id``. */
function parseManifestSetMeta(
    body: string | undefined,
    setId: string,
): ManifestSetMeta | null {
    if (!body) return null;
    try {
        // The engine's manifest parse (#3395); ``title`` at the root is a
        // restore-synthesised shape the engine type does not name.
        const doc = parseManifest(body) as {
            name?: string;
            title?: string;
            sets?: ManifestSetMeta[];
        } | null;
        if (!doc) return null;
        if (Array.isArray(doc.sets) && doc.sets.length > 0) {
            const match =
                doc.sets.find((set) => set.id === setId) ?? doc.sets[0];
            return {
                ...match,
                // Inherit the root name/title only when the nested set
                // omits its own (defensive — synthesised sets carry it).
                title: match.title ?? doc.title ?? doc.name,
            };
        }
        const flatTitle = doc.title ?? doc.name;
        return flatTitle ? {title: flatTitle} : null;
    } catch {
        return null;
    }
}

/** Language fields for a restored ``ContentSetRow``: the carried Dexie
 *  ``meta`` first, else the manifest's pair as the engine resolves it
 *  (``resolveLanguagePair``: the legacy ``language`` alias, target ``""``
 *  and source ``"en"`` when absent; #3395). ``language`` and
 *  ``target_language`` cross-fill so a row missing one but carrying the
 *  other stays usable. */
function resolveContentSetLanguages(
    meta: Partial<ContentSetRow>,
    fromManifest: ManifestSetMeta,
): Pick<ContentSetRow, "language" | "target_language" | "source_language"> {
    const manifestPair = resolveLanguagePair(fromManifest);
    return {
        language: meta.language ?? meta.target_language ?? manifestPair.target,
        target_language:
            meta.target_language ?? meta.language ?? manifestPair.target,
        source_language: meta.source_language ?? manifestPair.source,
    };
}

/** Descriptive text fields for a restored ``ContentSetRow``, resolved
 *  from the carried ``meta`` first, then the parsed manifest, then a
 *  minimal default. */
function resolveContentSetText(
    entry: ContentSetBackupEntry,
    meta: Partial<ContentSetRow>,
    fromManifest: ManifestSetMeta,
): Pick<
    ContentSetRow,
    "branch" | "title" | "title_native" | "level" | "domain" | "description" | "cover_image"
> {
    return {
        branch: entry.branch ?? meta.branch ?? "main",
        title: meta.title ?? fromManifest.title ?? entry.set_id,
        title_native: meta.title_native ?? fromManifest.title_native ?? null,
        level: meta.level ?? fromManifest.level ?? "",
        domain: meta.domain ?? fromManifest.domain ?? "language",
        description: meta.description ?? fromManifest.description ?? null,
        cover_image: meta.cover_image ?? fromManifest.cover_image ?? null,
    };
}

/** The fields a cached row carries beyond the listing basics (#3395):
 *  the carried Dexie ``meta`` first, else the manifest set entry. A field
 *  neither has stays absent, so the engine projection fills its default on
 *  read (``visible``, ``authored``, no evaluation). The lifecycle
 *  ``status`` is the learner's, so it comes from ``meta`` only. */
function resolveCarriedSetFields(
    meta: Partial<ContentSetRow>,
    fromManifest: ManifestSetMeta,
): Partial<ContentSetRow> {
    const carried: Partial<ContentSetRow> = {};
    if (meta.status) carried.status = meta.status;
    const book = meta.book ?? fromManifest.book;
    if (book) carried.book = book;
    const attribution = meta.attribution ?? fromManifest.attribution;
    if (attribution) carried.attribution = attribution;
    const visibility = meta.visibility ?? fromManifest.visibility;
    if (visibility) carried.visibility = visibility;
    const reviewStatus = meta.review_status ?? fromManifest.review_status;
    if (reviewStatus) carried.review_status = reviewStatus;
    const evaluation = meta.evaluation ?? fromManifest.evaluation;
    if (evaluation) carried.evaluation = evaluation;
    return carried;
}

/** Build a ``ContentSetRow`` for restore: prefer the carried Dexie
 *  ``meta``, else recover the metadata from the manifest, else fall
 *  back to minimal defaults (lessons still open since the viewer reads
 *  the files, not the row). */
function buildContentSetRow(setPk: string, entry: ContentSetBackupEntry): ContentSetRow {
    const manifest = entry.files.find((file) => file.filename === "manifest.yaml");
    const fromManifest: ManifestSetMeta =
        parseManifestSetMeta(manifest?.body, entry.set_id) ?? {};
    const meta = (entry.meta ?? {}) as Partial<ContentSetRow>;
    const lessonCount = entry.files.filter((file) =>
        file.filename.startsWith("lessons/"),
    ).length;
    const manifestTags = Array.isArray(fromManifest.tags)
        ? JSON.stringify(fromManifest.tags)
        : undefined;
    return {
        id: setPk,
        source: entry.source,
        set_id: entry.set_id,
        version: entry.version,
        ...resolveContentSetText(entry, meta, fromManifest),
        ...resolveContentSetLanguages(meta, fromManifest),
        lesson_count: meta.lesson_count ?? fromManifest.lesson_count ?? lessonCount,
        tags: meta.tags ?? manifestTags ?? "[]",
        downloaded_at: meta.downloaded_at ?? nowIso(),
        manifest_yaml: meta.manifest_yaml ?? manifest?.body ?? "",
        ...resolveCarriedSetFields(meta, fromManifest),
    };
}
