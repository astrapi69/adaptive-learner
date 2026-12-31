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
 * The storage reads and the packing live in loadDailyPlan
 * (lib/daily-plan/load-daily-plan), which routes every read through
 * getStorage() and is tested against both storage modes.
 */

import { useEffect, useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { DashboardCard, DashboardCardTitle } from "@/shared/layout";
import { useLearnerDataTick } from "../../hooks/learning/useLearnerDataTick";
import { useI18n } from "../../hooks/ui/useI18n";
import { readGamificationPrefs } from "../../lib/gamification/gamificationPref";
import { nextPlanItem, type DailyPlan } from "../../lib/daily-plan/daily-plan";
import { loadDailyPlan } from "../../lib/daily-plan/load-daily-plan";

export interface DailyPlanProps {
  userId: string;
}

export default function DailyPlan({ userId }: DailyPlanProps) {
  const { t } = useI18n();
  const [enabled] = useState(() => readGamificationPrefs().dailyPlanEnabled);
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const dataTick = useLearnerDataTick();

  // Extracted once so the effect depends on stable strings, not the t
  // identity (fresh per render under i18n test mocks).
  const lessonFallback = t(
    "content.continue_learning.lesson_fallback",
    "Lesson",
  );

  useEffect(() => {
    if (!enabled || !userId) {
      setLoading(false);
      setPlan(null);
      return;
    }
    let cancelled = false;
    const prefs = readGamificationPrefs();
    void loadDailyPlan(userId, {
      budgetMinutes: prefs.dailyGoalMinutes,
      lessonFallback,
      newShare: prefs.dailyPlanNewShare,
    }).then((next) => {
      if (cancelled) return;
      setPlan(next);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, userId, lessonFallback, dataTick]);

  if (loading) return null;
  if (!plan) return null;

  const minutesLabel = (n: number) =>
    t("dashboard.daily_plan.minutes", "{n} min").replace("{n}", String(n));

  const pct =
    plan.budgetMinutes > 0
      ? Math.round(
          ((plan.spentMinutes + plan.packedMinutes) / plan.budgetMinutes) * 100,
        )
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
            {t(
              "dashboard.daily_plan.overflow_help",
              "Moves to tomorrow. The budget resets daily.",
            )}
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
