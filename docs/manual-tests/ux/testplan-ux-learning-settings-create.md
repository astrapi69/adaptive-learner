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

> TC-0392, TC-0397, TC-0405, TC-0406, TC-0408, TC-0409, TC-0410, TC-0411, TC-0412, TC-0413, TC-0414, TC-0415, TC-0416, TC-0417, TC-0418, TC-0419, TC-0420, TC-0432, TC-0433, TC-0434, TC-0435, TC-0436, TC-0437, TC-0438, TC-0440, TC-0441, TC-0926 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0393 | Buchtext-Pfad (#1745) | Schritt 1 → Vorlagen-Aufklapper öffnen → Karte „Wissenslektion aus Text" (unter der Template-Auswahl) startet einen 3-Schritt-Flow (Metadaten → Buchtext → Review); Text einfügen + Generieren → KI formuliert Theorie in eigenen Worten + erzeugt Übungen; OHNE KI-Key: freundlicher Hinweis, kein Crash; „Weiter" erst nach erfolgreicher Generierung | | |
| TC-0394 | Aufgabentyp-Auswahl im Assistenten (#2510) | Im Buchtext-Schritt steht **vor dem Textfeld** (zwischen Datei-/Abschnitts-Fläche und dem Lehrbuch-Textfeld, #2522) eine Auswahl „Aufgabentypen" mit drei Gruppen: **Standardtypen** (Zuordnung, Freitext, Lückentext, Wort-Kacheln, Multiple Choice) sind vorausgewählt; **Erweiterungstypen** (Kategorisierung, Fehlerkorrektur, Leseverständnis, Benotetes Quiz) sind hinzuwählbar; **„Aus Text nicht erzeugbar"** (Bildauswahl, Bildbeschreibung, Diktat) sind ausgegraut/deaktiviert mit einem Satz Begründung („Aus einem Text lassen sich keine Bilder oder Audio erzeugen … im Editor nachträglich ergänzbar"). Wer nichts ändert, bekommt das heutige Verhalten. Alles außer einem Typ abwählen → der letzte bleibt gewählt und der Hinweis „Mindestens ein Aufgabentyp muss gewählt bleiben." erscheint (nicht still). Ein hinzugewählter Typ ist beim nächsten Durchlauf noch gewählt (gemerkt). Generieren → nur die gewählten Typen entstehen; ein gewählter Typ, der aus dem Text nicht entstand, wird namentlich unter „Diese gewählten Typen sind aus dem Text nicht entstanden:" gelistet (nicht still weniger). **iOS-Standalone (PWA, Dexie-Modus):** die Auswahl kostet wenig Höhe (drei kompakte, umbrechende Gruppen), ist antippbar, und die gemerkte Auswahl übersteht einen Reload. **Barrierefrei:** die ausgegrauten Felder tragen eine Beschriftung + `aria-describedby` auf die Begründung. | | |
| TC-0395 | Reihenfolge der Typ-Auswahl (#2522) | Die Auswahl steht **oberhalb** des Lehrbuch-Textfelds, nicht darunter (erst sehen was erkannt wurde, dann Typen wählen, dann Text einfügen). **iOS-Standalone (PWA, kleines Gerät):** beim Öffnen des Buchtext-Schritts ist das Textfeld **ohne Scrollen** erreichbar - die Auswahl drückt es nicht unter die Falz; wer ein Kapitel einfügt, muss danach nicht nach oben scrollen, um die Typen zu finden. DOM-Reihenfolge entspricht der sichtbaren (keine Axe-Regression). | | |
| TC-0396 | Erklärungen im Assistenten generieren (#2992) | Im Buchtext-Schritt steht direkt unter der Aufgabentyp-Auswahl das Kontrollkästchen „Erklärungen generieren (werden nach der Antwort gezeigt)" mit dem Hinweis zum Mehraufwand. Es ist bei JEDEM Öffnen des Schritts **abgewählt** (bewusst nicht gemerkt, weil es KI-Ausgabe kostet). Abgewählt generieren → die erzeugten Übungen tragen KEIN Feld `explanation` (im Inline-Editor ist das Erklärungsfeld leer). Angehakt generieren → Lückentext-, Wortkacheln-, Freitext-, Multiple-Choice- und Fehlerkorrektur-Übungen tragen eine Markdown-Erklärung (Regel, Wort für Wort, weitere Beispiele; in der Sprache des Textes), Zuordnung trägt keine; die Lektion abspielen und nach einer Antwort den Kasten „Erklärung" sehen (#2991). Beide Pfade prüfen: Einzeltext UND Datei-Upload mit mehreren Abschnitten (Batch). | | |
| TC-0398 | **[MOBILE] Titel-Warnung wird sichtbar gescrollt (#2036)** | iPhone / schmaler Viewport, Schritt 1 OHNE Titel, nach unten zum Weiter-Button scrollen (Titelfeld oben ausserhalb des Sichtbereichs) → Weiter drücken: die Ansicht scrollt zum Titelfeld, das Feld erhält den Fokus und ist als ungültig markiert (roter Rahmen), der Hinweis „Ein Titel ist erforderlich." ist im Sichtbereich (KEIN Dead-End, keine Reaktion fehlt). Gilt für alle drei Einstiege: Weiter (Karten-Pfad), Karte „Wissenslektion aus Text" (Buch) und Karte „Erweiterungen" (Extension). Desktop-Regression: ist das Feld schon sichtbar, gibt es keinen Scroll-Sprung | | |
| TC-0399 | Datei-Upload im Buchtext-Schritt (#1927) | Button „Aus Datei laden (EPUB, DOCX, TXT, MD)" über dem Textfeld; EPUB wählen → Abschnittsliste erscheint (Checkboxen, Titel + Zeichenzahl); Markdown-Datei → Split an Überschriften; TXT ohne Überschriften → ein Abschnitt; kaputte/zu grosse Datei (> 20 MiB) → klare Fehlermeldung, kein Crash; Rechte-Hinweis erwähnt Hochladen | | |
| TC-0400 | DOCX-Upload (#1927, Phase 2b) | Word-Datei mit Überschrift-Formatvorlagen (auch deutsches Word, „Überschrift 1") → Kapitel werden erkannt und als Liste angeboten; Word-Datei OHNE Formatvorlagen (nur fett formatierte „Überschriften") → EIN Abschnitt „Gesamtes Dokument", Text landet trotzdem editierbar im Feld; kaputte .docx → klare Fehlermeldung, kein Crash | | |
| TC-0401 | Mehrfachauswahl + Ausschluss-Heuristik + Batch (#1949) | Datei mit mehreren Abschnitten INKL. Vorwort/Glossar/Inhaltsverzeichnis hochladen → typische Nicht-Lerninhalt-Abschnitte sind standardmäßig ABGEWÄHLT, aber weiterhin sichtbar und manuell ankreuzbar (Hinweiszeile erklärt es); GENAU EIN Abschnitt gewählt → Button „In Textfeld übernehmen" füllt das Textfeld (bei vorhandenem Text: Bestätigungsdialog „Ersetzen"), Vorschau sichtbar, danach normale Einzel-Generierung (Regression); MEHRERE Abschnitte gewählt → Button „N Lektionen generieren" startet die Batch-Generierung mit Fortschrittsanzeige („Lektion 2 von 5 …") → eine Lektion pro Abschnitt, Reihenfolge = Dokumentreihenfolge (nicht Auswahlreihenfolge); Review zeigt „N Lektion(en)" + Titel-Liste; Speichern → ein Set mit N Lektionen; schlägt eine Einzel-Generierung fehl, laufen die übrigen weiter, Zusammenfassung nennt „X von N" + die fehlgeschlagenen Abschnitte; ohne AI-Key → Key-Hinweis, kein Batch | | |
| TC-0407 | Einfache Lektion (ohne Extension) bleibt speicherbar (#1919) | Eine Lektion per Auto-Generieren erstellen (nur die sechs CORE-Typen, keine Extension-Übung), lokal speichern → über Bearbeiten erneut öffnen → zum Review blättern: der Check „Gültige Lektionsstruktur" ist GRÜN und „Änderungen speichern" funktioniert (zuvor scheiterte es mit „ext_payload must be object" im API-/Server-Modus) | | |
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
| TC-0928 | Lokal speichern prüft Gültigkeit, Teilen die Minima der Engine (#3389) | Neue Lektion mit 5 Karten, in Schritt 3 nur **eine** Zuordnung erzeugen oder behalten → der Hinweis lautet „Zum Teilen sind mindestens 5 Übungen nötig", und „Weiter" ist aktiv. Mit null Übungen blockiert „Weiter" mit „Erstelle mindestens eine Übung, um fortzufahren." In Schritt 4 stehen unter „Nötig zum Teilen" drei Zeilen (mindestens 5 Übungen, mindestens 2 Übungstypen, jede Übung hat genug Antworten oder Paare). „Lokal speichern" ist aktiv, „Speichern und teilen" gesperrt. Mit dem Generator (Zuordnung + Freitext, 10 Übungen) ist die dritte Zeile rot, solange eine Freitext-Übung nur eine akzeptierte Antwort hat; nach einer zweiten Antwort für jede wird sie grün und „Speichern und teilen" aktiv. Ein Klick darauf öffnet „Meine Inhalte" mit dem Teilen-Assistenten für genau diese Lektion (#3660); er meldet keinen Mindestwert-Fehler. Beim Bearbeiten einer gespeicherten Lektion gibt es keine Teilen-Zeilen. | | |
| TC-0439 | Leere Felder nach Umwandlung per KI vorschlagen (EXP-050 Stufe 4, #2511) | Nach einer Umwandlung (Stufe 3) das jeweils leere Zielfeld füllen lassen. Der Knopf erscheint **nur solange das Feld leer** ist (bei Multiple Choice: solange weniger als drei falsche Optionen vorhanden sind). - **Multiple Choice -> „Falsche Antworten per KI vorschlagen":** die richtige Antwort bleibt unberührt; die KI ergänzt die fehlenden falschen Optionen. Bereits eingetippte Optionen und die richtige Antwort werden **nie überschrieben**. Vorschläge, die der Antwort gleichen, zu kurz oder Dubletten sind, werden verworfen („lieber einer weniger"); bleibt nichts übrig, erscheint der Hinweis, eine falsche Antwort von Hand zu ergänzen. - **Lückentext -> „Satz per KI vorschlagen":** nur wenn der Satz noch der blosse Platzhalter `___` ist -> die KI liefert einen Beispielsatz, in dem die Antwort als `___` erscheint. Danach ist der Knopf weg. - **Leseverständnis -> „Lesetext per KI vorschlagen":** nur bei leerer Passage und mindestens einer Frage -> die KI schreibt einen Lesetext zu den Fragen. - **Ohne eigenen KI-Schlüssel (BYOK):** der Knopf ist ausgegraut, aber antippbar; Tippen/Fokus zeigt einen Hinweis mit Link zu **AI-Einstellungen** und löst **keine** KI-Anfrage aus. - Unter jedem Knopf steht der Hinweis, dass es KI-Entwürfe sind, die vor dem Speichern zu prüfen und anzupassen sind. (Sichtprüfung: Desktop + Mobil.) | | |
| TC-1017 | Neue Lektion mit kollidierender Set-ID (#4023) | Meine Inhalte → „Neue Lektion erstellen": Titel wählen, dessen titelgebundene Set-ID ein eigenes Set bereits trägt (z. B. zwei nicht-lateinische Titel, die früher dieselbe ID ergaben) → „Lokal speichern". Erwartung: Eine frische, nicht-kollidierende ID wird vergeben (z. B. „…-copy"); das bestehende Set wird NICHT ersetzt und bleibt unverändert. Gilt für beide Speichermodi (API + Dexie). | | |

### TS-0150 Übungseditor: Vorschau und Lückentext mit Wortbank (#4141, #4278, #3927)

> TC-1064 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1065 | **[MOBILE] Umschalter „Editor“ und „Vorschau“ ([#4141](https://github.com/astrapi69/adaptive-learner/issues/4141))**<br>Du brauchst: ein Handy.<br>1. TC-1064 bis Schritt 4 ausführen.<br>2. Über den Feldern auf „Vorschau“ tippen.<br>3. Dort `house` eintippen und auf „Antwort prüfen“ tippen.<br>4. Auf „Editor“ tippen. | zu 1: Über den Feldern stehen die Knöpfe „Editor“ und „Vorschau“. „Editor“ ist gewählt, die Vorschau ist nicht zu sehen.<br>zu 2: Die Felder verschwinden, die Aufgabe erscheint.<br>zu 3: „Richtig!“<br>zu 4: Die Felder sind wieder da, mit allem, was du eingetippt hast.<br>Automatisiert: `e2e/dexie/exercise-preview.spec.ts` (hin und zurück in Handybreite, die Eingaben bleiben).<br>Nur von Hand: ob beide Knöpfe auf einem echten Handy mit dem Daumen gut zu treffen sind. | | |
| TC-1068 | **Lückentext mit Wortbank anlegen ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>Bei einer Wortbank stehen die Wörter unter dem Satz, und der Lernende tippt sie in die Lücken.<br>Du brauchst: einmal einen Computer, einmal ein Handy.<br>1. „Inhalte“ > „Erstellen“ öffnen. Fragt die App nach einem Entwurf: „Neu starten“. Bei „Titel“ `Wortbank` eintragen, „Weiter“.<br>2. Vier Karten anlegen: das englische Wort bei „Vorderseite (gelernt)“, das deutsche bei „Rückseite (deine Sprache)“, dann „Karte hinzufügen“. Die Wörter: `house` und `Haus`, `window` und `Fenster`, `door` und `Tür`, `kitchen` und `Küche`. Danach „Weiter“.<br>3. Weiter unten „Übung hinzufügen“ drücken und „Lückentext“ wählen. Bei „Frage / Aufgabenstellung“ `Ergänze den Satz.` eintragen, bei „Satz (___ für jede Lücke verwenden)“ `Wir ___ am Samstag ___ Kino.` (je Lücke drei Unterstriche).<br>4. Bei „Lücke 1: akzeptierte Antworten“ `gehen` eintragen, bei „Lücke 2: akzeptierte Antworten“ `ins`, jeweils „Hinzufügen“ drücken.<br>5. Bei „Wie wird geantwortet?“ auf „Option auswählen“ drücken.<br>6. Auf „Wortbank“ drücken.<br>7. Bei „Falsche Antworten“ `gehen` eintragen und „Hinzufügen“ drücken.<br>8. `gehen` dort mit dem X wieder entfernen, dann `geht` und `in die` hinzufügen. Einmal auf „Option auswählen“ und zurück auf „Wortbank“ drücken.<br>9. Nacheinander „Speichern“, „Weiter“, „Lokal speichern“, „Lektion spielen“ und „Weiter“ drücken.<br>10. „gehen“ und „ins“ antippen, dann „Prüfen“ drücken. | zu 4: Bei „Wie wird geantwortet?“ ist „Eintippen“ gewählt.<br>zu 5: „Eine Auswahllücke braucht mindestens einen Distraktor.“ Ein Distraktor ist eine falsche Antwort. „Speichern“ lässt sich nicht drücken.<br>zu 6: Die Meldung ist weg, „Speichern“ lässt sich drücken. Dazu steht da: „Optional. Ohne falsche Antworten ist nur noch die Reihenfolge der Wörter gefragt.“<br>zu 7: „Eine falsche Antwort darf nicht zugleich eine akzeptierte Antwort einer Lücke sein.“ „Speichern“ lässt sich nicht drücken.<br>zu 8: „geht“ und „in die“ sind nach dem Wechsel noch da.<br>zu 9: Nach „Lokal speichern“ steht da „Lektion gespeichert!“ Beim Spielen erscheint der Satz mit zwei leeren Lücken, darunter in gemischter Reihenfolge „gehen“, „ins“, „geht“ und „in die“.<br>zu 10: „Alles richtig!“<br>Automatisiert: `e2e/dexie/cloze-answer-mode.spec.ts` (anlegen, speichern und spielen, auch in Handybreite), `frontend/src/components/create-lesson/ExerciseEditor.test.tsx` (die Meldungen und der Wechsel).<br>Nur von Hand: ob die drei Knöpfe bei „Wie wird geantwortet?“ auf einem echten Handy gut zu treffen sind. | | |

### TS-0151 Eine Auswahl verschiebt die Seite nicht (#4320)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1069 | **[MOBILE] Eine Auswahl verschiebt die Seite nicht ([#4320](https://github.com/astrapi69/adaptive-learner/issues/4320))**<br>Du brauchst: ein Handy.<br>1. „Einstellungen“ öffnen. Der Bereich „Allgemein“ ist schon offen. Bis „Darstellung“ und „Farbschema“ scrollen.<br>2. Nacheinander „Graphite“, „Catppuccin Latte“ und „Amethyst Haze“ antippen. Danach auf „Klassisch“ tippen und zwei Farbschemas von dort wählen.<br>3. Ganz nach unten und wieder ganz nach oben scrollen.<br>4. TC-1064, Schritt 1 und 2 ausführen. Dann „Übung hinzufügen“ drücken und „Multiple Choice“ wählen.<br>5. Bei „Wie viele Antworten sind richtig?“ dreimal zwischen „Eine Antwort erlauben“ und „Mehrere Antworten erlauben“ wechseln. Danach scrollen wie in Schritt 3. | zu 2: Die Farben der App ändern sich sofort, und die Seite springt nicht.<br>zu 3 und 5: Die obere Leiste mit dem Menüknopf bleibt immer zu sehen. Unten erscheint keine leere Fläche. Das Scrollen geht wie gewohnt.<br>Automatisiert: `e2e/dexie/document-scroll.spec.ts` (ein Farbschema und ein Wechsel der Antwortform, auch in Handybreite).<br>Nur von Hand: das Wischen auf einem echten Handy. | | |

### TS-0056 Lesson-Player UX (v2.3.0)

> TC-0448, TC-0449, TC-0450, TC-0451, TC-0452, TC-0453, TC-0454, TC-0455, TC-0917, TC-0918, TC-0919, TC-0930 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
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
