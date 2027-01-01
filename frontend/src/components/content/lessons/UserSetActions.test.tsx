/**
 * UserSetActions - the shared set-level action bar.
 *
 * #2210 — the set-level Edit button must NOT render when the set has more than
 * one lesson (there it would guess which lesson; the per-lesson Edit in
 * SetLessonList is the entry). It stays for a single-lesson set, where
 * "edit the set" is unambiguously "edit its one lesson".
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import UserSetActions from "./UserSetActions";
import type { ContentSetEntry } from "../../../storage/types";
import { DexieFeatureWrapper } from "../../../features/testFeatureProvider";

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
    lesson_count: 1,
    description: null,
    tags: [],
    cover_image: null,
    cached_version: "1.0.0",
    update_available: false,
    ...over,
  } as ContentSetEntry;
}

function renderActions(
  over: Partial<React.ComponentProps<typeof UserSetActions>> = {},
) {
  render(
    <UserSetActions
      entry={entry()}
      communitySharingEnabled={false}
      testIdPrefix="my-lesson-mein-buch"
      onPlay={vi.fn()}
      onEdit={vi.fn()}
      onExportJson={vi.fn()}
      onExportSet={vi.fn()}
      onSendSet={vi.fn()}
      onShare={vi.fn()}
      onDelete={vi.fn()}
      {...over}
    />,
    { wrapper: DexieFeatureWrapper },
  );
}

describe("UserSetActions - set-level Edit visibility (#2210)", () => {
  it("shows Edit by default (single-lesson set: unambiguous)", () => {
    renderActions();
    expect(screen.getByTestId("my-lesson-mein-buch-edit")).toBeInTheDocument();
  });

  it("hides Edit when showEdit is false (multi-lesson set: would guess)", () => {
    renderActions({ showEdit: false });
    expect(
      screen.queryByTestId("my-lesson-mein-buch-edit"),
    ).not.toBeInTheDocument();
    // The other actions stay.
    expect(screen.getByTestId("my-lesson-mein-buch-play")).toBeInTheDocument();
    expect(
      screen.getByTestId("my-lesson-mein-buch-delete"),
    ).toBeInTheDocument();
  });
});

describe("UserSetActions - Send (#4249)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the set when the browser can share files", () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      share: vi.fn(),
      canShare: () => true,
    });
    const onSendSet = vi.fn();
    renderActions({ onSendSet });
    const button = screen.getByTestId("my-lesson-mein-buch-send");
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onSendSet).toHaveBeenCalledWith(
      expect.objectContaining({ id: "mein-buch" }),
    );
  });

  it("stays visible but disabled, with the reason, where files cannot be shared", () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      share: undefined,
      canShare: undefined,
    });
    renderActions();
    const button = screen.getByTestId("my-lesson-mein-buch-send");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute(
      "title",
      "This browser cannot open the share menu for files. Use Export instead.",
    );
  });
});

describe("UserSetActions - community share of an Anki deck (#4253)", () => {
  it("stays visible but disabled, with the reason, for a set imported from Anki", () => {
    const onShare = vi.fn();
    renderActions({
      entry: entry({ domain: "anki" }),
      communitySharingEnabled: true,
      onShare,
    });
    const button = screen.getByTestId("my-lesson-mein-buch-share");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute(
      "title",
      "A set imported from Anki cannot be shared with the community: a deck is often someone else's work.",
    );
    fireEvent.click(button);
    expect(onShare).not.toHaveBeenCalled();
  });

  it.each(["analysis", "adaptive", "imported", "authored"])(
    "stays open for a set of the origin %s",
    (domain) => {
      const onShare = vi.fn();
      renderActions({
        entry: entry({ domain }),
        communitySharingEnabled: true,
        onShare,
      });
      const button = screen.getByTestId("my-lesson-mein-buch-share");
      expect(button).toBeEnabled();
      expect(button).not.toHaveAttribute("title");
      fireEvent.click(button);
      expect(onShare).toHaveBeenCalledOnce();
    },
  );

  it("leaves export and send of an Anki deck open", () => {
    renderActions({ entry: entry({ domain: "anki" }) });
    expect(screen.getByTestId("my-lesson-mein-buch-export")).toBeEnabled();
    expect(screen.getByTestId("my-lesson-mein-buch-export-set")).toBeEnabled();
  });
});
