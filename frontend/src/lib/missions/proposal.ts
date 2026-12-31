/**
 * The daily plan's mission proposal, checked by the rules the draw follows
 * (#3852).
 *
 * Mirrors ``adaptive_learner_missions/proposal.py`` so Dexie mode refuses
 * what the server refuses: every id is a catalog entry with a supported
 * progress check, no id repeats, one to three ids, and ``weekend-learner``
 * only on a weekend. A refused proposal stores nothing; the caller falls back
 * to the draw.
 */

import { getTemplate } from "./catalog";
import { isSupportedCheck } from "./checks";
import type { MissionTemplate } from "./types";

/** The most missions a day holds, the same bound the draw clamps to. */
export const MAX_MISSIONS_PER_DAY = 3;

/** A proposal broke a rule; the message names the rule and the id. */
export class MissionProposalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MissionProposalError";
  }
}

/**
 * Return the catalog templates of a proposal, in the proposed order, or
 * refuse it on the first rule it breaks.
 *
 * @param templateIds - The ids the daily plan proposes for the day.
 * @param options.isWeekend - Whether the proposal's day is a Saturday or a Sunday.
 * @returns The catalog templates, in the proposed order.
 * @throws MissionProposalError when the proposal breaks a rule.
 *
 * @example
 * const templates = validateMissionProposal(["complete-1-lesson"], { isWeekend: false });
 */
export function validateMissionProposal(
  templateIds: readonly string[],
  options: { isWeekend: boolean },
): MissionTemplate[] {
  if (templateIds.length < 1 || templateIds.length > MAX_MISSIONS_PER_DAY) {
    throw new MissionProposalError(
      `A daily mission proposal takes 1 to ${MAX_MISSIONS_PER_DAY} template ids, got ${templateIds.length}`,
    );
  }
  if (new Set(templateIds).size !== templateIds.length) {
    throw new MissionProposalError(
      `A daily mission proposal repeats a template id: ${templateIds.join(", ")}`,
    );
  }
  return templateIds.map((id) => allowedTemplate(id, options.isWeekend));
}

function allowedTemplate(
  templateId: string,
  isWeekend: boolean,
): MissionTemplate {
  const template = getTemplate(templateId);
  if (!template) {
    throw new MissionProposalError(`Unknown mission template: ${templateId}`);
  }
  if (!isSupportedCheck(template.check_function)) {
    throw new MissionProposalError(
      `Mission template ${templateId} has no supported progress check (${template.check_function})`,
    );
  }
  if (template.id === "weekend-learner" && !isWeekend) {
    throw new MissionProposalError(
      "Mission template weekend-learner is only given on a weekend",
    );
  }
  return template;
}
