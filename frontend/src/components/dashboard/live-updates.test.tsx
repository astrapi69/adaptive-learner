/**
 * The open dashboard follows changes made behind it (#4349, #4351).
 *
 * One storage stand-in with real contents: a set whose lessons the device
 * does not hold yet, the learner's paused lesson in it and one due review.
 * The changes go through the code that makes them in the app: the
 * downloads of a restored backup, and "Start fresh" of the recovery notice.
 */

import "@testing-library/jest-dom/vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SOURCE = "astrapi69/adaptive-learner-content";
const SET = "ja-a1-from-de";
const LESSON = "02-zahlen.json";
const TITLE = "Zahlen von 1 bis 10";
const USER = "user-1";

const device = { downloaded: false, learned: true };

const progressRow = {
  id: "p1",
  user_id: USER,
  source: SOURCE,
  set_id: SET,
  lesson_filename: LESSON,
  status: "paused",
  step_results: {},
  score_correct: 0,
  score_total: 1,
  time_spent_seconds: 0,
  started_at: "2026-12-01T09:00:00Z",
  completed_at: null,
  paused_at: "2026-12-01T09:05:00Z",
  abandoned_at: null,
  updated_at: "2026-12-01T09:05:00Z",
};

const reviewRow = {
  id: "e1",
  user_id: USER,
  set_id: SET,
  lesson_id: LESSON,
  exercise_id: "ex-1",
  element_key: "ichi",
  element_type: "vocabulary",
  user_answer: "ni",
  correct_answer: "ichi",
  error_count: 2,
  correct_streak: 0,
  last_error_at: "2026-12-01T09:00:00Z",
  last_attempt_at: "2026-12-01T09:00:00Z",
  mastered: false,
  mastered_at: null,
  created_at: "2026-12-01T09:00:00Z",
  updated_at: "2026-12-01T09:00:00Z",
  overdue: true,
};

const storage = {
  lessonProgress: { list: async () => (device.learned ? [progressRow] : []) },
  elementErrors: {
    list: async () => (device.learned ? [reviewRow] : []),
    reviewQueue: async () => (device.learned ? [reviewRow] : []),
  },
  learningData: {
    deleteLearningData: async () => {
      device.learned = false;
      return { lessonsDeleted: 1, cardsDeleted: 1 };
    },
  },
  contentLoader: {
    listSets: async () => ({
      sets: [
        {
          source: SOURCE,
          id: SET,
          title: "Japanisch A1",
          cached_version: device.downloaded ? "1.0.0" : null,
        },
      ],
      sources: [{ source: SOURCE, branch: "main" }],
    }),
    listLessons: async () => ({
      set_id: SET,
      source: SOURCE,
      version: null,
      lessons: device.downloaded ? [LESSON] : [],
    }),
    getLesson: async () => {
      if (!device.downloaded) throw new Error("not downloaded");
      return { title: TITLE, estimated_minutes: 5, steps: [] };
    },
  },
};

vi.mock("../../storage", () => ({ getStorage: () => storage }));
vi.mock("../../lib/learning/learnerState", () => ({
  readLearnerState: () => ({ userId: USER }),
}));
vi.mock("../../hooks/ui/useI18n", () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    lang: "en",
  }),
}));

import { restoreContentReferences } from "../../lib/backup/references";
import { restartRecoverySet } from "../../lib/content/recovery/jkz-recovery-service";
import { GAMIFICATION_PREF_KEYS } from "../../lib/gamification/gamificationPref";
import { RETENTION_PREF_KEY } from "../../lib/learning/pausedRetentionPref";
import type { BackupPayload } from "../../types/domain";
import NavReviewsBadge from "../nav/NavReviewsBadge";
import ContinueLearning from "./ContinueLearning";
import DailyPlan from "./DailyPlan";
import FocusAreasCard from "./FocusAreasCard";
import PausedLessonsCard from "./PausedLessonsCard";
import ReviewQueueCard from "./ReviewQueueCard";

/** The background downloads a restore starts, as the app runs them. */
async function downloadFromBackup(outcome: "downloaded" | "held") {
  const payload = {
    content_set_refs: [{ source: SOURCE, set_id: SET, title: "Japanisch A1" }],
  } as unknown as BackupPayload;
  await restoreContentReferences(payload, {
    loader: {
      listSets: storage.contentLoader.listSets as never,
      downloadSet: async () => {
        device.downloaded = outcome === "downloaded";
        return outcome;
      },
    },
    online: true,
    t: (_key, fallback) => fallback,
    notify: { info: vi.fn(), success: vi.fn(), warning: vi.fn() },
  });
}

/** Let every pending read of a mounted card finish. */
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

const renderCard = (card: ReactElement) =>
  render(<MemoryRouter>{card}</MemoryRouter>);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(GAMIFICATION_PREF_KEYS.dailyPlanEnabled, "true");
  // #1312: no retention window, or the fixed pause date ages out of the card.
  localStorage.setItem(RETENTION_PREF_KEY, "0");
  device.downloaded = false;
  device.learned = true;
});

const TITLE_CARDS: [string, () => ReactElement][] = [
  ["continue learning", () => <ContinueLearning userId={USER} />],
  ["paused lessons", () => <PausedLessonsCard userId={USER} />],
  ["daily plan", () => <DailyPlan userId={USER} />],
];

const REVIEW_CARDS: [string, () => ReactElement, string][] = [
  ["due reviews", () => <ReviewQueueCard userId={USER} />, "review-queue-card"],
  ["focus areas", () => <FocusAreasCard userId={USER} />, "focus-areas-card"],
  ["reviews in the header", () => <NavReviewsBadge />, "nav-reviews-badge"],
];

describe("a set arrives in the background (#4349)", () => {
  it.each(TITLE_CARDS)("%s names the lesson", async (_name, card) => {
    const { container } = renderCard(card());
    await settle();
    expect(container).not.toHaveTextContent(TITLE);

    await act(() => downloadFromBackup("downloaded"));

    await waitFor(() => expect(container).toHaveTextContent(TITLE));
  });

  it.each(REVIEW_CARDS)("%s appear", async (_name, card, testId) => {
    renderCard(card());
    await settle();
    expect(screen.queryByTestId(testId)).not.toBeInTheDocument();

    await act(() => downloadFromBackup("downloaded"));

    expect(await screen.findByTestId(testId)).toBeInTheDocument();
  });

  it("reads nothing again when no set was downloaded", async () => {
    const listSets = vi.spyOn(storage.contentLoader, "listSets");
    renderCard(<PausedLessonsCard userId={USER} />);
    await settle();
    listSets.mockClear();

    await act(() => downloadFromBackup("held"));
    await settle();

    // The one read is the download's own look at the device.
    expect(listSets).toHaveBeenCalledTimes(1);
    listSets.mockRestore();
  });
});

describe("a set is started fresh (#4351)", () => {
  beforeEach(() => {
    device.downloaded = true;
  });

  it.each(TITLE_CARDS)("%s drops the lesson", async (_name, card) => {
    const { container } = renderCard(card());
    await waitFor(() => expect(container).toHaveTextContent(TITLE));

    await act(() => restartRecoverySet(SET));

    await waitFor(() => expect(container).not.toHaveTextContent(TITLE));
  });

  it.each(REVIEW_CARDS)("%s disappear", async (_name, card, testId) => {
    renderCard(card());
    expect(await screen.findByTestId(testId)).toBeInTheDocument();

    await act(() => restartRecoverySet(SET));

    await waitFor(() =>
      expect(screen.queryByTestId(testId)).not.toBeInTheDocument(),
    );
  });
});
