/**
 * The command a Playwright config starts its Vite preview server with.
 *
 * `--strictPort` makes a port in use fail the start, instead of moving
 * the server to a port the tests would not find.
 *
 * `--bypass-lock` turns off the process lock Vite added in 8.4.0
 * (vitejs/vite#23624). That lock is per project, not per port: a second
 * `vite preview` of this frontend exits while another one counts as
 * running. `make release-test` runs several Playwright suites one after
 * the other in one container, and the preview of the suite before kept
 * the next one from starting. Playwright starts and stops this server
 * itself, so the lock protects nothing here, and a real port conflict
 * still fails through `--strictPort`.
 *
 * Imported by file path, not through the helpers barrel: the configs
 * must not load the spec helpers.
 *
 * @example
 *   webServer: [{command: vitePreviewCommand(PREVIEW_PORT), url: `http://localhost:${PREVIEW_PORT}`}]
 */
export function vitePreviewCommand(port: number): string {
    return `cd ../frontend && npx vite preview --port ${port} --strictPort --bypass-lock`;
}
