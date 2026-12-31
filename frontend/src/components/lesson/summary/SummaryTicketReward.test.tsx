/**
 * Tests for SummaryTicketReward (#2889): the ticket-economy gate, the
 * one-shot award on mount (full score / full hearts), the
 * already-completed guard against re-award farming, the streak
 * milestones, and the play-now navigation.
 */

import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import SummaryTicketReward from "./SummaryTicketReward";
import {
  awardTickets,
  readTicketState,
} from "../../../lib/arcade/ticket-store";
import { setPlayfulArcade } from "../../../lib/learning/playful/playfulArcadePref";
import { setPlayfulMode } from "../../../lib/learning/playful/playfulModePref";
import {
  readTicketCap,
  setPlayfulTickets,
} from "../../../lib/learning/playful/playfulTicketsPref";

const USER = "u1";

function rewardPage(
  props: Partial<Parameters<typeof SummaryTicketReward>[0]> = {},
) {
  return (
    <MemoryRouter initialEntries={["/lesson"]}>
      <Routes>
        <Route
          path="/lesson"
          element={
            <SummaryTicketReward
              userId={USER}
              scoreCorrect={10}
              scoreTotal={10}
              fullHeartsRun={false}
              alreadyCompleted={false}
              streakDays={0}
              {...props}
            />
          }
        />
        <Route path="/arcade" element={<div data-testid="arcade-probe" />} />
      </Routes>
    </MemoryRouter>
  );
}

function renderReward(props: Parameters<typeof rewardPage>[0] = {}) {
  return render(rewardPage(props));
}

beforeEach(() => {
  localStorage.clear();
  setPlayfulMode(true);
});

describe("SummaryTicketReward", () => {
  it("renders nothing while the game mode is off", () => {
    setPlayfulMode(false);
    renderReward();
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
    expect(readTicketState(USER).tickets).toBe(0);
  });

  it("renders nothing while the ticket switch is off", () => {
    setPlayfulTickets(false);
    renderReward();
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
  });

  it("renders nothing while the arcade switch is off (#3029)", () => {
    setPlayfulArcade(false);
    renderReward();
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
    expect(readTicketState(USER).tickets).toBe(0);
  });

  it("the arcade switch round-trips: off hides, on brings it back (#3029)", () => {
    setPlayfulArcade(false);
    const first = renderReward();
    expect(screen.queryByTestId("summary-ticket-play")).not.toBeInTheDocument();
    first.unmount();
    setPlayfulArcade(true);
    renderReward();
    expect(screen.getByTestId("summary-ticket-play")).toBeInTheDocument();
  });

  it("the ticket switch round-trips: off hides, on brings it back (#3029)", () => {
    setPlayfulTickets(false);
    const first = renderReward();
    expect(screen.queryByTestId("summary-ticket-play")).not.toBeInTheDocument();
    first.unmount();
    setPlayfulTickets(true);
    renderReward();
    expect(screen.getByTestId("summary-ticket-play")).toBeInTheDocument();
  });

  it("a full-score run banks one ticket and shows the banner", () => {
    renderReward();
    expect(screen.getByTestId("summary-ticket-reward")).toHaveTextContent(
      "one game ticket",
    );
    expect(readTicketState(USER).tickets).toBe(1);
  });

  it("full score AND full hearts bank two tickets", () => {
    renderReward({ fullHeartsRun: true });
    expect(screen.getByTestId("summary-ticket-reward")).toHaveTextContent(
      "2 game tickets",
    );
    expect(readTicketState(USER).tickets).toBe(2);
  });

  it("an imperfect run without hearts earns nothing and says which rule it missed (#3216)", () => {
    renderReward({ scoreCorrect: 9 });
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
    expect(readTicketState(USER).tickets).toBe(0);
    expect(screen.getByTestId("summary-ticket-none")).toHaveTextContent(
      /without mistakes|ohne Fehler/i,
    );
  });

  it("revisiting an already-completed lesson awards nothing and says so (#3216)", () => {
    renderReward({ alreadyCompleted: true });
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
    expect(readTicketState(USER).tickets).toBe(0);
    expect(screen.getByTestId("summary-ticket-none")).toHaveTextContent(
      /already completed|schon abgeschlossen/i,
    );
  });

  it("a perfect run at the ticket cap banks nothing and names the maximum (#3216)", () => {
    const cap = readTicketCap();
    awardTickets(USER, cap, cap);
    renderReward();
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
    expect(readTicketState(USER).tickets).toBe(cap);
    expect(screen.getByTestId("summary-ticket-none")).toHaveTextContent(
      /maximum/i,
    );
    expect(screen.getByTestId("summary-ticket-none")).toHaveTextContent(
      String(cap),
    );
  });

  it("the switches off show neither the banner nor a reason line (#3216)", () => {
    setPlayfulArcade(false);
    renderReward({ scoreCorrect: 9 });
    expect(screen.queryByTestId("summary-ticket-none")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("summary-ticket-reward"),
    ).not.toBeInTheDocument();
  });

  it("streak milestones bank their tickets alongside the run", () => {
    renderReward({ scoreCorrect: 9, streakDays: 8 });
    expect(screen.getByTestId("summary-ticket-reward")).toHaveTextContent(
      "2 game tickets",
    );
    expect(readTicketState(USER)).toEqual({
      tickets: 2,
      milestones: [3, 7],
    });
  });

  it("banks the milestone the lesson's own completion reaches (#4443)", () => {
    // Today counts only once this run is completed, so the streak
    // arrives together with the completed state.
    const view = renderReward({ scoreCorrect: 9 });
    expect(readTicketState(USER).tickets).toBe(0);
    view.rerender(
      rewardPage({ scoreCorrect: 9, alreadyCompleted: true, streakDays: 3 }),
    );
    expect(screen.getByTestId("summary-ticket-reward")).toBeInTheDocument();
    expect(readTicketState(USER)).toMatchObject({
      tickets: 1,
      milestones: [3],
    });
  });

  it("a revisited lesson banks no milestone", () => {
    renderReward({ alreadyCompleted: true, streakDays: 3 });
    expect(readTicketState(USER).tickets).toBe(0);
  });

  it("the play-now button navigates to the arcade", () => {
    renderReward();
    fireEvent.click(screen.getByTestId("summary-ticket-play"));
    expect(screen.getByTestId("arcade-probe")).toBeInTheDocument();
  });
});
