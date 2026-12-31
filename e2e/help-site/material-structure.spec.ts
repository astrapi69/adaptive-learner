/**
 * A tripwire on mkdocs-material's rendered Mermaid output (#3875).
 *
 * The diagram viewer works on Material's ``div.mermaid`` host, not on the
 * diagram itself (see diagram-viewer.js). A Material release that renders
 * differently can leave the viewer moving nothing while the page still
 * shows an ordinary diagram, and no one would notice. This spec turns red
 * on that change instead: the first test reads the real data-model page,
 * the others feed the same check pages that break one assumption each, so
 * a green run also proves the check can fail.
 */

import {expect, type Page, test} from "@playwright/test";

import {DEFAULT_LOCALE, dataModelPath, materialStructureFindings, openRendered} from "./help-site";

test("the help site renders Mermaid the way the diagram viewer expects", async ({page}) => {
    const blocks = await openRendered(page, dataModelPath(DEFAULT_LOCALE));
    expect(blocks.viewers, "viewer blocks on the data-model page").toBeGreaterThan(0);
    await expect
        .poll(() => page.evaluate(materialStructureFindings), {
            message: "mkdocs-material's Mermaid output changed; check diagram-viewer.js against it",
        })
        .toEqual([]);
});

/** A closed shadow root with a drawn SVG, as Material 9.8.2 renders it. */
const CLOSED_HOST_SCRIPT = `
    for (const host of document.querySelectorAll("div.mermaid[data-closed]")) {
        const root = host.attachShadow({mode: "closed"});
        root.innerHTML = '<svg width="400" height="120"></svg>';
    }
    for (const host of document.querySelectorAll("div.mermaid[data-open]")) {
        const root = host.attachShadow({mode: "open"});
        root.innerHTML = '<svg width="400" height="120"></svg>';
    }
`;

function viewerPage(stageContent: string): string {
    return `<!doctype html><html><body>
        <div class="diagram-viewer diagram-viewer--active">
            <div class="diagram-viewer__view">
                <div class="diagram-viewer__stage" style="transform: scale(0.5) translate(10px, 10px)">${stageContent}</div>
            </div>
        </div>
        <script>${CLOSED_HOST_SCRIPT}</script>
    </body></html>`;
}

async function findingsFor(page: Page, html: string): Promise<string[]> {
    await page.setContent(html);
    return page.evaluate(materialStructureFindings);
}

test("the check accepts the structure it was written for", async ({page}) => {
    expect(await findingsFor(page, viewerPage('<div class="mermaid" data-closed></div>'))).toEqual([]);
});

const BROKEN = [
    {
        name: "the SVG is drawn in the light DOM",
        html: viewerPage('<div class="mermaid"><svg width="400" height="120"></svg></div>'),
        finding: "light-DOM children",
    },
    {
        name: "the shadow root is open",
        html: viewerPage('<div class="mermaid" data-open></div>'),
        finding: "shadow root is open",
    },
    {
        name: "the host has another class",
        html: viewerPage('<div class="mermaid-diagram" data-closed></div>'),
        finding: "not one div.mermaid host",
    },
    {
        name: "the viewer did not mount",
        html: `<!doctype html><html><body><div class="diagram-viewer"><div class="mermaid" data-closed></div></div>
            <script>${CLOSED_HOST_SCRIPT}</script></body></html>`,
        finding: "the viewer did not mount",
    },
    {
        name: "the pre was never replaced",
        html: viewerPage('<pre class="mermaid">erDiagram</pre>'),
        finding: "pre.mermaid is still in the page",
    },
    {
        name: "the host draws nothing",
        html: viewerPage('<div class="mermaid"></div>'),
        finding: "draws no box",
    },
    {
        name: "panzoom set no transform",
        html: viewerPage('<div class="mermaid" data-closed></div>').replace(
            'style="transform: scale(0.5) translate(10px, 10px)"',
            "",
        ),
        finding: "no panzoom transform",
    },
];

for (const broken of BROKEN) {
    test(`the check turns red when ${broken.name}`, async ({page}) => {
        const findings = await findingsFor(page, broken.html);
        expect(findings.join("\n")).toContain(broken.finding);
    });
}
