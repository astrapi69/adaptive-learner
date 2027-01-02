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

> TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0357, TC-0359 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content?tab=my`), Drei-Punkte-Menü eines Sets im
> Status **Abgeschlossen**. Ein neuer Durchgang hebt den ersten für die
> spätere Auswertung auf, statt ihn zu überschreiben oder zurückzusetzen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0358 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Der Ablauf muss in BEIDEN Modi funktionieren | | |

### TS-0050 Als Kopie bearbeiten - heruntergeladene Sets forken (#2654, EXP-046)

> TC-0360, TC-0361, TC-0362, TC-0363, TC-0364, TC-0365 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content`), Drei-Punkte-Menü eines HERUNTERGELADENEN
> (fremden) Sets - nicht bei eigenen "Meine Lektionen"-Sets, die haben direkt
> "Bearbeiten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0366 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Der Fork muss in BEIDEN Modi funktionieren | | |

### TS-0051 Abstammung beim Fork - „Eigene Bearbeitung"-Badge + „basiert auf"-Credit (#2655, EXP-046)

> TC-0367, TC-0368, TC-0369, TC-0370, TC-0371, TC-0372 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Import-Tab (`/content?tab=import`), Abschnitt "Meine Lektionen" - jede
> geforkte Kopie (egal ob per "Als Kopie bearbeiten", "Lektion importieren"
> oder "Als Kopie speichern" im Lektioneditor entstanden).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0373 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Badge + Credit-Zeile müssen in BEIDEN Modi erscheinen | | |

### TS-0052 Teilen-Assistent - Hinweis + Entfernen für mitgereiste Fremd-Credits (#2656, EXP-046)

> TC-0374, TC-0375, TC-0376, TC-0377, TC-0378, TC-0379 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Teilen-Assistent (`ShareWizard`) Schritt 1, direkt unter dem
> bestehenden "Dein Name (optional)"-Block. Voraussetzung für einen
> sichtbaren Fremd-Credit: eine geforkte Lektion mit "basiert auf"-Credit
> (#2655) oder eine importierte Lektion, deren `contributed_by` bereits
> gesetzt ist, bevor der Assistent geöffnet wird.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0380 | Beides prüfen: Desktop/Server (API-Modus) UND iOS-PWA/GitHub Pages (Dexie-Modus) | Hinweis + Entfernen-Knopf müssen in BEIDEN Modi funktionieren | | |

### TS-0053 Import/Export von Lektionen/Sets (#1672 / #1681 / #1685-Haertung)

> TC-0381, TC-0382, TC-0383, TC-0384, TC-0385, TC-0386, TC-0387, TC-0388, TC-0389, TC-0390, TC-0391 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Importieren (`/content?tab=import`) → "Lektion importieren" +
> per-Karte "Exportieren" / "Als Set exportieren"; akzeptiert `.json` (eine
> Lektion), `.zip` (ganzes Set = `manifest.yaml` + `lessons/`), `.txt` und
> eingefügten Text.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1080 | **[MOBILE] Antwort einer KI vom Handy einfügen ([#4370](https://github.com/astrapi69/adaptive-learner/issues/4370))**<br>Du brauchst: ein iPhone mit Safari oder ein Android-Handy mit Chrome und eine Chat-KI darauf. Kein Zugang zu einer KI? Öffne die Datei [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json) im Browser, kopiere ihren ganzen Text und beginne bei Schritt 2.<br>1. Die KI mit dem Prompt der Hilfeseite „Lektionen mit einer KI erstellen“ eine Lektion schreiben lassen und die ganze Antwort kopieren.<br>2. In der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen und auf „Aus der Zwischenablage einfügen“ tippen. Fragt das Handy nach, das Einfügen erlauben.<br>3. „Importieren“ drücken.<br>4. „Lektion öffnen“ drücken.<br>5. Schritt 2 wiederholen, das Einfügen aber ablehnen. Danach lange in das Feld „Lektion einfügen“ tippen und „Einsetzen“ oder „Einfügen“ wählen. | zu 2: Oben steht „Schritt 2 von 3: Prüfen“, darunter Titel, Sprache und die Zahl der Lektionen und Übungen.<br>zu 3: Oben steht „Schritt 3 von 3: Fertig“ und darunter, dass die Lektion unter „Meine Lektionen“ liegt.<br>zu 4: Die Lektion beginnt.<br>zu 5: Ein Hinweis sagt, dass der Browser das Lesen der Zwischenablage nicht erlaubt. Danach steht der Text im Feld, und „Prüfen“ lässt sich drücken.<br>Automatisiert: `e2e/dexie/lesson-paste-import.spec.ts` (Zwischenablage, Feld, Tabelle).<br>Nur von Hand: die Nachfrage des Handys, das Kopieren aus der KI-App und die Bildschirmtastatur. | | |

### TS-0054 Create-Lesson-Wizard (`/create-lesson`, v2.3.0)

> TC-0392, TC-0393, TC-0396, TC-0397, TC-0399, TC-0400, TC-0401, TC-0405, TC-0406, TC-0407, TC-0408, TC-0409, TC-0410, TC-0411, TC-0412, TC-0413, TC-0414, TC-0415, TC-0416, TC-0417, TC-0418, TC-0419, TC-0420, TC-0421, TC-0422, TC-0423, TC-0424, TC-0426, TC-0428, TC-0429, TC-0430, TC-0432, TC-0433, TC-0434, TC-0435, TC-0436, TC-0437, TC-0438, TC-0439, TC-0440, TC-0441, TC-0926, TC-0928, TC-1017 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0394 | Aufgabentyp-Auswahl im Assistenten (#2510) | Im Buchtext-Schritt steht **vor dem Textfeld** (zwischen Datei-/Abschnitts-Fläche und dem Lehrbuch-Textfeld, #2522) eine Auswahl „Aufgabentypen" mit drei Gruppen: **Standardtypen** (Zuordnung, Freitext, Lückentext, Wort-Kacheln, Multiple Choice) sind vorausgewählt; **Erweiterungstypen** (Kategorisierung, Fehlerkorrektur, Leseverständnis, Benotetes Quiz) sind hinzuwählbar; **„Aus Text nicht erzeugbar"** (Bildauswahl, Bildbeschreibung, Diktat) sind ausgegraut/deaktiviert mit einem Satz Begründung („Aus einem Text lassen sich keine Bilder oder Audio erzeugen … im Editor nachträglich ergänzbar"). Wer nichts ändert, bekommt das heutige Verhalten. Alles außer einem Typ abwählen → der letzte bleibt gewählt und der Hinweis „Mindestens ein Aufgabentyp muss gewählt bleiben." erscheint (nicht still). Ein hinzugewählter Typ ist beim nächsten Durchlauf noch gewählt (gemerkt). Generieren → nur die gewählten Typen entstehen; ein gewählter Typ, der aus dem Text nicht entstand, wird namentlich unter „Diese gewählten Typen sind aus dem Text nicht entstanden:" gelistet (nicht still weniger). **iOS-Standalone (PWA, Dexie-Modus):** die Auswahl kostet wenig Höhe (drei kompakte, umbrechende Gruppen), ist antippbar, und die gemerkte Auswahl übersteht einen Reload. **Barrierefrei:** die ausgegrauten Felder tragen eine Beschriftung + `aria-describedby` auf die Begründung. | | |
| TC-0395 | Reihenfolge der Typ-Auswahl (#2522) | Die Auswahl steht **oberhalb** des Lehrbuch-Textfelds, nicht darunter (erst sehen was erkannt wurde, dann Typen wählen, dann Text einfügen). **iOS-Standalone (PWA, kleines Gerät):** beim Öffnen des Buchtext-Schritts ist das Textfeld **ohne Scrollen** erreichbar - die Auswahl drückt es nicht unter die Falz; wer ein Kapitel einfügt, muss danach nicht nach oben scrollen, um die Typen zu finden. DOM-Reihenfolge entspricht der sichtbaren (keine Axe-Regression). | | |
| TC-0398 | **[MOBILE] Titel-Warnung wird sichtbar gescrollt (#2036)** | iPhone / schmaler Viewport, Schritt 1 OHNE Titel, nach unten zum Weiter-Button scrollen (Titelfeld oben ausserhalb des Sichtbereichs) → Weiter drücken: die Ansicht scrollt zum Titelfeld, das Feld erhält den Fokus und ist als ungültig markiert (roter Rahmen), der Hinweis „Ein Titel ist erforderlich." ist im Sichtbereich (KEIN Dead-End, keine Reaktion fehlt). Gilt für alle drei Einstiege: Weiter (Karten-Pfad), Karte „Wissenslektion aus Text" (Buch) und Karte „Erweiterungen" (Extension). Desktop-Regression: ist das Feld schon sichtbar, gibt es keinen Scroll-Sprung | | |
| TC-0425 | **[MOBILE] Ein eigenes Bild übersteht Sicherung und Neuinstallation ([#2095](https://github.com/astrapi69/adaptive-learner/issues/2095))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762) und ein Foto darauf. Hast du dort eigene Lerndaten, erstelle erst eine Sicherung davon.<br>1. „Inhalte“ > „Erstellen“ öffnen, einen Titel eintragen, „Mit Vorlage starten“ öffnen und „Erweiterte Übungstypen“ wählen.<br>2. „Erweiterungsübung hinzufügen“ und „Bildbeschreibung“ antippen. Unter „Anweisung / Aufgabe“ `Was ist das?` eintragen, das Foto hochladen, unter „Akzeptierte Antworten“ ein Wort eintragen und „Hinzufügen“ antippen, dann „Speichern“.<br>3. „Weiter“, „Lokal speichern“ und „Lektion spielen“ antippen und das Wort eintippen.<br>4. Unter „Einstellungen“ > „Daten“ auf „Sicherung erstellen“ tippen und die Datei auf dem iPhone speichern.<br>5. Die App vom Home-Bildschirm löschen, neu installieren und die Sicherung mit „Aus Sicherung wiederherstellen“ einlesen.<br>6. Den Flugmodus einschalten und die Lektion noch einmal spielen. | zu 3 und 6: Das Foto ist zu sehen, und dein Wort zählt als richtig.<br>Automatisiert: `frontend/src/storage/backup/image-description-backup-roundtrip.test.ts` (Bild und Antworten überstehen die Sicherung).<br>Nur von Hand: Löschen und Neuinstallieren auf einem echten iPhone. | | |
| TC-0427 | **[MOBILE] Die Tastatur verdeckt das Eingabefeld nicht ([#3002](https://github.com/astrapi69/adaptive-learner/issues/3002))**<br>Du brauchst: ein iPhone und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ antippen.<br>2. Bei einer Aufgabe mit Eingabefeld so scrollen, dass das Feld in der unteren Hälfte des Bildschirms liegt, und hineintippen.<br>3. Bei offener Tastatur einen Knopf auf der Seite antippen, zum Beispiel „Wie funktioniert das?“. | zu 2: Das Feld rückt nach oben und bleibt über der Tastatur zu sehen.<br>zu 3: Es reagiert der Knopf unter dem Finger, kein anderer. Tippt es daneben, hilft die Sonde aus TC-0766.<br>Automatisiert: `frontend/src/hooks/ui/useKeyboardPreReveal.test.tsx` (wann das Feld nach oben rückt).<br>Nur von Hand: die Tastatur eines echten iPhones. | | |
| TC-1088 | **[MOBILE] Der Reiter „Erstellen“ in der App auf dem Startbildschirm ([#3006](https://github.com/astrapi69/adaptive-learner/issues/3006), [#3012](https://github.com/astrapi69/adaptive-learner/issues/3012))**<br>Du brauchst: ein iPhone mit der App auf dem Startbildschirm (TC-0762).<br>1. In der App auf dem Startbildschirm „Inhalte“ öffnen und auf „Erstellen“ tippen.<br>2. Das Telefon quer und wieder hochkant drehen.<br>3. Die App im App-Umschalter schließen, neu öffnen und „Inhalte“ öffnen. | zu 1: Der Lektions-Assistent öffnet sich in der App, keine Adressleiste des Browsers erscheint.<br>zu 2: Die Reiter stehen jedes Mal in einer Zeile und springen nicht.<br>zu 3: Der erste Reiter ist offen, nicht „Erstellen“. | | |
| TC-0431 | Aktualisierungs-Badge in der Kopfzeile (#2904) | Ein installiertes Content-Set hat eine neuere Version (z. B. im Content-Browser bei einem Set „Aktualisierung verfügbar" antippen ODER die Set-Manifest-Version im Test-Repo erhöhen). Neu laden/App neu öffnen: **ohne** `/content` zu besuchen erscheint in der Kopfzeile neben dem Wiederholungs-Badge ein **Aktualisierungs-Badge** („N Aktualisierungen") mit Link zu `/content?tab=my`. Klick → landet auf dem Tab **Meine Inhalte** (#2998: unabhängig von der in Einstellungen → Allgemein konfigurierten Tab-Reihenfolge, auch wenn Importieren oder Entdecken vorne steht), das betroffene Set zeigt dort **„Aktualisierung verfügbar"** in der Zeile (deckungsgleich mit dem Badge-Wert). **Alle anwenden (#3001):** den Kopfzeilen-Knopf „Aktualisieren" (`content-refresh`) drücken → die Liste wird neu geladen UND jedes Set mit „Aktualisierung verfügbar" wird nacheinander aktualisiert; der Knopf bleibt bis zum Ende deaktiviert, danach EIN Sammel-Toast „N Sets aktualisiert." (kein Toast pro Set). Ohne ausstehende Updates: Toast „Alle Sets sind aktuell.", kein Download. Ein Breaking-Update (#2128, Fortschritt betroffen) wird dabei NICHT angewendet: Hinweis-Toast „Zurückgehalten, weil dein Fortschritt betroffen wäre: <Set-Titel>. Bestätige jede Aktualisierung über den Aktualisieren-Knopf des Sets." (#3081: nennt JEDES zurückgehaltene Set beim Titel, mehrere durch Komma getrennt, und bleibt stehen, bis er über das X geschlossen wird), das Set behält „Aktualisierung verfügbar" und wird einzeln über den Zeilen-Knopf bestätigt. **Listenansicht (#3081):** in der Listenansicht (Umschalter rechts über der Liste) zeigt die Zeile des Sets den Marker „Aktualisierung verfügbar" und einen Download-Icon-Knopf (`content-list-set-<id>-update-button`, Tooltip „Aktualisieren"); auf dem Telefon (unter 640 px) rutschen Marker und Knopf als Gruppe in eine eigene Zeile unter den Titel (rechtsbündig, #3092), der Titel behält dieselbe Breite wie ohne Aktualisierung; Klick öffnet bei einem Breaking-Update denselben #2128-Schutzdialog wie der Kachel-Knopf, sonst wird direkt aktualisiert; aktuelle Sets zeigen weder Marker noch Knopf. **Nach dem Anwenden (#2985):** die Aktualisierung(en) auf `/content` durchführen (Kopfzeilen-Knopf, Zeilen-Knopf oder die Repo-Quelle synchronisieren) → der Badge-Zähler sinkt **sofort ohne Neuladen**; sind alle Updates angewendet, verschwindet das Badge (zurückgehaltene Breaking-Updates zählen weiter, bis sie manuell entschieden sind - das ist korrekt). **Kein Update vorhanden:** Badge erscheint **nicht** (kein leeres Pille-Element in der Kopfzeile). **Fehlertoleranz:** Netz beim App-Start ausschalten → kein Absturz, kein Fehler-Toast, die Kopfzeile rendert normal (das Badge bleibt einfach unsichtbar, es handelt sich um Begleit-Chrome, kein blockierender Ladezustand) | | |

### TS-0150 Übungseditor: Vorschau und Lückentext mit Wortbank (#4141, #4278, #3927)

> TC-1064, TC-1068 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1065 | **[MOBILE] Umschalter „Editor“ und „Vorschau“ ([#4141](https://github.com/astrapi69/adaptive-learner/issues/4141))**<br>Du brauchst: ein Handy.<br>1. TC-1064 bis Schritt 4 ausführen.<br>2. Über den Feldern auf „Vorschau“ tippen.<br>3. Dort `house` eintippen und auf „Antwort prüfen“ tippen.<br>4. Auf „Editor“ tippen. | zu 1: Über den Feldern stehen die Knöpfe „Editor“ und „Vorschau“. „Editor“ ist gewählt, die Vorschau ist nicht zu sehen.<br>zu 2: Die Felder verschwinden, die Aufgabe erscheint.<br>zu 3: „Richtig!“<br>zu 4: Die Felder sind wieder da, mit allem, was du eingetippt hast.<br>Automatisiert: `e2e/dexie/exercise-preview.spec.ts` (hin und zurück in Handybreite, die Eingaben bleiben).<br>Nur von Hand: ob beide Knöpfe auf einem echten Handy mit dem Daumen gut zu treffen sind. | | |

### TS-0151 Eine Auswahl verschiebt die Seite nicht (#4320)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1069 | **[MOBILE] Eine Auswahl verschiebt die Seite nicht ([#4320](https://github.com/astrapi69/adaptive-learner/issues/4320))**<br>Du brauchst: ein Handy.<br>1. „Einstellungen“ öffnen. Der Bereich „Allgemein“ ist schon offen. Bis „Darstellung“ und „Farbschema“ scrollen.<br>2. Nacheinander „Graphite“, „Catppuccin Latte“ und „Amethyst Haze“ antippen. Danach auf „Klassisch“ tippen und zwei Farbschemas von dort wählen.<br>3. Ganz nach unten und wieder ganz nach oben scrollen.<br>4. TC-1064, Schritt 1 und 2 ausführen. Dann „Übung hinzufügen“ drücken und „Multiple Choice“ wählen.<br>5. Bei „Wie viele Antworten sind richtig?“ dreimal zwischen „Eine Antwort erlauben“ und „Mehrere Antworten erlauben“ wechseln. Danach scrollen wie in Schritt 3. | zu 2: Die Farben der App ändern sich sofort, und die Seite springt nicht.<br>zu 3 und 5: Die obere Leiste mit dem Menüknopf bleibt immer zu sehen. Unten erscheint keine leere Fläche. Das Scrollen geht wie gewohnt.<br>Automatisiert: `e2e/dexie/document-scroll.spec.ts` (ein Farbschema und ein Wechsel der Antwortform, auch in Handybreite).<br>Nur von Hand: das Wischen auf einem echten Handy. | | |

### TS-0056 Lesson-Player UX (v2.3.0)

> TC-0448, TC-0449, TC-0450, TC-0451, TC-0452, TC-0453, TC-0454, TC-0455, TC-0917, TC-0918, TC-0919, TC-0930 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0456 | **[MOBILE] VoiceOver nennt den Namen jedes Auswahlfelds ([#2037](https://github.com/astrapi69/adaptive-learner/issues/2037))**<br>VoiceOver liest am iPhone vor, was unter dem Finger liegt. Ein- und ausschalten geht mit „Hey Siri, VoiceOver ein“ und „VoiceOver aus“.<br>Du brauchst: ein iPhone.<br>1. „Inhalte“ > „Erstellen“ öffnen und VoiceOver einschalten.<br>2. Mit einem Finger nach rechts wischen, bis du bei „Bereich“, „Gelernte Sprache“, „Deine Sprache“ und „Niveau“ angekommen bist. | zu 2: Du hörst jedes Mal den Namen des Felds und den gewählten Wert, zum Beispiel „Niveau“ und „A1“. Hörst du nur den Wert, ist es ein BUG.<br>Automatisiert: `e2e/dexie/select-a11y.spec.ts` (jedes Feld hat einen Namen).<br>Nur von Hand: was VoiceOver wirklich sagt. | | |

### TS-0060 Einstellungen > Plugins: Installierte Plugins (#3055)

> TC-0474 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0471 | Desktop-App (API-Modus), Einstellungen > Plugins: oben die Karte „Installierte Plugins" mit einer Zeile je geladenem Plugin, alphabetisch: Name, Version, Quelle („Paket") und der Aktivierungszeitpunkt in der App-Sprache formatiert; darunter unverändert die Karte „Lern-Repository" | | | |
| TC-0472 | Direkt nach dem Öffnen steht kurz „Plugins werden gelesen…", dann die Liste | bei laufendem Backend kein Fehler, kein Toast | | |
| TC-0473 | Backend stoppen, Tab neu laden | die Karte zeigt die Zeile „Plugin-Status konnte nicht gelesen werden: …" und ein Toast trägt dieselbe Meldung; die Karte „Lern-Repository" bleibt sichtbar | | |
| TC-0936 | Karte „Lern-Repository", frische Installation: das Feld „Repository-Verzeichnis" ist leer, darunter steht „Leer lassen für den Standard: repos im Datenverzeichnis (siehe Über)", kein fester Linux-Pfad; bei 375 px bricht der Hinweis um statt abgeschnitten zu werden (#3451) | | | |
| TC-0937 | Desktop-App, Git-Persistenz an, Feld leer lassen, speichern, auf der Lern-Repository-Seite „In Git speichern" | Toast „In Git gespeichert: <Commit>"; auf der Platte liegt der Ordner „repos/<Projekt-ID>/" mit README.md unterhalb des Datenverzeichnisses, das Einstellungen > Über zeigt; ein eingetragener eigener Pfad gewinnt weiterhin | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 2: Settings, Navigation, Zusammenfassung, Create-Lesson).*
