import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";

import { markdownToHtml } from "../export/markdown-to-html";
import { escapeMarkdownPipes } from "./markdown-escape";

function tableWith(text: string): string {
  return `| H1 | H2 |\n|---|---|\n| ${escapeMarkdownPipes(text)} | next |`;
}

const CASES = [
  ["plain text", "house"],
  ["a pipe", "a|b"],
  ["a backslash before a pipe", "a\\|b"],
  ["two backslashes before a pipe", "a\\\\|b"],
  ["a backslash inside the text", "C:\\new"],
  ["a backslash at the end", "ends\\"],
] as const;

describe("escapeMarkdownPipes", () => {
  it.each(CASES)(
    "keeps %s in its cell for a Markdown reader",
    (_name, text) => {
      const html = renderToStaticMarkup(
        createElement(
          ReactMarkdown,
          { remarkPlugins: [remarkGfm] },
          tableWith(text),
        ),
      );
      expect(html).toContain(`<tr><td>${text}</td><td>next</td></tr>`);
    },
  );

  it.each(CASES)("keeps %s in its cell in the PDF export", (_name, text) => {
    expect(markdownToHtml(tableWith(text))).toContain(
      `<tr><td>${text}</td><td>next</td></tr>`,
    );
  });
});
