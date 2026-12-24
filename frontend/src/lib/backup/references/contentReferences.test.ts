/**
 * #4145 - a downloaded set its source still offers goes into the backup as a
 * reference, and a restore downloads it again. Owner decisions on #4145
 * (2026-12-23): own sets, retired sets and sets whose source does not answer
 * at export always go in full; the option "Include downloaded content" puts
 * every set in full; a reference downloads the set's current version; the
 * restore names once the sets it could not download.
 *
 * The listing entries have the real ``ContentSetEntry`` shape, and
 * ``offered`` is what the listing sets for a set an answering source lists
 * (#4224), cached or not.
 */

import {describe, expect, it, vi, type Mock} from "vitest";

import {
    downloadContentReferences,
    partitionContentSets,
    withContentReferences,
    type ContentListing,
    type ContentReferenceLoader,
    type ReferenceOutcome,
} from "./contentReferences";
import type {ContentSetEntry, ContentSetSource} from "../../../storage/types";
import type {BackupPayload, ContentSetBackupEntry, ContentSetReference} from "../../../types/domain";

const REPO = "owner/repo";
const SOURCES: ContentSetSource[] = [{source: REPO, branch: "main"}];

function listed(
    id: string,
    fields: Partial<ContentSetEntry> = {},
    source: string = REPO,
): ContentSetEntry {
    return {
        source,
        branch: "main",
        id,
        title: `Title of ${id}`,
        title_native: null,
        language: "fr",
        target_language: "fr",
        source_language: "de",
        level: "A1",
        domain: "language",
        version: "2.0.0",
        lesson_count: 1,
        description: null,
        tags: [],
        cover_image: null,
        cached_version: "2.0.0",
        update_available: false,
        offered: true,
        ...fields,
    };
}

function backedUp(setId: string, version = "2.0.0", source: string = REPO): ContentSetBackupEntry {
    return {
        source,
        set_id: setId,
        version,
        branch: "main",
        meta: {title: `Cached ${setId}`},
        files: [
            {filename: "manifest.yaml", body: "sets: []\n", encoding: "text"},
            {filename: "lessons/01.json", body: "{}", encoding: "text"},
        ],
    };
}

type Listing = Awaited<ReturnType<ContentReferenceLoader["listSets"]>>;

function loaderOf(
    sets: ContentSetEntry[],
    download: (source: string, setId: string) => Promise<ReferenceOutcome> = async () => "downloaded",
): {
    listSets: Mock<() => Promise<Listing>>;
    downloadSet: Mock<(source: string, setId: string) => Promise<ReferenceOutcome>>;
} {
    return {
        listSets: vi.fn(async () => ({sets, sources: SOURCES})),
        downloadSet: vi.fn(download),
    };
}

function payloadWith(entries: ContentSetBackupEntry[] | undefined): BackupPayload {
    return {
        format: "adaptive-learner-backup",
        version: "1.11.0",
        created_at: "2026-12-24T00:00:00Z",
        user_id: "u-1",
        storage_mode: "dexie",
        data: {},
        content_sets: entries,
        stats: {total_records: 0, tables: {}, content_sets: entries?.length ?? 0},
    };
}

describe("partitionContentSets (#4145)", () => {
    it("names an offered downloaded set instead of carrying it", () => {
        const {sets, refs} = partitionContentSets([backedUp("fr-a1")], [listed("fr-a1")]);

        expect(sets).toEqual([]);
        expect(refs).toEqual<ContentSetReference[]>([
            {source: REPO, set_id: "fr-a1", version: "2.0.0", branch: "main", title: "Title of fr-a1"},
        ]);
    });

    it.each([
        ["an own set", backedUp("my-set", "1.0.0", "user-generated"), [listed("my-set", {}, "user-generated")]],
        ["a retired set (its source answers without listing it)", backedUp("gone"), [listed("gone", {offered: false, retired: true})]],
        ["a set whose source did not answer", backedUp("fr-a1"), [listed("fr-a1", {offered: false})]],
        ["a set the listing does not name", backedUp("fr-a1"), []],
    ])("carries %s in full", (_case, entry, listing) => {
        const {sets, refs} = partitionContentSets([entry], listing);

        expect(sets).toEqual([entry]);
        expect(refs).toEqual([]);
    });

    it("names a set with several cached versions once, with the newest version", () => {
        // Numerically: as strings, "1.9.3" sorts above "1.10.0".
        const {sets, refs} = partitionContentSets(
            [backedUp("fr-a1", "1.9.3"), backedUp("fr-a1", "1.10.0")],
            [listed("fr-a1")],
        );

        expect(sets).toEqual([]);
        expect(refs.map((ref) => ref.version)).toEqual(["1.10.0"]);
    });

    it("keeps the set's title from the backup when the listing has none", () => {
        const {refs} = partitionContentSets([backedUp("fr-a1")], [listed("fr-a1", {title: ""})]);

        expect(refs[0].title).toBe("Cached fr-a1");
    });
});

describe("withContentReferences (#4145)", () => {
    it("moves the offered sets to content_set_refs and counts both", async () => {
        const own = backedUp("my-set", "1.0.0", "user-generated");
        const payload = payloadWith([backedUp("fr-a1"), own]);

        const result = await withContentReferences(payload, loaderOf([listed("fr-a1")]));

        expect(result.content_sets).toEqual([own]);
        expect(result.content_set_refs?.map((ref) => ref.set_id)).toEqual(["fr-a1"]);
        expect(result.stats.content_sets).toBe(1);
        expect(result.stats.content_set_refs).toBe(1);
    });

    it("carries every set in full when the listing fails", async () => {
        const payload = payloadWith([backedUp("fr-a1")]);
        const loader: ContentListing = {
            listSets: async () => {
                throw new Error("offline");
            },
        };

        const result = await withContentReferences(payload, loader);

        expect(result).toEqual(payload);
    });

    it("leaves a backup without a set block as it is, without asking the sources", async () => {
        const payload = payloadWith(undefined);
        const loader = loaderOf([listed("fr-a1")]);

        expect(await withContentReferences(payload, loader)).toEqual(payload);
        expect(loader.listSets).not.toHaveBeenCalled();
    });

    it("writes no reference block when no set is offered", async () => {
        const payload = payloadWith([backedUp("fr-a1")]);

        const result = await withContentReferences(payload, loaderOf([]));

        expect(result).toEqual(payload);
        expect("content_set_refs" in result).toBe(false);
    });
});


describe("downloadContentReferences (#4145)", () => {
    const ref = (setId: string, source: string = REPO): ContentSetReference => ({
        source,
        set_id: setId,
        version: "2.0.0",
        title: `Title of ${setId}`,
    });
    const NONE = {downloaded: [], held: [], unconnected: [], failed: []};

    it("downloads every referenced set the device lacks", async () => {
        const loader = loaderOf([listed("fr-a1", {cached_version: null})]);

        const result = await downloadContentReferences([ref("fr-a1")], loader, true);

        expect(loader.downloadSet).toHaveBeenCalledWith(REPO, "fr-a1");
        expect(result).toEqual({...NONE, downloaded: [ref("fr-a1")]});
    });

    it("skips a set the device already holds", async () => {
        const loader = loaderOf([listed("fr-a1", {cached_version: "1.0.0"})]);

        const result = await downloadContentReferences([ref("fr-a1")], loader, true);

        expect(loader.downloadSet).not.toHaveBeenCalled();
        expect(result).toEqual(NONE);
    });

    it("names a set whose download fails and goes on with the next", async () => {
        const loader = loaderOf(
            [listed("fr-a1", {cached_version: null}), listed("es-a1", {cached_version: null})],
            async (_source, setId) => {
                if (setId === "fr-a1") throw new Error("404");
                return "downloaded";
            },
        );

        const result = await downloadContentReferences([ref("fr-a1"), ref("es-a1")], loader, true);

        expect(result).toEqual({...NONE, downloaded: [ref("es-a1")], failed: [ref("fr-a1")]});
    });

    it("names a set the update guard holds apart from the downloaded ones (#2128)", async () => {
        const loader = loaderOf(
            [listed("fr-a1", {cached_version: null}), listed("es-a1", {cached_version: null})],
            async (_source, setId) => (setId === "fr-a1" ? "held" : "downloaded"),
        );

        const result = await downloadContentReferences([ref("fr-a1"), ref("es-a1")], loader, true);

        expect(result).toEqual({...NONE, downloaded: [ref("es-a1")], held: [ref("fr-a1")]});
    });

    it("tries nothing while offline and names every set", async () => {
        const loader = loaderOf([]);

        const result = await downloadContentReferences([ref("fr-a1")], loader, false);

        expect(loader.listSets).not.toHaveBeenCalled();
        expect(loader.downloadSet).not.toHaveBeenCalled();
        expect(result).toEqual({...NONE, failed: [ref("fr-a1")]});
    });

    it("downloads nothing from a source this device has not connected, and names it apart", async () => {
        const loader = loaderOf([]);
        const foreign = ref("x-a1", "someone/else");

        const result = await downloadContentReferences([foreign], loader, true);

        expect(loader.downloadSet).not.toHaveBeenCalled();
        expect(result).toEqual({...NONE, unconnected: [foreign]});
    });

    it("names every set when the listing fails", async () => {
        const loader: ContentReferenceLoader = {
            listSets: async () => {
                throw new Error("backend down");
            },
            downloadSet: vi.fn(async () => "downloaded" as const),
        };

        const result = await downloadContentReferences([ref("fr-a1")], loader, true);

        expect(loader.downloadSet).not.toHaveBeenCalled();
        expect(result).toEqual({...NONE, failed: [ref("fr-a1")]});
    });

    it.each([
        ["no reference block", undefined],
        ["an empty block", []],
    ])("does nothing for %s", async (_case, refs) => {
        const loader = loaderOf([]);

        expect(await downloadContentReferences(refs, loader, true)).toEqual(NONE);
        expect(loader.listSets).not.toHaveBeenCalled();
    });

    it("downloads a set named twice once", async () => {
        const loader = loaderOf([listed("fr-a1", {cached_version: null})]);

        const result = await downloadContentReferences([ref("fr-a1"), ref("fr-a1")], loader, true);

        expect(loader.downloadSet).toHaveBeenCalledTimes(1);
        expect(result.downloaded).toEqual([ref("fr-a1")]);
    });

    it("says once which sets it is about to download, before the first download", async () => {
        const loader = loaderOf([
            listed("fr-a1", {cached_version: null}),
            listed("es-a1", {cached_version: "1.0.0"}),
        ]);
        const onStart = vi.fn(() => expect(loader.downloadSet).not.toHaveBeenCalled());

        await downloadContentReferences([ref("fr-a1"), ref("es-a1")], loader, true, onStart);

        expect(onStart).toHaveBeenCalledTimes(1);
        expect(onStart).toHaveBeenCalledWith([ref("fr-a1")]);
    });

    it("says nothing when there is nothing to download", async () => {
        const loader = loaderOf([listed("fr-a1", {cached_version: "1.0.0"})]);
        const onStart = vi.fn();

        await downloadContentReferences([ref("fr-a1")], loader, true, onStart);
        await downloadContentReferences([ref("fr-a1")], loader, false, onStart);

        expect(onStart).not.toHaveBeenCalled();
    });

    it.each([
        ["source and set id are no strings", {source: 7, set_id: null}],
        ["the title is no string", {source: REPO, set_id: "fr-a1", version: "2.0.0", title: {}}],
        ["the entry is no object", "owner/repo#fr-a1"],
    ])("skips an entry that is no reference: %s", async (_case, entry) => {
        const loader = loaderOf([listed("fr-a1", {cached_version: null})]);
        const broken = [entry] as unknown as ContentSetReference[];

        expect(await downloadContentReferences(broken, loader, true)).toEqual(NONE);
        expect(loader.downloadSet).not.toHaveBeenCalled();
    });
});
