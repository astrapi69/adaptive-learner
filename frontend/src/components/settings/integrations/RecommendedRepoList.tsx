/**
 * Recommended content repositories (curated discovery, EXP-023 Phase C):
 * the addable entries of the recommended list with a one-click "Add".
 *
 * Each "Add" is per row, not gated by a shared busy flag: clicking one must
 * not disable the others (#2558). Its state is keyed by source, so more than
 * one can be in flight without the rows fighting over it.
 *
 * Split out of ContentRepoSettingsSection (#3270), which owns the list of
 * connected repositories and reloads it through ``onAdded``.
 *
 * @example
 * <RecommendedRepoList repos={repos} recommended={recommended} onAdded={refresh} />
 */
import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import DownloadProgress from "../../../shared/feedback/DownloadProgress";
import { useI18n } from "../../../hooks/ui/useI18n";
import {
  addUserRepo,
  isOfficialSource,
  parseGitHubRepoUrl,
  syncPhaseI18n,
  syncUserRepo,
  userRepoSource,
  type SyncProgress,
  type UserContentRepo,
} from "../../../lib/content/repos/content-repos";
import {
  repoValidationReasonText,
  validateUserRepo,
} from "../../../lib/content/repos/content-repo-validate";
import {
  recommendedSource,
  type RecommendedRepo,
} from "../../../lib/content/repos/recommended-repos";
import { notify } from "../../../utils/notify";

/** Progress shown in the UI while a repo loads (#645). */
export interface RepoProgress {
  label: string;
  current: number;
  total: number;
}

export interface RecommendedRepoListProps {
  /** The connected repositories; a recommended one already connected is hidden. */
  repos: UserContentRepo[];
  /** The curated recommended list. */
  recommended: RecommendedRepo[];
  /** Reloads the connected list after a recommended repo was added. */
  onAdded: () => Promise<void>;
}

/** Drops a key from a per-source record without mutating it. */
function withoutSource<T>(
  prev: Record<string, T>,
  source: string,
): Record<string, T> {
  const next = { ...prev };
  delete next[source];
  return next;
}

/**
 * The recommended entries that can still be added: neither connected nor
 * the official source. The official ``self`` registry entry is the
 * always-present base repo, not an addable recommendation.
 */
function addableRecommended(
  repos: UserContentRepo[],
  recommended: RecommendedRepo[],
): RecommendedRepo[] {
  const connected = new Set(repos.map((r) => userRepoSource(r.owner, r.repo)));
  return recommended.filter((rec) => {
    if (rec.self || isOfficialSource(rec.url)) return false;
    const s = recommendedSource(rec);
    return s !== null && !connected.has(s) && !isOfficialSource(s);
  });
}

/** Renders the addable recommended repositories, or nothing when none are left. */
export default function RecommendedRepoList({
  repos,
  recommended,
  onAdded,
}: RecommendedRepoListProps) {
  const { t } = useI18n();
  const [adding, setAdding] = useState<Record<string, boolean>>({});
  const [addingProgress, setAddingProgress] = useState<
    Record<string, RepoProgress>
  >({});

  const handleAdd = useCallback(
    async (rec: RecommendedRepo) => {
      const parsed = parseGitHubRepoUrl(rec.url);
      if (!parsed) return;
      const source = userRepoSource(parsed.owner, parsed.repo);
      setAdding((prev) => ({ ...prev, [source]: true }));
      setAddingProgress((prev) => ({
        ...prev,
        [source]: {
          label: t(
            "content_repo.progress.validating",
            "Validating repository…",
          ),
          current: 0,
          total: 0,
        },
      }));
      const reportItemProgress = (p: SyncProgress) => {
        const { key, fallback } = syncPhaseI18n(p.phase);
        setAddingProgress((prev) => ({
          ...prev,
          [source]: {
            label: t(key, fallback),
            current: p.current,
            total: p.total,
          },
        }));
      };
      try {
        const validation = await validateUserRepo({
          owner: parsed.owner,
          repo: parsed.repo,
          branch: rec.branch,
        });
        if (!validation.ok) {
          notify.error(
            t(
              "content_repo.validation.failed",
              "Validation failed: {reason}",
            ).replace("{reason}", repoValidationReasonText(validation, t)),
          );
          return;
        }
        await addUserRepo({
          url: rec.url,
          owner: parsed.owner,
          repo: parsed.repo,
          branch: rec.branch,
          connected: true,
          last_synced: null,
          set_count: validation.setCount,
          lesson_count: validation.lessonCount,
          trust: 1,
        });
        await syncUserRepo(source, reportItemProgress);
        await onAdded();
        notify.success(t("content_repo.added", "Repository added."));
      } catch {
        notify.error(
          t("content_repo.error.save_failed", "Could not add the repository."),
        );
      } finally {
        setAdding((prev) => withoutSource(prev, source));
        setAddingProgress((prev) => withoutSource(prev, source));
      }
    },
    [onAdded, t],
  );

  const available = addableRecommended(repos, recommended);
  if (available.length === 0) return null;
  return (
    <div
      className="mb-4 rounded-md border border-[var(--border)] bg-[var(--surface)] p-4"
      data-testid="content-repo-recommended"
    >
      <h3 className="m-0 text-base font-semibold">
        {t("content_repo.recommended.title", "Recommended repositories")}
      </h3>
      <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
        {available.map((rec) => {
          const source = recommendedSource(rec) as string;
          const progress = adding[source] ? addingProgress[source] : undefined;
          return (
            <li
              key={source}
              className="flex flex-wrap items-center gap-2"
              data-testid={`content-repo-recommended-${source}`}
            >
              <span className="font-medium">{rec.title ?? source}</span>
              {rec.description && (
                <span className="text-sm text-[var(--fg-muted)]">
                  {rec.description}
                </span>
              )}
              <Button
                type="button"
                size="sm"
                className="ml-auto min-h-11"
                onClick={() => handleAdd(rec)}
                disabled={Boolean(adding[source])}
                data-testid={`content-repo-recommended-add-${source}`}
              >
                {t("content_repo.action.add", "Add repository")}
              </Button>
              {progress && (
                <div
                  className="flex w-full items-center gap-2"
                  role="status"
                  aria-live="polite"
                  data-testid={`content-repo-recommended-progress-${source}`}
                >
                  <span className="flex items-center gap-2 text-sm text-[var(--fg-muted)]">
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    {progress.total > 0
                      ? `${progress.label} (${progress.current}/${progress.total})`
                      : progress.label}
                  </span>
                  {progress.total > 0 && (
                    <DownloadProgress
                      current={progress.current}
                      total={progress.total}
                      ariaLabel={progress.label}
                      testId={`content-repo-recommended-progress-bar-${source}`}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
