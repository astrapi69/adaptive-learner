/**
 * #4249 - "Send" hands the set ZIP to the share sheet; a cancel there is
 * the user's choice and says nothing.
 */

import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContentSetEntry } from "../../../storage/types";

const notifySuccess = vi.fn();
const shareFileOrDownload = vi.fn();
vi.mock("../../../utils/notify", () => ({
  notify: { error: vi.fn(), success: (...args: unknown[]) => notifySuccess(...args) },
}));
vi.mock("../../ui/useI18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock("./set-entry", () => ({
  fetchSetLessons: vi.fn(async () => [{ id: "l1", title: "L1", sections: [] }]),
}));
vi.mock("../../../lib/content/lesson/lesson-export", async (orig) => ({
  ...(await orig<typeof import("../../../lib/content/lesson/lesson-export")>()),
  buildContentSetZip: vi.fn(async () => new Blob(["zip"], { type: "application/zip" })),
}));
vi.mock("../../../lib/share", () => ({
  shareFileOrDownload: (...args: unknown[]) => shareFileOrDownload(...args),
}));

import { useSetExport } from "./useSetExport";

const entry = { id: "s1", title: "Mein Set" } as unknown as ContentSetEntry;

describe("useSetExport handleSendSet (#4249)", () => {
  beforeEach(() => {
    notifySuccess.mockClear();
    shareFileOrDownload.mockReset();
  });

  it("shares the set ZIP under its export file name", async () => {
    shareFileOrDownload.mockResolvedValue("shared");
    const { result } = renderHook(() => useSetExport());
    await result.current.handleSendSet(entry);
    expect(shareFileOrDownload).toHaveBeenCalledWith(
      expect.any(Blob),
      "mein-set-set.zip",
      "Mein Set",
      expect.objectContaining({ download: expect.any(Function) }),
    );
    expect(notifySuccess).toHaveBeenCalledOnce();
  });

  it.each([
    ["downloaded", 1],
    ["cancelled", 0],
  ] as const)("after %s it confirms %i time(s)", async (outcome, times) => {
    shareFileOrDownload.mockResolvedValue(outcome);
    const { result } = renderHook(() => useSetExport());
    await result.current.handleSendSet(entry);
    expect(notifySuccess).toHaveBeenCalledTimes(times);
  });
});
