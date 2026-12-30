/**
 * Resolve a shared set id against the federated registry (#3819).
 *
 * A short set link (``/content/set/<id>``) names only the set. When the set is
 * not in the app's own listing, the repo that carries it may still be one the
 * learner has not added yet: a recommended repo from ``recommended-repos.json``.
 * This module looks the id up in those repos' search indices and names the
 * repo to connect.
 *
 * Only the registry repos count ({@link collectRegistryRepos}): the list is the
 * same on every device, so a sharer can tell whether a recipient's link will
 * resolve. The official repo is skipped, its sets are always in the app's
 * listing; the learner's own connected repos are listed too. The indices load
 * in parallel; the first repo in registry order that carries the id wins.
 *
 * #4024 — a cached index can predate a newly published set. On a miss the
 * indices are reloaded once with ``forceRefresh`` before ``absent`` is
 * reported, so a fresh link resolves on the first visit, not the second.
 */

import { collectRegistryRepos } from "../discover-repos";
import { isHiddenSet } from "../search-index/hidden-sets";
import { OFFICIAL_SOURCE } from "../source-identity";
import {
  fetchSearchIndex,
  type SearchableSet,
  type SearchIndexRepo,
} from "../search-index-loader";

/** The repo to connect so a found set becomes loadable. */
export interface RegistryRepoRef {
  /** ``owner/repo`` or the full GitHub URL, as the registry names it. */
  url: string;
  /** The branch to connect. The index may be pinned to a commit; a connected
   *  repo tracks its branch. */
  branch: string;
}

/** Outcome of {@link findSetInRegistry}. */
export type RegistrySetLookup =
  | { status: "found"; set: SearchableSet; repo: RegistryRepoRef }
  /** No registry repo carries the id. */
  | { status: "absent" }
  /** Nothing matched and the browser reports being offline, so a miss may
   *  only mean the indices could not be read. */
  | { status: "unreachable" };

/** Injection seams for {@link findSetInRegistry}; production uses the defaults. */
export interface RegistrySetLookupDeps {
  collectRepos: () => Promise<SearchIndexRepo[]>;
  /** Load one repo's index; ``forceRefresh`` skips the TTL cache (#4024). */
  fetchIndex: (
    repo: SearchIndexRepo,
    opts?: { forceRefresh?: boolean },
  ) => Promise<SearchableSet[]>;
  isOnline: () => boolean;
}

const DEFAULT_DEPS: RegistrySetLookupDeps = {
  collectRepos: collectRegistryRepos,
  fetchIndex: (repo, opts) => fetchSearchIndex(repo, opts),
  isOnline: () =>
    typeof navigator === "undefined" || navigator.onLine !== false,
};

/**
 * Find the registry repo that carries ``setId``. Never throws.
 *
 * A cached index answers while offline (``fetchSearchIndex`` serves its
 * cache), so ``unreachable`` is reported only for a miss while offline.
 * Online, a miss triggers ONE forced reload of the indices (#4024): a set
 * published after the cache was written is then found on the first visit.
 * A failed forced fetch falls back to the cache inside ``fetchSearchIndex``,
 * so the reload never blanks a result the cache already had.
 *
 * @example
 * const result = await findSetInRegistry("ki-einsteiger-from-de");
 * if (result.status === "found") connect(result.repo);
 */
export async function findSetInRegistry(
  setId: string,
  deps: RegistrySetLookupDeps = DEFAULT_DEPS,
): Promise<RegistrySetLookup> {
  if (!setId) return { status: "absent" };
  const repos = (
    await deps.collectRepos().catch(() => [] as SearchIndexRepo[])
  ).filter((repo) => repo.url !== OFFICIAL_SOURCE);
  const scan = async (
    forceRefresh: boolean,
  ): Promise<RegistrySetLookup | null> => {
    const indices = await Promise.all(
      repos.map((repo) =>
        deps
          .fetchIndex(repo, forceRefresh ? { forceRefresh: true } : undefined)
          .catch(() => [] as SearchableSet[]),
      ),
    );
    for (const [i, sets] of indices.entries()) {
      const set = sets.find(
        (candidate) => candidate.id === setId && !isHiddenSet(candidate),
      );
      if (set) {
        const repo = repos[i];
        return {
          status: "found",
          set,
          repo: { url: repo.url, branch: repo.branch || "main" },
        };
      }
    }
    return null;
  };
  const cached = await scan(false);
  if (cached) return cached;
  if (!deps.isOnline()) return { status: "unreachable" };
  return (await scan(true)) ?? { status: "absent" };
}
