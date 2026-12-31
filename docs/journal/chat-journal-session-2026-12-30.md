# Chat journal - session 2026-12-29/30: hotfixes v2.20.1 and v2.20.2, and the help

## 1. The launcher deleted the data of an installation from source (#4375)

- Original prompt: "P0 anlegen und beheben", then "Mergen und Hotfix"
- Optimized prompt: "File the data loss as P0, fix it with a test, merge it to develop and ship it as v2.20.1 from main."
- Goal: "Clean up now" in the launcher no longer touches data that the launcher did not create.
- Result: fixed in #4376 and released as v2.20.1. The app itself is the same as in v2.20.0.

## 2. The help catches up before the tag (#4389)

- Original prompt: "Wir haben jetzt sehr viele issues gemacht, aber ich sehe, dass wir die Dokumentation und die Hilfe nicht nachgezogen haben. Das sollte noch gemacht werden und dann könnten wir das taggen."
- Optimized prompt: "Compare every help page with the code of v2.20.1, correct what is wrong, bring all eight languages to the same level, and write a page on importing with examples, before the tag."
- Goal: the published help describes what v2.20.1 does, in every language.
- Result: a new page "Import lessons" in eight languages with examples to copy; about 60 statements corrected against the code; developer, API and concept pages in all languages.
- Findings filed: #4384 to #4388. They come from reading the code and were not reproduced in the running app.
- The owner approved 15 privacy sentences for `scripts/privacy_statements.yaml`; its ceiling fell from 1828 to 1751.

## 3. Release v2.20.1

| Step | Run | Result |
|---|---|---|
| Release gate on `hotfix/v2.20.1` | 52572764894 | green; run 52569653676 failed first on the rule change log (#4382) |
| `main` CI on the tag commit `77fc063a9` | 52618423427 | green |
| Site deploy from `main` | 52618423431 | green, head SHA is the tag commit; the site shows 2.20.1 and `/docs/` answers 200, checked from the owner's computer |
| Launcher Linux / Windows / macOS on `main` | 52580725272 / 52580725224 / 52580724879 | green, on `61d831784` |
| Release Gate on the tag | 52712493429 | green |
| `publish-image.yml` | 52713687898 | green, both architectures |
| Back-merge | #4383 | merged, not squashed |
| Published | - | 2026-12-30 at 08:54 UTC with all seven assets |

### Deviations from the checklist

- **The launcher binaries come from the commit before the tag commit.** The help was merged to `main` after them, and a push that does not touch `launcher/` starts no launcher build. The tree `launcher/` and `backend/pyproject.toml` are identical in both commits, so nothing was rebuilt.
- **The tag stands on a squash commit, not on a merge commit**, for the same reason.
- **The full Playwright smoke was not run** for this hotfix (#1254).
- **The binaries for Windows and macOS were not started.** The Linux binary was, and reports 2.20.1.

### What the release taught

- `publish-image.yml` writes `image-digest.txt` onto the release, so the draft has to exist first. The first dispatch (52712577719) was cancelled in its first step because the draft was missing; it had published nothing.
- A cloud session can push neither tags nor release files. The owner pushed the tag; the draft and the files came from the session on the owner's computer.
- A help page can be right for `develop` and wrong for the release. The site is built from `main`, so the import page has two versions: the one on `develop` also describes pasting a lesson (#4370).

## 4. Release v2.20.2

Two faults go out at once: in server mode a self-made lesson could not be saved since v2.19.0 (#4395, P0), and a lesson opened by its direct link in a new browser recorded nothing (#4399).

| Step | Run | Result |
|---|---|---|
| Release gate on `hotfix/v2.20.2` | 52726283341 | green, on `62388704d` |
| Docker build smoke / security scan / WebKit gate / visual regression on the branch | 52726286208 / 52726289178 / 52726291777 / 52726294617 | green |
| `main` CI on the tag commit `3ce46b00c` | 52732685405 | green; its content equals the gated commit |
| Site deploy from `main` | 52732685457 | green; the site shows 2.20.2 and `/docs/` answers 200 |
| Launcher Linux / Windows / macOS on `main` | 52732685518 / 52732685473 / 52732685552 | green, on the tag commit; the checksums match |
| Release Gate on the tag | 52734282702 | green |
| `publish-image.yml` | 52743497921 | green, both architectures; the digest on the release equals `2.20.2` and `latest` in the registry |
| Back-merge | #4401 | merged, not squashed |
| Published | - | 2026-12-30 at 11:59 UTC with all seven assets |

Deviations from the checklist: the full Playwright smoke was not run for this hotfix (#1254), and only the Linux binary was started; it reports 2.20.2.

## 5. Issues from the board

- Original prompt: "nimm danach den nächsten task aus dem board"
- Result: #4341 (hint about missing exercise types), #4388 (the hint after a restore names the AI tab), #4384 (the installer prints the address the app answers on), #4387 (the method switch follows the learning profile) and #4382 (the release gate on a hotfix branch) are fixed, each with a red run first. The complete one-line installation was not tested for #4384.
- #4400 was a duplicate of #4399, filed 35 seconds later by a second session. The shared rule AG-082 now asks for a second search immediately before an issue is created.

## Summary

- Released: v2.20.1 and v2.20.2.
- Open: wave 4 of the manual test plan (#4357), and from the findings of the help #4385 (a decision by the owner) and #4386.
