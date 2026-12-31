/**
 * RunnerHeader (EXP-052 slice 1, refs #3169).
 *
 * The session variant every session runner renders today (back button,
 * full title, optional subtitle), generalised over the testid prefix and
 * the policy's ``exit``; the run-time back button (slice 3, Error Replay)
 * leaves to the source's ``backTo``; the set-link variant is slice 4's,
 * pinned here only as far as it is built.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import RunnerHeader from "./RunnerHeader";
import { ERROR_REPLAY_POLICY, LESSON_POLICY, REVIEW_POLICY } from "./policies";
import type { RunnerSource } from "./types";

const SOURCE: RunnerSource = {
  status: "ready",
  error: null,
  title: "Review session",
  subtitle: "Reviewing 3 elements",
  step: null,
  cards: [],
  setId: "fr-a1",
  lessonId: "l1",
  runKey: "fr-a1#0",
  position: { index: 0, total: 3 },
  isSummary: false,
  tallies: { correct: 0, total: 0 },
  goNext: () => {},
  recordStepAttempts: async () => {},
};

function mount(ui: React.ReactElement) {
  return render(
    <MemoryRouter initialEntries={["/review/fr-a1"]}>
      <Routes>
        <Route path="/review/:setId" element={ui} />
        <Route
          path="/dashboard"
          element={<div data-testid="dashboard-stub" />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RunnerHeader: session variant", () => {
  it("renders the back button, the full title and the subtitle under the prefix", () => {
    mount(<RunnerHeader policy={REVIEW_POLICY} source={SOURCE} />);
    expect(screen.getByTestId("review-back-btn")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Review session",
    );
    expect(screen.getByTestId("review-subtitle")).toHaveTextContent(
      "Reviewing 3 elements",
    );
  });

  it("the back button navigates to the policy's backTo route", () => {
    mount(<RunnerHeader policy={REVIEW_POLICY} source={SOURCE} />);
    fireEvent.click(screen.getByTestId("review-back-btn"));
    expect(screen.getByTestId("dashboard-stub")).toBeInTheDocument();
  });

  // #2761 / #3406: no title widens the page, and no title needs a class for
  // it - the base ``:where(h1)`` rule (heading-wrap.test.ts) hyphenates a long
  // word and falls back to breaking it anywhere, for fixed and content titles
  // alike. The h1 stays unclassed so the rule, not a per-source flag, decides.
  it.each([
    ["a fixed title", SOURCE],
    [
      "a content title",
      { ...SOURCE, title: "Fehler wiederholen: Organisationspsychologie" },
    ],
  ])(
    "%s renders an unclassed h1 the base wrap rule applies to (#3406)",
    (_label, source) => {
      mount(<RunnerHeader policy={REVIEW_POLICY} source={source} />);
      expect(screen.getByRole("heading", { level: 1 })).not.toHaveAttribute(
        "class",
      );
    },
  );

  it("edge: no subtitle element when the source carries none", () => {
    mount(
      <RunnerHeader
        policy={REVIEW_POLICY}
        source={{ ...SOURCE, subtitle: undefined }}
      />,
    );
    expect(screen.queryByTestId("review-subtitle")).toBeNull();
  });

  it("renders the header extension under the title", () => {
    mount(
      <RunnerHeader
        policy={REVIEW_POLICY}
        source={SOURCE}
        headerExtra={(source) => <p data-testid="extra">{source.title}!</p>}
      />,
    );
    expect(screen.getByTestId("extra")).toHaveTextContent("Review session!");
  });
});

describe("RunnerHeader: the other two exits (slices 3 and 4)", () => {
  function mountReplay(source: RunnerSource) {
    return render(
      <MemoryRouter initialEntries={["/error-replay/slug/fr-a1/03.json"]}>
        <Routes>
          <Route
            path="/error-replay/:setSlug/:setId/:filename"
            element={
              <RunnerHeader policy={ERROR_REPLAY_POLICY} source={source} />
            }
          />
          <Route
            path="/lesson/:setSlug/:setId/:filename"
            element={<div data-testid="lesson-stub" />}
          />
          <Route
            path="/dashboard"
            element={<div data-testid="dashboard-stub" />}
          />
        </Routes>
      </MemoryRouter>,
    );
  }

  it("back-button (Error Replay, slice 3) leaves to the source's run-time destination", () => {
    mountReplay({ ...SOURCE, backTo: "/lesson/slug/fr-a1/03.json" });
    const back = screen.getByTestId("error-replay-back-btn");
    expect(back).toHaveTextContent("Back to lesson");
    expect(back).toHaveAttribute("aria-label", "Back to lesson");
    fireEvent.click(back);
    expect(screen.getByTestId("lesson-stub")).toBeInTheDocument();
  });

  it("edge: back-button without a destination renders no back button (no guessed history step)", () => {
    mountReplay({ ...SOURCE, backTo: undefined });
    expect(screen.queryByTestId("error-replay-back-btn")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Review session",
    );
  });

  it("set-link (lesson, slice 4) renders the title and no back button", () => {
    mount(<RunnerHeader policy={LESSON_POLICY} source={SOURCE} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Review session",
    );
    expect(screen.queryByTestId("lesson-back-btn")).toBeNull();
  });

  it("set-link with the set context renders the LessonHeader variant byte-identically (slice 4)", () => {
    mount(
      <RunnerHeader
        policy={LESSON_POLICY}
        source={{
          ...SOURCE,
          lessonHeader: {
            lesson: {
              id: "01-greetings",
              title: "Greetings",
              estimated_minutes: 10,
              cards: [],
              steps: [],
            },
            setTitle: "Français A1",
            setTitlePending: false,
            position: {
              index: 1,
              total: 3,
              previous: "00-intro.json",
              next: "02-numbers.json",
            },
            prevHref: "/lesson/slug/fr-a1/00-intro.json",
            nextHref: "/lesson/slug/fr-a1/02-numbers.json",
            setHref: "/content/set/fr-a1",
          },
        }}
      />,
    );
    // The lesson's own header: compact title, set link, position row.
    expect(screen.getByTestId("lesson-header-title")).toHaveTextContent(
      "Greetings",
    );
    expect(screen.getByTestId("lesson-header-set-link")).toHaveTextContent(
      "Français A1",
    );
    expect(screen.getByTestId("lesson-header-set-link")).toHaveAttribute(
      "href",
      "/content/set/fr-a1",
    );
    expect(screen.getByTestId("lesson-position")).toHaveTextContent(
      "Lesson 1 of 3",
    );
    expect(screen.getByTestId("lesson-nav-previous")).toHaveAttribute(
      "href",
      "/lesson/slug/fr-a1/00-intro.json",
    );
    expect(screen.getByTestId("lesson-nav-next")).toHaveAttribute(
      "href",
      "/lesson/slug/fr-a1/02-numbers.json",
    );
    expect(screen.queryByTestId("lesson-back-btn")).toBeNull();
  });
});

describe("RunnerHeader: compact header (#3173)", () => {
  const LESSON_SOURCE: RunnerSource = {
    ...SOURCE,
    title: "Greetings",
    position: { index: 6, total: 16 },
  };

  function setViewport(width: number, screenHeight: number, vvHeight: number) {
    const vv = {
      height: vvHeight,
      offsetTop: 0,
      scale: 1,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: width,
    });
    Object.defineProperty(window, "screen", {
      writable: true,
      configurable: true,
      value: { height: screenHeight },
    });
    Object.defineProperty(window, "visualViewport", {
      writable: true,
      configurable: true,
      value: vv,
    });
    window.dispatchEvent(new Event("resize"));
    vv.dispatchEvent(new Event("resize"));
  }

  beforeEach(() => {
    vi.restoreAllMocks();
    // Default: wide desktop
    setViewport(1024, 844, 844);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the full header on a wide desktop viewport", () => {
    mount(<RunnerHeader policy={LESSON_POLICY} source={LESSON_SOURCE} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Greetings",
    );
    expect(screen.queryByTestId("lesson-compact-header")).toBeNull();
  });

  it("renders the compact header on a narrow viewport", () => {
    setViewport(390, 844, 844);
    mount(<RunnerHeader policy={LESSON_POLICY} source={LESSON_SOURCE} />);
    expect(screen.getByTestId("lesson-compact-header")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Greetings",
    );
    expect(screen.getByTestId("lesson-compact-options-toggle")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("renders the compact header when the keyboard is open", () => {
    setViewport(1024, 844, 400); // 400/844 = 0.47 < 0.6
    mount(<RunnerHeader policy={LESSON_POLICY} source={LESSON_SOURCE} />);
    expect(screen.getByTestId("lesson-compact-header")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Greetings",
    );
  });

  it("keeps the full header when the visual viewport shrinks only slightly", () => {
    setViewport(1024, 844, 700); // 700/844 = 0.83 > 0.6
    mount(<RunnerHeader policy={LESSON_POLICY} source={LESSON_SOURCE} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Greetings",
    );
    expect(screen.queryByTestId("lesson-compact-header")).toBeNull();
  });

  it("compact header renders no position line when source has no position", () => {
    setViewport(390, 844, 844);
    const sourceNoPosition = { ...LESSON_SOURCE, position: null };
    mount(<RunnerHeader policy={LESSON_POLICY} source={sourceNoPosition} />);
    // Falls back to full header (no position → no compact line)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Greetings",
    );
    expect(screen.queryByTestId("lesson-compact-header")).toBeNull();
  });

  // #4098: the Options disclosure holds what left the line.
  describe("the Options disclosure (#4098)", () => {
    const extra = (source: RunnerSource) => (
      <p data-testid="extra">{source.title}!</p>
    );

    it("opens the title, the subtitle and the header extension", () => {
      setViewport(390, 844, 844);
      mount(
        <RunnerHeader
          policy={REVIEW_POLICY}
          source={SOURCE}
          headerExtra={extra}
        />,
      );
      const toggle = screen.getByTestId("review-compact-options-toggle");
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByTestId("review-subtitle")).not.toBeVisible();
      expect(screen.getByTestId("extra")).not.toBeVisible();
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByTestId("review-compact-title")).toBeVisible();
      expect(screen.getByTestId("review-compact-title")).toHaveTextContent(
        "Review session",
      );
      expect(screen.getByTestId("review-subtitle")).toBeVisible();
      expect(screen.getByTestId("review-subtitle")).toHaveTextContent(
        "Reviewing 3 elements",
      );
      expect(screen.getByTestId("extra")).toBeVisible();
    });

    it("keeps the title as the page heading and reads it once", () => {
      setViewport(390, 844, 844);
      mount(
        <RunnerHeader
          policy={REVIEW_POLICY}
          source={SOURCE}
          headerExtra={extra}
        />,
      );
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "Review session",
      );
      expect(screen.getByTestId("review-compact-title")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    });

    it("repeats no position: no lesson label and no step in the line", () => {
      setViewport(390, 844, 844);
      mount(<RunnerHeader policy={REVIEW_POLICY} source={SOURCE} />);
      expect(screen.queryByTestId("review-compact-position-label")).toBeNull();
      expect(screen.queryByTestId("review-compact-step-label")).toBeNull();
      expect(screen.queryByText(/Lesson \d+ of/)).toBeNull();
      expect(screen.queryByText(/Step \d+ of/)).toBeNull();
    });

    it("keeps the back button on the line, outside the disclosure", () => {
      setViewport(390, 844, 844);
      mount(<RunnerHeader policy={REVIEW_POLICY} source={SOURCE} />);
      const back = screen.getByTestId("review-back-btn");
      expect(back).toBeVisible();
      expect(
        screen.getByTestId("review-compact-options-body"),
      ).not.toContainElement(back);
      fireEvent.click(back);
      expect(screen.getByTestId("dashboard-stub")).toBeInTheDocument();
    });

    it("edge: no subtitle element when the source carries none", () => {
      setViewport(390, 844, 844);
      mount(
        <RunnerHeader
          policy={REVIEW_POLICY}
          source={{ ...SOURCE, subtitle: undefined }}
        />,
      );
      expect(screen.queryByTestId("review-subtitle")).toBeNull();
    });
  });
});
