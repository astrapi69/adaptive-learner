import { describe, expect, it, vi } from "vitest";

import {
  CLIENT_SNAPSHOTS_RESTORED_EVENT,
  notifyClientSnapshotsRestored,
  subscribeClientSnapshotsRestored,
} from "./client-snapshots-event";

describe("client snapshots event (#4346)", () => {
  it("delivers a notification to every subscriber", () => {
    const first = vi.fn();
    const second = vi.fn();
    const offFirst = subscribeClientSnapshotsRestored(first);
    const offSecond = subscribeClientSnapshotsRestored(second);
    notifyClientSnapshotsRestored();
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    offFirst();
    offSecond();
  });

  it("stops delivering after unsubscribe", () => {
    const listener = vi.fn();
    const off = subscribeClientSnapshotsRestored(listener);
    off();
    notifyClientSnapshotsRestored();
    expect(listener).not.toHaveBeenCalled();
  });

  it("dispatches the documented window event name", () => {
    const listener = vi.fn();
    window.addEventListener(CLIENT_SNAPSHOTS_RESTORED_EVENT, listener);
    notifyClientSnapshotsRestored();
    window.removeEventListener(CLIENT_SNAPSHOTS_RESTORED_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("never throws when dispatching fails", () => {
    const spy = vi.spyOn(window, "dispatchEvent").mockImplementation(() => {
      throw new Error("boom");
    });
    expect(() => notifyClientSnapshotsRestored()).not.toThrow();
    spy.mockRestore();
  });
});
