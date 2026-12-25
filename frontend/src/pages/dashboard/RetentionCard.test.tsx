/** Tests for RetentionCard (#4255). */

import {render, screen} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";

import RetentionCard from "./RetentionCard";

vi.mock("../../hooks/ui/useI18n", () => ({
    useI18n: () => ({t: (_key: string, fallback: string) => fallback, lang: "en"}),
}));

describe("RetentionCard", () => {
    it("shows the share with the counts behind it", () => {
        render(
            <RetentionCard
                rows={[
                    {
                        correct_streak: 0,
                        created_at: "2026-01-01T12:00:00Z",
                        attempt_history: [
                            {correct: true, at: "2026-01-01T12:00:00Z"},
                            {correct: true, at: "2026-01-04T12:00:00Z"},
                            {correct: false, at: "2026-01-11T12:00:00Z"},
                        ],
                    },
                ]}
            />,
        );
        expect(screen.getByTestId("statistics-retention-percent")).toHaveTextContent("50%");
        expect(screen.getByTestId("statistics-retention-detail")).toHaveTextContent(
            "1 of 2 due answers correct, without a hint",
        );
    });

    it("says so instead of showing 0% when nothing was due yet", () => {
        render(<RetentionCard rows={[]} />);
        expect(screen.getByTestId("statistics-retention-empty")).toBeInTheDocument();
        expect(screen.queryByTestId("statistics-retention-percent")).not.toBeInTheDocument();
    });

    it("measures from the log once it holds an answer, with the rate per hour", () => {
        render(
            <RetentionCard
                rows={[]}
                log={[
                    {correct: true, hint_used: false},
                    {correct: true, hint_used: true},
                    {correct: false, hint_used: false},
                    {correct: true, hint_used: false},
                ]}
                learningSeconds={1800}
            />,
        );
        expect(screen.getByTestId("statistics-retention-percent")).toHaveTextContent("50%");
        expect(screen.getByTestId("statistics-retention-per-hour")).toHaveTextContent(
            "4 remembered answers per hour of learning",
        );
        expect(screen.getByTestId("statistics-retention-note")).toHaveTextContent(/^Measured:/);
    });

    it("keeps the approximation and its note while the log is empty", () => {
        render(<RetentionCard rows={[]} log={[]} learningSeconds={600} />);
        expect(screen.queryByTestId("statistics-retention-per-hour")).not.toBeInTheDocument();
        expect(screen.getByTestId("statistics-retention-note")).toHaveTextContent(/^Approximation:/);
    });

    it("shows no rate without learning time", () => {
        render(<RetentionCard rows={[]} log={[{correct: true, hint_used: false}]} learningSeconds={0} />);
        expect(screen.getByTestId("statistics-retention-percent")).toHaveTextContent("100%");
        expect(screen.queryByTestId("statistics-retention-per-hour")).not.toBeInTheDocument();
    });
});
