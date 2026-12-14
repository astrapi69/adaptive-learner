/**
 * useCompactHeader (#3173) — narrow viewport or open keyboard collapses the
 * runner header to a single position + step line.
 */

import {describe, expect, it, vi, beforeEach, afterEach} from "vitest";

import {renderHook} from "@testing-library/react";

import {useCompactHeader} from "./useCompactHeader";

const COMPACT_BREAKPOINT_PX = 640;
const KEYBOARD_OPEN_FRACTION = 0.6;

function setViewport(width: number, screenHeight: number, vvHeight: number) {
  const vv = {
    height: vvHeight,
    offsetTop: 0,
    scale: 1,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
  Object.defineProperty(window, "innerWidth", {writable: true, configurable: true, value: width});
  Object.defineProperty(window, "screen", {
    writable: true,
    configurable: true,
    value: {height: screenHeight},
  });
  Object.defineProperty(window, "visualViewport", {writable: true, configurable: true, value: vv});
  window.dispatchEvent(new Event("resize"));
  vv.dispatchEvent(new Event("resize"));
}

beforeEach(() => {
  vi.restoreAllMocks();
  // Default: wide desktop, no keyboard
  setViewport(1024, 844, 844);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useCompactHeader", () => {
  it("is not compact on a wide desktop viewport without keyboard", () => {
    setViewport(1024, 844, 844);
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(false);
    expect(result.current.measure.reason).toBe("none");
  });

  it("is compact on a narrow viewport (phone width)", () => {
    setViewport(390, 844, 844);
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(true);
    expect(result.current.measure.reason).toBe("narrow");
  });

  it("is compact when the keyboard is open (visual viewport shrinks)", () => {
    setViewport(1024, 844, 400); // 400/844 = 0.47 < 0.6
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(true);
    expect(result.current.measure.reason).toBe("keyboard");
  });

  it("is compact when both narrow and keyboard open", () => {
    setViewport(390, 844, 400);
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(true);
    expect(result.current.measure.reason).toBe("both");
  });

  it("is not compact when the visual viewport shrinks only slightly (browser UI)", () => {
    setViewport(1024, 844, 700); // 700/844 = 0.83 > 0.6
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(false);
  });

  it("recomputes on window resize", () => {
    setViewport(1024, 844, 844);
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(false);

    setViewport(390, 844, 844);
    const {result: result2} = renderHook(() => useCompactHeader());
    expect(result2.current.isCompact).toBe(true);
    expect(result2.current.measure.innerWidth).toBe(390);
  });

  it("recomputes on visual viewport resize", () => {
    setViewport(1024, 844, 844);
    const {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(false);

    setViewport(1024, 844, 300);
    const {result: result2} = renderHook(() => useCompactHeader());
    expect(result2.current.isCompact).toBe(true);
    expect(result2.current.measure.visualViewportHeight).toBe(300);
  });

  it("keyboard threshold is 0.6 of screen height", () => {
    // 0.6 * 844 = 506.4: 506 is still open (< 0.6), 507 is closed (> 0.6)
    setViewport(1024, 844, 506);
    let {result} = renderHook(() => useCompactHeader());
    expect(result.current.isCompact).toBe(true);

    setViewport(1024, 844, 507);
    result = renderHook(() => useCompactHeader()).result;
    expect(result.current.isCompact).toBe(false);
  });
});
