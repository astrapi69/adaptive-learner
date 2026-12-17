/**
 * FocusAreasCard — Dashboard widget for the adaptive lesson
 * generator's suggested focus elements (Phase 53F / v1.36.0 /
 * F-114 / EXP-013).
 *
 * Reads all active ``ElementError`` rows via
 * ``getStorage().elementErrors.list(userId, {includeMastered:
 * true})`` on mount, runs the analyzer to derive the top-N
 * suggested focus, classifies the focus tags for the
 * "challenge areas" chips, and renders an entry point to the
 * adaptive lesson page (53G).
 *
 * States:
 *   - loading → small placeholder (data-testid: focus-areas-card-loading)
 *   - empty   → returns null (the new-user / no-errors case;
 *               keeps the Dashboard grid tidy, parallel to
 *               ReviewQueueCard's hide-when-empty behaviour)
 *   - ready   → card with focus list + tags + CTA
 *
 * Storage-mode-agnostic: routes through ``getStorage()`` so
 * the Dexie-mode build at GitHub Pages renders this widget
 * client-side (no backend). The Phase 53H smoke gate pins
 * this.
 *
 * Failure-tolerant: any read error sets ``state = "empty"``
 * so a transient failure hides the widget rather than
 * breaking the Dashboard.
 */

import {Sparkles} from "lucide-react";
import {useEffect, useState} from "react";
import {DashboardCard, DashboardCardTitle} from "@/shared/layout";
import {Link} from "react-router";

import {Button} from "@/components/ui/button";

import {analyzeErrors} from "../../lib/adaptive/error-analyzer";
import {
    buildContentAvailability,
    filterAvailableSetId,
} from "../../lib/content/browse/lifecycle/content-availability";
import {focusAreaTags} from "../../lib/adaptive/error-classifier";
import type {ErrorTag} from "../../lib/adaptive/error-classifier";
import {
    elementLabelKey,
    makeLessonLoader,
    resolveElementLabels,
} from "../../lib/srs/element-label-resolver";
import {masteryCounts, type MasteryCounts} from "../../lib/srs/mastery";
import type {PrioritizedElement} from "../../lib/adaptive/types";
import {useI18n} from "../../hooks/ui/useI18n";
import {getStorage} from "../../storage";

const TAG_I18N_KEYS: Record<ErrorTag, [string, string]> = {
    article_gender: [
        "dashboard.focus_areas.tag.article_gender",
        "Article gender",
    ],
    spelling_accent: [
        "dashboard.focus_areas.tag.spelling_accent",
        "Spelling & accents",
    ],
    verb_conjugation: [
        "dashboard.focus_areas.tag.verb_conjugation",
        "Verb conjugation",
    ],
    word_order: [
        "dashboard.focus_areas.tag.word_order",
        "Word order",
    ],
};

const MASTERY_STREAK_TARGET = 3;

export interface FocusAreasCardProps {
    userId: string;
}

interface ResolvedState {
    suggested: PrioritizedElement[];
    tags: ErrorTag[];
    totalErrors: number;
    targetSetId: string;
    /** EXP-018 / Phase 62 — receptive vs productive mastery split. */
    mastery: MasteryCounts;
    /** #594 Hint Economy — lifetime count of answers given with a hint. */
    hintAnswers: number;
    /** #4138 - readable text per {@link elementLabelKey}; a key the source
     *  lesson could not name is absent (the row's answer is shown then). */
    labels: Map<string, string>;
}

export default function FocusAreasCard({userId}: FocusAreasCardProps) {
    const {t} = useI18n();
    const [state, setState] = useState<ResolvedState | "loading" | "empty">(
        "loading",
    );

    useEffect(() => {
        if (!userId) {
            setState("empty");
            return;
        }
        let cancelled = false;
        void (async () => {
            try {
                const [allErrors, setsRes] = await Promise.all([
                    getStorage().elementErrors.list(userId, {
                        includeMastered: true,
                    }),
                    getStorage().contentLoader.listSets(),
                ]);
                if (cancelled) return;
                // #1445 Part A — only analyze errors whose set is still
                // loadable; an adaptive lesson for a removed repo's set would
                // lead nowhere. The SRS rows stay in Dexie.
                const availability = buildContentAvailability(setsRes.sets);
                const errors = filterAvailableSetId(allErrors, availability);
                const analysis = analyzeErrors(errors);
                if (analysis.suggested_focus.length === 0) {
                    setState("empty");
                    return;
                }
                const tags = focusAreaTags(analysis.suggested_focus, errors);
                const targetSetId = analysis.suggested_focus[0].set_id;
                const contentLoader = getStorage().contentLoader;
                const labels = await resolveElementLabels(
                    analysis.suggested_focus,
                    makeLessonLoader({
                        listSets: async () => setsRes,
                        getLesson: (source, setId, filename) =>
                            contentLoader.getLesson(source, setId, filename),
                    }),
                );
                if (cancelled) return;
                setState({
                    suggested: analysis.suggested_focus,
                    tags,
                    totalErrors: analysis.total_errors,
                    targetSetId,
                    mastery: masteryCounts(errors),
                    hintAnswers: errors.reduce(
                        (sum, e) => sum + (e.hint_used_count ?? 0),
                        0,
                    ),
                    labels,
                });
            } catch {
                if (!cancelled) setState("empty");
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [userId]);

    if (state === "loading") {
        return (
            <DashboardCard data-testid="focus-areas-card-loading">
                <DashboardCardTitle>
                    {t("dashboard.card_focus_areas", "Focus areas")}
                </DashboardCardTitle>
                <p className="muted">
                    {t("dashboard.focus_areas.loading", "Analyzing your errors…")}
                </p>
            </DashboardCard>
        );
    }

    if (state === "empty") {
        return null;
    }

    const adaptiveHref = `/adaptive-lesson/${encodeURIComponent(state.targetSetId)}`;

    return (
        <DashboardCard data-testid="focus-areas-card">
            <DashboardCardTitle>
                {t("dashboard.card_focus_areas", "Focus areas")}
            </DashboardCardTitle>
            {(state.mastery.receptive > 0 || state.mastery.productive > 0) && (
                <p
                    className="muted focus-areas-mastery-split"
                    data-testid="focus-areas-mastery-split"
                >
                    {t(
                        "dashboard.focus_areas.mastery_split",
                        "Receptive: {receptive} · Productive: {productive}",
                    )
                        .replace("{receptive}", String(state.mastery.receptive))
                        .replace(
                            "{productive}",
                            String(state.mastery.productive),
                        )}
                </p>
            )}
            {state.hintAnswers > 0 && (
                <p
                    className="muted focus-areas-hint-answers"
                    data-testid="focus-areas-hint-answers"
                >
                    {t(
                        "dashboard.focus_areas.hint_answers",
                        "{n} answers with a hint",
                    ).replace("{n}", String(state.hintAnswers))}
                </p>
            )}
            {state.tags.length > 0 && (
                <p
                    className="muted focus-areas-tags"
                    data-testid="focus-areas-tags"
                >
                    {t(
                        "dashboard.focus_areas.subtitle",
                        "Your challenge areas:",
                    )}{" "}
                    {state.tags
                        .map((tag) => t(...TAG_I18N_KEYS[tag]))
                        .join(", ")}
                </p>
            )}
            <ul className="focus-areas-list flex list-none flex-col gap-2">
                {state.suggested.map((focus) => (
                    <li
                        key={focus.element_key}
                        className="focus-areas-item flex items-center gap-3"
                        data-testid={`focus-area-item-${focus.element_key}`}
                    >
                        <span className="focus-areas-key min-w-0 flex-1 truncate">
                            {state.labels.get(elementLabelKey(focus)) ||
                                focus.correct_answer ||
                                focus.element_key}
                        </span>
                        <span className="muted shrink-0 whitespace-nowrap text-sm">
                            {focus.error_count}{" "}
                            {t("dashboard.focus_areas.errors", "errors")}
                        </span>
                        <progress
                            className="focus-areas-progress w-24 shrink-0"
                            value={focus.correct_streak}
                            max={MASTERY_STREAK_TARGET}
                            aria-label={t(
                                "dashboard.focus_areas.mastery_progress",
                                "Mastery progress",
                            )}
                        />
                    </li>
                ))}
            </ul>
            <Button asChild>
                <Link to={adaptiveHref} data-testid="focus-areas-cta">
                    <Sparkles size={14} aria-hidden="true" />
                    {t(
                        "dashboard.focus_areas.cta",
                        "Start adaptive lesson",
                    )}
                </Link>
            </Button>
        </DashboardCard>
    );
}
