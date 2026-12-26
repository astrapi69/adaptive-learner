/**
 * The pre-onboarding funnel routes, shared by both navigation surfaces
 * ({@link Navigation} and {@link BottomTabBar}) so the hidden-route set
 * can never diverge (#3871).
 *
 * GitHub Pages serves each route as ``<route>/index.html`` and answers a
 * request without the trailing slash with a 301 redirect: a direct link to
 * ``/onboarding`` lands on ``/onboarding/``, and React Router keeps the
 * trailing slash in ``pathname``. The comparison therefore normalises the
 * slash away instead of matching the raw pathname exactly — in-app
 * navigation (no trailing slash) and direct links behave the same.
 */

/** Routes that hide the navigation: Landing, Onboarding, Assessment. */
export const FUNNEL_ROUTES: readonly string[] = [
  "/",
  "/onboarding",
  "/assessment",
];

/**
 * True when ``pathname`` is a funnel route, with or without a trailing
 * slash. Only the slash is normalised: a sub-path such as
 * ``/onboarding/step2`` is NOT a funnel route.
 */
export function isFunnelPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return FUNNEL_ROUTES.includes(normalized);
}
