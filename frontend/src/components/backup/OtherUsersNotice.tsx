/**
 * #3790: visible notice where the learner looks for progress.
 *
 * The backup (and every user-scoped view) deliberately carries only the
 * current user. When another identity has stored rows on this device,
 * the learner will not see them here. A backup-time notice is too late,
 * so the notice lives in the views (dashboard, set view, statistics).
 *
 * Its words come from the catalog (`backup.other_users_notice.*`, #4171),
 * with `body_one` for exactly one other ID.
 */

import {useI18n} from "../../hooks/ui/useI18n";

interface OtherUsersNoticeProps {
    otherUserIds: string[];
}

export default function OtherUsersNotice({
    otherUserIds,
}: OtherUsersNoticeProps) {
    const {t} = useI18n();
    if (otherUserIds.length === 0) return null;
    const n = otherUserIds.length;
    const heading = t(
        "backup.other_users_notice.heading",
        "Progress under other user IDs on this device",
    );
    const body =
        n === 1
            ? t(
                  "backup.other_users_notice.body_one",
                  "This device stores learning progress under one other user ID. This view and the backup show only the current user, so that progress is missing here, in the backup and in the statistics.",
              )
            : t(
                  "backup.other_users_notice.body",
                  "This device stores learning progress under {n} other user IDs. This view and the backup show only the current user, so that progress is missing here, in the backup and in the statistics.",
              ).replace("{n}", String(n));

    return (
        <section
            className="rounded-lg border border-border bg-bg-surface p-4"
            data-testid="other-users-progress-notice"
            role="status"
            aria-label={heading}
        >
            <h3 className="text-sm font-semibold text-fg-primary mb-1 mt-2">
                {heading}
            </h3>
            <p className="text-sm text-fg-muted mb-3">{body}</p>
            <ul className="text-xs text-fg-muted list-disc pl-4 space-y-1">
                {otherUserIds.map((id) => (
                    <li key={id} data-testid={`other-user-id-${id}`}>
                        {id}
                    </li>
                ))}
            </ul>
        </section>
    );
}
