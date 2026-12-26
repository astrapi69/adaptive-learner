/**
 * Tests for handing a file to the system share sheet (#4249).
 */
import { describe, expect, it, vi } from "vitest";

import {
  canShareFiles,
  shareFileOrDownload,
  sharesZipFiles,
  type ShareNavigator,
} from "./share-file";

function blob(): Blob {
  return new Blob(["{}"], { type: "application/zip" });
}

function nav(over: Partial<ShareNavigator> = {}): ShareNavigator {
  return {
    canShare: vi.fn(() => true),
    share: vi.fn(async () => undefined),
    ...over,
  };
}

describe("canShareFiles", () => {
  it("is true when the browser can share a file", () => {
    expect(canShareFiles(nav())).toBe(true);
  });

  it.each([
    ["no navigator", undefined],
    ["no share", { canShare: (): boolean => true }],
    ["no canShare", { share: async (): Promise<void> => undefined }],
    [
      "files refused",
      {
        canShare: (): boolean => false,
        share: async (): Promise<void> => undefined,
      },
    ],
  ] as Array<[string, ShareNavigator | undefined]>)(
    "is false with %s",
    (_case, value) => {
      expect(canShareFiles(value)).toBe(false);
    },
  );

  it("is false when canShare throws", () => {
    expect(
      canShareFiles(
        nav({
          canShare: () => {
            throw new TypeError("bad");
          },
        }),
      ),
    ).toBe(false);
  });
});

describe("sharesZipFiles (#4276)", () => {
  const CHROME = "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0";
  it.each([
    [
      "Safari on an iPhone",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      true,
    ],
    [
      "the installed app on an iPhone",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
      true,
    ],
    [
      "Chrome on an iPhone (WebKit)",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1",
      true,
    ],
    [
      "Chrome and Brave on Android",
      `Mozilla/5.0 (Linux; Android 10; K) ${CHROME} Mobile Safari/537.36`,
      false,
    ],
    [
      "Samsung Internet",
      `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`,
      false,
    ],
    [
      "Edge on a desktop",
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME} Safari/537.36 Edg/140.0.0.0`,
      false,
    ],
    [
      "Firefox on Android",
      "Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0",
      false,
    ],
    ["an unknown browser", "", false],
  ])("%s", (_browser, userAgent, expected) => {
    expect(sharesZipFiles(userAgent)).toBe(expected);
  });
});

describe("shareFileOrDownload", () => {
  it("hands the named file to the share sheet", async () => {
    const n = nav();
    const download = vi.fn();
    const outcome = await shareFileOrDownload(
      blob(),
      "mein-set-set.zip",
      "Mein Set",
      { nav: n, download },
    );
    expect(outcome).toBe("shared");
    const data = (n.share as ReturnType<typeof vi.fn>).mock
      .calls[0][0] as ShareData;
    expect(data.title).toBe("Mein Set");
    expect(data.files?.[0].name).toBe("mein-set-set.zip");
    expect(data.files?.[0].type).toBe("application/zip");
    expect(download).not.toHaveBeenCalled();
  });

  it("reports a cancel and does not download", async () => {
    const download = vi.fn();
    const n = nav({
      share: vi.fn(async () => {
        throw new DOMException("x", "AbortError");
      }),
    });
    expect(
      await shareFileOrDownload(blob(), "a.zip", "A", { nav: n, download }),
    ).toBe("cancelled");
    expect(download).not.toHaveBeenCalled();
  });

  it("downloads when the share sheet refuses, e.g. after the user gesture expired", async () => {
    const download = vi.fn();
    const n = nav({
      share: vi.fn(async () => {
        throw new DOMException("x", "NotAllowedError");
      }),
    });
    expect(
      await shareFileOrDownload(blob(), "a.zip", "A", { nav: n, download }),
    ).toBe("downloaded");
    expect(download).toHaveBeenCalledWith(expect.any(Blob), "a.zip");
  });

  it("downloads when the browser cannot share files", async () => {
    const download = vi.fn();
    const n = nav({ canShare: () => false });
    expect(
      await shareFileOrDownload(blob(), "a.zip", "A", { nav: n, download }),
    ).toBe("downloaded");
    expect(n.share).not.toHaveBeenCalled();
    expect(download).toHaveBeenCalledOnce();
  });
});
