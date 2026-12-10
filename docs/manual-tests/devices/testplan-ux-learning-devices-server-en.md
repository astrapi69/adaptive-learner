# Testplan: Learning — Devices, Themes, Server, Avatar, Runner Shell, AI — PRIO 4

- **PRIO**: 4 (internally contains PRIO 5–11 for device-specific and optional sections)
- **Issues**: #3377, #3806, #3436, #3812, #3840, #1896, #2693, #1765, #1769, #2512, #1569, #1928, #2666, #3760, #3805, #3765, #3782, #1357, #1873, #2266, #2409, #3113, #3807, #3139, #3878, #3802, #3843, #3854, #3858, #2840, #2848, #2862, #2850, #3170, #3169, #3499, #3196, #3224, #2761, #2039, #2050, #2061, #2064, #2172, #2173, #2210, #2212, #2367, #2573, #3244, #3803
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
| TC-0728 | "Generate exercises" for theory-only: AI delivers result | | | |
| TC-0729 | Quality of generated exercises: sensible? Type variety? | | | |
| TC-0730 | "Continue session" after chat import: AI knows context | | | |
| TC-0731 | Tutor chat (assistant-ui, #1126): type → send (or Enter), answer streams in; 7-step cycle progress advances; reading aloud + dictation work; resuming a regular session shows previous conversation | | | |
| TC-0927 | Tutor chat on connection error (#3377, API mode): while an answer streams, stop backend (or go offline) → under answer stands "Answer could not be loaded." with "Retry", plus error toast; restart backend, "Retry" → answer comes, hint vanishes. Aborting a running answer itself shows NO error. Resuming a regular session with backend stopped → instead of greeting stands "Previous conversation could not be loaded. Nothing was deleted." with "Retry"; after backend start click loads conversation | | | |
| TC-0732 | Imported session, first opening: AI starts on its own with first question (no user turn first), chat starts empty | | | |
| TC-0984 | Imported session reload, reopen via "Continue session" and open session URL in second tab (#3806): every time stored history present (first AI question, before it no user bubble), and AI does not ask again. Dev tools (Network) show no new chat request: in browser version no POST to AI provider (e.g. api.anthropic.com/v1/messages), in desktop app no POST .../message/stream. A new tab may load model list per GET; that is no chat request | | | |
| TC-0950 | Auto-loop in browser version (#3436): in Pages build (Dexie) run a session to step 7; under chat appears hint with monitor symbol: in desktop app a new cycle then starts automatically, browser version cannot yet. Before step 7 no hint; in desktop app at step 7 no hint, new cycle starts there | | | |
| TC-0733 | AI content validation: report sensible? Provider+model displayed? | | | |
| TC-0734 | No button without key leads to error toast (disabled + tooltip) | | | |
| TC-0985 | Privacy hint before sending (#3812, #3840): the hint under cost estimate of AI content check (`ai-validation-privacy`) and in quality step when sharing (`content-ai-privacy`) name what is sent: AI content check the cards of the set (ID, front, back, notes, as full list), the check when sharing the lessons to be shared (among others cards, texts and exercises), both additionally source language, target language and level of set, but neither profile nor learning progress; and that provider additionally among others IP address and API key receives (in every UI language with "among others" or equivalent, never as complete list); the hint when sharing names provider in both sentences with its name from settings (e.g. "Anthropic Claude"), in every UI language, never with internal ID ("anthropic") and never as `{provider}`; link "Privacy policy" opens privacy policy of docs site in UI language in new tab (German without prefix, English under `.../docs/en/legal/privacy/`) | | | |

### TS-0100 Batch Generation "Exercises for All Lessons" (#1896)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0735 | My Content → My Lessons, set in which ALL lessons already have exercises: button "Generate exercises for all lessons" immediately disabled, tooltip "All lessons already have exercises." (no click needed, no info toast) | | | |
| TC-0736 | Set with at least ONE lesson without exercises: button active, cost confirmation → progress → result toast as before | | | |
| TC-0737 | After successful run (all lessons done): button disabled without reload | | | |

### TS-0101 "Ask AI" Button in Lessons (#2693)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0738 | Default visible: under every theory block and every exercise appears "Ask AI" button, also without AI key (then grayed with BYOK hint popover instead of hidden) | | | |
| TC-0739 | Settings → Learning → Interaction → "Show 'Ask AI' button" off: button disappears in running lesson (theory and exercises), without reload | | | |
| TC-0740 | Toggle on again: button appears immediately | | | |
| TC-0741 | Toggle state survives reload (localStorage) | | | |

### TS-0102 AI Key Vault Import (#1765 / #1769)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0742 | Settings → AI → "Configured providers" → "Import" jumps to Settings → Data and scrolls Key Vault import block visible (#1765) | | | |
| TC-0743 | Import via "Choose file" OR pasting raw envelope JSON into text field; passphrase always required | | | |
| TC-0744 | Broken/incomplete JSON → inline error (aria-live), import remains disabled | | | |
| TC-0745 | After successful import (file OR paste): switch to Settings → AI shows key IMMEDIATELY without reload (#1769) | | | |
| TC-0746 | Passphrase masked with reveal toggle; key/passphrase never logged | | | |

### TS-0103 Cross-App Vault Import (Topos → Adaptive Learner) (#2512)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0747 | A Topos-exported .alk file (format "topos-ai-keys") imports without "foreign file" rejection; passphrase of FILE asked | | | |
| TC-0748 | Topos key under "google" lands after import on provider "Gemini" (Settings → AI shows it there) | | | |
| TC-0749 | Wrong passphrase → warning, no key written | | | |
| TC-0750 | AL export unchanged: exported file still carries format "adaptive-learner-keys" | | | |

### TS-0104 Perplexity Provider (OpenAI-compatible, server mode only) (#2512)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0751 | Settings → AI: "Perplexity" appears in provider selection (after Gemini) | | | |
| TC-0752 | Server mode (make dev): pplx--key save, model picker shows static sonar list (sonar, sonar-pro, sonar-reasoning) | | | |
| TC-0753 | Server mode: session message with active Perplexity delivers an answer (model sonar-pro as default) | | | |
| TC-0754 | Browser mode (Dexie/PWA): Perplexity visible but marked "desktop only" (no dead menu item, no CORS error) | | | |

### TS-0105 PRIO 6: Themes (subjective aesthetics)

> For EVERY theme click through once:

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0755 | Light: readable, contrasts | | | |
| TC-0756 | Dark: readable, app icon light variant | | | |
| TC-0757 | Ocean, Forest, Sepia, High-Contrast | | | |
| TC-0758 | Catppuccin Mocha, Soft Pop, Amethyst Haze | | | |
| TC-0759 | Buttons contrast-rich on ALL themes? | | | |
| TC-0760 | Dropdowns: opaque background (not transparent)? | | | |
| TC-0761 | Share card: theme tokens correct? | | | |

### TS-0106 PRIO 7: Device-Specific (not scriptable)

#### TS-0107 iPhone Safari

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0762 | "Add to Home Screen" → app icon correct | | | |
| TC-0763 | PWA starts in Dexie mode | | | |
| TC-0764 | Safe-area insets respected | | | |
| TC-0765 | Mobile nav = hamburger drawer (bottom tab bar removed in #1512); drawer links 44px, closes after navigation | | | |
| TC-0766 | Tap offset on iPhone (#1569, fixed with #2984 + #3004, reading 7 from 2026-09-10): in a lesson focus a free-text field, type, close keyboard, tap into field again, then tap an MC tile. Caret sits in field, every tap hits element under finger. On fallback: enable Settings → Diagnosis & Support > "Tap and viewport probe", mark mis-tap with "Off target!", copy values and protocol to reopened issue #1569 | | | |

#### TS-0107 Theory Reading Aloud on iOS: Long Text (#1928) – MANDATORY

> iOS Safari aborts unchunked speech synthesis after ~15 seconds. Since #1928 a theory block is split into chunks and spoken as queue. Measured: 617 of 621 theory runs above chunk limit, an average run has 1551 chars.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0767 | On iPhone open a lesson with long theory text, start reading aloud | | | |
| TC-0768 | Text read COMPLETELY and does not break after ~15 seconds | | | |
| TC-0769 | With multi-part theory block lesson switches automatically to next step during reading (chunking does not falsify position in text) | | | |
| TC-0770 | Between parts no audible stutter | | | |
| TC-0771 | Known platform limit, NOT error: pause/continue does not work on iOS Safari (there stop + restart app) | | | |

#### TS-0108 Reading Aloud Continues When Screen Turns Off Automatically (#2666) – MANDATORY

> Screen wake lock keeps screen awake during reading aloud so device inactivity timer does not interrupt speech synthesis (iOS Safari + mobile Chrome stop `speechSynthesis` when screen turns off automatically).

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0772 | On iPhone (Safari) open a lesson, start reading aloud and do NOT touch device | | | |
| TC-0773 | Wait until just before normal screen lock timeout (leave phone lying): screen stays on as long as reading aloud | | | |
| TC-0774 | Reading aloud runs uninterrupted to end of text | | | |
| TC-0775 | With setting "Keep screen on in lessons" off (Settings → Learning > Interaction): after "Stop" or end of reading aloud screen may again turn off automatically (wake lock released) | | | |
| TC-0920 | Silent reading (#3358): setting on (default), read a theory step without touching device and without reading aloud: screen stays on beyond lock timeout | | | |
| TC-0921 | In lesson summary (#3358) screen may again turn off automatically; same with setting off | | | |
| TC-0922 | App switch during reading aloud (#3358): briefly switch to another app and return, then leave device lying: screen stays on | | | |
| TC-0776 | Same flow on Android device (Chrome) | | | |
| TC-0777 | Known platform limit, NOT error: manually pressing lock/power button turns screen off immediately and stops playback – no web API can prevent that | | | |

#### TS-0132 Stop Reading Aloud for This Lesson (#3760)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0956 | Open lesson, in lesson options switch "Auto-read" on: player appears at bottom, right stands an X ("End reading"), no separate stop button | | | |
| TC-0957 | Tap X: playback ends, player disappears, switch "Auto-read" in this lesson off | | | |
| TC-0958 | "Continue" to next step: nothing read aloud, player stays away | | | |
| TC-0961 | Open another lesson: it is read aloud automatically again, switch on | | | |
| TC-0960 | Tap X there again, then switch "Auto-read" in lesson options on again: current step read immediately, player appears again | | | |
| TC-0962 | Switch "Auto-read" off in lesson options and open another lesson: "Auto-read" stays off | | | |

#### TS-0139 Reading Aloud Uses Device Voice (#3805)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0995 | Windows or macOS, Chrome: Settings → Learning > Reading aloud and dictation > Voice on "Default (auto)", open a German lesson and read theory step with read-aloud button, with key R, with "Read all" and with "Auto-read" on: it reads a system voice (for comparison briefly choose "Google Deutsch": both sound noticeably different) | | | |
| TC-0996 | "Auto-read" on: close browser completely, reopen, open lesson directly from dashboard without visiting settings first: already first step read by system voice, not "Google Deutsch", and R afterwards reads with it too | | | |
| TC-0997 | Choose "Google Deutsch" in list: button, key R and "Read all" read with "Google Deutsch" (own choice applies, also for online voice) | | | |
| TC-0998 | Chrome under Linux (offers only online voices by itself): with "Default (auto)" app still reads aloud, then with "Google Deutsch" | | | |

#### TS-0133 "Install as App" Hint as Card on Dashboard (#3765)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0964 | New profile on iPhone in Safari: start page, onboarding and assessment show no install hint; "Next question" and "Continue later" tappable without detour | | | |
| TC-0965 | On dashboard stands card "Install as app" at top of page flow and scrolls with; "Learning path" and "Create lesson" remain tappable | | | |
| TC-0966 | Contents (last "Download") and Settings > Learning ("Reset progress") tappable to page end | | | |
| TC-0967 | Close card: it does not come back after reload either; instructions in settings remain reachable | | | |

#### TS-0134 Banner "Add to Home Screen" as Card on Dashboard (#3782)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0968 | New profile in Chrome on Android: start page, onboarding and assessment show no banner; "Next question" and "Continue later" tappable without detour | | | |
| TC-0969 | On dashboard stands card "Add to home screen" at top of page flow, also if app switched there only later; "Learning path" and "Create lesson" remain tappable | | | |
| TC-0970 | Settings > Learning ("Reset progress") tappable to page end, on phone and desktop | | | |
| TC-0971 | "Not now": card does not come back after reload (only after 7 days); "Install" opens browser install dialog | | | |

#### TS-0109 App Update as Installed iOS PWA (#1357 / #1873) – MANDATORY

> The only path no test covers: on iOS/WKWebView a new service worker often does NOT activate via skipWaiting + Reload, but only after fully closing and reopening the app.

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0778 | Install PWA on home screen, note build hash under Settings > About | | | |
| TC-0779 | Deploy new build, bring app back from background (do NOT restart): update banner appears | | | |
| TC-0780 | Banner additionally shows hint "Close app and reopen" – this hint must never be missing on iOS standalone | | | |
| TC-0781 | Tap "Update": banner disappears and does NOT come back after reload (accept suppression) | | | |
| TC-0782 | Fully close and reopen app: build hash under About is the new one | | | |
| TC-0783 | On a NON-iOS device (Android/Desktop) same flow: restart hint must NOT appear there | | | |

#### TS-0110 "What's New" Hint Window Remains Closable (#2266)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0784 | In API/Desktop mode with available update open "What's new?" in banner – window appears with title, scrollable content and always visible X in header | | | |
| TC-0785 | Long hints: content scrolls; X in header and "Close" button in footer remain reachable (hints never push actions out of view) | | | |
| TC-0786 | Close via four ways, all work: X in header, "Close" button, Escape key, click on background outside card | | | |
| TC-0787 | A click INSIDE card does NOT close it | | | |
| TC-0788 | Short window / iOS standalone: shrink window to portrait height (or installed iOS standalone view) – X remains fixed in header while hints scroll; window remains closable via X, Escape and background tap. Repeat with on-screen keyboard visible | | | |
| TC-0789 | Keyboard/screen reader: focus moves into window on opening, Tab stays inside, focus returns to "What's new?" button on closing (no axe regression) | | | |

### TS-0111 Android Chrome

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0790 | "Install app" → maskable icon not cut off | | | |
| TC-0791 | PWA works, Dexie mode | | | |

### TS-0112 Desktop PWA

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0792 | Install prompt → app starts standalone | | | |
| TC-0793 | Dexie mode (NOT API mode, no 404) | | | |

### TS-0113 PRIO 8: Server Mode (via Launcher)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0794 | Download set → visible in "My Content" (no cache problem) | | | |
| TC-0795 | Backup import: no HTTP 413 | | | |
| TC-0796 | Play lesson through: no workbox errors in console | | | |
| TC-0797 | Change port → app reachable on new port | | | |

### TS-0114 PRIO 9: Landing Page (static, #2409)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0798 | `astrapi69.github.io/adaptive-learner/start/` loads; core sentence "Eine App, die sich dir anpasst, nicht umgekehrt." visible as headline | | | |
| TC-0799 | "Open app in browser" leads to app; "Download launcher" leads to release page | | | |
| TC-0800 | Language switch: "English" top right leads to `/start/en/`, there "German" leads back | | | |
| TC-0801 | Links below (documentation, repository, learning content) work | | | |
| TC-0802 | Footer (#3113): "Impressum" leads to `astrapi69.github.io/adaptive-learner/docs/legal/imprint/`, "Datenschutz" to `astrapi69.github.io/adaptive-learner/docs/legal/privacy/`; on `/start/en/` they are "Legal notice" / "Privacy policy" and lead to `astrapi69.github.io/adaptive-learner/docs/en/legal/…` | | | |
| TC-0803 | Dark system theme: page follows (prefers-color-scheme), text readable | | | |
| TC-0804 | Mobile (narrow window): single column, no horizontal scrolling | | | |

#### TS-0115 Legal Texts Reachable in App (#3113)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0805 | App start page `/` (without signed-in learner): under "Read documentation" stand "Impressum · Datenschutzerklärung" (`landing-imprint-link`, `landing-privacy-link`); both open docs page in new tab, in active UI language (German without prefix, English under `astrapi69.github.io/adaptive-learner/docs/en/`) | | | |
| TC-0806 | Settings → About → card "License & Resources": two new lines "Impressum" and "Datenschutzerklärung" (`about-imprint-link`, `about-privacy-link`), same targets, new tab | | | |
| TC-0807 | Docs site (#3807, #3139): section "Legal" with both pages in navigation of every language; imprint names name, address and email asteri.raptis@gmail.com (#3878), privacy policy same address and date at top; they address formally in every language, and every version except English says under date that it addresses formally as legal text; de, es, el and ja add that app and remaining help use du (fr, pt and tr not, they mix forms). Scope: app, public preview `astrapi69.github.io/adaptive-learner-content-test` and docs pages, plus sentence about self-installed copies (update check at `api.github.com`). "The most important in brief" lists when data leaves device; one section each for hosting, loading learning content (with automatic checks), GitHub functions with own access token, error reports, AI functions with own key (`api.anthropic.com`, `api.openai.com`, `generativelanguage.googleapis.com`, each with recipient and address), voice input, reading aloud, sharing buttons (Facebook, LinkedIn, X, WhatsApp), external links, storage on device (with sessionStorage, cache storage and docs color scheme), email contact and rights; no statement anymore about YouTube thumbnails. Every language version has same sections in same order. | | | |
| TC-0808 | Share preview (e.g. in messenger): title, description and image appear (Open Graph data of landing page, not app) | | | |

#### TS-0137 Docs Site Loads Nothing from Third Parties (#3802)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0986 | `astrapi69.github.io/adaptive-learner/docs/`, privacy policy, an English and a Japanese page open and perform a search (e.g. "Backup"): every request goes to `astrapi69.github.io`, none to `fonts.googleapis.com`, `fonts.gstatic.com`, `api.github.com` or `unpkg.com`. | | | |
| TC-0987 | Header: reference "astrapi69/adaptive-learner" with GitHub icon present and opens repository on GitHub; version, stars and forks no longer appear. Pencil top right on a page opens its source file on GitHub. | | | |
| TC-0988 | Text and code appear in system font of device (not Roboto); in narrow window no horizontal scrolling, navigation opens via menu. | | | |
| TC-0999 | Search a word (e.g. "Backup") and open a hit (#3843): address bar shows page without `?h=`, no request contains search terms; hits not highlighted on page anymore. | | | |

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

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0809 | Group "Media" with category "Voice recordings" visible, default NOT checked (in contrast to learning projects/curricula/progress/subjects which are preselected) | | | |
| TC-0810 | Without checking: exported file contains NO `speech_recordings` rows, even if present | | | |
| TC-0811 | Check + export: file contains `speech_recordings` rows of user | | | |

### TS-0117 PRIO 11: Preset Avatar Gallery (#2848)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0812 | Line "Or choose a figure" with 8 figures visible (Spark, Robot, Star, Cat, Owl, Ghost, Lightning, Heart), each with speaking tooltip/screen-reader name | | | |
| TC-0813 | Tap figure: success toast, preview at top and avatar in header bar show figure immediately (without reload) | | | |
| TC-0814 | Chosen figure marked (frame); choosing another moves marking | | | |
| TC-0815 | Upload photo replaces figure; afterwards NO figure marked; choosing figure over photo asks first (see photo buffer below) | | | |
| TC-0816 | "Remove" deletes avatar; header bar falls back to initials | | | |
| TC-0817 | Backup roundtrip: choose figure, export (`.alb`), delete data, import → figure set again | | | |
| TC-0818 | Both storage modes (server + browser) behave identically | | | |

#### TS-0118 Photo Buffer on Figure Switch (#2862)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0819 | Upload photo and crop, then tap a figure: confirmation dialog appears ("Replace photo?"); Cancel leaves photo and selection unchanged | | | |
| TC-0820 | Confirm ("Use figure"): figure active and below gallery button "Restore photo" appears | | | |
| TC-0821 | "Restore photo": photo back (preview + header bar), button disappears | | | |
| TC-0822 | Figure-to-figure switch: NO dialog (only a real photo is protected) | | | |
| TC-0823 | After figure choice upload a NEW photo: old buffer cleared (no restore button with outdated photo) | | | |
| TC-0824 | Backup roundtrip: with filled buffer export → wipe → import; "Restore photo" still works (both storage modes) | | | |

#### TS-0119 Avatar Frame (#2850)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0825 | Line "Avatar frame" with 7 options (None, Bronze, Silver, Gold, Flame, Star, Accent); locked ones show lock and condition ("From level 5", "Needs 3-day streak badge") | | | |
| TC-0826 | Level unlock: with sufficient level frame selectable; selection places ring immediately around preview AND avatar in header bar (without reload) | | | |
| TC-0827 | XP purchase (Star 150 / Accent 300): purchase button shows price, first click "Confirm", second click deducts XP (header XP updates live), frame afterwards permanently unlocked and chosen | | | |
| TC-0828 | Not enough XP: purchase button disabled, no deduction possible | | | |
| TC-0829 | Badge frame (Flame): only after earned 3-day streak badge selectable | | | |
| TC-0830 | Frame works on photo avatars AND preset figures equally; "None" removes ring | | | |
| TC-0831 | Backup roundtrip: choose frame + buy one, export (`.alb`), delete data, import → selection and purchase back | | | |
| TC-0832 | Both storage modes behave identically (XP deduction included) | | | |
| TC-0951 | Ownership follows purchase, not browser (#3445, API mode): buy star frame, then open same user in second browser (or after deleting website data) and open Settings > General > Profile: star unlocked and selectable, XP deducted only once. Same for mascot variant Gold and an arcade game | | | |
| TC-0952 | Purchases before #3445: a frame bought before update remains unlocked after update, XP does not change on first opening gallery, and afterwards also unlocked in second browser | | | |

### TS-0120 Repetition: Only Errors, No Endless Round (#3170)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0833 | Play a lesson WITHOUT errors: learning path shows for set and lesson NO "Train errors (N)", header badge "N due" and dashboard card "Due for repetition" do NOT count these elements; `/review/<set>` reports "All done" | | | |
| TC-0834 | Play a lesson with some errors: "Train errors (N)" counts exactly wrongly answered elements (N), not all played; never-wrong elements do not appear in repetition session | | | |
| TC-0835 | Repetition session with more due elements than "Questions per repetition": subtitle "{shown} of {due} element(s)"; after round "Still N due. Continue?" names EXACTLY not-yet-played elements; "Another round" shows only these; afterwards end ("All done"), no "Another round" anymore, no endless round | | | |
| TC-0836 | A matching exercise covering several due elements (only ONE question in flow): subtitle counts covered ELEMENTS (e.g. "3 element(s)", not "1 of 3"), summary "N of N corrected" calculates on same basis, and after round nothing remains as "Still N due" | | | |
| TC-0837 | Settings → Learning > Repetition: new switch "Also repeat error-free elements" stands under "Questions per repetition", default OFF and survives reload | | | |
| TC-0838 | Switch ON: never-wrong elements come back after 3 resp. 7 days into repetition (badge, dashboard card, session). If session contains such elements, summary says "N of N consolidated" with neutral trend line (no "corrected", no "weaknesses"); "Train errors (N)" still counts only errors | | | |
| TC-0839 | Learning path status: an error-free played lesson counts as mastered at OFF (both directions, SRS status "mastered", not eternally "due"); at ON again three-in-a-row rule applies | | | |
| TC-0840 | Check both in browser mode (without server) AND server mode | | | |

### TS-0121 Repetition Session on Runner Shell (EXP-052 Slice 1, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0841 | Open `/review/<set>` with due elements: head with "Back to dashboard", title "Repetition session" and element subtitle; below progress bar "Step 1 of N"; footer looks like in a lesson (chevron "Back" left, "Check" with checkmark right), no pause, no options bar | | | |
| TC-0842 | "Back" disabled on first step; after "Continue" leads one step back within same run (not to dashboard) | | | |
| TC-0923 | Repetition from a lesson (#3499): finish lesson, in summary start "Repetition" (card "Next step" or "Practice errors") and end round: end screen offers "Back to lesson" beside "Back to dashboard", and button leads to exactly this lesson; also after page reload. Started via dashboard: only "Back to dashboard" | | | |
| TC-0843 | Enter in a cloze answer: first Enter checks, second Enter continues; without answer Enter does nothing; with Enter shortcut off (Settings > Learning) Enter does nothing | | | |
| TC-0844 | On phone after "Continue" (or Enter): view jumps to beginning of new step (header pushed away, bar and task visible, no cut-off beginning); rotate device: task and footer back in view | | | |
| TC-0845 | Back to an already answered step: answer locked (solution visible, no input), footer shows "Continue" instead of "Check", Enter continues instead of checking; in statistics / error training element counts EXACTLY ONCE for this round (no second attempt by re-answering) | | | |
| TC-0846 | Back to a NOT YET answered step (e.g. after jump forward and back): step remains answerable, "Check" present | | | |
| TC-0847 | Hints from a previous run do not count (#3196): in a lesson reveal a hint, then open `/review/<set>` and answer same element without hint: in statistics attempt NOT marked "with hint"; a hint revealed IN the session still counts; "Another round" starts again without hint marker | | | |
| TC-0848 | Summary: unchanged (evaluation, SRS hint, "Another round" if rest, return line); footer there shows only "Back" (look back on last locked step) | | | |
| TC-0849 | Loading state, "All done", "Set not downloaded" and errors show same screens as before (back to dashboard or content browser) | | | |
| TC-0850 | Check both in browser mode (without server) AND server mode | | | |

### TS-0122 Shuffle Mode on Runner Shell (EXP-052 Slice 2, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0851 | Open `/shuffle-lesson/<set>` for downloaded set with at least two lessons: head with "Back to dashboard", title and subtitle "N questions from M lessons mixed"; below progress bar "Step 1 of N"; footer looks like in a lesson (chevron "Back" left, "Check" with checkmark right), no pause, no options bar | | | |
| TC-0852 | NEW: "Back" disabled on first step; after "Continue" leads one step back within same run | | | |
| TC-0853 | NEW: Back to an already answered step: answer locked (solution visible, no input), footer shows "Continue" instead of "Check", Enter continues; in statistics / error training element counts GENAU EINMAL for this round (re-answering records no second attempt anymore, unlike before) | | | |
| TC-0854 | Back to a NOT YET answered step: remains answerable, "Check" present | | | |
| TC-0855 | Enter: first Enter checks an answered task, second Enter continues; without answer Enter does nothing; with Enter shortcut off (Settings > Learning) Enter does nothing | | | |
| TC-0856 | NEW, on phone: after "Continue" (or Enter) view jumps to beginning of new step; rotate device: task and footer back in view | | | |
| TC-0857 | Hints from a previous run do not count (#3196): in a lesson reveal a hint, then open shuffle mode of same set and answer element without hint: in statistics NOT marked "with hint"; a hint IN the session counts; "Shuffle again" starts again without hint marker and without locked steps | | | |
| TC-0858 | NEW: Extension exercises (e.g. Speak & Record, Categorize, Correct errors, Reading comprehension, Graded quiz) and Multiple Choice from set are mixed in and played with "Check" (previously only core tasks) | | | |
| TC-0859 | Summary unchanged: score with percent, "from M different lessons", "Shuffle again", "Back to dashboard"; footer there shows only "Back" | | | |
| TC-0860 | Loading state, "too few lessons", "Set not downloaded" and errors show usual screens | | | |
| TC-0861 | Check both in browser mode (without server) AND server mode | | | |

### TS-0123 Endless Mode on Runner Shell (EXP-052 Slice 2, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0862 | Open `/endless-lesson/<set>` for a downloaded set: head with "Back to dashboard" and title "Endless exercise"; below status line "m:ss | N cards | K right (P%)"; clock runs | | | |
| TC-0863 | NEW: status line is pure display (no buttons anymore); "Pause" and "End" sit in footer left, "Check" with checkmark right; NO "Back" (a stream has no previous step) | | | |
| TC-0864 | NEW: "Pause" in footer: task disappears behind "Paused - take a short break.", clock stops, "Check" gone, Enter does nothing; same button (now "Continue") continues, a half-entered answer still there, clock keeps running | | | |
| TC-0865 | "End" (also during pause) shows evaluation: duration, cards, correct with percent, completed repetitions, newly learned, practiced errors, exercise XP; only button "Back to dashboard" has focus, Enter leads to dashboard; on evaluation no footer | | | |
| TC-0866 | Enter: first Enter checks, second Enter fetches next card; without answer Enter does nothing | | | |
| TC-0867 | NEW, on phone: after "Continue" view jumps to beginning of new card; rotate device: card and footer back in view | | | |
| TC-0868 | If same card comes again in stream, it is freshly answerable (no lock) and counts as new attempt | | | |
| TC-0869 | Hints from a previous run do not count (#3196): reveal hint in a lesson, then open endless mode and answer element without hint: in statistics NOT marked "with hint" | | | |
| TC-0870 | NEW: Extension exercises and Multiple Choice from set appear in stream. With a set containing "Speak & Record" (e.g. adaptive-learner-content or alc-dog-training): card appears, browser asks for microphone, start and stop recording, "Check", then "Continue": stream continues with next card (visual device check on real phone) | | | |
| TC-0871 | Loading state, "no tasks", "Set not downloaded" and errors show usual screens | | | |
| TC-0872 | Check both in browser mode (without server) AND server mode | | | |

### TS-0124 Adaptive Lesson on Runner Shell (EXP-052 Slice 3, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0873 | Open `/adaptive-lesson/<set>` for a set with active errors: head with "Back to dashboard" and lesson title; directly under title transparency block ("This lesson focuses on: ..." and "Based on N active error(s)"); below progress bar "Step 1 of N"; footer looks like in a lesson (chevron "Back" left, at a task "Check" with checkmark right), no pause, no options bar | | | |
| TC-0874 | NEW (#3224): with at least 3 active errors from same lesson adaptive lesson starts with a theory page from this lesson: its text with headings and bold, NOT "This exercise lacks an exercise type"; footer shows only "Continue", no "Check"; "Continue" (or Enter) leads to first task, there "Check" appears | | | |
| TC-0875 | "Back" disabled on first step; after "Continue" leads one step back within same run | | | |
| TC-0876 | NEW: Enter (adaptive lesson previously had no Enter shortcut): first Enter checks an answered task, second Enter continues; without answer Enter does nothing; with Enter shortcut off (Settings > Learning) Enter does nothing | | | |
| TC-0877 | NEW: Back to an already answered step: answer locked (solution visible, no input), footer shows "Continue" instead of "Check", Enter continues; in statistics / error training element counts GENAU EINMAL for this round (re-answering records no second attempt anymore, unlike before) | | | |
| TC-0878 | Back to a NOT YET answered step: remains answerable, "Check" present | | | |
| TC-0879 | NEW, on phone: after "Continue" (or Enter) view jumps to beginning of new step; rotate device: task and footer back in view | | | |
| TC-0880 | Hints from a previous run do not count (#3196): in a lesson reveal a hint, then open adaptive lesson of same set and answer element without hint: in statistics NOT marked "with hint"; a hint IN the session counts | | | |
| TC-0881 | Summary unchanged: score with percent, line "Improvement: +N element(s) mastered in this session!" if elements mastered in session, SRS hint, "Back to dashboard", below "Save as offline lesson"; footer there shows only "Back" | | | |
| TC-0882 | Loading state ("Your errors are being analyzed..."), "Nothing to adapt yet" and "Set not downloaded" show usual screens; NEW: error screen is shared shell screen (friendly hint, raw error only in dev mode, button "Open content browser" instead of "Back to dashboard") | | | |
| TC-0883 | Check both in browser mode (without server) AND server mode | | | |

### TS-0125 Repeat Errors on Runner Shell (EXP-052 Slice 3, #3169)

| TC | Step | Expected Result | OK | BUG |
|----|------|-----------------|----|-----|
| TC-0884 | Finish a lesson with at least two errors, in summary open "Repeat errors": head with "Back to lesson" and title "Repeat errors: <Lesson>"; below progress bar "Step 1 of N" (N = number of wrong tasks); footer looks like in a lesson (chevron "Back" left, "Check" with checkmark right), no pause | | | |
| TC-0885 | NEW: "Back" in footer (previously none here). On first step disabled; after "Continue" leads one step back within same run, as pure look-back | | | |
| TC-0886 | NEW: Back to an already answered step: answer locked (solution visible, no input), footer shows "Continue" instead of "Check", Enter continues; in statistics / error training element counts GENAU EINMAL for this round (no second attempt by re-answering) | | | |
| TC-0887 | Back, BEFORE current step answered, and again forward: this step remains answerable, "Check" present | | | |
| TC-0888 | Enter: first Enter checks an answered task, second Enter continues; without answer Enter does nothing | | | |
| TC-0889 | NEW, on phone: after "Continue" (or Enter) view jumps to beginning of new step; rotate device: task and footer back in view; a very long word in lesson title wraps instead of widening page sideways (#2761) | | | |
| TC-0890 | Hints from a previous run do not count (#3196): a hint revealed in the lesson does NOT mark repetition as "with hint"; a hint revealed in round 1 also counts in next round ("Again?") | | | |
| TC-0891 | Summary: "X/Y now correct!"; all correct: "All errors corrected!" with confetti, "Back to lesson" has focus, Enter leads to lesson; still errors: "Still N errors. Again?" and "Back to lesson"; NEW: footer there shows "Back" (look back on last locked step) | | | |
| TC-0892 | "Again?" plays ONLY still wrong tasks, and they are again answerable (not locked), "Back" disabled on their first step | | | |
| TC-0893 | Blitz round (#2888): title "Blitz round: <Set>", countdown ring directly under title runs per task; after "Check" it stops; on a reopened answered step via "Back" it does not run; "Back to lesson" and end of round lead to set overview; a normal repetition shows no ring | | | |
| TC-0894 | NEW: open page directly (reload address without tasks): title "Repeat errors", "Nothing to repeat - ...", button "Back to dashboard" (previously "Open content browser") | | | |
| TC-0895 | Check both in browser mode (without server) AND server mode | | | |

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
