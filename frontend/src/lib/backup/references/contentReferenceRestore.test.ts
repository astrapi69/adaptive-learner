/**
 * #4145 - after a restore the sets the backup names are downloaded, and the
 * learner is told: once when the downloads start, once when they are done,
 * and once, naming them, about the sets that could not be downloaded
 * (owner decision 2026-12-23). The texts are the ``backup.restore_content_*``
 * keys, singular with the set's title, plural with the count.
 */

import {describe, expect, it, vi, type Mock} from "vitest";

import {
    downloadedNotice,
    downloadingNotice,
    failedNotice,
    restoreContentReferences,
    type ReferenceNotifier,
} from "./contentReferenceRestore";
import type {ContentReferenceLoader} from "./contentReferences";
import en from "../../../data/i18n/en.json";
import type {BackupPayload, ContentSetReference} from "../../../types/domain";

const REPO = "owner/repo";
const backup = en.backup as unknown as Record<string, unknown>;

/** The English catalogue, as the app's lookup reads it. */
function t(key: string, fallback: string): string {
    const value = backup[key.replace(/^backup\./, "")];
    return typeof value === "string" ? value : fallback;
}

function ref(setId: string, title = `Title of ${setId}`): ContentSetReference {
    return {source: REPO, set_id: setId, version: "2.0.0", title};
}

function payloadWith(refs: ContentSetReference[] | undefined): BackupPayload {
    return {
        format: "adaptive-learner-backup",
        version: "1.11.0",
        created_at: "2026-12-24T00:00:00Z",
        user_id: "u-1",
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

function loaderFailing(failing: readonly string[]): ContentReferenceLoader {
    return {
        listSets: async () => ({sets: [], sources: [{source: REPO, branch: "main"}]}),
        downloadSet: async (_source, setId) => {
            if (failing.includes(setId)) throw new Error("404");
            return {};
        },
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

    it("falls back to the set id for a reference without a title", () => {
        expect(failedNotice([ref("fr-a1", "")], t)).toContain('"fr-a1"');
    });
});

describe("restoreContentReferences (#4145)", () => {
    it("tells the start, the downloaded sets and the failed ones, once each", async () => {
        const notify = notifier();

        const result = await restoreContentReferences(payloadWith([ref("fr-a1"), ref("es-a1")]), {
            loader: loaderFailing(["es-a1"]),
            online: true,
            t,
            notify,
        });

        expect(result).toEqual({downloaded: [ref("fr-a1")], failed: [ref("es-a1")]});
        expect(notify.info).toHaveBeenCalledTimes(1);
        expect(notify.info).toHaveBeenCalledWith("Downloading 2 sets from the backup…");
        expect(notify.success).toHaveBeenCalledWith('"Title of fr-a1" from the backup is downloaded.');
        expect(notify.warning).toHaveBeenCalledWith(
            '"Title of es-a1" from the backup could not be downloaded. Download it when you are online.',
        );
    });

    it("says nothing for a backup that names no set", async () => {
        const notify = notifier();

        await restoreContentReferences(payloadWith(undefined), {
            loader: loaderFailing([]),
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
            loader: loaderFailing([]),
            online: false,
            t,
            notify,
        });

        expect(notify.info).not.toHaveBeenCalled();
        expect(notify.success).not.toHaveBeenCalled();
        expect(notify.warning).toHaveBeenCalledTimes(1);
    });
});
