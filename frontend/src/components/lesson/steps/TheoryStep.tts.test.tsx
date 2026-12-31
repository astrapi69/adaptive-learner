/**
 * The theory step's read-aloud button without a voice for its language
 * (#4170): disabled with the reason, and enabled again with a voice.
 * ``useHasVoiceFor`` is mocked: its rule is pinned in
 * ``lib/voice/speech-synthesis.test.ts`` (``hasVoiceFor``).
 */

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let voiceFound = true;

vi.mock("../../../hooks/lesson/audio/useHasVoiceFor", () => ({
  useHasVoiceFor: () => voiceFound,
}));

vi.mock("../../../hooks/ui/useI18n", () => ({
  useI18n: () => ({ t: (_k: string, fb?: string) => fb ?? _k, lang: "en" }),
}));

import TheoryStep from "./TheoryStep";
import type { ReadAloudController } from "../../../hooks/lesson/audio/useReadAloud";

const tts = {
  enabled: true,
  speaking: false,
  activeId: null,
  boundaryIndex: -1,
  speak: vi.fn(),
  stop: vi.fn(),
} as unknown as ReadAloudController;

function renderTheory() {
  render(
    <TheoryStep
      body="Quanto custa? - Wie viel kostet das?"
      stepId="s1"
      ttsLang="pt"
      tts={tts}
      lessonRewriteFn={(b) => b}
      onAnchorClick={vi.fn()}
    />,
  );
}

beforeEach(() => {
  voiceFound = true;
});

describe("TheoryStep read-aloud without a voice for its language (#4170)", () => {
  it("is disabled with the reason as tooltip and in its accessible name", () => {
    voiceFound = false;
    renderTheory();
    const button = screen.getByTestId("read-aloud-theory");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("title", "No voice available for pt");
    expect(button.getAttribute("aria-label")).toContain(
      "No voice available for pt",
    );
  });

  it("stays enabled when a voice speaks the language", () => {
    renderTheory();
    expect(screen.getByTestId("read-aloud-theory")).not.toBeDisabled();
  });
});
