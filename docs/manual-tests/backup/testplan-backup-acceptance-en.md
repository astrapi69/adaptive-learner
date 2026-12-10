# Testplan: Backup Acceptance Test (Launch Gate)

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

## 2. Setup Before the First Test Case

1. Open the app in standalone mode (iPhone) or Launcher v2.8.2 (Ubuntu).
2. Ensure data is present (sets, progress, settings).
3. Perform a backup export (Settings → Data → Create backup → download `.alb`).
4. Store the `.alb` file outside the app (Files app / AirDrop / local folder).

## 3. Test Cases

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|

### TC-0001 — Prepare app with real data

1. Open the app in standalone mode.
2. At least one imported set present.
3. Learning progress in multiple lessons present.
4. Set one set to "deferred".
5. Complete one set.
6. Create one custom exercise.

**Expected**: All data is visible and usable in the app.

### TC-0002 — Export backup

1. Settings → Data → Create backup.
2. Download `.alb` file.
3. Store file outside the app (Files app / AirDrop).

**Expected**: `.alb` file exists and is accessible outside the app.

### TC-0003 — Hard wipe

1. Delete all app data (remove Safari website data for the domain, reinstall/reopen the app — real WKWebView eviction, not `localStorage.clear()`).

**Expected**: App is empty, no data remains.

### TC-0004 — Verify fresh state

1. Open the app.
2. Check dashboard / contents.

**Expected**: App is empty, no learning progress, no sets.

### TC-0005 — Import backup

1. Select the stored `.alb` file.
2. Start import.

**Expected**: Import completes without HTTP 413 error.

### TC-0006 — Verify restoration

1. Learning progress present?
2. Deferred marking present (the #2050 path)?
3. Completed set correct?
4. Custom exercise present?
5. Settings plausible?

**Expected**: All data from TC-0001 is restored.

### TC-0007 — Continue a lesson afterwards

1. Start and play a lesson normally.

**Expected**: No follow-up error after restore.

### TC-0953 — Connected repos and invitations (#3412)

1. Before export, connect a custom content repository and redeem an invitation.
2. Enable Learning Repository.
3. After wipe and import, check: repository and invitation are back in Settings → Content.
4. Updates load again.
5. Learning Repository is enabled.
6. A private repo asks for its token.
7. Learning Repository folder is the default folder of this device.

**Expected**: Repository configuration and invitation are preserved after restore.

### TC-0954 — AI check reports (#3412, Browser mode)

1. Before export, run the AI content check for a set.
2. Set carries the "AI-checked" badge.
3. After wipe and import, it carries the badge again.
4. No new check and no API call needed.

**Expected**: AI check badge is present after restore without new API call.

### TC-0127 / TC-0899 to TC-0902 — Recovery round-trip (#2171)

1. Check if the recovery hint appears on its own.
2. If it appears with real affected data: back up first, then check here.
3. If it does not appear: perform the check on Desktop where the state can be reproduced with dev tools (iOS standalone not possible, needs a Mac).
4. Select "Restore".
5. Check: progress assigned, no orphaned rows, numbers in feedback plausible.
6. Import the backup created before recovery: old state returns and the hint appears again. This is expected behavior.

**Expected**: Recovery works state-driven; no rollback needed on finding.

### TC-0005 (A5) — Delete lesson (#2064)

1. In "My Content", delete a lesson with existing learning progress.
2. Check confirmation dialog: Does it mention the learning progress (cards learned), not just the exercise count?
3. After deletion: lesson gone, no orphaned cards in review, favorite removed, numbering with gap as decided.
4. Import backup from BEFORE deletion: lesson returns (backup is a point in time, as decided).
5. Both storage modes (API + Dexie).

**Expected**: Deletion and restore work in both storage modes.

### TC-0060 to TC-0069 — GitHub Pages backup round-trip

1. **TC-0060**: GitHub Pages: create backup.
2. **TC-0061**: Install locally (Launcher).
3. **TC-0062**: Import `.alb` from GH Pages → everything adopted.
4. **TC-0063**: Create data: download at least 2 sets, start 3 lessons, change theme.
5. **TC-0064**: Export: Settings → Data → Create backup → download `.alb` file.
6. **TC-0065**: Check file size (should be >1MB if sets loaded).
7. **TC-0066**: Completely clear browser data: DevTools → Application → Storage → "Clear site data" AND delete IndexedDB "adaptive-learner" AND `localStorage.clear()`.
8. **TC-0067**: Open app → Onboarding → "Restore from backup".
9. **TC-0068**: Select `.alb` file → import starts.
10. **TC-0069**: No HTTP 413 error (nginx 50MB limit fixed).
11. **TC-0070**: Sets present (My Content → all previously loaded sets).
12. **TC-0071**: Progress preserved (started lessons, scores).
13. **TC-0072**: Settings correct (theme, language, voice settings).
14. **TC-0073**: Learning mode settings preserved.
15. **TC-0074**: XP + level correct.
16. **TC-0075**: Legacy `.json` import: old backup format → works.
17. **TC-0076**: API keys NOT in backup (security check).
18. **TC-0077**: After restore: Provider overview (Settings → AI) shows restored settings without reload (settings-refresh-bus, #1769).

**Expected**: Complete backup round-trip over GitHub Pages works.

### TC-0972 — Device switch via settings (#3785)

1. On device B, play a lesson and export a backup.
2. On device A, create your OWN profile, start a different lesson and pause it.
3. Import B's backup via Settings → Data.
4. The confirmation dialog says beforehand that the backup belongs to a different profile.
5. Afterwards: Profile A remains active, B's lesson shows its progress in the learning path, A's paused lesson is still under "Continue", no error message.

**Expected**: Device switch with a foreign profile backup works securely.

### TC-1003 / TC-1004 — Version check (#3827)

1. **TC-1003**: Export a `.alb`, unpack the `data.json` from it, set `version` to `1.99.0` and add a block `"future": {"x": 1}`. Import the file as `.json` via Settings → Data. The import runs through, then a hint names the backup format 1.99.0 and "skipped: future". Without the extra block, the hint says "Everything in it was restored." An unmodified backup shows no hint. Once in server mode and once in browser mode.
2. **TC-1004**: The same `data.json` with `version` `2.0.0` import → rejected, the message names 2.0.0 and 1.x, nothing is adopted. With `version` `abc` → "The format version of this backup is not readable". Both also in onboarding via "Restore from existing backup".

**Expected**: Version check correctly detects too new and unreadable backups.

### TC-1014 / TC-1015 / TC-1016 — Merge or reset (#3787)

1. **TC-1014**: After selecting a backup file under Settings → Data, "How should the backup be applied?" offers "Merge" and "Reset to backup", "Merge" is selected. By default, the restore button immediately merges as before: nothing is deleted, a lesson started after the backup is still there.
2. **TC-1015**: Export a backup; then start a new lesson, delete a custom lesson and download another set. Import the backup, choose "Reset to backup": the button is now called "Reset to backup" and opens a dialog that says what will be removed, that the AI keys remain and that all profiles share the sets. It offers "Create a backup first?" with "Create backup": the current state is saved, the reset button waits until the file is written, and the dialog remains open. "Cancel" changes nothing. After confirming: "Reset complete. This device now corresponds to the backup."; the state of the new lesson is gone, the deleted custom lesson is back, the later loaded set is gone, the AI key continues to work. Once in server mode and once in browser mode.
3. **TC-1016**: Reset with a backup from another profile: import a backup that was created under a different learning profile. "Reset to backup" cannot be selected, and the text below names the reason (a reset would replace everything in the active profile with the other profile's data). "Merge" still works.

**Expected**: Merge and reset work with correct dialogs and profile checks.

## 4. Recommended Order

Session A (iPhone) first, in one go: A1 (TC-0001 to TC-0007), A1b (TC-0899 to TC-0902) and A4 (TC-0060 to TC-0077) share the backup round-trip. This completes the oldest launch gate together with the TC-1003/TC-1004/TC-1014/TC-1015/TC-1016 checks.

Session B (Ubuntu) only when the new binaries are available.

## 5. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue (#1087, #3787, #3827, etc.).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0900 | If it does not appear, the check moves to the desktop, where the state can be produced with developer tools (guide: "Recovery: review progress after the ja/ko/zh correction"). In iOS standalone mode this is not possible, because it would need a Mac. | | | |
| TC-0901 | Choose recover, then check: progress assigned, no orphaned rows, the numbers in the feedback plausible. | | | |

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 1).*
