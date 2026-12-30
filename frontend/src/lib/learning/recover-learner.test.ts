import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readLearnerState, setUserId } from "./learnerState";
import { recoverLearnerBeforeStart } from "./recover-learner";

const HINT = { userId: "user-1", projectId: "project-1", language: "de" };

function usersPort(
  overrides: Partial<Parameters<typeof recoverLearnerBeforeStart>[0]> = {},
) {
  return {
    findMostRecent: vi.fn(async () => HINT),
    get: vi.fn(async () => ({ id: "user-1" })),
    ...overrides,
  };
}

describe("recoverLearnerBeforeStart (#4399)", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it.each([
    "/lesson/user-generated/set/01-lesson.json",
    "/review/set",
    "/adaptive-lesson/set",
    "/shuffle-lesson/set",
    "/endless-lesson/set",
    "/dashboard",
  ])("restores the learner before %s is shown", async (path) => {
    await recoverLearnerBeforeStart(usersPort(), path);
    expect(readLearnerState()).toEqual(HINT);
  });

  it.each(["/", "/onboarding"])(
    "leaves %s to its own recovery",
    async (path) => {
      const users = usersPort();
      await recoverLearnerBeforeStart(users, path);
      expect(users.findMostRecent).not.toHaveBeenCalled();
      expect(readLearnerState().userId).toBeNull();
    },
  );

  it("does not ask the storage when the learner is known", async () => {
    setUserId("known");
    const users = usersPort();
    await recoverLearnerBeforeStart(users, "/dashboard");
    expect(users.findMostRecent).not.toHaveBeenCalled();
    expect(readLearnerState().userId).toBe("known");
  });

  it("changes nothing on a new install", async () => {
    const users = usersPort({ findMostRecent: vi.fn(async () => null) });
    await recoverLearnerBeforeStart(users, "/dashboard");
    expect(readLearnerState().userId).toBeNull();
  });

  it("does not adopt a learner who no longer exists", async () => {
    const users = usersPort({
      get: vi.fn(async () => {
        throw new Error("404");
      }),
    });
    await recoverLearnerBeforeStart(users, "/dashboard");
    expect(readLearnerState().userId).toBeNull();
  });

  it("lets the app start when the storage fails", async () => {
    const users = usersPort({
      findMostRecent: vi.fn(async () => {
        throw new Error("offline");
      }),
    });
    await expect(
      recoverLearnerBeforeStart(users, "/dashboard"),
    ).resolves.toBeUndefined();
    expect(readLearnerState().userId).toBeNull();
  });

  it("lets the app start when the storage never answers", async () => {
    vi.useFakeTimers();
    const users = usersPort({
      findMostRecent: vi.fn(() => new Promise<null>(() => {})),
    });
    const done = vi.fn();
    void recoverLearnerBeforeStart(users, "/dashboard", 3000).then(done);
    await vi.advanceTimersByTimeAsync(2999);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalled();
  });
});
