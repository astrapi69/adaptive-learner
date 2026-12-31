/**
 * #4366 - the number of recorded events follows the protocol while the
 * Diagnostics tab is open.
 */

import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import DiagnosticsPanel from "./DiagnosticsPanel";
import {
  appendVvLogEntry,
  readVvLog,
  VV_LOG_MAX_ENTRIES,
} from "../../../../lib/diagnostics/vv-log";

const recordTap = () =>
  act(() => appendVvLogEntry({ kind: "tap", ts: 1735689600000, fix: "off" }));

const count = () => screen.getByTestId("settings-vvdiag-log-count");

describe("DiagnosticsPanel event count (#4366)", () => {
  beforeEach(() => localStorage.clear());

  it("rises with every entry recorded while the panel is open", () => {
    render(<DiagnosticsPanel active />);
    expect(count()).toHaveTextContent(/^0 /);
    recordTap();
    expect(count()).toHaveTextContent(/^1 /);
    recordTap();
    expect(count()).toHaveTextContent(/^2 /);
  });

  it("starts from the entries recorded before the panel opened", () => {
    recordTap();
    render(<DiagnosticsPanel active />);
    expect(count()).toHaveTextContent(/^1 /);
  });

  it("stops at the cap of the protocol", () => {
    localStorage.setItem(
      "adaptive-learner.vv_diag_log",
      JSON.stringify(
        Array.from({ length: VV_LOG_MAX_ENTRIES - 1 }, (_, ts) => ({
          kind: "tap",
          ts,
          fix: "off",
        })),
      ),
    );
    render(<DiagnosticsPanel active />);
    recordTap();
    recordTap();
    expect(count()).toHaveTextContent(`${VV_LOG_MAX_ENTRIES} recorded`);
  });

  it("goes back to 0 when the protocol is cleared, and counts on from there", () => {
    recordTap();
    render(<DiagnosticsPanel active />);
    fireEvent.click(screen.getByTestId("settings-vvdiag-clear-log"));
    expect(readVvLog()).toEqual([]);
    expect(count()).toHaveTextContent(/^0 /);
    recordTap();
    expect(count()).toHaveTextContent(/^1 /);
  });
});
