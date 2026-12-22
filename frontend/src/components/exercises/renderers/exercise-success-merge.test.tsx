/**
 * Success-merge: on a fully-correct answer the redundant
 * "My answer" / "Solution" toggle is replaced by a success badge +
 * a single "Continue" action that drives the lesson's forward
 * navigation (#1218).
 *
 * The merge is opt-in via ``onAdvance`` (the lesson passes ``goNext``),
 * so the Review / Adaptive runners — which pass no ``onAdvance`` — keep
 * the plain toggle. Gated on the mode's ``showAnswerToggle`` (off in
 * exam), so exam mode never shows it.
 */

import "@testing-library/jest-dom/vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {createRef} from "react";
import {describe, expect, it, vi} from "vitest";

import ClozeExercise from "./cloze/ClozeExercise";
import FreeTextExercise from "./free-text/FreeTextExercise";
import MatchingExercise from "./matching/MatchingExercise";
import WordTilesExercise from "./word-tiles/WordTilesExercise";
import type {ExerciseHandle} from "../shell/exercise-control";
import type {ContentLessonExercise} from "../../../storage/types";

const WORD_TILES: ContentLessonExercise = {
    id: "ex-tiles",
    type: "word_tiles",
    prompt: "Order.",
    card_ids: [],
    tiles: ["yo", "hablo"],
    distractors: [],
};

const CLOZE: ContentLessonExercise = {
    id: "ex-cloze",
    type: "cloze",
    prompt: "Fill.",
    card_ids: [],
    sentence: "Yo ___ español.",
    blanks: [{accept: ["hablo"]}],
    cloze_mode: "type",
    distractors: [],
};

const FREE_TEXT: ContentLessonExercise = {
    id: "ex-free",
    type: "free_text",
    prompt: "Translate hello.",
    card_ids: [],
    accept: ["hola"],
    distractors: [],
};

const MATCHING: ContentLessonExercise = {
    id: "ex-match",
    type: "matching",
    prompt: "Match.",
    card_ids: [],
    pairs: [
        {left: "A", right: "1"},
        {left: "B", right: "2"},
    ],
    distractors: [],
};

describe("success-merge: correct answer replaces the toggle (#1218)", () => {
    it("word_tiles: a correct answer shows the success-advance, not the toggle", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <WordTilesExercise
                ref={ref}
                exercise={WORD_TILES}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
        act(() => ref.current!.submit());

        expect(
            screen.getByTestId("word-tiles-success-advance"),
        ).toBeInTheDocument();
        expect(screen.getByTestId("word-tiles-advance")).toBeInTheDocument();
        // The two redundant toggle buttons are gone.
        expect(screen.queryByTestId("word-tiles-my-answer")).toBeNull();
        expect(screen.queryByTestId("word-tiles-solution")).toBeNull();
    });

    it("word_tiles: a correct answer keeps the built sentence visible (#2494)", () => {
        // The interactive editor unmounts on submit; without an explicit
        // reveal the correctly-built sentence would vanish, leaving only the
        // success badge (the reported bug). The all-green sentence must stay.
        const ref = createRef<ExerciseHandle>();
        render(
            <WordTilesExercise
                ref={ref}
                exercise={WORD_TILES}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
        act(() => ref.current!.submit());

        const sentence = screen.getByTestId("word-tiles-correct-sentence");
        expect(sentence).toHaveTextContent("yo");
        expect(sentence).toHaveTextContent("hablo");
        expect(
            screen.getByTestId("word-tiles-correct-sentence-tile-0"),
        ).toHaveAttribute("data-correct", "true");
        // The success-advance badge is still shown alongside the sentence.
        expect(
            screen.getByTestId("word-tiles-success-advance"),
        ).toBeInTheDocument();
    });

    it("word_tiles: a WRONG answer keeps the toggle, no success-advance", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <WordTilesExercise
                ref={ref}
                exercise={WORD_TILES}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        // Place tiles in the wrong order (hablo, yo).
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        act(() => ref.current!.submit());

        expect(screen.queryByTestId("word-tiles-success-advance")).toBeNull();
        expect(screen.getByTestId("word-tiles-my-answer")).toBeInTheDocument();
        expect(screen.getByTestId("word-tiles-solution")).toBeInTheDocument();
    });

    it("word_tiles: clicking Continue triggers the forward callback", () => {
        const onAdvance = vi.fn();
        const ref = createRef<ExerciseHandle>();
        render(
            <WordTilesExercise
                ref={ref}
                exercise={WORD_TILES}
                controlled
                onAdvance={onAdvance}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
        act(() => ref.current!.submit());
        fireEvent.click(screen.getByTestId("word-tiles-advance"));
        expect(onAdvance).toHaveBeenCalledTimes(1);
    });

    it("word_tiles: WITHOUT onAdvance the toggle is kept (Review/Adaptive path)", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <WordTilesExercise
                ref={ref}
                exercise={WORD_TILES}
                controlled
                onComplete={vi.fn()}
            />,
        );
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
        act(() => ref.current!.submit());
        expect(screen.queryByTestId("word-tiles-success-advance")).toBeNull();
        expect(screen.getByTestId("word-tiles-my-answer")).toBeInTheDocument();
    });

    it("cloze: a correct answer shows the success-advance (cross-type)", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <ClozeExercise
                ref={ref}
                exercise={CLOZE}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.change(screen.getByTestId("cloze-input-0"), {
            target: {value: "hablo"},
        });
        act(() => ref.current!.submit());
        expect(screen.getByTestId("cloze-success-advance")).toBeInTheDocument();
        expect(screen.getByTestId("cloze-advance")).toBeInTheDocument();
        expect(screen.queryByTestId("cloze-my-answer")).toBeNull();
        expect(screen.queryByTestId("cloze-solution")).toBeNull();
    });

    it("free_text: a correct answer shows the success-advance", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <FreeTextExercise
                ref={ref}
                exercise={FREE_TEXT}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.change(screen.getByTestId("free-text-input"), {
            target: {value: "hola"},
        });
        act(() => ref.current!.submit());
        expect(
            screen.getByTestId("free-text-success-advance"),
        ).toBeInTheDocument();
    });

    it("matching: a correct answer shows the success-advance, not the view toggle", () => {
        const ref = createRef<ExerciseHandle>();
        render(
            <MatchingExercise
                ref={ref}
                exercise={MATCHING}
                controlled
                onAdvance={vi.fn()}
                onComplete={vi.fn()}
            />,
        );
        fireEvent.click(screen.getByTestId("matching-left-0"));
        fireEvent.click(screen.getByTestId("matching-right-0"));
        fireEvent.click(screen.getByTestId("matching-left-1"));
        fireEvent.click(screen.getByTestId("matching-right-1"));
        act(() => ref.current!.submit());
        expect(
            screen.getByTestId("matching-success-advance"),
        ).toBeInTheDocument();
        expect(screen.queryByTestId("matching-view-toggle")).toBeNull();
    });
});

/** Mounts one exercise type controlled, with ``onAdvance``, and submits a
 *  correct answer. */
function answerCorrectly(type: "word_tiles" | "cloze" | "free_text" | "matching") {
    const ref = createRef<ExerciseHandle>();
    const common = {ref, controlled: true, onAdvance: vi.fn(), onComplete: vi.fn()};
    if (type === "word_tiles") {
        render(<WordTilesExercise exercise={WORD_TILES} {...common} />);
        fireEvent.click(screen.getByTestId("word-tile-scrambled-0"));
        fireEvent.click(screen.getByTestId("word-tile-scrambled-1"));
    } else if (type === "cloze") {
        render(<ClozeExercise exercise={CLOZE} {...common} />);
        fireEvent.change(screen.getByTestId("cloze-input-0"), {target: {value: "hablo"}});
    } else if (type === "free_text") {
        render(<FreeTextExercise exercise={FREE_TEXT} {...common} />);
        fireEvent.change(screen.getByTestId("free-text-input"), {target: {value: "hola"}});
    } else {
        render(<MatchingExercise exercise={MATCHING} {...common} />);
        fireEvent.click(screen.getByTestId("matching-left-0"));
        fireEvent.click(screen.getByTestId("matching-right-0"));
        fireEvent.click(screen.getByTestId("matching-left-1"));
        fireEvent.click(screen.getByTestId("matching-right-1"));
    }
    act(() => ref.current!.submit());
}

/** The places that say "correct": the renderer's own result line and the
 *  success-advance box's badge. */
function correctConfirmations(prefix: string): Element[] {
    return Array.from(
        document.querySelectorAll(
            `[data-testid="${prefix}-result"][data-result="correct"], [data-testid="${prefix}-success-badge"]`,
        ),
    );
}

describe("success-merge: how often a correct answer is confirmed (#4174)", () => {
    it.each([
        {type: "word_tiles" as const, prefix: "word-tiles", by: "result"},
        {type: "cloze" as const, prefix: "cloze", by: "result"},
        {type: "free_text" as const, prefix: "free-text", by: "result"},
        {type: "matching" as const, prefix: "matching", by: "result"},
    ])("$type: a correct answer is confirmed once, by its $by", ({type, prefix, by}) => {
        answerCorrectly(type);
        expect(screen.getByTestId(`${prefix}-success-advance`)).toBeInTheDocument();
        const confirmations = correctConfirmations(prefix);
        expect(confirmations).toHaveLength(1);
        expect(confirmations[0]).toHaveAttribute("data-testid", `${prefix}-${by}`);
    });
});
