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
| Server mode | For PRIO 8: Launcher binary v2.8.2 |
| Content | Sets with errors for adaptive/endless/shuffle mode, sets with extension exercises |

## 2. Setup Before the First Test Case

1. Open the app.
2. For AI tests: configure AI key in Settings → AI.
3. For runner shell tests: downloaded sets with errors and extension exercises available.
4. For device-specific tests: corresponding device (iPhone, Android, Desktop).

## 3. Test Cases

### TS-0099 PRIO 5: AI Features (requires real API key)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0727 | Provider table: enter key → "Test" → "Connection ok" | | | |
| TC-0728 | "Generate exercises" on theory-only: AI returns a result | | | |
| TC-0729 | Quality of the generated exercises: sensible? type variety? | | | |
| TC-0730 | "Continue session" after chat import: AI knows the context | | | |
| TC-0731 | Tutor chat (assistant-ui, #1126): type → send (or Enter), the reply streams in; the 7-step cycle progress advances; read-aloud + dictation work; resuming a regular session shows the prior conversation | | | |
| TC-0927 | Tutor chat on a connection failure (#3377, API mode): stop the backend (or go offline) while a reply streams → under the reply it says "The reply could not be loaded." with "Try again", plus an error toast; start the backend again, "Try again" → the reply arrives and the notice disappears. Cancelling a running reply yourself shows NO error. Resume a regular session with the backend stopped → instead of the welcome it says "The earlier conversation could not be loaded. Nothing was deleted." with "Try again"; once the backend runs, the click loads the history | | | |
| TC-0732 | Imported session, first open: the AI asks the first question on its own (no user turn first), the chat starts clean | | | |
| TC-0984 | Reload an imported session, reopen it via "Continue session" and open the session URL in a second tab (#3806): each time the stored conversation is there (the AI's first question, no user bubble before it), and the AI does not ask again. The developer tools (network) show no new chat request: in the browser version no POST to the AI provider (e.g. api.anthropic.com/v1/messages), in the desktop app no POST .../message/stream. A new tab may still load the model list with a GET; that is not a chat request | | | |
| TC-0950 | Auto-loop in the browser version (#3436): in the Pages build (Dexie) take a session to step 7; below the chat a notice with a monitor icon appears: in the desktop app a new cycle starts automatically after that, the browser version cannot do it yet. No notice before step 7; in the desktop app no notice at step 7, the new cycle starts there | | | |
| TC-0733 | AI content validation: report sensible? provider+model shown? | | | |
| TC-0734 | No button without a key leads to an error toast (disabled + tooltip) | | | |
| TC-0985 | Privacy note before sending (#3812, #3840): the note below the cost estimate of the AI content check (`ai-validation-privacy`) and the one in the quality step when sharing (`content-ai-privacy`) name what is sent: the AI content check the set's cards (identifier, front, back, notes, as a complete list), the review when sharing the lessons to be shared (among other things cards, texts and exercises), both also the set's source language, target language and level, but neither profile nor learning progress; and that the provider also receives, among other things, the IP address and the API key (in every UI language with "among other things" or its equivalent, never as a complete list); the sharing note names the provider in both sentences as the settings do (e.g. "Anthropic Claude"), in every UI language, never by its internal id ("anthropic") and never as `{provider}`; the "Privacy policy" link opens the docs site's privacy policy in the UI language in a new tab (German without a prefix, English under `.../docs/en/legal/privacy/`) | | | |

### TS-0100 Batch Generation "Exercises for All Lessons" (#1896)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0735 | My Content → My Lessons, a set where ALL lessons already have exercises: the "Generate for all lessons" button is disabled RIGHT AWAY with the tooltip "All lessons already have exercises." (no click needed, no info toast) | | | |
| TC-0736 | A set with at least ONE lesson without exercises: button active, cost confirm → progress → result toast as before | | | |
| TC-0737 | After a successful full run: the button turns disabled without a reload | | | |

### TS-0101 "Ask AI" Button in Lessons (#2693)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0738 | Shown by default: the "Ask AI" button appears under every theory block and exercise, even without an AI key (then greyed-out with a BYOK hint popover instead of being hidden) | | | |
| TC-0739 | Settings → Learning → Interaction → turn off "Show 'Ask AI' button": the button disappears in the running lesson (theory and exercises), no reload needed | | | |
| TC-0740 | Turn the toggle back on: the button reappears immediately | | | |
| TC-0741 | The toggle state survives a reload (localStorage) | | | |

### TS-0102 AI Key Vault Import (#1765 / #1769)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0742 | Settings → AI → "Configured providers" → "Import" jumps to Settings → Data and scrolls the KeyVault import block into view (#1765) | | | |
| TC-0743 | Import via "Choose file" OR paste the raw envelope JSON into the textarea; passphrase always required | | | |
| TC-0744 | Malformed/incomplete JSON → inline error (aria-live), Import stays disabled | | | |
| TC-0745 | After a successful import (file OR paste): switching to Settings → AI shows the key IMMEDIATELY, without a reload (#1769) | | | |
| TC-0746 | Passphrase masked with a reveal toggle; key/passphrase never logged | | | |

### TS-0103 Cross-App Vault Import (Topos → Adaptive Learner) (#2512)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0747 | An .alk file exported from Topos (format "topos-ai-keys") imports without a "foreign file" rejection; the FILE's passphrase is asked | | | |
| TC-0748 | The Topos key stored under "google" lands on the "Gemini" provider after the import (Settings → AI shows it there) | | | |
| TC-0749 | Wrong passphrase → warning, no key is written | | | |
| TC-0750 | AL export unchanged: an exported file still carries the format "adaptive-learner-keys" | | | |

### TS-0104 Perplexity Provider (OpenAI-compatible, server mode only) (#2512)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0751 | Settings → AI: "Perplexity" appears in the provider selection (after Gemini) | | | |
| TC-0752 | Server mode (make dev): store a pplx- key, the model picker shows the static sonar list (sonar, sonar-pro, sonar-reasoning) | | | |
| TC-0753 | Server mode: a session message with Perplexity active returns a response (model sonar-pro as the default) | | | |
| TC-0754 | Browser mode (Dexie/PWA): Perplexity is visible but marked "desktop only" (no dead menu item, no CORS error) | | | |

### TS-0105 PRIO 6: Themes (subjective aesthetics)

> For EVERY theme click through once:

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0755 | Light: readable, contrasts | | | |
| TC-0756 | Dark: readable, app icon light variant | | | |
| TC-0757 | Ocean, Forest, Sepia, High-Contrast | | | |
| TC-0758 | Catppuccin Mocha, Soft Pop, Amethyst Haze | | | |
| TC-0759 | Buttons high-contrast on ALL themes? | | | |
| TC-0760 | Dropdowns: opaque background (not transparent)? | | | |
| TC-0761 | Share card: theme tokens correct? | | | |

### PRIO 7: Device-Specific (not scriptable)

#### TS-0106 iPhone Safari

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0762 | "Add to Home Screen" → app icon correct | | | |
| TC-0763 | PWA starts in Dexie mode | | | |
| TC-0764 | Safe-area insets respected | | | |
| TC-0765 | Mobile nav = hamburger drawer (the bottom tab bar was removed in #1512); drawer links 44px, closes after navigation | | | |
| TC-0766 | Tap offset on the iPhone (#1569, fixed by #2984 + #3004, device reading 7 on 2026-09-10): in a lesson focus a free-text field, type, close the keyboard, tap the field again, then tap an MC tile. The caret sits in the field and every tap hits the element under the finger. On a regression: Settings > Diagnostics & Support > "Tap & viewport probe" on, mark the mis-tap with "Daneben!", "Werte kopieren", and attach the protocol to the reopened issue #1569. | | | |

#### TS-0107 Theory Reading Aloud on iOS: Long Text (#1928) – MANDATORY

> iOS Safari aborts unchunked speech synthesis after ~15 seconds. Since #1928 a theory block is split into chunks and spoken as queue. Measured: 617 of 621 theory runs above chunk limit, an average run has 1551 chars.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0767 | On the iPhone, open a lesson with a long theory text and start read-aloud | | | |
| TC-0768 | The text is read **completely** and does not break off after ~15 seconds | | | |
| TC-0769 | On a multi-step theory block the lesson auto-advances to the next step while reading (chunking must not distort the position in the text) | | | |
| TC-0770 | No audible stutter between chunks | | | |
| TC-0771 | Known platform limit, NOT a bug: pause/resume has no effect on iOS Safari (it stops and restarts there) | | | |

#### TS-0108 Reading Aloud Continues When Screen Turns Off Automatically (#2666) – MANDATORY

> Screen wake lock keeps screen awake during reading aloud so device inactivity timer does not interrupt speech synthesis (iOS Safari + mobile Chrome stop `speechSynthesis` when screen turns off automatically).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0772 | On the iPhone (Safari), open a lesson, start read-aloud, and do NOT touch the device | | | |
| TC-0773 | Wait past the device's normal auto-lock timeout (leave the phone alone): the screen stays on for as long as read-aloud is playing | | | |
| TC-0774 | Read-aloud plays uninterrupted through to the end of the text | | | |
| TC-0775 | With the setting "Keep the screen on in lessons" off (Settings > Learning > Interaction): after "Stop" or the end of read-aloud, the screen is again allowed to auto-lock normally (the wake lock is released) | | | |
| TC-0920 | Silent reading (#3358): setting on (the default), read a theory step without touching the device and without read-aloud: the screen stays on past the auto-lock timeout | | | |
| TC-0921 | On the lesson summary (#3358) the screen may auto-lock again; the same with the setting off | | | |
| TC-0922 | App switch during read-aloud (#3358): switch to another app briefly, come back, then leave the device alone: the screen stays on | | | |
| TC-0776 | Repeat the same flow on an Android device (Chrome) | | | |
| TC-0777 | Known platform limit, NOT a bug: manually pressing the lock/power button still turns the screen off immediately and stops playback - no web API can prevent that | | | |

#### TS-0132 Stop Reading Aloud for This Lesson (#3760)

> The X in the read-aloud player ends read-aloud for the current lesson. The
> saved "Auto read-aloud" setting is not touched; switching it off for good
> is done with the toggle in the lesson options only.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0956 | Open a lesson, turn on "Auto read-aloud" in the lesson options: the player appears at the bottom with an X on the right ("End read-aloud"), no separate stop button | | | |
| TC-0957 | Tap the X: playback ends, the player disappears, the "Auto read-aloud" toggle is off in this lesson | | | |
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
| TC-0995 | Windows or macOS, Chrome: Settings > Learning > Reading aloud and dictation > Voice set to "Default (auto-pick)", open a German lesson and have the theory step read with the read-aloud button, with the R key, with "Read all" and with "Auto read-aloud" on: a system voice reads (to compare, briefly pick "Google Deutsch" in the list: the two sound clearly different) | | | |
| TC-0996 | "Auto read-aloud" on: close the browser completely, reopen it, open the lesson straight from the dashboard, without visiting Settings first: the very first step is read by a system voice, not "Google Deutsch", and R then reads with it as well | | | |
| TC-0997 | Pick "Google Deutsch" in the list: button, R key and "Read all" read with "Google Deutsch" (your own choice applies, also for an online voice) | | | |
| TC-0998 | Chrome on Linux (offers only online voices on its own): with "Default (auto-pick)" the app still reads aloud, then with "Google Deutsch" | | | |

#### TS-0145 Reading Aloud Without a Voice for the Language (#4169, #4170)

> The voice chosen in Settings reads only texts in its own language. When the
> device offers no voice for the language that would be read, "Read all" and
> the read-aloud buttons are greyed out; their tooltip and the notice in the
> read-aloud bar give the reason.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1042 | Settings > Learning > Reading aloud and dictation: pick a German voice, then open an English lesson and have the theory step read with the read-aloud button: an English voice reads, not the chosen German one | | | |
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

> In Chrome on Android or on the desktop (not installed) the banner appears as
> a card at the top of the dashboard, no longer as a bar fixed at the bottom of
> every page.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0968 | Fresh profile in Chrome on Android: the start page, onboarding and assessment show no banner; "Next question" and "Continue later" can be tapped directly | | | |
| TC-0969 | On the dashboard the "Add to home screen" card sits at the top in the page flow, also when the app only got there later; "Learning Path" and "Create a lesson" stay tappable | | | |
| TC-0970 | Settings > Learning ("Reset progress") can be tapped down to the end of the page, on the phone and on the desktop | | | |
| TC-0971 | "Not now": the card does not come back after a reload (only after 7 days); "Install" opens the browser's install dialog | | | |

#### TS-0109 App Update as Installed iOS PWA (#1357 / #1873) – MANDATORY

> The only path no test covers: on iOS/WKWebView a new service worker often does NOT activate via skipWaiting + Reload, but only after fully closing and reopening the app.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0778 | Install the PWA on the home screen, note the build hash under Settings > About | | | |
| TC-0779 | Deploy a newer build, bring the app back from the background (do not relaunch it): the update banner appears | | | |
| TC-0780 | The banner ALSO shows the hint "close the app and reopen it" - this hint must never be missing on iOS standalone | | | |
| TC-0781 | Tap "Update": the banner disappears and does NOT come back after a reload (accept suppression) | | | |
| TC-0782 | Fully close and reopen the app: the build hash under About is the new one | | | |
| TC-0783 | On a NON-iOS device (Android/desktop) run the same flow: the restart hint must NOT appear there | | | |

#### TS-0110 "What's New" Hint Window Remains Closable (#2266)

> The desktop/API-mode update banner's "What's new" modal
> (`DesktopUpdateHost`) must never trap the user, however tall the release
> and installation notes are. Viewport height is most critical on a short
> window, so verify the iOS-standalone / phone-portrait shape explicitly.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0784 | In API/desktop mode with an update available, open the banner's "What's new?" - the modal appears with a title, a scrollable body, and an always-visible X in the header | | | |
| TC-0785 | Long release notes: the body scrolls; the header X and the footer "Close" button stay reachable (the notes never push the actions off screen) | | | |
| TC-0786 | Close it four ways, each works: the header X, the footer "Close" button, the Escape key, and a click on the backdrop outside the card | | | |
| TC-0787 | A click INSIDE the card does NOT close it | | | |
| TC-0788 | Short viewport / iOS-standalone: shrink the window to a phone-portrait height (or an installed iOS standalone window) - the X stays fixed in the header while the notes scroll; the modal is still closable with the X, Escape, and a backdrop tap. Repeat with the on-screen keyboard raised | | | |
| TC-0789 | Keyboard/SR: focus moves into the modal on open, Tab stays inside it, and focus returns to the "What's new?" button on close (no axe regression) | | | |

### TS-0111 Android Chrome

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0790 | "Install app" → maskable icon not clipped | | | |
| TC-0791 | PWA works, Dexie mode | | | |

### TS-0112 Desktop PWA

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0792 | Install prompt → app starts standalone | | | |
| TC-0793 | Dexie mode (NOT API mode, no 404) | | | |

### TS-0113 PRIO 8: Server Mode (via Launcher)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0794 | Download a set → visible in "My Content" (no cache problem) | | | |
| TC-0795 | Backup import: no HTTP 413 | | | |
| TC-0796 | Play a lesson: no workbox errors in the console | | | |
| TC-0797 | Change the port → app reachable on the new port | | | |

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
| TC-0807 | Docs site (#3807, #3139): section "Legal" with both pages in the navigation of every language; the legal notice names name, address and the email asteri.raptis@gmail.com (#3878), the privacy policy the same address and its date at the top; it addresses the reader formally in every language, and every version except the English one says under the date that it uses the formal address as a legal text; de, es, el and ja add that the app and the rest of the help address the reader informally (fr, pt and tr do not, as they mix both forms there). Scope: the app, the public preview `astrapi69.github.io/adaptive-learner-content-test` and the docs pages, plus one sentence on self-installed copies (update check at `api.github.com`). "The short version" lists when data leaves the device; one section each for hosting, loading learning content (with the automatic checks), GitHub features with your own access token, error reports, AI features with your own key (`api.anthropic.com`, `api.openai.com`, `generativelanguage.googleapis.com`, each with recipient and address), voice input, read-aloud, share buttons (Facebook, LinkedIn, X, WhatsApp), external links, storage on the device (with sessionStorage, Cache Storage and the docs colour scheme), contact by email and rights; no statement about YouTube preview images any more. Every language version has the same sections in the same order. | | | |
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

> Preparation: import a lesson as `.json` through My content → "Import Lesson" whose `resources` carry an entry of type `youtube` with a `youtube.com/watch?v=` address and whose theory step contains an image `![Skizze](https://example.com/skizze.png)`. Keep the Network tab of the developer tools open.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0989 | Play the lesson to the summary: the video card under "Explore further" ("Vertiefe das Thema") shows a video icon instead of a preview image, and the network shows no request to `img.youtube.com`. A click on the card opens the video on YouTube in a new tab | | | |
| TC-0990 | Theory step: the image shows as a link with an image icon and the text "Skizze", not as an image; the network shows no request to `example.com` until the link is clicked (new tab). The same holds for an image in an explanation after an exercise and in an AI reply in the session chat | | | |
| TC-0991 | In the text editor (e.g. Rate this session → note) paste an image from a web page: it is not loaded, the network shows no request to the other server | | | |
| TC-0992 | Create lesson, hotspot exercise: under "Advanced: use an asset path" enter `https://example.com/karte.png`. Instead of the image and the drawing canvas a link with an image icon and the text "Stimulus image" appears; the network shows no request to `example.com` until the link is clicked. An uploaded image shows the canvas as before | | | |
| TC-0993 | A set with its own images (a picture-choice exercise with images from `assets/`) shows its images as before | | | |
| TC-0994 | GitHub Pages version in normal use: the console shows no Content-Security-Policy message, content loads from the repositories, AI replies with your own key arrive, and after a reload without network the app still starts (service worker) | | | |

### TS-0140 LAN sync carries no API keys (#3854)

> Preparation: the desktop app on the local network with a stored Anthropic key; the browser version with a different stored Anthropic key, paired with the desktop app under Settings > Synchronisation. In the browser, keep the developer tools open on the Network tab.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-1000 | Press "Sync Now": no request to `/api/sync/push` or `/api/sync/pull` and no response to one contains either key or an `api_key_` field, and no request pushes or asks for the `api_key_backups` table | | | |
| TC-1001 | After the sync the AI in the browser still answers with the browser's key and the desktop app still with its own; Settings > AI shows each device's own key on both devices | | | |
| TC-1002 | Change the profile picture on both devices, then sync: the conflict dialog appears, neither version of the entry contains an `api_key_` field, and "Smart Merge (AI)" sends the AI provider no key (Network tab: the request to the provider) | | | |

### TS-0142 The Sync area says what works today (#3858)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-1012 | Desktop app (storage mode Server), Settings > Data > Sync: the description of the area ends with "in preparation"; "Generate pairing code" is disabled, above it stands the reason ("Pairing is in preparation: no device can redeem a pairing code yet."), the same text shows as the tooltip of the button; host and port cannot be changed; no QR code appears | | | |
| TC-1013 | Browser mode (GitHub Pages / Dexie), the same area: the heading "Sync" stays visible, below it reads "Sync is not available yet."; no pointer to the desktop app | | | |

### TS-0116 PRIO 10: Selective Data Export – Voice Recordings Category (#2840)

> Location: Settings > Data > "Export selected data".

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0809 | The "Media" group with the "Speech recordings" category is visible, NOT checked by default (unlike Learning projects/Curricula/ Progress/Subjects, which are pre-selected) | | | |
| TC-0810 | Without checking it: the exported file contains NO `speech_recordings` rows, even when some exist | | | |
| TC-0811 | Checking it + export: the file contains the user's `speech_recordings` rows | | | |
| TC-1039 | Restore a backup after changing a setting (e.g. the theme) following the backup: the setting returns to the value saved in the backup | | | |
| TC-1040 | Restore a backup made on another device that had Developer Mode and the diagnostics log on: this device keeps its own diagnostics log and switch (the log of the backup is only in the file) | | | |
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

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0819 | Upload and crop a photo, then tap a figure: a confirmation dialog appears ("Replace your photo?"); cancel leaves photo and selection unchanged | | | |
| TC-0820 | Confirm ("Use figure"): the figure is active and a "Restore photo" button appears below the gallery | | | |
| TC-0821 | "Restore photo": the photo is back (preview + header), the button disappears | | | |
| TC-0822 | Figure-to-figure switch: NO dialog (only a real photo is guarded) | | | |
| TC-0823 | Upload a NEW photo after picking a figure: the old stash is cleared (no restore button with a stale photo) | | | |
| TC-0824 | Backup round-trip: with a filled stash export -> wipe -> import; "Restore photo" still works (both storage modes) | | | |

#### TS-0119 Avatar Frame (#2850)

> Location: Settings > General > Profile, below the figure gallery.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0825 | "Avatar frame" row with 7 options (None, Bronze, Silver, Gold, Flame, Star, Accent); locked ones show a lock and the condition ("From level 5", "Needs the 3-day streak badge") | | | |
| TC-0826 | Level unlock: with a sufficient level the frame is selectable; selecting puts the ring around the preview AND the header avatar immediately (no reload) | | | |
| TC-0827 | XP purchase (Star 150 / Accent 300): the buy button shows the price, first click "Confirm", second click deducts the XP (header XP updates live); the frame is permanently unlocked and selected | | | |
| TC-0828 | Insufficient XP: the buy button is disabled, no deduction possible | | | |
| TC-0829 | Badge frame (Flame): selectable only after earning the 3-day streak badge | | | |
| TC-0830 | The frame applies to photo avatars AND preset figures alike; "None" removes the ring | | | |
| TC-0831 | Backup round-trip: pick a frame + buy one, export (`.alb`), wipe data, import - selection and purchase are back | | | |
| TC-0832 | Both storage modes behave identically (XP deduction included) | | | |
| TC-0951 | Ownership follows the purchase, not the browser (#3445, API mode): buy the Star frame, then open the same user in a second browser (or after clearing site data) and go to Settings > General > Profile: Star is unlocked and selectable, the XP was deducted only once. The same for the Gold mascot variant and an arcade game | | | |
| TC-0952 | Purchases from before #3445: a frame bought before the update stays unlocked after it, the XP does not change when the gallery first opens, and afterwards the frame is unlocked in a second browser too | | | |

### TS-0120 Repetition: Only Errors, No Endless Round (#3170)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0833 | Play a lesson with NO mistakes: the learning path shows NO "Train errors (N)" for the set or the lesson, the header badge "N due" and the dashboard card "Due for review" do not count these elements; `/review/<set>` reports "All caught up" | | | |
| TC-0834 | Play a lesson with some mistakes: "Train errors (N)" counts exactly the elements answered wrong (N), not every element played; never-wrong elements do not appear in the review session | | | |
| TC-0835 | Review session with more due elements than "Questions per review": subtitle "{shown} of {due} elements"; after the round "Still N due. Keep going?" names EXACTLY the elements not played yet; "Another round" presents only those; then it ends ("All caught up"), no further "Another round", no endless loop | | | |
| TC-0836 | A matching exercise covering several due elements (only ONE question in the flow): the subtitle counts the ELEMENTS covered (e.g. "3 elements", not "1 of 3"), the summary "N of N corrected" uses the same basis, and nothing lingers as "Still N due" after the round | | | |
| TC-0837 | Settings > Learning > Review: the new toggle "Also review error-free elements" sits under "Questions per review", is OFF by default and survives a reload | | | |
| TC-0838 | Toggle ON: never-wrong elements return for review after 3 and 7 days (badge, dashboard card, session). When the session holds such elements, the summary reads "N of N reinforced" with the neutral trend line (no "corrected", no "weak spots"); "Train errors (N)" still counts errors only | | | |
| TC-0839 | Learning-path status: a lesson played without mistakes counts as mastered while OFF (both directions, SRS status "mastered", not "due" for ever); with ON the three-in-a-row rule applies again | | | |
| TC-0840 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0121 Repetition Session on Runner Shell (EXP-052 Slice 1, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0841 | Open `/review/<set>` with due elements: header with "Back to Dashboard", the title "Review session" and the element subtitle; the progress bar "Step 1 of N" below; the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check icon on the right), no pause, no options bar | | | |
| TC-0842 | "Previous" is disabled on the first step; after "Next" it goes one step back within the same run (not to the dashboard) | | | |
| TC-0923 | Review from a lesson (#3499): finish a lesson, start the review from its summary (the "Next step" card or "Practise mistakes") and finish the round: the end screen offers "Back to lesson" next to "Back to Dashboard", and the button returns to exactly that lesson, also after a page reload. Started from the dashboard: only "Back to Dashboard" | | | |
| TC-1038 | Theory in a review (#4137): on a step whose source lesson has a theory part before the exercise, "Re-read theory" is shown (for "Match pairs" in the top button row next to "How does it work?"); it opens a dialog with the source lesson's title and its theory; closing it (X or Escape) returns to the same step, an answer already started stays, counter and progress do not change. Without theory in the source lesson no button appears | | | |
| TC-0843 | Enter in a cloze answer: the first Enter checks, the second Enter advances; without an answer Enter does nothing; with the Enter shortcut switched off (Settings > Learning) Enter does nothing | | | |
| TC-0844 | On the phone after "Next" (or Enter): the view jumps to the top of the new step (the header slides away, bar and task are visible, no cut-off top); rotate the device: task and footer are back in view | | | |
| TC-0845 | Going back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter advances instead of checking; in Statistics / Train errors the element then counts EXACTLY ONCE for this round (no second attempt from answering again) | | | |
| TC-0846 | Going back to a step NOT answered yet (e.g. after jumping forward and back): the step stays answerable, "Check" is there | | | |
| TC-0847 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open `/review/<set>` and answer the same element without a hint: the attempt is NOT marked "with hint" in Statistics; a hint revealed IN the session still counts; "Another round" starts without hint marks again | | | |
| TC-0848 | Summary: unchanged (recap, SRS note, "Another round" while elements remain, come-back line); the footer there shows only "Previous" (a look back at the last, locked step) | | | |
| TC-0849 | Loading, "All caught up", "set not downloaded" and error show the same screens as before (Back to Dashboard or Open content browser) | | | |
| TC-0850 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0122 Shuffle Mode on Runner Shell (EXP-052 Slice 2, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0851 | Open `/shuffle-lesson/<set>` for a downloaded set with at least two lessons: header with "Back to Dashboard", the title and the subtitle "Mixing N questions from M lessons"; the progress bar "Step 1 of N" below; the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check icon on the right), no pause, no options bar | | | |
| TC-0852 | NEW: "Previous" is disabled on the first step; after "Next" it goes one step back within the same run | | | |
| TC-0853 | NEW: going back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter advances; in Statistics / Train errors the element then counts EXACTLY ONCE for this round (answering again no longer records a second attempt, unlike before) | | | |
| TC-0854 | Going back to a step NOT answered yet: it stays answerable, "Check" is there | | | |
| TC-0855 | Enter: the first Enter checks an answered task, the second Enter advances; without an answer Enter does nothing; with the Enter shortcut switched off (Settings > Learning) Enter does nothing | | | |
| TC-0856 | NEW, on the phone: after "Next" (or Enter) the view jumps to the top of the new step; rotate the device: task and footer are back in view | | | |
| TC-0857 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open shuffle mode for the same set and answer the element without a hint: NOT marked "with hint" in Statistics; a hint revealed IN the session counts; "Shuffle again" starts without hint marks and without locked steps | | | |
| TC-0858 | NEW: extension exercises (e.g. speak and record, categorization, error correction, reading comprehension, graded quiz) and multiple choice from the set are shuffled in and played with "Check" (previously only the core exercise types) | | | |
| TC-0859 | Summary unchanged: score with percentage, "from M different lessons", "Shuffle again", "Back to Dashboard"; the footer there shows only "Previous" | | | |
| TC-0860 | Loading, "too few lessons", "set not downloaded" and error show the usual screens | | | |
| TC-0861 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0123 Endless Mode on Runner Shell (EXP-052 Slice 2, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0862 | Open `/endless-lesson/<set>` for a downloaded set: header with "Back to Dashboard" and the title "Endless practice"; below it the stat line "m:ss \| N cards \| K correct (P%)"; the clock runs | | | |
| TC-0863 | NEW: the stat line is display only (no buttons in it any more); "Pause" and "End" sit in the footer on the left, "Check" with a check icon on the right; there is NO "Previous" (a stream has no previous step) | | | |
| TC-0864 | NEW: "Pause" in the footer: the task disappears behind "Paused - take a breather.", the clock stops, "Check" is gone, Enter does nothing; the same button (now "Resume") continues, a half-typed answer is still there, the clock runs again | | | |
| TC-0865 | "End" (also while paused) shows the recap: duration, cards, correct with percentage, reviews done, new learned, errors practised, practice XP; the only button "Back to Dashboard" has focus, Enter goes to the dashboard; the recap has no footer | | | |
| TC-0866 | Enter: the first Enter checks, the second Enter fetches the next card; without an answer Enter does nothing | | | |
| TC-0867 | NEW, on the phone: after "Next" the view jumps to the top of the new card; rotate the device: card and footer are back in view | | | |
| TC-0868 | When the stream brings the same card again, it is freshly answerable (no lock) and counts as a new attempt | | | |
| TC-0869 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open endless mode and answer the element without a hint: NOT marked "with hint" in Statistics | | | |
| TC-0870 | NEW: extension exercises and multiple choice from the set appear in the stream. With a set that contains "speak and record" (e.g. adaptive-learner-content or alc-dog-training): the card appears, the browser asks for the microphone, start and stop a recording, "Check", then "Next": the stream continues with the next card (Visual Device Check on a real phone) | | | |
| TC-0871 | Loading, "no exercises", "set not downloaded" and error show the usual screens | | | |
| TC-0872 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0124 Adaptive Lesson on Runner Shell (EXP-052 Slice 3, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0873 | Open `/adaptive-lesson/<set>` for a set with active errors: header with "Back to Dashboard" and the lesson title; right under the title the transparency block ("This lesson focuses on: ..." and "Based on N active error(s)"); below it the progress bar "Step 1 of N"; the footer looks like a lesson's (chevron "Previous" on the left, on an exercise "Check" with a check mark on the right), no pause, no options bar | | | |
| TC-0874 | NEW (#3224): with at least 3 active errors from the same lesson the adaptive lesson opens on a theory page taken from that lesson: its text with headings and bold, NOT "This exercise is missing its type"; the footer shows only "Next", no "Check"; "Next" (or Enter) leads to the first exercise, where "Check" appears | | | |
| TC-0875 | "Previous" is disabled on the first step; after "Next" it goes one step back in the same run | | | |
| TC-0876 | NEW: Enter (the adaptive lesson had no Enter shortcut before): the first Enter checks an answered exercise, the second Enter moves on; without an answer Enter does nothing; with the Enter shortcut switched off (Settings > Learning) Enter does nothing | | | |
| TC-0877 | NEW: back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter moves on; in statistics / train errors the element then counts EXACTLY ONCE for this round (answering again no longer records a second attempt, unlike before) | | | |
| TC-0878 | Back to a step NOT YET answered: stays answerable, "Check" is there | | | |
| TC-0879 | NEW, on a phone: after "Next" (or Enter) the view jumps to the start of the new step; rotate the device: exercise and footer are back in view | | | |
| TC-0880 | Hints from an earlier run do not count (#3196): reveal a hint in a lesson, then open the same set's adaptive lesson and answer that element without a hint: NOT marked "with hint" in the statistics; a hint revealed IN the session counts | | | |
| TC-0881 | Summary unchanged: score with percentage, the line "Improvement: +N element(s) mastered this session!" when elements were mastered in the session, the SRS note, "Back to Dashboard", below it "Save as Offline Lesson"; the footer there shows only "Previous" | | | |
| TC-0882 | Loading ("Analyzing your errors..."), "Nothing to adapt yet" and "set not downloaded" show the usual screens; NEW: the error screen is the shell's shared one (a friendly note, the raw error only in developer mode, button "Open content browser" instead of "Back to Dashboard") | | | |
| TC-0883 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0125 Repeat Errors on Runner Shell (EXP-052 Slice 3, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0884 | Finish a lesson with at least two mistakes, open "Retry Errors" from the summary: header with "Back to lesson" and the title "Retry errors: <lesson>"; below it the progress bar "Step 1 of N" (N = the number of wrong exercises); the footer looks like a lesson's (chevron "Previous" on the left, "Check" with a check mark on the right), no pause | | | |
| TC-0885 | NEW: "Previous" in the footer (there was none before). Disabled on the first step; after "Next" it goes one step back in the same run, as a read-only look back | | | |
| TC-0886 | NEW: back to an already answered step: the answer is locked (solution visible, no input), the footer shows "Next" instead of "Check", Enter moves on; in statistics / train errors the element counts EXACTLY ONCE for this round (no second attempt by answering again) | | | |
| TC-0887 | Back BEFORE the current step is answered, then forward again: that step stays answerable, "Check" is there | | | |
| TC-0888 | Enter: the first Enter checks an answered exercise, the second Enter moves on; without an answer Enter does nothing | | | |
| TC-0889 | NEW, on a phone: after "Next" (or Enter) the view jumps to the start of the new step; rotate the device: exercise and footer are back in view; a very long word in the lesson title wraps instead of widening the page sideways (#2761) | | | |
| TC-0890 | Hints from an earlier run do not count (#3196): a hint revealed in the lesson does NOT mark the replay's attempt "with hint"; a hint revealed in round one still counts in the next round ("Try again?") | | | |
| TC-0891 | Summary: "X/Y correct now!"; all correct: "All errors corrected!" with confetti, "Back to lesson" has the focus, Enter goes to the lesson; errors left: "Still N errors. Try again?" and "Back to lesson"; NEW: the footer there shows "Previous" (a look back at the last, locked step) | | | |
| TC-0892 | "Try again?" replays ONLY the still-wrong exercises, and they are answerable again (not locked); "Previous" is disabled on their first step | | | |
| TC-0893 | Flash round (#2888): title "Flash round: <set>", the countdown ring sits right under the title and runs per exercise; it stops after "Check"; on an answered step reopened through "Previous" it does not run; "Back to lesson" and the end of the round lead to the set overview; a plain replay shows no ring | | | |
| TC-0894 | NEW: open the page directly (reload the address, no exercises): title "Retry Errors", "Nothing to retry - ...", button "Back to Dashboard" (before: "Open content browser") | | | |
| TC-0895 | Check both in browser mode (no server) AND in server mode | | | |

### TS-0144 Compact Runner Header on a Phone (#3173, #4098)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-1032 | On a phone (or a browser window narrower than 640 px) open a review session | The header is one line: "Back to Dashboard" on the left, "Options" on the right. No "Lesson 0 of N", no step in the header; the step count appears only in the progress bar below ("Step 1 of N") | | | |
| TC-1033 | Tap "Options", then tap it again | The panel opens and shows the session's title and the subtitle that counts the elements; the second tap closes it. The arrow on the button shows the state | | | |
| TC-1034 | Open an adaptive lesson on a phone, tap "Options" | The panel holds the transparency block (why these elements were picked); while closed it is not shown | | | |
| TC-1035 | Open Retry Errors on a phone, tap a text exercise so the keyboard opens | "Back to lesson" on the left, "Options" on the right holding the title "Retry errors: <lesson>"; with the keyboard open the header stays one line and the input stays in view | | | |
| TC-1036 | The same pages on a desktop (wider than 640 px) | The full header as before: back button, title as heading, subtitle, the transparency block on the adaptive lesson; no "Options" in the header | | | |
| TC-1037 | With VoiceOver on a phone, step through the page's headings, with "Options" closed and open | The page has a heading with the title even while the panel is closed; when open, the title is not read a second time | | | |

### Session A: iPhone (iOS PWA/standalone)

> Prerequisite: #2050 merged, current `develop` deployed (or a preview build).

#### TS-0002 A2. Mobile scroll-to-error (#2039, visual device check before merge)

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0008 | Provoke a validation error outside the viewport (long form, error at the top, submit from the bottom). | | | |
| TC-0009 | Expected: automatic scroll to the first error field, error visible and focused. | | | |
| TC-0010 | Once in portrait, once with the keyboard shown. | | | |

#### TS-0003 A3. iOS backlog issues

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0011 | Work through the open iOS verification points from the tracker in the same session (list from the respective issues, each result as an issue comment). | | | |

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

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0020 | Open a book set, "Edit lesson", navigate to step 2. | | | |
| TC-0021 | Pick a different chapter in the dropdown: step 2 stays, the new lesson's exercises appear. | | | |
| TC-0022 | Edge cases: switch to a lesson without exercises, switch backwards. | | | |

#### TS-0007 A6. Reorder lessons (#2172, merged)

> Display order is its own field; moving a lesson changes the sort, never a lesson's identity. iOS-standalone is the trickier case (reordering on a phone).

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|----|----|----|----|
| TC-0023 | In "My Content" expand a multi-lesson (book) set -> "Manage lessons". | | | |
| TC-0024 | Each lesson shows Up/Down controls. On the first row "Up" is disabled, on the last row "Down" is disabled (no dead clicking). | | | |
| TC-0025 | Keyboard only: Tab to the Up/Down control, trigger with Space/Enter. The screen reader announces an understandable label ("Move lesson X up") and, after the move, the new position ("X is now at position n of m"). | | | |
| TC-0026 | The order is saved IMMEDIATELY - there is no separate Save action. Reload the page (or collapse and re-expand the set): the changed order persists. | | | |
| TC-0027 | Drives the LEARNING sequence (#2212), not just the list: after a move, opening the set starts on the new first lesson, and "next lesson" navigation follows the chosen order - in both storage modes. | | | |
| TC-0028 | Existing sets: without an explicit move, the current order is shown unchanged (no silent resort). | | | |
| TC-0029 | Identity untouched: after several moves of a lesson that has learning progress, the progress stays attached, no orphaned review cards, delete still hits the correct lesson. | | | |
| TC-0030 | Backup round-trip: Export -> wipe storage -> Import brings the chosen order back. | | | |
| TC-0031 | Both storage modes (API + Dexie). | | | |
| TC-0032 | iOS standalone (PWA from the home screen): moving via touch and the position feedback work, and the order survives closing and reopening. | | | |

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
| TC-0040 | iOS standalone (PWA from the home screen): open a freshly imported book in the installed PWA - the chapters are in book order, and a manual move survives closing and reopening. | | | |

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
| TC-0051 | iOS standalone (PWA from the home screen): every per-row button is reliably tappable without mis-taps; Edit opens the correct lesson. | | | |

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 4, Part 4: Devices, themes, server, avatar, runner shell, AI). Contains internally PRIO 5–11 for optional/device-specific sections.*
