# Testplan: Launcher (Desktop) — PRIO 2

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 2
- **Issues**: #2069, #2154, #2167, #4375
- **Status**: open
- **Last verified**: 2026-12-29 with the Linux launcher 2.20.0 in a container ([log](../../audits/manual-testplan-wave4-launcher-2026-12-29.md)). Never done by hand yet: TC-0052, TC-0053 and Windows.

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | Ubuntu with a desktop, Windows for TS-0019 |
| Launcher | the file for your system from the [release page](https://github.com/astrapi69/adaptive-learner/releases/latest), always from the newest release |
| Docker | installed and running, except in TC-0080 |
| Internet | for the first download, about 120 MB |

## 2. Before the first test case

1. **Back up your own data.** If you already use the launcher yourself, the
   cases work on your real progress: in the app press "Settings" > "Data" >
   "Create backup".
2. On Linux make the file executable: `chmod +x` and the name of the file.
3. The launcher is set to English (the selection with the globe).

The lower row of buttons does not fit into the window when it opens (TC-0097).
That is why many cases start with "Widen the window".

## 3. Test Cases

### TS-0013 Basics (Ubuntu)

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0078 | **Open the launcher**<br>You need: the app is not installed (otherwise run TC-0911 first).<br>1. Start the launcher.<br>2. Leave the window alone for two minutes.<br>3. Widen the window and press "Show details".<br>4. Press "About…" and answer the question with no. | after 1: Exactly one window opens. It says "Adaptive Learner is not installed.", and the port is `8501`.<br>after 2: The window is still there.<br>after 3: The log holds only the line "Launcher: docker-app-launcher v…", no note and no error.<br>after 4: The line "App: Adaptive Learner …" names the version of the downloaded release.<br>Automated: `launcher/tests/test_launcher.py` (command line start, version, default port); no test opens the window itself.<br>By hand only: that a window opens and stays open. | | |
| TC-0903 | **Check the system**<br>You need: Docker is running.<br>1. Widen the window, press "Show details" and then "Check system".<br>2. Press "Copy diagnosis" and paste into a text editor. | after 1: The log shows lines on image, Docker, toolchain, readiness, port and state. The last line is green: "System check passed - no problems found."<br>after 2: The text editor holds the same findings as text.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_doctor.py`).<br>By hand only: the run against your own Docker. | | |
| TC-0080 | **Docker is not running**<br>You need: Linux with Docker stopped: `sudo systemctl stop docker docker.socket`.<br>1. Start the launcher.<br>2. Press "Start Docker" and enter the password.<br>3. If nothing changes, press "Check again". | after 1: At the top it says "Docker is not running. Checked context …" and below it `sudo systemctl start docker`. "Install" is grey, "Check again" and "Start Docker" are there.<br>after 3: The message is gone, and "Install" or "Start" can be pressed.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_gui_window.py`).<br>By hand only: starting Docker with the password prompt. | | |
| TC-0056 | **Install the app ([#2167](https://github.com/astrapi69/adaptive-learner/issues/2167))**<br>You need: internet; the app is not installed (otherwise run TC-0911 first).<br>1. Widen the window and press "Show details".<br>2. Press "Install" and watch the log.<br>3. Press "Open in browser". | after 2: Lines keep appearing during the download, and a bar moves. At the end it says in green "Installation complete. Adaptive Learner is ready.", the bar is gone, and the top reads "Adaptive Learner is running on port 8501." Nothing says that something is being built.<br>after 3: The browser opens the app at `http://localhost:8501`.<br>Automated: `launcher/tests/test_launcher.py` (the configuration downloads the finished image instead of building); no test covers the run itself.<br>By hand only: the whole way from the download to the app in the browser. | | |
| TC-0904 | **A broken Docker login does no harm**<br>You need: the app is not installed (otherwise run TC-0911 first), and a copy of your own `~/.docker/config.json`, if there is one.<br>1. Write only `{"credsStore": "does-not-exist"}` into `~/.docker/config.json`.<br>2. Restart the launcher and press "Install".<br>3. Look at the file again.<br>4. Put your own file back. | after 2: The installation ends with "Installation complete. Adaptive Learner is ready.", without a message about credentials.<br>after 3: The content is unchanged.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/docker/test_credential_error_identity.py`).<br>By hand only: the real download with this file. | | |
| TC-0906 | **Cancel the download**<br>You need: internet, and the image is not on the machine yet. Otherwise uninstall first (TC-0911), then run `docker rmi` with the name from `docker images`.<br>1. Widen the window and press "Show details".<br>2. Press "Install" and, once the download runs, "Cancel".<br>3. Press "Check system".<br>4. Press "Install" again. | after 2: In red it says "Cancelled. Nothing is running now; …", the bar is gone, and "Install" can be pressed again.<br>after 3: One line starts with "last operation: install ended cancelled".<br>after 4: The installation runs through to "Adaptive Learner is ready."<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_operation_end_states.py`).<br>By hand only: cancelling a real download. | | |
| TC-0907 | **Cancel an update**<br>You need: the running app in the previous version, installed with the launcher of the previous release, plus the new launcher.<br>1. Start the new launcher, widen the window and press "Show details".<br>2. Press "Update" and, once "Pulling" appears, "Cancel".<br>3. Press "Start", then "About…".<br>4. Press "Update", then "About…". | after 2: In red it says "Update cancelled - the app is STOPPED now, …", and the top reads "Adaptive Learner is installed but stopped."<br>after 3: The app runs, and "About…" names the previous version.<br>after 4: The app runs, and "About…" names the new version. Your progress is still there.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_operation_end_states.py`).<br>By hand only: the change between two real versions. | | |

### TS-0014 Port

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0088 | **Port sign and invalid port**<br>You need: the installed, running app (TC-0056).<br>1. Look at the sign next to the port.<br>2. Enter `80` as the port and press "Apply port". | after 1: The sign is green.<br>after 2: In the launcher's language it says "Port must be between 1024 and 65535." The app keeps running on the old port.<br>Automated: no test yet.<br>By hand only: the colour of the sign. | | |

### TS-0015 Port migration: data retention (#2069)

> TC-0091 and TC-0093 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0087 | **Change the port, progress stays ([#2069](https://github.com/astrapi69/adaptive-learner/issues/2069))**<br>You need: the installed, running app, and port `9000` free.<br>1. Press "Open in browser" and create a project in the app.<br>2. In the launcher enter `9000` as the port and press "Apply port".<br>3. Press "Open in browser".<br>4. Open `http://localhost:8501` in the browser. | after 2: After the restart the top reads "Adaptive Learner is running on port 9000."<br>after 3: The address is `http://localhost:9000`, and the project is there.<br>after 4: There is no app here any more.<br>Automated: `frontend/src/pages/onboarding/Landing.test.tsx` (the app recognises the progress on the server); no test here covers the port change in the launcher.<br>By hand only: the port change with real data. | | |
| TC-0090 | Browser storage mode (Settings > Data > storage mode): populate data, change the port, reopen | empty app with the "Used Adaptive Learner before on a different port?" hint on the welcome screen (data NOT deleted, just tied to the old origin) | | |
| TC-0092 | Recovery (browser mode): back to the old port → Settings > Data > Export backup (`.alb`) → new port → "Restore from backup" | sets, progress, exercises, settings all restored | | |

### TS-0016 States and window

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0058 | **Stop and start again**<br>You need: the installed, running app (TC-0056).<br>1. Press "Stop" and wait (about 10 seconds).<br>2. Press "Start".<br>3. Press "Open in browser". | after 1: There is no "Cancel" button while it stops. Afterwards the top reads "Adaptive Learner is installed but stopped."; "Start" and "Uninstall" can be pressed, "Stop" and "Open in browser" are grey.<br>after 2: The top reads "Adaptive Learner is running on port …"; now "Install" and "Start" are grey.<br>after 3: The app opens with your earlier progress.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_gui_window.py`, `tests/docker/test_lifecycle.py`).<br>By hand only: the sequence with the real app. | | |
| TC-0057 | **Start the launcher a second time**<br>You need: the launcher is open.<br>1. Put another window in front of it.<br>2. Start the launcher again. | after 2: No second window opens. The existing one comes to the front.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_gui_window.py`).<br>By hand only: whether your desktop brings the window to the front. | | |
| TC-0097 | **All buttons are visible**<br>You need: the window in its initial size. If it was resized before: close the launcher, open the file with `window_geometry` in `~/.adaptive-learner` and delete that line.<br>1. Start the launcher and read the lower row of buttons. | after 1: Without enlarging the window, all nine buttons can be read in full: "Clean up", "App logs", "In background", "About…", "Check system", "Copy diagnosis", "Copy support bundle", "Show details", "Update".<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_gui_window.py`, with another configuration).<br>By hand only: the font of your own system. | | |
| TC-0054 | **Read the log, resize the window**<br>You need: the installed, running app (TC-0056).<br>1. Widen the window, press "Show details" and "Check system".<br>2. Make the window narrower and wider again.<br>3. Press "Hide details". | after 1: The lines of the check appear in the log.<br>after 2: Long lines wrap, nothing is cut off.<br>after 3: The log is gone, the button reads "Show details" again.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/test_gui_window.py`).<br>By hand only: how readable it is. | | |

### TS-0017 Uninstall

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0911 | **Uninstall, progress stays ([#2154](https://github.com/astrapi69/adaptive-learner/issues/2154))**<br>You need: the installed, running app with a project in it.<br>1. Widen the window, press "Show details" and then "Uninstall".<br>2. Answer the question with yes.<br>3. Run `docker ps -a` and `docker volume ls` in a terminal.<br>4. Press "Install" and then "Open in browser". | after 1: The question reads "Do you want to uninstall Adaptive Learner? Your data is preserved."<br>after 2: The log names every step with a ✓. The last line is "Uninstall complete. Your data is preserved.", and the top reads "Adaptive Learner is not installed." There is no "Cancel" button meanwhile.<br>after 3: The container `adaptive-learner` is gone, the volume `adaptive-learner_adaptive-learner-data` is still there.<br>after 4: The project is back.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (`tests/docker/test_lifecycle.py`).<br>By hand only: that real data survives uninstalling. | | |

### TS-0018 Cleanup

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0102 | **Cleaning up deletes no progress ([#4375](https://github.com/astrapi69/adaptive-learner/issues/4375))**<br>You need: Linux, the installed app and a launcher newer than 2.20.0. **Do not run this with 2.20.0 or older**: there the cleanup deletes the data of an installation from source.<br>1. Run `mkdir -p ~/.local/share/adaptive_learner && touch ~/.local/share/adaptive_learner/probe` in a terminal.<br>2. Look up the name of the app image with `docker images` and run `docker tag <that name> adaptive_learner_old:1`.<br>3. Restart the launcher, widen the window and press "Show details".<br>4. Press "Clean up now".<br>5. Run `ls ~/.local/share/adaptive_learner` and `docker images` in a terminal.<br>6. Run `rm ~/.local/share/adaptive_learner/probe`. | after 3: The launcher offers the cleanup by itself. The log names only `adaptive_learner_old:1`, no directory.<br>after 4: The log shows every step, the last line is "Cleanup complete: 1 artifact(s) removed, …".<br>after 5: `probe` is still there, `adaptive_learner_old` is gone, and the image of the app is still there.<br>Automated: `launcher/tests/test_launcher.py` (the real search and removal leave the directories alone).<br>By hand only: the sequence with real images. | | |

### TS-0011 Access to Docker (Ubuntu)

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0052 | **Docker without permission**<br>You need: Ubuntu with Docker running and a user who is not in the group `docker`: `sudo adduser qatest`, then log in as `qatest`.<br>1. Start the launcher. | after 1: The top reads "Docker is running, but your user lacks permission …", and the button "Set up Docker access…" is there. "Start Docker" is not offered.<br>Automated: `launcher/tests/test_launcher.py` (the refused access is recognised as a missing permission).<br>By hand only: the window under a real second user. | | |
| TC-0053 | **Set up Docker access**<br>You need: TC-0052 is done, the launcher is open as `qatest`.<br>1. Press "Set up Docker access…", answer the question with yes and enter an administrator's password.<br>2. Log out, log in as `qatest` again and start the launcher. | after 1: The question warns about root privileges first. Afterwards it says "Group 'docker' added. Now log out and back in …"<br>after 2: The top reads "Adaptive Learner is not installed.", and "Install" can be pressed.<br>Automated: no test here yet; the package `docker-app-launcher` checks it without a real Docker (a script in a container, without a window).<br>By hand only: the password prompt and the new login. | | |

### TS-0019 Windows

| TC | Step | Expected result | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0105 | **Open the launcher on Windows**<br>You need: Windows 10 or 11.<br>1. Download the `.exe` from the release page and double-click it. If Windows warns, choose "More info" and "Run anyway".<br>2. Leave the window alone for two minutes. | after 1: One single window "Adaptive Learner" opens, not a series of dialogs.<br>after 2: The window is still there.<br>Automated: the Windows build starts the `.exe` with `--version` and checks its content; no test opens the window.<br>By hand only: the window and the warning from Windows. | | |
| TC-0107 | **Install and use it on Windows**<br>You need: Windows 10 or 11 with Docker Desktop running.<br>1. Run TC-0056.<br>2. Run TC-0087.<br>3. Run TC-0058.<br>4. Run TC-0911. | after 1 to 4: Everything is as described there.<br>Automated: no test yet.<br>By hand only: Docker Desktop only runs on a real Windows. | | |

## 4. Known deviations in 2.20.0

In launcher 2.20.0 these points differ from the expected result. No need to
report them again while they are listed here:

- **TC-0097**: When the window opens, only three of the nine buttons fit in full.
- **TC-0088**: The sign next to the port is red while the app runs, and the
  message about an invalid port is always in English.
- **TC-0907**: After the cancel, "Start" downloads the new version after all,
  although the message promises the previous one.
- **TC-0102**: The cleanup deletes the data of an installation from source
  (#4375, fixed from the next release on).
- The log starts with "Adaptive Learner is being set up..." also when stopping,
  changing the port and uninstalling.

## 5. Report results

- Every case: OK or BUG, for a BUG with a picture, the system and the step.
- "Copy diagnosis" belongs into every bug report.
