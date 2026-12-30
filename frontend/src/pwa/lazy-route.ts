/**
 * pwa/lazy-route — deploy-safe ``React.lazy`` bound to the app's storage
 * namespace (#113, #1873).
 *
 * The mechanism lives in ``@astrapi69/pwa-update-react``; this binding pins
 * the namespace so the one-shot reload guard keeps its established key
 * (``adaptive-learner.chunk-reload``) instead of splitting the app's update
 * state across two prefixes, and it keeps the reload to the cases it can
 * help (#4347).
 */

import { isChunkLoadError } from "@astrapi69/pwa-update";
import { lazyWithReload as kitLazyWithReload } from "@astrapi69/pwa-update-react";
import type { ComponentType } from "react";

/**
 * Whether a reload could bring a missing chunk: with a connection the server
 * answers, and a service worker in control serves its own current build.
 * Without either, a reload ends on the browser's offline page.
 */
function reloadCanHelp(): boolean {
  return navigator.onLine || Boolean(navigator.serviceWorker?.controller);
}

/**
 * The missing chunk as an error the kit does not answer with a reload; the
 * route boundary (``RouteLoadError``) still recognises it by its name.
 */
function unreachableViewError(cause: unknown): Error {
  const error = new Error("This view needs a connection to load.", { cause });
  error.name = "ChunkLoadError";
  return error;
}

/**
 * ``React.lazy`` that survives a stale deploy with a single guarded reload.
 * When a reload cannot help, the import fails into the route boundary
 * instead, and the page with its messages stays.
 *
 * @example
 * const Dashboard = lazyWithReload(() => import("./pages/Dashboard"));
 */
export function lazyWithReload<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the canonical React.lazy generic
  T extends ComponentType<any>,
>(factory: () => Promise<{ default: T }>) {
  const load = async () => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error) && !reloadCanHelp()) {
        throw unreachableViewError(error);
      }
      throw error;
    }
  };
  return kitLazyWithReload(load, { storageNamespace: "adaptive-learner" });
}
