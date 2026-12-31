/**
 * The ``tiles`` mode of a cloze (#3927): the sentence with its blanks and,
 * below it, a bank of words. Tapping a word fills the next empty blank;
 * tapping a filled blank puts its word back.
 *
 * Used words stay in the bank as inactive buttons and empty blanks are
 * buttons too, so the keyboard focus never drops out while filling and the
 * layout does not jump. The answer lives in the parent, as in the other
 * modes; only the choice between two equal tiles is remembered here.
 *
 * @example
 * <ClozeTiles segments={segments} blanks={blanks} bank={bank}
 *   inputs={inputs} onChange={setBlank} submitted={false}
 *   perBlankCorrect={[]} />
 */

import { useState } from "react";

import { useI18n } from "../../../../hooks/ui/useI18n";
import { tilesInBlanks } from "../../../../lib/exercises/grading/cloze-word-bank";
import { cn } from "@/lib/utils";
import InlineMarkdown from "../../../../shared/data-display/InlineMarkdown";
import {
  WORD_TILE_BASE,
  WORD_TILE_PLACED,
} from "../word-tiles/word-tiles-parts";
import type { ClozeBlank } from "./cloze-types";

export interface ClozeTilesProps {
  segments: string[];
  blanks: readonly ClozeBlank[];
  /** The words of the bank, already shuffled. */
  bank: string[];
  /** The word in each blank, empty when unfilled. */
  inputs: string[];
  onChange: (blank: number, word: string) => void;
  submitted: boolean;
  perBlankCorrect: boolean[];
  /** Code lessons: monospace sentence and tiles. */
  codeMode?: boolean;
  /** Game mode (#2876): a placed word hops into its blank. */
  playful?: boolean;
}

export default function ClozeTiles({
  segments,
  blanks,
  bank,
  inputs,
  onChange,
  submitted,
  perBlankCorrect,
  codeMode = false,
  playful = false,
}: ClozeTilesProps) {
  const { t } = useI18n();
  const [tapped, setTapped] = useState<(number | null)[]>([]);
  const used = new Set(tilesInBlanks(inputs, bank, tapped));
  const nextBlank = inputs.indexOf("");

  const place = (tile: number) => {
    if (submitted || used.has(tile) || nextBlank === -1) return;
    setTapped(
      blanks.map((_, i) => (i === nextBlank ? tile : (tapped[i] ?? null))),
    );
    onChange(nextBlank, bank[tile]);
  };

  return (
    <div className="flex flex-col gap-3" data-testid="cloze-tiles">
      <p
        className={cn(
          "m-0 rounded-sm bg-[var(--bg-secondary)] p-3 text-[1.0625rem] leading-[2.8]",
          codeMode && "cloze-sentence-code",
        )}
        data-testid="cloze-sentence"
      >
        {segments.map((segment, i) => (
          <span key={i} className="inline">
            <InlineMarkdown>{segment}</InlineMarkdown>
            {i < blanks.length && (
              <TileBlank
                index={i}
                blank={blanks[i]}
                word={inputs[i]}
                result={submitted ? perBlankCorrect[i] : null}
                playful={playful}
                onReturn={() => onChange(i, "")}
              />
            )}
          </span>
        ))}
      </p>
      {!submitted && (
        <>
          <p className="m-0 text-[0.8125rem] text-[var(--fg-muted)]">
            {t(
              "lesson.exercise.word_tiles.answer_placeholder",
              "Tap tiles below to build your answer",
            )}
          </p>
          <ul
            className="m-0 flex list-none flex-wrap gap-2 p-0"
            aria-label={t(
              "lesson.exercise.word_tiles.scrambled_label",
              "Available tiles",
            )}
            data-testid="cloze-bank"
          >
            {bank.map((word, tile) => (
              <li key={tile}>
                <button
                  type="button"
                  className={cn(
                    WORD_TILE_BASE,
                    codeMode && "font-mono",
                    "aria-disabled:cursor-default",
                    used.has(tile) && "opacity-30",
                  )}
                  aria-disabled={used.has(tile) || nextBlank === -1}
                  data-used={used.has(tile)}
                  data-testid={`cloze-tile-${tile}`}
                  onClick={() => place(tile)}
                >
                  {word}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** One blank in the sentence. ``result`` is null before the check. */
function TileBlank({
  index,
  blank,
  word,
  result,
  playful,
  onReturn,
}: {
  index: number;
  blank: ClozeBlank;
  word: string;
  result: boolean | null;
  playful: boolean;
  onReturn: () => void;
}) {
  const { t } = useI18n();
  const label = t("lesson.exercise.cloze.blank_label", "Blank {n}").replace(
    "{n}",
    String(index + 1),
  );
  const checked = result !== null;
  return (
    <span
      className="mx-1 inline-flex max-w-full flex-col items-stretch gap-0.5 align-middle leading-normal"
      data-testid={`cloze-blank-${index}`}
      data-result={checked ? (result ? "correct" : "wrong") : "pending"}
    >
      <button
        type="button"
        className={cn(
          WORD_TILE_BASE,
          "min-w-20",
          word === "" && "cursor-default border-dashed",
          word !== "" && !checked && WORD_TILE_PLACED,
          word !== "" &&
            playful &&
            !checked &&
            "motion-safe:animate-[lernfunke-hop_400ms_ease-out]",
          result === true &&
            "border-[var(--exercise-correct)] bg-[color-mix(in_srgb,var(--exercise-correct)_14%,var(--bg-surface))]",
          result === false &&
            "border-[var(--exercise-wrong)] bg-[color-mix(in_srgb,var(--exercise-wrong)_14%,var(--bg-surface))]",
        )}
        aria-label={word === "" ? label : `${label}: ${word}`}
        aria-disabled={word === "" || checked}
        data-testid={`cloze-slot-${index}`}
        onClick={() => {
          if (word !== "" && !checked) onReturn();
        }}
      >
        {word || "\u00a0"}
      </button>
      {blank.hint && !checked && (
        <span
          className="text-xs italic text-[var(--fg-muted)]"
          data-testid={`cloze-blank-hint-${index}`}
        >
          {blank.hint}
        </span>
      )}
    </span>
  );
}
