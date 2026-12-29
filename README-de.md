# Adaptive Learner

[![Version](https://img.shields.io/badge/version-v2.20.1-blue)](https://github.com/astrapi69/adaptive-learner/releases/latest)
[![CI (develop)](https://github.com/astrapi69/adaptive-learner/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/astrapi69/adaptive-learner/actions/workflows/ci.yml?query=branch%3Adevelop)
[![Nachtschicht](https://github.com/astrapi69/adaptive-learner/actions/workflows/red-runs-rollup.yml/badge.svg)](https://github.com/astrapi69/adaptive-learner/actions/workflows/red-runs-rollup.yml)
[![Image](https://img.shields.io/github/v/release/astrapi69/adaptive-learner?label=image)](https://github.com/astrapi69/adaptive-learner/pkgs/container/adaptive-learner)
[![Tests](https://img.shields.io/badge/tests-18266%20grün-brightgreen)](#tests)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-yellow.svg)](LICENSE)
[![Doku](https://img.shields.io/badge/doku-online-blue)](https://astrapi69.github.io/adaptive-learner/docs/)

Eine vollständige adaptive Lernplattform auf Basis des
sechsmethodigen Lernmodells (Asterios Raptis, *Von Theorie zur
Praxis*, Medium-Serie). Wähle die Methode, die zum Lernenden
passt — deduktiv, induktiv, fehlerbasiert, dialogisch, kontextuell
oder KI-adaptiv — durchlaufe in jeder Sitzung einen Sieben-Schritt-
Zyklus, und lass eine Dual-Prompt-KI entscheiden, wann der
Lernende bereit für den nächsten Schritt ist. Auto-Loop in einen
neuen Zyklus, sobald das Thema integriert ist. Bring deinen
eigenen KI-Schlüssel mit (Anthropic / OpenAI / Gemini) und trag
ihn unter Einstellungen > KI ein.

[🇬🇧 English](README.md)

## Dokumentation

Vollständige Dokumentation (Deutsch als Standard unter `/docs/`,
Englisch unter `/docs/en/`):
[**astrapi69.github.io/adaptive-learner/docs/**](https://astrapi69.github.io/adaptive-learner/docs/)

- [Benutzerhandbuch](https://astrapi69.github.io/adaptive-learner/docs/user-guide/getting-started/)
  — wie die App benutzt wird
- [Die Lernmethode](https://astrapi69.github.io/adaptive-learner/docs/concept/philosophy/)
  — warum adaptives Lernen funktioniert
- [Entwicklerhandbuch](https://astrapi69.github.io/adaptive-learner/docs/developer/architecture/)
  — Architektur, Plugins, Mitwirken
- [API-Referenz](https://astrapi69.github.io/adaptive-learner/docs/api/overview/)
  — alle Endpunkte und Modelle
- [Projektziele](docs/reference/GOALS.md): der Zweck, die Grenzen,
  die nicht verhandelt werden, und die Mittel (Englisch)
- [Konfiguration](docs/configuration.md) — Drei-Schichten-Config-
  Kette (env > `secrets.yaml` > DB)
- [App-Ablauf](docs/reference/APP-FLOW.md): jeder Bildschirm, wie man
  ihn erreicht, und die Hauptwege durch die App (englisch)
- [Design-Brief](docs/reference/DESIGN-BRIEF.md): Zielgruppe,
  Gestaltungsprinzipien, visuelles System und offene Designfragen
  (englisch)

## Was du bekommst

Die vollständige, kanonische Feature-Liste lebt auf der Doku-Site:
**[Feature-Übersicht](https://astrapi69.github.io/adaptive-learner/docs/features/overview/)**
(eine Quelle, mit jedem Release aktuell gehalten; dieses README fasst
nur zusammen). In Kurzform:

- **Lern-Kern** - sechs Lernmethoden, ein Sieben-Schritt-Zyklus mit
  Dual-Prompt-Evaluator, Auto-Loop, Methodenwechsel.
- **KI-Tutor-Chat** - assistant-ui-Thread mit gestreamten Antworten,
  Spracheingabe, Vorlesen, Fortsetzung importierter Unterhaltungen;
  eigener Schlüssel (Anthropic / OpenAI / Gemini).
- **Übungen** - sechs Kern-Typen (Matching, Bildauswahl, Freitext,
  Lückentext, Wort-Kacheln, Multiple Choice) plus fünf
  Extension-Typen (Kategorisierung, Fehlerkorrektur, Leseverständnis,
  benoteter Quiz, Audio-Diktat).
- **Lektionen** - sieben Spielmodi (Üben / Prüfung / Auf Zeit /
  Reverse / Zufall / Endlos / Fehler trainieren), SRS-Wiederholung,
  adaptive Lektionen aus eigenen Fehlern, Pause/Fortsetzen.
- **Authoring** - der Create-Lesson-Wizard: bearbeitbare Übungen,
  Buchtext-Ingestion (Einfügen oder EPUB/DOCX/TXT/MD-Upload mit
  Kapitel-Auswahl und Batch-Generierung), KI-Übungsgenerierung mit
  Quality-Gate.
- **Content** - herunterladbare Lektions-Sets aus föderierten
  GitHub-Content-Repos, Community-Sharing per Pull Request,
  Deep-Links und QR-Codes pro Set.
- **Import + Analyse** - Chat-Verlauf-Import (ChatGPT / Claude /
  Gemini / Markdown) mit KI-Analyse zu Curricula, Sitzungen oder
  Offline-Lektionen.
- **Gamification** - XP, gestufte Badges, Serien, tägliche
  Missionen, Celebrations.
- **Exporte + Backup** - Anki, NotebookLM, Learning Repository,
  Markdown-/PDF-Berichte, `.alb`-Backups und verschlüsselter
  `.alk`-Schlüssel-Export.
- **Plattform** - installierbare Offline-PWA, duale Speicherung
  (Browser-IndexedDB oder self-hosted Server), Desktop-Launcher für
  Linux/macOS/Windows, elf UI-Sprachen.
- **Barrierefreiheit** - WCAG-AA-Themes, Tastatur-Navigation,
  Screenreader-Unterstützung, reduzierte Bewegung, Vorlesen (TTS).

## Installation

Vier Wege, Adaptive Learner zu betreiben, in Reihenfolge
zunehmenden Aufwands.

### 1. Online ausprobieren (kein Install)

Die öffentliche PWA läuft im **Local-Modus**: In deinem Browser
gespeichert werden unter anderem dein Lernfortschritt, deine
Statistiken, deine Einstellungen und deine API-Schlüssel. Teile
davon erhalten andere nur, wenn eine Funktion sie braucht, zum
Beispiel GitHub, wenn die App beim Start von selbst nach neuen
Inhalten fragt. Ein Beispiel sind auch KI-Aufrufe: Sie gehen direkt
aus deinem Browser an deinen KI-Anbieter, etwa Anthropic, OpenAI
oder Google Gemini, mit deinem eigenen API-Schlüssel und ohne Umweg
über einen Server des Betreibers. Eine Installation braucht es
nicht.

[**Live-App öffnen →**](https://astrapi69.github.io/adaptive-learner/)

Sobald du auf dem Dashboard bist, zeigen Chrome, Edge und
andere Chromium-Browser oben eine Karte „Zum Startbildschirm
hinzufügen“ mit „Installieren“; auf iPhone und iPad zeigt
Safari dort den Hinweis „Als App installieren“ (Teilen, dann
„Zum Home-Bildschirm“). Nimmst du an, wird Adaptive Learner
zu einer eigenständigen PWA, die du vom Desktop oder
Handy-Startbildschirm aus startest.

### 2. Desktop-App (nativer Launcher)

Vorgebaute Single-Binary-Executables, die das Backend für
dich verwalten und die App in deinem Standardbrowser öffnen.
Der Launcher steuert Docker selbst: Docker muss installiert
sein und laufen, Docker- oder Compose-Befehle brauchst du
aber keine. Die Startanleitung je Plattform (Ausführungsrecht
unter Linux, Gatekeeper unter macOS, SmartScreen unter
Windows, Prüfsumme verifizieren) steht unter
[Desktop-Launcher starten](https://astrapi69.github.io/adaptive-learner/docs/install/launcher/).

Download vom
[**neuesten GitHub-Release**](https://github.com/astrapi69/adaptive-learner/releases/latest):

| OS | Asset | Ausführen |
|---|---|---|
| Linux | `adaptive-learner-launcher` | `chmod +x adaptive-learner-launcher && ./adaptive-learner-launcher` |
| macOS | `adaptive-learner-launcher-macos.zip` | Entpacken, dann Doppelklick (oder `./adaptive-learner-launcher` im Terminal) |
| Windows | `adaptive-learner-launcher.exe` | Doppelklick |

Jedes Release liefert auch eine `.sha256` neben jedem
Binary zur Integritätsprüfung. Der Launcher lädt beim
ersten Start das veröffentlichte App-Image von
`ghcr.io/astrapi69/adaptive-learner` (auf deinem Rechner
wird nichts gebaut) und startet die App unter
`http://localhost:8501`. Deine Provider-API-Keys trägst du
unter Einstellungen > KI ein; sie liegen verschlüsselt im
Daten-Volume der App und überstehen Updates. Eine
`secrets.yaml` auf dem Host liest der Container des
Launchers nicht; diese Datei gilt nur für ein Backend, das
aus dem Quellcode läuft (siehe
[Konfiguration](docs/configuration.md)).

### 3. Docker (self-hosted)

Voraussetzung: Docker (Docker Desktop oder Docker Engine
mit Compose).

**Linux / macOS:**

```bash
curl -fsSL https://raw.githubusercontent.com/astrapi69/adaptive-learner/main/install.sh | bash
```

**Windows (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/astrapi69/adaptive-learner/main/install.ps1 | iex
```

Beide Skripte klonen das getaggte Release nach
`~/adaptive-learner/`, erzeugen einen
`ADAPTIVE_LEARNER_SECRET_KEY` (Fernet-Verschlüsselung at
rest), bauen die Docker-Images und starten den Stack unter
`http://localhost:8501` (ein Port, ein Container; FastAPI
liefert das statische Frontend und `/api/*` selbst).
Standardmäßig ist der Port an `127.0.0.1` gebunden, die App
ist also nur von diesem Rechner aus erreichbar. Sie hat keine
Anmeldung: Um sie von anderen Geräten aus zu erreichen, setze
bewusst `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` in
`~/adaptive-learner/.env`, nur in einem Netz, dem du
vertraust, oder hinter einer eigenen Anmeldeschicht (Reverse
Proxy mit Basic Auth, VPN).

```bash
cd ~/adaptive-learner
./stop.sh   # docker compose down
./start.sh  # docker compose up -d
# Deinstallation: ./stop.sh && cd ~ && rm -rf adaptive-learner
```

### 4. Entwickler-Setup (Source-Build)

Manuelles Poetry-+-Bun-Setup für Mitwirkende.
Voraussetzungen: Python 3.12, Node ≥24, Poetry, Bun 1.4+, Make.

```bash
git clone git@github.com:astrapi69/adaptive-learner.git
cd adaptive-learner
make install   # Poetry + Bun + alle 14 Plugins als Path-Deps
make dev       # Backend :18001 + Frontend :15174 (Vite-Dev-Server)
```

Vollständige Setup-Anleitung unter
[docs/developer/setup](https://astrapi69.github.io/adaptive-learner/docs/developer/setup/).

## Tech-Stack

| Schicht | Technologie |
|---|---|
| Backend | Python 3.12, FastAPI ^0.141, SQLAlchemy ^2.0, Pydantic v2, Alembic, aiosqlite, cryptography (Fernet), platformdirs, Poetry |
| Frontend | React 19, TypeScript 6 (strict), Vite 8, React Router 8, react-toastify, Recharts 3, TipTap 3 + offizielle Erweiterungen, Dexie 4 (IndexedDB), html5-qrcode, sql.js + jszip |
| PWA | vite-plugin-pwa, Workbox SW, Manifest + Maskable-PNG-Icons |
| Plugins | pluginforge ^0.10.0 (PyPI), identitätsgegated über `target_application = "adaptive_learner"` |
| KI-Anbieter | Anthropic SDK, OpenAI SDK, google.genai 2.x |
| Launcher | PyInstaller, cross-OS (Linux + macOS + Windows) |
| Testing | pytest ^9, Vitest 5 (happy-dom), Playwright (E2E-Smoke) |
| Tooling | Poetry, Bun, Docker, Make, ruff, pre-commit |

## Ausgelieferte Plugins

14 Plugins, alle unter `plugins/`. Routen werden unter
`/api/plugins/<name>/*` eingebunden.

| Plugin | Routen | Zweck |
|---|---|---|
| ai-anthropic | hook-only | `ai_complete*` für `claude-*` |
| ai-openai | hook-only | `ai_complete*` für `gpt-*` |
| ai-gemini | hook-only | `ai_complete*` für `gemini-*` |
| assessment | /questions, /evaluate, /profile/{id} | 12-Frage-Profil → Sechs-Methoden-Gewichte |
| session | /start, /{id}/message, /message/stream, /rate, /end, /switch, /pronunciation/* | 7-Schritt-Zyklen, Dual-Prompt-Eval, Streaming, Auto-Loop, Aussprache-Bewertung |
| tracking | /progress/{id}, /commits/{id} | Pro-Projekt-Aggregate + Schritt-Evaluations-Insights |
| tools | /recommendations/{id}, /spaced/{id} | Methoden-bezogene Tool-Liste + Spaced-Practice |
| gamification | /xp/*, /badges/*, /streak/*, /reset | XP + 28 abgestufte Abzeichen + Serien-Heatmap |
| anki | /cards CRUD, /extract/{session,conversation}, /mark-exported | KI-extrahierte Karteikarten + .apkg-Export |
| notebooklm | /questions CRUD, /generate/{session,project}, /study-guide/{id} | Aktive-Recall-Fragen + Studienführer + ZIP-Export |
| learning-repo | /render/{id}, /export-zip/{id}, /persist/{id} | Git-gestütztes Lern-Repository (Markdown-Artefakte + optionaler Commit) |
| content-loader | /sets, /sets/{src}/{id}/download, /sets/{src}/{id}/lessons | Lädt strukturierte Lektionssets aus öffentlichen GitHub-Repos; lokal gecacht |
| missions | /templates, /today/{user_id}, /regenerate/{user_id} | Tägliche adaptive Missionen, gegen vorhandene Daten ausgewertet |

## Nützliche Make-Targets

```bash
make dev               # Backend (18001) + Frontend (15174)
make test              # Backend + Plugins + Vitest (Anzahl: siehe Tests)
make test-coverage     # Opt-In-Coverage (CI nachts)
make sync-versions     # Version in jede abgeleitete Datei übertragen
make sync-i18n         # Backend-YAML → Frontend-JSON-Bundles
make docs-serve        # MkDocs-Preview auf :8000 mit Hot-Reload
make prod / prod-down  # docker-compose-Stack
```

E2E-Smoke: `cd e2e && npx playwright test --project=smoke`
(die Specs unter `e2e/smoke/`).

## Tests

Das Abzeichen oben nennt eine Größe, keine Stärke: Es zählt grüne
Tests. Wie viel die Suite tatsächlich fängt, prüft das Mutationstesten
(Frontend-Logikschichten, nächtliche verschränkte Shards via Stryker);
dessen Berichte sind CI-Artefakte je Shard, keine einzelne Rate -
darum trägt die Mutationsrate kein Abzeichen (#2257).

Verifiziert am 2026-12-28 (v2.20.0):

| Suite | Anzahl |
|---|---|
| Backend (pytest) | 3543 |
| Plugins (14 × pytest) | 1173 |
| Frontend (Vitest) | 13550 |
| **Gesamt** | **18266** |

Plus die Playwright-Smoke-Specs unter `e2e/smoke/`, die unter
anderem abdecken: Landing,
Onboarding+Assessment, Sitzung (3-Chunk-SSE), Curriculum,
Einstellungen, Mobile-Viewports, Sync-Pairing, Backup-Roundtrip,
Multi-Cycle-Auto-Loop, Import + Analyse, MD-Export, Subjects/
Tags-Filter, Rich-Text-Notizen, Modellauswahl — plus ein separates
Dexie-Modus-Release-Gate (`make test-dexie-smoke`), das jede
navigierbare Route gegen den GitHub-Pages-Build durchläuft.

## Lokale Projekt-Referenzen

- [`CLAUDE.md`](CLAUDE.md) — Entwicklungs-Leitfaden für
  Claude Code (unter 10K, Single-Line-State-Pointer).
- [`docs/configuration.md`](docs/configuration.md) —
  Drei-Schichten-Config-Kette.
- [`STATUS.md`](STATUS.md) — wo das Projekt steht: woran gearbeitet
  wird, was worauf wartet, der Plan. Hier anfangen.
- [`BOARD.md`](BOARD.md) — jedes offene Issue, nach Priorität.
- [`docs/adaptive-learner-project-reference.md`](docs/adaptive-learner-project-reference.md)
  — Originalplan + ausgelieferte Architektur.

Benutzergerichtete Prosa lebt auf der
[**Doku-Site**](https://astrapi69.github.io/adaptive-learner/docs/);
die In-Repo-Dateien oben sind für Mitwirkende.

## Status

Aktive Entwicklung. Wo das Projekt gerade steht, woran gearbeitet wird, was
worauf wartet und der Plan, steht in [`STATUS.md`](STATUS.md); jedes offene
Issue steht in [`BOARD.md`](BOARD.md).

Das aktuelle Release ist **v2.20.1**. Es behebt einen Fehler im Launcher unter
Linux: Das Aufräumen löscht nicht mehr die Daten einer Installation aus dem
Quellcode ([`changelog/releases/v2.20.1.md`](changelog/releases/v2.20.1.md)).
Neu in v2.20.0: **Aus Listen, die du schon hast,
werden Lektionen**: Du fügst eine Tabelle aus Excel, LibreOffice oder Google
Sheets ein oder wählst eine CSV-Datei, sagst, was in welcher Spalte steht,
und die App baut die Lektionen. Ein eigenes Set geht über das Teilen-Menü des
Systems an andere, beim Erstellen einer Lektion steht die Übung so neben dem
Editor, wie Lernende sie sehen, und ein Lückentext lässt sich durch Tippen,
Auswählen oder aus einer Wortbank beantworten. Die Statistik zeigt, wie viel
du noch weißt, wenn eine Wiederholung fällig wird, und wie viel das pro
Lernstunde ist. Backups sind kleiner: Ein heruntergeladenes Set steht als
Verweis darin und wird beim Einspielen neu geladen. Vollständige Notizen:
[`changelog/releases/v2.20.0.md`](changelog/releases/v2.20.0.md).

Frühere Releases, neueste zuerst (vollständige Details in
[`changelog/releases/`](changelog/releases/)):

- **v2.19.0** - ein Tagesplan bringt fällige Wiederholungen und die nächsten Lektionen in deiner Lernzeit unter, jeder Wiederholungsschritt bietet die Theorie seiner Lektion an, eine kompakte Kopfzeile in Lektionen am Handy, Backups sichern nur die aktuelle Person.
- **v2.18.0** - „Auf die Sicherung zurücksetzen" bringt das Gerät nach einer Bestätigung auf den Stand des Backups, die Wiederholung legt Elemente still, die sie nicht abfragen kann, oder zieht sie um, ein geteiltes Set bekommt einen kurzen Link.
- **v2.17.1** - Impressum und Datenschutzerklärung nennen die richtige Kontaktadresse, in allen acht Hilfesprachen.
- **v2.17.0** - Datenschutz-Release: die Datenschutzerklärung neu geschrieben, in allen acht Hilfesprachen, die Dokumentationsseiten laden nichts mehr von anderen Servern als GitHub Pages, ein Fehlerbericht enthält Umgebungsinformationen und Aktionsverlauf nur, wenn du sie ankreuzt; das Lektionsende führt zum Korrigieren der Fehler, eigene Bewertungsregeln eines Sets bewerten die Prüfung, Backups enthalten verbundene Repositories, eingelöste Einladungen und KI-Prüfberichte.

- **v2.16.0** - Fehler, die bisher verschwanden, sagen, was los ist (eine gescheiterte Tutor-Antwort, ein Verlauf, der nicht geladen werden konnte, eine abgestürzte Seite, Aktionen in den Einstellungen, Exporte, Lektionsfortschritt), Übungseditor, Teilen-Prüfung und Repository-Prüfung folgen dem Regelwerk der Content-Engine, Backups enthalten jedes gespeicherte Feld und lassen sich zwischen Desktop-App und Browser-Version wiederherstellen, Telefon-Korrekturen für das kompakte Menü unter 1280 px und das Dashboard.
- **v2.15.0** - parametrische Übungen, deren Werte bei jedem Versuch neu gezogen werden, drei neue Übungstypen (Hotspot, Parsons, Sortieren) unter "Lektion erstellen", Erklärungen nach einer Antwort, eine kompakte Zusammenfassung am Lektionsende mit Ausführlicher Auswertung, Einstellungen in beschrifteten Abschnitten, Aktualisieren unter Meine Inhalte spielt alle verfügbaren Set-Updates auf einmal ein, Impressum und Datenschutzerklärung auf Deutsch und Englisch.
- **v2.14.0** - optionaler Spielmodus (Combo-Streaks, Checkpoints, Antwort-Physik, Herzen/Countdown) mit per XP freigeschalteten Arcade-Minispielen, Farbvarianten für das Maskottchen und Avatar-Presets/-Rahmen, Set-Seiten mit Lektionsfortschritt und eine Set-Abschluss-Übersicht, drei Audio-/Sprach-Extension-Typen im Erstellungs-Assistenten.
- **v2.13.0** - Aufgaben-Typ-Konvertierung direkt im Lesson-Editor, eine auffindbare "Als Kopie bearbeiten"-Aktion für heruntergeladene Content-Sets, eine große UI-Konsolidierung (gemeinsame Settings-/Modal-/DashboardCard-Komponenten, shadcn Button), FastAPI-0.141- + TipTap-3.30-Dependency-Auffrischung.
- **v2.12.0** - ein abgeschlossenes Set als neuen Durchgang starten, wobei der Wiederholungsverlauf erhalten bleibt, Schlüssel-Import aus einem Topos-`.alk`-Export, Perplexity als KI-Anbieter im Backend.
- **v2.11.0** - Lernfortschritt an stabilen Identitäten verankert (einmalige lokale Migration), sodass Inhaltskorrekturen keine Wiederholungskarten mehr verwaisen lassen; überarbeitete Zuordnungsübung.
- **v2.10.0** - Sicherheits-Release: Die App ist nur noch unter `127.0.0.1` und damit nur vom eigenen Rechner aus erreichbar statt auf jeder Netzwerkschnittstelle.
- **v2.9.0** - der heruntergeladene Launcher lässt sich auf Desktops ohne Systemleiste wieder schließen.
- **v2.8.2** - Sicherheits-Patch auf v2.8.0: keine weiße Seite mehr im Image-Modus, und der nackte Container startet nicht mehr im Debug-Modus.
- **v2.8.0** - Vertriebswechsel: der Desktop-Launcher bezieht jetzt ein veröffentlichtes, je Architektur verifiziertes Image aus der GHCR statt auf dem Gerät zu bauen, abgesichert durch einen Volume-Migrations-Stopp; Bildbeschreibungs-Aufgaben (`ext:al-image-description`), Löschen einzelner Lektionen, ein Set-Update-Wächter gegen still verwaisenden Lernfortschritt.
- **v2.6.x** - Sitzungs-Chat neu auf assistant-ui aufgebaut, Buch-Pfad von Create-Lesson zum echten Ingestion-Werkzeug (Buchdatei-Upload, Kapitel-Mehrfachauswahl, Batch-Generierung), Diktat-Authoring mit Audio-Upload komplettiert.
- **v2.5.0** - Create-Lesson wurde ein vollwertiger Aufgaben-Editor (jeder Kern-Aufgabentyp bearbeitbar, Aufgaben von Hand ergänzbar, ein Extension-Authoring-Assistent für alle KI-autorierten Extension-Typen plus `ext:al-dictation`); PWA-Updates und KI-Schlüssel-Tresor wurden als konsumierte npm-Pakete ausgelagert (`@astrapi69/pwa-update`, `@astrapi69/ai-key-vault`).
- **v2.4.0** - Create-Lesson-Authoring-Upgrade (Wissens-Lektion aus eingefügtem Text, Bearbeiten/Kombinieren eigener Lektionen, Karten-Bild-Upload), Freitext-Aufgaben mit mehreren akzeptierten Antworten samt KI-Zweitmeinung, Engine neu auf 0.13.0 (Schema 1.8) gepinnt für Bild-Uploads in Bildauswahl-Aufgaben.
- **v2.3.0** - EXP-044-CSS-Concern-Split (byte-identitätsgegated), überarbeitete Lesson-Player-UX, Listen-First-Audio-Aufgaben, gehärteter Lektions-/Set-Import/-Export.
- **v2.2.0** - eine Extension-Aufgaben-Stufe (vier KI-autorierte Typen), natives `multiple_choice`, Lesson-Schema/-Typen aus `learn-content-engine` konsumiert, ein föderiertes Content-Repository-Register.

Ebenfalls ausgeliefert: das **Content-Hub**-Redesign (Discover /
Meine Inhalte / Import-Tabs, Listen-/Raster-Umschalter, eine kompakte
Such-/Filterleiste), das vollständige **Lesson-Modus-System**
(Practice / Exam / Timed / Reverse / Shuffle / Endless +
Train-Errors), **Cloze-Mehrfachauswahl**, ein SRS-Intervall-Boost im
Exam-Modus, **passphrasenverschlüsselter `.alk`**-Schlüsselexport und
eine Bereinigung der primären Navigation (eine Nav pro Viewport).

## Unterstütze dieses Projekt

Adaptive Learner wird von einer einzelnen Person entwickelt und
gepflegt. Wenn es dir hilft, sind Spenden willkommen und fließen
direkt in Entwicklungszeit - siehe [`DONATE-de.md`](DONATE-de.md)
([`DONATE.md`](DONATE.md) für Englisch) für alle Kanäle (GitHub
Sponsors, Liberapay, Ko-fi, PayPal) und die Beweggründe dahinter.

## Herkunft

Die Plugin-Loader-Infrastruktur, geschichtete Architektur,
Test-Disziplin und der Python+React-Stack wurden im März
2026 aus [Bibliogon](https://github.com/astrapi69/bibliogon)
v0.33.0 extrahiert. Die Bibliogon-Buchdomänen-Modelle und
ihre Plugins wurden entfernt; Adaptive Learner ist auf der
Domänenebene (Lernsitzungen, Curricula, Assessment,
KI-Integration) komplett eigenständig. Die Launcher-Form
wurde übernommen; die Anwendung ist eine separate Codebasis.

## Lizenz

MIT — siehe [LICENSE](LICENSE).
