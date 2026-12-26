/**
 * Escape a text so that it stays inside one Markdown table cell.
 *
 * The backslash is escaped together with the pipe: escaping the pipe alone
 * turns `a\|b` into `a\\|b`, an escaped backslash and a real column separator.
 *
 * @example
 * escapeMarkdownPipes("a|b"); // "a\\|b"
 */
export function escapeMarkdownPipes(text: string): string {
  return text.replace(/[\\|]/g, "\\$&");
}
