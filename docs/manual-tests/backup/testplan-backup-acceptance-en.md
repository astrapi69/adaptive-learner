# Testplan: Backup Acceptance Test (Launch Gate)

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 1
- **Issues**: #1087, #2050, #2171, #2064, #3787, #3827
- **Status**: open (never fully executed)
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device A | iPhone (iOS PWA / standalone from home screen) |
| Device B | Ubuntu (Launcher binary v2.8.2) |
| Version | Current `develop` or latest v2.8.2 release binaries |
| Network | WLAN for iPhone, internet for Docker pull on Ubuntu |
| Data | At least one imported set, learning progress in multiple lessons, one deferred set, one completed set, one custom exercise |
| Backup storage | Files app / AirDrop (iPhone) or local filesystem (Ubuntu) |

> **Important**: Before each session, create a backup export of the current app data and store it safely outside the app.

> **Careful when you delete**: in the browser, preview and live app share one storage. TC-0066 and TC-1050 delete the data of both there. Run them only in a private window or in a separate browser profile, never in the window in which you learn yourself. TC-0003 deletes the real data of the app on the phone: only start once the file from TC-0002 is outside the app.

## 2. Setup Before the First Test Case

1. Open the app in standalone mode (iPhone) or Launcher v2.8.2 (Ubuntu).
2. Ensure data is present (sets, progress, settings).
3. Perform a backup export (Settings → Data → Create backup → download `.alb`).
4. Store the `.alb` file outside the app (Files app / AirDrop / local folder).

## 3. Test Cases

### TS-0001 A1. BACKUP ACCEPTANCE TEST (launch gate, open since early sessions)

> A real round-trip, not a simulation.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0001 | App in standalone mode with real data: at least one imported set, learning progress in several lessons, one set set to "deferred", one set completed, an own exercise created. | | | |
| TC-0002 | Export the backup (`.alb`), demonstrably save the file OUTSIDE the app (Files app / AirDrop). | | | |
| TC-0003 | Hard wipe: delete the app data completely (remove Safari website data for the domain, reinstall/reopen the app - that is the real WKWebView eviction, NOT `localStorage.clear()`). | | | |
| TC-0004 | Verify the fresh state: app empty. | | | |
| TC-0005 | Import the backup. | | | |
| TC-0006 | Check: learning progress present, the deferred marker present (the #2050 path!), completed set correct, own exercise present, settings plausible. | | | |
| TC-0007 | Then continue one lesson normally - no follow-on error. | | | |
| TC-0953 | Connected repos and invites (#3412): before the export, connect a content repository of your own, redeem an invite and switch the Learning Repository on. After wipe and import, the repository and the invite are back in Settings > Content, updates load again, and the Learning Repository is switched on. A private repo asks for its token, and the Learning Repository folder is this device's default folder | | | |
| TC-0954 | AI check reports (#3412, browser mode): before the export, run the AI content check on a set; the set shows the "AI-checked" badge. After wipe and import it shows the badge again, without a new check and without an API call | | | |

> Document the result (partial failures individually too). On ANY deviation: screenshot + which step, which becomes an issue with forensics.

### TS-0127 A1b. Recovery round-trip (#2171, an owed precondition, to be caught up)

> This item was stated as a precondition for merging #2171 and was skipped. It is caught up here, not dropped.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0899 | Check whether the recovery notice appears on its own. If it does, real affected data is present: check it here and **back up first**. | | | |
| TC-0900 | If it does not appear, the check moves to the desktop, where the state can be produced with developer tools (guide: "Recovery: review progress after the ja/ko/zh correction"). In iOS standalone mode this is not possible, because it would need a Mac. | | | |
| TC-0901 | Choose recover, then check: progress assigned, no orphaned rows, the numbers in the feedback plausible. | | | |
| TC-0902 | Then import the backup made before the recovery: the old state comes back and the notice appears again. That is expected behaviour. | | | |

> **Consequence of a finding:** a patch in a follow-up release, no rollback. The notice is state-driven and reaches nobody who is not affected. Do not improvise, report the finding.

> **A4. Delete a lesson (#2064)** belongs in the same pass as A1. Its cases are TS-0005 (TC-0015 to TC-0019) in the device module `docs/manual-tests/devices/testplan-ux-learning-devices-server-en.md`.

### TS-0012 PRIO 1: BACKUP ACCEPTANCE TEST (launch gate!)

> This test has been defined as a launch gate since Session 2. Never run yet. Do it NOW.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0060 | GitHub Pages: create backup | | | |
| TC-0061 | Install locally (launcher) | | | |
| TC-0062 | Import the `.alb` from GH Pages → everything carried over | | | |
| TC-0063 | Produce data: download at least 2 sets, start 3 lessons, switch theme | | | |
| TC-0064 | Export: Settings → Data → Create backup → download the `.alb` file | | | |
| TC-0065 | Check file size: with "Include downloaded content" on, >1MB when sets are loaded; with it off (the default) the downloaded sets are only named and the file stays small (#4145) | | | |
| TC-0066 | Clear browser data COMPLETELY: DevTools → Application → Storage → "Clear site data" AND: delete the "adaptive-learner" IndexedDB AND: `localStorage.clear()` | | | |
| TC-0067 | Open app → onboarding → "Restore from backup" | | | |
| TC-0068 | Pick the `.alb` file → import starts | | | |
| TC-0069 | NO HTTP 413 error (nginx 50MB limit fixed) | | | |
| TC-0070 | Sets present (My Content → all previously loaded sets; sets the backup only names are downloaded again right after the restore, #4145) | | | |
| TC-0071 | Progress preserved (started lessons, scores) | | | |
| TC-0072 | Settings correct (theme, language, voice settings) | | | |
| TC-0073 | Learning-mode settings preserved | | | |
| TC-0074 | XP + level correct | | | |
| TC-0075 | Legacy `.json` import: old backup format → works | | | |
| TC-0076 | API keys NOT in the backup (security check) | | | |
| TC-0077 | After restore: the provider overview (Settings → AI) shows the restored settings WITHOUT a reload (settings-refresh-bus, #1769) | | | |
| TC-0972 | Device switch via Settings (#3785): on device B play a lesson and export a backup; on device A create an OWN profile, start and pause a different lesson, then import B's backup via Settings → Data. The confirmation dialog says beforehand that the backup belongs to another profile. Afterwards: profile A stays active, B's lesson shows its progress on the learning path, A's paused lesson is still under "Continue", no error message. | | | |
| TC-1003 | Backup from a newer version (#3827): export an `.alb`, unpack its `data.json`, set `version` to `1.99.0` and add a block `"future": {"x": 1}`, then import the file as `.json` via Settings → Data. The import completes, and a note names backup format 1.99.0 and "skipped: future". Without the extra block the note says "Everything in it was restored." An unchanged backup shows no note. Once in server mode and once in browser mode. | | | |
| TC-1004 | Unreadable or too new backup (#3827): import the same `data.json` with `version` `2.0.0` → rejected, the message names 2.0.0 and 1.x, nothing is applied. With `version` `abc` → "The format version of this backup cannot be read". Both also in onboarding via "Restore from existing backup". | | | |
| TC-1014 | Merge or reset (#3787): after choosing a backup file in Settings → Data, "How should the backup be applied?" offers "Merge" and "Reset to the backup", with "Merge" chosen. Left alone, the restore button merges at once as before: nothing is deleted, a lesson started after the backup is still there. | | | |
| TC-1015 | Reset to the backup (#3787): export a backup; afterwards start a new lesson, delete one of your own lessons and download another set. Import the backup, choose "Reset to the backup": the button now reads "Reset to the backup" and opens a dialog that says what is removed, that the AI keys stay, and that the sets are shared by all profiles. It offers "Create a backup first?" with "Create backup": the current state is saved, the reset button waits until the file is written, and the dialog stays open. "Cancel" changes nothing. After confirming: "Reset complete. This device now matches the backup."; the new lesson's progress is gone, the deleted own lesson is back, the set downloaded later is gone, the AI key still works. Once in server mode and once in browser mode. | | | |
| TC-1016 | Reset with another profile's backup (#3787): import a backup made under a different learner profile. "Reset to the backup" cannot be chosen, and the text below it says why (a reset would replace everything in the active profile with the other profile's data). "Merge" still works. | | | |
| TC-1050 | Downloaded sets as references (#4145): download a set from a repository, then in Settings → Data leave "Include downloaded content" off (the default) and create a backup. The file is small and does not carry the set. Import it into a fresh browser (or after "Clear site data") while online: right after the restore a notice says the set is being downloaded from the backup, then that it is downloaded; the set is in My Content with its progress. Once in server mode and once in browser mode. | | | |
| TC-1051 | Include downloaded content (#4145): the same with "Include downloaded content" on: the file is larger, and the restore needs no network: with the device offline (DevTools → Network → Offline) the set is there after the restore, nothing is downloaded. | | | |
| TC-1052 | Restore offline (#4145): import a backup made with the option off while the device is offline. The restore completes; one notice names the sets that could not be downloaded. They show as not downloaded in the learning path and can be downloaded there once online. | | | |
| TC-1053 | Own sets always go in full (#4145): create an own set (an import saved as a lesson), leave the option off and create a backup. Restore it into a fresh browser while offline: the own set is there with its lessons. | | | |
| TC-1054 | Reset keeps a named set (#4145): create a backup with the option off, download one more set, then reset to the backup. The set the backup names stays on the device and is not downloaded again; the set downloaded after the backup is gone. Once in server mode and once in browser mode. | | | |
| TC-1055 | A held set (#4145, #2128): learn in a set, create a backup with the option off, then let the set's source publish a version that drops an exercise you have progress in (a test repository). Restore into a fresh browser while online: the set is not downloaded, and one notice says its current version changes exercises you have progress in. In My content the set shows as not downloaded; downloading it opens the update warning with the count and the offer to carry over what still matches. | | | |
| TC-1056 | A source that is not connected (#4145): create a backup with the option off that names a set of a connected repository, remove that repository from the backup's connected repositories (or restore through a path that leaves them out), and restore online. One notice names the set and its source and says to connect the source under Settings, Content repositories; after connecting it, the set can be downloaded in My content. | | | |

## 4. Recommended Order

Session A (iPhone) first, in one go: A1 (TS-0001), A1b (TS-0127) and A4 (TS-0005 in the device module) share the backup round-trip, and TS-0012 repeats it via GitHub Pages and the launcher. This completes the oldest launch gate together with the checks TC-1003, TC-1004 and TC-1014 to TC-1016.

Session B (Ubuntu) only when the new binaries are available.

## 5. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue (#1087, #3787, #3827, etc.).

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 1).*
