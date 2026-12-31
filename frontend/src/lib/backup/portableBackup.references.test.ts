/**
 * #4145 - every full backup goes through ``exportPortableBackup``. The backup
 * export of Settings names a downloaded set its source still offers instead
 * of carrying it, unless the learner includes the downloaded content. A path
 * without that option (the safety backup before a reset, the recovery
 * offer, the selective export) keeps every set in full, as before: it never
 * makes a restore depend on the network without the learner having chosen
 * it (review of #4145, parked under the cautious assumption).
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { exportPortableBackup } from "./portableBackup";
import type { BackupPayload, ContentSetBackupEntry } from "../../types/domain";

const exportBackup = vi.fn();
const listSets = vi.fn();

vi.mock("../../storage", () => ({
  getStorage: () => ({
    backup: { export: exportBackup },
    contentLoader: { listSets, downloadSet: vi.fn() },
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
  files: [{ filename: "lessons/01.json", body: "{}", encoding: "text" }],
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
    stats: { total_records: 0, tables: {}, content_sets: 1 },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  exportBackup.mockResolvedValue(exported());
  listSets.mockResolvedValue({
    sets: [
      {
        source: REPO,
        id: "fr-a1",
        title: "Französisch A1",
        offered: true,
        cached_version: "2.0.0",
      },
    ],
    sources: [{ source: REPO, branch: "main" }],
  });
});

describe("exportPortableBackup and the downloaded sets (#4145)", () => {
  it("names an offered downloaded set when the learner leaves the content out", async () => {
    const payload = await exportPortableBackup("u-1", {
      includeDownloadedContent: false,
    });

    expect(payload.content_sets).toEqual([]);
    expect(payload.content_set_refs).toEqual([
      {
        source: REPO,
        set_id: "fr-a1",
        version: "2.0.0",
        branch: "main",
        title: "Französisch A1",
      },
    ]);
  });

  it.each([
    [
      "the learner includes the downloaded content",
      { includeDownloadedContent: true },
    ],
    ["a path without the option", undefined],
  ])("carries every set when %s", async (_case, options) => {
    const payload = await exportPortableBackup("u-1", options);

    expect(payload.content_sets).toEqual([SET]);
    expect(payload.content_set_refs).toBeUndefined();
    expect(listSets).not.toHaveBeenCalled();
  });
});
