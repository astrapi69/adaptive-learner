# Testplan: Learning — Devices, Themes, Server, Avatar, Runner Shell, AI — PRIO 4

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 4 (internally contains PRIO 5–11 for device-specific and optional sections)
- **Issues**: #3377, #3806, #3436, #3812, #3840, #1896, #2693, #1765, #1769, #2512, #2320-#2324, #1569, #1928, #2666, #3760, #3805, #3765, #3782, #1357, #1873, #2266, #2409, #3113, #3807, #3139, #3878, #3802, #3843, #3854, #3858, #2840, #2848, #2862, #2850, #3170, #3169, #3499, #3196, #3224, #2761, #2039, #2050, #2061, #2064, #2172, #2173, #2210, #2212, #2367, #2573, #3244, #3803, #4169, #4170, #4137
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | iPhone (iOS PWA/standalone), Android, Desktop (Windows/macOS/Linux) |
| Version | Current `develop` or latest release |
| AI key | For PRIO 5 AI features: real API key (Anthropic, OpenAI, Gemini, Perplexity) |
| Server mode | Cases with "your own server": the app through the current launcher |
| Content | Sets with errors for adaptive/endless/shuffle mode, sets with extension exercises |

## 2. Setup Before the First Test Case

1. Open the app.
2. For AI tests: configure AI key in Settings → AI.
3. For runner shell tests: downloaded sets with errors and extension exercises available.
4. For device-specific tests: corresponding device (iPhone, Android, Desktop).

## 3. Test Cases

### TS-0099 PRIO 5: AI Features (requires real API key)

> TC-0732 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0727 | Provider table: enter key → "Test" → "Connection ok" | | | |
| TC-0728 | "Generate exercises" on theory-only: AI returns a result | | | |
| TC-0729 | **Generate exercises for lessons without exercises ([#1896](https://github.com/astrapi69/adaptive-learner/issues/1896))**<br>You need: your own AI key and the file [`theory-only-batch.lesson.json`](../../../e2e/fixtures/theory-only-batch.lesson.json). The call costs a few cents at the AI provider.<br>1. Under "Settings" > "AI", press "Add key" at the provider and save the key.<br>2. Open "Content" > "Import" > "Import Lesson", choose the file and press "Import", then "Close".<br>3. Under "My Lessons", press "Generate for all lessons" at "E2E Batch Theory Only" and confirm.<br>4. Press "Play" and play the lesson to the end. | after 3: A window first names the number of lessons and the approximate tokens. Afterwards you read how many exercises were made.<br>after 4: The questions fit the text of the lesson, the answers counted as right are right, and at least two different kinds of exercises appear.<br>Automated: `frontend/src/components/content/quality/GenerateSetExercisesButton.test.tsx` (button, question and result with a simulated AI).<br>By hand only: whether the exercises of a real AI are good. | | |
| TC-0730 | **Continue an imported chat**<br>You need: your own AI key (see TC-0729, step 1).<br>1. Open "Content" > "Import" and paste under "Quick Analysis": `User: I am learning the names of the planets. Which one is the largest?`, on a new line `Assistant: Jupiter is the largest planet.`<br>2. Press "Analyze" and wait for the analysis.<br>3. Press "Continue session" or "Start session".<br>4. Write `What did we talk about?` and send it. | after 2: The "Topic" has to do with planets.<br>after 4: The answer names the planets or Jupiter. If the AI asks what this is about, it does not know the chat: BUG.<br>Automated: `e2e/smoke/conversation-import.spec.ts` (import and analysis with a simulated AI).<br>By hand only: whether a real AI knows the context. | | |
| TC-0731 | Tutor chat (assistant-ui, #1126): type → send (or Enter), the reply streams in; the 7-step cycle progress advances; read-aloud + dictation work; resuming a regular session shows the prior conversation | | | |
| TC-0927 | Tutor chat on a connection failure (#3377, API mode): stop the backend (or go offline) while a reply streams → under the reply it says "The reply could not be loaded." with "Try again", plus an error toast; start the backend again, "Try again" → the reply arrives and the notice disappears. Cancelling a running reply yourself shows NO error. Resume a regular session with the backend stopped → instead of the welcome it says "The earlier conversation could not be loaded. Nothing was deleted." with "Try again"; once the backend runs, the click loads the history | | | |
| TC-0984 | Reload an imported session, reopen it via "Continue session" and open the session URL in a second tab (#3806): each time the stored conversation is there (the AI's first question, no user bubble before it), and the AI does not ask again. The developer tools (network) show no new chat request: in the browser version no POST to the AI provider (e.g. api.anthropic.com/v1/messages), in the desktop app no POST .../message/stream. A new tab may still load the model list with a GET; that is not a chat request | | | |
| TC-0950 | Auto-loop in the browser version (#3436): in the Pages build (Dexie) take a session to step 7; below the chat a notice with a monitor icon appears: in the desktop app a new cycle starts automatically after that, the browser version cannot do it yet. No notice before step 7; in the desktop app no notice at step 7, the new cycle starts there | | | |
| TC-0733 | **Have a lesson checked by the AI ([#3840](https://github.com/astrapi69/adaptive-learner/issues/3840))**<br>You need: your own AI key (see TC-0729, step 1) and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. In an editor on your computer replace the line `three;drei` with `three;vier` in the file and save it.<br>2. Open "Content" > "Import" > "Import table" and import the file.<br>3. Under "My Lessons", press "Check with AI" at the new set and start the check. | after 3: First you read the number of cards and the approximate cost. Afterwards the report names the wrong card under "Problem" with a "Suggestion", and "Checked with" with the name of the provider and the model.<br>Automated: `frontend/src/components/content/quality/AiValidationDialog.test.tsx` (the report with a simulated AI).<br>By hand only: whether a real AI finds the mistake. | | |
| TC-0734 | No button without a key leads to an error toast (disabled + tooltip) | | | |
| TC-0985 | Privacy note before sending (#3812, #3840): the note below the cost estimate of the AI content check (`ai-validation-privacy`) and the one in the quality step when sharing (`content-ai-privacy`) name what is sent: the AI content check the set's cards (identifier, front, back, notes, as a complete list), the review when sharing the lessons to be shared (among other things cards, texts and exercises), both also the set's source language, target language and level, but neither profile nor learning progress; and that the provider also receives, among other things, the IP address and the API key (in every UI language with "among other things" or its equivalent, never as a complete list); the sharing note names the provider in both sentences as the settings do (e.g. "Anthropic Claude"), in every UI language, never by its internal id ("anthropic") and never as `{provider}`; the "Privacy policy" link opens the docs site's privacy policy in the UI language in a new tab (German without a prefix, English under `.../docs/en/legal/privacy/`) | | | |

### TS-0100 Batch Generation "Exercises for All Lessons" (#1896)

> TC-0735 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0736 | A set with at least ONE lesson without exercises: button active, cost confirm → progress → result toast as before | | | |
| TC-0737 | After a successful full run: the button turns disabled without a reload | | | |

### TS-0101 "Ask AI" Button in Lessons (#2693)

> TC-0741 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0738 | Shown by default: the "Ask AI" button appears under every theory block and exercise, even without an AI key (then greyed-out with a BYOK hint popover instead of being hidden) | | | |
| TC-0739 | Settings → Learning → Interaction → turn off "Show 'Ask AI' button": the button disappears in the running lesson (theory and exercises), no reload needed | | | |
| TC-0740 | Turn the toggle back on: the button reappears immediately | | | |

### TS-0102 AI Key Vault Import (#1765 / #1769)

> TC-0742 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0743 | Import via "Choose file" OR paste the raw envelope JSON into the textarea; passphrase always required | | | |
| TC-0744 | Malformed/incomplete JSON → inline error (aria-live), Import stays disabled | | | |
| TC-0745 | After a successful import (file OR paste): switching to Settings → AI shows the key IMMEDIATELY, without a reload (#1769) | | | |
| TC-0746 | Passphrase masked with a reveal toggle; key/passphrase never logged | | | |

### TS-0103 Cross-App Vault Import (Topos → Adaptive Learner) (#2512)

> TC-0749, TC-0750 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0747 | An .alk file exported from Topos (format "topos-ai-keys") imports without a "foreign file" rejection; the FILE's passphrase is asked | | | |
| TC-0748 | The Topos key stored under "google" lands on the "Gemini" provider after the import (Settings → AI shows it there) | | | |

### TS-0104 Perplexity Provider (OpenAI-compatible, server mode only) (#2512)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0751 | Settings → AI: "Perplexity" appears in the provider selection (after Gemini) | | | |
| TC-0752 | Server mode (make dev): store a pplx- key, the model picker shows the static sonar list (sonar, sonar-pro, sonar-reasoning) | | | |
| TC-0753 | Server mode: a session message with Perplexity active returns a response (model sonar-pro as the default) | | | |
| TC-0754 | Browser mode (Dexie/PWA): Perplexity is visible but marked "desktop only" (no dead menu item, no CORS error) | | | |

### TS-0105 PRIO 6: Themes

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0755 | **Look at all twelve themes**<br>You need: the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv), imported through "Content" > "Import" > "Import table".<br>1. Open "Settings" > "General" and choose the first one under "Theme".<br>2. Look at "Dashboard" and "Content".<br>3. Open the imported lesson, answer one exercise right and one wrong.<br>4. Repeat steps 1 to 3 with every other theme. | after 2 and 3: Every text is easy to read, every button looks like a button, and right and wrong can be told apart at a glance. Nothing is invisible because it has the colour of the background.<br>Automated: `frontend/src/styles/contrast.test.ts` (the contrasts of the colours in all twelve themes).<br>By hand only: whether it looks good. | | |
| TC-0759 | Buttons high-contrast on ALL themes? | | | |
| TC-0760 | Dropdowns: opaque background (not transparent)? | | | |
| TC-0761 | Share card: theme tokens correct? | | | |

### PRIO 7: Device-Specific (not scriptable)

#### TS-0106 iPhone Safari

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0762 | **[MOBILE] Put the app on the home screen**<br>You need: an iPhone. If you already have learning data of your own there, create a backup first.<br>1. Open the [preview](https://astrapi69.github.io/adaptive-learner-content-test/) in Safari, tap the share sign (a square with an arrow pointing up), choose "Add to Home Screen" and tap "Add".<br>2. Look at the icon on the home screen and tap it.<br>3. Open "Content". | after 2: The icon shows the picture of the app, not a photo of the page or a letter. The app opens without Safari's address bar.<br>after 3: There are sets under "Discover". No error message appears.<br>Automated: `frontend/src/pwa/pwa-manifest.test.ts` (name, icons and display mode).<br>By hand only: the icon on a real iPhone. | | |
| TC-0764 | Safe-area insets respected | | | |
| TC-0765 | Mobile nav = hamburger drawer (the bottom tab bar was removed in #1512); drawer links 44px, closes after navigation | | | |
| TC-0766 | **[MOBILE] Every tap hits its target ([#1569](https://github.com/astrapi69/adaptive-learner/issues/1569))**<br>You need: an iPhone and the files [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv) and [`multiple-choice-device-check.lesson.json`](../../../e2e/fixtures/multiple-choice-device-check.lesson.json), imported under "Content" > "Import".<br>1. Open the lesson from the table and go on to an exercise with an input field.<br>2. Tap the field, write `test`, close the keyboard and tap the field again.<br>3. Open the second lesson and, in an exercise with several answers, tap each answer once. | after 2: Both times the cursor blinks in the field and the keyboard opens.<br>after 3: The answer under your finger is always the one marked, never the one above or below.<br>If a tap misses: under "Settings" > "Diagnostics & Support" switch on the "Tap & viewport probe", repeat the mistake, then copy the protocol and write it into the issue.<br>Automated: `e2e/hit-test/hit-test-app.spec.ts` (the position of the targets in a browser on a computer).<br>By hand only: tapping on a real iPhone. | | |

#### TS-0107 Theory Reading Aloud on iOS: Long Text (#1928) – MANDATORY

> The iPhone cuts long speech off after about 15 seconds. That is why the app reads in short pieces.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0768 | **[MOBILE] Read a long text to the end ([#1928](https://github.com/astrapi69/adaptive-learner/issues/1928))**<br>You need: an iPhone and the set "French A2 - Elementary" ("Content" > "Discover" > "Download").<br>1. Open "Learning Path", tap "All sets" and the set, then the lesson "Review and text production".<br>2. Switch the sound on, tap "Read aloud" at the text and read along to the end. Do the same with the next text.<br>3. Tap "Read aloud" again, after a few words tap "Pause" in the player and then "Play". | after 2: Every paragraph is read. The voice does not stop after about 15 seconds, and there is no audible gap in the middle of a sentence.<br>after 3: After "Play" the reading goes on. On the iPhone it may start from the beginning, this is no fault.<br>Automated: `frontend/src/lib/voice/speech-synthesis.test.ts` (the text is split into pieces).<br>By hand only: the voice of a real iPhone. | | |
| TC-0769 | On a multi-step theory block the lesson auto-advances to the next step while reading (chunking must not distort the position in the text) | | | |

#### TS-0108 Reading Aloud Continues When Screen Turns Off Automatically (#2666) – MANDATORY

> When the screen goes off on a phone, the voice falls silent too. That is why the app asks the phone to keep the screen on during a lesson.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0772 | **[MOBILE] The screen stays on while reading aloud ([#2666](https://github.com/astrapi69/adaptive-learner/issues/2666))**<br>Run this case once on an iPhone in Safari and once on an Android phone in Chrome.<br>You need: the set "French A2 - Elementary". Set the phone's auto-lock to 30 seconds: on the iPhone "Settings" > "Display & Brightness" > "Auto-Lock", on Android under "Display" > "Screen timeout".<br>1. Open "Learning Path", tap "All sets" and the set, then the lesson "Review and text production".<br>2. Tap "Read aloud" and put the phone down without touching it.<br>3. Tap "Read aloud" again and press the side button. | after 2: The screen stays on beyond the 30 seconds, and the voice reads to the end.<br>after 3: The screen goes off. That the voice falls silent is no fault.<br>Automated: `frontend/src/hooks/lesson/audio/useReadAloud.engine.test.ts` (the app asks to keep the screen on while reading aloud).<br>By hand only: the lock of a real phone. | | |
| TC-0920 | **[MOBILE] The screen stays on while reading silently ([#3358](https://github.com/astrapi69/adaptive-learner/issues/3358))**<br>You need: a downloaded set. Set the phone's auto-lock to 30 seconds: on the iPhone "Settings" > "Display & Brightness" > "Auto-Lock", on Android under "Display" > "Screen timeout".<br>1. Under "Settings" > "Learning" > "In the lesson", see whether "Keep the screen on in lessons" is on.<br>2. Open a lesson and leave the phone alone for a minute.<br>3. Play the lesson to the end and leave the phone alone again on the summary.<br>4. Switch "Keep the screen on in lessons" off and repeat step 2. | after 1: In a new private window it is on.<br>after 2: The screen stays on.<br>after 3 and 4: The screen goes off after about 30 seconds.<br>Automated: `frontend/src/hooks/system/useScreenWakeLock.test.ts` (the request to the phone and its end).<br>By hand only: the lock of a real phone. | | |
| TC-0922 | **[MOBILE] The screen stays on after switching apps ([#3358](https://github.com/astrapi69/adaptive-learner/issues/3358))**<br>You need: the same as for TC-0772.<br>1. Open "Learning Path", tap "All sets" and the set, then the lesson "Review and text production".<br>2. Tap "Read aloud", open another app, come back after five seconds.<br>3. If the reading has stopped, tap "Read aloud" again. Then leave the phone alone for a minute. | after 3: The screen stays on.<br>Automated: `frontend/src/hooks/lesson/audio/useReadAloud.engine.test.ts` (the app asks again after the switch).<br>By hand only: the switch on a real phone. | | |

#### TS-0132 Stop Reading Aloud for This Lesson (#3760)

> TC-0957 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> The X in the read-aloud player ends read-aloud for the current lesson. The
> saved "Auto read-aloud" setting is not touched; switching it off for good
> is done with the toggle in the lesson options only.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0956 | Open a lesson, turn on "Auto read-aloud" in the lesson options: the player appears at the bottom with an X on the right ("End read-aloud"), no separate stop button | | | |
| TC-0958 | "Next" to the following step: nothing is read, the player stays away | | | |
| TC-0961 | Open another lesson: it is read aloud automatically again, the toggle is on | | | |
| TC-0960 | Tap the X there again, then turn the toggle in the lesson options back on: the current step is read at once and the player reappears | | | |
| TC-0962 | Switch the toggle in the lesson options off and open another lesson: "Auto read-aloud" stays off | | | |

#### TS-0139 Reading Aloud Uses Device Voice (#3805)

> An online voice (in Chrome the "Google ..." voices) sends the text being read
> to its provider. With "Default (auto-pick)" the app takes a voice of the
> device whenever there is one for the language; a voice you choose yourself
> always applies. In the first moments after a page loads, a tap can still read
> with an online voice, because the device has not yet made its own voices
> available; the privacy policy says so too.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0995 | **Reading aloud uses a voice of the device ([#3805](https://github.com/astrapi69/adaptive-learner/issues/3805))**<br>A voice called "Google …" sends the text to Google. The app must not take it on its own.<br>You need: Chrome on Windows or macOS, a French voice in the operating system and the set "French A1 (for English speakers)".<br>1. Under "Settings" > "Learning" > "Reading aloud and dictation", briefly choose "Google français" at "Voice", open a lesson and press "Read aloud". Remember the sound.<br>2. Choose "Default (auto-pick)" as the "Voice" again and open the same lesson.<br>3. Press "Read aloud", then the R key, then the button "Read all" under "Options". | after 3: All three times another voice than in step 1 reads. To make sure, switch the Wi-Fi off: it reads without internet too.<br>Automated: `frontend/src/hooks/lesson/audio/useLessonAutoRead.voice.test.ts` (the R key, "Read all" and "Auto read-aloud" with simulated voices).<br>By hand only: the real voices of Chrome. | | |
| TC-0996 | **A voice of the device reads right after the start too ([#3805](https://github.com/astrapi69/adaptive-learner/issues/3805))**<br>You need: the same as for TC-0995, but a separate browser profile instead of a private window. "Voice" is set to "Default (auto-pick)".<br>1. In a lesson, switch on "Auto read-aloud" under "Options" and leave the lesson at the first text.<br>2. Close Chrome completely and open it again.<br>3. Open the same lesson under "Continue Learning" on the "Dashboard". | after 3: The text is read by itself, with the voice of the device and not with "Google français". Compare it with the sound from TC-0995, step 1.<br>Automated: `frontend/src/hooks/lesson/audio/useLessonAutoRead.voice.test.ts` (the app waits for the voices of the device).<br>By hand only: the real start of Chrome. | | |
| TC-0997 | Pick "Google Deutsch" in the list: button, R key and "Read all" read with "Google Deutsch" (your own choice applies, also for an online voice) | | | |
| TC-0998 | **Without a voice of the device the online voice reads ([#3805](https://github.com/astrapi69/adaptive-learner/issues/3805))**<br>You need: Chrome on Linux without speech output of its own, internet and the set "French A1 (for English speakers)".<br>1. Under "Settings" > "Learning" > "Reading aloud and dictation", look at the list at "Voice" and choose "Default (auto-pick)".<br>2. Open a lesson and press "Read aloud". | after 1: Next to "Default (auto-pick)" there are only voices called "Google …".<br>after 2: The text is read aloud.<br>Automated: `frontend/src/hooks/lesson/audio/useReadAloud.engine.test.ts` (the fallback with simulated voices).<br>By hand only: Chrome on Linux. | | |

#### TS-0145 Reading Aloud Without a Voice for the Language (#4169, #4170)

> The voice chosen in Settings reads only texts in its own language. When the
> device offers no voice for the language that would be read, "Read all" and
> the read-aloud buttons are greyed out; their tooltip and the notice in the
> read-aloud bar give the reason.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1042 | **An English voice does not read French ([#4169](https://github.com/astrapi69/adaptive-learner/issues/4169))**<br>You need: a device with an English and a French voice and the set "French A1 (for English speakers)".<br>1. Under "Settings" > "Learning" > "Reading aloud and dictation", choose an English voice at "Voice".<br>2. Open a lesson and press "Read aloud". | after 2: A French voice reads. If the French words sound as if an English speaker spelled them out, it is a BUG.<br>Automated: `frontend/src/lib/voice/speech-synthesis.test.ts` (the choice with simulated voices).<br>By hand only: the sound of real voices. | | |
| TC-1043 | Open a lesson in a language the device has no voice for (for example Greek on Windows without the Greek language pack): the theory step's read-aloud button, the read-aloud buttons in the exercises and "Read all" are greyed out, their tooltip says "No voice available for el", and the notice in the read-aloud bar is there before the first read | | | |

#### TS-0133 "Install as App" Hint as Card on Dashboard (#3765)

> On an iPhone in Safari (not opened from the home screen) the hint appears as
> a dismissable card at the top of the dashboard, no longer as a bar fixed at
> the bottom of the screen.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0964 | Fresh profile on the iPhone in Safari: the start page, onboarding and assessment show no install hint; "Next question" and "Continue later" can be tapped directly | | | |
| TC-0965 | On the dashboard the "Install as an app" card sits at the top in the page flow and scrolls with it; "Learning Path" and "Create a lesson" stay tappable | | | |
| TC-0966 | Content (the last "Download") and Settings > Learning ("Reset progress") can be tapped down to the end of the page | | | |
| TC-0967 | Dismiss the card: it does not come back after a reload; the instructions in Settings stay available | | | |

#### TS-0134 Banner "Add to Home Screen" as Card on Dashboard (#3782)

> TC-0968, TC-0970 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> In Chrome on Android or on the desktop (not installed) the banner appears as
> a card at the top of the dashboard, no longer as a bar fixed at the bottom of
> every page.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0969 | On the dashboard the "Add to home screen" card sits at the top in the page flow, also when the app only got there later; "Learning Path" and "Create a lesson" stay tappable | | | |

#### TS-0109 App Update as Installed iOS PWA (#1357 / #1873) – MANDATORY

> The only path no test covers: on iOS/WKWebView a new service worker often does NOT activate via skipWaiting + Reload, but only after fully closing and reopening the app.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0779 | **[MOBILE] An update reaches the installed app ([#1357](https://github.com/astrapi69/adaptive-learner/issues/1357))**<br>You need: an iPhone with the app on the home screen (TC-0762) and time until the next change to the preview, often only a few hours.<br>1. In the app open "Settings" > "About" and note the "Build".<br>2. Go to the home screen without closing the app.<br>3. As soon as there is a new preview, bring the app back to the front. If no notice comes within a minute, tap "Check for updates" under "About".<br>4. Tap "Update".<br>5. Close the app completely, open it again and look at the "Build". | after 3: "A new version is available." with "Update" and "Later", and "If nothing changes, close the app and reopen it."<br>after 4: The notice disappears.<br>after 5: The "Build" is another one than in step 1, your learning progress is still there, and the notice does not come back.<br>Automated: `e2e/manual-automation/pwa-update-banner.spec.ts` (the notice on a computer).<br>By hand only: whether a real iPhone loads the new version. | | |
| TC-0780 | The banner ALSO shows the hint "close the app and reopen it" - this hint must never be missing on iOS standalone | | | |
| TC-0781 | Tap "Update": the banner disappears and does NOT come back after a reload (accept suppression) | | | |
| TC-0783 | On a NON-iOS device (Android/desktop) run the same flow: the restart hint must NOT appear there | | | |

#### TS-0110 "What's New" Hint Window Remains Closable (#2266)

> TC-0787 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> The desktop/API-mode update banner's "What's new" modal
> (`DesktopUpdateHost`) must never trap the user, however tall the release
> and installation notes are. Viewport height is most critical on a short
> window, so verify the iOS-standalone / phone-portrait shape explicitly.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0784 | In API/desktop mode with an update available, open the banner's "What's new?" - the modal appears with a title, a scrollable body, and an always-visible X in the header | | | |
| TC-0785 | Long release notes: the body scrolls; the header X and the footer "Close" button stay reachable (the notes never push the actions off screen) | | | |
| TC-0786 | Close it four ways, each works: the header X, the footer "Close" button, the Escape key, and a click on the backdrop outside the card | | | |
| TC-0788 | **Close "What's new?" in a low window ([#2266](https://github.com/astrapi69/adaptive-learner/issues/2266))**<br>You need: an app with its own server that is older than the latest release.<br>1. Open the app and press "What's new?" in the notice "New version … available".<br>2. Make the browser window so low that only a few lines of the text are visible, and scroll to the very bottom.<br>3. Press the X at the top.<br>4. Open "What's new?" again and press Escape. | after 2: The title and the X stay at the top, only the text moves. At the bottom come "Release page" and "Close".<br>after 3 and 4: The window closes each time, and the app can be used again.<br>Automated: `frontend/src/components/pwa/DesktopUpdateHost.test.tsx` (every way to close the window).<br>By hand only: the low window with real, long notes. | | |
| TC-0789 | Keyboard/SR: focus moves into the modal on open, Tab stays inside it, and focus returns to the "What's new?" button on close (no axe regression) | | | |

### TS-0111 Android Chrome

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0790 | **[MOBILE] Install the app on Android ([#3782](https://github.com/astrapi69/adaptive-learner/issues/3782))**<br>You need: an Android phone with Chrome on which the app is not installed yet.<br>1. Open the [preview](https://astrapi69.github.io/adaptive-learner-content-test/), set it up and go to the "Dashboard".<br>2. On the card "Add to home screen", tap "Install" and confirm.<br>3. Look at the icon on the home screen and tap it.<br>4. Open "Content" and download a set.<br>5. In the installed app, open "Settings" > "General" and look at the section "Install app". | after 2: Android itself asks whether to install the app.<br>after 3: The picture in the icon is not cut off. The app opens without an address bar.<br>after 4: The set is under "My content", without an error message.<br>after 5: The button reads "Already installed".<br>Automated: `frontend/src/components/pwa/InstallPrompt.test.tsx` (the card and its buttons); `e2e/visual/touch-surfaces.spec.ts` (card and section before the installation, as an image).<br>By hand only: icon and installation on a real phone, and the section in the installed app (no test opens the app in a window of its own). | | |

### TS-0112 Desktop PWA

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0792 | **Install the app on a computer ([#3782](https://github.com/astrapi69/adaptive-learner/issues/3782))**<br>You need: Chrome or Edge on a computer in a separate browser profile. It does not work in a private window.<br>1. Open the [preview](https://astrapi69.github.io/adaptive-learner-content-test/), set it up and go to the "Dashboard".<br>2. On the card "Add to home screen", press "Install" and confirm.<br>3. Close the browser and start the app from its icon.<br>4. Open "Content" and download a set.<br>5. In the installed app, open "Settings" > "General" and look at the section "Install app". | after 2: The browser itself asks whether to install the app.<br>after 3: The app has a window of its own without an address bar.<br>after 4: The set is under "My content", without an error message.<br>after 5: The button reads "Already installed".<br>Automated: `frontend/src/components/pwa/InstallPrompt.test.tsx` (the card, its buttons and that it stays away for seven days after "Not now").<br>By hand only: the real installation, and the section in the installed app (no test opens the app in a window of its own). | | |

### TS-0113 PRIO 8: Server Mode (via Launcher)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0794 | **Download a set with your own server**<br>You need: the app with its own server.<br>1. Open "Content" > "Discover" and press "Download" at "French A1 (for English speakers)".<br>2. Open "My content".<br>3. Stop the app in the launcher and start it again, then open "My content" once more.<br>4. Open "Learning Path", press "All sets" and the set, then the first lesson. | after 2 and 3: The set is under "Downloaded sets" without you reloading the page.<br>after 4: The lesson opens.<br>Automated: `backend/tests/test_content_loader_routes.py` (the download on the server).<br>By hand only: the whole way in the installed app. | | |
| TC-0795 | Backup import: no HTTP 413 | | | |
| TC-0796 | Play a lesson: no workbox errors in the console | | | |

### TS-0114 PRIO 9: Landing Page (static, #2409)

> The landing page at `/start/` (DE) and `/start/en/` (EN) is real static
> HTML in the Pages artifact - no React, no client-side loading. It carries
> no numbers that could go stale, on purpose.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0798 | `astrapi69.github.io/adaptive-learner/start/en/` loads; the core sentence "An app that adapts to you, not the other way around." is visible as the heading. | | | |
| TC-0799 | "Open the app in your browser" leads into the app; "Download the launcher" leads to the release page. | | | |
| TC-0800 | Language switch: "Deutsch" (top right on the EN page) leads to `/start/`, and "English" there leads back. | | | |
| TC-0801 | The bottom links (Documentation, Repository, Learning content) work. | | | |
| TC-0802 | Footer (#3113): "Legal notice" leads to `astrapi69.github.io/adaptive-learner/docs/en/legal/imprint/`, "Privacy policy" to `astrapi69.github.io/adaptive-learner/docs/en/legal/privacy/`; on `/start/` they read "Impressum" / "Datenschutz" and lead to `astrapi69.github.io/adaptive-learner/docs/legal/…`. | | | |
| TC-0803 | Dark system theme: the page follows (prefers-color-scheme), text stays readable. | | | |
| TC-0804 | Mobile (narrow window): single column, no horizontal scrolling | | | |

#### TS-0115 Legal Texts Reachable in App (#3113)

> Legal notice and privacy policy live as help pages on the docs site
> (`astrapi69.github.io/adaptive-learner/docs/legal/imprint/`, `astrapi69.github.io/adaptive-learner/docs/legal/privacy/`; other languages under
> `astrapi69.github.io/adaptive-learner/docs/<lang>/legal/…`; UI languages without their own docs version (hi, id, ko) land on the English one).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0805 | App start page `/` (no signed-in learner): below "Read the documentation" the row "Legal notice · Privacy policy" (`landing-imprint-link`, `landing-privacy-link`); both open the docs page in a new tab, in the active UI language (German without prefix, English under `astrapi69.github.io/adaptive-learner/docs/en/`). | | | |
| TC-0806 | Settings → About → card "License & resources": two new rows "Legal notice" and "Privacy policy" (`about-imprint-link`, `about-privacy-link`), same targets, new tab. | | | |
| TC-0807 | **Read the legal notice and the privacy policy ([#3807](https://github.com/astrapi69/adaptive-learner/issues/3807))**<br>You need: only a browser. Check this case before every release that changes something about data or outside services.<br>1. Open the [legal notice](https://astrapi69.github.io/adaptive-learner/docs/en/legal/imprint/).<br>2. Open the [privacy policy](https://astrapi69.github.io/adaptive-learner/docs/en/legal/privacy/) and read "The short version".<br>3. Put the release notes of the last versions next to it and ask of every new feature: does it send data to anyone?<br>4. Switch the language at the top of the page and look at two other versions. | after 1: Name, address and email address are right.<br>after 2: The same details, and a date at the top. The German version uses the formal address.<br>after 3: Everything that sends data is in the policy, and nothing in it is out of date.<br>after 4: The same headings in the same order.<br>Automated: `backend/tests/test_verify_docs_privacy_promises.py` and `backend/tests/test_check_privacy_date.py` (promises about data and the date).<br>By hand only: whether the text is true. | | |
| TC-0808 | Share preview (e.g. in a messenger): title, description and image appear (the landing page's Open Graph data, not the app's). | | | |

#### TS-0137 Docs Site Loads Nothing from Third Parties (#3802)

> No page of the docs site loads anything on its own from a host other than
> `astrapi69.github.io`: no web font, no script, no image, no API call. Check
> on the published site after the release, with the browser's developer tools
> (Network, cache disabled).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0986 | Open `astrapi69.github.io/adaptive-learner/docs/`, the privacy policy, an English and a Japanese page, and run a search (e.g. "backup"): every request goes to `astrapi69.github.io`, none to `fonts.googleapis.com`, `fonts.gstatic.com`, `api.github.com` or `unpkg.com`. | | | |
| TC-0987 | Header: the link "astrapi69/adaptive-learner" with the GitHub icon is there and opens the repository on GitHub; version, stars and forks no longer appear. The pencil at the top right of a page opens its source file on GitHub. | | | |
| TC-0988 | Text and code use the device's system font (not Roboto); in a narrow window there is no horizontal scrolling and the navigation opens from the menu. | | | |
| TC-0999 | Search for a word (e.g. "backup") and open a result (#3843): the address bar shows the page without `?h=`, no request carries the search terms; the matched words are no longer highlighted on the page. | | | |

### TS-0138 Content loads nothing from other servers (#3803)

> TC-0989, TC-0993 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Preparation: import a lesson as `.json` through My content → "Import Lesson" whose `resources` carry an entry of type `youtube` with a `youtube.com/watch?v=` address and whose theory step contains an image `![Skizze](https://example.com/skizze.png)`. Keep the Network tab of the developer tools open.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0990 | Theory step: the image shows as a link with an image icon and the text "Skizze", not as an image; the network shows no request to `example.com` until the link is clicked (new tab). The same holds for an image in an explanation after an exercise and in an AI reply in the session chat | | | |
| TC-0991 | In the text editor (e.g. Rate this session → note) paste an image from a web page: it is not loaded, the network shows no request to the other server | | | |
| TC-0992 | Create lesson, hotspot exercise: under "Advanced: use an asset path" enter `https://example.com/karte.png`. Instead of the image and the drawing canvas a link with an image icon and the text "Stimulus image" appears; the network shows no request to `example.com` until the link is clicked. An uploaded image shows the canvas as before | | | |
| TC-0994 | **The published app does not block itself and starts without a network ([#3803](https://github.com/astrapi69/adaptive-learner/issues/3803))**<br>You need: Chrome on a computer in a separate browser profile, after a release.<br>1. Open the developer tools (F12), choose "Console" and load the [published app](https://astrapi69.github.io/adaptive-learner/).<br>2. Set the app up, download a set and play a lesson from it.<br>3. In the developer tools under "Network", choose "Offline" instead of "No throttling" and reload the page. | after 2: Everything loads, and there is no message with "Content Security Policy" in the console.<br>after 3: The app starts, and the downloaded lesson can be opened.<br>Automated: `e2e/dexie/external-hosts.spec.ts` (which outside addresses are allowed).<br>By hand only: the published page. | | |

### TS-0140 LAN sync carries no API keys (#3854)

> TC-1000 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Preparation: the desktop app on the local network with a stored Anthropic key; the browser version with a different stored Anthropic key, paired with the desktop app under Settings > Synchronisation. In the browser, keep the developer tools open on the Network tab.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-1001 | After the sync the AI in the browser still answers with the browser's key and the desktop app still with its own; Settings > AI shows each device's own key on both devices | | | |
| TC-1002 | Change the profile picture on both devices, then sync: the conflict dialog appears, neither version of the entry contains an `api_key_` field, and "Smart Merge (AI)" sends the AI provider no key (Network tab: the request to the provider) | | | |

### TS-0142 The Sync area says what works today (#3858)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-1012 | Desktop app (storage mode Server), Settings > Data > Sync: the description of the area ends with "in preparation"; "Generate pairing code" is disabled, above it stands the reason ("Pairing is in preparation: no device can redeem a pairing code yet."), the same text shows as the tooltip of the button; host and port cannot be changed; no QR code appears | | | |
| TC-1013 | Browser mode (GitHub Pages / Dexie), the same area: the heading "Sync" stays visible, below it reads "Sync is not available yet."; no pointer to the desktop app | | | |

### TS-0116 PRIO 10: Selective Data Export – Voice Recordings Category (#2840)

> TC-1039, TC-1040 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Settings > Data > "Export selected data".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0809 | The "Media" group with the "Speech recordings" category is visible, NOT checked by default (unlike Learning projects/Curricula/ Progress/Subjects, which are pre-selected) | | | |
| TC-0810 | Without checking it: the exported file contains NO `speech_recordings` rows, even when some exist | | | |
| TC-0811 | Checking it + export: the file contains the user's `speech_recordings` rows | | | |
| TC-1041 | Settings > Data > "Full backup" file and the "Create backup" file hold the same blocks: both contain `local_storage`, `plugin_settings` and `ai_validation_results` | | | |

### TS-0117 PRIO 11: Preset Avatar Gallery (#2848)

> Location: Settings > General > Profile, below the photo upload.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0812 | "Or pick a figure" row with 8 figures visible (Spark, Robot, Star, Cat, Owl, Ghost, Lightning, Heart), each with a speaking tooltip/screen-reader name | | | |
| TC-0813 | Tapping a figure: success toast, the preview above and the header avatar show the figure immediately (no reload) | | | |
| TC-0814 | The chosen figure is marked (ring); picking another moves the mark | | | |
| TC-0815 | Uploading a photo replaces the figure; afterwards NO figure is marked; picking a figure over a photo asks first (see the photo stash below) | | | |
| TC-0816 | "Remove" clears the avatar; the header falls back to the initials | | | |
| TC-0817 | Backup round-trip: pick a figure, export (`.alb`), wipe data, import - the figure is set again | | | |
| TC-0818 | Both storage modes (server + browser) behave identically | | | |

#### TS-0118 Photo Buffer on Figure Switch (#2862)

> TC-0819, TC-0822 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0820 | Confirm ("Use figure"): the figure is active and a "Restore photo" button appears below the gallery | | | |
| TC-0821 | "Restore photo": the photo is back (preview + header), the button disappears | | | |
| TC-0823 | Upload a NEW photo after picking a figure: the old stash is cleared (no restore button with a stale photo) | | | |
| TC-0824 | Backup round-trip: with a filled stash export -> wipe -> import; "Restore photo" still works (both storage modes) | | | |

#### TS-0119 Avatar Frame (#2850)

> TC-0828 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Location: Settings > General > Profile, below the figure gallery.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0825 | "Avatar frame" row with 7 options (None, Bronze, Silver, Gold, Flame, Star, Accent); locked ones show a lock and the condition ("From level 5", "Needs the 3-day streak badge") | | | |
| TC-0826 | Level unlock: with a sufficient level the frame is selectable; selecting puts the ring around the preview AND the header avatar immediately (no reload) | | | |
| TC-0827 | XP purchase (Star 150 / Accent 300): the buy button shows the price, first click "Confirm", second click deducts the XP (header XP updates live); the frame is permanently unlocked and selected | | | |
| TC-0829 | Badge frame (Flame): selectable only after earning the 3-day streak badge | | | |
| TC-0830 | The frame applies to photo avatars AND preset figures alike; "None" removes the ring | | | |
| TC-0831 | Backup round-trip: pick a frame + buy one, export (`.alb`), wipe data, import - selection and purchase are back | | | |
| TC-0832 | Both storage modes behave identically (XP deduction included) | | | |
| TC-0951 | Ownership follows the purchase, not the browser (#3445, API mode): buy the Star frame, then open the same user in a second browser (or after clearing site data) and go to Settings > General > Profile: Star is unlocked and selectable, the XP was deducted only once. The same for the Gold mascot variant and an arcade game | | | |
| TC-0952 | Purchases from before #3445: a frame bought before the update stays unlocked after it, the XP does not change when the gallery first opens, and afterwards the frame is unlocked in a second browser too | | | |

### TS-0120 Repetition: Only Errors, No Endless Round (#3170)

> TC-0835, TC-0836 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0833 | Play a lesson with NO mistakes: the learning path shows NO "Train errors (N)" for the set or the lesson, the header badge "N due" and the dashboard card "Due for review" do not count these elements; `/review/<set>` reports "All caught up" | | | |
| TC-0834 | Play a lesson with some mistakes: "Train errors (N)" counts exactly the elements answered wrong (N), not every element played; never-wrong elements do not appear in the review session | | | |
| TC-0837 | Settings > Learning > Review: the new toggle "Also review error-free elements" sits under "Questions per review", is OFF by default and survives a reload | | | |
| TC-0838 | Toggle ON: never-wrong elements return for review after 3 and 7 days (badge, dashboard card, session). When the session holds such elements, the summary reads "N of N reinforced" with the neutral trend line (no "corrected", no "weak spots"); "Train errors (N)" still counts errors only | | | |
| TC-0839 | Learning-path status: a lesson played without mistakes counts as mastered while OFF (both directions, SRS status "mastered", not "due" for ever); with ON the three-in-a-row rule applies again | | | |
| TC-0840 | **All five kinds of practice with your own server ([#3169](https://github.com/astrapi69/adaptive-learner/issues/3169))**<br>You need: the app with its own server and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Open "Content" > "Import" > "Import table" and import the file. Press "Play" at the set, answer some exercises wrong and finish the lesson.<br>2. Press "Fix mistakes" and finish the round.<br>3. Open "Learning Path", press the set and start "Retry errors", "Shuffle" and "Endless" one after the other. Each time answer at least one exercise and go on with "Next". Then press "Start adaptive lesson" on the "Dashboard" and do the same.<br>4. Open "Progress" and note the numbers, then reload the page. | after 1: "Fix mistakes" names in brackets how many exercises were wrong.<br>after 2: The top reads "Retry errors: …" with the name of the lesson.<br>after 3: The top reads "Review session", "Shuffle session", "Endless practice" and "Adaptive lesson". After "Next" the next exercise comes each time, no error message.<br>after 4: The same numbers are there after reloading.<br>Automated: `frontend/src/pages/lesson/Review.runner.test.tsx`, `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` and `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` (the five kinds without a real server).<br>By hand only: the interplay with the server. | | |

### TS-0121 Repetition Session on Runner Shell (EXP-052 Slice 1, #3169)

> TC-0842, TC-0846, TC-0849 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0841 | Open `/review/<set>` with due elements: header with "Back to Dashboard", the title "Review session" and the element subtitle; the progress bar "Step 1 of N" below; the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check icon on the right), no pause, no options bar | | | |
| TC-0923 | Review from a lesson (#3499): finish a lesson, start the review from its summary (the "Next step" card or "Practise mistakes") and finish the round: the end screen offers "Back to lesson" next to "Back to Dashboard", and the button returns to exactly that lesson, also after a page reload. Started from the dashboard: only "Back to Dashboard" | | | |
| TC-1038 | Theory in a review (#4137): on a step whose source lesson has a theory part before the exercise, "Re-read theory" is shown (for "Match pairs" in the top button row next to "How does it work?"); it opens a dialog with the source lesson's title and its theory; closing it (X or Escape) returns to the same step, an answer already started stays, counter and progress do not change. Without theory in the source lesson no button appears | | | |
| TC-0843 | Enter in a cloze answer: the first Enter checks, the second Enter advances; without an answer Enter does nothing; with the Enter shortcut switched off (Settings > Learning) Enter does nothing | | | |
| TC-0844 | On the phone after "Next" (or Enter): the view jumps to the top of the new step (the header slides away, bar and task are visible, no cut-off top); rotate the device: task and footer are back in view | | | |
| TC-0845 | Going back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter advances instead of checking; in Statistics / Train errors the element then counts EXACTLY ONCE for this round (no second attempt from answering again) | | | |
| TC-0847 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open `/review/<set>` and answer the same element without a hint: the attempt is NOT marked "with hint" in Statistics; a hint revealed IN the session still counts; "Another round" starts without hint marks again | | | |
| TC-0848 | Summary: unchanged (recap, SRS note, "Another round" while elements remain, come-back line); the footer there shows only "Previous" (a look back at the last, locked step) | | | |

### TS-0122 Shuffle Mode on Runner Shell (EXP-052 Slice 2, #3169)

> TC-0852, TC-0854, TC-0855 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0851 | Open `/shuffle-lesson/<set>` for a downloaded set with at least two lessons: header with "Back to Dashboard", the title and the subtitle "Mixing N questions from M lessons"; the progress bar "Step 1 of N" below; the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check icon on the right), no pause, no options bar | | | |
| TC-0853 | NEW: going back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter advances; in Statistics / Train errors the element then counts EXACTLY ONCE for this round (answering again no longer records a second attempt, unlike before) | | | |
| TC-0856 | NEW, on the phone: after "Next" (or Enter) the view jumps to the top of the new step; rotate the device: task and footer are back in view | | | |
| TC-0857 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open shuffle mode for the same set and answer the element without a hint: NOT marked "with hint" in Statistics; a hint revealed IN the session counts; "Shuffle again" starts without hint marks and without locked steps | | | |
| TC-0858 | NEW: extension exercises (e.g. speak and record, categorization, error correction, reading comprehension, graded quiz) and multiple choice from the set are shuffled in and played with "Check" (previously only the core exercise types) | | | |
| TC-0859 | Summary unchanged: score with percentage, "from M different lessons", "Shuffle again", "Back to Dashboard"; the footer there shows only "Previous" | | | |
| TC-0860 | Loading, "too few lessons", "set not downloaded" and error show the usual screens | | | |

### TS-0123 Endless Mode on Runner Shell (EXP-052 Slice 2, #3169)

> TC-0866, TC-0868 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0862 | Open `/endless-lesson/<set>` for a downloaded set: header with "Back to Dashboard" and the title "Endless practice"; below it the stat line "m:ss \| N cards \| K correct (P%)"; the clock runs | | | |
| TC-0863 | NEW: the stat line is display only (no buttons in it any more); "Pause" and "End" sit in the footer on the left, "Check" with a check icon on the right; there is NO "Previous" (a stream has no previous step) | | | |
| TC-0864 | NEW: "Pause" in the footer: the task disappears behind "Paused - take a breather.", the clock stops, "Check" is gone, Enter does nothing; the same button (now "Resume") continues, a half-typed answer is still there, the clock runs again | | | |
| TC-0865 | "End" (also while paused) shows the recap: duration, cards, correct with percentage, reviews done, new learned, errors practised, practice XP; the only button "Back to Dashboard" has focus, Enter goes to the dashboard; the recap has no footer | | | |
| TC-0867 | NEW, on the phone: after "Next" the view jumps to the top of the new card; rotate the device: card and footer are back in view | | | |
| TC-0869 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open endless mode and answer the element without a hint: NOT marked "with hint" in Statistics | | | |
| TC-0870 | **[MOBILE] Speak and record on a phone ([#3169](https://github.com/astrapi69/adaptive-learner/issues/3169))**<br>You need: a phone and the set "French A1 (for English speakers)".<br>1. Open "Learning Path", tap "All sets" and the set, then the lesson "Pronunciation practice: everyday sentences".<br>2. In the first exercise start the recording, allow the microphone, speak the sentence and tap "Done".<br>3. Listen to the recording.<br>4. Tap "Check" and "Next". | after 2: The phone asks once whether the app may use the microphone.<br>after 3: Your voice can be heard clearly.<br>after 4: The next exercise comes.<br>Automated: `frontend/src/components/exercises/renderers/speak-and-record/SpeakAndRecordExercise.test.tsx` (the exercise with a simulated microphone) and `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` (the same exercise in endless practice).<br>By hand only: the microphone of a real phone. | | |
| TC-0871 | Loading, "no exercises", "set not downloaded" and error show the usual screens | | | |

### TS-0124 Adaptive Lesson on Runner Shell (EXP-052 Slice 3, #3169)

> TC-0874, TC-0875, TC-0876, TC-0877, TC-0878, TC-0882 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0873 | Open `/adaptive-lesson/<set>` for a set with active errors: header with "Back to Dashboard" and the lesson title; right under the title the transparency block ("This lesson focuses on: ..." and "Based on N active error(s)"); below it the progress bar "Step 1 of N"; the footer looks like a lesson's (chevron "Previous" on the left, on an exercise "Check" with a check mark on the right), no pause, no options bar | | | |
| TC-0879 | NEW, on a phone: after "Next" (or Enter) the view jumps to the start of the new step; rotate the device: exercise and footer are back in view | | | |
| TC-0880 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open the same set's adaptive lesson and answer that element without a hint: NOT marked "with hint" in the statistics; a hint revealed IN the session counts | | | |
| TC-0881 | Summary unchanged: score with percentage, the line "Improvement: +N element(s) mastered this session!" when elements were mastered in the session, the SRS note, "Back to Dashboard", below it "Save as Offline Lesson"; the footer there shows only "Previous" | | | |

### TS-0125 Repeat Errors on Runner Shell (EXP-052 Slice 3, #3169)

> TC-0885, TC-0886, TC-0887, TC-0888, TC-0892, TC-0894 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0884 | Finish a lesson with at least two mistakes, open "Retry Errors" from the summary: header with "Back to lesson" and the title "Retry errors: <lesson>"; below it the progress bar "Step 1 of N" (N = the number of wrong exercises); the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check mark on the right), no pause | | | |
| TC-0889 | NEW, on a phone: after "Next" (or Enter) the view jumps to the start of the new step; rotate the device: exercise and footer are back in view; a very long word in the lesson title wraps instead of widening the page sideways (#2761) | | | |
| TC-0890 | Hints from an earlier run do not count (#3196): a hint revealed in the lesson does NOT mark the replay's attempt "with hint"; a hint revealed in round one still counts in the next round ("Try again?") | | | |
| TC-0891 | Summary: "X/Y correct now!"; all correct: "All errors corrected!" with confetti, "Back to lesson" has the focus, Enter goes to the lesson; errors left: "Still N errors. Try again?" and "Back to lesson"; NEW: the footer there shows "Previous" (a look back at the last, locked step) | | | |
| TC-0893 | Flash round (#2888): title "Flash round: <set>", the countdown ring sits right under the title and runs per exercise; it stops after "Check"; on an answered step reopened through "Previous" it does not run; "Back to lesson" and the end of the round lead to the set overview; a plain replay shows no ring | | | |

### TS-0144 Compact Runner Header on a Phone (#3173, #4098)

> TC-1036 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1032 | On a phone (or a browser window narrower than 640 px) open a review session | The header is one line: "Back to Dashboard" on the left, "Options" on the right. No "Lesson 0 of N", no step in the header; the step count appears only in the progress bar below ("Step 1 of N") | | | |
| TC-1033 | Tap "Options", then tap it again | The panel opens and shows the session's title and the subtitle that counts the elements; the second tap closes it. The arrow on the button shows the state | | | |
| TC-1034 | Open an adaptive lesson on a phone, tap "Options" | The panel holds the transparency block (why these elements were picked); while closed it is not shown | | | |
| TC-1035 | **[MOBILE] The header stays small when the keyboard opens ([#4098](https://github.com/astrapi69/adaptive-learner/issues/4098))**<br>You need: an iPhone and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Open "Content" > "Import" > "Import table" and import the file. Tap "Play" at the set, answer every exercise wrong and finish the lesson.<br>2. Tap "Fix mistakes".<br>3. In an exercise with an input field, tap the field.<br>4. Close the keyboard and tap "Options". | after 2: There is a single line at the top, "Back to lesson" on the left, "Options" on the right.<br>after 3: The keyboard is open, and the field can be seen above it. The line at the top has not grown.<br>after 4: "Retry errors: …" with the name of the lesson.<br>Automated: `frontend/src/components/lesson/runner/RunnerHeader.test.tsx` (the small header with a simulated keyboard).<br>By hand only: the keyboard of a real iPhone. | | |
| TC-1037 | **[MOBILE] VoiceOver reads the title exactly once ([#4098](https://github.com/astrapi69/adaptive-learner/issues/4098))**<br>On the iPhone, VoiceOver reads what is under your finger. Switch it on and off with "Hey Siri, turn on VoiceOver" and "turn off VoiceOver".<br>You need: the same as for TC-1035, step 1.<br>1. Tap "Fix mistakes", then switch VoiceOver on.<br>2. Turn two fingers on the screen until you hear "Headings", then swipe down with one finger.<br>3. Double-tap "Options" and repeat step 2. | after 2: You hear "Retry errors: …" although the title cannot be seen.<br>after 3: The title comes exactly once again, not twice.<br>Automated: `frontend/src/components/lesson/runner/RunnerHeader.test.tsx` (there is exactly one heading with the title).<br>By hand only: what VoiceOver really says. | | |

### Session A: iPhone (iOS PWA/standalone)

> Prerequisite: #2050 merged, current `develop` deployed (or a preview build).

#### TS-0002 A2. Mobile scroll-to-error (#2039, visual device check before merge)

> TC-0008, TC-0009 are checked by tests: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0010 | **[MOBILE] A mistake in the form can be seen despite the keyboard ([#2039](https://github.com/astrapi69/adaptive-learner/issues/2039))**<br>You need: an iPhone.<br>1. Open "Content" > "Create".<br>2. Enter `Test` at "Topic / description" and leave the keyboard open.<br>3. Scroll down with the keyboard open and tap "Next". | after 3: The page jumps up to the field "Title", and below it you read "A title is required." The field and the message can be seen above the keyboard.<br>Automated: `e2e/dexie/create-lesson-validation-scroll.spec.ts` (the jump to the field without a keyboard).<br>By hand only: the keyboard of a real iPhone. | | |

#### TS-0004 A3b. Returning-user entry never blanks (#2573)

> Content-load resilience on iOS - the entry flow must never leave a blank content area under an intact header/nav:

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0012 | As a RETURNING user (data present) open the app URL fresh (e.g. scan a shared QR code of the app URL). Expected: you land on the Dashboard - never a completely empty content area between the header and the bottom nav. | | | |
| TC-0013 | While a view loads, a visible loading indicator shows (spinner + "Loading..."), never an empty box. | | | |
| TC-0014 | Force the failure: put the device offline / throttle so a lazy view cannot load, then open a route. Expected: after a short wait a readable "taking longer than expected" (or "this view could not be loaded") message with a Reload button - not a silent blank screen. | | | |

#### TS-0005 A4. Delete a lesson (#2064, merged) - overlaps with A1

> Per the test plan this feature requires both storage modes plus a backup round-trip including iOS standalone. In substance that is the same flow as A1. Do both in one pass (see also the "Delete a single lesson (#2064)" section further below):

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0015 | In "My Content" delete a lesson that has learning progress. | | | |
| TC-0016 | Check the confirm dialog: does it name the learning progress (learned cards), not just the exercise count? | | | |
| TC-0017 | After deletion: lesson gone, no orphaned review cards, favorite removed, numbering with a gap as decided. | | | |
| TC-0018 | Import a backup from BEFORE the deletion: the lesson comes back (a backup is a point in time, as decided). That is expected behaviour, not a bug. | | | |
| TC-0019 | Both storage modes. | | | |

#### TS-0006 A5. Wizard step reset (#2061, merged) - short, doable on desktop too

> TC-0021 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0020 | Open a book set, "Edit lesson", navigate to step 2. | | | |
| TC-0022 | Edge cases: switch to a lesson without exercises, switch backwards. | | | |

#### TS-0007 A6. Reorder lessons (#2172, merged)

> TC-0024 is checked by a test: [Cases checked by a test](../automated/testplan-automated-cases-en.md).

> Display order is its own field; moving a lesson changes the sort, never a lesson's identity. iOS-standalone is the trickier case (reordering on a phone).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0023 | In "My Content" expand a multi-lesson (book) set -> "Manage lessons". | | | |
| TC-0025 | Keyboard only: Tab to the Up/Down control, trigger with Space/Enter. The screen reader announces an understandable label ("Move lesson X up") and, after the move, the new position ("X is now at position n of m"). | | | |
| TC-0026 | The order is saved IMMEDIATELY - there is no separate Save action. Reload the page (or collapse and re-expand the set): the changed order persists. | | | |
| TC-0027 | Drives the LEARNING sequence (#2212), not just the list: after a move, opening the set starts on the new first lesson, and "next lesson" navigation follows the chosen order - in both storage modes. | | | |
| TC-0028 | Existing sets: without an explicit move, the current order is shown unchanged (no silent resort). | | | |
| TC-0029 | Identity untouched: after several moves of a lesson that has learning progress, the progress stays attached, no orphaned review cards, delete still hits the correct lesson. | | | |
| TC-0030 | Backup round-trip: Export -> wipe storage -> Import brings the chosen order back. | | | |
| TC-0031 | Both storage modes (API + Dexie). | | | |
| TC-0032 | **[MOBILE] Reorder and edit lessons on an iPhone ([#2172](https://github.com/astrapi69/adaptive-learner/issues/2172))**<br>You need: an iPhone with the app on the home screen (TC-0762) and the file [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. In the app open "Content" > "Import" > "Import table" and import the file.<br>2. Under "My Lessons", tap "Manage lessons" at the set and look at the order.<br>3. Tap the arrow pointing down at the first lesson.<br>4. Tap "Edit" at the lesson that is now at the top, look at the title and go back.<br>5. Close the app completely, open it again and tap "Manage lessons" once more. | after 2: Part 1 comes before part 2.<br>after 3: The two lessons change places. Every button can be hit safely with a finger.<br>after 4: Exactly this lesson opens, not the other one.<br>after 5: The new order is still there.<br>Automated: `frontend/src/components/content/lessons/SetLessonList.test.tsx` (moving and editing without a phone).<br>By hand only: hitting the buttons with a finger and closing the app. | | |

#### TS-0008 A6b. Import order follows the source (#2173, merged)

> After a book/text import the lessons appear in source/chapter order, not alphabetically by title (previously an "Epilogue" landed before chapter 1). The order is written to the SAME overlay store the reorder feature (#2172) uses; filenames/identities stay untouched. The tricky part is provenance: a re-import must NOT overwrite an order the user set by hand.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0033 | Import a book whose chapter titles do NOT sort alphabetically into chapter order (e.g. an "Epilogue" or "Appendix"). After the import, "Manage lessons" shows the chapters in book order, not alphabetically. | | | |
| TC-0034 | Drives the LEARNING sequence, not just the list: the set opens on the first source lesson and "next lesson" follows the source order - in both storage modes (API + Dexie). | | | |
| TC-0035 | Identity untouched: learning progress / review cards stay attached (no renumbering of filenames). | | | |
| TC-0036 | The user wins: move a lesson by hand, then re-import the same book (or update content). The user's order is preserved, NOT silently reset. | | | |
| TC-0037 | After a re-import following a manual move, NEW lessons land at the end (visible, not interspersed); REMOVED lessons disappear while the rest of the chosen order is preserved. | | | |
| TC-0038 | Existing sets (imported before #2173) are not auto-resorted; the user straightens them via "Manage lessons" (#2172). | | | |
| TC-0039 | Backup round-trip: Export -> wipe storage -> Import brings the order back. | | | |

#### TS-0009 A6c. Download order follows the manifest (#2367)

> Downloaded sets (registry / source browser) show their lessons in the order the set manifest declares (metadata.lessons), no longer alphabetically by filename. The tricky case is mixed two- and three-digit prefixes: alphabetically, 100- sorts between 10- and 11-. Applies at both seams: the Dexie download (overlay seed like the import, #2173) and API mode (the backend listing follows the manifest).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0041 | Download a set with mixed prefixes (e.g. alc-psychology psych-intro, 01- through 112-). "Manage lessons" shows the lessons in manifest order: 99- before 100-. | | | |
| TC-0042 | Drives the LEARNING sequence: the set opens on the first lesson per the manifest and "next lesson" follows the manifest order - in both storage modes (API + Dexie). | | | |
| TC-0043 | The user wins: move a lesson by hand, then re-download / update the set. The user's order is preserved. | | | |
| TC-0044 | Sets without metadata.lessons in the manifest behave unchanged (alphabetical order, no silent resorting). | | | |

#### TS-0126 A6d. ZIP import keeps the language pair (#3244)

> A set ZIP whose manifest carries `target_language`/`source_language` used to arrive as en->en; an export followed by a re-import reset the source language to en.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0896 | In "My Content" export a set whose source language is German (e.g. fr-a1 from the German tree) as a ZIP ("Save as file") and import it again under "Import". The imported set shows French as the target and German as the source language, and the card speech output speaks French. | | | |
| TC-0897 | An older set ZIP whose manifest carries only `language` still imports with that target language and English as the source. | | | |
| TC-0898 | Both storage modes (API + Dexie). | | | |

#### TS-0010 A7. Edit belongs to the lesson, not the set (#2210)

> Edit belongs to the lesson, not the set. The set-level button used to guess which lesson was meant and always opened the first. Three similar per-row buttons (Play/Edit/Delete) need distinct, title-bearing labels. iOS standalone is the trickier case (three plus Up/Down per row on a phone).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0045 | In "My Content" expand a multi-lesson (book) set -> "Manage lessons". Each lesson now shows Play, Edit and Delete (in addition to Up/Down). | | | |
| TC-0046 | A set with SEVERAL lessons no longer has a set-level Edit button (it would only guess). | | | |
| TC-0047 | A set with ONE lesson keeps the set-level Edit button (unambiguous = that one lesson). | | | |
| TC-0048 | Editing the SECOND or third lesson opens exactly THAT lesson in the editor (not the first). After a reorder, Edit still hits the correct lesson (identity, not position). | | | |
| TC-0049 | Keyboard only: Tab to Play/Edit/Delete, trigger with Space/Enter. The screen reader announces a distinct label per button with the lesson title ("Edit lesson X"), not three identical-sounding buttons. | | | |
| TC-0050 | Both storage modes (API + Dexie). | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 4: Devices, themes, server, avatar, runner shell, AI). Contains internally PRIO 5–11 for optional/device-specific sections.*
