/**
 * A restore changes the running app without a reload (#4346).
 *
 * The restore use case runs with its real client-side steps, so the sender
 * and the listeners are proven together: the colour theme and the language
 * of the backup are on the page once ``restoreBackup`` is done.
 */

import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../storage", () => ({
  getStorage: () => ({
    settings: { getApp: async () => ({}) },
    i18n: { get: async () => ({}) },
  }),
}));

import {
  restoreBackup,
  type RestoreBackupPorts,
} from "../../application/backup/restore-backup";
import {
  DISCOVER_SOURCE_LANGUAGE_KEY,
  readDiscoverSourceLanguage,
} from "../../lib/content/repos/discoverLanguagePref";
import type { BackupPayload } from "../../types/domain";
import { _resetI18nCacheForTests, I18nProvider, useI18n } from "./useI18n";
import { useTheme } from "./useTheme";

const USER = "user-1";
const THEME = "adaptive-learner.theme";
const LANGUAGE = "adaptive-learner.language";

/** What the app shell mounts: the theme and the language. */
function Shell() {
  useTheme();
  return <output data-testid="language">{useI18n().lang}</output>;
}

async function openApp() {
  render(
    <I18nProvider>
      <Shell />
    </I18nProvider>,
  );
  await act(async () => undefined);
}

const root = () => document.documentElement;

/** Restore a backup whose browser settings are ``settings``. */
async function restore(settings: Record<string, string>) {
  const payload = {
    format: "adaptive-learner-backup",
    version: "1.11.0",
    user_id: USER,
    data: {},
    local_storage: settings,
  } as unknown as BackupPayload;
  const ports = {
    backup: { import: async () => ({ errors: [] }) },
    loader: {},
    online: false,
    t: (_key: string, fallback: string) => fallback,
    notify: { info: vi.fn(), success: vi.fn(), warning: vi.fn() },
  } as unknown as RestoreBackupPorts;
  await act(async () => {
    await restoreBackup({ userId: USER, payload, mode: "merge" }, ports);
  });
}

beforeEach(() => {
  _resetI18nCacheForTests();
  localStorage.clear();
  localStorage.setItem(THEME, "light");
  localStorage.setItem(LANGUAGE, "de");
});

describe("a restore while the app is open (#4346)", () => {
  it("shows the backup's colour theme", async () => {
    await openApp();
    expect(root().getAttribute("data-theme")).toBe("light");

    await restore({ [THEME]: "graphite" });

    await waitFor(() =>
      expect(root().getAttribute("data-theme")).toBe("graphite"),
    );
  });

  it("speaks the backup's language", async () => {
    await openApp();
    expect(screen.getByTestId("language").textContent).toBe("de");

    await restore({ [LANGUAGE]: "fr" });

    await waitFor(() =>
      expect(screen.getByTestId("language").textContent).toBe("fr"),
    );
    expect(root().lang).toBe("fr");
  });

  it("keeps the language filter of Discover that the backup brought", async () => {
    await openApp();

    await restore({ [DISCOVER_SOURCE_LANGUAGE_KEY]: "es", [LANGUAGE]: "fr" });

    expect(readDiscoverSourceLanguage()).toBe("es");
  });

  it("changes nothing for a backup without browser settings", async () => {
    await openApp();

    await restore({});

    expect(root().getAttribute("data-theme")).toBe("light");
    expect(screen.getByTestId("language").textContent).toBe("de");
  });
});
