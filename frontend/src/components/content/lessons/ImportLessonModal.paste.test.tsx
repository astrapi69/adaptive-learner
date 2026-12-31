/**
 * The Import Lesson wizard with a pasted text (#4370): the learner copied an
 * AI's answer on the phone. The storage is mocked; the reading rules and the
 * use case have their own suites.
 */

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const saveUserSet = vi.fn();
vi.mock("../../../storage", () => ({
  getStorage: () => ({
    contentLoader: { listSets: async () => ({ sets: [] }), saveUserSet },
  }),
}));
vi.mock("../../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    lang: "en",
  }),
}));
vi.mock("../../../utils/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn() },
}));

import { generateLessonFromAnalysis } from "../../../lib/content/analysis/analysis-to-lesson";
import { lessonJson } from "../../../lib/content/lesson/lesson-export";
import { notify } from "../../../utils/notify";
import ImportLessonModal, {
  type ImportLessonModalProps,
} from "./ImportLessonModal";

const lesson = (topic: string) =>
  lessonJson(
    generateLessonFromAnalysis(
      {
        topic,
        summary: "Food.",
        vocabulary: ["one", "two", "three", "four"].map((word) => ({
          word,
          translation: `${word}-x`,
          example: `${word}.`,
        })),
      },
      { id: `analysis-${topic}` },
    ),
  );
const ANSWER = `Here you are:\n\`\`\`json\n${lesson("Travel")}\n\`\`\``;

const clipboard = { readText: vi.fn(), writeText: vi.fn() };
const setClipboard = (value: unknown) =>
  Object.defineProperty(navigator, "clipboard", { value, configurable: true });

function open(props: Partial<ImportLessonModalProps> = {}) {
  const onImported = vi.fn();
  const onCancel = vi.fn();
  render(
    <ImportLessonModal
      open
      onCancel={onCancel}
      onImported={onImported}
      {...props}
    />,
  );
  return { onImported, onCancel };
}

const step = () => screen.getByTestId("import-lesson-step").textContent;
const type = (value: string) =>
  fireEvent.change(screen.getByTestId("import-lesson-text"), {
    target: { value },
  });
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
function check(text: string) {
  type(text);
  click("import-lesson-check");
}

beforeEach(() => {
  vi.clearAllMocks();
  saveUserSet.mockResolvedValue({ id: "imported-travel" });
  clipboard.writeText.mockResolvedValue(undefined);
  setClipboard(clipboard);
});
afterEach(() => setClipboard(undefined));

describe("ImportLessonModal - a pasted lesson (#4370)", () => {
  it("leads from the text over the preview to the opened lesson", async () => {
    const onOpenLesson = vi.fn();
    const { onImported } = open({ onOpenLesson });
    expect(step()).toBe("Step 1 of 3: Insert");
    expect(screen.getByTestId("import-lesson-check")).toBeDisabled();

    check(ANSWER);
    expect(step()).toBe("Step 2 of 3: Check");
    expect(screen.getByTestId("import-lesson-preview")).toHaveTextContent(
      "Travel",
    );
    expect(saveUserSet).not.toHaveBeenCalled();

    click("import-lesson-confirm");
    expect(await screen.findByTestId("import-lesson-done")).toHaveTextContent(
      "Travel",
    );
    expect(step()).toBe("Step 3 of 3: Done");
    expect(onImported).toHaveBeenCalledOnce();
    click("import-lesson-open");
    expect(onOpenLesson).toHaveBeenCalledWith({ id: "imported-travel" });
  });

  it("names every lesson when the answer holds several", () => {
    open();
    check(`${lesson("Travel")}\n${lesson("Food")}`);
    expect(
      [...screen.getByTestId("import-lesson-list").children].map(
        (item) => item.textContent,
      ),
    ).toEqual(["Travel", "Food"]);
  });

  it("stays on the check when the lesson cannot be saved", async () => {
    saveUserSet.mockRejectedValue(new Error("disk full"));
    const { onImported } = open();
    check(ANSWER);
    click("import-lesson-confirm");
    await waitFor(() => expect(notify.error).toHaveBeenCalledOnce());
    expect(step()).toBe("Step 2 of 3: Check");
    expect(screen.getByTestId("import-lesson-confirm")).toBeEnabled();
    expect(onImported).not.toHaveBeenCalled();
  });

  it("keeps the text on the way back", () => {
    open();
    check(ANSWER);
    click("import-lesson-back");
    expect(screen.getByTestId("import-lesson-text")).toHaveValue(ANSWER);
  });
});

describe("ImportLessonModal - the clipboard button (#4370)", () => {
  it("pastes and checks with one tap", async () => {
    clipboard.readText.mockResolvedValue(ANSWER);
    open();
    click("import-lesson-paste");
    expect(await screen.findByTestId("import-lesson-preview")).toBeVisible();
  });

  it("says how to paste when the browser refuses", async () => {
    clipboard.readText.mockRejectedValue(new Error("NotAllowedError"));
    open();
    click("import-lesson-paste");
    expect(
      await screen.findByTestId("import-lesson-paste-blocked"),
    ).toHaveTextContent("Tap into the field");
    expect(step()).toBe("Step 1 of 3: Insert");
  });

  it("stays on the first step when the clipboard is empty", async () => {
    clipboard.readText.mockResolvedValue("");
    open();
    click("import-lesson-paste");
    await waitFor(() => expect(clipboard.readText).toHaveBeenCalled());
    expect(step()).toBe("Step 1 of 3: Insert");
    expect(screen.queryByTestId("import-lesson-paste-blocked")).toBeNull();
  });

  it("is not offered where the browser cannot read the clipboard", () => {
    setClipboard(undefined);
    open();
    expect(screen.queryByTestId("import-lesson-paste")).toBeNull();
    expect(screen.getByTestId("import-lesson-text")).toBeVisible();
  });
});

describe("ImportLessonModal - a text that is no lesson (#4370)", () => {
  it("keeps the field while the learner replaces a broken text", () => {
    open();
    check('{"id": "x",}');
    expect(screen.getByTestId("import-lesson-error")).toBeVisible();
    expect(screen.getByTestId("import-lesson-confirm")).toBeDisabled();
    type("");
    expect(screen.getByTestId("import-lesson-text")).toBeVisible();
    check(ANSWER);
    expect(screen.getByTestId("import-lesson-preview")).toBeVisible();
    expect(screen.queryByTestId("import-lesson-text")).toBeNull();
  });

  it("copies a message with the reason for the AI", async () => {
    open();
    check('{"id": "x", "title": "X"}');
    click("import-lesson-copy-message");
    await waitFor(() => expect(notify.success).toHaveBeenCalledOnce());
    const [message] = clipboard.writeText.mock.calls[0];
    expect(message).toContain("steps");
    expect(message).not.toContain("{error}");
  });

  it("says that a cut off answer is incomplete", () => {
    open();
    check(ANSWER.slice(0, 200));
    expect(screen.getByTestId("import-lesson-error")).toHaveTextContent(
      "incomplete",
    );
    expect(screen.getByTestId("import-lesson-copy-message")).toBeVisible();
  });

  const TABLE = "a;A\nb;B\nc;C\nd;D";
  const TEXT = "A sentence about conditioning. ".repeat(5);

  it.each([
    ["a table", TABLE, "import-lesson-continue-table", "onContinueAsTable"],
    ["a running text", TEXT, "import-lesson-continue-text", "onContinueAsText"],
  ])("hands %s to the place that reads it", (_label, text, button, prop) => {
    const onContinue = vi.fn();
    open({ [prop]: onContinue });
    check(text);
    expect(screen.queryByTestId("import-lesson-copy-message")).toBeNull();
    click(button);
    expect(onContinue).toHaveBeenCalledWith(text);
  });

  it("says what can be pasted when it recognises nothing", () => {
    open();
    check("Hello");
    expect(screen.getByTestId("import-lesson-error")).toHaveTextContent(
      "No lesson found",
    );
  });

  it("offers no text field for a broken file", async () => {
    open();
    fireEvent.change(screen.getByTestId("import-lesson-file"), {
      target: { files: [new File(['{"id": "x",}'], "x.json")] },
    });
    expect(await screen.findByTestId("import-lesson-error")).toBeVisible();
    expect(screen.queryByTestId("import-lesson-text")).toBeNull();
    expect(screen.queryByTestId("import-lesson-check")).toBeNull();
  });
});
