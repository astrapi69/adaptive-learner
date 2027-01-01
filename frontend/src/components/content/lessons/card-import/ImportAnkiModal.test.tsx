/**
 * The Anki import dialog (#4253), from the chosen file to the save it asks
 * for, with the packages Anki 26.11 wrote. Mocked: the storage, the scaling
 * of pictures (no canvas in the test DOM) and where the SQLite engine comes
 * from. The reading rules and the use case have their own suites.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import JSZip from "jszip";
import { beforeEach, describe, expect, it, vi } from "vitest";

const saveUserSet = vi.fn();
const processImage = vi.fn();

vi.mock("../../../../storage", () => ({
  getStorage: () => ({
    contentLoader: { listSets: async () => ({ sets: [] }), saveUserSet },
  }),
}));
vi.mock("../../../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    lang: "de",
  }),
}));
vi.mock("../../../../utils/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("../../../../lib/content/lesson/card-image", async (orig) => ({
  ...(await orig<typeof import("../../../../lib/content/lesson/card-image")>()),
  processCardImageFile: (file: File) => processImage(file),
}));
vi.mock("../../../../lib/anki/sql-js", async () => {
  const { loadTestSql } = await import("../../../../test/anki-fixtures");
  return { loadSqlJs: loadTestSql };
});

import { ankiFixture } from "../../../../test/anki-fixtures";
import { notify } from "../../../../utils/notify";
import ImportAnkiModal from "./ImportAnkiModal";

/** Reading a package starts the SQLite engine; give it room on a cold run. */
const READ = { timeout: 5000 };

function open() {
  const onImported = vi.fn();
  const onCancel = vi.fn();
  render(<ImportAnkiModal open onCancel={onCancel} onImported={onImported} />);
  return { onImported, onCancel };
}

function choose(file: File) {
  fireEvent.change(screen.getByTestId("import-anki-file"), {
    target: { files: [file] },
  });
}

const type = (id: string, value: string) =>
  fireEvent.change(screen.getByTestId(id), { target: { value } });

beforeEach(() => {
  vi.clearAllMocks();
  saveUserSet.mockResolvedValue({ id: "created-test" });
  processImage.mockResolvedValue("data:image/png;base64,iVBORw0KGgo=");
});

describe("ImportAnkiModal", () => {
  it("shows only the file field until a deck is read", () => {
    open();
    expect(screen.getByTestId("import-anki-file")).toBeInTheDocument();
    expect(screen.queryByTestId("import-anki-summary")).toBeNull();
    expect(screen.queryByTestId("import-anki-title")).toBeNull();
    expect(screen.getByTestId("import-anki-confirm")).toBeDisabled();
  });

  it("reads a legacy export and says what it yields", async () => {
    open();
    choose(ankiFixture("legacy.apkg"));
    expect(
      await screen.findByTestId("import-anki-summary", {}, READ),
    ).toHaveTextContent("Cards: 14 · Lessons: 2");
    expect(screen.getByTestId("import-anki-title")).toHaveValue(
      "Spanisch Grundwortschatz",
    );
    expect(screen.getByTestId("import-anki-sound")).toHaveTextContent(
      "Notes with audio: 1.",
    );
    expect(screen.getByTestId("import-anki-rights")).toBeInTheDocument();
    for (const id of ["too-few", "skipped", "merged", "missing-images"])
      expect(screen.queryByTestId(`import-anki-${id}`)).toBeNull();
    expect(screen.queryByTestId("import-anki-problem")).toBeNull();
  });

  it("saves the deck as an Anki set with its pictures", async () => {
    const { onImported } = open();
    choose(ankiFixture("legacy.apkg"));
    await screen.findByTestId("import-anki-summary", {}, READ);
    type("import-anki-target", "es");
    fireEvent.click(screen.getByTestId("import-anki-confirm"));
    await waitFor(() => expect(onImported).toHaveBeenCalledOnce());

    const saved = saveUserSet.mock.calls[0][0];
    expect(saved).toMatchObject({
      title: "Spanisch Grundwortschatz",
      source_language: "de",
      target_language: "es",
      level: "A1",
      origin: "anki",
    });
    expect(saved.lessons).toHaveLength(2);
    const house = saved.lessons[0].cards.find(
      (card: { front: string }) => card.front === "la casa (sustantivo)",
    );
    expect(house.image).toBe("data:image/png;base64,iVBORw0KGgo=");
    expect(processImage).toHaveBeenCalledOnce();
    expect(processImage.mock.calls[0][0]).toMatchObject({
      name: "casa.png",
      type: "image/png",
    });
    expect(notify.success).toHaveBeenCalledWith(
      "Deck imported. The lessons are in My Lessons.",
    );
  });

  it("counts a picture that cannot be taken over and imports without it", async () => {
    processImage.mockRejectedValue(new Error("decode failed"));
    open();
    choose(ankiFixture("legacy.apkg"));
    expect(
      await screen.findByTestId("import-anki-missing-images", {}, READ),
    ).toHaveTextContent("Pictures that could not be taken over: 1.");
    expect(screen.getByTestId("import-anki-confirm")).toBeEnabled();
  });

  it("answers the current format with how to export the deck instead", async () => {
    open();
    choose(ankiFixture("current.apkg"));
    const problem = await screen.findByTestId("import-anki-problem", {}, READ);
    expect(problem).toHaveAttribute("data-problem", "current_format");
    expect(problem).toHaveTextContent("Support older Anki versions");
    expect(screen.queryByTestId("import-anki-summary")).toBeNull();
    expect(screen.getByTestId("import-anki-confirm")).toBeDisabled();
    expect(notify.error).not.toHaveBeenCalled();
  });

  it("says when the file is no deck package", async () => {
    open();
    choose(new File(["hola;hallo"], "karten.csv"));
    expect(
      await screen.findByTestId("import-anki-problem", {}, READ),
    ).toHaveAttribute("data-problem", "not_a_package");
  });

  it("says when the deck inside the package cannot be read", async () => {
    const zip = new JSZip();
    zip.file("collection.anki21", "no database");
    zip.file("media", "{}");
    const bytes = await zip.generateAsync({ type: "arraybuffer" });
    open();
    choose(new File([bytes], "kaputt.apkg"));
    expect(
      await screen.findByTestId("import-anki-problem", {}, READ),
    ).toHaveAttribute("data-problem", "unreadable");
    expect(screen.getByTestId("import-anki-confirm")).toBeDisabled();
  });

  it("says how large a deck may be, without reading a larger one", async () => {
    const file = ankiFixture("legacy.apkg");
    Object.defineProperty(file, "size", { value: 50 * 1024 * 1024 + 1 });
    const read = vi.spyOn(file, "arrayBuffer");
    open();
    choose(file);
    const problem = await screen.findByTestId("import-anki-problem", {}, READ);
    expect(problem).toHaveAttribute("data-problem", "too_large");
    expect(problem).toHaveTextContent("A file of up to 50 MB can be imported.");
    expect(read).not.toHaveBeenCalled();
  });

  it("replaces a refused file's message once a readable deck is chosen", async () => {
    open();
    choose(ankiFixture("current.apkg"));
    await screen.findByTestId("import-anki-problem", {}, READ);
    choose(ankiFixture("legacy-no-media.apkg"));
    await screen.findByTestId("import-anki-summary", {}, READ);
    expect(screen.queryByTestId("import-anki-problem")).toBeNull();
    // Without media in the package the picture is missing.
    expect(
      screen.getByTestId("import-anki-missing-images"),
    ).toBeInTheDocument();
    expect(processImage).not.toHaveBeenCalled();
  });

  it("does not import without a title", async () => {
    open();
    choose(ankiFixture("legacy.apkg"));
    await screen.findByTestId("import-anki-summary", {}, READ);
    type("import-anki-title", "  ");
    expect(screen.getByTestId("import-anki-confirm")).toBeDisabled();
  });

  it("reports a failed save and keeps the dialog open", async () => {
    saveUserSet.mockRejectedValue(new Error("quota"));
    const { onImported } = open();
    choose(ankiFixture("legacy.apkg"));
    await screen.findByTestId("import-anki-summary", {}, READ);
    fireEvent.click(screen.getByTestId("import-anki-confirm"));
    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith("Could not import the deck.", {
        error: expect.objectContaining({ message: "quota" }),
      }),
    );
    expect(onImported).not.toHaveBeenCalled();
    expect(screen.getByTestId("import-anki-modal")).toBeInTheDocument();
  });

  it("closes on cancel", () => {
    const { onCancel } = open();
    fireEvent.click(screen.getByTestId("import-anki-cancel"));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
