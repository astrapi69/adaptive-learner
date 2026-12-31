/**
 * SetDiscoveryCard — a reusable, props-driven card for one discoverable
 * content set (EXP-034 / DIS-05).
 *
 * App-agnostic: the set metadata, the download handler, the already-downloaded
 * flag, and every label come in through props (no i18n import, no app state).
 * Renders the set name + description, a language badge, a level badge, lesson +
 * card counts, an optional trust badge + AI-checked badge, and a download
 * button (or an "already present" badge when downloaded). Token-backed Tailwind
 * only; the download button keeps a >=44px touch target.
 *
 * @example
 * <SetDiscoveryCard
 *   set={set}
 *   isDownloaded={false}
 *   onDownload={(s) => download(s)}
 *   languageLabel="DE → ES"
 *   labels={{ download: "Download", downloaded: "Already present", … }}
 * />
 */

import {
  BadgeCheck,
  Check,
  Cpu,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import DownloadProgress from "../feedback/DownloadProgress";
import TestSetBadge from "../status/TestSetBadge";

export type SetDiscoveryDownloadState =
  "idle" | "downloading" | "done" | "error";

/** The minimal structural shape this card renders (#1021). Kept local so
 *  the component stays app-agnostic — the app's richer ``SearchableSet`` is
 *  structurally assignable, and the generic ``T`` flows the real type
 *  through the callbacks unchanged. */
export interface DiscoverableSet {
  id: string;
  name: string;
  description: string;
  level: string;
  ai_validated: boolean;
  trust_level: number;
  /** EXP-048 #2321 — review standing ("authored" | "generated" | "reviewed").
   *  Drives the Durchsichtsstand badge. Absent ⇒ treated as ``"authored"``
   *  (no badge), matching the loader's normalisation. */
  review_status?: string;
  /** ``"hidden"`` marks a test set and gets the test badge (#4419). */
  visibility?: string;
}

export interface SetDiscoveryCardLabels {
  /** Download button. */
  download: string;
  /** In-flight download button. */
  downloading: string;
  /** Retry label after a failed download. */
  retry: string;
  /** "Already present" badge for a downloaded set. */
  downloaded: string;
  /** Pre-formatted lesson count, e.g. "15 lessons". */
  lessons: string;
  /** Pre-formatted card count, e.g. "450 cards". */
  cards: string;
  /** AI-checked badge label (rendered only when the set is AI-validated). */
  aiChecked: string;
  /** Trust badge label (Official / Verified / Validated); empty = no badge. */
  trust: string;
  /** Remove-set button label (rendered only when ``onRemove`` is given). */
  remove: string;
  /** Label above the per-lesson download progress bar. */
  progress: string;
  /** EXP-048 #2321 — badge for a machine-generated, not-yet-reviewed set
   *  ("Maschinell erstellt, noch nicht durchgesehen"). Neutral wording. */
  reviewGenerated: string;
  /** EXP-048 #2321 — badge for a machine-generated, reviewed set
   *  ("Durchgesehen"). */
  reviewReviewed: string;
  /** #4419 — badge and tooltip for a test set. */
  testSet: string;
  testSetHint: string;
}

export interface SetDiscoveryCardProps<
  T extends DiscoverableSet = DiscoverableSet,
> {
  set: T;
  isDownloaded: boolean;
  /** Download progress state for this card (defaults to "idle"). */
  state?: SetDiscoveryDownloadState;
  /** Per-lesson download progress, shown while ``state === "downloading"``. */
  progress?: { current: number; total: number };
  onDownload: (set: T) => void;
  /** Remove a downloaded set (deletes its lessons; keeps the index entry).
   *  Omit to hide the remove action on downloaded sets. */
  onRemove?: (set: T) => void;
  /** Pre-formatted language badge text, e.g. "DE → ES". */
  languageLabel: string;
  labels: SetDiscoveryCardLabels;
  /** #1337-follow-up — flag this set as newly added to the catalogue since the
   *  user last saw it. Renders a prominent "New" badge. Default false. */
  isNew?: boolean;
  /** Label for the "New" badge (rendered only when ``isNew``). */
  newLabel?: string;
  testId?: string;
}

export default function SetDiscoveryCard<T extends DiscoverableSet>({
  set,
  isDownloaded,
  state = "idle",
  progress,
  onDownload,
  onRemove,
  languageLabel,
  labels,
  isNew = false,
  newLabel,
  testId = "set-discovery-card",
}: SetDiscoveryCardProps<T>) {
  const downloading = state === "downloading";
  const buttonLabel =
    state === "error"
      ? labels.retry
      : downloading
        ? labels.downloading
        : labels.download;

  return (
    <Card
      className="flex flex-col gap-2 p-3"
      data-testid={testId}
      data-set-id={set.id}
    >
      <div className="flex items-start gap-2">
        <p className="grow font-medium leading-snug">{set.name}</p>
        <CardNewBadge isNew={isNew} label={newLabel} testId={`${testId}-new`} />
        <TestSetBadge
          visibility={set.visibility}
          label={labels.testSet}
          hint={labels.testSetHint}
          testId={`${testId}-test`}
        />
        {set.trust_level > 0 && labels.trust ? (
          <Badge
            variant="secondary"
            className="shrink-0"
            data-testid={`${testId}-trust`}
          >
            <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
            {labels.trust}
          </Badge>
        ) : null}
      </div>

      {set.description ? (
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {set.description}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        {languageLabel ? (
          <Badge variant="secondary" data-testid={`${testId}-language`}>
            {languageLabel}
          </Badge>
        ) : null}
        {set.level ? (
          <Badge variant="outline" data-testid={`${testId}-level`}>
            {set.level.toUpperCase()}
          </Badge>
        ) : null}
        <CardReviewBadge
          status={set.review_status}
          generatedLabel={labels.reviewGenerated}
          reviewedLabel={labels.reviewReviewed}
          testId={`${testId}-review`}
        />
        <span
          className="text-xs text-muted-foreground"
          data-testid={`${testId}-lessons`}
        >
          {labels.lessons}
        </span>
        <span
          className="text-xs text-muted-foreground"
          data-testid={`${testId}-cards`}
        >
          {labels.cards}
        </span>
        {set.ai_validated && labels.aiChecked ? (
          <span
            className="inline-flex items-center gap-1 text-xs font-medium text-success"
            data-testid={`${testId}-ai`}
            title={labels.aiChecked}
          >
            <Sparkles className="size-3" aria-hidden="true" />
            {labels.aiChecked}
          </span>
        ) : null}
      </div>

      {downloading && progress && progress.total > 0 ? (
        <DownloadProgress
          current={progress.current}
          total={progress.total}
          label={labels.progress}
          testId={`${testId}-progress`}
        />
      ) : null}

      <div className="mt-1 flex items-center justify-end gap-2">
        {isDownloaded ? (
          <>
            <Badge
              variant="outline"
              className="gap-1 text-success"
              data-testid={`${testId}-downloaded`}
            >
              <Check className="size-3" aria-hidden="true" />
              {labels.downloaded}
            </Badge>
            {onRemove ? (
              <Button
                type="button"
                variant="ghost"
                className="min-h-11 text-error"
                onClick={() => onRemove(set)}
                data-testid={`${testId}-remove`}
              >
                <Trash2 className="mr-1 size-4" aria-hidden="true" />
                {labels.remove}
              </Button>
            ) : null}
          </>
        ) : (
          <Button
            type="button"
            variant="default"
            className="min-h-11"
            disabled={downloading}
            onClick={() => onDownload(set)}
            data-testid={`${testId}-download`}
          >
            {downloading ? (
              <Loader2
                className="mr-1 size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Download className="mr-1 size-4" aria-hidden="true" />
            )}
            {buttonLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Durchsichtsstand badge (EXP-048 #2321). ``generated`` gets a NEUTRAL badge
 *  (secondary, no warning red) — the set stays visible, downloadable and
 *  normally sorted; hiding it would be the wrong read of the same information
 *  (#335). ``reviewed`` gets its own positive badge. ``authored`` (and an
 *  absent status) renders nothing: absence of a machine origin is not a defect.
 *  Extracted so the card's main render stays under the complexity gate. */
function CardReviewBadge({
  status,
  generatedLabel,
  reviewedLabel,
  testId,
}: {
  status?: string;
  generatedLabel: string;
  reviewedLabel: string;
  testId: string;
}) {
  if (status === "generated") {
    return (
      <Badge
        variant="secondary"
        className="shrink-0 gap-1"
        data-testid={testId}
        data-review="generated"
        title={generatedLabel}
      >
        <Cpu className="size-3" aria-hidden="true" />
        {generatedLabel}
      </Badge>
    );
  }
  if (status === "reviewed") {
    return (
      <Badge
        variant="outline"
        className="shrink-0 gap-1 text-success"
        data-testid={testId}
        data-review="reviewed"
        title={reviewedLabel}
      >
        <BadgeCheck className="size-3" aria-hidden="true" />
        {reviewedLabel}
      </Badge>
    );
  }
  return null;
}

/** "New" badge for a set added to the catalogue since the user last saw it
 *  (#1339). Renders nothing unless flagged + labelled. Extracted so the card's
 *  main render stays under the complexity gate. */
function CardNewBadge({
  isNew,
  label,
  testId,
}: {
  isNew: boolean;
  label?: string;
  testId: string;
}) {
  if (!isNew || !label) return null;
  return (
    <Badge
      variant="default"
      className="shrink-0 gap-1"
      data-testid={testId}
      data-new="true"
      title={label}
    >
      <Sparkles className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  );
}
