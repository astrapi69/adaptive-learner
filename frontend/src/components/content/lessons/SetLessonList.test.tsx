/**
 * SetLessonList reorder behaviour (#2172).
 *
 * Proves the user-visible half of the hard constraint: the Up/Down controls
 * change the DISPLAYED order and persist it across a remount, while the
 * underlying lesson filenames (identities) are only permuted - the delete
 * target passed up for any row still carries that row's original filename, so
 * progress/SRS keyed on the filename can never be orphaned by a reorder.
 *
 * Load failures (#4285): each storage mode rejects a lesson its own way - the
 * API backing with the backend's ApiError (a lesson that fails validation),
 * the Dexie backing with a 404 ApiError (file missing from the cache) or a
 * SyntaxError (corrupt file) - so every shape gets its own case.
 */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SetLessonList from "./SetLessonList";
import { ApiError } from "../../../api/client";
import type { ContentSetEntry } from "../../../storage/types";

const listLessons = vi.fn();
const getLesson = vi.fn();

vi.mock("../../../storage", () => ({
  getStorage: () => ({
    contentLoader: { listLessons, getLesson },
  }),
}));

function entry(over: Partial<ContentSetEntry> = {}): ContentSetEntry {
  return {
    source: "user-generated",
    branch: "main",
    id: "mein-buch",
    title: "Mein Buch",
    language: "de",
    target_language: "de",
    source_language: "de",
    level: "A1",
    domain: "imported",
    version: "1.0.0",
    lesson_count: 3,
    description: null,
    tags: [],
    cover_image: null,
    cached_version: "1.0.0",
    update_available: false,
    downloaded_at: null,
    ...over,
  } as ContentSetEntry;
}

/** Alphabetical read-order: epilogue first, then chapters (the device bug). */
const LESSONS = [
  { id: "epilog", title: "Epilog" },
  { id: "kapitel-1", title: "Kapitel 1" },
  { id: "kapitel-2", title: "Kapitel 2" },
];

function mockLessons() {
  listLessons.mockResolvedValue({
    set_id: "mein-buch",
    source: "user-generated",
    version: "1.0.0",
    lessons: LESSONS.map((l) => `${l.id}.json`),
  });
  getLesson.mockImplementation(
    (_source: string, _setId: string, filename: string) => {
      const found = LESSONS.find((l) => `${l.id}.json` === filename)!;
      return Promise.resolve(found);
    },
  );
}

async function renderExpanded() {
  const onPlayLesson = vi.fn();
  const onRequestDelete = vi.fn();
  const onRequestBulkDelete = vi.fn();
  const onEditLesson = vi.fn();
  render(
    <SetLessonList
      entry={entry()}
      onPlayLesson={onPlayLesson}
      onRequestDelete={onRequestDelete}
      onRequestBulkDelete={onRequestBulkDelete}
      onEditLesson={onEditLesson}
    />,
  );
  fireEvent.click(screen.getByTestId("set-lessons-toggle-mein-buch"));
  await waitFor(() => screen.getByTestId("set-lesson-mein-buch-epilog.json"));
  return { onPlayLesson, onRequestDelete, onRequestBulkDelete, onEditLesson };
}

/** The visible order, read off the row testids. */
function orderOf(): string[] {
  return screen
    .getAllByTestId(/^set-lesson-mein-buch-.+\.json$/)
    .map((el) =>
      el.getAttribute("data-testid")!.replace("set-lesson-mein-buch-", ""),
    );
}

beforeEach(() => {
  localStorage.clear();
  mockLessons();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("SetLessonList - reorder", () => {
  it("shows the natural order when nothing was reordered", async () => {
    await renderExpanded();
    expect(orderOf()).toEqual([
      "epilog.json",
      "kapitel-1.json",
      "kapitel-2.json",
    ]);
  });

  it("moves a lesson down and reflects the new order immediately", async () => {
    await renderExpanded();
    fireEvent.click(
      screen.getByTestId("set-lesson-down-mein-buch-epilog.json"),
    );
    expect(orderOf()).toEqual([
      "kapitel-1.json",
      "epilog.json",
      "kapitel-2.json",
    ]);
  });

  it("moves a lesson up", async () => {
    await renderExpanded();
    fireEvent.click(
      screen.getByTestId("set-lesson-up-mein-buch-kapitel-2.json"),
    );
    expect(orderOf()).toEqual([
      "epilog.json",
      "kapitel-2.json",
      "kapitel-1.json",
    ]);
  });

  it("disables Up on the first row and Down on the last (edge behaviour)", async () => {
    await renderExpanded();
    expect(
      screen.getByTestId("set-lesson-up-mein-buch-epilog.json"),
    ).toBeDisabled();
    expect(
      screen.getByTestId("set-lesson-down-mein-buch-kapitel-2.json"),
    ).toBeDisabled();
    // Middle rows can move both ways.
    expect(
      screen.getByTestId("set-lesson-up-mein-buch-kapitel-1.json"),
    ).not.toBeDisabled();
    expect(
      screen.getByTestId("set-lesson-down-mein-buch-kapitel-1.json"),
    ).not.toBeDisabled();
  });

  it("announces the new position for screen readers (aria-live)", async () => {
    await renderExpanded();
    fireEvent.click(
      screen.getByTestId("set-lesson-down-mein-buch-epilog.json"),
    );
    const live = screen.getByTestId("set-lessons-announce-mein-buch");
    expect(live).toHaveTextContent(/Epilog/);
    expect(live).toHaveTextContent(/2/);
  });

  it("persists the order across a remount (immediately, no save action)", async () => {
    const { unmount } = render(
      <SetLessonList
        entry={entry()}
        onPlayLesson={vi.fn()}
        onEditLesson={vi.fn()}
        onRequestDelete={vi.fn()}
        onRequestBulkDelete={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByTestId("set-lessons-toggle-mein-buch"));
    await waitFor(() => screen.getByTestId("set-lesson-mein-buch-epilog.json"));
    fireEvent.click(
      screen.getByTestId("set-lesson-down-mein-buch-epilog.json"),
    );
    expect(orderOf()).toEqual([
      "kapitel-1.json",
      "epilog.json",
      "kapitel-2.json",
    ]);
    unmount();

    // Fresh mount reads the persisted order.
    await renderExpanded();
    expect(orderOf()).toEqual([
      "kapitel-1.json",
      "epilog.json",
      "kapitel-2.json",
    ]);
  });

  it("edits the row's own lesson (#2210): carries this row's filename, never the first", async () => {
    const { onEditLesson } = await renderExpanded();
    // Edit the third lesson; the target must be that row's filename, not epilog.
    fireEvent.click(
      screen.getByTestId("set-lesson-edit-mein-buch-kapitel-2.json"),
    );
    expect(onEditLesson).toHaveBeenCalledTimes(1);
    expect(onEditLesson).toHaveBeenCalledWith(
      expect.objectContaining({ id: "mein-buch" }),
      "kapitel-2.json",
    );
  });

  it("edit target follows the row after a reorder (identity, not position)", async () => {
    const { onEditLesson } = await renderExpanded();
    fireEvent.click(
      screen.getByTestId("set-lesson-down-mein-buch-epilog.json"),
    );
    // Epilog is now second; editing it still carries its own filename.
    fireEvent.click(
      screen.getByTestId("set-lesson-edit-mein-buch-epilog.json"),
    );
    expect(onEditLesson).toHaveBeenCalledWith(
      expect.objectContaining({ id: "mein-buch" }),
      "epilog.json",
    );
  });

  it("keeps identities intact: the delete target still carries the row's filename", async () => {
    const { onRequestDelete } = await renderExpanded();
    fireEvent.click(
      screen.getByTestId("set-lesson-down-mein-buch-epilog.json"),
    );
    // Delete the moved lesson; the filename passed up is unchanged by the move.
    fireEvent.click(
      screen.getByTestId("set-lesson-delete-mein-buch-epilog.json"),
    );
    expect(onRequestDelete).toHaveBeenCalledWith(
      expect.objectContaining({ filename: "epilog.json", title: "Epilog" }),
    );
  });
});

/** Expand the list without waiting for a lesson row: a failure path has none. */
async function renderAndExpand() {
  render(
    <SetLessonList
      entry={entry()}
      onPlayLesson={vi.fn()}
      onRequestDelete={vi.fn()}
      onRequestBulkDelete={vi.fn()}
      onEditLesson={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByTestId("set-lessons-toggle-mein-buch"));
  await waitFor(() => expect(listLessons).toHaveBeenCalledTimes(1));
  await waitFor(() =>
    expect(screen.queryByText("Loading…")).not.toBeInTheDocument(),
  );
}

/** Let one lesson fail with ``error``; the others load as before. */
function failLesson(filename: string, error: unknown) {
  getLesson.mockImplementation(
    (_source: string, _setId: string, requested: string) => {
      if (requested === filename) return Promise.reject(error);
      const found = LESSONS.find((l) => `${l.id}.json` === requested)!;
      return Promise.resolve(found);
    },
  );
}

describe("SetLessonList - load failures (#4285, today's behaviour)", () => {
  it("API mode: one lesson the backend refuses empties the whole list", async () => {
    failLesson("kapitel-1.json", new ApiError(400, "Lesson failed validation"));
    await renderAndExpand();
    expect(
      screen.queryAllByTestId(/^set-lesson-mein-buch-.+\.json$/),
    ).toHaveLength(0);
    expect(
      screen.getByText("This set has no lessons yet."),
    ).toBeInTheDocument();
  });

  it("Dexie mode: one lesson missing from the cache empties the whole list", async () => {
    failLesson(
      "kapitel-1.json",
      new ApiError(
        404,
        "Lesson kapitel-1.json not found in user-generated/mein-buch",
      ),
    );
    await renderAndExpand();
    expect(
      screen.queryAllByTestId(/^set-lesson-mein-buch-.+\.json$/),
    ).toHaveLength(0);
    expect(
      screen.getByText("This set has no lessons yet."),
    ).toBeInTheDocument();
  });

  it("Dexie mode: one lesson with a corrupt file empties the whole list", async () => {
    failLesson(
      "kapitel-1.json",
      new SyntaxError("Unexpected end of JSON input"),
    );
    await renderAndExpand();
    expect(
      screen.queryAllByTestId(/^set-lesson-mein-buch-.+\.json$/),
    ).toHaveLength(0);
    expect(
      screen.getByText("This set has no lessons yet."),
    ).toBeInTheDocument();
  });

  it("a listing that fails reads as an empty set", async () => {
    listLessons.mockRejectedValue(new ApiError(500, "listing failed"));
    await renderAndExpand();
    expect(
      screen.getByText("This set has no lessons yet."),
    ).toBeInTheDocument();
  });
});

describe("SetLessonList - multi-select delete (#2065)", () => {
  it("entering select mode replaces the per-row actions with checkboxes", async () => {
    await renderExpanded();
    // Default: row actions present, no checkboxes.
    expect(
      screen.getByTestId("set-lesson-delete-mein-buch-epilog.json"),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("set-lesson-select-mein-buch-epilog.json"),
    ).toBeNull();

    fireEvent.click(screen.getByTestId("set-lessons-select-toggle-mein-buch"));

    // Now: checkboxes present, per-row Delete/Edit/Up/Down gone.
    expect(
      screen.getByTestId("set-lesson-select-mein-buch-epilog.json"),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("set-lesson-delete-mein-buch-epilog.json"),
    ).toBeNull();
    expect(
      screen.queryByTestId("set-lesson-up-mein-buch-kapitel-1.json"),
    ).toBeNull();
  });

  it("Select all checks every lesson; the delete button carries the count", async () => {
    await renderExpanded();
    fireEvent.click(screen.getByTestId("set-lessons-select-toggle-mein-buch"));
    fireEvent.click(screen.getByTestId("set-lessons-select-all-mein-buch"));
    expect(
      screen.getByTestId("set-lessons-bulk-bar-mein-buch"),
    ).toHaveTextContent("3 selected");
    expect(
      screen.getByTestId("set-lessons-bulk-delete-mein-buch"),
    ).toHaveTextContent("Delete 3");
  });

  it("requests the bulk delete with exactly the checked filenames", async () => {
    const { onRequestBulkDelete } = await renderExpanded();
    fireEvent.click(screen.getByTestId("set-lessons-select-toggle-mein-buch"));
    fireEvent.click(
      screen.getByTestId("set-lesson-select-mein-buch-epilog.json"),
    );
    fireEvent.click(
      screen.getByTestId("set-lesson-select-mein-buch-kapitel-2.json"),
    );
    fireEvent.click(screen.getByTestId("set-lessons-bulk-delete-mein-buch"));
    expect(onRequestBulkDelete).toHaveBeenCalledTimes(1);
    const target = onRequestBulkDelete.mock.calls[0][0];
    expect(target.entry.id).toBe("mein-buch");
    expect(target.filenames.sort()).toEqual(["epilog.json", "kapitel-2.json"]);
  });

  it("the delete button is disabled while nothing is selected", async () => {
    await renderExpanded();
    fireEvent.click(screen.getByTestId("set-lessons-select-toggle-mein-buch"));
    expect(
      screen.getByTestId("set-lessons-bulk-delete-mein-buch"),
    ).toBeDisabled();
    fireEvent.click(
      screen.getByTestId("set-lesson-select-mein-buch-epilog.json"),
    );
    expect(
      screen.getByTestId("set-lessons-bulk-delete-mein-buch"),
    ).not.toBeDisabled();
  });

  it("Cancel exits select mode and restores the per-row actions", async () => {
    await renderExpanded();
    fireEvent.click(screen.getByTestId("set-lessons-select-toggle-mein-buch"));
    fireEvent.click(
      screen.getByTestId("set-lesson-select-mein-buch-epilog.json"),
    );
    fireEvent.click(screen.getByTestId("set-lessons-select-cancel-mein-buch"));
    expect(
      screen.getByTestId("set-lesson-delete-mein-buch-epilog.json"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("set-lessons-bulk-bar-mein-buch")).toBeNull();
  });
});
