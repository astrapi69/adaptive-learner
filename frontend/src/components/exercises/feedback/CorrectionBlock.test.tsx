/**
 * Tests for the lesson-end correction block
 * (Phase 52F / v1.35.0 / P-128, F-113; reworked #2496).
 *
 * Pins the self-hiding contract (perfect score / no errors / no
 * cloze-generation possible AND no replay → nothing rendered), the
 * #2496 collapse-by-default (no cloze mounts until the user expands, so
 * the mobile keyboard no longer pops on the summary), the folded-in
 * full-replay CTA, the skip path, and the recordBulk plumbing on
 * successful cloze completion.
 */

import "@testing-library/jest-dom/vitest";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes, useLocation} from "react-router";
import {beforeEach, describe, expect, it, vi} from "vitest";

import CorrectionBlock from "./CorrectionBlock";
import {NO_LESSON_CONTEXT} from "../../../lib/lesson/lesson-context";
import type {
    ContentLesson,
    ElementError,
    LessonProgress,
} from "../../../storage/types";

const listMock = vi.fn();
const recordBulkMock = vi.fn();

vi.mock("../../../storage", () => ({
    getStorage: () => ({
        elementErrors: {
            list: listMock,
            recordBulk: recordBulkMock,
            reviewQueue: vi.fn(),
        },
    }),
}));

beforeEach(() => {
    listMock.mockReset();
    recordBulkMock.mockReset();
});

function _error(overrides: Partial<ElementError> = {}): ElementError {
    return {
        id: "err-1",
        user_id: "user-1",
        set_id: "fr-a1",
        lesson_id: "03-articles.json",
        exercise_id: "ex-1",
        element_key: "un",
        element_type: "vocabulary",
        user_answer: "le",
        correct_answer: "un",
        error_count: 1,
        correct_streak: 0,
        last_error_at: "2026-05-27T12:00:00Z",
        last_attempt_at: "2026-05-27T12:00:00Z",
        mastered: false,
        mastered_at: null,
        created_at: "2026-05-27T12:00:00Z",
        updated_at: "2026-05-27T12:00:00Z",
        ...overrides,
    };
}

function _lesson(): ContentLesson {
    return {
        id: "03-articles",
        title: "Articles",
        description: null,
        estimated_minutes: 10,
        cards: [
            {
                id: "art-un",
                front: "un chat",
                back: "a cat",
                tags: ["article"],
                token_roles: [{token: "un", role: "article"}],
            },
        ],
        steps: [
            {
                id: "step-1",
                type: "exercise",
                exercise: {
                    id: "ex-1",
                    type: "free_text",
                    prompt: "How do you say 'a cat'?",
                    card_ids: ["art-un"],
                    accept: ["un chat"],
                    distractors: ["le chat", "la chat"],
                },
            },
        ],
    };
}

function _progress(
    overrides: Partial<LessonProgress> = {},
): LessonProgress {
    return {
        id: "lp-1",
        user_id: "user-1",
        source: "github://default",
        set_id: "fr-a1",
        lesson_filename: "03-articles.json",
        status: "in_progress",
        step_results: {
            "step-1": {
                correct: 0,
                total: 1,
                attempts: 1,
                completed_at: "2026-05-27T12:00:00Z",
            },
        },
        score_correct: 0,
        score_total: 1,
        time_spent_seconds: 60,
        started_at: "2026-05-27T11:59:00Z",
        updated_at: "2026-05-27T12:00:00Z",
        completed_at: null,
        paused_at: null,
        abandoned_at: null,
        ...overrides,
    };
}

describe("CorrectionBlock: self-hiding contract", () => {
    it("renders nothing when the lesson was a perfect score", async () => {
        const progress = _progress({
            step_results: {
                "step-1": {
                    correct: 1,
                    total: 1,
                    attempts: 1,
                    completed_at: "2026-05-27T12:00:00Z",
                },
            },
        });
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={progress}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        // listMock should not even be called when there are no
        // wrong attempts — the IO is skipped.
        expect(listMock).not.toHaveBeenCalled();
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });

    it("renders nothing when the user id is empty (anonymous run)", async () => {
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId=""
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        expect(listMock).not.toHaveBeenCalled();
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });

    it("renders nothing when elementErrors.list returns empty", async () => {
        listMock.mockResolvedValue([]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        await waitFor(() => expect(listMock).toHaveBeenCalled());
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });

    it("renders nothing when every error fails cloze generation", async () => {
        // Error references an exercise_id that does NOT exist in the
        // lesson — generator can't find source exercise → returns null.
        listMock.mockResolvedValue([
            _error({exercise_id: "ex-ghost"}),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        await waitFor(() => expect(listMock).toHaveBeenCalled());
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });

    it("finds the source exercise by stable_id when the error was recorded under it (#2665)", async () => {
        // Since EXP-045/#2130, shipped content carries an authored `id`
        // (e.g. "ex-1") AND a minted, version-stable `stable_id` (e.g.
        // "ex-ms9433kf4m3aj"). ElementError.exercise_id is written via
        // exerciseIdentityOf, which PREFERS stable_id — so a lesson lookup
        // that only compares `.id` never finds the exercise on any
        // stable-id-minted content (which is the current shape for
        // essentially all real content), and the correction round silently
        // degrades to replay-only for every mistake.
        const lesson = _lesson();
        lesson.steps[0].exercise!.stable_id = "ex-minted-1";
        listMock.mockResolvedValue([
            _error({exercise_id: "ex-minted-1", correct_answer: "un"}),
        ]);
        render(
            <CorrectionBlock
                lesson={lesson}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        await waitFor(() => expect(listMock).toHaveBeenCalled());
        // A real cloze WAS generated (not the "nothing to fix" self-hide) -
        // the block renders and, once expanded, mounts the cloze input.
        await expect(
            screen.findByTestId("lesson-correction-block"),
        ).resolves.toBeInTheDocument();
        const expand = await screen.findByTestId(
            "lesson-correction-block-expand",
        );
        fireEvent.click(expand);
        await waitFor(() =>
            expect(screen.queryByTestId("cloze-input-0")).toBeInTheDocument(),
        );
    });

    it("filters out mastered errors", async () => {
        listMock.mockResolvedValue([
            _error({mastered: true, mastered_at: "2026-05-27T12:00:00Z"}),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        await waitFor(() => expect(listMock).toHaveBeenCalled());
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });

    it("filters out errors for other lessons in the same set", async () => {
        listMock.mockResolvedValue([
            _error({lesson_id: "04-other.json"}),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        await waitFor(() => expect(listMock).toHaveBeenCalled());
        expect(
            screen.queryByTestId("lesson-correction-block"),
        ).not.toBeInTheDocument();
    });
});

describe("CorrectionBlock: render + skip + record", () => {
    it("collapsed by default; expands to the first cloze (#2496)", async () => {
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
                user_answer: "le",
            }),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        const block = await screen.findByTestId("lesson-correction-block");
        // #2496 — collapsed by default: no cloze is mounted, so nothing can
        // grab focus and pop the mobile keyboard on the summary.
        expect(block).toHaveAttribute("data-expanded", "false");
        expect(
            screen.queryByTestId("cloze-exercise"),
        ).not.toBeInTheDocument();
        // Expanding is the explicit opt-in: only THEN does the cloze mount.
        fireEvent.click(
            screen.getByTestId("lesson-correction-block-expand"),
        );
        expect(screen.getByTestId("cloze-exercise")).toBeInTheDocument();
        expect(
            screen.getByTestId("lesson-correction-block"),
        ).toHaveAttribute("data-cloze-total", "1");
    });

    it("opens straight into the drill when asked to (#3575)", async () => {
        // The compact summary's "Fix mistakes" button is the explicit
        // opt-in, so the collapsed card would be a second click.
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
                user_answer: "le",
            }),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
                initiallyExpanded
            />,
        );
        expect(await screen.findByTestId("cloze-exercise")).toBeInTheDocument();
        expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute(
            "data-expanded",
            "true",
        );
    });

    it("skip triggers onSkip + transitions to complete-with-0", async () => {
        const onSkip = vi.fn();
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
            }),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={onSkip}
            />,
        );
        // #2496 — expand first: the skip control lives in the drill view.
        fireEvent.click(
            await screen.findByTestId("lesson-correction-block-expand"),
        );
        fireEvent.click(
            screen.getByTestId("lesson-correction-block-skip"),
        );
        expect(onSkip).toHaveBeenCalledTimes(1);
        // Block transitions to its "complete" state on skip.
        expect(
            screen.getByTestId("lesson-correction-block"),
        ).toHaveAttribute("data-status", "complete");
    });

    it("completing a cloze calls recordBulk with the attempt + advances", async () => {
        recordBulkMock.mockResolvedValue([]);
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
            }),
        ]);
        const onComplete = vi.fn();
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={onComplete}
                onSkip={vi.fn()}
            />,
        );
        // #2496 — expand to mount the cloze before interacting with it.
        fireEvent.click(
            await screen.findByTestId("lesson-correction-block-expand"),
        );
        await waitFor(() =>
            expect(
                screen.queryByTestId("cloze-input-0"),
            ).toBeInTheDocument(),
        );
        fireEvent.change(screen.getByTestId("cloze-input-0"), {
            target: {value: "un"},
        });
        // #187 — the cloze now runs controlled; the parent owns the
        // "Check answers" button (enabled once all blanks are filled).
        await waitFor(() =>
            expect(
                screen.getByTestId("lesson-correction-block-check"),
            ).toBeEnabled(),
        );
        fireEvent.click(
            screen.getByTestId("lesson-correction-block-check"),
        );
        await waitFor(() =>
            expect(recordBulkMock).toHaveBeenCalled(),
        );
        // #2663 — the recorded attempt must carry the ORIGINAL error's
        // exercise_id (via the generated cloze's ``stable_id``), not the
        // synthetic ``gen-cloze-...`` id, so it resolves onto the SAME
        // ElementError row instead of orphaning a fresh one.
        expect(recordBulkMock).toHaveBeenCalledWith(
            "user-1",
            expect.arrayContaining([
                expect.objectContaining({
                    exercise_id: "ex-1",
                    correct: true,
                }),
            ]),
        );
        // #3125 — the drill HOLDS on its result: the cloze stays checked, the
        // success badge + Continue replace the Check button, and nothing has
        // advanced yet.
        await waitFor(() =>
            expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute(
                "data-cloze-result",
                "correct",
            ),
        );
        expect(screen.getByTestId("cloze-result")).toHaveAttribute("data-result", "correct");
        expect(
            screen.getByTestId("lesson-correction-block-success-advance"),
        ).toBeInTheDocument();
        expect(screen.queryByTestId("lesson-correction-block-check")).toBeNull();
        expect(onComplete).not.toHaveBeenCalled();
        expect(
            screen.getByTestId("lesson-correction-block"),
        ).toHaveAttribute("data-status", "ready");

        // Continue → only one cloze → onComplete fires with improved=1.
        fireEvent.click(screen.getByTestId("lesson-correction-block-advance"));
        await waitFor(() =>
            expect(onComplete).toHaveBeenCalledWith(1),
        );
        // Block now in complete state.
        expect(
            screen.getByTestId("lesson-correction-block"),
        ).toHaveAttribute("data-status", "complete");
        expect(
            screen.getByTestId("lesson-correction-improvement"),
        ).toHaveTextContent(/1 element/);
    });

    it("a wrong answer holds with the reveal and a plain Continue, then moves on (#3125)", async () => {
        recordBulkMock.mockResolvedValue([]);
        listMock.mockResolvedValue([
            _error({id: "err-1", exercise_id: "ex-1", correct_answer: "un", element_key: "un"}),
            _error({id: "err-2", exercise_id: "ex-1", correct_answer: "un", element_key: "un-2"}),
        ]);
        const onComplete = vi.fn();
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={onComplete}
                onSkip={vi.fn()}
            />,
        );
        fireEvent.click(await screen.findByTestId("lesson-correction-block-expand"));
        await waitFor(() => expect(screen.queryByTestId("cloze-input-0")).toBeInTheDocument());
        expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute("data-cloze-index", "0");
        fireEvent.change(screen.getByTestId("cloze-input-0"), {target: {value: "le"}});
        await waitFor(() =>
            expect(screen.getByTestId("lesson-correction-block-check")).toBeEnabled(),
        );
        fireEvent.click(screen.getByTestId("lesson-correction-block-check"));

        // The wrong result stays on screen: no success badge, no auto-advance,
        // a plain Continue instead of the Check button.
        await waitFor(() =>
            expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute(
                "data-cloze-result",
                "wrong",
            ),
        );
        expect(screen.getByTestId("cloze-result")).toHaveAttribute("data-result", "wrong");
        expect(screen.queryByTestId("lesson-correction-block-success-advance")).toBeNull();
        expect(screen.queryByTestId("lesson-correction-block-check")).toBeNull();
        expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute("data-cloze-index", "0");

        // Continue → the second drill, unanswered again.
        fireEvent.click(screen.getByTestId("lesson-correction-block-next"));
        await waitFor(() =>
            expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute("data-cloze-index", "1"),
        );
        expect(screen.getByTestId("lesson-correction-block")).toHaveAttribute("data-cloze-result", "pending");
        expect(screen.getByTestId("lesson-correction-block-check")).toBeInTheDocument();
        expect(onComplete).not.toHaveBeenCalled();

        // Second drill wrong too → Continue completes with 0 improved.
        fireEvent.change(screen.getByTestId("cloze-input-0"), {target: {value: "le"}});
        await waitFor(() =>
            expect(screen.getByTestId("lesson-correction-block-check")).toBeEnabled(),
        );
        fireEvent.click(screen.getByTestId("lesson-correction-block-check"));
        fireEvent.click(await screen.findByTestId("lesson-correction-block-next"));
        await waitFor(() => expect(onComplete).toHaveBeenCalledWith(0));
        expect(screen.getByTestId("lesson-correction-improvement")).toHaveTextContent(/0 elements/);
    });

    it("a correct answer auto-advances only with the lesson's auto-advance setting on (#3125)", async () => {
        localStorage.setItem("adaptive-learner.lesson.auto_advance_enabled", "true");
        try {
            recordBulkMock.mockResolvedValue([]);
            listMock.mockResolvedValue([
                _error({exercise_id: "ex-1", correct_answer: "un", element_key: "un"}),
            ]);
            const onComplete = vi.fn();
            render(
                <CorrectionBlock
                    lesson={_lesson()}
                    progress={_progress()}
                    userId="user-1"
                    setId="fr-a1"
                    lessonFilename="03-articles.json"
                    onComplete={onComplete}
                    onSkip={vi.fn()}
                />,
            );
            fireEvent.click(await screen.findByTestId("lesson-correction-block-expand"));
            await waitFor(() => expect(screen.queryByTestId("cloze-input-0")).toBeInTheDocument());
            fireEvent.change(screen.getByTestId("cloze-input-0"), {target: {value: "un"}});
            await waitFor(() =>
                expect(screen.getByTestId("lesson-correction-block-check")).toBeEnabled(),
            );
            fireEvent.click(screen.getByTestId("lesson-correction-block-check"));
            // The success moment shows first ...
            await screen.findByTestId("lesson-correction-block-success-advance");
            expect(onComplete).not.toHaveBeenCalled();
            // ... then the lesson's own delay fires the advance, no click.
            await waitFor(() => expect(onComplete).toHaveBeenCalledWith(1), {timeout: 3000});
        } finally {
            localStorage.removeItem("adaptive-learner.lesson.auto_advance_enabled");
        }
    });

    it("Enter checks the answered cloze (correction-round shortcut, #187)", async () => {
        recordBulkMock.mockResolvedValue([]);
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
            }),
        ]);
        const onComplete = vi.fn();
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={onComplete}
                onSkip={vi.fn()}
            />,
        );
        // #2496 — expand to mount the cloze before interacting with it.
        fireEvent.click(
            await screen.findByTestId("lesson-correction-block-expand"),
        );
        await waitFor(() =>
            expect(
                screen.queryByTestId("cloze-input-0"),
            ).toBeInTheDocument(),
        );
        fireEvent.change(screen.getByTestId("cloze-input-0"), {
            target: {value: "un"},
        });
        // Once answerable, Enter must do what the Check button does.
        await waitFor(() =>
            expect(
                screen.getByTestId("lesson-correction-block-check"),
            ).toBeEnabled(),
        );
        fireEvent.keyDown(window, {key: "Enter"});
        await waitFor(() =>
            expect(recordBulkMock).toHaveBeenCalled(),
        );
        // #3125 — the first Enter checks; the drill holds on its result.
        await screen.findByTestId("lesson-correction-block-success-advance");
        expect(onComplete).not.toHaveBeenCalled();
        // The success control took focus (it owns Enter in a real browser);
        // blur it so the global shortcut is what advances here.
        (document.activeElement as HTMLElement | null)?.blur();
        fireEvent.keyDown(window, {key: "Enter"});
        await waitFor(() =>
            expect(onComplete).toHaveBeenCalledWith(1),
        );
    });

    it("Enter is inert until the cloze is answerable (no double-lock)", async () => {
        recordBulkMock.mockResolvedValue([]);
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
            }),
        ]);
        const onComplete = vi.fn();
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={onComplete}
                onSkip={vi.fn()}
            />,
        );
        // #2496 — expand to mount the cloze before interacting with it.
        fireEvent.click(
            await screen.findByTestId("lesson-correction-block-expand"),
        );
        await waitFor(() =>
            expect(
                screen.queryByTestId("cloze-input-0"),
            ).toBeInTheDocument(),
        );
        // Enter on an EMPTY cloze must not check (Check button disabled).
        // Critically it must not arm the double-check lock, or the later
        // real Enter would be swallowed.
        fireEvent.keyDown(window, {key: "Enter"});
        expect(recordBulkMock).not.toHaveBeenCalled();
        // Now fill + Enter — it must still check.
        fireEvent.change(screen.getByTestId("cloze-input-0"), {
            target: {value: "un"},
        });
        await waitFor(() =>
            expect(
                screen.getByTestId("lesson-correction-block-check"),
            ).toBeEnabled(),
        );
        fireEvent.keyDown(window, {key: "Enter"});
        await waitFor(() =>
            expect(recordBulkMock).toHaveBeenCalled(),
        );
    });

    it("Enter is inert while the section is collapsed (#2496)", async () => {
        listMock.mockResolvedValue([
            _error({
                exercise_id: "ex-1",
                correct_answer: "un",
                element_key: "un",
            }),
        ]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
            />,
        );
        // Collapsed: no cloze mounted, so Enter must not reach a checker.
        await screen.findByTestId("lesson-correction-block-expand");
        fireEvent.keyDown(window, {key: "Enter"});
        expect(recordBulkMock).not.toHaveBeenCalled();
        expect(screen.queryByTestId("cloze-exercise")).not.toBeInTheDocument();
    });
});

describe("CorrectionBlock: folded-in full-replay CTA (#2496)", () => {
    const REPLAY = {
        exercises: [],
        cards: [],
        lessonTitle: "Articles",
        lessonContext: NO_LESSON_CONTEXT,
    };

    it("#2570 — renders the replay CTA directly when no cloze generates, no expand step", async () => {
        // A ghost exercise_id → no cloze can be generated, but there is still
        // a replayable failed set: the section renders the replay link right
        // away (the old "Fix now" -> expand -> nothing-but-replay flow is
        // gone - there is nothing to fix in place, so no expand step is
        // offered that would only reveal that).
        listMock.mockResolvedValue([_error({exercise_id: "ex-ghost"})]);
        render(
            <MemoryRouter>
                <CorrectionBlock
                    lesson={_lesson()}
                    progress={_progress()}
                    userId="user-1"
                    setId="fr-a1"
                    lessonFilename="03-articles.json"
                    onComplete={vi.fn()}
                    onSkip={vi.fn()}
                    replayHref="/error-replay/bundled:x/fr-a1/03-articles.json"
                    replayState={REPLAY}
                    errorCount={2}
                />
            </MemoryRouter>,
        );
        expect(
            screen.queryByTestId("lesson-correction-block-expand"),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByTestId("cloze-exercise"),
        ).not.toBeInTheDocument();
        const replay = await screen.findByTestId("lesson-correction-replay");
        expect(replay).toHaveAttribute(
            "href",
            "/error-replay/bundled:x/fr-a1/03-articles.json",
        );
    });

    describe("opened by Fix mistakes with only the replay to offer (#4173)", () => {
        /** The replay route: shows the lesson title its route state carries,
         *  so a test sees that the replay got the same state as the link. */
        function ReplayPage() {
            const {state} = useLocation();
            const title = (state as {lessonTitle?: string} | null)?.lessonTitle;
            return <div data-testid="error-replay-page">{title ?? "no state"}</div>;
        }

        /** The summary route with the block, opened the way the compact
         *  summary's "Fix mistakes" button opens it (#3575) or not, next to
         *  the replay route its CTA leads to. */
        function renderSummaryWithBlock(initiallyExpanded: boolean) {
            render(
                <MemoryRouter initialEntries={["/lesson/summary"]}>
                    <Routes>
                        <Route
                            path="/lesson/summary"
                            element={
                                <div data-testid="summary-page">
                                    <CorrectionBlock
                                        lesson={_lesson()}
                                        progress={_progress()}
                                        userId="user-1"
                                        setId="fr-a1"
                                        lessonFilename="03-articles.json"
                                        onComplete={vi.fn()}
                                        onSkip={vi.fn()}
                                        replayHref="/error-replay/bundled:x/fr-a1/03-articles.json"
                                        replayState={REPLAY}
                                        errorCount={2}
                                        initiallyExpanded={initiallyExpanded}
                                    />
                                </div>
                            }
                        />
                        <Route path="/error-replay/*" element={<ReplayPage />} />
                    </Routes>
                </MemoryRouter>,
            );
        }

        it("starts the replay with the route state its link carries, no second click", async () => {
            listMock.mockResolvedValue([_error({exercise_id: "ex-ghost"})]);
            renderSummaryWithBlock(true);
            const replayPage = await screen.findByTestId("error-replay-page");
            expect(replayPage).toHaveTextContent("Articles");
            expect(screen.queryByTestId("summary-page")).not.toBeInTheDocument();
        });

        it("not opened by Fix mistakes, it keeps the replay-only panel and stays", async () => {
            listMock.mockResolvedValue([_error({exercise_id: "ex-ghost"})]);
            renderSummaryWithBlock(false);
            expect(
                await screen.findByTestId("lesson-correction-replay"),
            ).toBeInTheDocument();
            expect(screen.getByTestId("summary-page")).toBeInTheDocument();
            expect(
                screen.queryByTestId("error-replay-page"),
            ).not.toBeInTheDocument();
        });
    });

    it("shows the corrected-progress note when some errors are already fixed", async () => {
        // #2570 — replay_only renders the Link-based replay CTA immediately
        // (no expand click), so it needs Router context from the start.
        listMock.mockResolvedValue([_error({exercise_id: "ex-ghost"})]);
        render(
            <MemoryRouter>
                <CorrectionBlock
                    lesson={_lesson()}
                    progress={_progress()}
                    userId="user-1"
                    setId="fr-a1"
                    lessonFilename="03-articles.json"
                    onComplete={vi.fn()}
                    onSkip={vi.fn()}
                    replayHref="/error-replay/bundled:x/fr-a1/03-articles.json"
                    replayState={REPLAY}
                    errorCount={2}
                    correctedCount={3}
                />
            </MemoryRouter>,
        );
        const corrected = await screen.findByTestId(
            "lesson-correction-corrected",
        );
        // "{corrected} of {total}" → 3 of 5.
        expect(corrected.textContent).toMatch(/3/);
        expect(corrected.textContent).toMatch(/5/);
    });

    it("shows an all-corrected success note when every error is fixed", async () => {
        listMock.mockResolvedValue([]);
        render(
            <CorrectionBlock
                lesson={_lesson()}
                progress={_progress()}
                userId="user-1"
                setId="fr-a1"
                lessonFilename="03-articles.json"
                onComplete={vi.fn()}
                onSkip={vi.fn()}
                replayHref={null}
                errorCount={0}
                correctedCount={4}
                allCorrected
            />,
        );
        const block = await screen.findByTestId("lesson-correction-block");
        expect(block).toHaveAttribute("data-status", "complete");
        expect(
            screen.getByTestId("lesson-correction-improvement"),
        ).toBeInTheDocument();
        // No drill, no expand button — nothing left to do.
        expect(
            screen.queryByTestId("lesson-correction-block-expand"),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByTestId("lesson-correction-replay"),
        ).not.toBeInTheDocument();
    });
});
