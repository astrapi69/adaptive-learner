/**
 * Archive the learner's rows of the exercises a set's author declared retired
 * (#2188, the manifest's ``retired_ids``), once the version that declares
 * them is downloaded. The history is kept; the rows leave review scheduling.
 *
 * One helper for every path that downloads a set: the set card, the
 * repository sync and the backup restore (#4145).
 *
 * Best effort: a failure archives nothing and reports 0. The archival is
 * idempotent, so the next download or sync retries it.
 *
 * @example
 * const archived = await archiveDeclaredRetirements(userId, setId, assessment.retiredIds);
 */

import { getStorage } from "../../../storage";

/**
 * @param userId - The learner whose rows are archived.
 * @param setId - The downloaded set.
 * @param retiredIds - The ids its incoming manifest declares retired.
 * @returns How many rows were archived.
 */
export async function archiveDeclaredRetirements(
  userId: string,
  setId: string,
  retiredIds: readonly string[],
): Promise<number> {
  if (retiredIds.length === 0) return 0;
  try {
    const { archived } = await getStorage().elementErrors.archiveRetired(
      userId,
      setId,
      retiredIds,
    );
    return archived;
  } catch (err) {
    console.warn(
      `[Content] ${setId}: the retired exercises stay unarchived until the next download.`,
      err,
    );
    return 0;
  }
}
