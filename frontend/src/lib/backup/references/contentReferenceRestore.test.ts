/**
 * #4145 - after a restore the sets the backup names are downloaded, and the
 * learner is told: once when the downloads start, once when they are done,
 * and once, naming them, about the sets that were not downloaded (owner
 * decision 2026-12-23). The texts are the ``backup.restore_content_*`` keys,
 * singular with the set's title, plural with the count.
 *
 * A restore download is held by the update guard (#2128) exactly when the
 * background sync would hold it, and a download that goes through does what a
 * download from the set's card does after it: stable ids (#2130, #3960), the
 * author's retirements archived (#2188), the dismissal cleared (#1709), the
 * update badge refreshed (#2985).
 */

import {beforeEach, describe, expect, it, vi, type Mock} from "vitest";

const mocks = vi.hoisted(() => ({
    listSets: vi.fn(),
    downloadSet: vi.fn(),
    assessSetUpdate: vi.fn(),
    migrateSetExerciseIds: vi.fn(),
    migrateSetElementKeys: vi.fn(),
    archiveDeclaredRetirements: vi.fn(),
    undismissSet: vi.fn(),
    invalidateContentUpdateCount: vi.fn(),
}));

vi.mock("../../../storage", () => ({
    getStorage: () => ({contentLoader: {listSets: mocks.listSets, downloadSet: mocks.downloadSet}}),
}));
vi.mock("../../content/update/assess-set-update", () => ({assessSetUpdate: mocks.assessSetUpdate}));
vi.mock("../../content/update/stable-id-migration", () => ({
    migrateSetExerciseIds: mocks.migrateSetExerciseIds,
}));
vi.mock("../../content/update/element-key-migration", () => ({
    migrateSetElementKeys: mocks.migrateSetElementKeys,
}));
vi.mock("../../content/update/archive-declared-retirements", () => ({
    archiveDeclaredRetirements: mocks.archiveDeclaredRetirements,
}));
vi.mock("../../content/browse/lifecycle/dismissed-sets", () => ({undismissSet: mocks.undismissSet}));
vi.mock("../../content/browse/content-updates-badge", () => ({
    invalidateContentUpdateCount: mocks.invalidateContentUpdateCount,
}));

import {
    contentReferenceLoader,
    downloadedNotice,
    downloadingNotice,
    failedNotice,
    heldNotice,
    restoreContentReferences,
    unconnectedNotice,
    type ReferenceNotifier,
} from "./contentReferenceRestore";
import type {ContentReferenceLoader} from "./contentReferences";
import en from "../../../data/i18n/en.json";
import type {SetUpdateAssessment} from "../../content/update/assess-set-update";
import type {BackupPayload, ContentSetReference} from "../../../types/domain";

const REPO = "owner/repo";
const USER = "u-1";

/** The English catalogue, as the app's lookup reads it. */
function t(key: string, fallback: string): string {
    let node: unknown = en;
    for (const part of key.split(".")) {
        node = typeof node === "object" && node !== null ? (node as Record<string, unknown>)[part] : undefined;
    }
    return typeof node === "string" ? node : fallback;
}

function ref(setId: string, title = `Title of ${setId}`, source = REPO): ContentSetReference {
    return {source, set_id: setId, version: "2.0.0", title};
}

function payloadWith(refs: ContentSetReference[] | undefined): BackupPayload {
    return {
        format: "adaptive-learner-backup",
        version: "1.11.0",
        created_at: "2026-12-24T00:00:00Z",
        user_id: USER,
        storage_mode: "api",
        data: {},
        content_sets: [],
        content_set_refs: refs,
        stats: {total_records: 0, tables: {}},
    };
}

type Notice = Mock<(message: string) => unknown>;

function notifier(): ReferenceNotifier & {info: Notice; success: Notice; warning: Notice} {
    return {
        info: vi.fn<(message: string) => unknown>(),
        success: vi.fn<(message: string) => unknown>(),
        warning: vi.fn<(message: string) => unknown>(),
    };
}

/** A loader whose sets download, fail or are held by the guard. */
function loaderWith(
    outcome: {failing?: readonly string[]; held?: readonly string[]; archived?: number} = {},
): ContentReferenceLoader & {archived(): number} {
    return {
        listSets: async () => ({sets: [], sources: [{source: REPO, branch: "main"}]}),
        downloadSet: async (_source, setId) => {
            if (outcome.failing?.includes(setId)) throw new Error("404");
            return outcome.held?.includes(setId) ? "held" : "downloaded";
        },
        archived: () => outcome.archived ?? 0,
    };
}

function assessment(breaking: boolean, retiredIds: string[] = []): SetUpdateAssessment {
    return {
        impact: {lostLessons: [], lostCards: [], retiredCards: [], breaking},
        incomingLessons: [],
        retiredIds,
    };
}

describe("the notices of the restore's downloads (#4145)", () => {
    it.each([
        ["downloading", downloadingNotice, 'Downloading "Title of fr-a1" from the backup…', "Downloading 2 sets from the backup…"],
        ["downloaded", downloadedNotice, '"Title of fr-a1" from the backup is downloaded.', "2 sets from the backup are downloaded."],
    ])("%s: the title for one set, the count for several", (_case, notice, one, several) => {
        expect(notice([ref("fr-a1")], t)).toBe(one);
        expect(notice([ref("fr-a1"), ref("es-a1")], t)).toBe(several);
    });

    it("failed: names the set, or the count and every title", () => {
        expect(failedNotice([ref("fr-a1")], t)).toBe(
            '"Title of fr-a1" from the backup could not be downloaded. Download it when you are online.',
        );
        expect(failedNotice([ref("fr-a1"), ref("es-a1")], t)).toBe(
            "2 sets from the backup could not be downloaded: Title of fr-a1, Title of es-a1. Download them when you are online.",
        );
    });

    it("held: says why the set waits and where the learner decides", () => {
        expect(heldNotice([ref("fr-a1")], t)).toBe(
            '"Title of fr-a1" from the backup was not downloaded because its current version changes exercises you have progress in. Download it in My content to decide what happens to that progress.',
        );
        expect(heldNotice([ref("fr-a1"), ref("es-a1")], t)).toBe(
            "2 sets from the backup were not downloaded because their current version changes exercises you have progress in: Title of fr-a1, Title of es-a1. Download them in My content to decide what happens to that progress.",
        );
    });

    it("not connected: names the source and where to connect it", () => {
        expect(unconnectedNotice([ref("fr-a1", "French A1", "anna/french")], t)).toBe(
            '"French A1" from the backup could not be downloaded because its source anna/french is not connected on this device. Connect it under Settings, Content repositories.',
        );
        expect(unconnectedNotice([ref("fr-a1"), ref("es-a1")], t)).toBe(
            "2 sets from the backup could not be downloaded because their sources are not connected on this device: Title of fr-a1, Title of es-a1. Connect the sources under Settings, Content repositories.",
        );
    });

    it("falls back to the set id for a reference without a title", () => {
        expect(failedNotice([ref("fr-a1", "")], t)).toContain('"fr-a1"');
    });

    it("puts a title in as it is written, replacement patterns included", () => {
        expect(failedNotice([ref("fr-a1", "Costs $& more")], t)).toContain('"Costs $& more"');
        expect(failedNotice([ref("fr-a1", "a$'b"), ref("es-a1", "c$`d")], t)).toContain("a$'b, c$`d");
    });
});

describe("restoreContentReferences (#4145)", () => {
    it("tells the start, the downloaded sets and the failed ones, once each", async () => {
        const notify = notifier();

        const result = await restoreContentReferences(payloadWith([ref("fr-a1"), ref("es-a1")]), {
            loader: loaderWith({failing: ["es-a1"]}),
            online: true,
            t,
            notify,
        });

        expect(result).toEqual({downloaded: [ref("fr-a1")], held: [], unconnected: [], failed: [ref("es-a1")]});
        expect(notify.info).toHaveBeenCalledTimes(1);
        expect(notify.info).toHaveBeenCalledWith("Downloading 2 sets from the backup…");
        expect(notify.success).toHaveBeenCalledWith('"Title of fr-a1" from the backup is downloaded.');
        expect(notify.warning).toHaveBeenCalledWith(
            '"Title of es-a1" from the backup could not be downloaded. Download it when you are online.',
        );
    });

    it("names a held set and a set of an unconnected source each with their own reason", async () => {
        const notify = notifier();

        const result = await restoreContentReferences(
            payloadWith([ref("fr-a1"), ref("de-a1", "German A1", "anna/german")]),
            {loader: loaderWith({held: ["fr-a1"]}), online: true, t, notify},
        );

        expect(result.held).toEqual([ref("fr-a1")]);
        expect(result.unconnected).toEqual([ref("de-a1", "German A1", "anna/german")]);
        expect(notify.success).not.toHaveBeenCalled();
        expect(notify.warning).toHaveBeenCalledTimes(2);
        expect(notify.warning).toHaveBeenCalledWith(heldNotice([ref("fr-a1")], t));
        expect(notify.warning).toHaveBeenCalledWith(
            unconnectedNotice([ref("de-a1", "German A1", "anna/german")], t),
        );
    });

    it("tells once how many exercises the downloads archived as retired by their author", async () => {
        const notify = notifier();

        await restoreContentReferences(payloadWith([ref("fr-a1")]), {
            loader: loaderWith({archived: 3}),
            online: true,
            t,
            notify,
        });

        expect(notify.info).toHaveBeenCalledWith(
            "3 exercises were retired by the author; the related progress is archived.",
        );
    });

    it("says nothing for a backup that names no set", async () => {
        const notify = notifier();

        await restoreContentReferences(payloadWith(undefined), {
            loader: loaderWith(),
            online: true,
            t,
            notify,
        });

        expect(notify.info).not.toHaveBeenCalled();
        expect(notify.success).not.toHaveBeenCalled();
        expect(notify.warning).not.toHaveBeenCalled();
    });

    it("offline: tries nothing and names the sets once", async () => {
        const notify = notifier();

        await restoreContentReferences(payloadWith([ref("fr-a1")]), {
            loader: loaderWith(),
            online: false,
            t,
            notify,
        });

        expect(notify.info).not.toHaveBeenCalled();
        expect(notify.success).not.toHaveBeenCalled();
        expect(notify.warning).toHaveBeenCalledTimes(1);
    });
});

describe("contentReferenceLoader: a restore download as the card's (#4145)", () => {
    beforeEach(() => {
        for (const mock of Object.values(mocks)) mock.mockReset();
        mocks.downloadSet.mockResolvedValue({});
        mocks.migrateSetExerciseIds.mockResolvedValue(undefined);
        mocks.migrateSetElementKeys.mockResolvedValue(undefined);
        mocks.archiveDeclaredRetirements.mockResolvedValue(0);
    });

    it("downloads a set the guard lets through, re-keys its rows, then archives what the author retired", async () => {
        mocks.assessSetUpdate.mockResolvedValue(assessment(false, ["x7"]));
        mocks.archiveDeclaredRetirements.mockResolvedValue(2);
        const loader = contentReferenceLoader(USER);

        await expect(loader.downloadSet(REPO, "fr-a1")).resolves.toBe("downloaded");

        expect(mocks.downloadSet).toHaveBeenCalledWith(REPO, "fr-a1");
        expect(mocks.migrateSetExerciseIds).toHaveBeenCalledWith(USER, REPO, "fr-a1");
        expect(mocks.migrateSetElementKeys).toHaveBeenCalledWith(USER, REPO, "fr-a1");
        expect(mocks.archiveDeclaredRetirements).toHaveBeenCalledWith(USER, "fr-a1", ["x7"]);
        expect(mocks.migrateSetElementKeys.mock.invocationCallOrder[0]).toBeLessThan(
            mocks.archiveDeclaredRetirements.mock.invocationCallOrder[0],
        );
        expect(mocks.undismissSet).toHaveBeenCalledWith(REPO, "fr-a1");
        expect(mocks.invalidateContentUpdateCount).toHaveBeenCalled();
        expect(loader.archived()).toBe(2);
    });

    it("holds a set whose current version would orphan the restored progress, as the sync holds it (#2128)", async () => {
        mocks.assessSetUpdate.mockResolvedValue(assessment(true, ["x7"]));
        const loader = contentReferenceLoader(USER);

        await expect(loader.downloadSet(REPO, "fr-a1")).resolves.toBe("held");

        expect(mocks.downloadSet).not.toHaveBeenCalled();
        expect(mocks.archiveDeclaredRetirements).not.toHaveBeenCalled();
        expect(mocks.undismissSet).not.toHaveBeenCalled();
    });

    it("downloads without a peek when the learner has no rows in the set", async () => {
        mocks.assessSetUpdate.mockResolvedValue(null);

        await expect(contentReferenceLoader(USER).downloadSet(REPO, "fr-a1")).resolves.toBe("downloaded");

        expect(mocks.downloadSet).toHaveBeenCalledWith(REPO, "fr-a1");
        expect(mocks.archiveDeclaredRetirements).toHaveBeenCalledWith(USER, "fr-a1", []);
    });

    it("downloads nothing when the guard cannot look, so the set fails and stays not downloaded", async () => {
        mocks.assessSetUpdate.mockRejectedValue(new Error("offline"));

        await expect(contentReferenceLoader(USER).downloadSet(REPO, "fr-a1")).rejects.toThrow("offline");

        expect(mocks.downloadSet).not.toHaveBeenCalled();
    });

    it("keeps a download whose re-keying fails; the rows keep their keys until the next download", async () => {
        mocks.assessSetUpdate.mockResolvedValue(null);
        mocks.migrateSetExerciseIds.mockRejectedValue(new Error("quota"));
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

        await expect(contentReferenceLoader(USER).downloadSet(REPO, "fr-a1")).resolves.toBe("downloaded");

        expect(warn).toHaveBeenCalled();
        warn.mockRestore();
    });
});
