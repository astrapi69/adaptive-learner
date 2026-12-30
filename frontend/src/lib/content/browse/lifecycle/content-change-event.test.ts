import { describe, expect, it, vi } from "vitest";

import {
  CONTENT_CHANGE_EVENT,
  notifyContentChanged,
  subscribeContentChanged,
} from "./content-change-event";

describe("content change event (#4349)", () => {
  it("delivers a notification to every subscriber", () => {
    const first = vi.fn();
    const second = vi.fn();
    const offFirst = subscribeContentChanged(first);
    const offSecond = subscribeContentChanged(second);
    notifyContentChanged();
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    offFirst();
    offSecond();
  });

  it("stops delivering after unsubscribe", () => {
    const listener = vi.fn();
    const off = subscribeContentChanged(listener);
    off();
    notifyContentChanged();
    expect(listener).not.toHaveBeenCalled();
  });

  it("dispatches the documented window event name", () => {
    const listener = vi.fn();
    window.addEventListener(CONTENT_CHANGE_EVENT, listener);
    notifyContentChanged();
    window.removeEventListener(CONTENT_CHANGE_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("never throws when dispatching fails", () => {
    const spy = vi.spyOn(window, "dispatchEvent").mockImplementation(() => {
      throw new Error("boom");
    });
    expect(() => notifyContentChanged()).not.toThrow();
    spy.mockRestore();
  });
});
