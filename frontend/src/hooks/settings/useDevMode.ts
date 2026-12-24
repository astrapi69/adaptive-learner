/**
 * Developer-mode preference as a hook (DEV-MODE-FRIENDLY-ERRORS-01).
 *
 * The preference itself (storage key, strand default, read and write)
 * lives in ``lib/settings/dev-mode.ts`` (#4232), so code outside React
 * reads it without importing a hook module. This module adds
 * ``useDevMode``, which re-renders on change, and re-exports
 * ``isDevMode`` and ``setDevModeEnabled`` for the UI callers.
 *
 * Updates: the custom ``adaptive-learner:developer-mode-changed`` event
 * (fired by ``setDevModeEnabled``) re-renders every subscriber in
 * lockstep; the standard ``storage`` event handles cross-tab sync.
 */

import {useEffect, useState} from "react";

import {
    DEV_MODE_CHANGED_EVENT,
    DEV_MODE_STORAGE_KEY,
    isDevMode,
} from "../../lib/settings/dev-mode";

export {isDevMode, setDevModeEnabled} from "../../lib/settings/dev-mode";

/**
 * Hook returning the current Developer Mode value. Re-renders
 * the consumer whenever the Settings toggle changes the
 * preference, in this tab or another.
 */
export function useDevMode(): boolean {
    const [enabled, setEnabled] = useState<boolean>(() => isDevMode());

    useEffect(() => {
        if (
            typeof window === "undefined" ||
            typeof window.addEventListener !== "function"
        ) {
            return;
        }
        const handler = () => setEnabled(isDevMode());
        window.addEventListener(DEV_MODE_CHANGED_EVENT, handler);
        const storageHandler = (e: StorageEvent) => {
            if (e.key === DEV_MODE_STORAGE_KEY) {
                setEnabled(isDevMode());
            }
        };
        window.addEventListener("storage", storageHandler);
        return () => {
            window.removeEventListener(DEV_MODE_CHANGED_EVENT, handler);
            window.removeEventListener("storage", storageHandler);
        };
    }, []);

    return enabled;
}
