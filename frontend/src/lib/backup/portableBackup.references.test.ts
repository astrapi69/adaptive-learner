/**
 * #4145 - every full backup goes through ``exportPortableBackup``: by default
 * a downloaded set its source still offers is named instead of carried; the
 * option "Include downloaded content" carries every set and does not ask the
 * sources.
 */

import {beforeEach, describe, expect, it, vi} from "vitest";

import {exportPortableBackup} from "./portableBackup";
import type {BackupPayload, ContentSetBackupEntry} from "../../types/domain";

const exportBackup = vi.fn();
const listSets = vi.fn();

vi.mock("../../storage", () => ({
    getStorage: () => ({
        backup: {export: exportBackup},
        contentLoader: {listSets, downloadSet: vi.fn()},
    }),
}));
vi.mock("./localStorageSnapshot", () => ({
    withLocalStorageSnapshot: (p: unknown) => p,
}));
vi.mock("./pluginSettingsSnapshot", () => ({
    withPluginSettingsSnapshot: async (p: unknown) => p,
}));
vi.mock("./aiValidationSnapshot", () => ({
    withAiValidationSnapshot: async (p: unknown) => p,
}));

const REPO = "owner/repo";
const SET: ContentSetBackupEntry = {
    source: REPO,
    set_id: "fr-a1",
    version: "2.0.0",
    branch: "main",
    files: [{filename: "lessons/01.json", body: "{}", encoding: "text"}],
};

function exported(): BackupPayload {
    return {
        format: "adaptive-learner-backup",
        version: "1.11.0",
        created_at: "2026-12-24T00:00:00Z",
        user_id: "u-1",
        storage_mode: "api",
        data: {},
        content_sets: [SET],
        stats: {total_records: 0, tables: {}, content_sets: 1},
    };
}

beforeEach(() => {
    vi.clearAllMocks();
    exportBackup.mockResolvedValue(exported());
    listSets.mockResolvedValue({
        sets: [{source: REPO, id: "fr-a1", title: "Französisch A1", offered: true, cached_version: "2.0.0"}],
        sources: [{source: REPO, branch: "main"}],
    });
});

describe("exportPortableBackup and the downloaded sets (#4145)", () => {
    it("names an offered downloaded set by default", async () => {
        const payload = await exportPortableBackup("u-1");

        expect(payload.content_sets).toEqual([]);
        expect(payload.content_set_refs).toEqual([
            {source: REPO, set_id: "fr-a1", version: "2.0.0", branch: "main", title: "Französisch A1"},
        ]);
    });

    it("carries every set when the learner includes the downloaded content", async () => {
        const payload = await exportPortableBackup("u-1", {includeDownloadedContent: true});

        expect(payload.content_sets).toEqual([SET]);
        expect(payload.content_set_refs).toBeUndefined();
        expect(listSets).not.toHaveBeenCalled();
    });
});
