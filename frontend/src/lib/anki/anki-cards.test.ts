/**
 * From Anki notes to lesson cards (#4253): the deck Anki 26.11 exported
 * (``e2e/fixtures/import-anki``) for the whole path, and hand-made notes for
 * the edges.
 */

import { beforeAll, describe, expect, it } from "vitest";

import { ankiFixture, loadTestSql } from "../../test/anki-fixtures";
import { CARD_SIDE_MAX_LENGTH } from "../content/lesson/draft-to-lesson";
import { deckTitleOf, imageNamesOf, notesToCards } from "./anki-cards";
import { readApkg, type AnkiNote, type AnkiNoteType } from "./apkg-reader";

const PNG = "data:image/png;base64,iVBORw0KGgo=";

const BASIC: AnkiNoteType = {
  name: "Basic",
  cloze: false,
  fieldNames: ["Front", "Back"],
  questionTemplate: "{{Front}}",
  answerTemplate: "{{FrontSide}}<hr id=answer>{{Back}}",
};
const CLOZE: AnkiNoteType = {
  name: "Cloze",
  cloze: true,
  fieldNames: ["Text", "Back Extra"],
  questionTemplate: "{{cloze:Text}}",
  answerTemplate: "{{cloze:Text}}<br>{{Back Extra}}",
};

let nextId = 1;
const note = (
  fields: string[],
  noteType: AnkiNoteType = BASIC,
  deck = "",
): AnkiNote => ({ id: nextId++, noteType, fields, tags: [], deck });
const cloze = (text: string, extra = "") => note([text, extra], CLOZE);

describe("the deck Anki exported", () => {
  let notes: AnkiNote[];
  beforeAll(async () => {
    const deck = await readApkg(ankiFixture("legacy.apkg"), {
      loadSql: loadTestSql,
    });
    notes = deck.notes;
  });

  it("becomes ten front/back cards and four cloze cards, none left out", () => {
    const deck = notesToCards(notes);
    expect(deck.cards.map((card) => [card.front, card.back])).toEqual([
      ["hola", "hallo"],
      ["gracias", "danke"],
      ["la casa (sustantivo)", "das Haus"],
      ["buenos días", "guten Morgen"],
      ["adiós", "auf Wiedersehen"],
      ["por favor", "bitte"],
      ["el perro", "der Hund"],
      ["el gato", "die Katze"],
      ["el pan", "das Brot"],
      ["la mesa", "der Tisch"],
    ]);
    expect(deck.clozeCards.map((card) => card.front)).toEqual([
      "Madrid",
      "Barcelona",
      "Cataluña",
      "hablo",
    ]);
    expect(deck.skipped).toEqual({ empty: 0, tooLong: 0, unsupported: 0 });
    expect(deck.mergedNotes).toBe(0);
  });

  it("gives every card its own id", () => {
    const deck = notesToCards(notes);
    const ids = [...deck.cards, ...deck.clozeCards].map((card) => card.id);
    expect(new Set(ids).size).toBe(14);
    expect(ids.every((id) => /^card-\d+$/.test(id))).toBe(true);
  });

  it("takes the front from the field the question shows, not the first one", () => {
    const table = notesToCards(notes).cards.find(
      (card) => card.front === "la mesa",
    );
    expect(table).toMatchObject({
      back: "der Tisch",
      example: "El libro está en la mesa.",
      notes: "",
    });
  });

  it("leaves out a field no side shows", () => {
    const bread = notesToCards(notes).cards.find(
      (card) => card.front === "el pan",
    );
    expect(bread).toMatchObject({ back: "das Brot", notes: "", example: "" });
  });

  it("turns each gap into a card whose example is the whole sentence", () => {
    const { clozeCards } = notesToCards(notes);
    expect(
      clozeCards.map(({ front, back, example, notes: hint }) => ({
        front,
        back,
        example,
        hint,
      })),
    ).toEqual([
      {
        front: "Madrid",
        back: "La capital de España es [...].",
        example: "La capital de España es Madrid.",
        hint: "geografía",
      },
      {
        front: "Barcelona",
        back: "[...] está en Cataluña.",
        example: "Barcelona está en Cataluña.",
        hint: "ciudad",
      },
      {
        front: "Cataluña",
        back: "Barcelona está en [...].",
        example: "Barcelona está en Cataluña.",
        hint: "",
      },
      {
        front: "hablo",
        back: "Yo [...] español.",
        example: "Yo hablo español.",
        hint: "hablar",
      },
    ]);
  });

  it("counts the note with a recording and imports its text", () => {
    expect(notesToCards(notes).soundNotes).toBe(1);
  });

  it("names the picture a card uses and reports it while it is missing", () => {
    expect(imageNamesOf(notes)).toEqual(["casa.png"]);
    const without = notesToCards(notes);
    expect(without.missingImages).toEqual(["casa.png"]);
    expect(without.cards[2].image).toBe("");

    const withPicture = notesToCards(notes, new Map([["casa.png", PNG]]));
    expect(withPicture.missingImages).toEqual([]);
    expect(withPicture.cards[2].image).toBe(PNG);
  });

  it("proposes the top-level deck as the title", () => {
    expect(deckTitleOf(notes)).toBe("Spanisch Grundwortschatz");
  });
});

describe("field text", () => {
  it("takes the text and never the markup", () => {
    const { cards } = notesToCards([
      note([
        "<style>.card{color:red}</style><div>uno</div><div>dos</div>",
        'eins<script>alert("x")</script><br>zwei <img src=x onerror="alert(1)">',
      ]),
    ]);
    expect(cards[0]).toMatchObject({ front: "uno dos", back: "eins zwei" });
  });

  it("decodes entities and collapses white space", () => {
    const { cards } = notesToCards([
      note(["  caf&eacute;&nbsp;&amp;  t&eacute;\n", "Kaffee &lt;und&gt; Tee"]),
    ]);
    expect(cards[0]).toMatchObject({
      front: "café & té",
      back: "Kaffee <und> Tee",
    });
  });
});

describe("front/back notes", () => {
  it.each<[string, string[], "empty" | "tooLong"]>([
    ["an empty front", ["", "hallo"], "empty"],
    ["a back of markup only", ["hola", "<br><div></div>"], "empty"],
    ["a back of a recording only", ["hola", "[sound:a.mp3]"], "empty"],
    ["a single field", ["hola"], "empty"],
    [
      "a side over the limit",
      ["a".repeat(CARD_SIDE_MAX_LENGTH + 1), "b"],
      "tooLong",
    ],
  ])("leaves out %s", (_case, fields, reason) => {
    const deck = notesToCards([note(fields)]);
    expect(deck.cards).toEqual([]);
    expect(deck.skipped[reason]).toBe(1);
  });

  it("keeps a side exactly at the limit", () => {
    const deck = notesToCards([note(["a".repeat(CARD_SIDE_MAX_LENGTH), "b"])]);
    expect(deck.cards).toHaveLength(1);
  });

  it("joins notes with the same front into one card", () => {
    const deck = notesToCards([
      note(["house", "Haus"]),
      note(["tree", "Baum"]),
      note(["House", "Gebäude"]),
    ]);
    expect(deck.mergedNotes).toBe(1);
    expect(deck.cards.map((card) => card.id)).toEqual(["card-1", "card-2"]);
    expect(deck.cards[0]).toMatchObject({
      front: "house",
      back: "Haus",
      altAnswers: ["Gebäude"],
    });
  });

  it("reads a note type without templates as front, back, rest", () => {
    const bare: AnkiNoteType = {
      ...BASIC,
      fieldNames: [],
      questionTemplate: "",
      answerTemplate: "",
    };
    const { cards } = notesToCards([note(["hola", "hallo", "Gruß"], bare)]);
    expect(cards[0]).toMatchObject({
      front: "hola",
      back: "hallo",
      notes: "Gruß",
    });
  });

  it("reads a field through a filter and does not take a conditional for one", () => {
    const filtered: AnkiNoteType = {
      name: "Typed",
      cloze: false,
      fieldNames: ["Hint", "Word", "Meaning"],
      questionTemplate: "{{#Hint}}{{text:Word}}{{/Hint}}{{^Hint}}?{{/Hint}}",
      answerTemplate: "{{FrontSide}}{{type:Meaning}} <i>{{Hint}}</i>",
    };
    const { cards } = notesToCards([
      note(["saludo", "hola", "hallo"], filtered),
    ]);
    expect(cards[0]).toMatchObject({
      front: "hola",
      back: "hallo",
      notes: "saludo",
    });
  });

  it("uses a further field as the example only when it holds the front once", () => {
    const three: AnkiNoteType = {
      ...BASIC,
      fieldNames: ["Front", "Back", "More"],
      answerTemplate: "{{FrontSide}}{{Back}}{{More}}",
    };
    const deck = notesToCards([
      note(["casa", "Haus", "La casa es grande."], three),
      note(["perro", "Hund", "un animal"], three),
      note(["gato", "Katze", "El gato ve otro gato."], three),
    ]);
    expect(
      deck.cards.map(({ example, notes: rest }) => [example, rest]),
    ).toEqual([
      ["La casa es grande.", ""],
      ["", "un animal"],
      ["", "El gato ve otro gato."],
    ]);
  });
});

describe("cloze notes", () => {
  it.each<[string, string]>([
    ["no gap", "Madrid es la capital."],
    ["a gap inside a gap", "{{c1::La {{c2::capital}}}} es Madrid."],
    ["an image occlusion", "{{c1::image-occlusion:rect:left=.1:top=.2}}"],
    ["a gap text that stands twice", "{{c1::la}} casa y la mesa"],
    ["the generator's own blank marker", "{{c1::Madrid}} es ___."],
  ])("cannot ask a note with %s", (_case, text) => {
    const deck = notesToCards([cloze(text)]);
    expect(deck.clozeCards).toEqual([]);
    expect(deck.skipped.unsupported).toBe(1);
  });

  it("asks the gaps it can and drops a repeated one", () => {
    const deck = notesToCards([
      cloze("{{c1::Uno}} y {{c2::dos}} y {{c3::Uno}} más."),
    ]);
    expect(deck.clozeCards.map((card) => card.front)).toEqual(["dos"]);
    expect(deck.skipped.unsupported).toBe(0);
  });

  it("keeps the cards of cloze notes apart from the front/back cards", () => {
    const deck = notesToCards([
      note(["hola", "hallo"]),
      cloze("Yo {{c1::hablo}} español."),
      note(["adiós", "tschüss"]),
    ]);
    expect(deck.cards.map((card) => card.id)).toEqual(["card-1", "card-3"]);
    expect(deck.clozeCards.map((card) => card.id)).toEqual(["card-2"]);
  });

  it("names no picture for a cloze note", () => {
    expect(
      imageNamesOf([cloze('{{c1::Madrid}} <img src="mapa.png">')]),
    ).toEqual([]);
  });
});

describe("deckTitleOf", () => {
  it("takes the top-level deck most notes sit in", () => {
    const notes = [
      note(["a", "b"], BASIC, "Español::Uno"),
      note(["c", "d"], BASIC, "Français"),
      note(["e", "f"], BASIC, "Español::Dos"),
    ];
    expect(deckTitleOf(notes)).toBe("Español");
  });

  it("is empty when no note has a deck", () => {
    expect(deckTitleOf([note(["a", "b"])])).toBe("");
    expect(deckTitleOf([])).toBe("");
  });
});
