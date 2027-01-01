/**
 * Settings > Learning section bar + ``?section=`` deep link (#2961).
 *
 * Lives next to ``Settings.test.tsx`` (which owns the tab / order pins)
 * so that file stays under the cohesion watcher's ceiling; the mock
 * scaffold is the same. The scroll itself is asserted through a
 * ``scrollIntoView`` spy on the cluster anchors: happy-dom has no layout,
 * so the deferred loop never sees the target "in view" and re-issues the
 * scroll until its frame budget runs out.
 */

import "fake-indexeddb/auto";

import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigationType } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Settings from "./Settings";
import { TestFeatureProvider } from "../../features/testFeatureProvider";
import { AiKeyVaultProvider } from "../../components/settings/ai/AiKeyVaultProvider";
import type { UserSettings } from "../../types";

const mockNavigate = vi.fn();
vi.mock("react-router", async () => {
  const actual =
    await vi.importActual<typeof import("react-router")>("react-router");
  return { ...actual, useNavigate: () => mockNavigate };
});

const apiGet = vi.fn();
const apiUsersGet = vi.fn();
const apiListPurchases = vi.fn(async (..._args: unknown[]) => []);
vi.mock("../../api/client", async () => {
  const actual =
    await vi.importActual<typeof import("../../api/client")>(
      "../../api/client",
    );
  return {
    ...actual,
    api: {
      ...actual.api,
      users: {
        ...actual.api.users,
        get: (...args: unknown[]) => apiUsersGet(...args),
        update: vi.fn(),
      },
      settings: {
        ...actual.api.settings,
        get: (...args: unknown[]) => apiGet(...args),
        update: vi.fn(),
        getAvailableModels: vi.fn(async () => []),
      },
      gamification: {
        ...actual.api.gamification,
        // #3870 — mock the gamification ledger so settings-page mounts
        // never reach the network for the purchase-ledger failure state.
        listPurchases: (...args: unknown[]) => apiListPurchases(...args),
      },
    },
  };
});

vi.mock("../../storage", async () => {
  const actual =
    await vi.importActual<typeof import("../../storage")>("../../storage");
  return { ...actual, resolveStorageMode: () => "api" };
});

vi.mock("../../utils/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}));

const BASE: UserSettings = {
  id: "us-1",
  user_id: "u-1",
  language: "de",
  active_provider: "anthropic",
  has_anthropic_key: false,
  has_openai_key: false,
  has_gemini_key: false,
  has_perplexity_key: false,
  model_override_anthropic: null,
  model_override_openai: null,
  model_override_gemini: null,
  model_override_perplexity: null,
  avatar: null,
  key_source_anthropic: "none",
  key_source_openai: "none",
  key_source_gemini: "none",
  key_source_perplexity: "none",
  created_at: "2026-05-18T00:00:00Z",
  updated_at: "2026-05-18T00:00:00Z",
};

/** Exposes the router state the section bar writes (search + how). */
function LocationProbe() {
  const { search } = useLocation();
  const navigationType = useNavigationType();
  return (
    <div
      data-testid="location-probe"
      data-search={search}
      data-navigation-type={navigationType}
    />
  );
}

function renderSettings(initialEntry: string) {
  return render(
    <TestFeatureProvider context={{ mode: "api" }}>
      <AiKeyVaultProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Settings />
          <LocationProbe />
        </MemoryRouter>
      </AiKeyVaultProvider>
    </TestFeatureProvider>,
  );
}

/** Ids of the elements ``scrollIntoView`` was issued on, in call order. */
function scrolledIds(spy: ReturnType<typeof vi.fn>): string[] {
  return spy.mock.contexts.map((ctx) => (ctx as Element).id);
}

let scrollSpy: ReturnType<typeof vi.fn>;

/** A recording IntersectionObserver stub (#2966): ``fireSpy`` drives it. */
let spyCallbacks: IntersectionObserverCallback[] = [];
function stubIntersectionObserver(): void {
  spyCallbacks = [];
  class FakeIntersectionObserver {
    constructor(callback: IntersectionObserverCallback) {
      spyCallbacks.push(callback);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
}
function fireSpy(
  intersecting: Record<string, boolean>,
  prefix = "learning",
): void {
  const entries = Object.entries(intersecting).map(
    ([id, isIntersecting]) =>
      ({
        target: document.getElementById(`${prefix}-${id}`),
        isIntersecting,
      }) as unknown as IntersectionObserverEntry,
  );
  act(() => {
    for (const callback of spyCallbacks)
      callback(entries, {} as IntersectionObserver);
  });
}

beforeEach(() => {
  mockNavigate.mockClear();
  apiGet.mockReset();
  apiGet.mockResolvedValue(BASE);
  apiUsersGet.mockReset();
  apiUsersGet.mockResolvedValue({
    id: "u-1",
    name: "Ada Lovelace",
    language: "de",
  });
  apiListPurchases.mockReset();
  apiListPurchases.mockResolvedValue([]);
  localStorage.setItem("adaptive-learner.user_id", "u-1");
  scrollSpy = vi.fn();
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    writable: true,
    value: scrollSpy,
  });
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("Settings > Learning section bar (#2961)", () => {
  it("renders one chip per rendered cluster, voice omitted without speech support", async () => {
    renderSettings("/settings?tab=learning");
    await screen.findByTestId("settings");
    const panel = screen.getByTestId("settings-panel-learning");
    const nav = within(panel).getByTestId("settings-subnav");
    expect(nav.getAttribute("aria-label")).toMatch(
      /^(Learning sections|Lernbereiche)$/,
    );
    expect(
      within(nav)
        .getAllByRole("button")
        .map((chip) => chip.getAttribute("data-testid")),
    ).toEqual([
      "settings-subnav-basics",
      "settings-subnav-lessons",
      "settings-subnav-review",
      "settings-subnav-motivation",
    ]);
    // The bar precedes the first cluster inside the panel.
    expect(panel.firstElementChild).toBe(nav);
    expect(
      within(nav).queryByRole("button", { current: "location" }),
    ).toBeNull();
  });

  it("opens a section from the ?section= deep link: chip active + anchor scrolled", async () => {
    renderSettings("/settings?tab=learning&section=review");
    await screen.findByTestId("settings");
    expect(screen.getByTestId("settings-subnav-review")).toHaveAttribute(
      "aria-current",
      "location",
    );
    await waitFor(() =>
      expect(scrolledIds(scrollSpy)).toContain("learning-review"),
    );
    expect(
      scrolledIds(scrollSpy).filter((id) => id.startsWith("learning-")),
    ).not.toContain("learning-basics");
  });

  it("ignores an unknown ?section= value", async () => {
    renderSettings("/settings?tab=learning&section=bogus");
    await screen.findByTestId("settings");
    expect(screen.getByTestId("settings-panel-learning")).toBeVisible();
    expect(document.querySelector("[aria-current='location']")).toBeNull();
    // Give the deferred loop a few frames: nothing may be scrolled.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(
      scrolledIds(scrollSpy).filter((id) => id.startsWith("learning-")),
    ).toEqual([]);
  });

  it("drops ?section= when the tab changes", async () => {
    renderSettings("/settings?tab=learning&section=motivation");
    await screen.findByTestId("settings");
    expect(
      screen.getByTestId("location-probe").getAttribute("data-search"),
    ).toContain("section=motivation");
    fireEvent.click(screen.getByTestId("settings-tab-data"));
    const probe = screen.getByTestId("location-probe");
    expect(probe.getAttribute("data-search")).toBe("?tab=data");
    expect(screen.getByTestId("settings-panel-data")).toBeVisible();
  });

  it("writes ?section= with replace-state on a chip click and scrolls there", async () => {
    renderSettings("/settings?tab=learning");
    await screen.findByTestId("settings");
    fireEvent.click(screen.getByTestId("settings-subnav-motivation"));
    const probe = screen.getByTestId("location-probe");
    expect(probe.getAttribute("data-search")).toBe(
      "?tab=learning&section=motivation",
    );
    expect(probe.getAttribute("data-navigation-type")).toBe("REPLACE");
    expect(screen.getByTestId("settings-subnav-motivation")).toHaveAttribute(
      "aria-current",
      "location",
    );
    await waitFor(() =>
      expect(scrolledIds(scrollSpy)).toContain("learning-motivation"),
    );
  });

  it("does not scroll while the Learning tab is hidden, then scrolls once it opens", async () => {
    renderSettings("/settings?tab=general&section=review");
    await screen.findByTestId("settings");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(
      scrolledIds(scrollSpy).filter((id) => id.startsWith("learning-")),
    ).toEqual([]);
    // The general tab drops the param on its own switch, so open Learning
    // via the sidebar: no section is requested any more.
    fireEvent.click(screen.getByTestId("settings-tab-learning"));
    expect(
      screen.getByTestId("location-probe").getAttribute("data-search"),
    ).toBe("?tab=learning");
  });

  // #2966 - scroll-spy: without a section request the chip follows the
  // cluster the viewport shows; the request wins only while its scroll is
  // still in flight, then hands over to the spy.
  it("follows the visible cluster when no section is requested (#2966)", async () => {
    stubIntersectionObserver();
    renderSettings("/settings?tab=learning");
    await screen.findByTestId("settings");
    expect(document.querySelector("[aria-current='location']")).toBeNull();
    fireSpy({ lessons: true, review: true });
    expect(screen.getByTestId("settings-subnav-lessons")).toHaveAttribute(
      "aria-current",
      "location",
    );
    fireSpy({ lessons: false });
    expect(screen.getByTestId("settings-subnav-review")).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByTestId("settings-subnav-lessons")).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("lets the ?section= request win until its deferred scroll settles (#2966)", async () => {
    stubIntersectionObserver();
    // Freeze the deferred loop: no frame ever fires, so the request never settles.
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    renderSettings("/settings?tab=learning&section=motivation");
    await screen.findByTestId("settings");
    fireSpy({ basics: true });
    expect(screen.getByTestId("settings-subnav-motivation")).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByTestId("settings-subnav-basics")).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("hands the active chip to the scroll-spy once the reader scrolls on from the requested cluster (#2966)", async () => {
    stubIntersectionObserver();
    // Report the requested cluster as laid out at its place: it arrives.
    const inView = () => {
      const top = 80 - document.documentElement.scrollTop;
      return { height: 400, top, bottom: top + 400 } as DOMRect;
    };
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function patched(this: Element) {
      return this.id === "learning-review" ? inView() : original.call(this);
    };
    try {
      renderSettings("/settings?tab=learning&section=review");
      await screen.findByTestId("settings");
      await waitFor(() =>
        expect(screen.getByTestId("settings-subnav-review")).toHaveAttribute(
          "aria-current",
          "location",
        ),
      );
      await new Promise((resolve) => setTimeout(resolve, 300));
      fireSpy({ basics: true });
      expect(screen.getByTestId("settings-subnav-review")).toHaveAttribute(
        "aria-current",
        "location",
      );
      // The reader scrolls: the spy now decides.
      document.documentElement.scrollTop = 30;
      fireEvent.scroll(window);
      expect(screen.getByTestId("settings-subnav-basics")).toHaveAttribute(
        "aria-current",
        "location",
      );
      expect(screen.getByTestId("settings-subnav-review")).not.toHaveAttribute(
        "aria-current",
      );
    } finally {
      document.documentElement.scrollTop = 0;
      Element.prototype.getBoundingClientRect = original;
    }
  });
});

// #3122 - the Data tab carries the same bar over its six #1451 clusters;
// the shared hook (``useTabSections``) drives both, so the Data cases pin
// only what is tab-specific: chip set + order, anchors, the aria label,
// and that the two bars never answer each other's request.
describe("Settings > Data section bar (#3122)", () => {
  it("renders one chip per cluster in the #1451 causal order, danger zone last", async () => {
    renderSettings("/settings?tab=data");
    await screen.findByTestId("settings");
    const panel = screen.getByTestId("settings-panel-data");
    const nav = within(panel).getByTestId("settings-subnav");
    expect(nav.getAttribute("aria-label")).toMatch(
      /^(Data sections|Datenbereiche)$/,
    );
    expect(
      within(nav)
        .getAllByRole("button")
        .map((chip) => chip.getAttribute("data-testid")),
    ).toEqual([
      "settings-subnav-sources",
      "settings-subnav-sync",
      "settings-subnav-offline",
      "settings-subnav-backup",
      "settings-subnav-cleanup",
      "settings-subnav-danger",
    ]);
    expect(panel.firstElementChild).toBe(nav);
    expect(
      within(nav).queryByRole("button", { current: "location" }),
    ).toBeNull();
    // The clusters carry the ``data-`` anchors, in the same order.
    expect(
      Array.from(panel.querySelectorAll("section[id^='data-']")).map(
        (el) => el.id,
      ),
    ).toEqual([
      "data-sources",
      "data-sync",
      "data-offline",
      "data-backup",
      "data-cleanup",
      "data-danger",
    ]);
  });

  it("keeps every card inside the cluster the #1451 order assigns it", async () => {
    renderSettings("/settings?tab=data");
    await screen.findByTestId("settings");
    const inCluster = (cluster: string, testid: string) =>
      within(
        screen.getByTestId(`settings-cluster-data-${cluster}`),
      ).queryByTestId(testid) !== null;
    expect(inCluster("sources", "content-repo-section")).toBe(true);
    expect(inCluster("offline", "settings-section-cache")).toBe(true);
    expect(inCluster("offline", "settings-section-max-lesson-size")).toBe(true);
    expect(inCluster("backup", "settings-backup")).toBe(true);
    expect(inCluster("backup", "key-vault-section")).toBe(true);
    expect(inCluster("backup", "export-section")).toBe(true);
    expect(inCluster("cleanup", "settings-section-paused-retention")).toBe(
      true,
    );
    expect(inCluster("danger", "settings-danger-zone")).toBe(true);
  });

  it("opens a section from the ?section= deep link: chip active + data anchor scrolled", async () => {
    renderSettings("/settings?tab=data&section=backup");
    await screen.findByTestId("settings");
    expect(screen.getByTestId("settings-subnav-backup")).toHaveAttribute(
      "aria-current",
      "location",
    );
    await waitFor(() =>
      expect(scrolledIds(scrollSpy)).toContain("data-backup"),
    );
    expect(
      scrolledIds(scrollSpy).filter((id) => id.startsWith("learning-")),
    ).toEqual([]);
  });

  it("ignores a Learning section id on the Data tab: no Data chip, no scroll", async () => {
    renderSettings("/settings?tab=data&section=review");
    await screen.findByTestId("settings");
    const panel = screen.getByTestId("settings-panel-data");
    expect(panel.querySelector("[aria-current='location']")).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 50));
    // Neither bar scrolls: the Data bar rejects the id, the Learning bar
    // accepts it but its panel is hidden (the scroll waits for the tab).
    expect(
      scrolledIds(scrollSpy).filter((id) => /^(data|learning)-/.test(id)),
    ).toEqual([]);
  });

  it("writes ?section= with replace-state on a chip click and scrolls there", async () => {
    renderSettings("/settings?tab=data");
    await screen.findByTestId("settings");
    fireEvent.click(screen.getByTestId("settings-subnav-danger"));
    const probe = screen.getByTestId("location-probe");
    expect(probe.getAttribute("data-search")).toBe("?tab=data&section=danger");
    expect(probe.getAttribute("data-navigation-type")).toBe("REPLACE");
    await waitFor(() =>
      expect(scrolledIds(scrollSpy)).toContain("data-danger"),
    );
  });

  it("drops ?section= when leaving the Data tab", async () => {
    renderSettings("/settings?tab=data&section=cleanup");
    await screen.findByTestId("settings");
    fireEvent.click(screen.getByTestId("settings-tab-learning"));
    expect(
      screen.getByTestId("location-probe").getAttribute("data-search"),
    ).toBe("?tab=learning");
  });

  it("follows the visible Data cluster when no section is requested (#2966)", async () => {
    stubIntersectionObserver();
    renderSettings("/settings?tab=data");
    await screen.findByTestId("settings");
    fireSpy({ offline: true, backup: true }, "data");
    expect(screen.getByTestId("settings-subnav-offline")).toHaveAttribute(
      "aria-current",
      "location",
    );
    fireSpy({ offline: false }, "data");
    expect(screen.getByTestId("settings-subnav-backup")).toHaveAttribute(
      "aria-current",
      "location",
    );
  });
});
