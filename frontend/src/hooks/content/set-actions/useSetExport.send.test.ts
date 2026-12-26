/**
 * #4249 - "Send" hands the set ZIP to the share sheet; a cancel there is
 * the user's choice and says nothing. A browser that does not share ZIP
 * files gets the set as a ``.txt`` (#4276).
 */

import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContentSetEntry } from "../../../storage/types";

const notifySuccess = vi.fn();
const shareFileOrDownload = vi.fn();
const triggerDownload = vi.fn();
let zipShareable = true;
vi.mock("../../../utils/notify", () => ({
  notify: {
    error: vi.fn(),
    success: (...args: unknown[]) => notifySuccess(...args),
  },
}));
vi.mock("../../ui/useI18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock("./set-entry", () => ({
  fetchSetLessons: vi.fn(async () => [{ id: "l1", title: "L1", sections: [] }]),
}));
vi.mock("../../../lib/content/lesson/lesson-export", async (orig) => ({
  ...(await orig<typeof import("../../../lib/content/lesson/lesson-export")>()),
  buildContentSetZip: vi.fn(
    async () => new Blob(["zip"], { type: "application/zip" }),
  ),
  triggerDownload: (...args: unknown[]) => triggerDownload(...args),
}));
vi.mock("../../../lib/share", () => ({
  shareFileOrDownload: (...args: unknown[]) => shareFileOrDownload(...args),
  sharesZipFiles: () => zipShareable,
}));

import { MAX_IMPORT_FILE_SIZE } from "../../../lib/content/lesson/fork/lesson-import";
import { fetchSetLessons } from "./set-entry";
import { useSetExport } from "./useSetExport";

const entry = { id: "s1", title: "Mein Set" } as unknown as ContentSetEntry;

describe("useSetExport handleSendSet (#4249)", () => {
  beforeEach(() => {
    notifySuccess.mockClear();
    shareFileOrDownload.mockReset();
    triggerDownload.mockClear();
    zipShareable = true;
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

  it("shares a .txt where the browser does not share ZIP files", async () => {
    zipShareable = false;
    shareFileOrDownload.mockResolvedValue("shared");
    const { result } = renderHook(() => useSetExport());
    await result.current.handleSendSet(entry);
    const [blob, filename] = shareFileOrDownload.mock.calls[0] as [
      Blob,
      string,
    ];
    expect(filename).toBe("mein-set-set.txt");
    expect(blob.type).toBe("text/plain");
    expect(triggerDownload).not.toHaveBeenCalled();
  });

  it("still downloads the ZIP when sharing the .txt fails", async () => {
    zipShareable = false;
    shareFileOrDownload.mockImplementation(
      async (blob, filename, _title, deps) => {
        await deps.download(blob, filename);
        return "downloaded";
      },
    );
    const { result } = renderHook(() => useSetExport());
    await result.current.handleSendSet(entry);
    expect(triggerDownload).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: "application/zip" }),
      "mein-set-set.zip",
    );
  });

  it("does not send a .txt the import would refuse as too large", async () => {
    zipShareable = false;
    vi.mocked(fetchSetLessons).mockResolvedValueOnce([
      { id: "l1", title: "x".repeat(MAX_IMPORT_FILE_SIZE) },
    ] as never);
    shareFileOrDownload.mockResolvedValue("downloaded");
    const { result } = renderHook(() => useSetExport());
    await result.current.handleSendSet(entry);
    expect(shareFileOrDownload.mock.calls[0][1]).toBe("mein-set-set.zip");
  });
});
