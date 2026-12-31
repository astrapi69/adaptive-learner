import { describe, expect, it } from "vitest";

import { parseTable } from "./csv-cards";
import {
  assignRole,
  chunkCards,
  decodeTableFile,
  detectColumns,
  rowsToCards,
  type ColumnRole,
} from "./table-import";

const cards = (n: number) =>
  rowsToCards(
    Array.from({ length: n }, (_, i) => [`f${i}`, `b${i}`]),
    ["front", "back"],
  ).cards;

describe("detectColumns", () => {
  it("reads named columns in any order and language", () => {
    const rows = parseTable(
      "Bild;Rückseite;Vorderseite (gelernt);Quelle;Beispielsatz\na.png;house;Haus;x;Das Haus.",
    );
    expect(detectColumns(rows)).toEqual({
      hasHeader: true,
      roles: ["image", "back", "front", "ignore", "example"],
    });
  });

  it("reads a table without a header by position", () => {
    expect(
      detectColumns([["Haus", "house", "Das Haus.", "a.png", "n", "x"]]),
    ).toEqual({
      hasHeader: false,
      roles: ["front", "back", "example", "image", "notes", "ignore"],
    });
  });

  it("does not take a vocabulary row with one matching word for a header", () => {
    expect(
      detectColumns([
        ["picture", "Foto"],
        ["house", "Haus"],
      ]).hasHeader,
    ).toBe(false);
  });

  it("keeps the first of two columns with the same name", () => {
    expect(detectColumns([["front", "back", "notes", "notes"]]).roles).toEqual([
      "front",
      "back",
      "notes",
      "ignore",
    ]);
  });

  it("handles an empty table", () => {
    expect(detectColumns([])).toEqual({ hasHeader: false, roles: [] });
  });
});

describe("assignRole", () => {
  it("moves a role from the column that had it", () => {
    expect(assignRole(["front", "back", "ignore"], 2, "back")).toEqual([
      "front",
      "ignore",
      "back",
    ]);
  });

  it("lets several columns be ignored", () => {
    expect(assignRole(["front", "back", "ignore"], 1, "ignore")).toEqual([
      "front",
      "ignore",
      "ignore",
    ]);
  });
});

describe("rowsToCards", () => {
  const roles: ColumnRole[] = ["back", "front", "example", "image", "notes"];

  it("fills every card field from its column", () => {
    const images = new Map([["haus.png", "data:image/png;base64,AA"]]);
    const {
      cards: [card],
      missingImages,
    } = rowsToCards(
      [["house", "Haus", "Das Haus ist alt.", "bilder/Haus.PNG", "neutrum"]],
      roles,
      images,
    );
    expect(card).toMatchObject({
      front: "Haus",
      back: "house",
      example: "Das Haus ist alt.",
      image: "data:image/png;base64,AA",
      notes: "neutrum",
    });
    expect(missingImages).toEqual([]);
  });

  it("counts incomplete, too long and repeated rows", () => {
    const table = rowsToCards(
      [
        ["house", "Haus"],
        ["", "Baum"],
        ["tree"],
        ["x".repeat(501), "Lang"],
        ["x".repeat(500), "Rand"],
        ["house", "Haus"],
      ],
      roles,
    );
    expect(table.cards.map((c) => c.front)).toEqual(["Haus", "Rand"]);
    expect(table).toMatchObject({ skippedRows: 3, mergedRows: 1 });
  });

  it("merges rows with the same front into one card", () => {
    const {
      cards: [card, ...rest],
      mergedRows,
    } = rowsToCards(
      [
        ["wissen", "to know"],
        ["kennen", "To know", "I know him."],
        ["wissen", "to know"],
      ],
      roles,
    );
    expect(rest).toEqual([]);
    expect(mergedRows).toBe(2);
    expect(card).toMatchObject({
      back: "wissen",
      altAnswers: ["kennen"],
      example: "I know him.",
    });
  });

  it("names each image without a file once and keeps the card", () => {
    const table = rowsToCards(
      [
        ["a", "A", "", "x.png"],
        ["b", "B", "", "x.png"],
        ["c", "C", "", ""],
      ],
      roles,
    );
    expect(table.missingImages).toEqual(["x.png"]);
    expect(table.cards).toHaveLength(3);
    expect(table.cards[0].image).toBe("");
  });

  it("leaves out an example that already has a blank marker", () => {
    expect(rowsToCards([["a", "A", "A ___ b"]], roles).cards[0].example).toBe(
      "",
    );
  });
});

describe("chunkCards", () => {
  it.each([
    ["none", 0, []],
    ["one lesson at the cap", 10, [10]],
    ["two even lessons just over it", 11, [5, 6]],
    ["even lessons for a long table", 25, [8, 8, 9]],
  ])("yields %s", (_name, count, sizes) => {
    const chunks = chunkCards(cards(count as number));
    expect(chunks.map((c) => c.length)).toEqual(sizes);
    expect(chunks.flat()).toEqual(cards(count as number));
  });
});

describe("decodeTableFile", () => {
  it.each([
    ["UTF-8", new TextEncoder().encode("Tür;door")],
    [
      "Windows-1252",
      new Uint8Array([0x54, 0xfc, 0x72, 0x3b, 0x64, 0x6f, 0x6f, 0x72]),
    ],
    [
      "UTF-16 with a byte order mark",
      new Uint8Array([
        0xff,
        0xfe,
        ...[..."Tür;door"].flatMap((c) => [c.charCodeAt(0), 0]),
      ]),
    ],
  ])("reads %s", (_name, bytes) => {
    expect(decodeTableFile(bytes)).toBe("Tür;door");
  });
});
