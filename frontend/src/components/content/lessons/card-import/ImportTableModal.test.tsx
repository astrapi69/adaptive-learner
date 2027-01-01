/**
 * The table import dialog (#4251): mapping, what it says about the rows,
 * and the save it asks for. The storage is mocked; the reading rules and
 * the use case have their own suites.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

import { notify } from "../../../../utils/notify";
import ImportTableModal from "./ImportTableModal";

const ROWS = "Bonjour\tGuten Tag\nMerci\tDanke\nOui\tJa\nNon\tNein";
const type = (id: string, value: string) =>
  fireEvent.change(screen.getByTestId(id), { target: { value } });

function open() {
  const onImported = vi.fn();
  render(<ImportTableModal open onCancel={vi.fn()} onImported={onImported} />);
  return onImported;
}

beforeEach(() => {
  vi.clearAllMocks();
  saveUserSet.mockResolvedValue({ id: "created-test" });
});

describe("ImportTableModal", () => {
  it("shows only the table input until there is a table", () => {
    open();
    expect(screen.queryByTestId("import-table-mapping")).toBeNull();
    expect(screen.getByTestId("import-table-confirm")).toBeDisabled();
  });

  it("imports a pasted table once it has a title", async () => {
    const onImported = open();
    type("import-table-text", ROWS);
    expect(screen.getByTestId("import-table-summary")).toHaveTextContent(
      "Cards: 4 · Lessons: 1",
    );
    expect(screen.getByTestId("import-table-confirm")).toBeDisabled();
    type("import-table-title", "Test");
    type("import-table-target", "fr");
    fireEvent.click(screen.getByTestId("import-table-confirm"));
    await waitFor(() => expect(onImported).toHaveBeenCalledOnce());
    expect(saveUserSet.mock.calls[0][0]).toMatchObject({
      title: "Test",
      source_language: "de",
      target_language: "fr",
      level: "A1",
    });
  });

  it("starts with a table pasted elsewhere, its columns recognised (#4370)", () => {
    render(
      <ImportTableModal
        open
        onCancel={vi.fn()}
        onImported={vi.fn()}
        initialText={`back;front\n${ROWS.replaceAll("\t", ";")}`}
      />,
    );
    expect(screen.getByTestId("import-table-summary")).toHaveTextContent(
      "Cards: 4 · Lessons: 1",
    );
    expect(screen.getByTestId("import-table-role-0")).toHaveValue("back");
    expect(screen.getByTestId("import-table-role-1")).toHaveValue("front");
  });

  it("follows a changed mapping and keeps it while the text is edited", async () => {
    open();
    type("import-table-text", ROWS);
    type("import-table-role-0", "back");
    expect(screen.getByTestId("import-table-unmapped")).toBeInTheDocument();
    type("import-table-role-1", "front");
    type("import-table-text", `${ROWS}\nSalut\tHallo`);
    type("import-table-title", "Test");
    fireEvent.click(screen.getByTestId("import-table-confirm"));
    await waitFor(() => expect(saveUserSet).toHaveBeenCalled());
    expect(saveUserSet.mock.calls[0][0].lessons[0].cards[4]).toMatchObject({
      front: "Hallo",
      back: "Salut",
    });
  });

  it("explains a table that is too short and the rows it leaves out", () => {
    open();
    type("import-table-text", "a;A\nb;\na;C");
    expect(screen.getByTestId("import-table-too-few")).toBeInTheDocument();
    expect(screen.getByTestId("import-table-skipped")).toHaveTextContent("1");
    expect(screen.getByTestId("import-table-merged")).toHaveTextContent("1");
  });

  it("matches picked images to the names in the table", async () => {
    processImage.mockResolvedValue("data:image/png;base64,iVBORw0KGgo=");
    open();
    type(
      "import-table-text",
      "front;back;image\na;A;a.png\nb;B;b.png\nc;C;\nd;D;",
    );
    expect(screen.getByTestId("import-table-missing-images")).toHaveTextContent(
      "2",
    );
    fireEvent.change(screen.getByTestId("import-table-images"), {
      target: { files: [new File(["x"], "A.png", { type: "image/png" })] },
    });
    await waitFor(() =>
      expect(
        screen.getByTestId("import-table-missing-images"),
      ).toHaveTextContent("1"),
    );
  });

  it("names an image that cannot be read", async () => {
    processImage.mockRejectedValue(new Error("decode"));
    open();
    type("import-table-text", "front;back;image\na;A;a.png");
    fireEvent.change(screen.getByTestId("import-table-images"), {
      target: { files: [new File(["x"], "a.png", { type: "image/png" })] },
    });
    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith(
        expect.stringContaining("a.png"),
      ),
    );
  });

  it("reads a file and takes its name as the title", async () => {
    open();
    fireEvent.change(screen.getByTestId("import-table-file"), {
      target: { files: [new File([ROWS], "Kapitel 1.csv")] },
    });
    await waitFor(() =>
      expect(screen.getByTestId("import-table-title")).toHaveValue("Kapitel 1"),
    );
    expect(screen.getByTestId("import-table-confirm")).toBeEnabled();
  });

  it("stays open with the table when the save fails", async () => {
    const failure = new Error("quota");
    saveUserSet.mockRejectedValue(failure);
    const onImported = open();
    type("import-table-text", ROWS);
    type("import-table-title", "Test");
    fireEvent.click(screen.getByTestId("import-table-confirm"));
    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith(expect.any(String), {
        error: failure,
      }),
    );
    expect(onImported).not.toHaveBeenCalled();
    expect(screen.getByTestId("import-table-text")).toHaveValue(ROWS);
  });
});
