/**
 * useDeferredScroll - bring a target to its place on the page and keep it
 * there until the reader scrolls on (#2961; lifted from the Settings
 * key-vault scroll, #1773 / #1831).
 *
 * Settings panels stay mounted but inactive ones carry ``hidden``
 * (``display:none``), so a node in an inactive panel has NO layout and
 * ``scrollIntoView`` is a no-op. Content above the target also loads
 * late and pushes it away, during the scroll or after it. Hence two phases:
 *
 * - **Approach** (one check per frame, bounded by ``maxFrames``): scroll,
 *   wait until the target stands still, scroll again. It has arrived once
 *   a scroll no longer moves it, which also holds for a last section too
 *   short to reach the top. Being partly visible is not enough: the tail
 *   of the section above the one being read is on screen too. Wheel or
 *   touch input ends the approach.
 * - **Hold**: when the layout moves the target, approach it again without
 *   animation. When the page is scrolled while the layout stands still,
 *   the reader has moved on.
 *
 * ``onSettled`` reports the end of both. ``target`` is opaque to the hook -
 * the caller resolves it to an element through ``findTarget`` (``null``
 * while it does not exist yet).
 *
 * @example
 * useDeferredScroll({
 *   active: activeTab === "learning" && pending !== null,
 *   target: pending,
 *   findTarget: (id) => document.getElementById(`learning-${id}`),
 *   onSettled: () => setPending(null),
 *   behavior: prefersReducedMotion() ? "auto" : "smooth",
 * });
 */

import { useEffect, useRef } from "react";

/** Frames a target must stand still; a smooth scroll starts a frame or two late. */
const STILL_FRAMES = 5;

export interface DeferredScrollOptions<T> {
  /** Run only while true (e.g. the owning panel is visible). */
  active: boolean;
  /** What to scroll to; ``null`` idles. A change restarts the approach. */
  target: T | null;
  /** Resolve the target to its element - called on every check, may return ``null``. */
  findTarget: (target: T) => Element | null;
  /**
   * Called once: ``true`` when the target was reached and the reader then
   * scrolled on, ``false`` when it was not reached.
   */
  onSettled: (reached: boolean) => void;
  /** ``scrollIntoView`` alignment. Default ``"start"``. */
  block?: ScrollLogicalPosition;
  /** ``scrollIntoView`` behaviour of the approach. Default ``"auto"`` (instant). */
  behavior?: ScrollBehavior;
  /** Frame budget of one approach. Default 300 (about 5 s at 60 fps). */
  maxFrames?: number;
}

/** The nearest ancestor that scrolls vertically, else the document. */
function scrollerOf(element: Element): Element {
  for (let el = element.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight
    )
      return el;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** Where the element sits in the scrolled content, whatever the scroll position. */
function layoutTop(element: Element): number {
  return element.getBoundingClientRect().top + scrollerOf(element).scrollTop;
}

/** Scroll ``target`` to its place, hold it there, then call ``onSettled``. */
export function useDeferredScroll<T>({
  active,
  target,
  findTarget,
  onSettled,
  block = "start",
  behavior = "auto",
  maxFrames = 300,
}: DeferredScrollOptions<T>): void {
  // Callbacks and options live in refs so a new identity per render
  // (inline arrows) never restarts an approach that is already in flight.
  const latest = useRef({ findTarget, onSettled, block, behavior, maxFrames });
  latest.current = { findTarget, onSettled, block, behavior, maxFrames };

  useEffect(() => {
    if (!active || target === null) return;
    let raf = 0;
    let held: { element: Element; top: number; layout: number } | null = null;
    const resize =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => check())
        : null;

    const stop = () => {
      cancelAnimationFrame(raf);
      resize?.disconnect();
      window.removeEventListener("scroll", check, true);
      window.removeEventListener("wheel", leave);
      window.removeEventListener("touchmove", leave);
    };
    const settle = (reached: boolean) => {
      stop();
      latest.current.onSettled(reached);
    };
    const leave = () => {
      if (held === null) settle(false);
    };

    const hold = (element: Element) => {
      held = {
        element,
        top: element.getBoundingClientRect().top,
        layout: layoutTop(element),
      };
      if (element.parentElement) resize?.observe(element.parentElement);
    };
    function check() {
      if (held === null) return;
      if (Math.abs(layoutTop(held.element) - held.layout) >= 1) {
        held = null;
        resize?.disconnect();
        approach("auto");
      } else if (
        Math.abs(held.element.getBoundingClientRect().top - held.top) >= 1
      ) {
        settle(true);
      }
    }

    const approach = (motion: ScrollBehavior) => {
      let frame = 0;
      let still = 0;
      let lastTop: number | null = null;
      let issuedAt: number | null = null;
      const tick = () => {
        const {
          findTarget: find,
          block: at,
          maxFrames: budget,
        } = latest.current;
        const element = find(target);
        const rect = element?.getBoundingClientRect();
        if (element && rect) {
          const laidOut = rect.height > 0;
          const moved = lastTop === null || Math.abs(rect.top - lastTop) >= 1;
          still = moved ? 0 : still + 1;
          lastTop = rect.top;
          if (!laidOut || issuedAt === null || still >= STILL_FRAMES) {
            if (issuedAt !== null && Math.abs(rect.top - issuedAt) < 1) {
              hold(element);
              return;
            }
            issuedAt = laidOut ? rect.top : null;
            still = 0;
            element.scrollIntoView?.({ block: at, behavior: motion });
          }
        }
        frame += 1;
        if (frame < budget) raf = requestAnimationFrame(tick);
        else settle(false);
      };
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", check, true);
    window.addEventListener("wheel", leave, { passive: true });
    window.addEventListener("touchmove", leave, { passive: true });
    approach(latest.current.behavior);
    return stop;
  }, [active, target]);

  // A panel that was left does not jump again when it is opened later.
  const wasActive = useRef(active);
  useEffect(() => {
    if (wasActive.current && !active && target !== null)
      latest.current.onSettled(false);
    wasActive.current = active;
  }, [active, target]);
}
