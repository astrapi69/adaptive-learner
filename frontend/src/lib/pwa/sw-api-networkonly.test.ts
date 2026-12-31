/**
 * Regression pin for #997: the service worker must NOT cache /api/ routes.
 *
 * The Phase 9B NetworkFirst cache of API GETs made downloaded sets
 * "disappear" in server mode (a stale/empty set list was served after a
 * download) and produced workbox "no-response" errors when a slow GET hit
 * the network timeout with no cache entry. /api/ is only ever used in
 * server (API) mode; the backend is authoritative there, so every /api/
 * request must go straight to the network (NetworkOnly).
 *
 * The rules are read as values and matched the way Workbox does it: the
 * first rule that matches the request wins, a regular expression runs on
 * the full URL, and a request no rule matches goes to the network.
 */
import { describe, expect, it } from "vitest";

import { viteConfigLiteral } from "../../test/vite-config-literal";

interface CachingRule {
  urlPattern: RegExp | ((ctx: { url: URL; request: Request }) => boolean);
  handler: string;
  options?: { cacheName?: string };
}

const RULES = viteConfigLiteral<CachingRule[]>("runtimeCaching");

function ruleFor(path: string): CachingRule | undefined {
  const url = new URL(path, "https://app.example");
  const request = new Request(url);
  return RULES.find(({ urlPattern }) =>
    urlPattern instanceof RegExp
      ? urlPattern.test(url.href)
      : urlPattern({ url, request }),
  );
}

describe("PWA service worker: /api/ is NetworkOnly (#997)", () => {
  it.each([
    "/api/projects",
    "/api/plugins/content-loader/sets",
    "/api/plugins/content-loader/sets/own/repo/fr-a1/lessons",
  ])("never answers %s from a cache", (path) => {
    expect(ruleFor(path)?.handler ?? "NetworkOnly").toBe("NetworkOnly");
  });

  it("keeps a NetworkOnly rule for the /api/ route", () => {
    const rule = RULES.find(
      ({ urlPattern }) =>
        urlPattern instanceof RegExp && urlPattern.test("/api/projects"),
    );
    expect(rule?.handler).toBe("NetworkOnly");
  });

  it.each([
    "/api/plugins/content-loader/sets/own/repo/fr-a1/lessons/01.json",
    "/api/plugins/content-loader/sets/own/repo/fr-a1/assets/bonjour.mp3",
  ])("still caches %s for offline playback", (path) => {
    expect(ruleFor(path)).toMatchObject({
      handler: "StaleWhileRevalidate",
      options: { cacheName: "adaptive-learner-lessons" },
    });
  });
});
