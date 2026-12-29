/**
 * Find the JSON in a pasted text (#4370).
 *
 * A chat AI rarely answers with bare JSON: it puts the lesson into a code
 * fence, writes a sentence before and after it, or sends several lessons in
 * one answer. {@link findJson} takes out every complete JSON object or list
 * and says when the last one is cut off.
 *
 * @example
 * findJson('Here you are:\n```json\n{"id": "a"}\n```').values; // [{id: "a"}]
 */

/** What a pasted text holds. */
export interface FoundJson {
  /** Every complete value, in the order of the text. */
  values: unknown[];
  /** The parser's message for the first value that is closed but broken. */
  error: string | null;
  /** The text ends inside a value: the answer was cut off. */
  truncated: boolean;
}

/** An opening bracket that starts data. ``[1]`` or ``{name}`` in a sentence
 *  does not; typographic quotes do, so that they are reported as broken. */
const JSON_START = /[{[]\s*["“„{[]/g;

/** Where the value that opens at ``start`` ends, or how the text ran out. */
function endOfValue(
  text: string,
  start: number,
): { end: number; inString: boolean } {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") i += 1;
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
    } else if (ch === "{" || ch === "[") {
      depth += 1;
    } else if (ch === "}" || ch === "]") {
      depth -= 1;
      if (depth === 0) return { end: i + 1, inString };
    }
  }
  return { end: -1, inString };
}

function messageOf(text: string): string {
  try {
    JSON.parse(text);
    return "";
  } catch (error) {
    return (error as Error).message;
  }
}

/** Take the JSON values out of ``text``. */
export function findJson(text: string): FoundJson {
  const found: FoundJson = { values: [], error: null, truncated: false };
  const starts = new RegExp(JSON_START);
  let match = starts.exec(text);
  while (match) {
    const { end, inString } = endOfValue(text, match.index);
    if (end === -1) {
      const rest = text.slice(match.index).replace(/[\s`]+$/, "");
      // A quote the AI forgot to escape swallows the closing brackets too;
      // then the text still ends with one.
      if (inString && /[}\]]$/.test(rest)) found.error ??= messageOf(rest);
      else found.truncated = true;
      return found;
    }
    const value = text.slice(match.index, end);
    try {
      found.values.push(JSON.parse(value));
    } catch (error) {
      found.error ??= (error as Error).message;
    }
    starts.lastIndex = end;
    match = starts.exec(text);
  }
  return found;
}
