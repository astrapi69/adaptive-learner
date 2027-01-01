import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ISessionNamespace } from "../../storage/types/core/session";
import { bootstrapSession } from "./bootstrap-session";

const SESSION = { id: "session-1" } as Awaited<
  ReturnType<ISessionNamespace["get"]>
>;
const START_BODY: Parameters<ISessionNamespace["start"]>[0] = {
  project_id: "project-1",
  lang: "en",
  method: "deductive",
};

const start = vi.fn<ISessionNamespace["start"]>();
const get = vi.fn<ISessionNamespace["get"]>();
const ports = { session: { start, get } };

beforeEach(() => {
  start.mockReset().mockResolvedValue({
    session: SESSION,
  } as Awaited<ReturnType<ISessionNamespace["start"]>>);
  get.mockReset().mockResolvedValue(SESSION);
});

describe("bootstrapSession (#4233)", () => {
  it("starts a session and returns the session from the start result", async () => {
    await expect(
      bootstrapSession({ mode: "start", body: START_BODY }, ports),
    ).resolves.toBe(SESSION);

    expect(start).toHaveBeenCalledWith(START_BODY);
    expect(get).not.toHaveBeenCalled();
  });

  it("resumes the requested session without starting a new one", async () => {
    await expect(
      bootstrapSession({ mode: "resume", sessionId: SESSION.id }, ports),
    ).resolves.toBe(SESSION);

    expect(get).toHaveBeenCalledWith(SESSION.id);
    expect(start).not.toHaveBeenCalled();
  });

  it("passes through a failure to start a session", async () => {
    const failure = new Error("start failed");
    start.mockRejectedValue(failure);

    await expect(
      bootstrapSession({ mode: "start", body: START_BODY }, ports),
    ).rejects.toBe(failure);

    expect(get).not.toHaveBeenCalled();
  });

  it("passes through a failure to resume a session", async () => {
    const failure = new Error("resume failed");
    get.mockRejectedValue(failure);

    await expect(
      bootstrapSession({ mode: "resume", sessionId: SESSION.id }, ports),
    ).rejects.toBe(failure);

    expect(start).not.toHaveBeenCalled();
  });
});
