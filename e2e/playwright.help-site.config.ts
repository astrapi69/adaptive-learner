/**
 * Playwright config for the help site, the MkDocs build of docs/help (#3875).
 *
 * The help pages are published only on that site (#3798). No other suite
 * opens it in a browser: the docs-verification job of ci.yml builds it and
 * scans its files, but what mkdocs-material does at run time (rendering the
 * Mermaid diagrams) is visible only here.
 *
 * Prerequisite: the caller has built the site into ``site/`` at the
 * repository root, as ci.yml does: ``cd docs && poetry run mkdocs build -f
 * ../mkdocs.yml``. The web server only serves those files; a missing build
 * fails the run at server start instead of testing a stale site.
 *
 * Runs in GitHub Actions (help-site-browser.yml, dispatch only), never on the
 * maintainer's machine (family rule AG-021).
 */

import {defineConfig, devices} from "@playwright/test";

const PORT = Number(process.env.ADAPTIVE_LEARNER_HELP_SITE_PORT) || 4189;

/** The built site, relative to e2e/. */
const SITE_DIR = process.env.HELP_SITE_DIR || "../site";

export default defineConfig({
    // #3439 - a committed test.only would run one test and report green.
    forbidOnly: !!process.env.CI,
    testDir: "./help-site",
    fullyParallel: false,
    // One worker: the spec appends its measurement to the run summary.
    workers: 1,
    // A measurement is read once; a retry would hide a page that failed to render.
    retries: 0,
    timeout: 120_000,
    reporter: [[process.env.CI ? "dot" : "list"], ["html", {open: "never"}]],
    use: {
        baseURL: `http://127.0.0.1:${PORT}`,
        actionTimeout: 15_000,
        timezoneId: "Europe/Berlin",
    },
    webServer: {
        command: `python3 -m http.server ${PORT} --bind 127.0.0.1 --directory ${SITE_DIR}`,
        url: `http://127.0.0.1:${PORT}/developer/data-model/`,
        // A server this run did not start may serve another build.
        reuseExistingServer: false,
        timeout: 30_000,
    },
    projects: [
        {
            // 1280 px: the width at which the content column measured 688 px (#3875).
            name: "desktop-1280",
            use: {...devices["Desktop Chrome"], viewport: {width: 1280, height: 900}},
        },
        {
            name: "phone",
            use: {...devices["Pixel 7"]},
        },
    ],
});
