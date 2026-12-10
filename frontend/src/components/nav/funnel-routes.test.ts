/**
 * Tests for the shared funnel-route comparison (#3871): both navigation
 * surfaces hide on Landing / Onboarding / Assessment, and a Pages direct
 * link arrives with a trailing slash the exact comparison used to miss.
 */

import { describe, expect, it } from "vitest";

import { FUNNEL_ROUTES, isFunnelPath } from "./funnel-routes";

describe("isFunnelPath", () => {
  it.each([
    ["the landing route", "/"],
    ["onboarding", "/onboarding"],
    ["assessment", "/assessment"],
    ["onboarding with the Pages trailing slash", "/onboarding/"],
    ["assessment with the Pages trailing slash", "/assessment/"],
    ["a doubled trailing slash", "/onboarding//"],
    ["a slash-only path", "//"],
    ["an empty path, read as the root", ""],
  ])("hides the nav on %s", (_label, path) => {
    expect(isFunnelPath(path)).toBe(true);
  });

  it.each([
    ["a normal app route", "/dashboard"],
    ["a normal app route with a trailing slash", "/dashboard/"],
    ["a funnel sub-path", "/onboarding/step2"],
    ["a route that merely starts with a funnel name", "/assessmentx"],
  ])("keeps the nav on %s", (_label, path) => {
    expect(isFunnelPath(path)).toBe(false);
  });

  it("pins the funnel route set both nav surfaces share", () => {
    expect(FUNNEL_ROUTES).toEqual(["/", "/onboarding", "/assessment"]);
  });
});
