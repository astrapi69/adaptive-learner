/**
 * Settings > Gamification section (Phase 29D / v1.16.0).
 *
 * Controls:
 *   - XP notifications toggle (localStorage, presentation-only)
 *   - Badge notifications toggle (localStorage)
 *   - "View all badges" (opens the badge gallery)
 *   - Weekend mode toggle (persisted in ``user_streaks``)
 *   - Daily goal in minutes (5..600, localStorage) with today's ring (#3851)
 *   - Daily plan switch (localStorage, off by default, #3852), and while it
 *     is on the plan's share of new material (automatic or 25/50/75 %)
 *   - Reset XP/badges/streak (destructive, double confirm)
 *
 * The weekend-mode toggle is the only control that round-trips
 * to the backend; everything else is client-local because the
 * preferences only gate which toasts render, which goal the
 * dashboard measures against and whether it shows the daily plan.
 */

import {useEffect, useState} from "react";

import {Button} from "@/components/ui/button";
import {useI18n} from "../../../../hooks/ui/useI18n";
import FormHint from "../../../../shared/forms/FormHint";
import {SettingsSection} from "../../SettingsSection";
import {
    DAILY_PLAN_NEW_SHARES,
    readGamificationPrefs,
    setBadgeNotifications,
    setDailyGoalMinutes,
    setDailyPlanEnabled,
    setDailyPlanNewShare,
    setXpNotifications,
} from "../../../../lib/gamification/gamificationPref";
import {readLearnerState} from "../../../../lib/learning/learnerState";
import {getStorage} from "../../../../storage";
import ProgressRing from "../../../../shared/data-display/ProgressRing";
import type {BadgeWithProgress} from "../../../../storage/types";
import {notify} from "../../../../utils/notify";
import BadgeGallery from "../../../badges/BadgeGallery";

export default function GamificationSettingsSection() {
    const {t} = useI18n();
    const [prefs, setPrefs] = useState(() => readGamificationPrefs());
    const [weekendMode, setWeekendMode] = useState(false);
    const [loadingStreak, setLoadingStreak] = useState(true);
    const [confirmCount, setConfirmCount] = useState(0);
    const [resetting, setResetting] = useState(false);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [badges, setBadges] = useState<BadgeWithProgress[] | null>(null);
    const [todayMinutes, setTodayMinutes] = useState(0);
    const [loadingToday, setLoadingToday] = useState(false);
    const userId = readLearnerState().userId;

    const handleOpenGallery = async () => {
        setGalleryOpen(true);
        if (badges === null && userId) {
            try {
                setBadges(await getStorage().gamification.listBadges(userId));
            } catch {
                /* non-fatal; the gallery shows an empty grid */
                setBadges([]);
            }
        }
    };

    useEffect(() => {
        let cancelled = false;
        if (!userId) {
            setLoadingStreak(false);
            setLoadingToday(false);
            return;
        }
        getStorage()
            .gamification.getStreak(userId)
            .then((s) => {
                if (cancelled) return;
                setWeekendMode(s.weekend_mode);
            })
            .catch(() => {
                /* non-fatal; default OFF */
            })
            .finally(() => {
                if (!cancelled) setLoadingStreak(false);
            });

        // Load today's lesson time for the daily goal progress ring.
        getStorage()
            .lessonProgress.list(userId)
            .then((rows) => {
                if (cancelled) return;
                const today = new Date().toISOString().slice(0, 10);
                const todaySeconds = rows
                    .filter((r) => r.updated_at.startsWith(today))
                    .reduce((sum, r) => sum + (r.time_spent_seconds ?? 0), 0);
                setTodayMinutes(Math.round(todaySeconds / 60));
            })
            .catch(() => {
                /* non-fatal; default 0 */
            })
            .finally(() => {
                if (!cancelled) setLoadingToday(false);
            });
        return () => {
            cancelled = true;
        };
    }, [userId]);

    const handleXpToggle = (enabled: boolean) => {
        setPrefs((p) => ({...p, xpNotifications: enabled}));
        setXpNotifications(enabled);
    };
    const handleBadgeToggle = (enabled: boolean) => {
        setPrefs((p) => ({...p, badgeNotifications: enabled}));
        setBadgeNotifications(enabled);
    };
    const handleGoalChange = (value: number) => {
        setPrefs((p) => ({...p, dailyGoalMinutes: value}));
        setDailyGoalMinutes(value);
    };
    const handleDailyPlanToggle = (enabled: boolean) => {
        setPrefs((p) => ({...p, dailyPlanEnabled: enabled}));
        setDailyPlanEnabled(enabled);
    };
    const handleNewShareChange = (raw: string) => {
        const share = DAILY_PLAN_NEW_SHARES.find((s) => String(s) === raw) ?? null;
        setPrefs((p) => ({...p, dailyPlanNewShare: share}));
        setDailyPlanNewShare(share);
    };
    const handleWeekendToggle = async (enabled: boolean) => {
        if (!userId) return;
        try {
            const next = await getStorage().gamification.setWeekendMode(
                userId,
                enabled,
            );
            setWeekendMode(next.weekend_mode);
        } catch {
            notify.error(
                t(
                    "gamification.weekend_mode_save_failed",
                    "Could not save the weekend-mode setting.",
                ),
            );
        }
    };

    const handleResetClick = async () => {
        if (!userId) return;
        if (confirmCount < 2) {
            setConfirmCount(confirmCount + 1);
            return;
        }
        setResetting(true);
        try {
            const counts = await getStorage().gamification.resetProgress(userId);
            notify.success(
                t(
                    "gamification.reset_done",
                    "Progress reset: {xp} XP, {badges} badges, {streak} streaks.",
                )
                    .replace("{xp}", String(counts.xp_deleted))
                    .replace("{badges}", String(counts.badges_deleted))
                    .replace("{streak}", String(counts.streak_deleted)),
            );
            setConfirmCount(0);
        } catch {
            notify.error(
                t(
                    "gamification.reset_failed",
                    "Could not reset progress.",
                ),
            );
        } finally {
            setResetting(false);
        }
    };

    return (
        <SettingsSection
            title={t("settings.section_gamification", "Gamification")}
            testid="settings-section-gamification"
        >
            <label className="flex items-center justify-between gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t(
                            "settings.xp_notifications",
                            "Show XP notifications",
                        )}
                    </span>
                    <FormHint as="span">
                        {t(
                            "settings.xp_notifications_help",
                            "Floating ‘+50 XP’ animation when you earn XP.",
                        )}
                    </FormHint>
                </span>
                <input
                    type="checkbox"
                    className="m-0 size-4 flex-none p-0"
                    data-testid="settings-xp-notifications-toggle"
                    checked={prefs.xpNotifications}
                    onChange={(e) => handleXpToggle(e.target.checked)}
                />
            </label>

            <label className="flex items-center justify-between gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t(
                            "settings.badge_notifications",
                            "Show badge notifications",
                        )}
                    </span>
                    <FormHint as="span">
                        {t(
                            "settings.badge_notifications_help",
                            "Toast when a new badge is earned.",
                        )}
                    </FormHint>
                </span>
                <input
                    type="checkbox"
                    className="m-0 size-4 flex-none p-0"
                    data-testid="settings-badge-notifications-toggle"
                    checked={prefs.badgeNotifications}
                    onChange={(e) => handleBadgeToggle(e.target.checked)}
                />
            </label>

            <div className="flex flex-col gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t("gamification.gallery.title", "Badges")}
                    </span>
                </span>
                <Button
                    type="button"
                    variant="secondary"
                    data-testid="settings-view-all-badges"
                    onClick={handleOpenGallery}
                >
                    {t("gamification.gallery.view_all", "View all badges")}
                </Button>
            </div>

            <BadgeGallery
                open={galleryOpen}
                onClose={() => setGalleryOpen(false)}
                badges={badges}
            />

            <label className="flex items-center justify-between gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t("gamification.weekend_mode", "Weekend mode")}
                    </span>
                    <FormHint as="span">
                        {t(
                            "gamification.weekend_mode_help",
                            "Weekends don't count toward streak gaps.",
                        )}
                    </FormHint>
                </span>
                <input
                    type="checkbox"
                    className="m-0 size-4 flex-none p-0"
                    data-testid="settings-weekend-mode-toggle"
                    checked={weekendMode}
                    disabled={loadingStreak || !userId}
                    onChange={(e) => handleWeekendToggle(e.target.checked)}
                />
            </label>

            <div className="flex flex-col gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-semibold">
                        {t("settings.daily_goal_minutes", "Daily learning goal")}
                    </span>
                    <FormHint as="span">
                        {t(
                            "settings.daily_goal_minutes_help",
                            "Minutes per day. The ring shows today's progress.",
                        )}
                    </FormHint>
                </span>
                <div className="flex items-center gap-4">
                    <input
                        type="number"
                        min={5}
                        max={600}
                        data-testid="settings-daily-goal-minutes-input"
                        value={prefs.dailyGoalMinutes}
                        onChange={(e) =>
                            handleGoalChange(
                                Number.parseInt(e.target.value, 10),
                            )
                        }
                    />
                    <span className="text-[0.875rem] text-fg-muted">
                        {t("settings.minutes", "{n} minutes").replace(
                            "{n}",
                            String(prefs.dailyGoalMinutes),
                        )}
                    </span>
                    {!loadingToday && userId ? (
                        <ProgressRing
                            value={todayMinutes}
                            max={prefs.dailyGoalMinutes}
                            size={48}
                            strokeWidth={5}
                            ariaLabel={
                                t(
                                    "settings.daily_goal_progress",
                                    "Daily goal progress: {n} of {m} minutes",
                                )
                                    .replace("{n}", String(todayMinutes))
                                    .replace(
                                        "{m}",
                                        String(prefs.dailyGoalMinutes),
                                    )
                            }
                            testId="daily-goal-progress-ring"
                        >
                            {Math.min(
                                100,
                                Math.round(
                                    (todayMinutes /
                                        prefs.dailyGoalMinutes) *
                                        100,
                                ),
                            )}%
                        </ProgressRing>
                    ) : null}
                </div>
            </div>

            <label className="flex items-center justify-between gap-2">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t("settings.daily_plan_enabled", "Daily plan on the dashboard")}
                    </span>
                    <FormHint as="span">
                        {t(
                            "settings.daily_plan_enabled_help",
                            "Packs lessons and reviews into your daily goal. When it is off, you choose freely what to learn.",
                        )}
                    </FormHint>
                </span>
                <input
                    type="checkbox"
                    className="m-0 size-4 flex-none p-0"
                    data-testid="settings-daily-plan-toggle"
                    checked={prefs.dailyPlanEnabled}
                    onChange={(e) => handleDailyPlanToggle(e.target.checked)}
                />
            </label>

            {prefs.dailyPlanEnabled && (
                <label className="flex flex-col gap-2">
                    <span className="flex flex-col gap-0.5">
                        <span className="text-[0.95rem] font-medium">
                            {t("settings.daily_plan_new_share", "New material in the plan")}
                        </span>
                        <FormHint as="span">
                            {t(
                                "settings.daily_plan_new_share_help",
                                "How much of your daily goal goes to new lessons; the rest goes to reviews. Time one part does not use goes to the other.",
                            )}
                        </FormHint>
                    </span>
                    <select
                        data-testid="settings-daily-plan-new-share"
                        value={prefs.dailyPlanNewShare === null ? "auto" : String(prefs.dailyPlanNewShare)}
                        onChange={(e) => handleNewShareChange(e.target.value)}
                    >
                        <option value="auto">
                            {t("settings.daily_plan_new_share_auto", "Automatic: shortest items first")}
                        </option>
                        {DAILY_PLAN_NEW_SHARES.map((share) => (
                            <option key={share} value={String(share)}>
                                {t("settings.daily_plan_new_share_option", "{n}% new material").replace(
                                    "{n}",
                                    String(share),
                                )}
                            </option>
                        ))}
                    </select>
                </label>
            )}

            <div className="flex flex-col items-stretch gap-1">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[0.95rem] font-medium">
                        {t("settings.reset_progress", "Reset progress")}
                    </span>
                    <FormHint as="span">
                        {t(
                            "settings.reset_progress_help",
                            "Permanently delete XP, badges, and streak. Cannot be undone.",
                        )}
                    </FormHint>
                </span>
                <Button
                    type="button"
                    variant={confirmCount === 0 ? "secondary" : "destructive"}
                    data-testid="settings-reset-progress-button"
                    data-confirm-count={confirmCount}
                    disabled={resetting || !userId}
                    onClick={handleResetClick}
                >
                    {confirmCount === 0
                        ? t("settings.reset_progress", "Reset progress")
                        : confirmCount === 1
                          ? t(
                                "settings.reset_confirm_first",
                                "Click again to confirm",
                            )
                          : t(
                                "settings.reset_confirm_second",
                                "Click once more to delete forever",
                            )}
                </Button>
            </div>
        </SettingsSection>
    );
}
