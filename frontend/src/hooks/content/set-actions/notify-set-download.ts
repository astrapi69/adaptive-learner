/**
 * The notices after a set download that touched the learner's progress:
 * retired exercises whose rows were archived (#2188), and what became of the
 * carry-over the learner agreed to (#2308).
 *
 * @example
 * notifySetDownload(t, { archived: 2, carried: 5 });
 */

import type { CarryOverResult } from "../../../application/content";
import { notify } from "../../../utils/notify";

type Translate = (key: string, fallback: string) => string;

export function notifySetDownload(
  t: Translate,
  { archived, carried = null }: { archived: number; carried?: CarryOverResult },
): void {
  if (archived > 0) {
    notify.info(
      t(
        "content.update_guard.retired_archived",
        "{count} exercises were retired by the author; the related progress is archived.",
      ).replace("{count}", String(archived)),
    );
  }
  if (carried === "failed") {
    notify.error(
      t(
        "content.update_guard.carry_over_failed",
        "The update was applied, but the progress could not be carried over.",
      ),
    );
  } else if (carried !== null) {
    notify.success(
      `${t("content.update_guard.carried_over", "Progress carried over.")} (${carried})`,
    );
  }
}
