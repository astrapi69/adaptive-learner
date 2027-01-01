/**
 * State of the "Import Anki deck" dialog (#4253): the deck read from the
 * chosen file, its pictures and the set data, plus the derived cards. The
 * reading rules live in ``lib/anki`` (``apkg-reader``, ``anki-cards``,
 * ``deck-images``), the save in the ``importAnkiDeck`` use case.
 *
 * @example
 * const anki = useAnkiImport({onImported: closeAndReload});
 * <input type="file" onChange={(e) => void anki.loadFile(e.target.files![0])} />
 */

import { useMemo, useState } from "react";

import {
  ankiImportPorts,
  importAnkiDeck,
  SET_TITLE_MAX_LENGTH,
} from "../../../application/content";
import {
  deckTitleOf,
  imageNamesOf,
  notesToCards,
} from "../../../lib/anki/anki-cards";
import {
  AnkiPackageError,
  readApkg,
  type AnkiNote,
  type AnkiPackageProblem,
} from "../../../lib/anki/apkg-reader";
import { readDeckImages } from "../../../lib/anki/deck-images";
import { defaultLanguagePair } from "../../../lib/content/language/language-options";
import {
  chunkCards,
  enoughCards,
} from "../../../lib/content/lesson/table/table-import";
import { notify } from "../../../utils/notify";
import { useI18n } from "../../ui/useI18n";

export interface UseAnkiImportOptions {
  /** Called after the set is saved. */
  onImported: () => void;
}

/** What was read from the chosen file. */
interface LoadedDeck {
  notes: AnkiNote[];
  /** The deck's pictures as card images, by file name. */
  images: Map<string, string>;
}

/** Drive the Anki import dialog. */
export function useAnkiImport({ onImported }: UseAnkiImportOptions) {
  const { t, lang } = useI18n();
  const [loaded, setLoaded] = useState<LoadedDeck | null>(null);
  const [problem, setProblem] = useState<AnkiPackageProblem | null>(null);
  const [title, setTitle] = useState("");
  const [pair, setPair] = useState(() => defaultLanguagePair(lang));
  const [level, setLevel] = useState("A1");
  const [busy, setBusy] = useState(false);

  const deck = useMemo(
    () => (loaded ? notesToCards(loaded.notes, loaded.images) : null),
    [loaded],
  );
  const cardCount = deck ? deck.cards.length + deck.clozeCards.length : 0;
  const enough = deck
    ? enoughCards([...deck.cards, ...deck.clozeCards])
    : false;

  /** Read the chosen file. A file that is not a readable deck leaves the
   *  dialog with the reason; anything else is an error the user is told. */
  async function loadFile(file: File) {
    setBusy(true);
    setLoaded(null);
    setProblem(null);
    try {
      const pkg = await readApkg(file);
      const images = await readDeckImages(pkg, imageNamesOf(pkg.notes));
      setLoaded({ notes: pkg.notes, images });
      const proposed =
        deckTitleOf(pkg.notes) || file.name.replace(/\.[^.]+$/, "");
      setTitle((current) => current || proposed.slice(0, SET_TITLE_MAX_LENGTH));
    } catch (error) {
      if (error instanceof AnkiPackageError) {
        setProblem(error.problem);
      } else {
        notify.error(
          t("content.import_table.file_failed", "Could not read the file."),
          { error },
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!deck) return;
    setBusy(true);
    try {
      await importAnkiDeck(
        {
          title,
          sourceLanguage: pair.source,
          targetLanguage: pair.target,
          level,
          cards: deck.cards,
          clozeCards: deck.clozeCards,
        },
        ankiImportPorts(t),
      );
      notify.success(
        t(
          "content.import_anki.imported",
          "Deck imported. The lessons are in My Lessons.",
        ),
      );
      onImported();
    } catch (error) {
      notify.error(
        t("content.import_anki.failed", "Could not import the deck."),
        { error },
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    loadFile,
    problem,
    deck,
    cardCount,
    lessonCount: deck
      ? chunkCards(deck.cards).length + chunkCards(deck.clozeCards).length
      : 0,
    enoughCards: enough,
    title,
    setTitle,
    pair,
    setPair,
    level,
    setLevel,
    busy,
    canImport: !busy && enough && title.trim() !== "",
    submit,
  };
}

/** What {@link useAnkiImport} returns. */
export type AnkiImport = ReturnType<typeof useAnkiImport>;
