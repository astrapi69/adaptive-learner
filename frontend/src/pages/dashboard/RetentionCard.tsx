/**
 * RetentionCard: how many due reviews were answered correctly without a hint
 * (#4255).
 *
 * Measured from the due-review log once it holds an answer, with the rate
 * per hour of learning (lesson time plus review time since the first logged
 * answer). Before that, the
 * stage-1 approximation from the element rows, with its limits named below
 * the figure.
 */

import {useMemo} from "react";

import {DashboardCard, DashboardCardTitle} from "@/shared/layout";
import {useI18n} from "../../hooks/ui/useI18n";
import {computeRetention, type RetentionRow} from "../../lib/statistics/retention";
import {computeRetentionFromLog} from "../../lib/statistics/retention-log";
import type {DueReview} from "../../storage/types";

interface RetentionCardProps {
    /** The learner's element rows, mastered ones included. */
    rows: readonly RetentionRow[];
    /** The due-review log; empty until the first due answer is logged. */
    log?: readonly Pick<DueReview, "correct" | "hint_used">[];
    /** Lesson time plus review time, in seconds. */
    learningSeconds?: number;
}

/**
 * @example
 * <RetentionCard rows={elementErrors} log={dueReviews} learningSeconds={7200} />
 */
export default function RetentionCard({rows, log = [], learningSeconds = 0}: RetentionCardProps) {
    const {t, lang} = useI18n();
    const measured = log.length > 0;
    const stats = useMemo(
        () => (measured ? computeRetentionFromLog(log, learningSeconds) : {...computeRetention(rows), perHour: null}),
        [measured, log, learningSeconds, rows],
    );

    return (
        <DashboardCard as="section" wide data-testid="statistics-retention">
            <DashboardCardTitle>
                {t("statistics.retention_title", "Remembered at due reviews")}
            </DashboardCardTitle>
            {stats.percent === null ? (
                <p className="text-sm text-fg-muted" data-testid="statistics-retention-empty">
                    {t("statistics.retention_empty", "No answer to a due review yet.")}
                </p>
            ) : (
                <>
                    <p
                        className="text-2xl font-semibold text-fg-primary"
                        data-testid="statistics-retention-percent"
                    >
                        {stats.percent}%
                    </p>
                    <p className="text-sm text-fg-primary" data-testid="statistics-retention-detail">
                        {t(
                            "statistics.retention_detail",
                            "{correct} of {due} due answers correct, without a hint",
                        )
                            .replace("{correct}", String(stats.correct))
                            .replace("{due}", String(stats.due))}
                    </p>
                    {stats.perHour !== null && (
                        <p className="text-sm text-fg-primary" data-testid="statistics-retention-per-hour">
                            {t(
                                "statistics.retention_per_hour",
                                "{n} remembered answers per hour of learning",
                            ).replace("{n}", stats.perHour.toLocaleString(lang))}
                        </p>
                    )}
                </>
            )}
            <p className="mt-2 text-xs text-fg-muted" data-testid="statistics-retention-note">
                {measured
                    ? t(
                          "statistics.retention_note_measured",
                          "Measured: every answer to a due review counts, also the one after a mistake. Learning time is the time in lessons and reviews since the first due answer.",
                      )
                    : t(
                          "statistics.retention_note",
                          "Approximation: at most the last 10 answers per element count. A review is due once its interval has passed.",
                      )}
            </p>
        </DashboardCard>
    );
}
