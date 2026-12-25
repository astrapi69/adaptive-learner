import {describe, expect, it} from "vitest";

import {parseCsvCards} from "./csv-cards";

describe("parseCsvCards", () => {
    it("parses comma-separated rows", () => {
        const rows = parseCsvCards("Bonjour, Guten Tag, Formal greeting");
        expect(rows).toHaveLength(1);
        expect(rows[0]).toEqual({
            front: "Bonjour",
            back: "Guten Tag",
            notes: "Formal greeting",
            valid: true,
        });
    });

    it("parses tab-separated rows", () => {
        const rows = parseCsvCards("Merci\tDanke\tThanks");
        expect(rows[0]).toEqual({
            front: "Merci",
            back: "Danke",
            notes: "Thanks",
            valid: true,
        });
    });

    it("treats notes as optional", () => {
        const rows = parseCsvCards("Oui,Ja");
        expect(rows[0].notes).toBe("");
        expect(rows[0].valid).toBe(true);
    });

    it("flags rows missing front or back as invalid", () => {
        const rows = parseCsvCards("OnlyFront\n,OnlyBack\nGood,Pair");
        expect(rows[0].valid).toBe(false); // missing back
        expect(rows[1].valid).toBe(false); // missing front
        expect(rows[2].valid).toBe(true);
    });

    it("skips a header row", () => {
        const rows = parseCsvCards("front,back,notes\nBonjour,Guten Tag");
        expect(rows).toHaveLength(1);
        expect(rows[0].front).toBe("Bonjour");
    });

    it("strips surrounding quotes and ignores blank lines", () => {
        const rows = parseCsvCards('"Bonjour","Guten Tag"\n\n  \n"Merci","Danke"');
        expect(rows).toHaveLength(2);
        expect(rows[0].front).toBe("Bonjour");
        expect(rows[1].back).toBe("Danke");
    });
});

// #4250: the three measured cases (semicolon files, localized headers,
// quoted delimiters) and their edges.
describe("parseCsvCards delimiter, quoting and headers (#4250)", () => {
    it("parses a semicolon file, the default CSV of German Excel", () => {
        const rows = parseCsvCards("Haus;house\nBaum;tree");
        expect(rows.map((r) => [r.front, r.back, r.valid])).toEqual([
            ["Haus", "house", true],
            ["Baum", "tree", true],
        ]);
    });

    it("keeps a comma inside a field of a semicolon file", () => {
        const rows = parseCsvCards("Guten Tag, Herr;hello, sir");
        expect(rows[0]).toMatchObject({front: "Guten Tag, Herr", back: "hello, sir"});
    });

    it("keeps the delimiter inside a quoted field", () => {
        const rows = parseCsvCards('"Guten Tag, Herr",hello sir');
        expect(rows).toEqual([
            {front: "Guten Tag, Herr", back: "hello sir", notes: "", valid: true},
        ]);
    });

    it("reads a doubled quote inside a quoted field as one quote", () => {
        const rows = parseCsvCards('"Er sagt ""Hallo""",he says hello');
        expect(rows[0].front).toBe('Er sagt "Hallo"');
    });

    it("keeps a line break inside a quoted field in one card", () => {
        const rows = parseCsvCards('"Zeile eins\nZeile zwei",two lines\nHaus,house');
        expect(rows).toHaveLength(2);
        expect(rows[0].front).toBe("Zeile eins\nZeile zwei");
        expect(rows[1].front).toBe("Haus");
    });

    it("handles CRLF line ends and a byte order mark", () => {
        const rows = parseCsvCards("\uFEFFHaus;house\r\nBaum;tree\r\n");
        expect(rows.map((r) => r.front)).toEqual(["Haus", "Baum"]);
    });

    it("detects the delimiter from later lines when the first has none", () => {
        const rows = parseCsvCards("OnlyFront\nHaus;house");
        expect(rows[1]).toMatchObject({front: "Haus", back: "house", valid: true});
    });

    it("returns no rows for empty input", () => {
        expect(parseCsvCards("")).toEqual([]);
        expect(parseCsvCards(" \n\t\n")).toEqual([]);
    });

    it.each([
        ["German", "Vorderseite;Rückseite"],
        ["German, app label", "Vorderseite (gelernt),Rückseite (deine Sprache)"],
        ["English, upper case", "Front,Back,Notes"],
        ["Greek", "Μπροστά,Πίσω"],
        ["Spanish", "Anverso,Reverso"],
        ["French", "Recto;Verso"],
        ["Hindi", "आगे,पीछे"],
        ["Indonesian", "Depan,Belakang"],
        ["Japanese", "表,裏"],
        ["Korean", "앞면,뒷면"],
        ["Portuguese", "Frente,Verso"],
        ["Turkish", "Ön yüz;Arka yüz"],
    ])("skips a %s header row", (_lang, header) => {
        const delimiter = header.includes(";") ? ";" : ",";
        const rows = parseCsvCards(`${header}\nHaus${delimiter}house`);
        expect(rows).toHaveLength(1);
        expect(rows[0].front).toBe("Haus");
    });

    it("keeps a first row that only looks like a header in one column", () => {
        const rows = parseCsvCards("Vorderseite,front side\nHaus,house");
        expect(rows).toHaveLength(2);
    });
});
