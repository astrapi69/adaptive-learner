/**
 * Developer-mode preference (DEV-MODE-FRIENDLY-ERRORS-01): the read and
 * the write, without React (#4232). ``hooks/settings/useDevMode.ts``
 * wraps them in a hook that re-renders on change and re-exports both.
 *
 * When ON, error toasts render the FULL technical message (status code,
 * endpoint, raw detail) instead of the friendly status-code-mapped
 * message, and a small "DEV" badge appears in the Navigation bar.
 * eventRecorder captures full technical detail in BOTH modes; dev mode
 * only affects what the user SEES. The ErrorReportDialog likewise always
 * carries full technical detail into the GitHub issue body; the
 * production-mode friendly toast text never leaks into the submitted
 * report.
 *
 * Storage: ``localStorage`` under ``adaptive-learner.developer_mode``.
 * The default depends on the deployment strand (#1271): in the
 * **Latest** (staging / content-test) strand Dev Mode is ON by default
 * so testers see the diagnostic readouts without flipping a switch; in
 * the **Haupt** (production) strand, and in any unknown/local strand,
 * it is OFF by default. The strand comes from the same build-time
 * provenance the StrangBadge uses (lib/provenance/build-info), so the
 * two cannot drift. An explicit stored choice ("true"/"false") always
 * wins over the environment default, in both directions.
 *
 * Updates: ``setDevModeEnabled`` fires the custom
 * ``adaptive-learner:developer-mode-changed`` event so every subscriber
 * re-renders in lockstep; the standard ``storage`` event handles
 * cross-tab sync.
 *
 * @example
 * ```ts
 * if (isDevMode()) showTechnicalDetail(error);
 * setDevModeEnabled(true);
 * ```
 */

import {getBuildInfo} from "../provenance/build-info";

/** The ``localStorage`` key of the stored choice. */
export const DEV_MODE_STORAGE_KEY = "adaptive-learner.developer_mode";

/** The window event ``setDevModeEnabled`` dispatches. */
export const DEV_MODE_CHANGED_EVENT = "adaptive-learner:developer-mode-changed";

/**
 * The default Developer Mode value for the current deployment strand
 * when the user has made no explicit choice (#1271). ON in the Latest
 * (staging) strand; OFF in Haupt (production) and in any
 * unknown/local strand, production-safe by construction. Reads the
 * strand from the build-time provenance; any failure falls back to
 * OFF.
 */
function environmentDefault(): boolean {
    try {
        return getBuildInfo().strang === "latest";
    } catch {
        return false;
    }
}

/**
 * Synchronous read of the preference: the stored choice, else the
 * strand default. Callable outside React (notify.ts decides at toast
 * time; the content listing in storage decides what to log). React
 * components use ``useDevMode`` so the UI re-renders when it flips.
 */
export function isDevMode(): boolean {
    if (typeof localStorage === "undefined") return environmentDefault();
    try {
        const raw = localStorage.getItem(DEV_MODE_STORAGE_KEY);
        if (raw === "true") return true;
        if (raw === "false") return false;
        return environmentDefault();
    } catch {
        return environmentDefault();
    }
}

/**
 * Imperative setter for the Settings toggle. Persists the
 * preference + dispatches the change event so every consumer
 * re-renders immediately.
 */
export function setDevModeEnabled(value: boolean): void {
    try {
        localStorage.setItem(DEV_MODE_STORAGE_KEY, value ? "true" : "false");
    } catch {
        /* localStorage unavailable — best effort */
    }
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(DEV_MODE_CHANGED_EVENT, {detail: {value}}));
    }
}
