/**
 * The data-model diagrams of the help site, measured in a browser (#3875).
 *
 * Loads the data-model page of every help locale, waits until
 * mkdocs-material has rendered every Mermaid block, and records per diagram
 * its natural size against the content column, and whether the page itself
 * scrolls sideways. The numbers go to the run summary, so the measurement
 * of the issue can be repeated in CI instead of on a local machine.
 *
 * mkdocs-material renders each diagram into a closed shadow root, so no
 * page script can read the SVG. The size is read from the host element
 * instead: its scrollWidth is the diagram's width, its clientWidth the
 * column it sits in.
 *
 * Fails closed (quality-checks.md, gate test contract points 3 and 4): no
 * locale with a data-model page, a page without a Mermaid block in its HTML,
 * a block left unrendered or a diagram of zero size fails the test, and
 * every run reports how many diagrams it measured.
 */

import {appendFileSync, existsSync, readdirSync, writeFileSync} from "node:fs";
import {join} from "node:path";

import {expect, test} from "@playwright/test";

const HELP_DIR = join(__dirname, "..", "..", "docs", "help");

/** The site root holds this locale; every other one sits under /<locale>/ (help-routes.ts). */
const DEFAULT_LOCALE = "de";

interface DiagramSize {
    label: string;
    width: number;
    height: number;
    column: number;
}

interface PageMeasurement {
    project: string;
    locale: string;
    path: string;
    pageOverflow: number;
    diagrams: DiagramSize[];
}

/** Every help locale with a data-model page, read from docs/help. */
function dataModelLocales(): string[] {
    return readdirSync(HELP_DIR, {withFileTypes: true})
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .filter((name) => existsSync(join(HELP_DIR, name, "developer", "data-model.md")))
        .sort();
}

function pagePath(locale: string): string {
    return locale === DEFAULT_LOCALE
        ? "/developer/data-model/"
        : `/${locale}/developer/data-model/`;
}

function summaryTable(measurement: PageMeasurement): string {
    const rows = measurement.diagrams.map((diagram) => {
        const factor = (diagram.width / diagram.column).toFixed(1);
        const scrolls = diagram.width > diagram.column ? "yes" : "no";
        return `| ${diagram.label} | ${diagram.width} x ${diagram.height} | ${diagram.column} | ${factor}x | ${scrolls} |`;
    });
    const scrolling = measurement.diagrams.filter((diagram) => diagram.width > diagram.column).length;
    return [
        `### ${measurement.project}, ${measurement.locale} (${measurement.path})`,
        "",
        `${measurement.diagrams.length} diagrams, ${scrolling} wider than their column; ` +
            `the page scrolls sideways by ${measurement.pageOverflow} px.`,
        "",
        "| Diagram | Width x height (px) | Column (px) | Factor | Scrolls |",
        "|---|---|---|---|---|",
        ...rows,
        "",
    ].join("\n");
}

const LOCALES = dataModelLocales();

test("the help tree has a data-model page in the default locale", () => {
    expect(LOCALES).toContain(DEFAULT_LOCALE);
});

for (const locale of LOCALES) {
    test(`every data-model diagram renders and is measured (${locale})`, async ({page}, testInfo) => {
        const path = pagePath(locale);
        const response = await page.request.get(path);
        expect(response.ok(), `${path} answered ${response.status()}`).toBe(true);
        const sourceBlocks = ((await response.text()).match(/<pre class="mermaid">/g) ?? []).length;
        expect(sourceBlocks, `${path}: Mermaid blocks in the built HTML`).toBeGreaterThan(0);

        await page.goto(path);
        // mkdocs-material replaces each <pre class="mermaid"> with a
        // <div class="mermaid"> host once the diagram has rendered.
        await expect(page.locator("pre.mermaid")).toHaveCount(0, {timeout: 60_000});
        await expect(page.locator("div.mermaid")).toHaveCount(sourceBlocks);

        const diagrams = await page.locator("div.mermaid").evaluateAll((hosts) => {
            const headings = Array.from(document.querySelectorAll("article h2, article h3"));
            const text = (heading: Element | undefined): string =>
                (heading?.textContent ?? "").replace("¶", "").trim();
            return hosts.map((host) => {
                const before = headings.filter(
                    (heading) => heading.compareDocumentPosition(host) & Node.DOCUMENT_POSITION_FOLLOWING,
                );
                const area = before.filter((heading) => heading.tagName === "H2").at(-1);
                const database = before
                    .filter((heading) => heading.tagName === "H3")
                    .filter((heading) => !area || area.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)
                    .at(-1);
                return {
                    label: [text(area), text(database)].filter(Boolean).join(" / "),
                    width: host.scrollWidth,
                    height: host.scrollHeight,
                    column: host.clientWidth,
                };
            });
        });
        const pageOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );

        const measurement: PageMeasurement = {
            project: testInfo.project.name,
            locale,
            path,
            pageOverflow,
            diagrams,
        };
        const report = JSON.stringify(measurement, null, 2);
        writeFileSync(testInfo.outputPath(`data-model-${locale}.json`), report);
        await testInfo.attach(`data-model-${locale}.json`, {body: report, contentType: "application/json"});
        if (process.env.GITHUB_STEP_SUMMARY) {
            appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryTable(measurement));
        }
        console.log(`${testInfo.project.name} ${locale}: ${diagrams.length} diagrams measured`);

        for (const diagram of diagrams) {
            expect(diagram.width, `${diagram.label}: rendered width`).toBeGreaterThan(0);
            expect(diagram.height, `${diagram.label}: rendered height`).toBeGreaterThan(0);
        }
    });
}
