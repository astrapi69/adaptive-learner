/**
 * AIX-03 (EXP-036) — content quality gate for AI-generated exercises.
 *
 * The AIX-01 defensive parser ({@link parseGeneratedExercises}) guarantees
 * the cards are *structurally* valid (right shape, required fields). It
 * does NOT judge whether an exercise is any GOOD: a trivial question, a
 * one-character answer, a distractor identical to the answer, or two cards
 * asking the same thing all pass the parser. This deterministic gate (no
 * AI call) drops the bad ones and flags soft issues as warnings.
 *
 * Pipeline position:  AI -> Parser (AIX-01) -> Quality Gate (AIX-03) -> ...
 *
 * Rejections (the card is removed):
 *   - a later duplicate (same question OR same answer set as an earlier card)
 *   - the answer is a single word that also appears in the question
 *   - the answer is shorter than two characters
 *   - a matching card with fewer than three pairs
 *   - a distractor equal to the correct answer
 *
 * Warnings (the card is kept, the set is flagged):
 *   - all distractors identical
 *   - a cloze with fewer than two distractors
 *   - every exercise is the same type (recommend more variety)
 *   - at least the lesson minimum of exercises but fewer than the
 *     minimum of types (``QUALITY``, #3405)
 *   - question and answer appear to be in different scripts
 *
 * Library-grade: pure functions, no app-state / network imports.
 */

import type { GeneratedCard, ValidCard } from "./exercise-generation-parser";
import { extensionPayloadErrors, isExtensionCard } from "./extension-cards";
import { QUALITY_MINIMUMS as QUALITY } from "learn-content-engine/rules";

/** A parsed, structurally-valid CORE AI card (AIX-01 output). The core
 *  distribution keys off this union, so it stays CORE-only; extension cards
 *  travel as {@link GeneratedCard}. */
export type ExerciseCard = ValidCard;

/** Machine-readable warning code (the UI may localize by code). */
export type QualityWarningCode =
  | "all_distractors_identical"
  | "cloze_few_distractors"
  | "single_type"
  | "low_type_variety"
  | "language_mismatch";

/** A non-fatal quality issue. */
export interface QualityWarning {
  code: QualityWarningCode;
  /** Human-readable English detail (for logs / debug). */
  message: string;
  /** Index into the PASSED list when the warning is card-specific. */
  cardIndex?: number;
}

/** Outcome of the quality gate. */
export interface QualityResult {
  /** Cards that passed (input order preserved). */
  passed: GeneratedCard[];
  /** Cards dropped for a hard quality reason. */
  rejected: GeneratedCard[];
  /** Soft issues on the passed set. */
  warnings: QualityWarning[];
}

const MIN_ANSWER_LENGTH = 2;
/** #3405 - the engine's numbers via the app's mirror ``QUALITY``, which a
 *  test pins equal to ``QUALITY_MINIMUMS``. The mirror, not the engine
 *  import, keeps ``learn-content-engine/rules`` out of the shared chunks
 *  (#3222 convention). */
const MIN_MATCHING_PAIRS = QUALITY.minMatchingPairs;

function norm(value: string): string {
  return value.trim().toLowerCase();
}

/** The correct answer(s) carried by a card. */
function answersOf(card: ExerciseCard): string[] {
  switch (card.type) {
    case "cloze":
      return [card.answer];
    case "word_tiles":
      return [card.answer];
    case "free_text":
      return card.accepts;
    case "matching":
      return card.pairs.map((pair) => pair.right);
    case "picture_choice":
      return card.options
        .filter((option) => option.is_correct)
        .map((o) => o.label);
    case "multiple_choice":
      return card.options
        .filter((option) => option.is_correct)
        .map((o) => o.text);
    default:
      return [];
  }
}

/** The distractors carried by a card (empty for types without them). */
function distractorsOf(card: ExerciseCard): string[] {
  switch (card.type) {
    case "cloze":
    case "free_text":
      return card.distractors;
    case "picture_choice":
      return card.options
        .filter((option) => !option.is_correct)
        .map((o) => o.label);
    case "multiple_choice":
      return card.options
        .filter((option) => !option.is_correct)
        .map((o) => o.text);
    default:
      return [];
  }
}

/** A stable signature for duplicate-answer detection. */
function answerSignature(card: ExerciseCard): string {
  return answersOf(card).map(norm).filter(Boolean).sort().join("|");
}

/** Split a question into normalized word tokens. */
function questionWords(question: string): Set<string> {
  return new Set(
    question
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean),
  );
}

/** True when ``answer`` is a single word that also appears in ``question``. */
function answerEchoesQuestion(question: string, answer: string): boolean {
  const trimmed = answer.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return questionWords(question).has(trimmed.toLowerCase());
}

/** Unicode codepoint ranges mapped to a script name (first match wins). */
const SCRIPT_RANGES: ReadonlyArray<readonly [number, number, string]> = [
  [0x4e00, 0x9fff, "cjk"],
  [0x3040, 0x30ff, "cjk"],
  [0x3400, 0x4dbf, "cjk"],
  [0xac00, 0xd7af, "hangul"],
  [0x0400, 0x04ff, "cyrillic"],
  [0x0370, 0x03ff, "greek"],
  [0x0900, 0x097f, "devanagari"],
  [0x0600, 0x06ff, "arabic"],
];

/** Script of a single codepoint; defaults to ``latin``. */
function scriptOfCodePoint(code: number): string {
  for (const [lo, hi, name] of SCRIPT_RANGES) {
    if (code >= lo && code <= hi) return name;
  }
  return "latin";
}

/** Dominant Unicode script of ``text`` (letters only), or null. */
function dominantScript(text: string): string | null {
  const counts: Record<string, number> = {};
  for (const ch of text) {
    if (!/\p{L}/u.test(ch)) continue;
    const script = scriptOfCodePoint(ch.codePointAt(0) ?? 0);
    counts[script] = (counts[script] ?? 0) + 1;
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [script, count] of Object.entries(counts)) {
    if (count > bestCount) {
      best = script;
      bestCount = count;
    }
  }
  return best;
}

/** Hard-reject check for a single card. Returns a reason or null. */
function rejectionReason(card: ExerciseCard): string | null {
  if (card.type === "matching" && card.pairs.length < MIN_MATCHING_PAIRS) {
    return `matching has fewer than ${MIN_MATCHING_PAIRS} pairs`;
  }
  const answers = answersOf(card);
  const distractors = distractorsOf(card).map(norm);
  // Too-short answer: applies to every answer-bearing type.
  if (card.type !== "matching") {
    for (const answer of answers) {
      if (answer.trim().length < MIN_ANSWER_LENGTH) {
        return "answer shorter than two characters";
      }
    }
  }
  // Echo (answer is a word already in the question): only meaningful for
  // types whose question is a self-contained prompt. A CLOZE answer can
  // legitimately reappear elsewhere in its own sentence, so it is exempt.
  if (card.type === "free_text" || card.type === "picture_choice") {
    for (const answer of answers) {
      if (answerEchoesQuestion(card.question, answer)) {
        return "answer repeats a word from the question";
      }
    }
  }
  // Distractor equals a correct answer.
  const answerSet = new Set(answers.map(norm));
  if (distractors.some((distractor) => answerSet.has(distractor))) {
    return "a distractor equals the correct answer";
  }
  return null;
}

/** Soft warnings for a single passed card. */
function cardWarnings(card: ExerciseCard, index: number): QualityWarning[] {
  const out: QualityWarning[] = [];
  const distractors = distractorsOf(card);
  if (distractors.length > 1 && new Set(distractors.map(norm)).size === 1) {
    out.push({
      code: "all_distractors_identical",
      message: "all distractors are identical",
      cardIndex: index,
    });
  }
  if (card.type === "cloze" && card.distractors.length < 2) {
    out.push({
      code: "cloze_few_distractors",
      message: "cloze has fewer than two distractors",
      cardIndex: index,
    });
  }
  const firstAnswer = answersOf(card)[0];
  if (firstAnswer) {
    const qScript = dominantScript(card.question);
    const aScript = dominantScript(firstAnswer);
    if (qScript && aScript && qScript !== aScript) {
      out.push({
        code: "language_mismatch",
        message: `question (${qScript}) and answer (${aScript}) use different scripts`,
        cardIndex: index,
      });
    }
  }
  return out;
}

/**
 * Run the deterministic quality gate over parsed AI cards.
 *
 * @param cards - Structurally-valid cards from {@link parseGeneratedExercises}.
 * @returns The passed cards (order preserved), the rejected cards, and
 *          a list of non-fatal warnings.
 */
export function validateExerciseQuality(cards: GeneratedCard[]): QualityResult {
  const passed: GeneratedCard[] = [];
  const rejected: GeneratedCard[] = [];
  const warnings: QualityWarning[] = [];
  const seenQuestions = new Set<string>();
  const seenAnswers = new Set<string>();

  for (const card of cards) {
    const question = norm(card.question);
    // #2355 — extension cards are validated by their shipped payload validator
    // (deduped by prompt only; they carry no core answer set).
    if (isExtensionCard(card)) {
      if (question && seenQuestions.has(question)) {
        rejected.push(card);
        continue;
      }
      if (extensionPayloadErrors(card).length > 0) {
        rejected.push(card);
        continue;
      }
      if (question) seenQuestions.add(question);
      passed.push(card);
      continue;
    }
    const answerKey = answerSignature(card);
    if (
      (question && seenQuestions.has(question)) ||
      (answerKey && seenAnswers.has(answerKey))
    ) {
      rejected.push(card);
      continue;
    }
    const reason = rejectionReason(card);
    if (reason !== null) {
      rejected.push(card);
      continue;
    }
    if (question) seenQuestions.add(question);
    if (answerKey) seenAnswers.add(answerKey);
    passed.push(card);
  }

  // Per-card warnings on the passed CORE set (extension cards carry no
  // distractor/answer shape the core warnings inspect).
  passed.forEach((card, index) => {
    if (!isExtensionCard(card)) warnings.push(...cardWarnings(card, index));
  });

  // Type-balance warnings.
  const distinctTypes = new Set(passed.map((card) => card.type));
  if (passed.length >= 2 && distinctTypes.size === 1) {
    warnings.push({
      code: "single_type",
      message: "all exercises are the same type; more variety is recommended",
    });
  } else if (
    passed.length >= QUALITY.minExercisesPerLesson &&
    distinctTypes.size < QUALITY.minExerciseTypes
  ) {
    warnings.push({
      code: "low_type_variety",
      message: `${QUALITY.minExercisesPerLesson} or more exercises but fewer than ${QUALITY.minExerciseTypes} types`,
    });
  }

  return { passed, rejected, warnings };
}
