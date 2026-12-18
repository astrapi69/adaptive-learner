/**
 * #3790 — Visible notice where the learner looks for progress.
 *
 * The backup (and every user-scoped view) deliberately carries only the
 * current user. When another identity has stored rows on this device,
 * the learner will not see them here. A backup-time notice is too late,
 * so the notice lives in the views (dashboard, set view, statistics).
 */

interface OtherUsersNoticeProps {
    otherUserIds: string[];
}

export default function OtherUsersNotice({
    otherUserIds,
}: OtherUsersNoticeProps) {
    if (otherUserIds.length === 0) return null;
    const n = otherUserIds.length;

    return (
        <section
            className="rounded-lg border border-border bg-accent p-4"
            data-testid="other-users-progress-notice"
            role="status"
            aria-label="Progress under other user IDs on this device"
        >
            <h3 className="text-sm font-semibold text-fg-primary mb-1 mt-2">
                Progress under further user IDs on this device
            </h3>
            <p className="text-sm text-fg-muted mb-3">
                This device stores learning progress under {n} other user IDs.
                This view (and the backup) shows only the currently signed-in user.
                Progress under the other IDs is missing here — not in the backup,
                not in the statistics.
            </p>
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
