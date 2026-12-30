/**
 * Settings > Data: "Reset to the backup" through the real click path (#3787).
 *
 * The happy-dom cases of ``BackupSection.reset.test.tsx`` lifted into a real
 * browser, with real bytes: a tag is put on the device, a backup is exported
 * with the real button and the real download, a newer tag is added, the
 * captured file is loaded through the real file input, and the reset is
 * chosen, cancelled, chosen again and confirmed. Afterwards the newer tag
 * must be gone and the backup's tag must be there, read from IndexedDB.
 */

import {readFileSync} from "node:fs";

import {expect, test, type Page} from "@playwright/test";

import {createTestUser} from "../helpers/onboarding";

const DEXIE_DB_NAME = "adaptive-learner";
const IN_BACKUP = "tag-in-backup";
const NEWER = "tag-newer-than-backup";

/** Put one tag row of the active learner into IndexedDB. */
async function addTag(page: Page, name: string): Promise<void> {
    await page.evaluate(
        ({dbName, name}) =>
            new Promise<void>((resolve, reject) => {
                const userId = localStorage.getItem("adaptive-learner.user_id");
                const openReq = indexedDB.open(dbName);
                openReq.onerror = () => reject(openReq.error);
                openReq.onsuccess = () => {
                    const db = openReq.result;
                    const tx = db.transaction("tags", "readwrite");
                    tx.objectStore("tags").put({
                        id: `e2e-${name}`,
                        user_id: userId,
                        name,
                        color: null,
                        created_at: new Date().toISOString(),
                    });
                    tx.oncomplete = () => {
                        db.close();
                        resolve();
                    };
                    tx.onerror = () => reject(tx.error);
                };
            }),
        {dbName: DEXIE_DB_NAME, name},
    );
}

/** The names of all tag rows on the device. */
async function tagNames(page: Page): Promise<string[]> {
    return page.evaluate(
        (dbName) =>
            new Promise<string[]>((resolve, reject) => {
                const openReq = indexedDB.open(dbName);
                openReq.onerror = () => reject(openReq.error);
                openReq.onsuccess = () => {
                    const db = openReq.result;
                    const req = db.transaction("tags", "readonly").objectStore("tags").getAll();
                    req.onsuccess = () => {
                        db.close();
                        resolve((req.result as {name: string}[]).map((r) => r.name).sort());
                    };
                    req.onerror = () => reject(req.error);
                };
            }),
        DEXIE_DB_NAME,
    );
}

test.describe("Backup - reset to the backup through the dialog (Dexie, #3787)", () => {
    test("TC-1015: choose, cancel, choose, confirm: the device ends up as the backup", async ({page}) => {
        test.setTimeout(90_000);
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.addInitScript(() => {
            try {
                // @ts-expect-error - force the download fallback.
                delete window.showSaveFilePicker;
            } catch {
                /* non-configurable in some engines; ignore */
            }
        });

        await createTestUser(page);
        await page.goto("/settings?tab=data");
        await expect(page.getByTestId("settings-panel-data")).toBeVisible({timeout: 15000});
        await addTag(page, IN_BACKUP);

        const [download] = await Promise.all([
            page.waitForEvent("download", {timeout: 15000}),
            page.getByTestId("backup-export").click(),
        ]);
        const albBytes = readFileSync((await download.path()) as string);

        await addTag(page, NEWER);
        expect(await tagNames(page)).toEqual([IN_BACKUP, NEWER].sort());

        await page.getByTestId("backup-file-input").setInputFiles({
            name: download.suggestedFilename(),
            mimeType: "application/zip",
            buffer: albBytes,
        });
        await expect(page.getByTestId("backup-comparison")).toBeVisible({timeout: 10000});

        // Merge is preselected; the reset is offered for the learner's own backup.
        await expect(page.getByTestId("backup-restore-mode-merge")).toBeChecked();
        await expect(page.getByTestId("backup-restore-mode-reset")).toBeEnabled();

        // Choose the reset: the button asks first and nothing is sent.
        await page.getByTestId("backup-restore-mode-reset").check();
        await page.getByTestId("backup-confirm").click();
        await expect(page.getByTestId("backup-reset-confirm")).toBeVisible();
        await expect(page.getByTestId("backup-reset-shared-sets")).toBeVisible();
        expect(await tagNames(page), "nothing is sent before the confirmation").toEqual(
            [IN_BACKUP, NEWER].sort(),
        );

        // Cancel keeps the loaded backup and the choice.
        await page.getByTestId("backup-reset-confirm-cancel").click();
        await expect(page.getByTestId("backup-reset-confirm")).toHaveCount(0);
        await expect(page.getByTestId("backup-comparison")).toBeVisible();
        await expect(page.getByTestId("backup-restore-mode-reset")).toBeChecked();
        expect(await tagNames(page), "cancel changes nothing").toEqual([IN_BACKUP, NEWER].sort());

        // The dialog offers a backup of the current state first: it downloads,
        // the dialog stays open and nothing is reset yet.
        await page.getByTestId("backup-confirm").click();
        await expect(page.getByTestId("backup-reset-confirm")).toBeVisible();
        await expect(page.getByTestId("backup-reset-backup-offer")).toBeVisible();
        const [currentState] = await Promise.all([
            page.waitForEvent("download", {timeout: 15000}),
            page.getByTestId("backup-reset-backup-btn").click(),
        ]);
        expect(currentState.suggestedFilename()).toMatch(/\.alb$/);
        await expect(page.getByTestId("backup-reset-confirm")).toBeVisible();
        await expect(page.getByTestId("backup-reset-confirm-confirm")).toBeEnabled();
        expect(await tagNames(page), "the offered backup changes nothing").toEqual(
            [IN_BACKUP, NEWER].sort(),
        );

        // Confirm: the device matches the backup.
        await page.getByTestId("backup-reset-confirm-confirm").click();
        await expect(page.getByTestId("backup-summary")).toBeVisible({timeout: 15000});
        await expect(
            page.getByText(/Reset complete\. This device now matches the backup\.|Zurücksetzen abgeschlossen\. Dieses Gerät entspricht jetzt der Sicherung\./).first(),
        ).toBeVisible({timeout: 10000});

        expect(await tagNames(page), "the newer tag is gone, the backup's is there").toEqual([
            IN_BACKUP,
        ]);
        expect(errors, `page errors: ${errors.join("; ")}`).toEqual([]);
    });
});
