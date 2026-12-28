/**
 * A set download that asks before it costs progress (#4336), for the places
 * that download one set and go on: the set page, Discover, the learning path.
 *
 * ``download`` settles only after the learner's answer: ``true`` when the set
 * is on the device, ``false`` when they kept what they have. A failed
 * download rejects. Two downloads held at once are asked one after the other.
 *
 * @example
 * const { download, guardDialog } = useGuardedSetDownload();
 * if (await download({ source, setId, title })) openLesson();
 * // in the JSX:
 * <UpdateGuardDialog {...guardDialog} />
 */

import { useCallback, useState } from "react";

import {
  applyHeldDownload,
  requestSetDownload,
  setDownloadPorts,
  type HeldSetDownload,
  type SetDownloadProgress,
  type SetDownloadTarget,
} from "../../../application/content";
import { useI18n } from "../../ui/useI18n";
import { notifySetDownload } from "./notify-set-download";

/** The set, with the title the question names it by. */
export interface TitledSetDownload extends SetDownloadTarget {
  title: string;
}

interface Question {
  title: string;
  held: HeldSetDownload;
  /** The carry-over choice on a yes, ``null`` on a no. */
  answer: (carryOver: boolean | null) => void;
}

/** The guarded download and the props of its dialog. */
export function useGuardedSetDownload() {
  const { t } = useI18n();
  const [questions, setQuestions] = useState<Question[]>([]);

  const download = useCallback(
    async (
      { title, source, setId }: TitledSetDownload,
      onProgress?: SetDownloadProgress,
    ): Promise<boolean> => {
      const ports = setDownloadPorts();
      const outcome = await requestSetDownload(
        { source, setId },
        ports,
        onProgress,
      );
      if (outcome.status === "downloaded") {
        notifySetDownload(t, outcome);
        return true;
      }
      const { held } = outcome;
      const carryOver = await new Promise<boolean | null>((answer) =>
        setQuestions((prev) => [...prev, { title, held, answer }]),
      );
      if (carryOver === null) return false;
      notifySetDownload(
        t,
        await applyHeldDownload(held, carryOver, ports, onProgress),
      );
      return true;
    },
    [t],
  );

  const current = questions[0];
  const settle = (carryOver: boolean | null) => {
    setQuestions((prev) => prev.slice(1));
    current?.answer(carryOver);
  };

  return {
    download,
    guardDialog: {
      title: current?.title ?? "",
      held: current?.held ?? null,
      onConfirm: (carryOver: boolean) => settle(carryOver),
      onCancel: () => settle(null),
    },
  };
}
