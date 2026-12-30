/**
 * useContentSetsData (#1709) — reproduction + regression pins for the
 * "Refresh restores deleted sets" bug.
 *
 * ``loadSets`` re-reads the full source catalogue, so a set the user
 * explicitly deleted came back on every Refresh (bundled sets can never be
 * purged from the build, and repo sets are re-advertised by the manifest).
 * The fix: a deleted set is recorded as *dismissed* (lib/content/repos/
 * dismissed-sets) and is filtered out of "Meine Inhalte" while it is not
 * cached; a cached (re-downloaded) set always wins over the record, and
 * never-dismissed catalogue entries keep appearing so the Refresh's sync
 * purpose (new sets show up) stays intact.
 */

import "@testing-library/jest-dom/vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { setDevModeEnabled } from "../settings/useDevMode";
import { useContentSetsData } from "./useContentSetsData";
import { dismissSet } from "../../lib/content/browse/lifecycle/dismissed-sets";
import { storeSetStatus } from "../../lib/content/browse/lifecycle/set-status-store";
import { notify } from "../../utils/notify";
import type { ContentSetEntry } from "../../storage/types";

const listSetsMock = vi.fn();
const getAiValidationCacheMock = vi.fn(async (..._a: unknown[]) => null);

vi.mock("../../storage", () => ({
  getStorage: () => ({
    contentLoader: {
      listSets: (...a: unknown[]) => listSetsMock(...a),
      getAiValidationCache: (...a: unknown[]) => getAiValidationCacheMock(...a),
      listLessons: vi.fn(async () => ({ lessons: [] })),
      getLesson: vi.fn(),
    },
  }),
}));

vi.mock("../../utils/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}));

vi.mock("../ui/useI18n", () => ({
  useI18n: () => ({ t: (_k: string, fb: string) => fb, lang: "de" }),
}));

vi.mock("../../lib/content/repos/content-repos", () => ({
  readUserRepos: vi.fn(async () => []),
  userRepoSource: (owner: string, repo: string) => `${owner}/${repo}`,
}));

vi.mock("../../lib/content/repos/recommended-repos", () => ({
  fetchRecommendedRepos: vi.fn(async () => []),
  recommendedSource: () => null,
}));

vi.mock("../../lib/content/media/book-recommendations", () => ({
  fetchBookRecommendations: vi.fn(async () => ({})),
}));

vi.mock("../../lib/content/media/media-loader", () => ({
  fetchMediaResources: vi.fn(async () => []),
}));

vi.mock("../../lib/content/media/book-companion", () => ({
  fetchBookCompanion: vi.fn(async () => null),
  isFetchableSource: () => false,
}));

vi.mock("../../lib/content/placement/contribution-history", () => ({
  listContributions: () => [],
}));

function entry(over: Partial<ContentSetEntry> = {}): ContentSetEntry {
  return {
    source: "astrapi69/adaptive-learner-content",
    branch: "main",
    id: "es-a1-from-de",
    title: "Spanisch A1",
    language: "es",
    target_language: "es",
    source_language: "de",
    level: "A1",
    domain: "language",
    version: "1.0.0",
    lesson_count: 15,
    description: null,
    tags: [],
    cover_image: null,
    cached_version: null,
    update_available: false,
    ...over,
  } as ContentSetEntry;
}

describe("useContentSetsData — dismissed sets stay deleted across Refresh (#1709)", () => {
  beforeEach(() => {
    localStorage.clear();
    listSetsMock.mockReset();
    listSetsMock.mockResolvedValue({ sets: [], sources: [] });
  });

  it("filters a dismissed, uncached set out of the list (deleted stays deleted)", async () => {
    const deleted = entry({ id: "es-a1-from-de", cached_version: null });
    listSetsMock.mockResolvedValue({ sets: [deleted], sources: [] });
    dismissSet(deleted.source, deleted.id);

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.sets).toEqual([]);
  });

  it("keeps a NEW catalogue set visible (Refresh still surfaces new sets)", async () => {
    const fresh = entry({ id: "fr-a1-from-de", cached_version: null });
    listSetsMock.mockResolvedValue({ sets: [fresh], sources: [] });

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.sets.map((s) => s.id)).toEqual(["fr-a1-from-de"]);
  });

  it("a re-downloaded (cached) set wins over its old dismissal record", async () => {
    const revived = entry({ id: "es-a1-from-de", cached_version: "1.0.0" });
    listSetsMock.mockResolvedValue({ sets: [revived], sources: [] });
    dismissSet(revived.source, revived.id);

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.sets.map((s) => s.id)).toEqual(["es-a1-from-de"]);
  });

  it("stays filtered on an explicit Refresh (handleRefresh re-runs loadSets)", async () => {
    const deleted = entry({ id: "es-a1-from-de", cached_version: null });
    const fresh = entry({ id: "fr-a1-from-de", cached_version: null });
    listSetsMock.mockResolvedValue({ sets: [deleted, fresh], sources: [] });
    dismissSet(deleted.source, deleted.id);

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.handleRefresh();
    });
    await waitFor(() => expect(result.current.refreshing).toBe(false));

    expect(result.current.sets.map((s) => s.id)).toEqual(["fr-a1-from-de"]);
  });

  it("filters a set the manifest marks visibility: hidden out of My Content (#1707)", async () => {
    const hidden = entry({
      id: "graded-quiz-demo-from-de",
      cached_version: "1.0.0",
      visibility: "hidden",
    });
    const visible = entry({ id: "fr-a1-from-de", visibility: "visible" });
    const noField = entry({ id: "es-a1-from-de", visibility: undefined });
    listSetsMock.mockResolvedValue({
      sets: [hidden, visible, noField],
      sources: [],
    });

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // The hidden fixture is dropped even though it is cached; a visible set and
    // a set with no visibility field (absent ⇒ visible) both survive.
    expect(result.current.sets.map((s) => s.id).sort()).toEqual([
      "es-a1-from-de",
      "fr-a1-from-de",
    ]);
  });

  it("lists a hidden set while Developer Mode is on, without a reload (#4419)", async () => {
    const hidden = entry({ id: "test-set", visibility: "hidden" });
    const visible = entry({ id: "fr-a1-from-de" });
    listSetsMock.mockResolvedValue({ sets: [hidden, visible], sources: [] });
    const { result } = renderHook(() => useContentSetsData());
    const ids = () => result.current.sets.map((s) => s.id).sort();
    await waitFor(() => expect(ids()).toEqual(["fr-a1-from-de"]));

    act(() => setDevModeEnabled(true));
    await waitFor(() => expect(ids()).toEqual(["fr-a1-from-de", "test-set"]));

    act(() => setDevModeEnabled(false));
    await waitFor(() => expect(ids()).toEqual(["fr-a1-from-de"]));
  });
});

describe("useContentSetsData — lifecycle status survives a reload (status-reset fix)", () => {
  beforeEach(() => {
    localStorage.clear();
    listSetsMock.mockReset();
    listSetsMock.mockResolvedValue({ sets: [], sources: [] });
  });

  it("overlays the stored status so a deferred set does NOT read back as active", async () => {
    // The storage layer returns the set with the default "active" status
    // (API mode has no status column; a fresh Dexie row reads active) — the
    // exact byte the bug produced. The store must overlay the deferral.
    const set = entry({
      id: "es-a1-from-de",
      cached_version: "1.0.0",
      status: "active",
    });
    listSetsMock.mockResolvedValue({ sets: [set], sources: [] });
    storeSetStatus(set.source, set.id, "deferred");

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(
      result.current.sets.find((s) => s.id === "es-a1-from-de")?.status,
    ).toBe("deferred");
  });

  it("leaves an unstored set at its own status (no spurious overlay)", async () => {
    const set = entry({
      id: "fr-a1-from-de",
      cached_version: "1.0.0",
      status: "active",
    });
    listSetsMock.mockResolvedValue({ sets: [set], sources: [] });

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(
      result.current.sets.find((s) => s.id === "fr-a1-from-de")?.status,
    ).toBe("active");
  });
});

describe("useContentSetsData — handleRefresh hands back the fresh list (#3001)", () => {
  beforeEach(() => {
    localStorage.clear();
    listSetsMock.mockReset();
    listSetsMock.mockResolvedValue({ sets: [], sources: [] });
  });

  it("resolves with the visible (filtered) sets so a caller can act on them", async () => {
    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    const deleted = entry({ id: "es-a1-from-de", cached_version: null });
    const pending = entry({
      id: "fr-a1-from-de",
      cached_version: "1.0.0",
      update_available: true,
    });
    listSetsMock.mockResolvedValue({ sets: [deleted, pending], sources: [] });
    dismissSet(deleted.source, deleted.id);

    let refreshed: Promise<ContentSetEntry[] | null> = Promise.resolve(null);
    act(() => {
      refreshed = result.current.handleRefresh();
    });
    await waitFor(() => expect(result.current.refreshing).toBe(false));
    const fresh = await refreshed;
    expect((fresh ?? []).map((s) => s.id)).toEqual(["fr-a1-from-de"]);
  });

  it("resolves with null when the reload fails", async () => {
    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    listSetsMock.mockRejectedValue(new Error("offline"));

    let refreshed: Promise<ContentSetEntry[] | null> = Promise.resolve([]);
    act(() => {
      refreshed = result.current.handleRefresh();
    });
    await waitFor(() => expect(result.current.refreshing).toBe(false));
    expect(await refreshed).toBeNull();
  });
});

describe("useContentSetsData — the one notice about retired sets (#4148)", () => {
  beforeEach(() => {
    localStorage.clear();
    listSetsMock.mockReset();
    vi.mocked(notify.info).mockClear();
  });

  it("tells the learner once about a set its source no longer offers", async () => {
    const gone = entry({
      id: "psych-intro-from-de",
      title: "Psychologie",
      cached_version: "1.0.0",
      retired: true,
    });
    listSetsMock.mockResolvedValue({ sets: [gone], sources: [] });

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(notify.info).toHaveBeenCalledTimes(1);
    expect(vi.mocked(notify.info).mock.calls[0][0]).toContain('"Psychologie"');
    expect(result.current.sets.map((s) => s.id)).toEqual([
      "psych-intro-from-de",
    ]);

    act(() => {
      void result.current.handleRefresh();
    });
    await waitFor(() => expect(result.current.refreshing).toBe(false));
    expect(notify.info).toHaveBeenCalledTimes(1);
  });

  it("says nothing when no set is retired", async () => {
    listSetsMock.mockResolvedValue({
      sets: [
        entry({ cached_version: "1.0.0" }),
        entry({ id: "fr-a1-from-de", retired: false }),
      ],
      sources: [],
    });

    const { result } = renderHook(() => useContentSetsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(notify.info).not.toHaveBeenCalled();
  });
});
