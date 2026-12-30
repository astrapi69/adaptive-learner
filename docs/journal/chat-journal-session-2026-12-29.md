# Chat journal - session 2026-12-28/29: release v2.20.0

## 1. Question before a held set is downloaded (#4336)

- Original prompt: "Ja alle drei Empfehlungen übernehmen"
- Optimized prompt: "File and fix the held-set defect before v2.20.0, merge it and #4334 when green, repeat the rehearsal, file the 15 findings, and work the test plan after the release."
- Goal: a set that a restore holds back asks in every place that can download it.
- Result: the download became a use case (`frontend/src/application/content/download-set.ts`), the third flow of #4233 after the restore and the table import. #4337 merged. develop went red once afterwards: `modal-exit-coverage.test.ts` lists every dialog and pull request CI had not selected it, because it reads the source tree instead of importing it. Fixed in #4353.
- Findings filed: #4338 to #4352.

## 2. Release v2.20.0

- Original prompt: "Release 2.20.0 schneiden", then "ich denke ja das hat der pat schon. ja mein go hast du. go", "Schließ ohne ihn ab" and "Ja" to the publish
- Goal: v2.20.0 cut, gated, finished and published by the workflows.
- Result: published on 2026-12-29 at 09:07 UTC with all seven assets.

| Step | Run | Result |
|---|---|---|
| Rehearsal on develop `589fa1686` | 52310040929 | green on attempt 2; attempt 1 met a 503 of raw.githubusercontent.com |
| develop CI on the cut commit | 52310024468 | green |
| Cut, with the full gate | 52330965442 | green; Dexie 238 passed, manual automation 77 passed / 2 skipped |
| Playwright smoke in server mode | 52330965442, job `extra-smoke` | 49 passed, green in CI for the first time (#1254) |
| `docker-build-smoke` | 52338633495 | green |
| `security-scan` | 52338637280 | green |
| `webkit-gate` | 52338640715 | green, 10 passed |
| `visual-regression` | 52338644608 | green, 172 passed |
| Launcher Linux / Windows / macOS on the branch | 52338648297 / 52338654899 / 52338651524 | green; macOS on attempt 6 |
| `release-finish.yml` | 52363091929 | green; tag on `c070202bf`, parents `e18cd6425` and `e3f4839ad` |
| `main` CI on the tag commit | 52363250386 | green |
| Site deploy from `main` | 52363250459 | green, head SHA is the tag commit |
| Launcher Linux / Windows / macOS on `main` | 52363250471 / 52363250463 / 52363250574 | green; macOS on attempt 2 |
| `publish-image.yml` | 52367395518 | green, both architectures |
| Back-merge | #4354 | merged, not squashed; release branch deleted |

### Deviations from the checklist

- **The manual backup round trip was not done.** This release changes the backup format (1.10.0 to 1.12.0), so the checklist asks for it. The owner decided on 2026-12-28 to finish without it ("Schließ ohne ihn ab"). What stands in its place is automated and uses invented data: runs 52282728511 and 52284529714 restored and compared backups in the browser and on a server, one of them made with 2.19.0. Not covered: real data and a real iPhone.
- **The public site was not opened from the session.** Its network does not allow the host; the deploy run is the evidence, the `softwareVersion` line was not read.

### What the release taught

- GitHub had no macOS runner for hours. The job ends as "not acquired by Runner" with no step run; rerunning the failed job is enough.
- `release-finish.yml` with `RELEASE_PAT` opened the back-merge PR by itself, as for v2.19.0. The failure of v2.15.0 did not come back.
- A cloud session can neither upload release assets nor publish the draft: its GitHub access takes JSON bodies only and refuses to edit releases. The owner ran `gh release upload` and `gh release edit`. The uploaded files were compared with the workflow artifacts by SHA-256 before the publish.
- README.md and README-de.md named v2.20.0 as the current release and still described v2.18.0: the version bump changes the number, not the text below it.

## 3. After the release

- Test counts, README text, STATUS.md and BOARD.md follow the release.
- #4333 (#4332) and #4335 had waited for the publish.

## Summary

- Released: v2.20.0, 18266 tests in `make test` (backend 3543, plugins 1173, Vitest 13550).
- Open: the manual backup round trip and the device test for #3927.
