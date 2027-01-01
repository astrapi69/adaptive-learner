# Manual Test Plan - Adaptive Learner

This is how to check the app by hand. The plan has seven modules, each a file of
its own with numbered test cases. Start with PRIO 1 and work through a module
from top to bottom, because many older test cases build on the one before.

First time here? Read the next section first. You need no knowledge of the app.

## Before the first test case

### 1. Open the app

| What you check | Address |
|----------------|---------|
| The state before the next version (the normal case) | [Preview](https://astrapi69.github.io/adaptive-learner-content-test/) |
| The published app | [Live app](https://astrapi69.github.io/adaptive-learner/) |
| The app with a server of its own | The [launcher](../help/en/install/launcher.md) opens it, otherwise `http://localhost:8501` |

Preview and live app run entirely in the browser. The test cases call that
"browser mode" or "Dexie". With a server of its own, the data is in a database on
the computer, which is called "server mode" or "API". If a test case asks for
both, run it twice. If it names none, the preview is enough.

> **For testing, open preview and live app only in a private window** (Chrome
> calls it Incognito). Both use the same storage in the browser: what you change
> or delete in the preview is changed or deleted in the live app too. So never
> clear the website data of `astrapi69.github.io` in your normal window, or your
> own learning progress is gone.

- Everything from a private window is gone once you close all private windows.
  Finish a test case before you close them.
- If a test case asks you to clear the browser data ("Clear site data"), close
  all private windows instead and open a new one.
- If the app saves nothing in the private window, use a separate browser profile
  or another device.
- Some test cases need the app on the home screen of the phone. That does not
  work from a private window. First create a backup in the app you learn with:
  "Settings" > "Data" > "Create Backup".

### 2. Set it up once

The app is empty in every new private window. This is how you set it up:

1. Choose "English" and press "Start your learning journey".
2. Enter `Test` at "Your name" and at "Topic", then press "Create project and
   start assessment".
3. Press "Jump right in". The "Dashboard" appears.

Notes that open in between, for example about game mode or an AI provider, are not
part of the test case. Close them with the X or with "Later".

### 3. Find your way

- "Content" > "Import" means: press "Content" first, then "Import".
- The menu with "Dashboard", "Content", "Progress" and "Settings" stands in the
  top bar on a computer. In a narrow window and on a phone, the button with the
  three lines at the top left opens it.
- "Content" has four areas: "Discover", "My content", "Import" and "Create".
- Your own lessons stand under "Content" > "Import" in the list "My Lessons". The
  list only appears once there is a lesson of your own.
- On a phone the buttons under "Import" show pictures only: an arrow up for
  "Import Lesson", a table for "Import table", an open package for "Import Anki
  deck", a speech bubble for "Import Chat", a stack for "Anki export", a map for
  "Learning Path". In the list "My Lessons" the buttons have names on a phone
  too.
- In "Settings" the list of areas stands on the left. On a phone the button
  "Settings navigation" opens it. Backups and connected content repositories are
  under "Data", the AI providers under "AI".
- The two buttons under "Backup and export" show pictures only on a phone too: an
  arrow down for "Create Backup", an arrow up for "Restore from Backup".

### 4. Get the test files

If a test case needs a file, it is linked there. The link opens it on GitHub; you
need no account for that.

- On a computer: press the button with the arrow pointing down at the top right
  of the content ("Download raw file").
- On a phone: press the three dots at the top right of the content, then
  "Download". If you only see text, scroll up first.

The file is then in the folder "Downloads", on an iPhone in the app "Files". The
yellow note above a CSV file ("No commas found") is harmless.

### 5. Read a test case and report the result

- "You need" names what to have ready. Numbered steps follow. Under "Expected
  result", "step 3" belongs to step 3.
- If everything is as described, the test case is OK. Otherwise it is a BUG: note
  the number of the test case and of the step, what you see instead, your device
  and your browser, and take a screenshot.
- Press the number in brackets behind the title: it opens the issue on GitHub.
  Write the result there as a comment, with several numbers into the first one.
  You need a free account for that. In older test cases the number is no link:
  open the [list of all
  issues](https://github.com/astrapi69/adaptive-learner/issues?q=is%3Aissue) and
  search for it there.
- If a test case has no number in brackets, only report a BUG: open a [new
  issue](https://github.com/astrapi69/adaptive-learner/issues/new) for it and
  name the number of the test case.
- "Automated" names the test that already checks the same without a person.
  "Manual only" names what only a person can check. If time is short, start with
  that.
- Older test cases are still described more briefly and do not name their test.
  Run them completely.

## The modules

| PRIO | Module | Content |
|------|--------|---------|
| 1 | [Backup acceptance test](backup/testplan-backup-acceptance-en.md) | Launch gate, restore, merge/reset, version check |
| 2 | [Launcher (desktop)](launcher/testplan-launcher-desktop-en.md) | Basics, port, port migration, states, uninstall, cleanup, Windows |
| 3 | [Content quality](content/testplan-content-quality-en.md) | Native speaker sample: translations, terminology, AI error correction |
| 4 | [Exercise types and game mode](ux/testplan-ux-learning-exercises-games-en.md) | Exercise types, test mode, learning modes, game mode (mascot, sounds, tension, arcade, tickets, bonus lessons, juice) |
| 4 | [Settings and creating lessons](ux/testplan-ux-learning-settings-create-en.md) | Settings tabs, area bar and deep link, summary, correction round, Create-Lesson wizard, exercise editor with preview, card image upload, lesson player, diagnosis probe, AI check, plugins |
| 4 | [Content and dashboard](ux/testplan-ux-learning-content-hub-en.md) | Content Hub, Discover, Dashboard, Diagnosis & Support, update protection, decommissioning, restore, download visibility, deletion, social sharing, table import, sending, statistics |
| 4 | [Devices, server and AI](devices/testplan-ux-learning-devices-server-en.md) | iPhone, Android, desktop PWA, themes, server mode, landing page, legal texts, docs site, selective data export, avatar gallery, runner shell (repeat/shuffle/endless/adaptive/repeat errors), AI features |

The related issues stand at the start of each module.

## Numbers of the test cases

Every test case has a fixed number (`TC-XXXX`), and so does every group of test
cases (`TS-XXXX`). A number never changes and is never used again, so you can cite
it in issues and comments. The numbers live in the modules, not here. New ones
come from `python3 scripts/testplan_ids.py --assign`, never by hand.

How a test case is written stands in the
[template](templates/testplan-template.md) (in German).

## Cases checked by a test

If a number is missing in a module, a test checks that case already. [Cases
checked by a test](automated/testplan-automated-cases-en.md) says which one.
There is nothing for you to do there.

## Automated tests

They run in CI and with `make test`. What they cover and how to start them is in
[Testing](../developer/testing.md).
