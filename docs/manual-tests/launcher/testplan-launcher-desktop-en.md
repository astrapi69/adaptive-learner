# Testplan: Launcher (Desktop) — PRIO 2

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 2
- **Issues**: #2069, #2167, #31, #3270, #3169
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | Ubuntu (Launcher binary v2.8.2) |
| Version | v2.8.2 release binaries (Launcher in IMAGE mode since v2.8.0, #2167; Engine pin docker-app-launcher ^0.25.1) |
| Network | Internet for Docker pull (ghcr.io/astrapi69/adaptive-learner:2.8.2) |
| User | Test user WITHOUT docker group (`qatest`) |
| Docker | Must be running (or pkexec fix available) |
| Pre-work | **Back up data**: Backup export from the app + copy of the volume. Verify the backup by reading it back, not just checking file existence. |

> Only the v2.8.2 binaries may be used; all older ones are obsolete.

## 2. Setup Before the First Test Case

1. Run `--doctor`: a pass reports configuration, daemon, tools, readiness blockers, port and state. Record the result.
2. Create a `~/.docker/config.json` with a defective credential helper (it remains unchanged after start and install; no credential line in the log).
3. Back up app data (backup export + volume copy).

## 3. Test Cases

### TS-0013 Basics (Ubuntu)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0078 | `python3 -m adaptive_learner_launcher --debug` → ONE window opens | | | |
| TC-0079 | Window NEVER disappears on its own | | | |
| TC-0080 | Docker check as the first step (hint when Docker isn't running) | | | |
| TC-0081 | Live progress during install in the log area (line by line) | | | |
| TC-0082 | "Building image..." visible (not a silent background step) | | | |
| TC-0083 | At the end | "App is ready." in green | | |

### TS-0014 Port

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0084 | Port field visible | Default 8501 | | |
| TC-0085 | Port editable | When stopped / not installed | | |
| TC-0086 | Port read-only | When running | | |
| TC-0087 | CHANGE the port: 8501 → 9000 → app reachable on 9000 | | | |
| TC-0088 | Port indicator | Green when running (not red) | | |

### TS-0015 Port migration: data retention (#2069)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0089 | Server mode (default): populate data, change the port, reopen → sets + progress still there (backend data survives; auto-recovered on the Landing route via identity.yaml) | | | |
| TC-0090 | Browser storage mode (Settings > Data > storage mode): populate data, change the port, reopen → empty app with the "Used Adaptive Learner before on a different port?" hint on the welcome screen (data NOT deleted, just tied to the old origin) | | | |
| TC-0091 | The hint links to the "Changing the port" help page | | | |
| TC-0092 | Recovery (browser mode): back to the old port → Settings > Data > Export backup (`.alb`) → new port → "Restore from backup" → sets, progress, exercises, settings all restored | | | |
| TC-0093 | Canonical web version (astrapi69.github.io, browser mode, no explicit port) | The hint does NOT appear | | |

### TS-0016 States

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0094 | Not installed | [Install] visible | | |
| TC-0095 | Running | [Open in browser] [Stop] [Uninstall] | | |
| TC-0096 | Stopped | [Start] [Uninstall] | | |
| TC-0097 | All buttons fully visible (620px wide, no clipping) | | | |

### TS-0017 Uninstall

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0098 | Verbose output | Each container/image individually with ✓/✗ | | |
| TC-0099 | Image sizes shown | | | |
| TC-0100 | Summary: "X artifacts removed, Y MB freed" | | | |
| TC-0101 | State switches to "Not installed" | | | |

### TS-0018 Cleanup on start

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0102 | Finds orphaned artifacts (if any) | | | |
| TC-0103 | User can choose (learning data OFF by default) | | | |
| TC-0104 | Verbose progress | | | |

### TS-0019 Windows

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0105 | `.exe` starts (from the GitHub Release) | | | |
| TC-0106 | Persistent window | NO dialog chain! | | |
| TC-0107 | All functions as on Linux | | | |

### TS-0011 Session B: Ubuntu (launcher binary, after the launcher session)

> Prerequisite: the v2.8.2 release binaries (the launcher runs in IMAGE mode since v2.8.0, #2167; engine pin docker-app-launcher ^0.25.1). Use only these binaries; all older ones are obsolete. **Back up first.** The launcher mounts the prefixed volume with the real database, so the run works on real data: a backup export from the app, plus a copy of the volume, and only then start. Read the backup back once, do not only check that the file exists.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0052 | Daemon running + a test user WITHOUT the docker group (qatest): permission message + pkexec-fix offer, NOT "Start Docker". [since the 0.16.0 failure without real proof] | | | |
| TC-0053 | Run the pkexec fix, real re-login: state switches to "Docker running". | | | |
| TC-0054 | Console visible, detection lines streaming, text wrap correct, window resizable. | | | |
| TC-0055 | Branding "Adaptive Learner", About: app 2.8.2 with a source label; note the launcher version shown (actual value from the v2.8.2 binary). | | | |
| TC-0056 | Setup runs through to a reachable app frontend in the browser. Proof goal (image mode): an anonymous pull of ghcr.io/astrapi69/adaptive-learner:2.8.2 and a start - NO build, no buildx, no Compose; pull progress visible in the console. | | | |
| TC-0057 | Second start while the launcher is running: focuses the existing window (#31). | | | |
| TC-0058 | Stop, restart, uninstall: no errors, the console reports intelligibly. | | | |
| TC-0059 | Port change: test via the three #2069 cases under "PRIO 2 -> Port change: data carry-over" (the earlier caveat has been delivered). | | | |

### Additional TC-09xx (from previous file)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0903 | Before the first click, run `--doctor`: one pass reports configuration, daemon, tools, readiness blockers, port and state. Note the result. | | | |
| TC-0904 | A `~/.docker/config.json` with a broken credential helper stays **unchanged** after the start and the install; the log carries no credential line. | | | |
| TC-0905 | Progress bar: disappears after success AND after failure. A bar that stays is a finding. | | | |
| TC-0906 | Cancel a pull: the bar is gone, the message names the kept layers, the install can start again at once, the second attempt is noticeably faster. | | | |
| TC-0907 | Cancel an update early: the message says the app is stopped and that Start brings back the previous version. Press Start and check that it comes back. | | | |
| TC-0908 | Stopping and uninstalling show **no** cancel control. | | | |
| TC-0909 | Concurrency guard: the note that it cannot work does **not** appear on the first start. If it does, the configuration points at an unwritable directory, and that is a finding. | | | |
| TC-0910 | After a cancel, run `--doctor` again: the line for the last operation shows the cancel. | | | |
| TC-0911 | Uninstall: container and volume gone, no leftovers under `~/.config` and `~/.local/share`. | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 2).*
