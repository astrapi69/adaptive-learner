/**
 * #3790 — OtherUsersNotice renders exactly when other identities exist
 * on this device; never when only the current user is present.
 */

import {describe, expect, it} from "vitest";
import {render, screen} from "@testing-library/react";

import OtherUsersNotice from "./OtherUsersNotice";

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
