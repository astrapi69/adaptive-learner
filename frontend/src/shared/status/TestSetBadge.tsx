/**
 * TestSetBadge - marks a content set only Developer Mode lists (#4419).
 *
 * App-agnostic and props-driven: the caller supplies both texts. Renders
 * nothing for a set that is not hidden.
 *
 * @example
 * <TestSetBadge
 *   visibility={set.visibility}
 *   label="Test"
 *   hint="Only listed in Developer Mode"
 *   testId="set-x-test"
 * />
 */

import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export interface TestSetBadgeProps {
  /** The set's manifest visibility; only ``"hidden"`` gets the badge. */
  visibility?: string;
  label: string;
  /** Tooltip saying who sees the set. */
  hint: string;
  testId?: string;
}

/** "Test" pill for a hidden set; nothing for any other set. */
export default function TestSetBadge({
  visibility,
  label,
  hint,
  testId,
}: TestSetBadgeProps) {
  if (visibility !== "hidden") return null;
  return (
    <Badge
      variant="outline"
      className="shrink-0 gap-1"
      title={hint}
      data-testid={testId}
    >
      <FlaskConical className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  );
}
