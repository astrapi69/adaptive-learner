/**
 * #3787 - the dialog of the restore's second mode. A backup is merged by
 * default; "Reset to the backup" has to be chosen, and then confirmed in a
 * dialog that says what is lost, before anything is sent.
 *
 * The storage call is spied on: what a reset does to the data is pinned by
 * ``storage/backup/reset/reset-restore.test.ts`` (browser) and
 * ``backend/tests/test_backup_reset.py`` (server).
 *
 * #4145 - the export option "Include downloaded content" and the downloads
 * after a restore are pinned here too; what goes into the backup is
 * ``lib/backup/references/contentReferences.test.ts``.
 */

import "fake-indexeddb/auto";

import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";

import BackupSection from "./BackupSection";
import {I18nProvider} from "../../../hooks/ui/useI18n";
import {_resetStorageCacheForTests, getStorage} from "../../../storage";
import {setUserId} from "../../../lib/learning/learnerState";
import type {BackupPayload, RestoreSummary} from "../../../types/domain";
import {notify} from "../../../utils/notify";
import {exportPortableBackup} from "../../../lib/backup/portableBackup";
import {saveBackupToDisk, type BackupSaveResult} from "../../../utils/backup-download";

vi.mock("../../../lib/backup/portableBackup", async (importOriginal) => ({
    ...(await importOriginal<typeof import("../../../lib/backup/portableBackup")>()),
    exportPortableBackup: vi.fn(),
}));

vi.mock("../../../utils/backup-download", async (importOriginal) => ({
    ...(await importOriginal<typeof import("../../../utils/backup-download")>()),
    saveBackupToDisk: vi.fn(),
}));

vi.mock("../../../utils/notify", () => ({
    notify: {error: vi.fn(), success: vi.fn(), info: vi.fn(), warning: vi.fn()},
}));

// Plain functions, not vi.fn: afterEach runs vi.restoreAllMocks().
vi.mock("../../../storage/backup/auto-backup", () => ({
    isAutoBackupEnabled: () => false,
    setAutoBackupEnabled: () => undefined,
    listAutoBackups: async () => [],
    estimateStoragePressure: async () => ({is_pressured: false, usage_ratio: 0}),
    checkTimeTrigger: () => null,
    maybeRunAutoBackup: async () => undefined,
    runAutoBackupNow: async () => undefined,
    getAutoBackupPayload: async () => null,
    deleteAutoBackup: async () => undefined,
    restoreFromAutoBackup: async () => ({
        user_id: "",
        inserted: 0,
        updated: 0,
        skipped: 0,
        errors: [],
        tables: {},
    }),
}));

const USER_ID = "user-12345678";

function payloadOf(owner: string): BackupPayload {
    return {
        format: "adaptive-learner-backup",
        version: "1.2.0",
        app_version: "1.2.0-test",
        created_at: "2026-05-20T10:00:00.000Z",
        user_id: owner,
        storage_mode: "api",
        data: {users: [], learning_projects: []},
        stats: {total_records: 5, tables: {users: 1, learning_projects: 4}},
    };
}

const SUMMARY: RestoreSummary = {
    user_id: USER_ID,
    inserted: 2,
    updated: 1,
    skipped: 0,
    errors: [],
    tables: {},
};

/** Render the section and load ``payload`` as the chosen backup file. */
async function loadBackup(payload: BackupPayload) {
    vi.spyOn(getStorage().backup, "stats").mockResolvedValue({
        user_id: USER_ID,
        total_records: 3,
        tables: {users: 1, learning_projects: 2},
    });
    render(
        <I18nProvider>
            <BackupSection />
        </I18nProvider>,
    );
    const input = screen.getByTestId("backup-file-input") as HTMLInputElement;
    const file = new File([JSON.stringify(payload)], "backup.json", {
        type: "application/json",
    });
    await act(async () => {
        fireEvent.change(input, {target: {files: [file]}});
    });
    await waitFor(() => {
        expect(screen.getByTestId("backup-comparison")).toBeInTheDocument();
    });
}

function radio(mode: "merge" | "reset"): HTMLInputElement {
    return screen.getByTestId(`backup-restore-mode-${mode}`) as HTMLInputElement;
}

async function click(testId: string) {
    await act(async () => {
        fireEvent.click(screen.getByTestId(testId));
    });
}

beforeEach(() => {
    localStorage.clear();
    setUserId(USER_ID);
    _resetStorageCacheForTests();
    // Neither the catalog nor the device snapshot of the comparison preview
    // is part of these tests: both fail as they do without a server, so the
    // English fallback texts render and the preview stays away (#3870).
    vi.spyOn(getStorage().i18n, "get").mockRejectedValue(new Error("i18n offline (test)"));
    vi.spyOn(getStorage().backup, "export").mockRejectedValue(
        new Error("no device snapshot (test)"),
    );
    vi.mocked(notify.success).mockClear();
    vi.mocked(notify.error).mockClear();
    vi.mocked(exportPortableBackup).mockReset();
    vi.mocked(saveBackupToDisk).mockReset();
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
});

describe("BackupSection: merge or reset (#3787)", () => {
    it("offers both modes with the merge chosen", async () => {
        await loadBackup(payloadOf(USER_ID));

        expect(radio("merge").checked).toBe(true);
        expect(radio("reset").checked).toBe(false);
        expect(radio("reset").disabled).toBe(false);
    });

    it("merges without asking again when the mode is left alone", async () => {
        const importSpy = vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        const payload = payloadOf(USER_ID);
        await loadBackup(payload);

        await click("backup-confirm");

        await waitFor(() => {
            expect(importSpy).toHaveBeenCalledWith(USER_ID, payload);
        });
        expect(screen.queryByTestId("backup-reset-confirm")).not.toBeInTheDocument();
    });

    it("asks before a reset and sends nothing until it is confirmed", async () => {
        const importSpy = vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        const payload = payloadOf(USER_ID);
        await loadBackup(payload);

        await click("backup-restore-mode-reset");
        await click("backup-confirm");

        // The dialog is open, says that the sets are shared, and nothing was sent.
        expect(screen.getByTestId("backup-reset-confirm")).toBeInTheDocument();
        expect(screen.getByTestId("backup-reset-shared-sets")).toBeInTheDocument();
        expect(importSpy).not.toHaveBeenCalled();

        await click("backup-reset-confirm-confirm");

        await waitFor(() => {
            expect(importSpy).toHaveBeenCalledWith(USER_ID, payload, {mode: "reset"});
        });
        await waitFor(() => {
            expect(vi.mocked(notify.success)).toHaveBeenCalledTimes(1);
        });
        expect(screen.queryByTestId("backup-reset-confirm")).not.toBeInTheDocument();
    });

    it("offers a backup of the current state in the dialog, and the reset waits for it", async () => {
        const importSpy = vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        let finishSave: (result: BackupSaveResult) => void = () => undefined;
        vi.mocked(exportPortableBackup).mockResolvedValue(payloadOf(USER_ID));
        vi.mocked(saveBackupToDisk).mockReturnValue(
            new Promise((resolve) => {
                finishSave = resolve;
            }),
        );
        await loadBackup(payloadOf(USER_ID));

        await click("backup-restore-mode-reset");
        await click("backup-confirm");

        expect(screen.getByTestId("backup-reset-backup-offer")).toBeInTheDocument();
        await click("backup-reset-backup-btn");

        await waitFor(() => {
            expect(vi.mocked(exportPortableBackup)).toHaveBeenCalledWith(USER_ID, {
                includeDownloadedContent: false,
            });
        });
        // While the current state is being written, the reset cannot start.
        expect(screen.getByTestId("backup-reset-confirm-confirm")).toBeDisabled();

        await act(async () => {
            finishSave({method: "download", filename: "current.alb"});
        });

        await waitFor(() => {
            expect(screen.getByTestId("backup-reset-confirm-confirm")).not.toBeDisabled();
        });
        // The dialog stays open with the loaded backup, and nothing was reset.
        expect(screen.getByTestId("backup-reset-confirm")).toBeInTheDocument();
        expect(importSpy).not.toHaveBeenCalled();
    });

    it("sends nothing when the reset is cancelled in the dialog", async () => {
        const importSpy = vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        await loadBackup(payloadOf(USER_ID));

        await click("backup-restore-mode-reset");
        await click("backup-confirm");
        await click("backup-reset-confirm-cancel");

        expect(importSpy).not.toHaveBeenCalled();
        expect(screen.queryByTestId("backup-reset-confirm")).not.toBeInTheDocument();
        // The backup is still loaded and the choice still stands.
        expect(radio("reset").checked).toBe(true);
    });

    it("does not offer the reset for the backup of another profile, and says why", async () => {
        const importSpy = vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        const payload = payloadOf("another-profile");
        await loadBackup(payload);

        expect(radio("reset").disabled).toBe(true);
        expect(radio("merge").checked).toBe(true);
        expect(screen.getByTestId("backup-reset-foreign-unavailable")).toBeInTheDocument();

        // A click on the disabled choice changes nothing; the backup merges.
        await click("backup-restore-mode-reset");
        await click("backup-confirm");
        await waitFor(() => {
            expect(importSpy).toHaveBeenCalledWith(USER_ID, payload);
        });
    });

    it("says that nothing was changed when a reset is not applied", async () => {
        const refused = new Error("The reset was not applied and nothing was changed: tags");
        vi.spyOn(getStorage().backup, "import").mockRejectedValue(refused);
        await loadBackup(payloadOf(USER_ID));

        await click("backup-restore-mode-reset");
        await click("backup-confirm");
        await click("backup-reset-confirm-confirm");

        await waitFor(() => {
            expect(vi.mocked(notify.error)).toHaveBeenCalledTimes(1);
        });
        const [message, options] = vi.mocked(notify.error).mock.calls[0];
        // The reset's own text, not the merge's "Restore failed.".
        expect(message).not.toMatch(/Restore failed|Wiederherstellung fehlgeschlagen/);
        expect(options).toEqual({error: refused});
        expect(vi.mocked(notify.success)).not.toHaveBeenCalled();
    });
});

describe("BackupSection: downloaded sets as references (#4145)", () => {
    const REPO = "owner/repo";

    async function renderSection() {
        vi.spyOn(getStorage().backup, "stats").mockResolvedValue({
            user_id: USER_ID,
            total_records: 3,
            tables: {users: 1, learning_projects: 2},
        });
        render(
            <I18nProvider>
                <BackupSection />
            </I18nProvider>,
        );
    }

    it("offers the option off, and the backup names the downloaded sets", async () => {
        vi.mocked(exportPortableBackup).mockResolvedValue(payloadOf(USER_ID));
        vi.mocked(saveBackupToDisk).mockResolvedValue({method: "download", filename: "b.alb"});
        await renderSection();

        const toggle = screen.getByTestId("backup-include-content-toggle") as HTMLInputElement;
        expect(toggle.checked).toBe(false);
        await click("backup-export");

        await waitFor(() => {
            expect(vi.mocked(exportPortableBackup)).toHaveBeenCalledWith(USER_ID, {
                includeDownloadedContent: false,
            });
        });
    });

    it("carries every set when the learner includes the downloaded content", async () => {
        vi.mocked(exportPortableBackup).mockResolvedValue(payloadOf(USER_ID));
        vi.mocked(saveBackupToDisk).mockResolvedValue({method: "download", filename: "b.alb"});
        await renderSection();

        await click("backup-include-content-toggle");
        await click("backup-export");

        await waitFor(() => {
            expect(vi.mocked(exportPortableBackup)).toHaveBeenCalledWith(USER_ID, {
                includeDownloadedContent: true,
            });
        });
    });

    it("downloads the sets a restored backup names and says so", async () => {
        vi.spyOn(getStorage().backup, "import").mockResolvedValue(SUMMARY);
        vi.spyOn(getStorage().contentLoader, "listSets").mockResolvedValue({
            sets: [],
            sources: [{source: REPO, branch: "main"}],
        });
        const downloadSpy = vi
            .spyOn(getStorage().contentLoader, "downloadSet")
            .mockResolvedValue({} as never);
        // The update guard (#2128) reads the learner's rows of the set; the
        // backup brought none, so it lets the download through.
        vi.spyOn(getStorage().lessonProgress, "list").mockResolvedValue([]);
        vi.spyOn(getStorage().elementErrors, "list").mockResolvedValue([]);
        // happy-dom reports the device online.
        const payload: BackupPayload = {
            ...payloadOf(USER_ID),
            content_set_refs: [{source: REPO, set_id: "fr-a1", version: "2.0.0", title: "French A1"}],
        };
        await loadBackup(payload);

        await click("backup-confirm");

        await waitFor(() => {
            expect(downloadSpy).toHaveBeenCalledWith(REPO, "fr-a1");
        });
        await waitFor(() => {
            expect(vi.mocked(notify.success)).toHaveBeenCalledWith(
                expect.stringContaining("French A1"),
            );
        });
    });
});
