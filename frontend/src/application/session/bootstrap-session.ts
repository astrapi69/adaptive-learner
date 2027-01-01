/**
 * Open a learning session by resuming an existing one or starting a new one
 * (#4233).
 *
 * The Session hook keeps its route guards, React state and error presentation.
 * This use case owns which session storage operation serves each request.
 *
 * @example
 * await bootstrapSession(
 *   {mode: "resume", sessionId},
 *   {session: getStorage().session},
 * );
 */

import type { ISessionNamespace } from "../../storage/types/core/session";

type BootstrapSessionRequest =
  | { mode: "resume"; sessionId: string }
  | {
      mode: "start";
      body: Parameters<ISessionNamespace["start"]>[0];
    };

interface BootstrapSessionPorts {
  session: Pick<ISessionNamespace, "get" | "start">;
}

/**
 * Resume the requested session or start one with the supplied storage body.
 *
 * @throws If the selected storage operation fails.
 */
export async function bootstrapSession(
  request: BootstrapSessionRequest,
  ports: BootstrapSessionPorts,
): Promise<Awaited<ReturnType<ISessionNamespace["get"]>>> {
  if (request.mode === "resume") {
    return ports.session.get(request.sessionId);
  }

  const started = await ports.session.start(request.body);
  return started.session;
}
