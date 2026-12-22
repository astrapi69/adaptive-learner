/**
 * LessonTtsControls without a voice for the lesson's language (#4170):
 * "Read all" is off with the reason and the notice shows before any read;
 * with a voice, or while a run already plays (so it can stop), it stays on.
 * ``useHasVoiceFor`` is mocked: its own rule is pinned in
 * ``lib/voice/speech-synthesis.test.ts`` (``hasVoiceFor``).
 */

import {render, screen} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";

import type {ReadAloudController} from "../../../hooks/lesson/audio/useReadAloud";
import type {ContentLesson} from "../../../storage/types";

let voiceFound = true;

vi.mock("../../../hooks/lesson/audio/useHasVoiceFor", () => ({
    useHasVoiceFor: () => voiceFound,
}));

vi.mock("../../../hooks/ui/useI18n", () => ({
    useI18n: () => ({
        lang: "en",
        t: (_key: string, fallback?: string) => fallback ?? _key,
    }),
}));

import LessonTtsControls from "./LessonTtsControls";

const LESSON = {target_language: "pt"} as unknown as ContentLesson;

/** A controller with nothing playing, the last read having found a voice. */
function tts(overrides: Partial<ReadAloudController> = {}): ReadAloudController {
    return {
        enabled: true,
        speaking: false,
        voiceAvailable: true,
        speed: 1,
        setSpeed: vi.fn(),
        stop: vi.fn(),
        ...overrides,
    } as unknown as ReadAloudController;
}

function renderControls(isContinuous = false) {
    render(
        <LessonTtsControls
            isSummary={false}
            lesson={LESSON}
            tts={tts({speaking: isContinuous})}
            autoRead={false}
            toggleAutoRead={vi.fn()}
            startContinuous={vi.fn()}
            isContinuous={isContinuous}
            continuousAvailable
        />,
    );
}

beforeEach(() => {
    voiceFound = true;
});

describe("LessonTtsControls: no voice for the lesson's language (#4170)", () => {
    it("turns Read all off with the reason and shows the notice before any read", () => {
        voiceFound = false;
        renderControls();
        const readAll = screen.getByTestId("lesson-tts-readall");
        expect(readAll).toBeDisabled();
        expect(readAll).toHaveAttribute("title", "No voice available for pt");
        expect(readAll.getAttribute("aria-label")).toContain("No voice available for pt");
        expect(screen.getByTestId("lesson-tts-novoice")).toHaveTextContent(
            "No voice available for pt",
        );
    });

    it("keeps Read all on and shows no notice when a voice speaks the language", () => {
        renderControls();
        expect(screen.getByTestId("lesson-tts-readall")).not.toBeDisabled();
        expect(screen.queryByTestId("lesson-tts-novoice")).toBeNull();
    });

    it("keeps a playing run stoppable even without a voice", () => {
        voiceFound = false;
        renderControls(true);
        expect(screen.getByTestId("lesson-tts-readall")).not.toBeDisabled();
    });
});
