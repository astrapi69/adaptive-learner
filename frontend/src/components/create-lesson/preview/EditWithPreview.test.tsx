/**
 * #4141 — editor and preview side by side, or switched on a narrow screen.
 *
 * The two-column layout from the ``lg`` breakpoint is CSS; what a test can
 * pin is the narrow-screen switch: both panes stay mounted (the editor's
 * draft survives a look at the preview), the switch names the visible pane
 * through ``aria-pressed``, and the hidden pane carries ``max-lg:hidden``
 * only, so a wide screen always shows both.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import EditWithPreview from "./EditWithPreview";

function renderLayout() {
  return render(
    <EditWithPreview
      idPrefix="ex-1"
      editor={<div data-testid="editor-pane">editor</div>}
      preview={<div data-testid="preview-pane">preview</div>}
    />,
  );
}

describe("EditWithPreview (#4141)", () => {
  it("mounts both panes and shows the editor first on a narrow screen", () => {
    renderLayout();
    const root = screen.getByTestId("ex-1-with-preview");
    expect(root).toHaveAttribute("data-view", "editor");
    expect(screen.getByTestId("editor-pane")).toBeInTheDocument();
    expect(screen.getByTestId("preview-pane")).toBeInTheDocument();
    expect(screen.getByTestId("ex-1-view-editor")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByTestId("ex-1-view-preview")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByTestId("ex-1-pane-preview")).toHaveClass(
      "max-lg:hidden",
    );
    expect(screen.getByTestId("ex-1-pane-editor")).not.toHaveClass(
      "max-lg:hidden",
    );
  });

  it("the switch shows the preview and keeps the editor mounted", () => {
    renderLayout();
    fireEvent.click(screen.getByTestId("ex-1-view-preview"));
    expect(screen.getByTestId("ex-1-with-preview")).toHaveAttribute(
      "data-view",
      "preview",
    );
    expect(screen.getByTestId("ex-1-view-preview")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByTestId("ex-1-pane-editor")).toHaveClass("max-lg:hidden");
    expect(screen.getByTestId("ex-1-pane-preview")).not.toHaveClass(
      "max-lg:hidden",
    );
    expect(screen.getByTestId("editor-pane")).toBeInTheDocument();
  });

  it("hides the switch from the lg breakpoint, where both panes show", () => {
    renderLayout();
    expect(screen.getByTestId("ex-1-view-switch")).toHaveClass("lg:hidden");
  });
});
