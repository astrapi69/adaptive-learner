/**
 * The data-model diagrams of the help site, measured in a browser (#3875).
 *
 * Loads the data-model page of every help locale, waits until
 * mkdocs-material has rendered every Mermaid block and the diagram viewer
 * has mounted, and checks the acceptance of #3875: every diagram can be seen
 * whole, and the page does not scroll sideways. Per diagram it records the
 * natural size, the width it has to fit into, whether it sits in a viewer
 * and whether it is whole in view; the numbers go to the run summary, so
 * the measurement of the issue is repeated in CI.
 *
 * mkdocs-material renders each diagram into a closed shadow root, so no
 * page script can read the SVG. Everything is read from the host element:
 * its size, and its box on screen after the viewer's transform.
 *
 * Fails closed (quality-checks.md, gate test contract points 3 and 4): no
 * locale with a data-model page, a page without a Mermaid block, a block
 * left unrendered or a diagram of zero size fails the test, and every run
 * reports how many diagrams it measured.
 */

import {appendFileSync, writeFileSync} from "node:fs";

import {expect, type Page, test} from "@playwright/test";

import {DEFAULT_LOCALE, dataModelLocales, dataModelPath, openRendered} from "./help-site";

interface DiagramMeasurement {
    label: string;
    /** Natural size of the diagram in px. */
    width: number;
    height: number;
    /** Width of what the diagram is shown in: the viewer, or its column. */
    room: number;
    inViewer: boolean;
    /** The whole diagram is on screen inside its viewer or column. */
    whole: boolean;
}

interface PageMeasurement {
    project: string;
    locale: string;
    path: string;
    pageOverflow: number;
    diagrams: DiagramMeasurement[];
}

/** One pixel of tolerance for sub-pixel layout. */
const TOLERANCE = 1;

async function measureDiagrams(page: Page): Promise<DiagramMeasurement[]> {
    return page.locator("div.mermaid").evaluateAll((hosts, tolerance) => {
        const headings = Array.from(document.querySelectorAll("article h2, article h3"));
        const text = (heading: Element | undefined): string =>
            (heading?.textContent ?? "").replace("¶", "").trim();
        const follows = (first: Element, second: Element): boolean =>
            Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
        return hosts.map((host) => {
            const before = headings.filter((heading) => follows(heading, host));
            const area = before.filter((heading) => heading.tagName === "H2").at(-1);
            const database = before
                .filter((heading) => heading.tagName === "H3")
                .filter((heading) => !area || follows(area, heading))
                .at(-1);
            const view = host.closest(".diagram-viewer__view");
            let whole: boolean;
            let room: number;
            if (view) {
                const shown = host.getBoundingClientRect();
                const box = view.getBoundingClientRect();
                room = view.clientWidth;
                whole =
                    shown.left >= box.left - tolerance &&
                    shown.right <= box.right + tolerance &&
                    shown.top >= box.top - tolerance &&
                    shown.bottom <= box.bottom + tolerance;
            } else {
                room = host.clientWidth;
                whole = host.scrollWidth <= host.clientWidth + tolerance;
            }
            return {
                label: [text(area), text(database)].filter(Boolean).join(" / "),
                width: host.scrollWidth,
                height: host.scrollHeight,
                room,
                inViewer: view !== null,
                whole,
            };
        });
    }, TOLERANCE);
}

function summaryTable(measurement: PageMeasurement): string {
    const rows = measurement.diagrams.map((diagram) => {
        const factor = (diagram.width / diagram.room).toFixed(1);
        return (
            `| ${diagram.label} | ${diagram.width} x ${diagram.height} | ${diagram.room} | ${factor}x | ` +
            `${diagram.inViewer ? "yes" : "no"} | ${diagram.whole ? "yes" : "no"} |`
        );
    });
    const whole = measurement.diagrams.filter((diagram) => diagram.whole).length;
    return [
        `### ${measurement.project}, ${measurement.locale} (${measurement.path})`,
        "",
        `${measurement.diagrams.length} diagrams, ${whole} whole in view; ` +
            `the page scrolls sideways by ${measurement.pageOverflow} px.`,
        "",
        "| Diagram | Natural size (px) | Room (px) | Factor | Viewer | Whole in view |",
        "|---|---|---|---|---|---|",
        ...rows,
        "",
    ].join("\n");
}

const LOCALES = dataModelLocales();

test("the help tree has a data-model page in the default locale", () => {
    expect(LOCALES).toContain(DEFAULT_LOCALE);
});

for (const locale of LOCALES) {
    test(`every data-model diagram is whole in view without sideways scroll (${locale})`, async ({
        page,
    }, testInfo) => {
        const path = dataModelPath(locale);
        await openRendered(page, path);

        // Panzoom applies the fitted position one task after it mounts. The
        // measurement is recorded whatever it shows, then asserted.
        let diagrams = await measureDiagrams(page);
        const deadline = Date.now() + 10_000;
        while (diagrams.some((diagram) => !diagram.whole) && Date.now() < deadline) {
            await page.waitForTimeout(250);
            diagrams = await measureDiagrams(page);
        }
        const pageOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );

        const measurement: PageMeasurement = {project: testInfo.project.name, locale, path, pageOverflow, diagrams};
        const report = JSON.stringify(measurement, null, 2);
        writeFileSync(testInfo.outputPath(`data-model-${locale}.json`), report);
        await testInfo.attach(`data-model-${locale}.json`, {body: report, contentType: "application/json"});
        if (process.env.GITHUB_STEP_SUMMARY) {
            appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryTable(measurement));
        }
        console.log(`${testInfo.project.name} ${locale}: ${diagrams.length} diagrams measured`);
        if (locale === DEFAULT_LOCALE) {
            // Pictures of the first two viewers for the review of the PR,
            // uploaded with the report; nothing compares them.
            const viewers = page.locator(".diagram-viewer--active");
            for (let index = 0; index < Math.min(2, await viewers.count()); index += 1) {
                await viewers.nth(index).screenshot({path: testInfo.outputPath(`viewer-${index + 1}.png`)});
            }
        }

        for (const diagram of diagrams) {
            expect(diagram.width, `${diagram.label}: rendered width`).toBeGreaterThan(0);
            expect(diagram.height, `${diagram.label}: rendered height`).toBeGreaterThan(0);
        }
        expect(
            diagrams.filter((diagram) => !diagram.whole).map((diagram) => diagram.label),
            `${path}: diagrams not whole in view`,
        ).toEqual([]);
        expect(pageOverflow, `${path}: sideways page scroll in px`).toBeLessThanOrEqual(0);
    });
}
