import {describe, expect, it, vi} from "vitest";

import {withTheoryReturn} from "./theory-return";

describe("withTheoryReturn (#4168)", () => {
    it("leads the forward action back to the exercise while the theory was opened from it", () => {
        const goNext = vi.fn();
        const returnToExercise = vi.fn();
        const runSource = withTheoryReturn({goNext}, 3, returnToExercise, "Back to exercise");

        runSource.goNext();

        expect(returnToExercise).toHaveBeenCalledTimes(1);
        expect(goNext).not.toHaveBeenCalled();
        expect(runSource.nextLabel).toBe("Back to exercise");
    });

    it("returns the same source when the theory was reached in order", () => {
        const source = {goNext: vi.fn(), title: "Lesson"};
        expect(withTheoryReturn(source, null, vi.fn(), "Back to exercise")).toBe(source);
    });

    it("treats exercise index 0 as a way back, not as none", () => {
        const returnToExercise = vi.fn();
        withTheoryReturn({goNext: vi.fn()}, 0, returnToExercise, "Back").goNext();
        expect(returnToExercise).toHaveBeenCalledTimes(1);
    });

    it("keeps every other field of the source", () => {
        const source = {goNext: vi.fn(), title: "Lesson", isSummary: false};
        const runSource = withTheoryReturn(source, 1, vi.fn(), "Back");
        expect(runSource.title).toBe("Lesson");
        expect(runSource.isSummary).toBe(false);
        expect(source.goNext).not.toBe(runSource.goNext);
    });
});
