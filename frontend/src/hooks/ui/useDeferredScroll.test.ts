/**
 * Tests for useDeferredScroll (#2961). happy-dom has no layout, so a fake
 * page provides it: a target at ``layout`` px in a scroller that stops at
 * ``max``. Frames are driven by hand through a stubbed
 * ``requestAnimationFrame``.
 */

import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDeferredScroll } from "./useDeferredScroll";

let frames: FrameRequestCallback[] = [];
let resized: () => void = () => undefined;

function flushFrames(count: number): void {
  for (let i = 0; i < count; i += 1) frames.shift()?.(performance.now());
}

/** A scrolling page with one target of ``height`` px at ``layout`` px. */
function fakePage({ layout = 2000, height = 400, max = 9000 } = {}) {
  const scroller = document.createElement("div");
  scroller.style.overflowY = "auto";
  Object.defineProperty(scroller, "scrollHeight", { value: max + 600 });
  Object.defineProperty(scroller, "clientHeight", { value: 600 });
  const el = document.createElement("section");
  scroller.appendChild(el);
  document.body.appendChild(scroller);
  const page = { el, layout, height, scroll: vi.fn(), moveTo };
  function moveTo(top: number) {
    scroller.scrollTop = Math.max(0, Math.min(max, top));
    window.dispatchEvent(new Event("scroll"));
  }
  el.getBoundingClientRect = () => {
    const top = page.layout - scroller.scrollTop;
    return { height: page.height, top, bottom: top + page.height } as DOMRect;
  };
  page.scroll.mockImplementation(() => {
    if (page.height > 0) moveTo(page.layout);
  });
  el.scrollIntoView = page.scroll;
  return page;
}

const top = (page: { el: Element }) => page.el.getBoundingClientRect().top;

function start(page: ReturnType<typeof fakePage>, maxFrames?: number) {
  const onSettled = vi.fn();
  const hook = renderHook(
    ({ active }: { active: boolean }) =>
      useDeferredScroll({
        active,
        target: "a",
        findTarget: () => page.el,
        onSettled,
        behavior: "smooth",
        maxFrames,
      }),
    { initialProps: { active: true } },
  );
  return { onSettled, ...hook };
}

beforeEach(() => {
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("useDeferredScroll (#2961)", () => {
  it("does nothing while inactive or without a target", () => {
    const findTarget = vi.fn();
    const onSettled = vi.fn();
    renderHook(() =>
      useDeferredScroll({ active: false, target: "a", findTarget, onSettled }),
    );
    renderHook(() =>
      useDeferredScroll({ active: true, target: null, findTarget, onSettled }),
    );
    flushFrames(5);
    expect(findTarget).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();
  });

  it("brings a target to the top whose tail is already on screen", () => {
    const page = fakePage({ layout: 2000, height: 3000 });
    page.moveTo(4900);
    start(page);
    flushFrames(30);
    expect(page.scroll).toHaveBeenCalledWith({
      block: "start",
      behavior: "smooth",
    });
    expect(top(page)).toBe(0);
  });

  it("stays in charge at the place, and ends once the reader scrolls on", () => {
    const page = fakePage();
    const { onSettled } = start(page);
    flushFrames(30);
    expect(frames).toHaveLength(0);
    expect(onSettled).not.toHaveBeenCalled();
    page.moveTo(2300);
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled).toHaveBeenCalledWith(true);
  });

  it("holds a last target that is too short to reach the top", () => {
    const page = fakePage({ layout: 9300 });
    const { onSettled } = start(page);
    flushFrames(30);
    expect(frames).toHaveLength(0);
    expect(top(page)).toBe(300);
    expect(onSettled).not.toHaveBeenCalled();
  });

  it("goes back to the target when content above it loads late", () => {
    const page = fakePage();
    const { onSettled } = start(page);
    flushFrames(30);
    page.layout = 5000;
    resized();
    expect(top(page)).toBe(3000);
    flushFrames(30);
    expect(top(page)).toBe(0);
    expect(page.scroll).toHaveBeenLastCalledWith({
      block: "start",
      behavior: "auto",
    });
    expect(onSettled).not.toHaveBeenCalled();
  });

  it("waits for a target that has no layout yet", () => {
    const page = fakePage({ height: 0 });
    start(page);
    flushFrames(10);
    expect(top(page)).toBe(2000);
    page.height = 400;
    flushFrames(30);
    expect(top(page)).toBe(0);
  });

  it("leaves a still-moving target alone instead of restarting its smooth scroll", () => {
    const page = fakePage();
    page.scroll.mockImplementation(() => undefined);
    start(page);
    flushFrames(1);
    expect(page.scroll).toHaveBeenCalledTimes(1);
    for (const position of [300, 600, 900, 1200, 1500, 1800, 2000]) {
      page.moveTo(position);
      flushFrames(1);
    }
    expect(page.scroll).toHaveBeenCalledTimes(1);
    flushFrames(5);
    expect(page.scroll).toHaveBeenCalledTimes(2);
  });

  it.each(["wheel", "touchmove"])(
    "gives way to the reader's %s during the approach",
    (input) => {
      const page = fakePage();
      const { onSettled } = start(page);
      flushFrames(2);
      window.dispatchEvent(new Event(input));
      expect(onSettled).toHaveBeenCalledWith(false);
      expect(cancelAnimationFrame).toHaveBeenCalled();
    },
  );

  it("gives up after maxFrames and reports the miss", () => {
    const page = fakePage({ height: 0 });
    const { onSettled } = start(page, 3);
    flushFrames(10);
    expect(page.scroll).toHaveBeenCalledTimes(3);
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled).toHaveBeenCalledWith(false);
  });

  it("drops the request when its panel is left, so it does not jump later", () => {
    const page = fakePage();
    const { onSettled, rerender } = start(page);
    flushFrames(30);
    rerender({ active: false });
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(onSettled).toHaveBeenCalledWith(false);
  });

  it("restarts for a new target and cancels the frame on unmount", () => {
    const first = fakePage();
    const second = fakePage();
    const { rerender, unmount } = renderHook(
      ({ target }: { target: string }) =>
        useDeferredScroll({
          active: true,
          target,
          findTarget: (id) => (id === "a" ? first.el : second.el),
          onSettled: vi.fn(),
        }),
      { initialProps: { target: "a" } },
    );
    flushFrames(1);
    expect(first.scroll).toHaveBeenCalledTimes(1);
    rerender({ target: "b" });
    flushFrames(2);
    expect(second.scroll).toHaveBeenCalledTimes(1);
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });
});
