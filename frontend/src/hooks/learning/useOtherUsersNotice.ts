/**
 * #3790 — Notice where the learner looks for progress.
 *
 * The backup (and every user-scoped view) deliberately carries only the
 * current user. When another identity has stored rows on this device,
 * the learner will not see them here — a backup-time notice is too late,
 * so we surface it in the views (dashboard, set view, statistics).
 *
 * Returns the ids of every other user on this device; empty when this
 * device holds only the current user.
 */

import {useCallback, useState, useEffect} from "react";

import {getDb} from "../../storage/dexie/db";
import {otherUserIdsOnDevice} from "../../storage/backup/backup-scope";

export function useOtherUsersNotice(currentUserId: string): string[] {
    const [others, setOthers] = useState<string[]>([]);

    const load = useCallback(async () => {
        if (!currentUserId) {
            setOthers([]);
            return;
        }
        const db = getDb();
        const ids = await otherUserIdsOnDevice(db, currentUserId);
        setOthers(ids);
    }, [currentUserId]);

    useEffect(() => {
        void load();
    }, [load]);

    return others;
}
