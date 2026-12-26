/**
 * #4141 — the Lesson Creator's live exercise preview.
 *
 * The preview renders the exercise being edited with the real renderer,
 * shows a hint instead while the draft is incomplete, follows the draft
 * after a short delay, and writes nothing for the learner: answering and
 * revealing a hint in it reach no storage write.
 */

import "@testing-library/jest-dom/vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import type {ReactNode} from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

/** Every storage method the subtree calls, as ``namespace.method``. */
const storageCalls: string[] = [];

vi.mock("../../../storage", () => ({
    getStorage: () =>
        new Proxy(
            {},
            {
                get: (_target, namespace) =>
                    new Proxy(
                        {},
                        {
                            get: (_inner, method) =>
                                (..._args: unknown[]) => {
                                    storageCalls.push(
                                        `${String(namespace)}.${String(method)}`,
                                    );
                                    return Promise.resolve(undefined);
                                },
                        },
                    ),
            },
        ),
}));

vi.mock("../../../lib/hints/hintPref", () => ({
    readHintsEnabled: () => true,
    readHintXpCost: () => 5,
}));

// The real provider loads its catalog through storage, which the recording
// mock above answers with ``undefined``; the fallback texts suffice here.
vi.mock("../../../hooks/ui/useI18n", () => ({
    useI18n: () => ({
        t: (key: string, fallback?: string) => fallback ?? key,
        lang: "en",
        setLang: () => {},
    }),
    I18nProvider: ({children}: {children: ReactNode}) => children,
}));

import ExercisePreview, {PREVIEW_DELAY_MS, previewContextOf} from "./ExercisePreview";
import {I18nProvider} from "../../../hooks/ui/useI18n";
import {setUserId} from "../../../lib/learning/learnerState";
import type {ContentLessonExercise} from "../../../storage/types";

function freeText(prompt: string): ContentLessonExercise {
    return {
        id: "ex-preview",
        type: "free_text",
        prompt,
        card_ids: [],
        accept: ["Merci"],
        distractors: [],
    };
}

function typedCloze(prompt: string): ContentLessonExercise {
    return {
        id: "ex-cloze",
        type: "cloze",
        prompt,
        card_ids: [],
        accept: [],
        distractors: [],
        sentence: "Je ___ Anna.",
        blanks: [{accept: ["suis"]}],
    };
}

function renderPreview(exercise: ContentLessonExercise, valid = true) {
    return render(
        <I18nProvider>
            <ExercisePreview exercise={exercise} valid={valid} />
        </I18nProvider>,
    );
}

/** A call that changes stored data (anything but a read). */
const isWrite = (call: string) => !/\.(get|list|read|load|has|count)/i.test(call);

beforeEach(() => {
    localStorage.clear();
    setUserId("learner-1");
    storageCalls.length = 0;
});

afterEach(() => {
    vi.useRealTimers();
});

describe("ExercisePreview (#4141)", () => {
    it("renders the edited exercise with the real renderer", () => {
        renderPreview(freeText("How do you say 'Thank you'?"));
        const preview = screen.getByTestId("create-lesson-preview");
        expect(preview).toContainElement(screen.getByTestId("free-text-exercise"));
        expect(preview).toHaveTextContent("How do you say 'Thank you'?");
    });

    it("shows a hint instead of the exercise while the draft is incomplete", () => {
        renderPreview(freeText(""), false);
        expect(screen.getByTestId("create-lesson-preview-incomplete")).toBeInTheDocument();
        expect(screen.queryByTestId("free-text-exercise")).not.toBeInTheDocument();
    });

    it("answering and revealing a hint write nothing for the learner", async () => {
        renderPreview(freeText("How do you say 'Thank you'?"));
        fireEvent.click(screen.getByTestId("free-text-hint-button-reveal"));
        fireEvent.change(screen.getByTestId("free-text-input"), {
            target: {value: "Merci"},
        });
        await act(async () => {
            fireEvent.click(screen.getByTestId("free-text-submit"));
        });
        expect(screen.getByTestId("free-text-result")).toBeInTheDocument();
        expect(storageCalls.filter(isWrite)).toEqual([]);
    });

    it("follows the draft after the delay, not on every keystroke", () => {
        vi.useFakeTimers();
        const view = renderPreview(freeText("First prompt"));
        view.rerender(
            <I18nProvider>
                <ExercisePreview exercise={freeText("Second prompt")} valid />
            </I18nProvider>,
        );
        const preview = screen.getByTestId("create-lesson-preview");
        expect(preview).toHaveTextContent("First prompt");
        act(() => {
            vi.advanceTimersByTime(PREVIEW_DELAY_MS);
        });
        expect(preview).toHaveTextContent("Second prompt");
        expect(preview).not.toHaveTextContent("First prompt");
    });

    it.each([
        ["free text", freeText, "free-text-input"],
        ["typed cloze", typedCloze, "cloze-input-0"],
    ])("leaves the focus in the editor (%s, #4278)", (_type, build, answerField) => {
        vi.useFakeTimers();
        const page = (prompt: string) => (
            <I18nProvider>
                <input data-testid="editor-field" />
                <ExercisePreview exercise={build(prompt)} valid />
            </I18nProvider>
        );
        const {rerender} = render(page("First"));
        expect(screen.getByTestId(answerField)).not.toHaveFocus();

        screen.getByTestId("editor-field").focus();
        rerender(page("Second"));
        act(() => vi.advanceTimersByTime(PREVIEW_DELAY_MS));
        expect(screen.getByTestId("create-lesson-preview")).toHaveTextContent("Second");
        expect(screen.getByTestId("editor-field")).toHaveFocus();
    });

    it("an incomplete draft shows the hint at once, a completed one after the delay", () => {
        vi.useFakeTimers();
        const view = renderPreview(freeText("First prompt"));
        view.rerender(
            <I18nProvider>
                <ExercisePreview exercise={freeText("")} valid={false} />
            </I18nProvider>,
        );
        expect(screen.getByTestId("create-lesson-preview-incomplete")).toBeInTheDocument();
        view.rerender(
            <I18nProvider>
                <ExercisePreview exercise={freeText("Second prompt")} valid />
            </I18nProvider>,
        );
        expect(screen.getByTestId("create-lesson-preview-incomplete")).toBeInTheDocument();
        act(() => {
            vi.advanceTimersByTime(PREVIEW_DELAY_MS);
        });
        expect(screen.getByTestId("create-lesson-preview")).toHaveTextContent("Second prompt");
    });
});

describe("previewContextOf (#4141)", () => {
    it.each([
        [
            "a chosen pair and domain pass through",
            {targetLanguage: "fr", sourceLanguage: "de", domain: "language"},
            {targetLanguage: "fr", sourceLanguage: "de", domain: "language"},
        ],
        [
            "empty values (not chosen yet) become null",
            {targetLanguage: "", sourceLanguage: "", domain: ""},
            {targetLanguage: null, sourceLanguage: null, domain: null},
        ],
    ])("%s", (_name, meta, expected) => {
        expect(previewContextOf(meta)).toEqual(expected);
    });
});
