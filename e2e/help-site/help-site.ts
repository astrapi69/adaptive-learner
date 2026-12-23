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

/**
 * What diagram-viewer.js assumes about mkdocs-material's rendered Mermaid
 * output, checked on the page that is open; one finding per broken
 * assumption, none when all hold.
 *
 * The viewer moves Material's ``div.mermaid`` host into a stage and scales
 * the stage. It cannot see the SVG, which Material draws into a closed
 * shadow root of that host (measured with mkdocs-material 9.8.2). Should a
 * Material release render differently, the viewer may stop moving anything
 * while the page still shows a plain diagram, so each assumption is named
 * here: no ``pre.mermaid`` left, every viewer block mounted, its stage
 * holding exactly the one host, the host's shadow root closed and without
 * light-DOM children yet drawing a box, and panzoom's transform on the
 * stage. Runs in the page, so it takes no arguments from the test.
 */
export function materialStructureFindings(): string[] {
    const findings: string[] = [];
    const blocks = Array.from(document.querySelectorAll(".diagram-viewer"));
    if (blocks.length === 0) findings.push("no .diagram-viewer block on the page");
    if (document.querySelector("pre.mermaid")) findings.push("a pre.mermaid is still in the page");
    blocks.forEach((block, index) => {
        const label = `viewer ${index + 1}`;
        const stage = block.querySelector<HTMLElement>(".diagram-viewer__stage");
        if (!stage) {
            findings.push(`${label}: no stage, the viewer did not mount`);
            return;
        }
        const children = Array.from(stage.children);
        const host = children[0];
        if (children.length !== 1 || !(host instanceof HTMLDivElement) || !host.classList.contains("mermaid")) {
            const found = children.map((child) => `${child.tagName.toLowerCase()}.${child.className}`).join(", ");
            findings.push(`${label}: the stage holds ${found || "nothing"}, not one div.mermaid host`);
            return;
        }
        if (host.shadowRoot !== null) findings.push(`${label}: the host's shadow root is open`);
        if (host.children.length > 0) findings.push(`${label}: the host has light-DOM children`);
        const box = host.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) findings.push(`${label}: the host draws no box`);
        if (!/scale\(/.test(stage.style.transform)) findings.push(`${label}: the stage carries no panzoom transform`);
    });
    return findings;
}
