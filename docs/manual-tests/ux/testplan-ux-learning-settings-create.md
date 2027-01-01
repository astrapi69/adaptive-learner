# Testplan: Lernen — Settings, Navigation, Zusammenfassung, Create-Lesson — PRIO 4

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 4
- **Issues**: #2956, #2959, #2962, #3122, #2961, #2479, #2757, #2496, #3125, #2125, #2654, #2655, #2656, #3356, #3839, #1672, #1681, #1685, #2755, #1745, #2510, #2522, #2992, #1946, #2036, #1927, #1949, #2353, #2355, #2356, #1740, #2519, #1919, #1967, #1970, #1971, #2061, #1989, #1860, #1741, #1721, #1730, #1716, #1929, #1724, #2384, #1674, #1756, #1852, #1887, #2817, #1895, #2508, #1911, #2095, #3002, #3012, #3007, #3006, #2904, #3001, #3081, #2985, #3092, #3339, #3355, #1888, #3387, #3389, #2511, #3072, #1763, #1764, #1644, #3075, #3364, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #3055, #3043, #2799, #2786, #3123, #3126, #2955, #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #3425, #3426, #3431, #4023, #4141, #4278, #3927, #4320
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

> Dieser und der nächste Abschnitt gelten für die älteren Testfälle. Beginnt ein Testfall mit „Du brauchst“,
> nennt er alles selbst, und einmal in der Vorschau genügt.

| Was | Details |
|-----|---------|
| Gerät | iPhone (iOS PWA/Standalone) + Desktop/Ubuntu |
| Version | Aktueller develop-Stand bzw. aktuelle Release |
| Inhalt | Offizielle Content-Sets, eigene Lektionen, Sets mit Fortschritt |
| Spielmodus | Muss in Einstellungen > Lernen > Spielmodus aktiviert werden können (für einige Abschnitte) |

## 2. Setup vor dem ersten Testfall

1. App öffnen.
2. Ein heruntergeladenes Set mit Fortschritt vorhanden haben.
3. Spielmodus in Einstellungen > Lernen > Spielmodus einschalten (falls benötigt).

## 3. Testfälle

### TS-0039 Lernen-Tab: fünf Bereiche (#2956)

> TC-0268, TC-0269, TC-0270, TC-0271, TC-0272, TC-0273, TC-0274 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1081 | Einstellungen > Lernen > Grundlagen > Lernprojekt: die Felder des aktiven Projekts bearbeiten (#4386) | Die Karte „Lernprojekt" zeigt die Felder des aktiven Projekts (Thema, Ziel, Zeitrahmen, Minuten pro Tag, aktuelles Problem). Ein Feld ändern und „Speichern" drücken: die Änderung ist gespeichert, in beiden Speicher-Modi (API + Dexie) | | |

### TS-0041 Gamification im Bereich „Motivation und Routine" (#2962)

> TC-0282, TC-0283, TC-0284, TC-0286 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0285 | „Alle Abzeichen anzeigen" öffnet weiterhin die Abzeichen-Galerie | „Fortschritt zurücksetzen" fragt weiterhin zweimal nach; der Wochenend-Modus speichert (Reload) - in beiden Speicher-Modi | | |

### TS-0143 Tagesplan: Schalter und „Heutige Einheit starten" (#3852)

> TC-1018, TC-1020, TC-1021, TC-1023, TC-1025, TC-1026, TC-1029, TC-1030, TC-1031 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1019 | Schalter einschalten, zum Dashboard wechseln, Seite neu laden | Die Karte „Tagesplan" erscheint mit Tagesbudget und geplanten Lektionen und Wiederholungen und bleibt nach dem Neuladen da - in beiden Speicher-Modi | | |
| TC-1022 | Schalter an, Backup exportieren, Browserdaten löschen, Backup importieren | Der Schalter steht wieder auf an, die Karte erscheint | | |
| TC-1024 | Das Set aus dem vorigen Schritt unter Inhalte „Zurückstellen", zum Dashboard | Keine Lektion dieses Sets mehr im Tagesplan; nach „Wieder aktivieren" ist sie wieder da | | |
| TC-1027 | „75 % neuer Stoff" wählen, Backup exportieren, Browserdaten löschen, Backup importieren | Die Auswahl steht wieder auf 75 % | | |
| TC-1028 | Tagesplan an, Tagesziel 15 Minuten, eine angefangene Lektion von etwa 5 Minuten; an einem neuen Tag zuerst das Dashboard öffnen | Die Tagesmissionen folgen dem Plan: „Eine Lektion abschließen" und „15 Minuten lernen" - in beiden Speicher-Modi | | |

### TS-0042 Daten-Tab: Bereichsleiste + Deep-Link (#3122)

> TC-0287, TC-0288, TC-0289, TC-0290, TC-0291, TC-0292, TC-0293 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Dieselbe Mechanik wie im Lernen-Tab (#2961, #2966), über den sechs Bereichen des Daten-Tabs in der festen #1451-Reihenfolge.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0294 | Beide Speichermodi (API + Dexie) | Leiste und Deep-Link gleich; im Dexie-Modus zeigt der Bereich „Synchronisation" den Hinweis „Sync ist noch nicht verfügbar." | | |

### TS-0043 Lernen-Tab: Bereichsleiste + Deep-Link (#2961)

> TC-0295, TC-0296, TC-0297, TC-0298, TC-0299, TC-0300, TC-0301, TC-0302, TC-0303 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0304 | Beide Speicher-Modi (API + Dexie) | Leiste und Deep-Link verhalten sich identisch | | |

### TS-0044 Zusammenfassung zählt Korrekturen mit (#2479)

> TC-0305, TC-0306, TC-0307, TC-0308 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0309 | **[MOBILE] Nach der Korrektur ist der Balken auch ohne Farbe lesbar ([#2479](https://github.com/astrapi69/adaptive-learner/issues/2479))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762) und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. In der App „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ antippen. Etwa die Hälfte der Aufgaben falsch beantworten und die Lektion beenden.<br>2. „Fehler korrigieren“ antippen, dieses Mal alles richtig beantworten und zur Zusammenfassung zurückkehren.<br>3. Den Balken unter „Punktzahl“ ansehen, dann oben auf das helle oder dunkle Farbschema wechseln und noch einmal ansehen. | zu 2: Der Balken ist voll, und alle Sterne sind da.<br>zu 3: In beiden Farbschemas sind zwei Teile zu unterscheiden, einer davon schraffiert. Darunter steht, wie viele Antworten „auf Anhieb“ und wie viele „nach Korrektur“ richtig waren.<br>Automatisiert: `frontend/src/components/lesson/summary/LessonSummary.correction-summary.test.tsx` (Punktzahl, Sterne und Beschriftung).<br>Nur von Hand: ob die Teile auf einem echten iPhone zu unterscheiden sind. | | |

### TS-0047 Korrekturrunde: Ergebnis bleibt stehen, dann Weiter (#3125)

> TC-0321, TC-0322, TC-0323, TC-0324, TC-0325 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0326 | Überspringen bleibt jederzeit möglich | Die Gegenüberstellung mit dem vorigen Durchgang (#983) ist unverändert | | |

### TS-0049 Set erneut durcharbeiten - zweiter Durchgang (#2125, EXP-051)

> TC-0357 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content?tab=my`), Drei-Punkte-Menü eines Sets im
> Status **Abgeschlossen**. Ein neuer Durchgang hebt den ersten für die
> spätere Auswertung auf, statt ihn zu überschreiben oder zurückzusetzen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0352 | Ein Set als **Abgeschlossen** markieren -> im Drei-Punkte-Menü erscheint **„Erneut durcharbeiten"** | Bei aktiven/zurückgestellten Sets NICHT vorhanden | | |
| TC-0353 | Klick -> **einfache** Bestätigung („Ein neuer Durchgang beginnt von vorne, der vorherige bleibt erhalten") | OHNE gezählte Löschmengen | | |
| TC-0354 | Bestätigen | Toast „Ein neuer Durchgang wurde gestartet …", das Set steht wieder auf **Aktiv**, KEINE Fehlermeldung, kein Datenverlust | | |
| TC-0355 | Abbrechen | Nichts passiert, Status bleibt Abgeschlossen | | |
| TC-0356 | Nach dem Neustart eine zuvor gelernte Übung falsch beantworten | Die Wiederholungswarteschlange füllt sich **frisch** (kalte Planung; die Karten des ersten Durchgangs tauchen NICHT als überfällig auf) | | |
| TC-0358 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Der Ablauf muss in BEIDEN Modi funktionieren | | |
| TC-0359 | Backup-Rundlauf: Export -> Wipe -> Import | Die Durchgänge (inkl. des abgeschlossenen ersten) überstehen den Import. Eine ältere Sicherung ohne Durchgangsdaten importiert als impliziter Durchgang 1 (kein Crash) | | |

### TS-0050 Als Kopie bearbeiten - heruntergeladene Sets forken (#2654, EXP-046)

> TC-0365 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content`), Drei-Punkte-Menü eines HERUNTERGELADENEN
> (fremden) Sets - nicht bei eigenen "Meine Lektionen"-Sets, die haben direkt
> "Bearbeiten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0360 | Ein heruntergeladenes Set öffnen -> im Drei-Punkte-Menü erscheint als ERSTER Eintrag **"Als Kopie bearbeiten"** | | | |
| TC-0361 | Klick | Bestätigungsdialog: Hinweis, dass das Original unverändert und weiterhin herunterladbar bleibt, PLUS der Fortschritts-Hinweis („Eine Kopie startet ohne Lernfortschritt …") | | |
| TC-0362 | Abbrechen im Dialog | Nichts passiert, kein neues Set wird angelegt | | |
| TC-0363 | Bestätigen | Toast „Als eigene Kopie gespeichert", die App wechselt automatisch in den Lektionseditor, VORBEFÜLLT mit dem Inhalt des Originals | | |
| TC-0364 | Die neue Kopie erscheint danach unter „Meine Lektionen" | Das Original bleibt unverändert unter den heruntergeladenen Sets mit unverändertem Status und bleibt weiterhin herunterladbar | | |
| TC-0366 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Der Fork muss in BEIDEN Modi funktionieren | | |

### TS-0051 Abstammung beim Fork - „Eigene Bearbeitung"-Badge + „basiert auf"-Credit (#2655, EXP-046)

> TC-0367, TC-0369, TC-0371, TC-0372 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Import-Tab (`/content?tab=import`), Abschnitt "Meine Lektionen" - jede
> geforkte Kopie (egal ob per "Als Kopie bearbeiten", "Lektion importieren"
> oder "Als Kopie speichern" im Lektioneditor entstanden).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0368 | Darunter steht eine kompakte Zeile **„Basierend auf {Autor}"** | Mauszeiger/Tooltip auf der Zeile zeigt den Hinweis, dass Angaben selbst deklariert und nicht überprüft sind (KEIN Häkchen, KEIN „verifiziert"-Badge) | | |
| TC-0370 | Eine SELBST erstellte, nie geforkte Lektion („Meine Lektionen" ohne vorherigen Import/Kopie-Schritt) | Zeigt WEDER das Badge NOCH eine Credit-Zeile | | |
| TC-0373 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Badge + Credit-Zeile müssen in BEIDEN Modi erscheinen | | |

### TS-0052 Teilen-Assistent - Hinweis + Entfernen für mitgereiste Fremd-Credits (#2656, EXP-046)

> TC-0374, TC-0375, TC-0376, TC-0377 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Teilen-Assistent (`ShareWizard`) Schritt 1, direkt unter dem
> bestehenden "Dein Name (optional)"-Block. Voraussetzung für einen
> sichtbaren Fremd-Credit: eine geforkte Lektion mit "basiert auf"-Credit
> (#2655) oder eine importierte Lektion, deren `contributed_by` bereits
> gesetzt ist, bevor der Assistent geöffnet wird.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0378 | Klick auf „Credits entfernen" | Button verschwindet, Bestätigung „Credits entfernt." erscheint; danach geteilt -> der Name taucht NICHT mehr im geteilten Inhalt auf (das strukturelle `variation_of` bleibt unberührt) | | |
| TC-0379 | Eigenen Namen eintragen UND „Namen anzeigen" aktivieren, OHNE Fremd-Credits zu entfernen | Der EIGENE Name gewinnt im geteilten Inhalt, der Fremd-Credit-Hinweis bleibt sichtbar, aber wird beim Teilen überschrieben (kein doppeltes Credit) | | |
| TC-0380 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Hinweis + Entfernen-Knopf müssen in BEIDEN Modi funktionieren | | |

### TS-0141 Teilen-Assistent - der Lektionsinhalt steht nie in der GitHub-Adresse (#3839)

> Ort: Teilen-Assistent Schritt 4, ohne GitHub-Token unter Einstellungen >
> Integrationen. Eine kleine eigene Lektion (eine Karte, ein Theorie-Schritt).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1010 | „Teilen" drücken: GitHub öffnet den Datei-Editor am richtigen Pfad | Titel und Beschreibung sind ausgefüllt, das Inhaltsfeld des Editors ist leer; die Adresszeile enthält `filename`, `message` und `description`, aber kein `value` und keinen Text aus der Lektion | | |
| TC-1011 | Dieselbe Aktion lädt die Lektionsdatei herunter | Der Assistent zeigt die Anleitung zum Einfügen des Datei-Inhalts und den Knopf „Pull-Request-Beschreibung kopieren" | | |

### TS-0129 Fortschrittsbericht als Markdown/PDF in der UI-Sprache (#3426)

> TC-0940 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0938 | UI-Sprache Französisch (oder Japanisch), Einstellungen > Daten > Export, Fortschrittsbericht als Markdown herunterladen: Titel, Abschnitte und Tabellenköpfe sind französisch (z. B. "Progression", "Projets"), nicht englisch | | | |
| TC-0939 | Dasselbe mit Sitzungs-Detail und PDF (Druckdialog): Rollen, Bewertung und Schritt-Auswertung in der UI-Sprache | | | |

### TS-0130 Übersetzte Bedientexte und Vorlesetexte (#3425)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0941 | Lektion mit Freitext-Aufgabe, absichtlich falsch tippen (ein Wort vergessen, eines vertauschen), Bildschirmleser an (VoiceOver / NVDA / TalkBack): der Antwortvergleich liest "Fehlt: <Wort>" und "Geschrieben: <Wort>, erwartet: <Wort>" auf Deutsch, nicht "missing" / "wrote"; sichtbar sieht der Vergleich unverändert aus | | | |
| TC-0942 | Lektion erstellen > Karten: die leeren Felder zeigen "Wort oder Ausdruck" und "Bedeutung" statt "Bonjour" / "Guten Tag" | | | |
| TC-0943 | Anki-Seite, Karte bearbeiten: die Typ-Auswahl bietet "Einfach" und "Lückentext" | | | |
| TC-0944 | Lernpfad und Dashboard-Karte "Weitermachen": der Bildschirmleser liest die Sterne als "2 von 3 Sternen" statt "2/3" | | | |
| TC-0945 | Teilen-Assistent und "Als Repository teilen": der X-Knopf heißt für den Bildschirmleser "Schließen" | | | |

### TS-0131 Seitentitel im Browser-Tab (#3431)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0946 | Durch Dashboard, Lernpfad, Inhalte, Einstellungen und eine Lektion klicken: der Tab-Titel lautet jeweils "<Seitenname> - Adaptive Learner" (z. B. "Einstellungen - Adaptive Learner", "Lektion - Adaptive Learner"); die Startseite zeigt nur "Adaptive Learner" | | | |
| TC-0947 | Einstellungen > Allgemein, UI-Sprache auf Englisch: der Tab-Titel wechselt ohne Neuladen auf "Settings - Adaptive Learner" | | | |
| TC-0948 | Browser-Verlauf (Zurück-Knopf lange drücken): die Einträge tragen unterschiedliche Seitennamen statt eines gleichen Titels | | | |

### TS-0053 Import/Export von Lektionen/Sets (#1672 / #1681 / #1685-Haertung)

> TC-0383, TC-0385, TC-0388, TC-0391 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Importieren (`/content?tab=import`) → "Lektion importieren" +
> per-Karte "Exportieren" / "Als Set exportieren"; akzeptiert `.json` (eine
> Lektion), `.zip` (ganzes Set = `manifest.yaml` + `lessons/`), `.txt` und
> eingefügten Text.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0381 | Import einer `.json`-Lektion | Vorschau zeigt Titel · Sprache · N Lektionen · M Übungen VOR dem Bestätigen. Die Sprache ist die der Lektion (eine es/de-Lektion zeigt ES), nicht pauschal EN (#3395). | | |
| TC-0382 | Import eines `.zip`-Sets | Vorschau + korrekte Lektionszahl | | |
| TC-0384 | #2592 Überschreiben trägt den Lernfortschritt mit | Set mit eigener Lektion anlegen, eine Übung falsch beantworten (damit eine Fehler-/Wiederholungszeile entsteht), das Set exportieren, in der exportierten Datei EINEN Antworttext korrigieren (z. B. Tippfehler in `free_text.accept[0]`), re-importieren → Kollisionsdialog → „Überschreiben". Erwartung: Toast „N Wiederholungskarte(n) übertragen", und die Fehlerhistorie zeigt die Zeile weiterhin (mit dem alten Fehlerzähler) unter dem NEUEN Antworttext — nicht als frische Zeile und nicht verschwunden. Vorher verwaiste die Zeile still. | | |
| TC-0386 | #2592 „Als Kopie" bleibt unberührt | Derselbe Ablauf, aber „Als Kopie importieren" → das Original behält Fortschritt UND Wiederholungskarten, die Kopie startet ohne beides | | |
| TC-0387 | Teil-Import (ZIP mit kaputten Lektionen) | Gültige importieren, Warnung „N Lektion(en) übersprungen" wird angezeigt | | |
| TC-0389 | Größen-Guard | Datei > 5 MiB wird VOR dem Parsen freundlich abgelehnt; kaputtes JSON/ZIP nennt den Grund, kein Crash | | |
| TC-0390 | Round-Trip | Lektion exportieren → re-importieren → identisch in Meine Inhalte | | |
| TC-1080 | **[MOBILE] Antwort einer KI vom Handy einfügen ([#4370](https://github.com/astrapi69/adaptive-learner/issues/4370))**<br>Du brauchst: ein iPhone mit Safari oder ein Android-Handy mit Chrome und eine Chat-KI darauf. Kein Zugang zu einer KI? Öffne die Datei [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json) im Browser, kopiere ihren ganzen Text und beginne bei Schritt 2.<br>1. Die KI mit dem Prompt der Hilfeseite „Lektionen mit einer KI erstellen“ eine Lektion schreiben lassen und die ganze Antwort kopieren.<br>2. In der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen und auf „Aus der Zwischenablage einfügen“ tippen. Fragt das Handy nach, das Einfügen erlauben.<br>3. „Importieren“ drücken.<br>4. „Lektion öffnen“ drücken.<br>5. Schritt 2 wiederholen, das Einfügen aber ablehnen. Danach lange in das Feld „Lektion einfügen“ tippen und „Einsetzen“ oder „Einfügen“ wählen. | zu 2: Oben steht „Schritt 2 von 3: Prüfen“, darunter Titel, Sprache und die Zahl der Lektionen und Übungen.<br>zu 3: Oben steht „Schritt 3 von 3: Fertig“ und darunter, dass die Lektion unter „Meine Lektionen“ liegt.<br>zu 4: Die Lektion beginnt.<br>zu 5: Ein Hinweis sagt, dass der Browser das Lesen der Zwischenablage nicht erlaubt. Danach steht der Text im Feld, und „Prüfen“ lässt sich drücken.<br>Automatisiert: `e2e/dexie/lesson-paste-import.spec.ts` (Zwischenablage, Feld, Tabelle).<br>Nur von Hand: die Nachfrage des Handys, das Kopieren aus der KI-App und die Bildschirmtastatur. | | |

### TS-0054 Create-Lesson-Wizard (`/create-lesson`, v2.3.0)

> TC-0415, TC-0417, TC-0418, TC-0419, TC-0420, TC-0435, TC-0441 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0392 | Schritt-1-Reihenfolge + Vorlagen-Aufklapper (#2755) | In Schritt 1 steht das Pflichtfeld **Titel als erstes** (direkt unter der Überschrift, Fokus liegt darin). Die Vorlagen-Auswahl ist dahinter als Aufklapper „Aus einer Vorlage starten" **standardmäßig zugeklappt**; die zugeklappte Zeile zeigt die aktuelle Wahl („· Leere Lektion" ist vorausgewählt). Aufklappen zeigt die vier Vorlagen-Karten plus „Wissenslektion aus Text" und „Erweiterte Aufgabentypen"; eine Karte wählen markiert sie gedrückt und die zugeklappte Zeile zeigt danach die neue Wahl. | | |
| TC-0393 | Buchtext-Pfad (#1745) | Schritt 1 → Vorlagen-Aufklapper öffnen → Karte „Wissenslektion aus Text" (unter der Template-Auswahl) startet einen 3-Schritt-Flow (Metadaten → Buchtext → Review); Text einfügen + Generieren → KI formuliert Theorie in eigenen Worten + erzeugt Übungen; OHNE KI-Key: freundlicher Hinweis, kein Crash; „Weiter" erst nach erfolgreicher Generierung | | |
| TC-0394 | Aufgabentyp-Auswahl im Assistenten (#2510) | Im Buchtext-Schritt steht **vor dem Textfeld** (zwischen Datei-/Abschnitts-Fläche und dem Lehrbuch-Textfeld, #2522) eine Auswahl „Aufgabentypen" mit drei Gruppen: **Standardtypen** (Zuordnung, Freitext, Lückentext, Wort-Kacheln, Multiple Choice) sind vorausgewählt; **Erweiterungstypen** (Kategorisierung, Fehlerkorrektur, Leseverständnis, Benotetes Quiz) sind hinzuwählbar; **„Aus Text nicht erzeugbar"** (Bildauswahl, Bildbeschreibung, Diktat) sind ausgegraut/deaktiviert mit einem Satz Begründung („Aus einem Text lassen sich keine Bilder oder Audio erzeugen … im Editor nachträglich ergänzbar"). Wer nichts ändert, bekommt das heutige Verhalten. Alles außer einem Typ abwählen → der letzte bleibt gewählt und der Hinweis „Mindestens ein Aufgabentyp muss gewählt bleiben." erscheint (nicht still). Ein hinzugewählter Typ ist beim nächsten Durchlauf noch gewählt (gemerkt). Generieren → nur die gewählten Typen entstehen; ein gewählter Typ, der aus dem Text nicht entstand, wird namentlich unter „Diese gewählten Typen sind aus dem Text nicht entstanden:" gelistet (nicht still weniger). **iOS-Standalone (PWA, Dexie-Modus):** die Auswahl kostet wenig Höhe (drei kompakte, umbrechende Gruppen), ist antippbar, und die gemerkte Auswahl übersteht einen Reload. **Barrierefrei:** die ausgegrauten Felder tragen eine Beschriftung + `aria-describedby` auf die Begründung. | | |
| TC-0395 | Reihenfolge der Typ-Auswahl (#2522) | Die Auswahl steht **oberhalb** des Lehrbuch-Textfelds, nicht darunter (erst sehen was erkannt wurde, dann Typen wählen, dann Text einfügen). **iOS-Standalone (PWA, kleines Gerät):** beim Öffnen des Buchtext-Schritts ist das Textfeld **ohne Scrollen** erreichbar - die Auswahl drückt es nicht unter die Falz; wer ein Kapitel einfügt, muss danach nicht nach oben scrollen, um die Typen zu finden. DOM-Reihenfolge entspricht der sichtbaren (keine Axe-Regression). | | |
| TC-0396 | Erklärungen im Assistenten generieren (#2992) | Im Buchtext-Schritt steht direkt unter der Aufgabentyp-Auswahl das Kontrollkästchen „Erklärungen generieren (werden nach der Antwort gezeigt)" mit dem Hinweis zum Mehraufwand. Es ist bei JEDEM Öffnen des Schritts **abgewählt** (bewusst nicht gemerkt, weil es KI-Ausgabe kostet). Abgewählt generieren → die erzeugten Übungen tragen KEIN Feld `explanation` (im Inline-Editor ist das Erklärungsfeld leer). Angehakt generieren → Lückentext-, Wortkacheln-, Freitext-, Multiple-Choice- und Fehlerkorrektur-Übungen tragen eine Markdown-Erklärung (Regel, Wort für Wort, weitere Beispiele; in der Sprache des Textes), Zuordnung trägt keine; die Lektion abspielen und nach einer Antwort den Kasten „Erklärung" sehen (#2991). Beide Pfade prüfen: Einzeltext UND Datei-Upload mit mehreren Abschnitten (Batch). | | |
| TC-0397 | Titel-Pflichtfeld im Buchtext-Pfad (#1946) | Schritt 1 OHNE Titel → Karte „Wissenslektion aus Text" klicken → bleibt auf Schritt 1 mit dem freundlichen Hinweis „Ein Titel ist erforderlich." (NICHT der Buchtext-Schritt, NICHT der rohe Schema-Fehler beim Speichern); mit Titel → Buchtext-Schritt öffnet normal und Speichern gelingt | | |
| TC-0398 | **[MOBILE] Titel-Warnung wird sichtbar gescrollt (#2036)** | iPhone / schmaler Viewport, Schritt 1 OHNE Titel, nach unten zum Weiter-Button scrollen (Titelfeld oben ausserhalb des Sichtbereichs) → Weiter drücken: die Ansicht scrollt zum Titelfeld, das Feld erhält den Fokus und ist als ungültig markiert (roter Rahmen), der Hinweis „Ein Titel ist erforderlich." ist im Sichtbereich (KEIN Dead-End, keine Reaktion fehlt). Gilt für alle drei Einstiege: Weiter (Karten-Pfad), Karte „Wissenslektion aus Text" (Buch) und Karte „Erweiterungen" (Extension). Desktop-Regression: ist das Feld schon sichtbar, gibt es keinen Scroll-Sprung | | |
| TC-0399 | Datei-Upload im Buchtext-Schritt (#1927) | Button „Aus Datei laden (EPUB, DOCX, TXT, MD)" über dem Textfeld; EPUB wählen → Abschnittsliste erscheint (Checkboxen, Titel + Zeichenzahl); Markdown-Datei → Split an Überschriften; TXT ohne Überschriften → ein Abschnitt; kaputte/zu grosse Datei (> 20 MiB) → klare Fehlermeldung, kein Crash; Rechte-Hinweis erwähnt Hochladen | | |
| TC-0400 | DOCX-Upload (#1927, Phase 2b) | Word-Datei mit Überschrift-Formatvorlagen (auch deutsches Word, „Überschrift 1") → Kapitel werden erkannt und als Liste angeboten; Word-Datei OHNE Formatvorlagen (nur fett formatierte „Überschriften") → EIN Abschnitt „Gesamtes Dokument", Text landet trotzdem editierbar im Feld; kaputte .docx → klare Fehlermeldung, kein Crash | | |
| TC-0401 | Mehrfachauswahl + Ausschluss-Heuristik + Batch (#1949) | Datei mit mehreren Abschnitten INKL. Vorwort/Glossar/Inhaltsverzeichnis hochladen → typische Nicht-Lerninhalt-Abschnitte sind standardmäßig ABGEWÄHLT, aber weiterhin sichtbar und manuell ankreuzbar (Hinweiszeile erklärt es); GENAU EIN Abschnitt gewählt → Button „In Textfeld übernehmen" füllt das Textfeld (bei vorhandenem Text: Bestätigungsdialog „Ersetzen"), Vorschau sichtbar, danach normale Einzel-Generierung (Regression); MEHRERE Abschnitte gewählt → Button „N Lektionen generieren" startet die Batch-Generierung mit Fortschrittsanzeige („Lektion 2 von 5 …") → eine Lektion pro Abschnitt, Reihenfolge = Dokumentreihenfolge (nicht Auswahlreihenfolge); Review zeigt „N Lektion(en)" + Titel-Liste; Speichern → ein Set mit N Lektionen; schlägt eine Einzel-Generierung fehl, laufen die übrigen weiter, Zusammenfassung nennt „X von N" + die fehlgeschlagenen Abschnitte; ohne AI-Key → Key-Hinweis, kein Batch | | |
| TC-0405 | Lektion bearbeiten (#1740) | Meine Inhalte → Karte einer EIGENEN Lektion → Stift/Bearbeiten → Wizard öffnet vorausgefüllt; Review zeigt „Änderungen speichern" (überschreibt dieselbe id, Fortschritt bleibt) + „Als Kopie speichern"; Fremd-Repo-Lektionen zeigen KEIN Bearbeiten; Analyse-Lektionen führen zur Import-Seite. **#2201:** „Als Kopie speichern" (und die Import-Kollision „Als Kopie importieren") zeigen den Hinweis, dass eine Kopie OHNE Lernfortschritt startet, während das Original seinen Fortschritt und seine Wiederholungskarten behält | | |
| TC-0406 | Wiederholkarte übersteht Antwort-Korrektur (#2519) | Eigene Lektion mit einer Freitext-Übung anlegen/speichern → üben, bis eine Wiederholkarte für diese Übung existiert (Wiederholungs-Warteschlange zeigt sie) → Lektion bearbeiten, Tippfehler in der akzeptierten Antwort korrigieren (z. B. „Merci" → „Merci !"), speichern. Erwartung: Toast „{N} Wiederholkarte(n) für die geänderte Antwort übernommen." erscheint, die Wiederholkarte bleibt (kein stiller Verlust der Fehler-/SRS-Historie). Gilt für BEIDE Speichermodi (API + Dexie) | | |
| TC-0407 | Einfache Lektion (ohne Extension) bleibt speicherbar (#1919) | Eine Lektion per Auto-Generieren erstellen (nur die sechs CORE-Typen, keine Extension-Übung), lokal speichern → über Bearbeiten erneut öffnen → zum Review blättern: der Check „Gültige Lektionsstruktur" ist GRÜN und „Änderungen speichern" funktioniert (zuvor scheiterte es mit „ext_payload must be object" im API-/Server-Modus) | | |
| TC-0408 | Buchtext-Lektion bearbeiten (#1967) | Eine über „Wissenslektion aus Text" (Buchtext-Pfad) erstellte Lektion (Theorie + generierte Übungen, KEINE Vokabelkarten) lokal speichern → über „Lektion bearbeiten" erneut öffnen → „Weiter" führt DIREKT zum Übungs-Editor mit den tatsächlich generierten Übungen (NICHT dem leeren Vokabelkarten-Editor, der zuvor die Weiter-Schaltfläche blockierte); der 3-Schritt-Fluss ist Metadaten → Übungen → Review; Review hat KEINE „Mindestens 4 Karten"-Zeile und „Änderungen speichern" ist aktiv; nach Speichern bleiben Theorie- und Übungsschritte erhalten. Regression: eine normale Karten-Lektion (Vokabel-Liste) UND eine Extension-Lektion öffnen weiterhin korrekt zum Bearbeiten | | |
| TC-0409 | Kleine Buchtext-Lektion (< 5 Übungen) bearbeiten (#1970) | Eine Buchtext-Lektion, bei der der Generator nur wenige Übungen erzeugt hat (z. B. 4, weil Wort-Kacheln/Bildauswahl/Multiple-Choice mangels Beispielsätzen/Bildern übersprungen wurden), lokal speichern → über „Lektion bearbeiten" öffnen → ALLE gespeicherten Übungen werden angezeigt; „Weiter" ist NICHT durch „5 Übungen nötig" blockiert und „Änderungen speichern" ist aktiv (die Mindestanzahl gilt nur für die Neuerstellung, nicht für das Bearbeiten einer bereits gültigen Lektion); der irreführende Hinweis „Wort-Kacheln/Bildauswahl/Multiple-Choice ergaben keine Übungen" + der Generieren-Bereich erscheinen im Bearbeiten NICHT (keine Karten zum Generieren). WICHTIG: Bearbeiten-Öffnen ändert die gespeicherte Datei NICHT (kein Auto-Save); es gehen keine Übungen verloren | | |
| TC-0410 | Set mit mehreren Lektionen bearbeiten (Lektions-Auswahl, #1971) | Ein Set, das MEHRERE Lektionen enthält (z. B. ein Buchtext-Upload mit Mehrfach-Abschnitts-Auswahl → eine Lektion pro Abschnitt), über „Lektion bearbeiten" öffnen → oben erscheint eine **Lektions-Auswahl** (Dropdown mit allen Lektionen des Sets); die erste Lektion ist vorausgewählt und ihre Übungen sichtbar. Andere Lektion wählen → deren Theorie/Übungen werden geladen (vorher unerreichbar). Bei ungespeicherten Änderungen vor dem Wechsel erscheint ein Bestätigungsdialog („Lektion wechseln?"). Eine Lektion bearbeiten + speichern → NUR diese Lektion wird ersetzt, die anderen bleiben erhalten, und der SET-Titel/Level/Sprachen ändern sich NICHT (werden nicht durch den Titel der bearbeiteten Lektion überschrieben). Regression: ein Set mit nur EINER Lektion zeigt KEINE Lektions-Auswahl | | |
| TC-0411 | Lektionswechsel behält den Schritt (#2061) | Ein Set mit mehreren Lektionen über „Lektion bearbeiten" öffnen, zu **Schritt 2 (Übungen)** navigieren (Übungsliste sichtbar) → im Dropdown „Lektion in diesem Set" eine ANDERE Lektion wählen → der Wizard BLEIBT auf Schritt 2, nur die Übungsliste wechselt auf die gewählte Lektion (vorher: Rücksprung auf Schritt 1, „Weiter" musste erneut gedrückt werden). Gleiches auf Schritt 3 (Überprüfung): der Schritt bleibt erhalten. Randfälle: Wechsel auf eine Lektion OHNE Übungen zeigt eine leere Liste ohne Absturz und ohne Rücksprung; bei ungespeicherten Änderungen erscheint weiterhin zuerst der „Lektion wechseln?"-Bestätigungsdialog. Desktop + iOS-Standalone prüfen | | |
| TC-0412 | Buchangabe bleibt beim Bearbeiten erhalten (#1989) | Eine Lektion über den Buchtext-Wizard MIT ausgefüllter „Buchangabe (optional)" (Titel, Autor, URL, ISBN/ASIN) erstellen + speichern → in der Lektion erscheint unter „Vertiefe das Thema" die Buchreferenz. Dann über „Lektion bearbeiten" öffnen, etwas ändern, speichern → die Buchangabe ist WEITERHIN vorhanden (vorher: verschwand nach dem ersten Bearbeiten). Über MEHRERE Bearbeitungszyklen bleibt sie erhalten; auch „Als Kopie speichern" übernimmt die Buchangabe. Regression: eine Lektion OHNE Buchangabe bekommt beim Bearbeiten KEIN leeres Buch-Objekt aufgezwungen | | |
| TC-0413 | Alte englische Prompts migrieren beim Bearbeiten (#1860) | Eine VOR #1855 erzeugte Alt-Lektion (Übungsanweisungen fest englisch, z. B. „Match each word with its translation.") über „Lektion bearbeiten" öffnen → die betroffenen Anweisungen erscheinen automatisch in der UI-Sprache + ein dezenter, schließbarer Hinweis oben („… automatisch in deine Sprache übertragen"). NUR bei EXAKT dem alten Default: ein vom Nutzer bewusst abweichend gesetzter Prompt (auch zufällig englisch) bleibt unverändert. Editor ohne Speichern verlassen → Original in Dexie unverändert (kein stiller Schreibvorgang); erst Speichern (Überschreiben/Als Kopie) schreibt die migrierte Fassung dauerhaft | | |
| TC-0414 | Lektionen kombinieren (#1741) | [E2E: `combine-lessons.spec.ts`] Meine Inhalte → „Zu Set kombinieren"-Umschalter → Checkbox-Auswahl (nur eigene Sets) → „Kombinieren"-Dialog: Neues Set (Titel Pflicht) vs. zu bestehendem Set; Originale bleiben erhalten; gemischte Sprachen/Level → nicht-blockierende Warnung | | |
| TC-0416 | Inhaltsdomain-Auswahl in Schritt 1 (#1716) | Schritt 1 zeigt ein Feld „Bereich" (Domain). Default „Sprache" → Quell-/Zielsprache + GER-Level werden angezeigt (wie bisher). Eine Wissensdomain wählen (z. B. „Psychologie", „Programmierung", „Wissen") → das Sprachpaar klappt auf EINE „Inhaltssprache" zusammen (Quelle == Ziel), das Level bietet zusätzlich „Kein Niveau", und ein Hinweis erklärt die Wissensinhalte. Inhaltssprache ändern → Quelle und Ziel bleiben gleich. Zurück auf „Sprache" → das Paar ist wieder getrennt und das Level fällt auf A1 zurück (sofern es „Kein Niveau" war). Speichern → die Lektion trägt die gewählte Domain (`domain: psychology` …); eine Sprachlektion trägt KEIN `domain`-Feld. Bearbeiten einer gespeicherten Wissenslektion öffnet wieder mit der richtigen Domain + Inhaltssprache | | |
| TC-0421 | Erweiterte Übungstypen / Extension-Wizard (#1852, #1887, #2817) | Schritt 1 → Karte „Erweiterte Übungstypen" startet einen eigenen 3-Schritt-Flow (Autoren → Review → Speichern) mit einem nicht-blockierenden Hinweis, dass diese Typen fortgeschritten sind. Schritt 2: „Erweiterungsübung hinzufügen" bietet sieben Typen — **Kategorisierung**, **Fehlerkorrektur**, **Leseverständnis**, **Benotetes Quiz**, **Diktat**, **Bildbeschreibung**, **Sprechen & Aufnehmen**. Je Typ öffnet der Inline-Editor mit den passenden Feldern; Speichern ist deaktiviert bis der shipped Validator erfüllt ist (Kategorisierung: ≥2 benannte Buckets mit Items; Fehlerkorrektur: ≥2 Wörter + markierter Fehler + Korrektur; Leseverständnis: Text + ≥1 vollständige Frage; Benotetes Quiz: ≥1 Frage mit positiven Punkten; Diktat: nicht-leerer Audio-Pfad + ≥1 akzeptierte Transkription; Bildbeschreibung: nicht-leeres Bild + ≥1 akzeptierte Antwort; Sprechen & Aufnehmen: nicht-leerer Satz, Audio-Referenz optional — ungewertet, kein „Übernehmen in Freitext"-Pfad). Leseverständnis + Benotetes Quiz: pro Frage Umschalten Multiple-Choice ⇄ Freitext, MC-Optionen mit Richtig-Haken, Benotetes Quiz zusätzlich Punkte + Teilpunkte + Bestehensgrenze. Diktat (#1887): ein getippter `assets/audio/...`-Pfad (kein Upload in v1) + die Liste der akzeptierten Transkriptionen. Review zeigt die Anzahl; „Lokal speichern" → gespeicherte Lektion **abspielbar** (jeder Typ rendert + ist beantwortbar); die Set-JSON trägt `requires_extensions: ["ext:al-...@1"]` | | |
| TC-0422 | Diktat im Core-Typ-Picker (#1895) | Haupt-Wizard (kartenbasiert), Schritt 3 „Übung generieren" → „Übung hinzufügen" öffnet den Picker „Übungstyp wählen". Neben den sechs Core-Typen (Zuordnung, Freitext, Lückentext, Wort-Kacheln, Bildauswahl, Multiple Choice) erscheint als **siebte Option „Diktat"**. Klick → eine Diktat-Übung wird angehängt und öffnet direkt im **gleichen** Editor wie im Extension-Wizard (Audio-Pfad + akzeptierte Transkriptionen), gegatet durch **denselben** Validator (leerer Audio-Pfad / keine Transkription → Speichern deaktiviert; unvollständige Diktat-Übung blockiert auch „Weiter" nach Schritt 4). Nach dem Speichern: die gespeicherte Lektion **trägt `requires_extensions: ["ext:al-dictation@1"]`** (egal ob über den Core-Picker ODER den Extension-Wizard angelegt) und ist abspielbar. **Regression:** der bestehende Extension-Wizard-Weg für Diktat funktioniert unverändert | | |
| TC-0423 | Erweiterungstypen im Core-Picker (#2508) | Haupt-Wizard (kartenbasiert), Schritt 3 „Übung generieren" → „Übung hinzufügen" öffnet „Übungstyp wählen". Unter den Standardtypen (sechs Core-Typen + Diktat) erscheint jetzt eine zweite, beschriftete Gruppe **„Erweiterungstypen"** mit Kategorisierung, Fehlerkorrektur, Leseverständnis, Benotetes Quiz, Bildbeschreibung und **Sprechen & Aufnehmen** (#2817; Diktat erscheint **nicht** doppelt). Klick auf einen dieser Knöpfe → eine Erweiterungsübung wird angehängt und öffnet direkt im Extension-Editor. Bildbeschreibung ist hier **wählbar** (das Bild wird im Editor ergänzt). „Lokal speichern" → die gespeicherte Lektion trägt `requires_extensions: ["ext:al-...@1"]` und ist abspielbar. **iOS-Standalone (zum Home-Bildschirm hinzugefügte PWA, Dexie-Modus):** Picker öffnet, beide Gruppen sind sichtbar und antippbar, die gewählte Erweiterungsübung wird gespeichert und rendert nach einem Reload. **Regression:** der separate Erweiterungs-Wizard funktioniert unverändert | | |
| TC-0424 | Diktat-Audio-Upload (#1911, Slice 3) | Im Diktat-Editor (Core-Picker ODER Extension-Wizard) zeigt das Audio-Feld einen **„Audio hochladen"**-Button über einem **„…assets/audio/clip.mp3"**-Pfad-Eingabefeld. Klick auf Hochladen → ein Dateiauswahldialog bietet MP3/OGG/WAV. Echten Clip wählen → ein eingebetteter **Audio-Player + „Entfernen"** erscheinen (das Pfad-Feld bleibt leer; der Base64-Blob wird nicht angezeigt), die Liste der akzeptierten Transkriptionen funktioniert weiter. Lektion speichern, abspielen: **„Listen first" spielt den hochgeladenen Clip** in der Lektion (beide Storage-Modi, ohne assets-Ordner — der Clip reist als Data-URI in der Lektion-JSON mit und überlebt Export/Import). **„Entfernen"** löscht ihn. **Regression:** ein getippter `assets/audio/…`-Pfad funktioniert weiter als Alternative (kein Upload). **Fehler:** eine zu grosse Datei (> 2 MB) ODER ein falsches Format (z. B. `.mp4`) zeigt eine klare Inline-Fehlermeldung und stürzt nicht ab; nichts wird gespeichert | | |
| TC-0425 | **[MOBILE] Ein eigenes Bild übersteht Sicherung und Neuinstallation ([#2095](https://github.com/astrapi69/adaptive-learner/issues/2095))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762) und ein Foto darauf. Hast du dort eigene Lerndaten, erstelle erst eine Sicherung davon.<br>1. „Inhalte“ > „Erstellen“ öffnen, einen Titel eintragen, „Mit Vorlage starten“ öffnen und „Erweiterte Übungstypen“ wählen.<br>2. „Erweiterungsübung hinzufügen“ und „Bildbeschreibung“ antippen. Unter „Anweisung / Aufgabe“ `Was ist das?` eintragen, das Foto hochladen, unter „Akzeptierte Antworten“ ein Wort eintragen und „Hinzufügen“ antippen, dann „Speichern“.<br>3. „Weiter“, „Lokal speichern“ und „Lektion spielen“ antippen und das Wort eintippen.<br>4. Unter „Einstellungen“ > „Daten“ auf „Sicherung erstellen“ tippen und die Datei auf dem iPhone speichern.<br>5. Die App vom Home-Bildschirm löschen, neu installieren und die Sicherung mit „Aus Sicherung wiederherstellen“ einlesen.<br>6. Den Flugmodus einschalten und die Lektion noch einmal spielen. | zu 3 und 6: Das Foto ist zu sehen, und dein Wort zählt als richtig.<br>Automatisiert: `frontend/src/storage/backup/image-description-backup-roundtrip.test.ts` (Bild und Antworten überstehen die Sicherung).<br>Nur von Hand: Löschen und Neuinstallieren auf einem echten iPhone. | | |
| TC-0426 | Sprechen & Aufnehmen-Authoring (#2817) | Im Extension-Wizard (Schritt 1 → „Erweiterte Übungstypen") ODER im Core-Picker (Schritt 3, zweite Gruppe „Erweiterungstypen") **„Sprechen & Aufnehmen"** wählen. Der Editor zeigt ein Textfeld **„Zu sprechender Satz"** und darunter das (wiederverwendete) Audio-Feld aus dem Diktat-Editor („Audio hochladen" + getippter Pfad, beides optional). Speichern ist deaktiviert, solange der Satz leer ist; ein Speichern **ohne jegliche Audio-Angabe ist erlaubt** (die Übung ist bewusst ungewertet — kein „Übernehmen"/Konvertieren-Pfad erscheint, anders als bei Diktat/Bildbeschreibung). Lektion speichern, im Viewer öffnen: die Lektion lädt **ohne `E-EXT-UNSUPPORTED`**, der Renderer erscheint (Lautsprecher-Button liest den Satz vor, „Text anzeigen" deckt ihn auf, eine Aufnahme-Steuerung lässt die Lernperson sich selbst aufnehmen). Mit hochgeladenem Referenz-Clip: der Player spielt den eigenen Clip statt der Geräte-TTS. Die gespeicherte Lektion trägt `requires_extensions: ["ext:al-speak-and-record@1"]`. **Regression:** Diktat + Bildbeschreibung funktionieren unverändert, insbesondere bleibt deren „→ Freitext"-Konvertierung sichtbar (nur bei Sprechen & Aufnehmen fehlt sie, by design) | | |
| TC-0427 | **[MOBILE] Die Tastatur verdeckt das Eingabefeld nicht ([#3002](https://github.com/astrapi69/adaptive-learner/issues/3002))**<br>Du brauchst: ein iPhone und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ antippen.<br>2. Bei einer Aufgabe mit Eingabefeld so scrollen, dass das Feld in der unteren Hälfte des Bildschirms liegt, und hineintippen.<br>3. Bei offener Tastatur einen Knopf auf der Seite antippen, zum Beispiel „Wie funktioniert das?“. | zu 2: Das Feld rückt nach oben und bleibt über der Tastatur zu sehen.<br>zu 3: Es reagiert der Knopf unter dem Finger, kein anderer. Tippt es daneben, hilft die Sonde aus TC-0766.<br>Automatisiert: `frontend/src/hooks/ui/useKeyboardPreReveal.test.tsx` (wann das Feld nach oben rückt).<br>Nur von Hand: die Tastatur eines echten iPhones. | | |
| TC-0428 | Reiterleisten auf dem Telefon einzeilig (#3012) | Auf einem echten Telefon im Hochformat nacheinander **Inhalte**, **Fortschritt** und **Dashboard** öffnen. Jede Reiterleiste steht in **einer** Zeile, keine Beschriftung ist abgeschnitten oder gequetscht, jeder Reiter ist mindestens 44px hoch antippbar. Vorher brach die Inhalte-Leiste auf schmalen Geräten (375px und darunter) unbemerkt in zwei Zeilen um. **Vergleich Tablet/Desktop:** dort sind die Reiter wieder grösser gesetzt und weiter gepolstert als auf dem Telefon; der Wechsel liegt bei 640px Fensterbreite (am Desktop die Fensterbreite verkleinern und den Umschlag beobachten). **Auswahl und Tastatur:** genau ein Reiter ist als aktiv markiert, Tabulator erreicht jeden Reiter, Enter wechselt ihn, die Adresse führt den Reiter mit (`?tab=`). **iOS-Standalone:** vom Home-Bildschirm gestartet gilt dasselbe; nach dem Drehen ins Querformat und zurück bleibt die Leiste einzeilig und springt nicht. | | |
| TC-0429 | Erstellen-Knopf in „Meine Lektionen" (#3007) | Voraussetzung: es existiert mindestens eine eigene Lektion (sonst wird der Abschnitt gar nicht gezeigt). Inhalte → Importieren öffnen → im Abschnitt **Meine Lektionen** steht im Kopf neben „Zu einem Set zusammenfassen" der Knopf **„Neue Lektion erstellen"**. Klick → der Lektions-Assistent öffnet sich. Der Knopf bleibt auch sichtbar, während die Mehrfachauswahl zum Zusammenfassen aktiv ist. Auf dem Telefon: beide Knöpfe im Kopf sind mindestens 44px hoch und umbrechen sauber, der Titel bleibt lesbar. **iOS-Standalone:** vom Home-Bildschirm gestartet verhält sich der Knopf gleich, der Assistent öffnet in derselben Ansicht ohne Browser-Leiste. | | |
| TC-0430 | Reiter „Erstellen" im Inhalte-Hub (#3006) | `/content` öffnen → die Reiterleiste zeigt **vier** Reiter: Entdecken, Meine Inhalte, Importieren, **Erstellen**. Klick auf Erstellen → der Lektions-Assistent erscheint im Reiter, die Adresse lautet `/content?tab=create`. **Alte Adresse:** `/create-lesson` direkt aufrufen → leitet auf `/content?tab=create` weiter, der Assistent ist da (kein 404, keine doppelte Seite). **Bearbeiten-Deeplink bleibt eigenständig:** bei einer eigenen Lektion „Bearbeiten" wählen → `/create-lesson/edit/...` öffnet den vorbefüllten Assistenten als eigene Seite, NICHT im Reiter. **Andere Einstiege:** der Knopf „Neue Lektion erstellen" auf dem Dashboard und der Link in Entdecken führen weiterhin zum Assistenten. **Im Importieren-Reiter** gibt es den Knopf „Neue Lektion erstellen" nicht mehr (der Reiter ersetzt ihn); die vier übrigen Aktionen (Lektion importieren, Chat importieren, Anki-Export, Lernpfad) sind unverändert da. **Reihenfolge:** Einstellungen → Allgemein → Reihenfolge der Inhalte-Reiter listet auch Erstellen und kann ihn verschieben; die neue Reihenfolge greift ohne Neuladen. Wer vor dieser Version eine eigene Reihenfolge gesetzt hatte, findet Erstellen am Ende der Liste, die übrigen drei unverändert. **Telefon (#3006 auf der Leiste aus #3012):** auf einem echten Telefon im Hochformat prüfen, ob die vier Reiter in EINE Zeile passen. Gemessen im Container (Chromium, deutsche Beschriftungen) brauchen sie mit der kompakten Leiste 337,1px und passen ab 375px Gerätebreite; ohne sie brauchten sie 451,7px und passten auf keinem Telefon. Auf einem sehr schmalen Gerät (320px, iPhone SE der ersten Generation) bricht die Leiste weiterhin in zwei Zeilen um - das ist der definierte Ausweg, kein Fehler. Bricht sie auf einem Gerät ab 375px um, ist das zu MELDEN: dann trägt die Messung nicht, und die Gegenmassnahme ist eine eigene Entscheidung. **iOS-Standalone:** die App vom Home-Bildschirm starten (ohne Browser-Leiste), `/content` öffnen → dieselbe Reiterleiste, Klick auf Erstellen wechselt den Reiter ohne Seitenwechsel, und der Zurück-Gestus führt nicht aus der App heraus. Danach die App aus dem App-Umschalter entfernen und neu starten → der zuletzt gewählte Reiter ist nicht „eingefroren", `/content` startet wieder auf dem ersten konfigurierten Reiter. | | |
| TC-0431 | Aktualisierungs-Badge in der Kopfzeile (#2904) | Ein installiertes Content-Set hat eine neuere Version (z. B. im Content-Browser bei einem Set „Aktualisierung verfügbar" antippen ODER die Set-Manifest-Version im Test-Repo erhöhen). Neu laden/App neu öffnen: **ohne** `/content` zu besuchen erscheint in der Kopfzeile neben dem Wiederholungs-Badge ein **Aktualisierungs-Badge** („N Aktualisierungen") mit Link zu `/content?tab=my`. Klick → landet auf dem Tab **Meine Inhalte** (#2998: unabhängig von der in Einstellungen → Allgemein konfigurierten Tab-Reihenfolge, auch wenn Importieren oder Entdecken vorne steht), das betroffene Set zeigt dort **„Aktualisierung verfügbar"** in der Zeile (deckungsgleich mit dem Badge-Wert). **Alle anwenden (#3001):** den Kopfzeilen-Knopf „Aktualisieren" (`content-refresh`) drücken → die Liste wird neu geladen UND jedes Set mit „Aktualisierung verfügbar" wird nacheinander aktualisiert; der Knopf bleibt bis zum Ende deaktiviert, danach EIN Sammel-Toast „N Sets aktualisiert." (kein Toast pro Set). Ohne ausstehende Updates: Toast „Alle Sets sind aktuell.", kein Download. Ein Breaking-Update (#2128, Fortschritt betroffen) wird dabei NICHT angewendet: Hinweis-Toast „Zurückgehalten, weil dein Fortschritt betroffen wäre: <Set-Titel>. Bestätige jede Aktualisierung über den Aktualisieren-Knopf des Sets." (#3081: nennt JEDES zurückgehaltene Set beim Titel, mehrere durch Komma getrennt, und bleibt stehen, bis er über das X geschlossen wird), das Set behält „Aktualisierung verfügbar" und wird einzeln über den Zeilen-Knopf bestätigt. **Listenansicht (#3081):** in der Listenansicht (Umschalter rechts über der Liste) zeigt die Zeile des Sets den Marker „Aktualisierung verfügbar" und einen Download-Icon-Knopf (`content-list-set-<id>-update-button`, Tooltip „Aktualisieren"); auf dem Telefon (unter 640 px) rutschen Marker und Knopf als Gruppe in eine eigene Zeile unter den Titel (rechtsbündig, #3092), der Titel behält dieselbe Breite wie ohne Aktualisierung; Klick öffnet bei einem Breaking-Update denselben #2128-Schutzdialog wie der Kachel-Knopf, sonst wird direkt aktualisiert; aktuelle Sets zeigen weder Marker noch Knopf. **Nach dem Anwenden (#2985):** die Aktualisierung(en) auf `/content` durchführen (Kopfzeilen-Knopf, Zeilen-Knopf oder die Repo-Quelle synchronisieren) → der Badge-Zähler sinkt **sofort ohne Neuladen**; sind alle Updates angewendet, verschwindet das Badge (zurückgehaltene Breaking-Updates zählen weiter, bis sie manuell entschieden sind - das ist korrekt). **Kein Update vorhanden:** Badge erscheint **nicht** (kein leeres Pille-Element in der Kopfzeile). **Fehlertoleranz:** Netz beim App-Start ausschalten → kein Absturz, kein Fehler-Toast, die Kopfzeile rendert normal (das Badge bleibt einfach unsichtbar, es handelt sich um Begleit-Chrome, kein blockierender Ladezustand) | | |
| TC-0432 | **Multiple-Choice Single/Multi-Umschalter (#1888):** [E2E: `mc-single-multi-toggle.spec.ts`] Im MC-Inline-Editor (Schritt 3, `ExerciseEditor`) steht der Modus-Umschalter ("Wie viele Antworten sind richtig?") als Segmented-Control **ganz oben, vor der ersten Options-Zeile**. Neue MC-Übung (KI-generiert ODER manuell angelegt): Default ist **"Eine Antwort erlauben"**, die Options-Marker sind Radios (genau eine richtig). Umschalten auf **"Mehrere Antworten erlauben"** → Marker werden Checkboxen, zwei richtige möglich, gespeicherte Übung ist mit Mehrfachauswahl **abspielbar**. Zurück auf "Eine Antwort" → auf genau eine richtige reduziert. Eine bestehende MC-Übung mit gesetztem `multiple`-Wert öffnet **unverändert** in ihrem ursprünglichen Zustand. | | | |
| TC-0433 | Erklärung im Inline-Editor (#2992) | Im Inline-Editor jeder Übung (Schritt 3, `ExerciseEditor` UND `ExtensionExerciseEditor`) steht unter den typspezifischen Feldern das Markdown-Textfeld **„Erklärung nach der Antwort (optional, Markdown)"** mit Hinweiszeile und Zeichenzähler „n / 2000 Zeichen". Solange das Feld leer ist, gibt es den Knopf **„Vorlage einfügen"**: ein Klick füllt das Gerüst (**Regel**, **Wort für Wort**, **Weitere Beispiele**, **Typischer Fehler**) ein und der Knopf verschwindet. Text eintippen, speichern, die Zeile erneut öffnen → der Text ist (getrimmt) da; die Lektion speichern und abspielen → nach der Antwort erscheint der Kasten „Erklärung" mit gerendertem Markdown (#2991). Feld komplett leeren und speichern → die gespeicherte Übung trägt KEIN `explanation`-Feld (kein leerer String im JSON). Mehr als 2000 Zeichen sind nicht eintippbar (maxlength); eine geladene Übung mit längerer Erklärung zeigt „Die Erklärung ist zu lang …" und Speichern ist gesperrt, bis gekürzt wurde. | | |
| TC-0926 | Inline-Editor folgt den Regeln der Engine (#3387) | Im Inline-Editor (Schritt 3) eine Zuordnung auf **ein** vollständiges Paar reduzieren → Speichern ist aktiv und die Übung wird mit diesem einen Paar gespeichert. Ohne vollständiges Paar bleibt Speichern gesperrt mit „Füge mindestens ein vollständiges Paar hinzu". Einen linken Begriff in anderer Schreibung wiederholen (`un` / `UN`) → gesperrt mit dem Hinweis, dass jeder Begriff nur einmal vorkommen darf. Einen Lückentext im Modus „Auswahl" ohne Distraktor → gesperrt mit „Eine Auswahllücke braucht mindestens einen Distraktor". Ein geforktes Set mit einer `from_cards`-Zuordnung (z. B. `psych-rhetorik`, Lektion 1) öffnen und deren Übung bearbeiten → Speichern ist aktiv (früher dauerhaft gesperrt). In jedem Fall gilt: Was der Editor speichern lässt, lässt sich auch als Lektion speichern. | | |
| TC-0928 | Lokal speichern prüft Gültigkeit, Teilen die Minima der Engine (#3389) | Neue Lektion mit 5 Karten, in Schritt 3 nur **eine** Zuordnung erzeugen oder behalten → der Hinweis lautet „Zum Teilen sind mindestens 5 Übungen nötig", und „Weiter" ist aktiv. Mit null Übungen blockiert „Weiter" mit „Erstelle mindestens eine Übung, um fortzufahren." In Schritt 4 stehen unter „Nötig zum Teilen" drei Zeilen (mindestens 5 Übungen, mindestens 2 Übungstypen, jede Übung hat genug Antworten oder Paare). „Lokal speichern" ist aktiv, „Speichern und teilen" gesperrt. Mit dem Generator (Zuordnung + Freitext, 10 Übungen) ist die dritte Zeile rot, solange eine Freitext-Übung nur eine akzeptierte Antwort hat; nach einer zweiten Antwort für jede wird sie grün und „Speichern und teilen" aktiv. Ein Klick darauf öffnet „Meine Inhalte" mit dem Teilen-Assistenten für genau diese Lektion (#3660); er meldet keinen Mindestwert-Fehler. Beim Bearbeiten einer gespeicherten Lektion gibt es keine Teilen-Zeilen. | | |
| TC-0434 | Aufgabentyp umwandeln -> Freitext (EXP-050 Stufe 1, #2511) | Im Inline-Editor (Schritt 3, `ExerciseEditor`) einer **Wortkacheln**- oder **Multiple-Choice**-Übung steht oben ein Auswahlfeld **„Aufgabentyp"** mit dem aktuellen Typ und der Alternative **„Freitext"**. Auf „Freitext" umstellen: die Felder wechseln zum Freitext-Editor, die **akzeptierte Antwort ist vorbefüllt** (Wortkacheln: die zusammengesetzte Kachel-Reihe; MC: die richtige Option, falsche Optionen wandern in die Distraktoren). Speichern und die Übung als Freitext abspielen. Bei anderen Übungstypen (Freitext, Matching, Cloze, Bildauswahl) erscheint **kein** Auswahlfeld. Erwartung: der Lernfortschritt der umgewandelten Übung bleibt erhalten (gleicher Antwort-Schlüssel), Abbrechen verwirft die Umwandlung. | | |
| TC-0436 | Fehlerkorrektur + Lückentext umwandeln -> Freitext (EXP-050 Stufe 2, #2511) | Beim Bearbeiten einer bestehenden Lektion: - Eine **Fehlerkorrektur**-Übung (`ext:al-error-correction`) trägt dasselbe „Aufgabentyp"-Auswahlfeld; „Freitext" wählen -> die akzeptierte Korrektur ist als Antwort vorbefüllt, **keine Rückfrage** (schlüsselerhaltend). - Ein **Lückentext** (Cloze, Modus Auswahl/Tippen) mit **genau einer Lücke**: „Freitext" wählen -> vorbefüllt, **keine Rückfrage**. - Ein **Lückentext mit mehreren Lücken**: „Freitext" wählen -> **es erscheint ein Bestätigungsdialog** („Aufgabentyp umwandeln?", rot), weil nur die erste Antwort erhalten bleibt und der Lernfortschritt der übrigen nicht mitgenommen wird. **Bestätigen** wandelt um (erste Lücke als Freitext-Antwort), **Abbrechen** lässt den Lückentext unverändert. - Ein **Multiselect-Lückentext** trägt **kein** Auswahlfeld (nicht angeboten). | | |
| TC-0437 | Freitext umwandeln -> Multiple-Choice / Lückentext (EXP-050 Stufe 3, #2511) | Beim Bearbeiten einer bestehenden Lektion eine **Freitext**-Übung öffnen. Das „Aufgabentyp"-Auswahlfeld bietet jetzt **„Multiple Choice"** und **„Cloze"** an. - **-> Multiple Choice:** die akzeptierte Antwort wird die **richtige Option**; sind im Freitext Distraktoren hinterlegt, füllen sie die falschen Optionen (dann direkt gültig). Ohne Distraktoren steht **eine leere Option** da und **„Speichern" ist gesperrt**, bis eine zweite, andere Option eingetragen ist (der Validator-Hinweis erscheint). Keine Rückfrage (schlüsselerhaltend). - **-> Cloze:** es entsteht ein Ein-Lücken-Cloze (`___`) mit der Antwort in der Lücke, direkt gültig; den Satz um die Lücke herum ergänzen und speichern. - Erwartung: `id`/`stable_id` unverändert, Lernfortschritt bleibt (gleicher Antwort-Schlüssel). | | |
| TC-0438 | Benotetes Quiz <-> Leseverständnis umwandeln (EXP-050 Stufe 3b, #2511) | Beim Bearbeiten einer bestehenden Lektion (Zeile im `ExerciseGenerator`, nicht der reine „Extension hinzufügen"-Flow): - **Benotetes Quiz -> Leseverständnis:** im „Aufgabentyp"-Feld „Leseverständnis" wählen -> der Editor **bleibt der Extension-Editor**, die Fragen bleiben, aber die **Passage ist leer** und **„Speichern" ist gesperrt**, bis ein Text eingegeben ist. (Die Punkte pro Frage entfallen.) - **Leseverständnis -> Benotetes Quiz:** „Benotetes Quiz" wählen -> die Passage entfällt, jede Frage bekommt **1 Punkt** (direkt gültig), Bestehensschwelle 60 %. - Randfall: hat eine Multiple-Choice-Frage **mehrere richtige** Optionen, erscheint der rote Bestätigungsdialog (Schlüssel wandert); sonst keine Rückfrage. | | |
| TC-0439 | Leere Felder nach Umwandlung per KI vorschlagen (EXP-050 Stufe 4, #2511) | Nach einer Umwandlung (Stufe 3) das jeweils leere Zielfeld füllen lassen. Der Knopf erscheint **nur solange das Feld leer** ist (bei Multiple Choice: solange weniger als drei falsche Optionen vorhanden sind). - **Multiple Choice -> „Falsche Antworten per KI vorschlagen":** die richtige Antwort bleibt unberührt; die KI ergänzt die fehlenden falschen Optionen. Bereits eingetippte Optionen und die richtige Antwort werden **nie überschrieben**. Vorschläge, die der Antwort gleichen, zu kurz oder Dubletten sind, werden verworfen („lieber einer weniger"); bleibt nichts übrig, erscheint der Hinweis, eine falsche Antwort von Hand zu ergänzen. - **Lückentext -> „Satz per KI vorschlagen":** nur wenn der Satz noch der blosse Platzhalter `___` ist -> die KI liefert einen Beispielsatz, in dem die Antwort als `___` erscheint. Danach ist der Knopf weg. - **Leseverständnis -> „Lesetext per KI vorschlagen":** nur bei leerer Passage und mindestens einer Frage -> die KI schreibt einen Lesetext zu den Fragen. - **Ohne eigenen KI-Schlüssel (BYOK):** der Knopf ist ausgegraut, aber antippbar; Tippen/Fokus zeigt einen Hinweis mit Link zu **AI-Einstellungen** und löst **keine** KI-Anfrage aus. - Unter jedem Knopf steht der Hinweis, dass es KI-Entwürfe sind, die vor dem Speichern zu prüfen und anzupassen sind. (Sichtprüfung: Desktop + Mobil.) | | |
| TC-0440 | Token-Rollen annotieren (#3072) | Schritt 2, eine Karte anlegen (z. B. Vorderseite „der Hund in dem Garten", Rückseite „the dog in the garden"), dann auf der Zeile „Bearbeiten" öffnen. Unter dem Bildfeld steht „Token-Rollen (optional)". Prüfe der Reihe nach: (a) Ein Wort eintippen, das NICHT genau so in der Vorderseite steht (z. B. „Katze") -> „Hinzufügen" bleibt grau und darunter erscheint die Meldung, dass das Wort so nicht vorkommt. Gleiches bei falscher Groß-/Kleinschreibung („der" statt „Der", wenn die Vorderseite groß beginnt). (b) Das Wort exakt wie in der Vorderseite eintippen, Rolle im Auswahlfeld wählen, „Hinzufügen" -> die Zeile erscheint mit Wort und Rollenname. (c) Dasselbe Wort noch einmal -> Meldung, dass es schon annotiert ist. (d) Das Auswahlfeld bietet GENAU sieben Rollen (Artikel, Substantiv, Verb, Adjektiv, Präposition, Genus-Marker, Tempus-Marker) und kein Freitextfeld. (e) Speichern, die Karte erneut zum Bearbeiten öffnen -> die Annotationen stehen noch da. (f) Telefon-Breite (unter 769 px, #3087): die Eingabezeile steht untereinander (Wortfeld volle Breite, Auswahlfeld volle Breite, „Hinzufügen" darunter), nichts ragt aus der Karte; ab Tablet-Breite bleibt sie einzeilig und das Wortfeld füllt den Restplatz. | | |
| TC-1017 | Neue Lektion mit kollidierender Set-ID (#4023) | Meine Inhalte → „Neue Lektion erstellen": Titel wählen, dessen titelgebundene Set-ID ein eigenes Set bereits trägt (z. B. zwei nicht-lateinische Titel, die früher dieselbe ID ergaben) → „Lokal speichern". Erwartung: Eine frische, nicht-kollidierende ID wird vergeben (z. B. „…-copy"); das bestehende Set wird NICHT ersetzt und bleibt unverändert. Gilt für beide Speichermodi (API + Dexie). | | |

### TS-0150 Übungseditor: Vorschau und Lückentext mit Wortbank (#4141, #4278, #3927)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1064 | **Vorschau neben dem Übungseditor, am Computer ([#4141](https://github.com/astrapi69/adaptive-learner/issues/4141), [#4278](https://github.com/astrapi69/adaptive-learner/issues/4278))**<br>Du brauchst: einen Computer. Das Browserfenster ist maximiert, der Zoom steht auf 100 %.<br>1. „Inhalte“ > „Erstellen“ öffnen. Fragt die App nach einem Entwurf: „Neu starten“. Bei „Titel“ `Vorschau` eintragen, „Weiter“.<br>2. Vier Karten anlegen: das englische Wort bei „Vorderseite (gelernt)“, das deutsche bei „Rückseite (deine Sprache)“, dann „Karte hinzufügen“. Die Wörter: `house` und `Haus`, `window` und `Fenster`, `door` und `Tür`, `kitchen` und `Küche`. Danach „Weiter“.<br>3. Weiter unten „Übung hinzufügen“ drücken und „Freitext“ wählen.<br>4. Bei „Frage / Aufgabenstellung“ `Was heißt Haus auf Englisch?` eintragen, bei „Akzeptierte Antworten“ `house`, dann „Hinzufügen“ drücken.<br>5. Ans Ende der Frage klicken, zwei Sekunden warten und ` Ein Wort.` dazu tippen.<br>6. Die Zahl vor „XP“ in der oberen Leiste merken. In der Vorschau auf „Tipp anzeigen“ drücken, `house` eintippen und „Antwort prüfen“ drücken.<br>7. Die Frage ganz löschen. | zu 3: Links stehen die Felder, rechts die „Vorschau“ mit dem Satz „Die Vorschau erscheint, sobald die Felder der Aufgabe vollständig sind.“ „Speichern“ und „Abbrechen“ stehen unter beiden Spalten. Siehst du über den Feldern zwei Knöpfe „Editor“ und „Vorschau“, ist das Fenster zu schmal.<br>zu 4: Rechts erscheinen die Frage, ein leeres Antwortfeld, „Tipp anzeigen“ und „Antwort prüfen“.<br>zu 5: Der Text landet in der Frage. Kurz danach zeigt ihn auch die Vorschau.<br>zu 6: „Richtig!“ Die XP (deine Punkte) in der oberen Leiste bleiben gleich, auch wenn am Tipp „−5 XP“ steht: In der Vorschau wird nichts gespeichert.<br>zu 7: Statt der Aufgabe steht wieder der Satz aus Schritt 3.<br>Der Kasten „Einige ausgewählte Typen haben keine Übungen ergeben“ gehört nicht zu diesem Fall.<br>Automatisiert: `e2e/dexie/exercise-preview.spec.ts` (Felder und Vorschau nebeneinander, Weitertippen, eine Antwort), `frontend/src/components/create-lesson/preview/ExercisePreview.test.tsx` (Tipp und Antwort speichern nichts, leere Felder).<br>Nur von Hand: nichts, eine Stichprobe genügt. | | |
| TC-1065 | **[MOBILE] Umschalter „Editor“ und „Vorschau“ ([#4141](https://github.com/astrapi69/adaptive-learner/issues/4141))**<br>Du brauchst: ein Handy.<br>1. TC-1064 bis Schritt 4 ausführen.<br>2. Über den Feldern auf „Vorschau“ tippen.<br>3. Dort `house` eintippen und auf „Antwort prüfen“ tippen.<br>4. Auf „Editor“ tippen. | zu 1: Über den Feldern stehen die Knöpfe „Editor“ und „Vorschau“. „Editor“ ist gewählt, die Vorschau ist nicht zu sehen.<br>zu 2: Die Felder verschwinden, die Aufgabe erscheint.<br>zu 3: „Richtig!“<br>zu 4: Die Felder sind wieder da, mit allem, was du eingetippt hast.<br>Automatisiert: `e2e/dexie/exercise-preview.spec.ts` (hin und zurück in Handybreite, die Eingaben bleiben).<br>Nur von Hand: ob beide Knöpfe auf einem echten Handy mit dem Daumen gut zu treffen sind. | | |
| TC-1068 | **Lückentext mit Wortbank anlegen ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>Bei einer Wortbank stehen die Wörter unter dem Satz, und der Lernende tippt sie in die Lücken.<br>Du brauchst: einmal einen Computer, einmal ein Handy.<br>1. „Inhalte“ > „Erstellen“ öffnen. Fragt die App nach einem Entwurf: „Neu starten“. Bei „Titel“ `Wortbank` eintragen, „Weiter“.<br>2. Die vier Karten aus TC-1064, Schritt 2 anlegen, danach „Weiter“.<br>3. Weiter unten „Übung hinzufügen“ drücken und „Lückentext“ wählen. Bei „Frage / Aufgabenstellung“ `Ergänze den Satz.` eintragen, bei „Satz (___ für jede Lücke verwenden)“ `Wir ___ am Samstag ___ Kino.` (je Lücke drei Unterstriche).<br>4. Bei „Lücke 1: akzeptierte Antworten“ `gehen` eintragen, bei „Lücke 2: akzeptierte Antworten“ `ins`, jeweils „Hinzufügen“ drücken.<br>5. Bei „Wie wird geantwortet?“ auf „Option auswählen“ drücken.<br>6. Auf „Wortbank“ drücken.<br>7. Bei „Falsche Antworten“ `gehen` eintragen und „Hinzufügen“ drücken.<br>8. `gehen` dort mit dem X wieder entfernen, dann `geht` und `in die` hinzufügen. Einmal auf „Option auswählen“ und zurück auf „Wortbank“ drücken.<br>9. Nacheinander „Speichern“, „Weiter“, „Lokal speichern“, „Lektion spielen“ und „Weiter“ drücken.<br>10. „gehen“ und „ins“ antippen, dann „Prüfen“ drücken. | zu 4: Bei „Wie wird geantwortet?“ ist „Eintippen“ gewählt.<br>zu 5: „Eine Auswahllücke braucht mindestens einen Distraktor.“ Ein Distraktor ist eine falsche Antwort. „Speichern“ lässt sich nicht drücken.<br>zu 6: Die Meldung ist weg, „Speichern“ lässt sich drücken. Dazu steht da: „Optional. Ohne falsche Antworten ist nur noch die Reihenfolge der Wörter gefragt.“<br>zu 7: „Eine falsche Antwort darf nicht zugleich eine akzeptierte Antwort einer Lücke sein.“ „Speichern“ lässt sich nicht drücken.<br>zu 8: „geht“ und „in die“ sind nach dem Wechsel noch da.<br>zu 9: Nach „Lokal speichern“ steht da „Lektion gespeichert!“ Beim Spielen erscheint der Satz mit zwei leeren Lücken, darunter in gemischter Reihenfolge „gehen“, „ins“, „geht“ und „in die“.<br>zu 10: „Alles richtig!“<br>Automatisiert: `e2e/dexie/cloze-answer-mode.spec.ts` (anlegen, speichern und spielen, auch in Handybreite), `frontend/src/components/create-lesson/ExerciseEditor.test.tsx` (die Meldungen und der Wechsel).<br>Nur von Hand: ob die drei Knöpfe bei „Wie wird geantwortet?“ auf einem echten Handy gut zu treffen sind. | | |

### TS-0151 Eine Auswahl verschiebt die Seite nicht (#4320)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1069 | **[MOBILE] Eine Auswahl verschiebt die Seite nicht ([#4320](https://github.com/astrapi69/adaptive-learner/issues/4320))**<br>Du brauchst: ein Handy.<br>1. „Einstellungen“ öffnen. Der Bereich „Allgemein“ ist schon offen. Bis „Darstellung“ und „Farbschema“ scrollen.<br>2. Nacheinander „Graphite“, „Catppuccin Latte“ und „Amethyst Haze“ antippen. Danach auf „Klassisch“ tippen und zwei Farbschemas von dort wählen.<br>3. Ganz nach unten und wieder ganz nach oben scrollen.<br>4. TC-1064, Schritt 1 und 2 ausführen. Dann „Übung hinzufügen“ drücken und „Multiple Choice“ wählen.<br>5. Bei „Wie viele Antworten sind richtig?“ dreimal zwischen „Eine Antwort erlauben“ und „Mehrere Antworten erlauben“ wechseln. Danach scrollen wie in Schritt 3. | zu 2: Die Farben der App ändern sich sofort, und die Seite springt nicht.<br>zu 3 und 5: Die obere Leiste mit dem Menüknopf bleibt immer zu sehen. Unten erscheint keine leere Fläche. Das Scrollen geht wie gewohnt.<br>Automatisiert: `e2e/dexie/document-scroll.spec.ts` (ein Farbschema und ein Wechsel der Antwortform, auch in Handybreite).<br>Nur von Hand: das Wischen auf einem echten Handy. | | |

### TS-0055 Karten-Bild-Upload (#1763 / #1764) [E2E: `card-image-upload.spec.ts`]

> TC-0445 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Create-Lesson Schritt 2 (Karten-Editor), im Hinzufügen-Formular +
> jeder Karten-Zeile (`CardImageField`).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0442 | Feld „Bild (optional)" mit „Bild hochladen"-Button; nach Upload 64x64-Vorschau + „Entfernen" | | | |
| TC-0443 | Nur JPEG / PNG / WebP akzeptiert; anderer Typ → Inline-Fehler (role=alert), kein Crash | | | |
| TC-0444 | Grosse Datei wird runterskaliert (≤512px Kante, ~150 KiB Kappe); undekodierbare Datei → Fehler statt Crash | | | |
| TC-0446 | Round-Trip: Karte mit hochgeladenem Bild → exportieren → re-importieren → Bild erhalten | | | |

### TS-0056 Lesson-Player UX (v2.3.0)

> TC-0448, TC-0450, TC-0451, TC-0918, TC-0454, TC-0455 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0449 | Position vor der ersten Übung (#3075): Lektion öffnen, nur durch zwei Theorieschritte blättern, KEINE Übung beantworten, Seite neu laden -> Resume-Dialog erscheint, „Fortsetzen" landet auf dem zuletzt offenen Schritt (vorher: Neustart bei Schritt 1 ohne Dialog) | | | |
| TC-0919 | Ohne Lernprofil (#3364): in einem privaten Fenster ohne Onboarding eine Lektion öffnen -> oben steht „Lege ein Lernprofil an, um deinen Fortschritt zu speichern" mit dem Link „Lernprofil anlegen", der zum Onboarding führt; mit Profil fehlt der Hinweis | | | |
| TC-0917 | App-Wechsel mitten in der Lektion (#3361): eine Übung beantworten, das Handy sperren oder in eine andere App oder einen anderen Tab wechseln und zurückkommen -> KEIN Dialog „Lektion fortsetzen?", die Lektion läuft am selben Schritt weiter; auf dem Dashboard steht sie danach nicht unter „Pausierte Lektionen" | | | |
| TC-0930 | Zurückblättern hinter eine Übung (#3365): eine Lektion bis hinter die zweite Übung spielen, dann mit „Zurück" auf einen Theorieschritt davor gehen und die Lektion über das Logo verlassen -> auf dem Dashboard in der Karte „Weiterlernen" auf „Fortsetzen", im Dialog „Fortsetzen" -> die Lektion öffnet genau diesen Theorieschritt (vorher: den Schritt nach der letzten Übung) | | | |
| TC-0452 | Auto-Weiter + „Zurück" (#1921): Einstellung „Automatisch weiter" (Settings -> Lernen) AN -> eine Übung richtig beantworten, die App springt automatisch zur nächsten Aufgabe -> dann „Zurück" klicken: die vorherige (bereits gelöste) Aufgabe bleibt stehen und springt NICHT sofort wieder vor; der „Weiter"-Button ist weiter klickbar | | | |
| TC-0453 | Titelbereich schlanker, keine In-Lektion-Beschreibung mehr (#1635) | | | |
| TC-0456 | **[MOBILE] VoiceOver nennt den Namen jedes Auswahlfelds ([#2037](https://github.com/astrapi69/adaptive-learner/issues/2037))**<br>VoiceOver liest am iPhone vor, was unter dem Finger liegt. Ein- und ausschalten geht mit „Hey Siri, VoiceOver ein“ und „VoiceOver aus“.<br>Du brauchst: ein iPhone.<br>1. „Inhalte“ > „Erstellen“ öffnen und VoiceOver einschalten.<br>2. Mit einem Finger nach rechts wischen, bis du bei „Bereich“, „Gelernte Sprache“, „Deine Sprache“ und „Niveau“ angekommen bist. | zu 2: Du hörst jedes Mal den Namen des Felds und den gewählten Wert, zum Beispiel „Niveau“ und „A1“. Hörst du nur den Wert, ist es ein BUG.<br>Automatisiert: `e2e/dexie/select-a11y.spec.ts` (jedes Feld hat einen Namen).<br>Nur von Hand: was VoiceOver wirklich sagt. | | |

### TS-0057 Ungültige Lektion: freundliche Fehlermeldung (#1808 / #1824)

> TC-0458, TC-0459 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0457 | Deutsche Umlaut-Karten (`währung`, `präsenz`) laden korrekt | App akzeptiert Unicode-Kleinbuchstaben in Karten-ids/-tags, #1808 | | |

### TS-0058 Diagnose-Sonde: Settings-Schalter + Protokoll (#2782)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0460 | Einstellungen > Diagnose & Support: Schalter „Tipp- und Viewport-Sonde" einschalten | die Mess-Leiste erscheint SOFORT oben (ohne Neuladen); ausschalten entfernt sie sofort | | |
| TC-0461 | Mit aktiver Sonde: irgendwo tippen, dann in den Einstellungen „Protokoll kopieren" | die Zwischenablage enthält den Eintrag (Zeile mit `tap` und `deltaY=`); der Zähler daneben zeigt > 0 aufgezeichnete Ereignisse | | |
| TC-0462 | Seite neu laden | der Zähler bleibt erhalten (Protokoll überlebt Reload); „Protokoll leeren" setzt ihn auf 0 | | |
| TC-0463 | `?vvdiag=1` an die URL angehängt aktiviert dieselbe Sonde | der Settings-Schalter zeigt danach AN (ein gemeinsames Flag) | | |
| TC-0464 | „Mess-Leiste anzeigen" AUS | die Leiste verschwindet sofort, Kopfbereich/Menü sind wieder frei - aber neue Taps erhöhen weiterhin den Protokoll-Zähler (Aufzeichnung läuft unsichtbar weiter, #2785) | | |

### TS-0059 KI-Prüfung: Vorschläge übernehmen (AIV-07, #3060)

> TC-0470 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0465 | Browser-Modus mit konfiguriertem KI-Schlüssel, eigene Lektion (Inhalte > Meine Inhalte) mit einem absichtlichen Fehler auf einer Karte (z. B. „casa" statt „la casa"); „Mit KI prüfen" ausführen | der Bericht listet die Karte, die Fußzeile trägt den Knopf „Vorschläge übernehmen" | | |
| TC-0466 | „Vorschläge übernehmen": eine Tabelle mit Lektion, Karte, Feld, „Aktuell" und „Vorschlag", jede Zeile angehakt | darunter die Zahl der Hinweise ohne übernehmbaren Wert (falls vorhanden); der Bestätigen-Knopf zählt „N Felder in M Karten" | | |
| TC-0467 | Eine Zeile abhaken, bestätigen | nur die angehakten Felder ändern sich (Lektion öffnen oder im Editor nachsehen), Titel, Sprachen, Niveau und Beschreibung des Sets bleiben; Toast „N Felder übernommen"; der Lernfortschritt der Lektion bleibt erhalten | | |
| TC-0468 | Im Ergebnis „Letzte Übernahme rückgängig machen" | die Felder tragen wieder den alten Wert, Toast „Übernahme rückgängig gemacht."; der Undo-Knopf verschwindet | | |
| TC-0469 | Dialog schließen und „Mit KI prüfen" erneut öffnen | kein gecachter Bericht mehr, die Kostenschätzung erscheint (der Bericht wurde nach der Übernahme verworfen) | | |

### TS-0060 Einstellungen > Plugins: Installierte Plugins (#3055)

> TC-0474 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0471 | Desktop-App (API-Modus), Einstellungen > Plugins: oben die Karte „Installierte Plugins" mit einer Zeile je geladenem Plugin, alphabetisch: Name, Version, Quelle („Paket") und der Aktivierungszeitpunkt in der App-Sprache formatiert; darunter unverändert die Karte „Lern-Repository" | | | |
| TC-0472 | Direkt nach dem Öffnen steht kurz „Plugins werden gelesen…", dann die Liste | bei laufendem Backend kein Fehler, kein Toast | | |
| TC-0473 | Backend stoppen, Tab neu laden | die Karte zeigt die Zeile „Plugin-Status konnte nicht gelesen werden: …" und ein Toast trägt dieselbe Meldung; die Karte „Lern-Repository" bleibt sichtbar | | |
| TC-0936 | Karte „Lern-Repository", frische Installation: das Feld „Repository-Verzeichnis" ist leer, darunter steht „Leer lassen für den Standard: repos im Datenverzeichnis (siehe Über)", kein fester Linux-Pfad; bei 375 px bricht der Hinweis um statt abgeschnitten zu werden (#3451) | | | |
| TC-0937 | Desktop-App, Git-Persistenz an, Feld leer lassen, speichern, auf der Lern-Repository-Seite „In Git speichern" | Toast „In Git gespeichert: <Commit>"; auf der Platte liegt der Ordner „repos/<Projekt-ID>/" mit README.md unterhalb des Datenverzeichnisses, das Einstellungen > Über zeigt; ein eingetragener eigener Pfad gewinnt weiterhin | | |

### TS-0061 Diagnose-Sonde: Fehltipp-Markierung + Aktionen (#3043)

> TC-0476 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0475 | Sonde AN, Mess-Leiste sichtbar: die Leiste zeigt neben „Werte kopieren" und „Details" den Knopf „Daneben!" | | | |
| TC-0477 | Auf einer Lektionsseite eine Antwort-Kachel antippen | die `actions`-Sektion bekommt eine `click`-Zeile mit `target=`, `downTarget=` und `mismatch=0`; ein Textfeld antippen ergibt zusätzlich eine `focus`-Zeile mit `top=`/`bottom=`/`vis=` | | |
| TC-0478 | Die letzte Tipp-Zeile der Leiste trägt zusätzlich `hit=`, `above1=`, `above2=`, `pageY=`, `screenY=`, `hdrTop=`, `ftrBot=`, `room=` und `focusTop=`/`focusBot=`/`focusVis=` | in den Einstellungen „Protokoll kopieren" liefert dieselben Felder plus die `click`-/`focus`-/`mark`-Einträge | | |

### TS-0062 Sticky-Knopf für die Mess-Leiste (#2799)

> TC-0484 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0479 | Einstellungen > Diagnose & Support: „Sticky-Knopf für die Mess-Leiste" einschalten (Sonde muss AN sein) | ein runder schwebender Knopf erscheint SOFORT unten links | | |
| TC-0480 | Knopf antippen | die Mess-Leiste verschwindet (genau wie „Mess-Leiste anzeigen" AUS); erneut antippen: sie erscheint wieder - der Settings-Schalter „Mess-Leiste anzeigen" spiegelt jeden Tipp (ein gemeinsames Flag) | | |
| TC-0481 | Unter dem Schalter erscheint die Positionswahl (4 Ecken) | „Oben rechts" wählen - der Knopf springt sofort in die Ecke; Standard ist „Unten links" | | |
| TC-0482 | Tipps AUF den Knopf tauchen NICHT im Diagnose-Protokoll auf | der Zähler in den Einstellungen bleibt beim Umschalten stehen | | |
| TC-0483 | Mit aktiver unterer Tab-Leiste (#2786): der Knopf in einer unteren Ecke schwebt ÜBER der Tab-Leiste | verdeckt keine Tabs | | |

### TS-0063 Menüposition mobil: untere Tab-Leiste als Option (#2786)

> TC-0488 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0485 | Einstellungen > Allgemein > Oberfläche: „Menüposition (mobil)" steht auf „Oben (Menü-Knopf)" (Standard) | KEINE untere Leiste | | |
| TC-0486 | „Unten (Tab-Leiste)" wählen | die Leiste erscheint SOFORT unten (Lernen/Inhalte/Lernpfad/Fortschritt/Mehr); Inhalt wird nicht von ihr verdeckt (Scroll-Reserve unten) | | |
| TC-0487 | Mit unterer Leiste: Hamburger-Menü oben funktioniert weiterhin | | | |
| TC-0489 | Zurück auf „Oben": Leiste verschwindet sofort | Einstellung übersteht einen Reload | | |

### TS-0064 Kopfzeile am Telefon: Menü-Knopf und Logo bleiben bei vielen Abzeichen (#3123)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0490 | Telefon (375 und 430 px breit, z. B. iPhone 14 Pro Max) mit fälligen Wiederholungen, einer verfügbaren Set-Aktualisierung und XP: Dashboard öffnen | Der Menü-Knopf oben links hat seine volle Breite (kein schmaler Strich) und das Logo daneben ist sichtbar | | |
| TC-0491 | Die Abzeichen zeigen am Telefon nur die Zahl neben dem Symbol („718" statt „718 fällig", „1" statt „1 Aktualisierungen") | Tooltip bzw. Vorlesen nennt weiterhin den vollen Text | | |
| TC-0492 | Passen die Abzeichen nicht mehr neben Menü-Knopf und Logo, brechen sie rechtsbündig in eine zweite Zeile um | nichts wird abgeschnitten, die Seite scrollt nicht seitlich | | |
| TC-0493 | Desktop ab 1280 px: Kopfzeile einzeilig, auch bei 1280 px mit fälligen Wiederholungen (#3339) | beide Abzeichen-Symbole in voller Größe, die XP-Anzeige zweizeilig („Stufe 2" / „100 XP"). Unter 1536 px zeigen die Abzeichen nur die Zahl, ab 1536 px den vollen Text | | |
| TC-0924 | Tablet und schmaler Laptop (zwischen 769 und 1279 px, z. B. 1024 px oder iPad quer, #3355): oben Menü-Knopf statt Link-Leiste | das Menü öffnet die Navigation als Ausklapp-Liste, nichts ragt über den rechten Rand, die Seite scrollt nicht seitlich | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 2: Settings, Navigation, Zusammenfassung, Create-Lesson).*
