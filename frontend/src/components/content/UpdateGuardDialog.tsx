/**
 * The question before a set download that would cost progress (#2128): what
 * the new version changes, what can be carried over (#2308), and the
 * learner's decision. Shared by every place that downloads a set (#4336).
 *
 * @example
 * <UpdateGuardDialog
 *   title={entry.title}
 *   held={held}
 *   onConfirm={(carryOver) => void confirm(carryOver)}
 *   onCancel={dismiss}
 * />
 */

import { useState } from "react";

import type { HeldSetDownload } from "../../application/content";
import { useI18n } from "../../hooks/ui/useI18n";
import ConfirmDialog from "../../shared/feedback/ConfirmDialog";
import UpdateGuardPlanPanel from "./UpdateGuardPlanPanel";

export interface UpdateGuardDialogProps {
  /** The set's title as the learner knows it. */
  title: string;
  /** What is held; ``null`` closes the dialog. */
  held: Pick<HeldSetDownload, "impact" | "plan"> | null;
  /** The learner takes the new version; ``carryOver`` is their choice. */
  onConfirm: (carryOver: boolean) => void;
  /** The learner keeps what they have. */
  onCancel: () => void;
}

export default function UpdateGuardDialog({
  title,
  held,
  onConfirm,
  onCancel,
}: UpdateGuardDialogProps) {
  const { t } = useI18n();
  const [carryOver, setCarryOver] = useState(true);
  const message = t(
    "content.update_guard.message",
    'Updating "{title}" changes content you are already learning. {cards} review card(s) and {lessons} lesson(s) with saved progress no longer match this new version and would be reset. Your completed lessons stay; only the changed review items are affected.',
  )
    .replace("{title}", () => title)
    .replace("{cards}", String(held?.impact.lostCards.length ?? 0))
    .replace("{lessons}", String(held?.impact.lostLessons.length ?? 0));

  return (
    <ConfirmDialog
      open={held !== null}
      title={t(
        "content.update_guard.title",
        "Update may reset some review progress",
      )}
      message={held ? message : ""}
      confirmLabel={t("content.update_guard.confirm", "Update anyway")}
      cancelLabel={t("content.update_guard.cancel", "Keep current version")}
      onConfirm={() => onConfirm(carryOver)}
      onCancel={onCancel}
    >
      {/* #2308 — the proposed re-keying, shown as a proposal. The checkbox
          is the decision; nothing is applied without confirming here. */}
      {held ? (
        <UpdateGuardPlanPanel
          plan={held.plan}
          carryOver={carryOver}
          onCarryOverChange={setCarryOver}
        />
      ) : null}
    </ConfirmDialog>
  );
}
