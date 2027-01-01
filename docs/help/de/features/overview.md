# Feature-Übersicht

Diese Seite ist die kanonische Antwort auf die Frage "was kann Adaptive
Learner eigentlich alles?". Sie listet alle größeren nutzersichtbaren
Fähigkeiten der App, thematisch gruppiert, und wird mit jedem Release
aktuell gehalten. Andere Stellen (README, die einzelnen Hilfeseiten)
verweisen hierher, statt eigene Kopien dieser Liste zu pflegen.

## Lern-Kern

- **Sechs Lernmethoden** (deduktiv, induktiv, fehlerbasiert, dialogisch,
  kontextuell, KI-adaptiv) mit eigenen KI-Prompts pro Methode und
  Schritt.
- **Sieben-Schritt-Zyklus** pro Sitzung: Eingabe, Versuch, Fehler,
  Feedback, Anpassung, Wiederholung, Integration. Ein
  Dual-Prompt-Evaluator bewertet jeden Turn und entscheidet über
  Voranschreiten, Wiederholen, Überspringen oder Zurückgehen.
- **Auto-Loop** (Desktop-App): Ist ein Thema integriert, wählt die
  Sitzung ein neues Unterthema und startet einen frischen Zyklus (pro
  Sitzung begrenzt). In der Browser-Version bleibt die Sitzung bei
  Schritt 7; die Sitzungsseite weist darauf hin.
- **Methodenwechsel**: Stagnationserkennung empfiehlt eine andere
  Methode, wenn die Bewertungen abflachen; Annahme per Klick.
- **Einstufungs-Assessment** (optional, unterbrechbar und fortsetzbar)
  berechnet ein Sechs-Methoden-Lernprofil; ein Zwei-Felder-Schnellstart
  funktioniert auch ohne.

Siehe [Lernsitzungen](../user-guide/learning-session.md) und
[Die Lernmethode](../concept/philosophy.md).

## KI-Tutor-Chat

- **Sitzungs-Chat auf assistant-ui-Basis**: gestreamte
  Token-für-Token-Antworten, Markdown-Rendering, Theming und
  vollständige Lokalisierung.
- **Voice**: Mikrofon-Diktat in den Chat, Vorlesen der Antworten und
  ein eigener Aussprache-Übungsmodus.
- **Bring your own key**: Anthropic Claude, OpenAI GPT und Google
  Gemini als separate Provider-Plugins, dazu Perplexity im Server-Modus
  (die Desktop-App; der Browser kann Perplexity nicht direkt aufrufen);
  Live-Modell-Discovery mit
  Empfohlen/Alle-Auswahl; Schlüsseltest pro Anbieter und ein
  Schlüssel-Tresor mit Rollback.
- **Importierte Unterhaltungen als Tutor-Sitzung fortsetzen**, mit
  ursprünglichem Thema und Analyse-Kontext.
- **"KI fragen"** zu Theorieblöcken und Übungen; KI-Antworten immer in
  der UI-Sprache des Lernenden.

## Übungstypen

Sechs Kern-Typen, die jedes Set nutzen kann, plus zwölf Extension-Typen,
die ein Set mitbringen kann:

| Kern-Typ | Was der Lernende tut |
|---|---|
| Matching | Begriffe über zwei Spalten paaren (Start von beiden Seiten) |
| Bildauswahl | Das passende Bild wählen |
| Freitext | Antwort tippen (Tippfehler-Toleranz, mehrere akzeptierte Antworten, optionale KI-Zweitmeinung) |
| Lückentext (Cloze) | Lücken tippen, auswählen oder mehrfach auswählen |
| Wort-Kacheln | Antwort aus gemischten Kacheln zusammensetzen (Touch-Drag) |
| Multiple Choice | Einfach- oder Mehrfachantwort |

| Extension-Typ | Was der Lernende tut |
|---|---|
| Kategorisierung | Elemente in Gruppen sortieren |
| Fehlerkorrektur | Den Fehler im Satz finden und korrigieren |
| Leseverständnis | Text lesen, Fragen beantworten |
| Benotetes Quiz | Ein bewertetes Mini-Quiz |
| Diktat | Hören und tippen, was gesagt wurde |
| Bildbeschreibung | Beschreiben, was ein Bild zeigt |
| Sprechen & aufnehmen | Etwas laut sagen und aufnehmen |
| Sortieren | Elemente in die richtige Reihenfolge bringen |
| Parsons (Code sortieren) | Codezeilen in die richtige Reihenfolge bringen |
| Hotspot | Die richtige Stelle in einem Bild antippen |
| Hörauswahl | Mehrere Wörter hören und das passende für die Lücke wählen |
| Hörkacheln | Zuhören und die Übersetzung aus Wortkacheln bauen |

- Übungen sind **richtungsbewusst** (erkennen vs. produzieren), zeigen
  einen **Schwierigkeits-Indikator pro Übung**, unterstützen **Code-
  und Formel-Inhalte** mit Syntax-Highlighting und bieten
  **Listen-First-Audio**-Varianten.
- Falsche Antworten bekommen **Token-Diff-Feedback**; Hinweise sind
  gestaffelt und kosten XP.

Siehe [Lektionen](../user-guide/lessons.md) für die Lernenden-Sicht.

## Lektionen und Lernmechanik

- **Sieben Arten, eine Lektion oder ein Set zu spielen**: Üben, Prüfung
  (verzögertes Feedback, Bestanden/Nicht-bestanden-Urteil, XP-Bonus),
  Auf Zeit, Reverse, Zufall (verschachtelt), Endlos und ein
  freigeschalteter "Fehler trainieren"-Modus, der nur das Falsche
  wiederholt.
- **Spaced Repetition (SRS)** auf fehlergranularer Historie:
  Wiederholungs-Warteschlange, richtungsbewusste Meisterschaft,
  Prüfungsmodus-Intervall-Boost und konfigurierbare Länge der
  Wiederholungssitzung.
- **Adaptive Lektionen** auf Abruf aus den eigenen Fehlermustern
  (regelbasiert, offline, ohne API-Schlüssel).
- **Fehler-Replay und eine Korrekturrunde** am Lektionsende üben genau
  die Wörter, die daneben gingen.
- **Lektions-Flusskontrolle**: pausieren, am exakten Schritt
  fortsetzen, Autosave und ein Widget für pausierte Lektionen auf dem
  Dashboard.
- **Set-Abschluss-Übersicht**: nach der letzten Lektion eines Sets jeder
  Fehler des ganzen Sets in einer Ansicht - Summen, nach Lektion, nach
  Wortschatz und Grammatik und die Elemente, die dir immer wieder
  misslingen, mit deiner letzten falschen Antwort neben der richtigen.
- 0-3-Sterne-Bewertung, Favoriten, Nächste-Schritte-Vorschläge,
  Auto-Teilung übergroßer Lektionen und Theorie-Rücksprünge aus
  Übungen.

Siehe [Set-Abschluss-Übersicht](set-summary.md).

## Lektionserstellung (Create-Lesson)

- **Tabelle importieren**: eine eingefügte Tabelle oder CSV-Datei mit
  Vorder- und Rückseite, Beispielsätzen und Bildern wird direkt zu
  Lektionen, ohne Wizard und ohne API-Schlüssel
  ([Anleitung](../content-creation/overview.md)).
- **Anki-Stapel importieren**: ein Stapelpaket (`.apkg`) mit Vorder- und
  Rückseite, Lückentext-Notizen und Bildern wird direkt zu Lektionen,
  ohne API-Schlüssel
  ([Anleitung](../content-creation/overview.md#import-anki)).
- **Ein Wizard ohne API-Schlüssel** baut eine vollständige, teilbare
  Lektion: Karten-Editor mit Drag-and-Drop und CSV-Import, Bild-Upload
  pro Karte, Vorlagen, Entwurfs-Autosave und Vorschau im echten
  Lektions-Player.
- **Jede Übung ist bearbeitbar**: alle Kern-Typen lassen sich nach der
  Generierung editieren, von Hand ergänzen und ausbalancieren; ein
  **Extension-Authoring-Assistent** deckt zehn der zwölf Extension-Typen ab,
  inklusive Audio-Datei-Upload für das Diktat.
- **Buchtext-Ingestion**: Lehrbuchtext einfügen oder eine Buchdatei
  hochladen (EPUB, DOCX, TXT, Markdown) mit Kapitel-Auswahl,
  Mehrfachauswahl erkannter Abschnitte, automatischer
  Ausschluss-Heuristik für Vor- und Nachspann und
  Batch-Lektionsgenerierung pro Abschnitt.
- **KI-Übungsgenerierung** (eigener Schlüssel) mit deterministischem
  Quality-Gate, Regenerieren-mit-Feedback und Batch-Generierung für ein
  ganzes Set.
- **Eigene Lektionen verwalten**: jede Lektion eines
  Multi-Lektions-Sets über eine Lektionsauswahl bearbeiten, eigene Lektionen zu einem
  Set kombinieren und eine Inhalts-Domäne wählen (Sprachen plus
  Wissensdomänen).
- **Mentor-Modus**: beim Durchspielen einer eigenen Lektion notierst
  du, was wo nicht stimmt; die Notizen werden auf der Zusammenfassung
  zur Abarbeitungsliste und im Editor abgearbeitet, ohne deinen
  Lernfortschritt anzutasten.

Siehe [Lektionen erstellen](../content-creation/overview.md) und
[Mentor-Modus](../content-creation/mentor-mode.md).

## Import und Analyse

- **Chat-Verlauf-Import** aus ChatGPT, Claude, Gemini sowie beliebigem
  Markdown oder eingefügtem Text.
- **KI-Analyse** extrahiert Thema, Schwächen, Fehlermuster, die
  empfohlene Methode, Vokabular und einen Lehrplan-Vorschlag.
- Ein Klick erzeugt ein **Curriculum**, startet eine **gezielte
  Sitzung** oder wandelt die Analyse in eine **wiederspielbare
  Offline-Lektion** um.

## Content-Verwaltung

- **Content-Hub** mit den Tabs Entdecken / Meine Inhalte / Import /
  Erstellen, Listen- oder Kachelansicht und einer Such-/Filterleiste
  (Sprache, Niveau, Bereich, Vertrauen, Quelle).
- **Herunterladbare Lektions-Sets** aus öffentlichen
  GitHub-Content-Repositories, offline gecacht; Sets lassen sich über
  ein Manifest-Sichtbarkeits-Flag ausblenden.
- **Föderierte Repositories**: mehrere eigene oder fremde Content-Repos
  verbinden (private Repos per Token), ein Bereich mit empfohlenen
  Repos und Trust-Badges pro Quelle.
- **Community-Sharing**: ein vierstufiger Share-Assistent öffnet einen
  echten Pull Request gegen ein Content-Repo, mit intelligenter
  Platzierung und Duplikat-Erkennung; Einladungscodes ermöglichen
  privates Teilen für Coaches.
- **Deep-Links und QR-Codes pro Set**, eine Lernpfad-Ansicht mit
  Meisterschaft pro Set, Buchempfehlungen pro Domäne und ein
  Buch-Begleiter-Bereich pro Set.

Siehe [Content-Browser](content-browser.md),
[Inhalte entdecken](discover.md) und
[Content-Repositories](content-repos.md).

## Gamification

- **XP und Level** mit sichtbarem XP-Badge und Belohnung pro Lektion.
- **Gestufter Badge-Katalog** (Bronze/Silber/Gold; gesperrte Badges
  bleiben sichtbar mit Freischalt-Hinweis).
- **Serien** mit Heatmap und **tägliche Missionen** (bis zu drei
  adaptive Ziele pro Tag).
- **Celebrations**: verdientes, in der Intensität einstellbares Lob,
  Meilenstein-Overlays, optionale Sounds, alles
  reduced-motion-sicher.
- **Spielmodus**: verspielte Lektionen mit sichtbarer Antwort-Serie,
  eigenen Sounds, optionalen Herzen und Countdown, Serien-Bonus-XP und
  dem Maskottchen Lernfunke mit Farbvarianten, die sich mit Level,
  Badges oder XP freischalten.
- **Arcade**: vier kurze Minispiele über eine Dashboard-Karte -
  Lern-Memory mit Paaren aus deinen eigenen Lektionen (frei), dazu
  Tic-Tac-Toe, Snake und Simon, freigeschaltet mit XP. Die Spiele selbst
  bringen keine XP.
- **Avatar**: ein eigenes Bild hochladen oder eine von acht
  vorgefertigten Figuren wählen, mit Zierrahmen, die sich mit Level,
  Serie oder XP freischalten.

Siehe [Lob und Belohnungen](../user-guide/celebrations.md) und
[Arcade](arcade.md).

## Exporte und Backup

- **Anki**: KI-extrahierte Karteikarten, in der App geprüft, als `.apkg`
  exportiert; die Karten einer Lektion als `.txt` aus der
  Lektions-Zusammenfassung.
- **NotebookLM**: ein ZIP mit Zusammenfassung, Vokabular, Regeln,
  Fehlern, Karteikarten und Sitzungen, plus Active-Recall-Fragen und
  Study-Guide.
- **Learning Repository**: Markdown-Artefakte pro Projekt (README,
  Statistiken, Spickzettel, Roadmap), als ZIP herunterladbar oder im
  Server-Modus per Git committet.
- **Fortschrittsberichte** als Markdown oder PDF; Lektionsergebnisse
  für KI-gestütztes Weiterüben exportierbar; natives Teilen-Sheet für
  Ergebnisse.
- **Backups**: `.alb`-ZIP-Backup über die gesamte Datenfläche,
  Speichern-auf-Datenträger, Wiederherstellung beim ersten Start,
  Online-zu-Lokal-Migration und ein separater, Passphrase-
  verschlüsselter `.alk`-Export für KI-Schlüssel.

Siehe [Backup und Wiederherstellung](backup.md).

## Plattform

- **Progressive Web App**: installierbar, offline-fähig,
  Service-Worker-Updates mit Update-Banner, läuft vollständig im
  Browser.
- **Zwei Speichermodi**: Local-First (alles in IndexedDB, KI-Aufrufe
  gehen direkt zum Anbieter) oder das Backend der Desktop-App (FastAPI
  mit SQLite).
- **Desktop-Launcher** für Linux, macOS und Windows: Docker-basiertes
  Ein-Klick-Self-Hosting mit kontextbewusster Docker-Erkennung und
  Selbstdiagnose.
- **Elf UI-Sprachen**, vollständig übersetzt, mit durchsuchbarer
  Sprachauswahl.
- **Offenes Inhaltsformat**: Lektionen sind reines JSON, validiert
  gegen ein veröffentlichtes Schema; die App konsumiert die
  Content-Engine als Paket.

Siehe [Installation](../install/launcher.md).

## Barrierefreiheit und UX

- **WCAG-AA-geprüfte Themes** (hell, dunkel, farbige Presets,
  Betriebssystem-Automatik), abgesichert durch automatisierte
  Kontrast-Checks.
- **Tastatur zuerst**: globale Shortcuts mit Hilfe-Overlay, Enter
  schaltet in Lektionen weiter, Tab springt durch Lückentext-Lücken.
- **Screenreader-Unterstützung**: Landmarks, ARIA-Labels und
  Live-Regionen, ein Seitentitel pro Seite in der UI-Sprache
  („Einstellungen - Adaptive Learner"), Daten-Tabellen zu Diagrammen,
  Dialog-Fokus-Management.
- **Reduzierte Bewegung** wird überall respektiert; Vorlesen (TTS) für
  Lektionen und Chat.
- **Kontextsensitive In-App-Hilfe**: das Hilfe-Panel öffnet den Artikel
  zur aktuellen Ansicht; jeder Artikel verlinkt auf diese
  Dokumentations-Site.
