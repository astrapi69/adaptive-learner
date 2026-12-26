/**
 * CSV / paste card parser for the Lesson Creator (Phase 65B, #4250).
 *
 * Accepts tab-, semicolon- or comma-separated text (paste-friendly):
 * columns are ``front, back, notes`` (notes optional). Each record
 * becomes one parsed row with a ``valid`` flag (front + back both
 * non-empty); the caller previews rows and lets the user fix or skip
 * the invalid ones.
 *
 * The delimiter is detected once per text from its first lines (see
 * {@link detectDelimiter}), so a semicolon file from a German
 * spreadsheet parses as well as a comma file. Fields follow RFC 4180
 * quoting: a quoted field may hold the delimiter, a line break and a
 * doubled quote (``""`` reads as ``"``). A first row whose front and
 * back cells are the app's own column names in any UI language is a
 * header and is skipped.
 */

export interface ParsedCsvRow {
    front: string;
    back: string;
    notes: string;
    valid: boolean;
}

/** Delimiters in tie-break order: tab, then semicolon, then comma. */
const DELIMITERS = ["\t", ";", ","] as const;

/** Lines read to detect the delimiter. */
const DETECT_SAMPLE_LINES = 20;

/**
 * Front/back column names that mark a header row: the base word of the
 * ``create_lesson.cards.front_label`` / ``back_label`` value in every UI
 * catalog (``backend/config/i18n/*.yaml``), lower case. "verso" serves
 * French and Portuguese.
 */
export const HEADER_FRONT: ReadonlySet<string> = new Set([
    "front", "vorderseite", "μπροστά", "anverso", "recto", "आगे",
    "depan", "表", "앞면", "frente", "ön yüz",
]);
export const HEADER_BACK: ReadonlySet<string> = new Set([
    "back", "rückseite", "πίσω", "reverso", "verso", "पीछे",
    "belakang", "裏", "뒷면", "arka yüz",
]);

/** Count, per delimiter, the sample lines that contain it outside quotes. */
function delimiterScores(text: string): Map<string, number> {
    const scores = new Map<string, number>(DELIMITERS.map((d) => [d, 0]));
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    for (const line of lines.slice(0, DETECT_SAMPLE_LINES)) {
        const seen = new Set<string>();
        let quoted = false;
        for (const ch of line) {
            if (ch === '"') quoted = !quoted;
            else if (!quoted && scores.has(ch)) seen.add(ch);
        }
        for (const d of seen) scores.set(d, (scores.get(d) ?? 0) + 1);
    }
    return scores;
}

/**
 * The delimiter of a pasted or loaded table: the one that occurs, outside
 * quotes, in the most of its first lines. A tie goes to tab, then
 * semicolon, then comma, so ``Guten Tag, Herr;hello`` splits at the
 * semicolon. Text without any delimiter reads as comma-separated.
 *
 * @param text - The raw table text.
 * @returns ``"\t"``, ``";"`` or ``","``.
 */
function detectDelimiter(text: string): string {
    const scores = delimiterScores(text);
    let best: string = ",";
    let bestScore = 0;
    for (const d of DELIMITERS) {
        const score = scores.get(d) ?? 0;
        if (score > bestScore) {
            best = d;
            bestScore = score;
        }
    }
    return best;
}

/**
 * Split text into records of fields (RFC 4180): quoted fields may contain
 * the delimiter, line breaks and doubled quotes. A quote inside an
 * unquoted field is kept as a literal character.
 */
function parseRecords(text: string, delimiter: string): string[][] {
    const records: string[][] = [];
    let record: string[] = [];
    let field = "";
    let quoted = false;
    let atFieldStart = true;
    for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') {
                field += '"';
                i += 1;
            } else if (ch === '"') {
                quoted = false;
            } else {
                field += ch;
            }
        } else if (ch === '"' && atFieldStart && field.trim() === "") {
            quoted = true;
            field = "";
        } else if (ch === delimiter) {
            record.push(field);
            field = "";
            atFieldStart = true;
            continue;
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n") i += 1;
            record.push(field);
            records.push(record);
            record = [];
            field = "";
            atFieldStart = true;
            continue;
        } else {
            field += ch;
        }
        if (ch !== " " && ch !== "\t") atFieldStart = false;
    }
    record.push(field);
    records.push(record);
    return records;
}

/** A header cell's base word: lower case, without a trailing
 *  ``(...)`` / ``（...）`` explanation as in the app's own labels. */
export function headerWord(cell: string): string {
    return cell.replace(/\s*[(（].*$/u, "").trim().toLowerCase();
}

/** Whether a first row names the front and back columns. */
function isHeaderRow(front: string, back: string): boolean {
    const f = headerWord(front);
    const b = headerWord(back);
    return HEADER_FRONT.has(f) && (HEADER_BACK.has(b) || b === "");
}

/**
 * Split pasted or loaded tabular text into rows of trimmed cells: the
 * delimiter is detected once for the whole text, quoted fields follow
 * RFC 4180, a byte order mark and blank records are dropped. The header
 * row, if there is one, stays the first row.
 *
 * @example
 * parseTable("Haus;house\nBaum;tree"); // [["Haus", "house"], ["Baum", "tree"]]
 *
 * @param text - The raw pasted / file text.
 */
export function parseTable(text: string): string[][] {
    const clean = text.replace(/^\uFEFF/, "");
    if (clean.trim() === "") return [];
    return parseRecords(clean, detectDelimiter(clean))
        .map((record) => record.map((field) => field.trim()))
        .filter((record) => record.some((field) => field !== ""));
}

/**
 * Parse pasted or loaded tabular text into card rows
 * (``front, back, notes``), read with {@link parseTable}. A header row in
 * any UI language is skipped. Each row carries a ``valid`` flag (front +
 * back both non-empty) so the caller can preview and fix invalid rows.
 *
 * @example
 * parseCsvCards("Vorderseite;Rückseite\nHaus;house");
 * // [{front: "Haus", back: "house", notes: "", valid: true}]
 *
 * @param text - The raw pasted / file text.
 * @returns One {@link ParsedCsvRow} per non-empty, non-header record.
 */
export function parseCsvCards(text: string): ParsedCsvRow[] {
    const records = parseTable(text);
    const hasHeader =
        records.length > 0 && isHeaderRow(records[0][0] ?? "", records[0][1] ?? "");
    return records.slice(hasHeader ? 1 : 0).map((fields) => {
        const front = fields[0] ?? "";
        const back = fields[1] ?? "";
        const notes = fields.slice(2).join(", ").trim();
        return {front, back, notes, valid: front.length > 0 && back.length > 0};
    });
}
