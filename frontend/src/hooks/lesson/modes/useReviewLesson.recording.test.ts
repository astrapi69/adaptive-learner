/**
 * #629 BUG 3a/3c — recording a review step must persist the SRS update
 * (``elementErrors.recordBulk``) AND fire the reviews-changed signal so
 * the header badge recomputes. Review sessions are ephemeral, but the
 * ElementError rows are the whole point — if recordBulk isn't called the
 * due count never drops and the badge stays stuck.
 */

import {act, renderHook} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";

const recordBulkMock = vi.fn().mockResolvedValue([]);
const reviewQueueMock = vi.fn().mockResolvedValue([]);
const addReviewTimeMock = vi.fn().mockResolvedValue({});

vi.mock("../../../lib/learning/learnerState", () => ({
    readLearnerState: () => ({userId: "user-1"}),
}));

vi.mock("../../../storage", () => ({
    getStorage: () => ({
        elementErrors: {
            recordBulk: recordBulkMock,
            reviewQueue: reviewQueueMock,
            addReviewTime: addReviewTimeMock,
        },
        contentLoader: {listSets: vi.fn(), getLesson: vi.fn()},
    }),
}));

import {useReviewLesson} from "./useReviewLesson";
import {REVIEWS_CHANGED_EVENT} from "../../../lib/review/reviewsChanged";
import type {ElementAttempt} from "../../../storage/types";

beforeEach(() => {
    recordBulkMock.mockClear();
    reviewQueueMock.mockClear();
    addReviewTimeMock.mockClear();
    addReviewTimeMock.mockResolvedValue({});
});

const ATTEMPTS: ElementAttempt[] = [
    {
        set_id: "fr-a1",
        lesson_id: "01.json",
        exercise_id: "ex-a",
        element_key: "merci",
        correct: true,
    },
];

describe("useReviewLesson.recordStepAttempts (#629)", () => {
    it("persists via recordBulk and notifies reviews-changed", async () => {
        const {result} = renderHook(() =>
            useReviewLesson({setId: "fr-a1", title: "Review", limit: 20}),
        );
        const reviewsChanged = vi.fn();
        window.addEventListener(REVIEWS_CHANGED_EVENT, reviewsChanged);

        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
        });

        expect(recordBulkMock).toHaveBeenCalledTimes(1);
        expect(recordBulkMock.mock.calls[0][0]).toBe("user-1");
        expect(reviewsChanged).toHaveBeenCalledTimes(1);
        // Session tally surfaces for the summary screen.
        expect(result.current.sessionScoreCorrect).toBe(1);
        expect(result.current.sessionScoreTotal).toBe(1);

        window.removeEventListener(REVIEWS_CHANGED_EVENT, reviewsChanged);
    });
});

describe("useReviewLesson review run (#4255)", () => {
    it("stamps the answers with the review surface and one run id", async () => {
        const {result} = renderHook(() =>
            useReviewLesson({setId: "fr-a1", title: "Review", limit: 20}),
        );
        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
            await result.current.recordStepAttempts(ATTEMPTS);
        });
        const first = recordBulkMock.mock.calls[0][1][0] as ElementAttempt;
        const second = recordBulkMock.mock.calls[1][1][0] as ElementAttempt;
        expect(first.context).toBe("review");
        expect(first.review_run_id).toBeTruthy();
        expect(second.review_run_id).toBe(first.review_run_id);
    });

    it("adds the answer's time to that run", async () => {
        const {result} = renderHook(() =>
            useReviewLesson({setId: "fr-a1", title: "Review", limit: 20}),
        );
        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
        });
        const runId = (recordBulkMock.mock.calls[0][1][0] as ElementAttempt).review_run_id;
        expect(addReviewTimeMock).toHaveBeenCalledTimes(1);
        const [user, run, set, seconds] = addReviewTimeMock.mock.calls[0];
        expect([user, run, set]).toEqual(["user-1", runId, "fr-a1"]);
        expect(seconds).toBeGreaterThanOrEqual(0);
    });

    it("starts a new run for a further round", async () => {
        const {result} = renderHook(() =>
            useReviewLesson({setId: "fr-a1", title: "Review", limit: 20}),
        );
        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
        });
        act(() => result.current.reload());
        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
        });
        const first = (recordBulkMock.mock.calls[0][1][0] as ElementAttempt).review_run_id;
        const second = (recordBulkMock.mock.calls[1][1][0] as ElementAttempt).review_run_id;
        expect(second).not.toBe(first);
    });

    it("keeps the review going when the time cannot be written", async () => {
        addReviewTimeMock.mockRejectedValueOnce(new Error("offline"));
        const {result} = renderHook(() =>
            useReviewLesson({setId: "fr-a1", title: "Review", limit: 20}),
        );
        await act(async () => {
            await result.current.recordStepAttempts(ATTEMPTS);
            await result.current.recordStepAttempts(ATTEMPTS);
        });
        expect(addReviewTimeMock).toHaveBeenCalledTimes(2);
        expect(result.current.sessionScoreTotal).toBe(1);
    });
});
