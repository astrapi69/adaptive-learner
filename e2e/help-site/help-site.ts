/**
 * Shared helpers of the help-site specs (#3875): which data-model pages
 * exist, where the site serves them, and how to wait until mkdocs-material
 * has rendered their Mermaid blocks.
 */

import {existsSync, readdirSync} from "node:fs";
import {join} from "node:path";

import {expect, type Page} from "@playwright/test";

const HELP_DIR = join(__dirname, "..", "..", "docs", "help");

/** The site root holds this locale; every other one sits under /<locale>/ (help-routes.ts). */
export const DEFAULT_LOCALE = "de";

/** Every help locale with a data-model page, read from docs/help. */
export function dataModelLocales(): string[] {
    return readdirSync(HELP_DIR, {withFileTypes: true})
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .filter((name) => existsSync(join(HELP_DIR, name, "developer", "data-model.md")))
        .sort();
}

export function dataModelPath(locale: string): string {
    return locale === DEFAULT_LOCALE
        ? "/developer/data-model/"
        : `/${locale}/developer/data-model/`;
}

/** How many Mermaid blocks and viewer blocks the built page carries. */
export interface PageBlocks {
    mermaid: number;
    viewers: number;
}

/**
 * Opens a page and waits until every Mermaid block has rendered and every
 * viewer block is mounted. Fails closed when the page is missing or holds no
 * Mermaid block at all.
 */
export async function openRendered(page: Page, path: string): Promise<PageBlocks> {
    const response = await page.request.get(path);
    expect(response.ok(), `${path} answered ${response.status()}`).toBe(true);
    const html = await response.text();
    const blocks = {
        mermaid: (html.match(/<pre class="mermaid">/g) ?? []).length,
        viewers: (html.match(/<div class="diagram-viewer">/g) ?? []).length,
    };
    expect(blocks.mermaid, `${path}: Mermaid blocks in the built HTML`).toBeGreaterThan(0);

    await page.goto(path);
    // mkdocs-material replaces each <pre class="mermaid"> with a
    // <div class="mermaid"> host once the diagram has rendered.
    await expect(page.locator("pre.mermaid")).toHaveCount(0, {timeout: 60_000});
    await expect(page.locator("div.mermaid")).toHaveCount(blocks.mermaid);
    await expect(page.locator(".diagram-viewer--active")).toHaveCount(blocks.viewers);
    return blocks;
}
