/**
 * #3790: OtherUsersNotice renders exactly when other identities exist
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
    it("takes its heading, text and label from the catalog, not fixed English", () => {
        tMode = "keys";
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        const notice = screen.getByTestId("other-users-progress-notice");
        expect(notice.textContent).not.toMatch(/Progress under|This device stores/);
        expect(notice.textContent).toContain("<backup.other_users_notice.heading>");
        expect(notice.getAttribute("aria-label")).toBe("<backup.other_users_notice.heading>");
    });

    it.each([
        {ids: ["u-2"], key: "<backup.other_users_notice.body_one>"},
        {ids: ["u-2", "u-3"], key: "<backup.other_users_notice.body>"},
    ])("reads $key for $ids.length other ID(s)", ({ids, key}) => {
        tMode = "keys";
        render(<OtherUsersNotice otherUserIds={ids} />);
        expect(screen.getByTestId("other-users-progress-notice").textContent).toContain(key);
    });

    it("writes no em-dash", () => {
        render(<OtherUsersNotice otherUserIds={["u-2", "u-3"]} />);
        expect(screen.getByTestId("other-users-progress-notice").textContent).not.toContain(
            "\u2014",
        );
    });

    it("says one other user ID, not 1 other user IDs", () => {
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        const text = screen.getByTestId("other-users-progress-notice").textContent;
        expect(text).not.toMatch(/\b1 other user IDs\b/);
        expect(text).toContain("one other user ID.");
    });

    it("puts the count into the text for more than one other ID", () => {
        render(<OtherUsersNotice otherUserIds={["u-2", "u-3", "u-4"]} />);
        const text = screen.getByTestId("other-users-progress-notice").textContent;
        expect(text).toContain("under 3 other user IDs.");
        expect(text).not.toContain("{n}");
    });

    it("does not set its muted text on the accent surface (the button colour)", () => {
        render(<OtherUsersNotice otherUserIds={["u-2"]} />);
        const notice = screen.getByTestId("other-users-progress-notice");
        expect(notice).not.toHaveClass("bg-accent");
        expect(notice).toHaveClass("bg-bg-surface");
    });
});
