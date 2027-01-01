/**
 * ContentActionButtons (#3006) — after the Erstellen tab landed, the action
 * row no longer carries "Neue Lektion erstellen".
 *
 * #1253 had moved five actions into the Import tab on the grounds that they
 * were "all import/creation-related". #3006 revises that for the creation
 * half: creating is its own tab now, so a button pointing at the neighbouring
 * tab would be noise. The four remaining actions stay (two are import, one is
 * export, one is navigation) — their placement is a separate decision. The
 * table import (#4251) and the Anki import (#4253) joined them since.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    lang: "en",
    setLang: vi.fn(),
  }),
}));

import ContentActionButtons from "./ContentActionButtons";

const onImportAnki = vi.fn();

function renderButtons() {
  return render(
    <ContentActionButtons
      onImportLesson={vi.fn()}
      onImportTable={vi.fn()}
      onImportAnki={onImportAnki}
      navigate={vi.fn()}
    />,
  );
}

describe("ContentActionButtons after the create tab (#3006)", () => {
  it("no longer renders the create-lesson button", () => {
    renderButtons();
    expect(screen.queryByTestId("content-create-lesson")).toBeNull();
  });

  it("opens the Anki import from its own button (#4253)", () => {
    renderButtons();
    fireEvent.click(screen.getByTestId("content-import-anki"));
    expect(onImportAnki).toHaveBeenCalledTimes(1);
  });

  it("keeps the remaining actions and both file imports (#4251, #4253)", () => {
    renderButtons();
    for (const id of [
      "content-import-lesson",
      "content-import-table",
      "content-import-anki",
      "content-import-chat",
      "content-anki-export",
      "content-learning-path",
    ]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });
});
