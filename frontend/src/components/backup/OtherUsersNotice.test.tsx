/**
 * #3790 — OtherUsersNotice renders exactly when other identities exist
 * on this device; never when only the current user is present.
 */

import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen} from "@testing-library/react";

/** "fallback": t returns the English fallback, as without a catalog.
 *  "keys": t returns the key, so a text that bypasses the catalog shows. */
let tMode: "fallback" | "keys" = "fallback";

vi.mock("../../hooks/ui/useI18n", () => ({
    useI18n: () => ({
        lang: "de",
        t: (key: string, fallback?: string) =>
            tMode === "keys" ? `<${key}>` : (fallback ?? key),
    }),
}));

import OtherUsersNotice from "./OtherUsersNotice";

beforeEach(() => {
    tMode = "fallback";
});

describe("OtherUsersNotice", () => {
    it("renders nothing when no other users exist", () => {
        render(<OtherUsersNotice otherUserIds={[]} />);
        expect(screen.queryByTestId("other-users-progress-notice")).toBeNull();
    });

    it("lists every other user id", () => {
        render(<OtherUsersNotice otherUserIds={["u-2", "u-3"]} />);
        expect(screen.getByTestId("other-users-progress-notice")).toBeInTheDocument();
        expect(screen.getByTestId("other-user-id-u-2")).toBeInTheDocument();
        expect(screen.getByTestId("other-user-id-u-3")).toBeInTheDocument();
    });
});

describe("OtherUsersNotice: what the learner reads (#4171)", () => {
    it("today its heading, text and label are fixed English, whatever the catalog says", () => {
        tMode = "keys";
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        const notice = screen.getByTestId("other-users-progress-notice");
        expect(notice.textContent).toMatch(/Progress under/);
        expect(notice.textContent).toMatch(/This device stores/);
        expect(notice.getAttribute("aria-label")).toBe(
            "Progress under other user IDs on this device",
        );
    });

    it("today writes an em-dash", () => {
        render(<OtherUsersNotice otherUserIds={["u-2", "u-3"]} />);
        expect(screen.getByTestId("other-users-progress-notice").textContent).toContain(
            "\u2014",
        );
    });

    it("today says 1 other user IDs for one other user", () => {
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        expect(screen.getByTestId("other-users-progress-notice").textContent).toMatch(
            /\b1 other user IDs\b/,
        );
    });

    it("today sets its muted text on the accent surface (the button colour)", () => {
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        expect(screen.getByTestId("other-users-progress-notice")).toHaveClass("bg-accent");
    });
});
