/**
 * Finish a learning session by saving its rating and then ending it (#4233).
 *
 * The calling screen owns dialog state, feedback and navigation. This use
 * case owns the storage-call order so another driver can reuse the action.
 *
 * @example
 * await rateAndEndSession(sessionId, rating, {session: getStorage().session});
 */

import type { ISessionNamespace } from "../../storage/types/core/session";

/** The rating body accepted by the storage session port. */
export type SessionRatingInput = Parameters<ISessionNamespace["rate"]>[1];

/** Storage operations needed to finish a session. */
export interface RateAndEndSessionPorts {
  session: Pick<ISessionNamespace, "rate" | "end">;
}

/**
 * Save the rating before ending the session.
 *
 * @throws If rating or ending fails; the caller handles the error.
 */
export async function rateAndEndSession(
  sessionId: string,
  rating: SessionRatingInput,
  ports: RateAndEndSessionPorts,
): Promise<void> {
  await ports.session.rate(sessionId, rating);
  await ports.session.end(sessionId);
}
