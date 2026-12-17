/**
 * Per-key restore policy of the localStorage snapshot (#3789), one group per
 * policy: identity, settings, diagnostics, device-local.
 */

import {afterEach, beforeEach, describe, expect, it} from "vitest";

import {
    applyLocalStorageSnapshot,
    captureLocalStorageSnapshot,
    restoreLocalStorageSnapshot,
} from "./localStorageSnapshot";

beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

const P = "adaptive-learner.";

describe("identity keys: never carried, never restored", () => {
    it.each(["user_id", "project_id"])("keeps the device's own %s", (name) => {
        localStorage.setItem(P + name, "local");
        expect(captureLocalStorageSnapshot()).not.toHaveProperty(P + name);
        applyLocalStorageSnapshot({[P + name]: "backup"});
        expect(localStorage.getItem(P + name)).toBe("local");
    });
});

describe("settings: restored as saved", () => {
    it("returns a setting changed after the backup to the backup's value", () => {
        localStorage.setItem(P + "theme", "ocean");
        const snapshot = captureLocalStorageSnapshot();
        localStorage.setItem(P + "theme", "forest");
        applyLocalStorageSnapshot(snapshot);
        expect(localStorage.getItem(P + "theme")).toBe("ocean");
    });

    it("writes a key the device does not hold yet", () => {
        applyLocalStorageSnapshot({[P + "voice.tts_enabled"]: "true"});
        expect(localStorage.getItem(P + "voice.tts_enabled")).toBe("true");
    });
});

describe("diagnostics: carried in the backup, never restored", () => {
    const DIAG = {
        [P + "vv_diag"]: "1",
        [P + "vv_diag_panel"]: "0",
        [P + "vv_diag_log"]: '[{"kind":"tap","ts":1}]',
    };

    it("carries the log and the switch in the export", () => {
        for (const [key, value] of Object.entries(DIAG)) localStorage.setItem(key, value);
        expect(captureLocalStorageSnapshot()).toMatchObject(DIAG);
    });

    it("keeps the restoring device's own log and switch", async () => {
        localStorage.setItem(P + "vv_diag", "0");
        localStorage.setItem(P + "vv_diag_log", '[{"kind":"own"}]');
        const applied = await restoreLocalStorageSnapshot({...DIAG, [P + "theme"]: "ocean"});
        expect(localStorage.getItem(P + "vv_diag")).toBe("0");
        expect(localStorage.getItem(P + "vv_diag_log")).toBe('[{"kind":"own"}]');
        expect(localStorage.getItem(P + "vv_diag_panel")).toBeNull();
        expect(localStorage.getItem(P + "theme")).toBe("ocean");
        expect(applied).toBe(1);
    });
});

describe("device-local keys: never carried, never restored", () => {
    it.each([
        "storage_mode",
        "sync-queue",
        "auto_backup_last_at",
        "sync.last_sync_at",
        "github_token",
    ])("keeps the device's own %s", (name) => {
        localStorage.setItem(P + name, "local");
        expect(captureLocalStorageSnapshot()).not.toHaveProperty(P + name);
        applyLocalStorageSnapshot({[P + name]: "backup"});
        expect(localStorage.getItem(P + name)).toBe("local");
    });
});
