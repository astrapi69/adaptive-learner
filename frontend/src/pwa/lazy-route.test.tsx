/**
 * lazyWithReload (#4347): the one-shot reload is a recovery from a stale
 * deploy. Without a connection and without a service worker in control of the
 * page a reload can only end on the browser's offline page, so the failed
 * view is shown as failed instead.
 */

import { render, screen, waitFor } from "@testing-library/react";
import { Component, Suspense, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { isChunkLoadError } from "../components/system/RouteFallback";
import { lazyWithReload } from "./lazy-route";

const CHUNK_ERROR = "Failed to fetch dynamically imported module: /a.js";

class Boundary extends Component<
  { onError: (error: Error) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? <p>failed view</p> : this.props.children;
  }
}

function setBrowser(online: boolean, controlled: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { controller: controlled ? {} : null },
  });
}

function renderFailingView(message = CHUNK_ERROR) {
  const onError = vi.fn<(error: Error) => void>();
  const View = lazyWithReload(() =>
    Promise.reject<{ default: () => null }>(new Error(message)),
  );
  render(
    <Boundary onError={onError}>
      <Suspense fallback={<p>loading</p>}>
        <View />
      </Suspense>
    </Boundary>,
  );
  return onError;
}

describe("lazyWithReload", () => {
  const reload = vi.fn();

  beforeEach(() => {
    sessionStorage.clear();
    reload.mockClear();
    vi.spyOn(window.location, "reload").mockImplementation(reload);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  it("shows the failed view instead of reloading when offline without a service worker in control", async () => {
    setBrowser(false, false);
    const onError = renderFailingView();

    expect(await screen.findByText("failed view")).toBeTruthy();
    expect(reload).not.toHaveBeenCalled();
    expect(isChunkLoadError(onError.mock.calls[0][0])).toBe(true);
  });

  it.each([
    { name: "online, no service worker", online: true, controlled: false },
    { name: "online, service worker", online: true, controlled: true },
    { name: "offline, service worker", online: false, controlled: true },
  ])("reloads once on a missing chunk: $name", async (browser) => {
    setBrowser(browser.online, browser.controlled);
    renderFailingView();

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("failed view")).toBeNull();
  });

  it("passes an error that is no missing chunk on unchanged", async () => {
    setBrowser(false, false);
    const onError = renderFailingView("boom");

    expect(await screen.findByText("failed view")).toBeTruthy();
    expect(onError.mock.calls[0][0].message).toBe("boom");
    expect(reload).not.toHaveBeenCalled();
  });
});
