/**
 * The restore use case (#4233): the three steps of a restore in their order,
 * over the ports it is given. The steps themselves are tested where they
 * live (the storage backings, ``portableBackup``, ``references``); this file
 * pins what the use case adds, the order and the hand-over between them.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BackupPayload, RestoreSummary } from "../../types/domain";

vi.mock("../../lib/backup/portableBackup", () => ({
  restoreClientSnapshots: vi.fn(),
}));
vi.mock("../../lib/backup/references", () => ({
  restoreContentReferences: vi.fn(),
  contentReferenceLoader: vi.fn(),
}));

import { restoreClientSnapshots } from "../../lib/backup/portableBackup";
import { restoreContentReferences } from "../../lib/backup/references";
import type { RestoreLoader } from "../../lib/backup/references/contentReferenceRestore";
import { restoreBackup, type RestoreBackupPorts } from "./restore-backup";

const USER_ID = "user-local";

function payloadOf(userId: string): BackupPayload {
  return {
    format: "adaptive-learner-backup",
    version: "1.3.0",
    created_at: "2026-12-24T00:00:00Z",
    user_id: userId,
    storage_mode: "dexie",
    data: {},
    stats: { total_records: 0, tables: {} },
  } as unknown as BackupPayload;
}

function summaryOf(userId: string): RestoreSummary {
  return {
    user_id: userId,
    inserted: 3,
    updated: 1,
    skipped: 0,
    errors: [],
    tables: {},
  };
}

const APPLIED = {
  localStorageKeys: 2,
  pluginSettings: ["anki"],
  aiValidationResults: 0,
};
const DOWNLOADS = { downloaded: [], held: [], unconnected: [], failed: [] };

function portsWith(
  importImpl: (...args: unknown[]) => Promise<RestoreSummary>,
): RestoreBackupPorts {
  return {
    backup: {
      import: vi.fn(importImpl),
      export: vi.fn(),
      stats: vi.fn(),
    } as unknown as RestoreBackupPorts["backup"],
    loader: {
      listSets: vi.fn(),
      downloadSet: vi.fn(),
      archived: () => 0,
    } as unknown as RestoreLoader,
    online: true,
    t: (_key: string, fallback: string) => fallback,
    notify: { info: vi.fn(), success: vi.fn(), warning: vi.fn() },
  };
}

beforeEach(() => {
  vi.mocked(restoreClientSnapshots).mockReset().mockResolvedValue(APPLIED);
  vi.mocked(restoreContentReferences).mockReset().mockResolvedValue(DOWNLOADS);
});

describe("restoreBackup (#4233)", () => {
  it("imports a merge with the two arguments the backings take for the default mode", async () => {
    const ports = portsWith(async () => summaryOf(USER_ID));
    const payload = payloadOf(USER_ID);

    const result = await restoreBackup(
      { userId: USER_ID, payload, mode: "merge" },
      ports,
    );

    expect(vi.mocked(ports.backup.import).mock.calls).toEqual([
      [USER_ID, payload],
    ]);
    expect(result.summary).toEqual(summaryOf(USER_ID));
    expect(result.clientApplied).toEqual(APPLIED);
  });

  it("imports a reset with the mode as its option", async () => {
    const ports = portsWith(async () => summaryOf(USER_ID));
    const payload = payloadOf(USER_ID);

    await restoreBackup({ userId: USER_ID, payload, mode: "reset" }, ports);

    expect(vi.mocked(ports.backup.import).mock.calls).toEqual([
      [USER_ID, payload, { mode: "reset" }],
    ]);
  });

  it("applies the client snapshots for the local learner after the import", async () => {
    const ports = portsWith(async () => summaryOf(USER_ID));
    const payload = payloadOf("user-from-another-device");

    await restoreBackup({ userId: USER_ID, payload, mode: "merge" }, ports);

    expect(vi.mocked(restoreClientSnapshots).mock.calls).toEqual([
      [payload, USER_ID],
    ]);
    const importedAt = vi.mocked(ports.backup.import).mock
      .invocationCallOrder[0];
    const appliedAt = vi.mocked(restoreClientSnapshots).mock
      .invocationCallOrder[0];
    expect(appliedAt).toBeGreaterThan(importedAt);
  });

  it("starts the downloads of the named sets last, with the ports' loader and notices", async () => {
    const ports = portsWith(async () => summaryOf(USER_ID));
    const payload = payloadOf(USER_ID);

    const result = await restoreBackup(
      { userId: USER_ID, payload, mode: "merge" },
      ports,
    );

    expect(vi.mocked(restoreContentReferences).mock.calls).toEqual([
      [
        payload,
        {
          loader: ports.loader,
          online: true,
          t: ports.t,
          notify: ports.notify,
        },
      ],
    ]);
    const appliedAt = vi.mocked(restoreClientSnapshots).mock
      .invocationCallOrder[0];
    const startedAt = vi.mocked(restoreContentReferences).mock
      .invocationCallOrder[0];
    expect(startedAt).toBeGreaterThan(appliedAt);
    await expect(result.references).resolves.toEqual(DOWNLOADS);
  });

  it("does not wait for the downloads", async () => {
    const ports = portsWith(async () => summaryOf(USER_ID));
    vi.mocked(restoreContentReferences).mockReturnValue(new Promise(() => {}));

    const result = await restoreBackup(
      { userId: USER_ID, payload: payloadOf(USER_ID), mode: "merge" },
      ports,
    );

    expect(result.summary).toEqual(summaryOf(USER_ID));
  });

  it.each([
    ["the import", "import"],
    ["the client snapshots", "snapshots"],
  ] as const)(
    "stops at %s when it fails and passes its error on",
    async (_label, failing) => {
      const boom = new Error(`${failing} failed`);
      const ports = portsWith(async () => {
        if (failing === "import") throw boom;
        return summaryOf(USER_ID);
      });
      if (failing === "snapshots")
        vi.mocked(restoreClientSnapshots).mockRejectedValue(boom);

      await expect(
        restoreBackup(
          { userId: USER_ID, payload: payloadOf(USER_ID), mode: "merge" },
          ports,
        ),
      ).rejects.toBe(boom);

      expect(restoreContentReferences).not.toHaveBeenCalled();
      if (failing === "import")
        expect(restoreClientSnapshots).not.toHaveBeenCalled();
    },
  );
});
