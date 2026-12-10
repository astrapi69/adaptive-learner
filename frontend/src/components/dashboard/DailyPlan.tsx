/**
 * DailyPlan: Dashboard card for #3852.
 *
 * Shows the learner's daily learning budget, how much of it is already
 * spent today, and a plan that packs lessons of the active sets (in flight,
 * plus the next lesson of each started set, planLessonTargets) and due
 * reviews into the remaining budget, shortest first, with an explicit overflow
 * list for what does not fit (per the lesson-length audit #3850:
 * ``estimated_minutes`` is present on 100% of lessons, but a single
 * whole lesson exceeds a 10-15 minute budget in most of the corpus).
 *
 * Off by default (#3852): the card renders only when the learner turned
 * the daily plan on in Settings > Learning; off keeps free learning. Its
 * "Start today’s unit" link opens a paused lesson that fits first,
 * otherwise the first planned item (nextPlanItem).
 *
 * Storage-mode-agnostic: every read routes through getStorage().
 */

import { useEffect, useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { DashboardCard, DashboardCardTitle } from "@/shared/layout";
import { useI18n } from "../../hooks/ui/useI18n";
import { readGamificationPrefs } from "../../lib/gamification/gamificationPref";
import {
  nextPlanItem,
  packDailyPlan,
  type DailyPlan,
  type DailyPlanCandidate,
} from "../../lib/daily-plan/daily-plan";
import {
  planLessonTargets,
  planSetKey,
  type PlanLessonTarget,
} from "../../lib/daily-plan/plan-lessons";
import { loadReviewQueue } from "../../lib/review/review-queue";
import { resolveLessonTitle, lessonRoute } from "../../lib/content/browse/continue-learning";
import { getSetStatus } from "../../lib/content/browse/lifecycle/set-status-store";
import { getStorage } from "../../storage";
import type { LessonProgress } from "../../storage/types";

export interface DailyPlanProps {
  userId: string;
}

type PlanStorage = Awaited<ReturnType<typeof getStorage>>;

/** Ordered lesson filenames of every set with progress, keyed by
 *  planSetKey. A set whose listing fails is left out, so it offers no new
 *  lesson. */
async function lessonListsBySet(
  rows: LessonProgress[],
  storage: PlanStorage,
): Promise<Map<string, string[]>> {
  const sets = new Map(rows.map((r) => [planSetKey(r.source, r.set_id), r]));
  const lists = new Map<string, string[]>();
  for (const [key, row] of sets) {
    const listing = await storage.contentLoader
      ?.listLessons(row.source, row.set_id)
      .catch(() => null);
    if (listing) lists.set(key, listing.lessons);
  }
  return lists;
}

/** Build packing candidates from the planned lessons. Each lesson needs
 *  its content fetched for ``estimated_minutes`` + title; a lesson whose
 *  content cannot be loaded is left out. ``lessonFallback`` is the
 *  translated label for an opaque title. */
async function lessonCandidates(
  targets: PlanLessonTarget[],
  storage: PlanStorage,
  lessonFallback: string,
): Promise<DailyPlanCandidate[]> {
  const out: DailyPlanCandidate[] = [];

  for (const target of targets) {
    const lesson = await storage.contentLoader
      ?.getLesson(target.source, target.setId, target.filename)
      .catch(() => null);
    if (!lesson) continue;
    out.push({
      id: `${target.source}#${target.setId}#${target.filename}`,
      title: resolveLessonTitle(lesson, target.filename, lessonFallback),
      estimatedMinutes: lesson.estimated_minutes,
      kind: "lesson",
      route: lessonRoute(target.source, target.setId, target.filename),
      paused: target.paused,
    });
  }
  return out;
}

export default function DailyPlan({ userId }: DailyPlanProps) {
  const { t } = useI18n();
  const [enabled] = useState(() => readGamificationPrefs().dailyPlanEnabled);
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  // Extracted once so the effect depends on stable strings, not the t
  // identity (fresh per render under i18n test mocks).
  const lessonFallback = t("content.continue_learning.lesson_fallback", "Lesson");

  /** Run an async read, swallowing failures (including a synchronous throw
   *  from a missing storage namespace), so one unreachable storage surface
   *  never breaks the whole card. */
  async function safeRead<T>(fn: () => Promise<T>): Promise<T | null> {
    try {
      return await fn();
    } catch {
      return null;
    }
  }

  useEffect(() => {
    if (!enabled || !userId) {
      setLoading(false);
      setPlan(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      const prefs = readGamificationPrefs();
      const storage = getStorage();
      const [progress, reviewQueue] = await Promise.all([
        safeRead(() => storage.lessonProgress?.list(userId) ?? Promise.resolve([])),
        safeRead(() => loadReviewQueue(userId)),
      ]);
      if (cancelled) return;

      const rows: LessonProgress[] = progress ?? [];
      const today = new Date().toISOString().slice(0, 10);
      const spentSeconds = rows
        .filter((r) => r.updated_at.startsWith(today))
        .reduce((sum, r) => sum + (r.time_spent_seconds ?? 0), 0);
      const spentMinutes = Math.round(spentSeconds / 60);

      const lessonLists = await safeRead(() => lessonListsBySet(rows, storage));
      if (cancelled) return;
      const targets = planLessonTargets(
        rows,
        lessonLists ?? new Map(),
        (source, setId) => getSetStatus(source, setId) ?? "active",
      );
      const lessonCands = await lessonCandidates(targets, storage, lessonFallback);
      if (cancelled) return;

      const queue: { element_key: string; set_id: string }[] = reviewQueue ?? [];
      const reviewCands = queue.map((r) => ({
        id: `review#${r.set_id}#${r.element_key}`,
        title: r.element_key,
        estimatedMinutes: 1,
        kind: "review" as const,
        route: `/review/${encodeURIComponent(r.set_id)}`,
      }));

      const next = packDailyPlan(
        prefs.dailyGoalMinutes,
        spentMinutes,
        [...lessonCands, ...reviewCands],
      );
      if (!cancelled) setPlan(next);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, userId, lessonFallback]);

  if (loading) return null;
  if (!plan) return null;

  const minutesLabel = (n: number) =>
    t("dashboard.daily_plan.minutes", "{n} min").replace("{n}", String(n));

  const pct =
    plan.budgetMinutes > 0
      ? Math.round(((plan.spentMinutes + plan.packedMinutes) / plan.budgetMinutes) * 100)
      : 0;
  const next = nextPlanItem(plan);

  return (
    <DashboardCard data-testid="daily-plan-card">
      <DashboardCardTitle>
        {t("dashboard.card_daily_plan", "Daily plan")}
      </DashboardCardTitle>
      <div className="mb-3 text-sm text-fg-muted">
        {t("dashboard.daily_plan.budget", "{spent} of {budget} minutes used")
          .replace("{spent}", String(plan.spentMinutes))
          .replace("{budget}", String(plan.budgetMinutes))}
        {` (${pct}%)`}
      </div>

      {next && (
        <Button asChild className="mb-3 w-full sm:w-auto">
          <Link to={next.route} data-testid="daily-plan-start">
            {t("dashboard.daily_plan.start", "Start today's unit")}
          </Link>
        </Button>
      )}

      {plan.packed.length > 0 && (
        <section className="mb-3">
          <h3 className="mt-0 mb-2 text-sm font-semibold text-foreground">
            {t("dashboard.daily_plan.today", "Today")}
          </h3>
          <ul className="flex flex-col gap-1">
            {plan.packed.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded border border-transparent p-2 hover:bg-muted hover:border-border"
                data-testid={`daily-plan-packed-${item.id.replace(/[^a-z0-9]/gi, "-")}`}
              >
                <span
                  className="shrink-0 text-sm font-medium text-foreground truncate"
                  title={item.title}
                >
                  {item.title}
                </span>
                <span className="ml-auto shrink-0 text-xs text-fg-muted">
                  {minutesLabel(item.estimatedMinutes)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {plan.overflow.length > 0 && (
        <section>
          <h3 className="mt-0 mb-2 text-sm font-semibold text-foreground">
            {t("dashboard.daily_plan.overflow", "Does not fit today")}
          </h3>
          <ul className="flex flex-col gap-1">
            {plan.overflow.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded border border-transparent p-2 text-sm text-fg-muted"
                data-testid={`daily-plan-overflow-${item.id.replace(/[^a-z0-9]/gi, "-")}`}
              >
                <span className="shrink-0 truncate" title={item.title}>
                  {item.title}
                </span>
                <span className="ml-auto shrink-0">
                  {minutesLabel(item.estimatedMinutes)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-fg-muted">
            {t("dashboard.daily_plan.overflow_help", "Moves to tomorrow. The budget resets daily.")}
          </p>
        </section>
      )}

      {plan.packed.length === 0 && plan.overflow.length === 0 && (
        <p className="text-sm text-fg-muted">
          {t("dashboard.daily_plan.empty", "Nothing planned for today yet.")}
        </p>
      )}
    </DashboardCard>
  );
}
