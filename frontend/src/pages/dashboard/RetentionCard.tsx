/**
 * RetentionCard: how many due reviews were answered correctly without a hint
 * (#4255), with the limits of the approximation named below the figure.
 */

import {useMemo} from "react";

import {DashboardCard, DashboardCardTitle} from "@/shared/layout";
import {useI18n} from "../../hooks/ui/useI18n";
import {computeRetention, type RetentionRow} from "../../lib/statistics/retention";

interface RetentionCardProps {
    /** The learner's element rows, mastered ones included. */
    rows: readonly RetentionRow[];
}

/**
 * @example
 * <RetentionCard rows={elementErrors} />
 */
export default function RetentionCard({rows}: RetentionCardProps) {
    const {t} = useI18n();
    const stats = useMemo(() => computeRetention(rows), [rows]);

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
                </>
            )}
            <p className="mt-2 text-xs text-fg-muted">
                {t(
                    "statistics.retention_note",
                    "Approximation: at most the last 10 answers per element count. A review is due once its interval has passed.",
                )}
            </p>
        </DashboardCard>
    );
}
