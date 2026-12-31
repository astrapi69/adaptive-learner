import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SessionRatingBody } from "../../api/request-types";
import type { ISessionNamespace } from "../../storage/types/core/session";
import { rateAndEndSession } from "./rate-and-end-session";

const SESSION_ID = "session-1";
const RATING: SessionRatingBody = {
  understanding: 4,
  stress: 2,
  method_fit: 5,
  notes: null,
};

const rate = vi.fn<ISessionNamespace["rate"]>();
const end = vi.fn<ISessionNamespace["end"]>();

const ports = {
  session: { rate, end },
};

beforeEach(() => {
  rate
    .mockReset()
    .mockResolvedValue({} as Awaited<ReturnType<ISessionNamespace["rate"]>>);
  end
    .mockReset()
    .mockResolvedValue({} as Awaited<ReturnType<ISessionNamespace["end"]>>);
});

describe("rateAndEndSession (#4233)", () => {
  it("saves the rating before ending the session", async () => {
    const calls: string[] = [];
    rate.mockImplementation(async () => {
      calls.push("rate");
      return {} as Awaited<ReturnType<ISessionNamespace["rate"]>>;
    });
    end.mockImplementation(async () => {
      calls.push("end");
      return {} as Awaited<ReturnType<ISessionNamespace["end"]>>;
    });

    await rateAndEndSession(SESSION_ID, RATING, ports);

    expect(calls).toEqual(["rate", "end"]);
    expect(rate).toHaveBeenCalledWith(SESSION_ID, RATING);
    expect(end).toHaveBeenCalledWith(SESSION_ID);
  });

  it("does not end the session if saving the rating fails", async () => {
    const failure = new Error("rating failed");
    rate.mockRejectedValue(failure);

    await expect(rateAndEndSession(SESSION_ID, RATING, ports)).rejects.toBe(
      failure,
    );

    expect(end).not.toHaveBeenCalled();
  });

  it("passes through a failure to end after the rating was saved", async () => {
    const failure = new Error("ending failed");
    end.mockRejectedValue(failure);

    await expect(rateAndEndSession(SESSION_ID, RATING, ports)).rejects.toBe(
      failure,
    );

    expect(rate).toHaveBeenCalledOnce();
    expect(end).toHaveBeenCalledOnce();
  });
});
