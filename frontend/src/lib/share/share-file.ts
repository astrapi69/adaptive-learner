/**
 * Hand a file to the system share sheet, with a download as the fallback
 * (#4249).
 *
 * Web Share Level 2 (``navigator.share({files})``) opens the platform's
 * share sheet, so on a phone a file reaches mail, a messenger or the
 * Files app in one step. Where the browser cannot share files, or refuses
 * the call (``NotAllowedError``, e.g. because the user gesture expired
 * while the file was being built), the file is downloaded instead. A
 * cancel in the share sheet is the user's choice and downloads nothing.
 *
 * @example
 * const outcome = await shareFileOrDownload(zip, "mein-set-set.zip", "Mein Set", {
 *   download: triggerDownload,
 * });
 */

/** The part of ``Navigator`` this module uses; injectable for tests. */
export interface ShareNavigator {
    share?: (data: ShareData) => Promise<void>;
    canShare?: (data: ShareData) => boolean;
}

/** What became of the file. */
export type ShareFileOutcome = "shared" | "cancelled" | "downloaded";

/** Dependencies of {@link shareFileOrDownload}. */
export interface ShareFileDeps {
    /** Saves the file when sharing is not possible. */
    download: (blob: Blob, filename: string) => void;
    /** Defaults to the browser's ``navigator``. */
    nav?: ShareNavigator;
}

function browserNavigator(): ShareNavigator | undefined {
    return typeof navigator === "undefined" ? undefined : (navigator as ShareNavigator);
}

function canShareFile(nav: ShareNavigator | undefined, file: File): boolean {
    if (!nav || typeof nav.share !== "function" || typeof nav.canShare !== "function") {
        return false;
    }
    try {
        return nav.canShare({files: [file]});
    } catch {
        return false;
    }
}

/**
 * Whether the browser can hand a file to the share sheet. Probes with a
 * small JSON file, which every share target that takes files accepts.
 *
 * @param nav - Defaults to the browser's ``navigator``.
 */
export function canShareFiles(nav: ShareNavigator | undefined = browserNavigator()): boolean {
    if (typeof File === "undefined") return false;
    return canShareFile(nav, new File(["{}"], "probe.json", {type: "application/json"}));
}

/**
 * Share ``blob`` as ``filename`` through the system share sheet, or
 * download it when the browser cannot or will not share it.
 *
 * @param blob - The file content.
 * @param filename - The name the receiver sees.
 * @param title - Shown by share targets that display a title.
 * @param deps - The download fallback and, for tests, the navigator.
 * @returns ``"shared"``, ``"cancelled"`` (the user closed the sheet) or
 *   ``"downloaded"``.
 */
export async function shareFileOrDownload(
    blob: Blob,
    filename: string,
    title: string,
    deps: ShareFileDeps,
): Promise<ShareFileOutcome> {
    const nav = "nav" in deps ? deps.nav : browserNavigator();
    const file = new File([blob], filename, {type: blob.type});
    if (canShareFile(nav, file) && nav?.share) {
        try {
            await nav.share({files: [file], title});
            return "shared";
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
        }
    }
    deps.download(blob, filename);
    return "downloaded";
}
