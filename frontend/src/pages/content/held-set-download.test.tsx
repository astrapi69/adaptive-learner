/**
 * #4336: a set whose new version would cost progress is never downloaded
 * unasked. "My content" (grid) asked already (#2128); the set page, Discover
 * and the learning path downloaded it at once, although a restore promises
 * the question there (#4145). One table over the three places, on the real
 * use case with a faked storage, so all of them are held to one behaviour.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContentSetEntry } from "../../storage/types";
import type { SearchableSet } from "../../lib/content/repos/search-index-loader";

const mocks = vi.hoisted(() => ({
  assess: vi.fn(),
  plan: vi.fn(),
  downloadSet: vi.fn(),
  remapKeys: vi.fn(),
  remapExerciseIds: vi.fn(),
  retire: vi.fn(),
  success: vi.fn(),
}));

vi.mock("../../storage", () => ({
  getStorage: () => ({
    contentLoader: {
      listSets: async () => ({ sets: [ENTRY], sources: [] }),
      listLessons: async () => ({ lessons: ["01.json"] }),
      getLesson: async () => ({ title: "Begrüßung" }),
      downloadSet: mocks.downloadSet,
    },
    lessonProgress: { list: async () => [] },
    elementErrors: {
      remapKeys: mocks.remapKeys,
      remapExerciseIds: mocks.remapExerciseIds,
    },
  }),
}));
vi.mock("../../lib/content/update/assess-set-update", () => ({
  assessSetUpdate: mocks.assess,
}));
vi.mock("../../lib/content/update/plan-set-update", () => ({
  planSetUpdate: mocks.plan,
}));
vi.mock("../../lib/content/update/stable-id-migration", () => ({
  migrateSetExerciseIds: vi.fn(async () => undefined),
}));
vi.mock("../../lib/content/update/element-key-migration", () => ({
  migrateSetElementKeys: vi.fn(async () => undefined),
}));
vi.mock("../../lib/content/update/archive-declared-retirements", () => ({
  archiveDeclaredRetirements: vi.fn(async () => 0),
}));
vi.mock("../../lib/review/retire-unservable", () => ({
  retireUnservableInSet: mocks.retire,
}));
vi.mock("../../lib/learning/learnerState", async (original) => ({
  ...(await original<typeof import("../../lib/learning/learnerState")>()),
  readLearnerState: () => ({ userId: "u1" }),
}));
vi.mock("../../hooks/ui/useI18n", () => ({
  useI18n: () => ({ t: (_k: string, fb: string) => fb, lang: "de" }),
}));
vi.mock("../../utils/notify", () => ({
  notify: {
    success: mocks.success,
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}));

import NotDownloadedSection from "../../components/learning-path/NotDownloadedSection";
import UpdateGuardDialog from "../../components/content/UpdateGuardDialog";
import { useDiscoverSetActions } from "../../hooks/content/discover/useDiscoverSetActions";
import SetDeepLink from "./SetDeepLink";

const ENTRY = {
  source: "owner/repo",
  branch: "main",
  id: "fr-a1",
  title: "Französisch A1",
  title_native: null,
  level: "A1",
  lesson_count: 1,
  description: null,
  cached_version: null,
} as ContentSetEntry;

const REMAP = {
  set_id: "fr-a1",
  lesson_id: "01.json",
  exercise_id: "ex-1",
  old: "salut",
  new: "salut !",
};

function DiscoverHost() {
  const actions = useDiscoverSetActions({ setDownloadedKeys: vi.fn() });
  const set = {
    id: ENTRY.id,
    name: ENTRY.title,
    repo_url: ENTRY.source,
    lesson_count: 1,
  } as SearchableSet;
  const state = Object.values(actions.downloadState)[0] ?? "idle";
  return (
    <>
      <button
        data-testid="start"
        data-state={state}
        onClick={() => void actions.handleDownload(set)}
      />
      <UpdateGuardDialog {...actions.guardDialog} />
    </>
  );
}

const PLACES: [string, ReactElement, string][] = [
  [
    "the set page",
    <MemoryRouter key="page" initialEntries={["/content/set/fr-a1"]}>
      <Routes>
        <Route path="/content/set/:setId" element={<SetDeepLink />} />
        <Route
          path="/lesson/:setSlug/:setId/:filename"
          element={<div data-testid="lesson-page" />}
        />
      </Routes>
    </MemoryRouter>,
    "set-deep-link-start",
  ],
  ["Discover", <DiscoverHost key="discover" />, "start"],
  [
    "the learning path",
    <NotDownloadedSection
      key="path"
      expanded
      onDownloaded={vi.fn()}
      sets={[
        {
          source: ENTRY.source,
          setId: ENTRY.id,
          title: ENTRY.title,
          domain: "language",
          lessonCount: 1,
        },
      ]}
    />,
    "not-downloaded-download-fr-a1",
  ],
];

const HELD = {
  impact: {
    breaking: true,
    lostCards: [],
    lostLessons: ["02.json"],
    retiredCards: [],
  },
  incomingLessons: [],
  retiredIds: [],
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.assess.mockResolvedValue(HELD);
  mocks.plan.mockResolvedValue({
    exercise: { certain: [], uncertain: [] },
    element: { certain: [REMAP], uncertain: [] },
  });
  mocks.downloadSet.mockResolvedValue(ENTRY);
  mocks.remapKeys.mockResolvedValue({ applied: 1, skipped: 0 });
  mocks.remapExerciseIds.mockResolvedValue({ applied: 0, skipped: 0 });
  mocks.retire.mockResolvedValue(undefined);
});

const DIALOG = "Update may reset some review progress";

describe.each(PLACES)("a held set on %s (#4336)", (_place, element, button) => {
  async function press() {
    render(element);
    fireEvent.click(await screen.findByTestId(button));
  }

  it("asks before anything is downloaded", async () => {
    await press();
    expect(await screen.findByText(DIALOG)).toBeInTheDocument();
    expect(mocks.assess).toHaveBeenCalledWith("owner/repo", "fr-a1");
    expect(mocks.downloadSet).not.toHaveBeenCalled();
  });

  it("downloads nothing when the learner keeps the current version", async () => {
    await press();
    await screen.findByText(DIALOG);
    fireEvent.click(screen.getByText("Keep current version"));
    await waitFor(() => expect(screen.queryByText(DIALOG)).toBeNull());
    expect(mocks.downloadSet).not.toHaveBeenCalled();
    expect(mocks.success).not.toHaveBeenCalled();
    expect(await screen.findByTestId(button)).toBeEnabled();
  });

  it("downloads and carries the progress over on 'Update anyway'", async () => {
    await press();
    await screen.findByText(DIALOG);
    fireEvent.click(screen.getByText("Update anyway"));
    await waitFor(() =>
      expect(mocks.remapKeys).toHaveBeenCalledWith("u1", [REMAP]),
    );
    expect(mocks.downloadSet).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(mocks.retire).toHaveBeenCalledWith("u1", "owner/repo", "fr-a1"),
    );
  });

  it("downloads at once when there is no progress to lose", async () => {
    mocks.assess.mockResolvedValue(null);
    await press();
    await waitFor(() => expect(mocks.downloadSet).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(DIALOG)).toBeNull();
  });
});
