/**
 * Set-completion review (#2792) — every mistake of one set, in one place.
 *
 * Finishing a set used to end in a trophy card: "all N lessons done", a link
 * back to the set, and not one number about what went wrong. Everything needed
 * for a real review was already recorded per element (error count, mastery,
 * the learner's own wrong answer) and never surfaced set-wide.
 *
 * The page is read-only and storage-agnostic: it pulls the rows through
 * ``getStorage()`` (backend in API mode, IndexedDB in Dexie mode) and hands
 * them to the pure aggregator {@link buildSetReview}, so the maths is tested
 * without a storage mock and the view stays a renderer. The sections
 * themselves are {@link ReviewReport} (#3124), shared with the detailed
 * end-of-lesson evaluation, so the two views never drift apart.
 */

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";

import ReviewReport from "../../components/progress/ReviewReport";
import OtherUsersNotice from "../../components/backup/OtherUsersNotice";
import { useI18n } from "../../hooks/ui/useI18n";
import { useOtherUsersNotice } from "../../hooks/learning/useOtherUsersNotice";
import { makeLessonLoader } from "../../lib/srs/element-label-resolver";
import {
  buildSetReview,
  weakAreaLabelRows,
  type SetReview,
} from "../../lib/statistics/set-review";
import { useElementLabels } from "../../hooks/learning/useElementLabels";
import { readLearnerState } from "../../lib/learning/learnerState";
import PageContainer from "../../shared/layout/PageContainer";
import { getStorage } from "../../storage";

export default function SetSummary() {
  const { setId = "" } = useParams();
  const { t } = useI18n();
  const userId = readLearnerState().userId;
  const otherUserIds = useOtherUsersNotice(userId ?? "");
  const [review, setReview] = useState<SetReview | null>(null);
  const [setTitle, setSetTitle] = useState<string>(setId);
  const [loading, setLoading] = useState(true);
  const labelRows = useMemo(() => weakAreaLabelRows(review), [review]);
  const loadLesson = useMemo(
    () => makeLessonLoader(getStorage().contentLoader),
    [],
  );
  const elementLabels = useElementLabels(labelRows, loadLesson);
  const [lessonTitles, setLessonTitles] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );

  useEffect(() => {
    let cancelled = false;
    // A lesson that cannot be loaded keeps its file name.
    void Promise.all(
      (review?.byLesson ?? []).map(({ lessonId }) =>
        loadLesson(setId, lessonId).then(
          (lesson): [string, string][] => [[lessonId, lesson.title]],
          () => [],
        ),
      ),
    ).then((titles) => {
      if (!cancelled) setLessonTitles(new Map(titles.flat()));
    });
    return () => {
      cancelled = true;
    };
  }, [review, setId, loadLesson]);

  useEffect(() => {
    if (!setId) return;
    const userId = readLearnerState().userId;
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      const storage = getStorage();
      const [errors, progress] = await Promise.all([
        storage.elementErrors
          .list(userId, { setId, includeMastered: true })
          .catch(() => []),
        storage.lessonProgress.list(userId).catch(() => []),
      ]);
      if (cancelled) return;
      setReview(buildSetReview({ setId, errors, progress }));
      // The title is decoration: a miss leaves the raw id, never an error.
      void storage.contentLoader
        .listSets()
        .then(({ sets }) => {
          if (cancelled) return;
          const match = sets.find((s) => s.id === setId);
          if (match?.title) setSetTitle(match.title);
        })
        .catch(() => undefined);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [setId]);

  if (loading) {
    return (
      <PageContainer>
        <div
          className="flex items-center gap-2 text-fg-muted"
          data-testid="set-summary-loading"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {t("common.loading", "Loading …")}
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <main data-testid="set-summary">
        <OtherUsersNotice otherUserIds={otherUserIds} />
        <h1 className="wrap-anywhere text-xl font-semibold text-fg-primary">
          {t("set_summary.title", "Review: {set}").replace("{set}", setTitle)}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          {t("set_summary.subtitle", "Every mistake in this set at a glance")}
        </p>

        <ReviewReport
          review={review}
          t={t}
          testIdPrefix="set-summary"
          showByLesson
          elementLabels={elementLabels}
          lessonTitles={lessonTitles}
          practiceHref={`/review/${encodeURIComponent(setId)}`}
          backHref={`/content/set/${encodeURIComponent(setId)}`}
        />
      </main>
    </PageContainer>
  );
}
