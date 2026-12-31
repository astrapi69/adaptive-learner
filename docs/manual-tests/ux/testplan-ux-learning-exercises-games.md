# Testplan: Lernen — Übungstypen, Testmodus, Lern-Modi, Spielmodus — PRIO 4

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 4
- **Issues**: #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #1628, #2766, #2768, #2769, #1942, #3736, #3740, #3742, #3750, #3746, #1864, #1943, #1874, #2844, #2959, #2849, #2861, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874, #3927
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

> Dieser und der nächste Abschnitt gelten für die älteren Testfälle. Beginnt ein Testfall mit „Du brauchst“,
> nennt er alles selbst, und einmal in der Vorschau genügt.

| Was | Details |
|-----|---------|
| Gerät | iPhone (iOS PWA/Standalone) + Desktop/Ubuntu |
| Version | Aktueller develop-Stand bzw. aktuelle Release |
| Inhalt | Offizielle Content-Sets für verschiedene Übungstypen |
| Spielmodus | Muss in Einstellungen > Lernen > Spielmodus aktiviert werden können |

## 2. Setup vor dem ersten Testfall

1. App öffnen.
2. Ein Set mit verschiedenen Übungstypen herunterladen (Matching, Word Tiles, Free Text, Cloze, Picture Choice, Multiple Choice).
3. Spielmodus in Einstellungen > Lernen > Spielmodus einschalten (für die Spielmodus-Tests).

## 3. Testfälle

### TS-0021 Übungstypen (visuell prüfen)

> TC-0117, TC-0119, TC-0120, TC-0121, TC-0123, TC-0124, TC-0125, TC-0126, TC-0127, TC-0128, TC-0129, TC-0130, TC-0132, TC-0133, TC-0912, TC-0915, TC-0925, TC-0949 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0118 | **Die vier Effekte beim Auflösen einer Zuordnung**<br>Du brauchst: die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ drücken.<br>2. Zur ersten Aufgabe gehen, die „Ordne jedes Wort seiner Übersetzung zu.“ heißt, mehrere Paare falsch bilden und „Prüfen“ drücken.<br>3. „Auflösen“ drücken und zusehen.<br>4. Unter „Einstellungen“ > „Lernen“ > „Zuordnungsübung“ den nächsten „Auflösungs-Effekt“ wählen und ab Schritt 2 mit einer weiteren Zuordnung wiederholen, bis „Gleiten“, „Farbe“, „Verbinden“ und „Stapeln“ einmal dran waren. | zu 3: Bei jedem Effekt siehst du, welche Wörter zusammengehören. Die Bewegung ist ruhig, nichts springt oder überdeckt den Text.<br>Automatisiert: `frontend/src/components/exercises/renderers/matching/MatchingResolution.test.tsx` (alle vier Effekte erscheinen).<br>Nur von Hand: ob es gut aussieht. | | |
| TC-0122 | **Die Korrektur einer getippten Antwort ist zu verstehen**<br>Du brauchst: die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ drücken.<br>2. Zu einer Aufgabe mit Eingabefeld gehen, `falsch` eintragen und „Prüfen“ drücken.<br>3. „Auflösung“ drücken. | zu 2: Du erkennst ohne Erklärung, was an deiner Antwort zu viel war und was gefehlt hat.<br>zu 3: Die richtige Antwort steht da.<br>Automatisiert: `frontend/src/components/exercises/renderers/free-text/FreeTextExercise.test.tsx` (die Korrektur erscheint).<br>Nur von Hand: ob ein Lernender sie versteht. | | |
| TC-1067 | **Lückentext mit Wortbank spielen ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>Bei einer Wortbank stehen die Wörter unter dem Satz, und du tippst sie in die Lücken.<br>Du brauchst: die Datei [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json), einmal am Computer, einmal am Handy.<br>1. „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken, dann „Schließen“.<br>2. Unter „Meine Lektionen“ bei „Wohin gehst du?“ auf „Spielen“ drücken.<br>3. Erst „geht“, dann „ins“ antippen.<br>4. Die erste Lücke antippen.<br>5. „gehen“ antippen und „Prüfen“ drücken.<br>6. „Weiter“ drücken. Beim zweiten Satz erst „die“, dann „der“ (klein geschrieben) antippen und „Prüfen“ drücken. | zu 1: Vor dem Importieren steht im Fenster „Wohin gehst du? · DE · 1 Lektionen · 2 Übungen“.<br>zu 2: Unter zwei Beispielen steht der Satz „Wir … am Samstag … Kino.“ mit zwei leeren Lücken, darunter in gemischter Reihenfolge fünf Wörter: gehen, geht, gehst, ins, in die. „Prüfen“ ist ausgegraut.<br>zu 3: Jedes Wort springt in die nächste leere Lücke und wird unten blass. „Prüfen“ lässt sich jetzt drücken.<br>zu 4: „geht“ ist wieder frei, die Lücke leer und „Prüfen“ ausgegraut.<br>zu 5: „Alles richtig!“ Beide Lücken sind grün.<br>zu 6: Der zweite Satz ist „… Mann und … Sohn lesen.“ Die erste Lücke wird rot, die zweite grün.<br>Automatisiert: `e2e/dexie/cloze-tiles.spec.ts` (Schritt 3 bis 6 in drei Fensterbreiten), `e2e/dexie/lesson-import-export.spec.ts` (das Importieren).<br>Nur von Hand: ob Wörter und Lücken auf einem echten Handy gut zu treffen sind und nichts über den Rand ragt. | | |
| TC-0131 | **Stand 31.12.2026:** bei 375 und 390 px steht „Wie funktioniert das?“ noch eine Zeile unter „Theorie nochmal lesen“, ab 430 px daneben. Zuordnung: Vorspann frisst den Bildschirm nicht mehr (#2391/#2444/#2453): eine Zuordnungsübung auf einem KLEINEN Gerät (iPhone) öffnen. Der Knopf „Wie funktioniert das?" sitzt OBEN in der Knopfzeile unter dem Titel, direkt neben „Theorie nochmal lesen" (#2453) — sofern diesem Schritt eine Theorie vorangeht. Ohne vorangehende Theorie fehlt „Theorie nochmal lesen", und „Wie funktioniert das?" steht allein in derselben Zeile (gleiche Position). Er sitzt NICHT mehr auf der Anweisungszeile („Paare verbinden …", #2453 korrigiert #2444). Auf 375px passt er ohne hässlichen Umbruch. Die Bedienanleitung („Wähle links …") und der „A → B"-Hinweis liegen HINTER diesem Knopf (zugeklappt beim Öffnen; antippen klappt auf/zu); beim Aufklappen bricht der Inhalt sauber auf die nächste Zeile in voller Breite um. Der Fortschrittszähler („2 / 5 zugeordnet") steht OBEN bei der Aufgabenstellung und wird während des Zuordnens im Sticky-Footer direkt links von „Prüfen" gespiegelt (#3237), damit er während des Zuordnens sichtbar ist; nach dem Prüfen verschwindet er und die Punktzahl erscheint unten (#2445). Die zweite Spalte ist ohne langes Scrollen erreichbar. Barrierefreiheit: der Knopf ist per Tastatur bedienbar und der Inhalt für Screenreader auch zugeklappt erreichbar (natives <details>). iOS PWA/ Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |

### TS-0022 Testmodus (Vorschau-Build, #2319)

> TC-0138 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Den Testmodus gibt es nur in einem Build mit `VITE_TEST_MODE=true`. Weder die Live-App noch die Vorschau wird so gebaut (Stand 30.12.2026), dort lassen sich diese Fälle nicht ausführen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0134 | Aktivieren per versteckter Geste: sechs schnelle Tipps auf die Fortschrittsanzeige oben in einer laufenden Lektion. Danach erscheint das Testmodus-Banner ("Antworten werden nicht bewertet, kein Fortschritt wird gespeichert"). | | | |
| TC-0135 | Nicht versehentlich auslösbar: einzelne oder langsame Tipps auf die Fortschrittsanzeige aktivieren den Modus NICHT. | | | |
| TC-0136 | Jede Antwort gilt als richtig: eine bewusst FALSCHE Wahl/Eingabe (Auswahl, Freitext, Zuordnung) wird als richtig angezeigt, die Lektion lässt sich komplett durchklicken, ohne die Inhalte zu kennen. | | | |
| TC-0137 | Kein Fortschritt: nach dem Durchklicken im Testmodus zeigt die Lektion KEINEN Fortschritt, es entstehen keine Wiederholungskarten und keine Fehlerzähler (Dashboard/Wiederholung prüfen). | | | |

### TS-0023 Lern-Modi (jeden einmal durchspielen)

> TC-0140, TC-0142, TC-0144, TC-0146, TC-0150, TC-0154, TC-0156, TC-0157, TC-0158, TC-0159, TC-0160, TC-0161, TC-0162 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0141 | Options-Panel einer EIGENEN Lektion (erstellt, importiert oder "Als Kopie bearbeiten"-Fork): Eintrag "Diese Lektion im Editor bearbeiten" sichtbar; Klick landet im Editor mit genau diesem Set und dieser Lektion vorgeladen (#2766) | | | |
| TC-0143 | Mentor-Notiz (eigene Lektion): unter jedem Schritt der Button "Mentor-Notiz"; Kategorie + Text speichern, erneutes Öffnen zeigt die Notiz vorausgefüllt, Entfernen löscht sie (#2768) | | | |
| TC-0145 | Zusammenfassung einer eigenen Lektion mit Notizen: Block "Mentor-Notizen (n)" mit Kategorie, Text, Entfernen je Zeile und dem Editor-Link; ohne Notizen und bei fremden Lektionen erscheint der Block nicht (#2768) | | | |
| TC-0147 | Editor einer eigenen Lektion mit Mentor-Notizen | Panel „Mentor-Notizen zu dieser Lektion (n)" über dem Wizard; Entfernen einer Notiz aktualisiert Panel, Runner und Zusammenfassung (#2769) | | |
| TC-0148 | "KI-Vorschlag" je Notiz: mit hinterlegtem Schlüssel erscheint ein kurzer Textvorschlag; ohne Schlüssel der BYOK-Hinweis; leere Antwort zeigt die "nichts Brauchbares"-Meldung (#2769) | | | |
| TC-0149 | "Optionen"-Button steht in DERSELBEN Zeile wie die Fortschrittsanzeige ("Schritt n von m"), nicht darunter (Desktop: Balken links, Button rechts daneben; Mobile: eng gepackt bzw. sauberer Umbruch, kein Überlappen) (#1942) | | | |
| TC-0955 | Prüfungsmodus mit Bewertungsblock des Sets (#3736, #3740): Entwicklermodus einschalten (die beiden Sets sind versteckt, #4419), Repo `astrapi69/adaptive-learner-content-test` verbinden, Standard-Modus Prüfung, eigene Bestehensgrenze 80 %. Pilot-Lektion (`evaluation-pilot-from-de`) mit 7 von 10 richtig: **Bestanden**, Überschrift "Hauptstadt-Prüfung", Hinweis "Bewertet nach den Vorgaben dieses Sets, nicht nach deiner eigenen Bestehensgrenze", Schwelle "(bestanden ab 60%)"; **keine Sterne** und kein Sterne-Lobtext (etwa "Guter Anfang - bleib dran!"), der Punktebalken bleibt. Kontroll-Lektion (`evaluation-pilot-control-from-de`) mit 7 von 10: **Nicht bestanden** gegen die eigenen 80 %, kein Hinweis, Sterne und Lobtext wie bisher. Dieselbe Pilot-Lektion im Übungsmodus: keine Prüfungskarte, Sterne und Zusammenfassung wie bisher. Fortsetzen-Fall (#3742): Pilot-Lektion im Übungsmodus anfangen (einige Antworten), verlassen, Standard-Modus Prüfung, Lektion wieder öffnen: der Dialog sagt "Diese Runde wurde in einem anderen Modus begonnen ...", **kein "Weiter"**, nur "Neu starten"; nach Neu starten steht über der ersten Frage "Prüfung: Ob eine Antwort richtig war, siehst du erst am Ende ...", und 7 von 10 richtig ergibt **Bestanden**. Umgekehrt (Prüfung angefangen, im Übungsmodus geöffnet) ebenfalls kein "Weiter". Eine Prüfung ist eine Sitzung (#3750): Prüfung anfangen, eine Frage beantworten, verlassen, im Prüfungsmodus wieder öffnen: der Dialog sagt "Eine angefangene Prüfung lässt sich nicht fortsetzen ...", kein "Weiter"; nach Neu starten zählen nur die Antworten dieser Sitzung (alle richtig ergibt 10 von 10). Nach "Neu starten" oder "Prüfung wiederholen" lässt sich der Modus wieder wählen, bis die erste Frage beantwortet ist (#3746). In den Einstellungen steht unter der Bestehens-Grenze "Sets mit eigener Bestehensgrenze verwenden stattdessen diese." | | | |
| TC-0151 | Zeitmodus: Countdown-Balken sichtbar, Farb-Übergang | | | |
| TC-0152 | Fehler-Modus: nur Fehlerkarten (nach min. 1 Fehler) | | | |
| TC-0153 | Rückwärts: Matching-Spalten getauscht. **Stand 31.12.2026:** die Spalten werden nicht getauscht | | | |
| TC-0155 | Endlos: kein Session-Ende, Statistik läuft | | | |
| TC-0963 | Zeit in der Zusammenfassung (#3747): eine Lektion einige Minuten spielen, verlassen, wieder öffnen, "Neu starten" wählen und zügig zu Ende spielen: die Zusammenfassung nennt nur die Minuten dieser Runde, nicht die Summe aller Besuche. Die Statistik zählt weiter die gesamte Lernzeit | | | |

### TS-0024 Spielmodus (#2844)

> TC-0163, TC-0164, TC-0165, TC-0166, TC-0167, TC-0168, TC-0169, TC-0170 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0171 | Umschalten wirkt ohne Reload (Change-Event) und verhält sich in beiden Speicher-Modi identisch (localStorage) | | | |

#### TS-0025 Lernfunke-Maskottchen (#2849, nur bei aktivem Spielmodus)

> TC-0172, TC-0173, TC-0174, TC-0176, TC-0177, TC-0178, TC-0179 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0175 | Meilenstein während der Lektion (Level-up, Streak, Badge) | Figur feiert (Sternaugen + Funkeln), Milestone-Overlay erscheint weiterhin ungestört oben mittig | | |

#### TS-0026 Maskottchen-Varianten (#2861, Farbwelten des Lernfunke)

> TC-0180 bis TC-0184 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0185 | Backup-Roundtrip | Export -> Wipe -> Import stellt gewählte und gekaufte Varianten wieder her (beide Speicher-Modi) | | |

#### TS-0027 Spielmodus-Sounds (#2875)

> TC-0186, TC-0187, TC-0188, TC-0190, TC-0191 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0189 | Sounds an, globale Töne AUS | Richtige Antwort klingt (Ton steigt mit der Serie hörbar an), falsche Antwort dumpfer Ton, Checkpoint-Jingle beim Überschreiten, Fanfare beim Lektionsabschluss; Lautstärke folgt dem bestehenden Regler | | |

#### TS-0035 Spiel-Tickets (#2889, Standard an, nur im Spielmodus)

> TC-0236 bis TC-0247, TC-0913 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0248 | Backup-Export > Wipe > Import | Der Ticket-Stand übersteht die Runde (localStorage-Snapshot) | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 1: Übungstypen, Testmodus, Lern-Modi, Spielmodus).*
