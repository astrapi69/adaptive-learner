import { beforeEach, describe, expect, it, vi } from "vitest";

const { archiveRetired } = vi.hoisted(() => ({
  archiveRetired:
    vi.fn<
      (
        userId: string,
        setId: string,
        retiredIds: readonly string[],
      ) => Promise<{ archived: number }>
    >(),
}));

vi.mock("../../../storage", () => ({
  getStorage: () => ({ elementErrors: { archiveRetired } }),
}));

import { archiveDeclaredRetirements } from "./archive-declared-retirements";

describe("archiveDeclaredRetirements (#2188, #4145)", () => {
  beforeEach(() => {
    archiveRetired.mockReset();
  });

  it("archives the learner's rows of the declared ids and returns the count", async () => {
    archiveRetired.mockResolvedValue({ archived: 3 });

    await expect(
      archiveDeclaredRetirements("u1", "fr-a1", ["x7", "y2"]),
    ).resolves.toBe(3);
    expect(archiveRetired).toHaveBeenCalledWith("u1", "fr-a1", ["x7", "y2"]);
  });

  it("asks the storage nothing when the version declares no retirement", async () => {
    await expect(archiveDeclaredRetirements("u1", "fr-a1", [])).resolves.toBe(
      0,
    );
    expect(archiveRetired).not.toHaveBeenCalled();
  });

  it("archives nothing and reports 0 when the storage fails, so the next download retries", async () => {
    archiveRetired.mockRejectedValue(new Error("quota"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(
      archiveDeclaredRetirements("u1", "fr-a1", ["x7"]),
    ).resolves.toBe(0);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
