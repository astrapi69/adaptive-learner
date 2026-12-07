# Testplan: Lernen — Übungstypen, Testmodus, Lern-Modi, Spielmodus — PRIO 4

- **PRIO**: 4
- **Issues**: #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #1628, #2766, #2768, #2769, #1942, #3736, #3740, #3742, #3750, #3746, #1864, #1943, #1874, #2844, #2959, #2849, #2861, #2959, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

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

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0117 | Matching: Paare GLEICHE Höhe | Kein visueller Versatz | | |
| TC-0118 | Matching: „Auflösen" Animation | 4 Effekte testen, sieht gut aus | | |
| TC-0119 | Matching: linke Spalte IMMER in Lektions-Reihenfolge (#2882) | Nur rechte Spalte gemischt; beim „Auflösen" behält linke Spalte ihre Reihenfolge (#2872); rechts steht zeilenweise der korrekte Partner; Nummern-Badges laufen 1..n | | |
| TC-0120 | Word Tiles: Korrektur LESBAR | Leerzeichen, kein „DasGehirnvergisst..." | | |
| TC-0121 | Word Tiles: bei RICHTIGER Lösung bleibt gebauter Satz sichtbar (#2494) | Satz wird danach weiterhin (grün) angezeigt, verschwindet NICHT; darunter Erfolgsmeldung und Weiter-Knopf; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0122 | Free Text: Korrektur LESBAR | Token-Diff verständlich | | |
| TC-0912 | Toast während Durchlauf liegt ÜBER der Fusszeile (#3235) | Auf Telefon (375px) Lektion starten, „Spielmodus ausprobieren" einschalten; Erfolgs-Toast erscheint OBERHALB der Fusszeile mit Prüfen/Weiter, Knöpfe bleiben frei; Tipp auf Toast schließt ihn; Gegenprobe Dashboard: Toasts am unteren Rand | | |
| TC-0123 | Lückentext, Modus Auswahl (#3167) | Distraktor wählen -> falsch; ähnliche Distraktoren; falsche Option rot, richtige grün; Tippen-Modus: ein Tippfehler weiterhin richtig (Toleranz nur für getippte); Wiederholung: falsche Option -> nicht gemeistert | | |
| TC-0925 | Freitext mit Groß-/Kleinschreibung (learn-content-engine#242) | Übung „Ich bin Anna." (großes I): `i am Anna` -> falsch mit „Fast! Achte auf:" + Lösung `I am Anna`; `I am Ana` -> richtig; `I am Anna` -> richtig; Gegenprobe andere Freitext ohne Vorgabe kleingeschrieben -> richtig | | |
| TC-0124 | Picture Choice: Kacheln GLEICHE Höhe | | | |
| TC-0125 | Antwort-Reihenfolge gemischt (#2317) | picture_choice: richtige Kachel nicht immer an derselben Stelle; innerhalb einer Sitzung stabil; Inhaltbasierte Bewertung, nicht positionsbasiert; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0126 | Zuordnung + Wort-Kacheln gemischt (#2371, #2372) | Erstes Element links nicht durchgängig zum letzten rechts; beide Spalten unabhängig gemischt; bei Wort-Kacheln erstes Lösungswort nicht durchgängig hinten; innerhalb einer Ansicht stabil; inhaltsbasierte Bewertung; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0127 | Zuordnung: KEIN Tipp-Knopf (#2443, ersetzt #2390) | Kein „Tipp anzeigen"-Knopf über den Spalten, kein XP-Abzug; bei Freitext/Cloze/Wort-Kacheln bleibt Tipp-Knopf erhalten; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0128 | Ein Tipp-Aufruf je Übung (#3168) | GENAU EINE Tipp-Fläche (Knopf „Tipp anzeigen −5 XP" über der Eingabe); unter Optionen/Eingabe KEIN Link „Tipp anzeigen?" mehr; erster Klick zeigt Autoren-Hinweis wörtlich + zieht XP ab; weitere Klicks zeigen erzeugte Stufen (Länge, Anfangsbuchstabe, erste Kachel) erneut gegen XP; ohne Autoren-Hinweis bleibt Knopf mit erzeugten Stufen; nach „Prüfen" keine Tipp-Fläche; Prüfungsmodus: kein Autoren-Hinweis; Wiederholung + Audio-Kacheln: gleiche Prüfung; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0129 | Erklärung nach der Antwort (#2991) | Vor dem Prüfen keine Erklärung sichtbar; falsch antworten -> Kasten „Erklärung" AUFGEKLAPPT mit gerendertem Markdown; nächste richtig -> Kasten EINGEKLAPPT mit Knopf „Warum?"; Klick öffnet, „Erklärung ausblenden" schließt; Übung ohne Erklärung zeigt keinen Kasten; Einstellungen > Lernen > Wiederholung > „Erklärungen anzeigen" ausschalten -> Kasten verschwindet sofort; Prüfungsmodus: nie; kein XP-Abzug; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0130 | Zuordnung: kein falscher Untertitel/Spaltentitel bei Wissens-Sets (#2392) | Wissens-Set: kein Untertitel „Ordne jeden Begriff seiner Definition zu"; Spalten KEINE Beschriftung „Begriff"/„Definition", nur Badges „A"/„B" und Inhalt; echte Sprach-Übung bleibt wie zuvor (Sprachnamen/Term/Übersetzung + Richtungshinweis); iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0131 | Zuordnung: Vorspann frisst den Bildschirm nicht mehr (#2391/#2444/#2453) | Kleines Gerät (iPhone): Knopf „Wie funktioniert das?" OBEN in der Knopfzeile unter dem Titel, direkt neben „Theorie nochmal lesen" (falls Theorie vorangeht); ohne Theorie steht „Wie funktioniert das?" allein; nicht mehr auf der Anweisungszeile; auf 375px passt ohne hässlichen Umbruch; Bedienanleitung und „A → B"-Hinweis HINTER diesem Knopf (zugeklappt beim Öffnen, antippen klappt auf/zu); beim Aufklappen bricht Inhalt sauber auf nächste Zeile um; Fortschrittszähler („2 / 5 zugeordnet") steht OBEN bei Aufgabenstellung und wird im Sticky-Footer direkt links von „Prüfen" gespiegelt (#3237); nach dem Prüfen verschwindet er und Punktzahl erscheint unten (#2445); zweite Spalte ohne langes Scrollen erreichbar; Barrierefreiheit: Knopf per Tastatur bedienbar, Inhalt für Screenreader auch zugeklappt erreichbar (natives <details>); iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0915 | Zuordnung, Zähler-Spiegel im Footer (#3237) | Auf Telefon zwei Kacheln zuordnen, sodass Spalten oberen Zähler aus Bild schieben; Sticky-Footer zeigt „2 / 5 zugeordnet" direkt links von „Prüfen" und zählt bei jedem Paar mit; auf Theorie-Schritten, nach „Prüfen" und auf der Zusammenfassung fehlt er; dasselbe in Wiederholung / Zufall / Endlos | | |
| TC-0949 | Zuordnung, Neupaaren statt Lösen (#3237) | Antippen einer gepaarten Kachel wählt sie nur aus (Auswahlrahmen), Zähler bleibt gleich; danach Kachel anderer Spalte: ist sie frei, wandert Paar dorthin; ist sie gepaart, tauschen die beiden Paare Partner; Zähler fällt nie, volles Brett bleibt voll; dasselbe wenn in rechter Spalte begonnen; Strg/Cmd+Z macht letztes Paar rückgängig | | |
| TC-0132 | Zuordnung: lange Wörter brechen in der Kachel um (#3174) | Schmal Gerät (iPhone 375px): langes Wort mit Trennstrich getrennt oder umgebrochen, bleibt VOLLSTÄNDIG innerhalb Kachelrahmens; kein Text über rechten Rand; keine horizontale Scroll; nach dem Prüfen dasselbe für „Deine Antwort"/„Richtige Antwort" und Auflösung-Ansicht; Silbentrennung folgt Sprache des INHALTS (Set-Sprache), nicht UI-Sprache; Kachelspalten tragen `lang`-Attribut; UI-Sprache umstellen ändert Trennstellen nicht; Gleiches für Mehrfachauswahl-Optionen, Wort-Kacheln, Bildauswahl-Beschriftungen; iOS PWA/Standalone: gleiche Prüfung | | |
| TC-0133 | Schwierigkeits-Indikator (#1693) | Karte mit authored `difficulty` (1-5): Badge mit Stufenwort (Leicht/Mittel/Schwer) + 5-Punkt-Anzeige über der Übung; Karten OHNE `difficulty`: KEIN Badge; gilt für alle Übungstypen; Badge liest in allen 6 Themes sauber (Token-basiert); nur Transparenz, beeinflusst weder Reihenfolge noch Bewertung | | |

### TS-0022 Testmodus (Vorschau-Build, #2319)

> Nur relevant, wenn der Build mit `VITE_TEST_MODE=true` gebaut wurde (Vorschau-Auslieferung). Im regulären Build ist der Modus nicht vorhanden.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0134 | Aktivieren per versteckter Geste: sechs schnelle Tipps auf Fortschrittsanzeige oben in laufender Lektion | Testmodus-Banner erscheint („Antworten werden nicht bewertet, kein Fortschritt wird gespeichert") | | |
| TC-0135 | Nicht versehentlich auslösbar | Einzelne oder langsame Tipps auf Fortschrittsanzeige aktivieren den Modus NICHT | | |
| TC-0136 | Jede Antwort gilt als richtig | Bewusst FALSCHE Wahl/Eingabe (Auswahl, Freitext, Zuordnung) wird als richtig angezeigt; Lektion lässt sich komplett durchklicken ohne Inhalte zu kennen | | |
| TC-0137 | Kein Fortschritt | Nach Durchklicken im Testmodus zeigt Lektion KEINEN Fortschritt, keine Wiederholungskarten, keine Fehlerzähler (Dashboard/Wiederholung prüfen) | | |
| TC-0138 | Beenden | „Testmodus beenden" im Banner schaltet zurück; Verlassen der Lektion setzt Modus zurück (erneutes Betreten startet ohne Testmodus) | | |
| TC-0139 | iOS PWA/Standalone | Gleiche Prüfung auf Home-Bildschirm-Web-App-Icon (Geste per Fingertipp, Banner sichtbar, Durchklicken möglich) | | |

### TS-0023 Lern-Modi (jeden einmal durchspielen)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0140 | Modus-Toggle im aufklappbaren Options-Panel erreichbar (seit #1628 hinter dem Panel, nicht mehr direkt sichtbar) | | | |
| TC-0141 | Options-Panel einer EIGENEN Lektion | Eintrag „Diese Lektion im Editor bearbeiten" sichtbar; Klick landet im Editor mit genau diesem Set und dieser Lektion vorgeladen (#2766) | | |
| TC-0142 | Options-Panel einer HERUNTERGELADENEN Lektion und einer Analyse-Lektion | KEIN Editor-Eintrag (#2766) | | |
| TC-0143 | Mentor-Notiz (eigene Lektion) | Unter jedem Schritt Button „Mentor-Notiz"; Kategorie + Text speichern, erneutes Öffnen zeigt Notiz vorausgefüllt, Entfernen löscht sie (#2768) | | |
| TC-0144 | Mentor-Notizen überleben Reload | LocalStorage-Store, in beiden Speicher-Modi identisch (#2768) | | |
| TC-0145 | Zusammenfassung einer eigenen Lektion mit Notizen | Block „Mentor-Notizen (n)" mit Kategorie, Text, Entfernen je Zeile und Editor-Link; ohne Notizen und bei fremden Lektionen erscheint der Block nicht (#2768) | | |
| TC-0146 | Heruntergeladene/Analyse-Lektion | Nirgends Mentor-Notiz-UI (#2768) | | |
| TC-0147 | Editor einer eigenen Lektion mit Mentor-Notizen | Panel „Mentor-Notizen zu dieser Lektion (n)" über dem Wizard; Entfernen einer Notiz aktualisiert Panel, Runner und Zusammenfassung (#2769) | | |
| TC-0148 | „KI-Vorschlag" je Notiz | Mit hinterlegtem Schlüssel erscheint kurzer Textvorschlag; ohne Schlüssel der BYOK-Hinweis; leere Antwort zeigt die „nichts Brauchbares"-Meldung (#2769) | | |
| TC-0149 | „Optionen"-Button steht in DERSELBEN Zeile wie Fortschrittsanzeige (#1942) | Desktop: Balken links, Button rechts daneben; Mobile: eng gepackt bzw. sauberer Umbruch, kein Überlappen | | |
| TC-0150 | Prüfungsmodus: keine Hilfen, Ergebnis am Ende, 1.5x XP | | | |
| TC-0955 | Prüfungsmodus mit Bewertungsblock des Sets (#3736, #3740) | Repo `adaptive-learner-content-test` verbinden, Standard-Modus Prüfung, eigene Bestehensgrenze 80 %; Pilot-Lektion 7/10 richtig -> **Bestanden**, Überschrift „Hauptstadt-Prüfung", Hinweis „Bewertet nach den Vorgaben dieses Sets", Schwelle „(bestanden ab 60%)", **keine Sterne** und kein Sterne-Lobtext, Punktebalken bleibt; Kontroll-Lektion 7/10 -> **Nicht bestanden** gegen eigene 80 %, kein Hinweis, Sterne und Lobtext wie bisher; Pilot im Übungsmodus: keine Prüfungskarte, Sterne und Zusammenfassung wie bisher; Fortsetzen-Fall (#3742): Pilot im Übungsmodus anfangen, verlassen, Standard-Modus Prüfung, wieder öffnen: Dialog sagt „Diese Runde wurde in einem anderen Modus begonnen ...", **kein „Weiter"**, nur „Neu starten"; nach Neu starten steht über erster Frage „Prüfung: Ob eine Antwort richtig war, siehst du erst am Ende ...", 7/10 richtig = **Bestanden**; Umgekehrt (Prüfung angefangen, im Übungsmodus geöffnet) ebenfalls kein „Weiter"; Prüfung ist eine Sitzung (#3750): Prüfung anfangen, eine Frage beantworten, verlassen, im Prüfungsmodus wieder öffnen: Dialog sagt „Eine angefangene Prüfung lässt sich nicht fortsetzen ...", kein „Weiter"; nach Neu starten zählen nur Antworten dieser Sitzung (alle richtig = 10/10); nach „Neu starten" oder „Prüfung wiederholen" lässt sich Modus wieder wählen bis erste Frage beantwortet (#3746); Einstellungen: unter Bestehens-Grenze „Sets mit eigener Bestehensgrenze verwenden stattdessen diese." | | |
| TC-0151 | Zeitmodus: Countdown-Balken sichtbar, Farb-Übergang | | | |
| TC-0152 | Fehler-Modus: nur Fehlerkarten (nach min. 1 Fehler) | | | |
| TC-0153 | Rückwärts: Matching-Spalten getauscht | | | |
| TC-0154 | Zufall: Karten aus verschiedenen Lektionen gemischt | | | |
| TC-0155 | Endlos: kein Session-Ende, Statistik läuft | | | |
| TC-0156 | Endlos-Abschluss („Übung beendet") | Enter (ohne Klick) löst „Zurück zum Dashboard" aus (#1864, Button auto-fokussiert) | | |
| TC-0157 | Fehler-wiederholen-Abschluss („Alle Fehler korrigiert!") | Enter (ohne Klick) löst „Zurück zur Lektion" aus (#1864); Klick auf den Button funktioniert weiterhin | | |
| TC-0158 | Lektions-Zusammenfassung („Geschafft: ...") | Mit verfügbarer nächster Lektion löst Enter (ohne Klick) primäre Karte „Nächste Lektion -> Starten" aus - nicht eine sekundäre Karte (z. B. „Wiederholung"); Klick auf die Buttons funktioniert weiterhin (#1943) | | |
| TC-0963 | Zeit in der Zusammenfassung (#3747) | Lektion einige Minuten spielen, verlassen, wieder öffnen, „Neu starten" wählen und zügig zu Ende spielen: Zusammenfassung nennt nur die Minuten dieser Runde, nicht die Summe aller Besuche; Statistik zählt weiter die gesamte Lernzeit | | |
| TC-0159 | Letzte Lektion eines Sets (keine „Nächste Lektion") | Auf der Zusammenfassung passiert bei Enter nichts Falsches - kein Fehler, keine Navigation zu einer nicht vorhandenen Lektion (#1943) | | |
| TC-0160 | Fehler wiederholen bei Zuordnung (#1874) | Zuordnungs-Übung mit gemischt richtigen/falschen Paaren spielen, „Fehler wiederholen" öffnen -> nur die falschen Paare erscheinen (nicht alle); bei nur einem falschen Paar werden korrekte Paare als Distraktoren aufgefüllt (mind. 2 Paare) | | |
| TC-0161 | Einstellung „Fehler wiederholen" (Settings -> Lernen) | Umschalten auf „Ganzes Set wiederholen" -> beim nächsten „Fehler wiederholen" erscheinen tatsächlich ALLE Paare; zurück auf „Nur Fehler zeigen" (Standard) -> wieder nur die falschen | | |
| TC-0162 | Regression andere Typen | Freitext/Lückentext bei „Fehler wiederholen" weiterhin nur die falschen Elemente | | |

### TS-0024 Spielmodus (#2844)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0163 | Settings -> Lernen: Sektion „Spielmodus" mit Schalter „Spielerische Lektionen" vorhanden, Standard: aus | | | |
| TC-0164 | Vorbereitung | Einstellungen > Lernen > Spielmodus > „Details zum Spielmodus" aufklappen (Standard: eingeklappt); Detail-Schalter sind nur bei eingeschaltetem Spielmodus bedienbar, also vorher „Spielerische Lektionen" einschalten | | |
| TC-0165 | Lektionsstart (erster Schritt, Spielmodus aus, Hinweis nie ausgeblendet) | Banner „Spielmodus ausprobieren" mit „Einschalten" und Schließen-Knopf sichtbar | | |
| TC-0166 | „Einschalten" im Banner | Erfolgs-Toast, Banner verschwindet, Schalter in den Einstellungen steht danach auf an | | |
| TC-0167 | Banner schließen („Nicht mehr anzeigen") | Banner verschwindet und erscheint auch bei der nächsten Lektion nicht wieder; Spielmodus bleibt aus | | |
| TC-0168 | Spielmodus an | Lob-Phrase bei JEDER richtigen Antwort (nicht nur periodisch), Konfetti/Meilenstein-Overlays erlaubt, unabhängig von der eingestellten Feedback-Intensität | | |
| TC-0169 | Spielmodus an + reduzierte Bewegung im System | Feedback bleibt dezent (reduced motion gewinnt) | | |
| TC-0170 | Spielmodus aus | Verhalten wie bisher (Feedback-Intensität greift unverändert) | | |
| TC-0171 | Umschalten wirkt ohne Reload (Change-Event) | Verhält sich in beiden Speicher-Modi identisch (localStorage) | | |

#### TS-0025 Lernfunke-Maskottchen (#2849, nur bei aktivem Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0172 | Spielmodus an, Lektion öffnen | Kleine Flammen-Figur neben der Fortschrittsleiste sichtbar (Tooltip/Screenreader: „Dein Lernbegleiter"); Spielmodus aus: keine Figur, Zeile wie bisher | | |
| TC-0173 | Richtige Antwort | Figur jubelt kurz (Hüpfer, fröhliche Augen) und kehrt zur Ruhepose zurück | | |
| TC-0174 | Falsche Antwort | Figur muntert auf (Wackeln, überraschter Blick), kein Lob-Text an der Figur (das Lob unter der Aufgabe bleibt wie gehabt) | | |
| TC-0175 | Meilenstein während der Lektion (Level-up, Streak, Badge) | Figur feiert (Sternaugen + Funkeln), Milestone-Overlay erscheint weiterhin ungestört oben mittig | | |
| TC-0176 | Lektionsabschluss | Figur wird größer, feiert und zeigt EINE lokalisierte Lob-Phrase als Sprechblase; Blase verschwindet von selbst | | |
| TC-0177 | Reduzierte Bewegung im System | Posen wechseln weiterhin (Mimik), aber ohne Hüpf-/Wackel-Animation | | |
| TC-0178 | Prüfungsmodus + Spielmodus | Keine Reaktionen pro Antwort (kein Sofort-Feedback), Figur bleibt in Ruhepose bis zum Abschluss | | |
| TC-0179 | Schmaler Viewport (Mobile) | Figur verdrängt die Fortschrittsleiste nicht; die Zeile bricht sauber um | | |

#### TS-0026 Maskottchen-Varianten (#2861, Farbwelten des Lernfunke)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0180 | Settings -> Lernen -> Spielmodus -> Details (aufgeklappt, siehe Vorbereitungsschritt #2959), Block „XP und Maskottchen" | Zeile „Maskottchen-Variante" mit fünf Mini-Figuren (Funke, Ozean, Wald, Geist, Gold) samt Hinweistext | | |
| TC-0181 | Frischer Account (Level 1, keine Abzeichen, 0 XP) | Nur Funke wählbar; Ozean „Ab Level 3", Wald „Ab Level 7", Geist „Benötigt das Abzeichen: Erste Sitzung", Gold mit „250 XP"-Knopf (deaktiviert, solange die XP nicht reichen) | | |
| TC-0182 | Mit Level 3+ | Ozean anklickbar; Auswahl bleibt nach Reload erhalten (Markierungsring an der gewählten Variante) | | |
| TC-0183 | Bei geöffneter Lektion (Spielmodus an) die Variante wechseln | Die Flammen-Figur neben der Fortschrittsleiste färbt sofort um, ohne Reload | | |
| TC-0184 | Gold-Kauf mit ausreichend XP | Erster Klick zeigt „Bestätigen", zweiter Klick zieht 250 XP ab (XP-Anzeige oben aktualisiert sich), Variante ist gewählt und dauerhaft freigeschaltet | | |
| TC-0185 | Backup-Roundtrip | Export -> Wipe -> Import stellt gewählte und gekaufte Varianten wieder her (beide Speicher-Modi) | | |

#### TS-0027 Spielmodus-Sounds (#2875)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0186 | Settings -> Lernen -> Spielmodus: unter dem Modus-Schalter der Schalter „Spielmodus-Sounds" (Standard aus) mit Hinweistext | | | |
| TC-0187 | Spielmodus einschalten, ohne die Sound-Frage je beantwortet zu haben | Angebot „Mit Sound spielen?" mit „Ja, Sounds an" / „Später"; „Ja" aktiviert die Sounds, „Später" nicht - beides lässt das Angebot dauerhaft verschwinden | | |
| TC-0188 | Lektionsstart-Banner (Spielmodus aus, nie ausgeblendet) | Neben „Einschalten" der Knopf „Mit Sound einschalten" - aktiviert Modus UND Sounds in einem Klick | | |
| TC-0189 | Sounds an, globale Töne AUS | Richtige Antwort klingt (Ton steigt mit der Serie hörbar an), falsche Antwort dumpfer Ton, Checkpoint-Jingle beim Überschreiten, Fanfare beim Lektionsabschluss; Lautstärke folgt dem bestehenden Regler | | |
| TC-0190 | Spielmodus-Sounds AUS und globale Töne AUS | Alles still; globale Töne AN verhalten sich wie bisher (keine Spielmodus-Fanfare, kein Serien-Anstieg außerhalb des Spielmodus) | | |
| TC-0191 | Prüfungsmodus + Spielmodus + Sounds | Kein Ton pro Antwort (kein Sofort-Feedback); die Abschluss-Fanfare bleibt erlaubt | | |

#### TS-0028 Feedback-Karte: Lautstärke immer sichtbar + Spielmodus-Hinweis (#2957)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0192 | Settings -> Lernen -> Feedback: der Schalter „Töne" steht auf AUS, trotzdem sind der Lautstärkeregler, die Prozentanzeige und die „Test"-Taste sichtbar; unter dem Regler der Hinweis „Gilt auch für die Spielmodus-Sounds." | | | |
| TC-0193 | Töne AUS, Spielmodus-Sounds AN | Regler verschieben, Lektion mit Spielmodus spielen - die Spielmodus-Töne folgen der neuen Lautstärke; Töne AUS + Spielmodus-Sounds AUS: „Test" bleibt still | | |
| TC-0194 | Spielmodus einschalten (Settings -> Lernen -> Spielmodus) | Unter den drei Intensitäts-Optionen erscheint SOFORT ohne Reload der Hinweis „Der Spielmodus ist an, daher ist das Feedback unabhängig von dieser Einstellung immer ausführlich." | | |
| TC-0195 | Spielmodus wieder ausschalten | Der Hinweis verschwindet sofort; die gewählte Intensität bleibt unverändert markiert | | |
| TC-0196 | Spielmodus an + reduzierte Bewegung im System | Beide Hinweise (reduzierte Bewegung + Spielmodus) sind sichtbar; das Feedback bleibt dezent (reduced motion gewinnt) | | |

#### TS-0029 Spannungssysteme: Herzen + Countdown-Ring (#2878, opt-in, Standard aus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0197 | Einstellungen > Lernen > Spielmodus > Details (Block „Spannung", Vorbereitungsschritt #2959): die Schalter „Herzen (Leben)" und „Countdown-Ring" sind standardmäßig AUS; die Zahlenfelder (Herzen pro Lektion, Sekunden pro Übung) sind erst nach dem Einschalten des jeweiligen Schalters bedienbar und klemmen auf 1-5 bzw. 5-120 | | | |
| TC-0198 | Herzen an + Spielmodus an | Neben dem Serien-Chip erscheint die Herz-Leiste (gefüllt); jede falsche Antwort leert ein Herz mit kurzem Schütteln | | |
| TC-0199 | Bei 0 Herzen | Freundlicher Dialog „Keine Herzen mehr!" mit „Nochmal versuchen" (startet die Lektion neu, Herzen voll) und „Lektion verlassen" (zur Übersicht); nichts Gelöstes geht verloren | | |
| TC-0200 | Korrektur-Runde in der Zusammenfassung | Fehler beheben kostet KEINE Herzen (die Leiste ist dort ausgeblendet) | | |
| TC-0201 | Countdown-Ring an | Pro Übung läuft ein kleiner Ring (grün > gelb > rot, Puls in den letzten 5 Sekunden); Ablauf reißt die Serie, kostet ein Herz (falls an) und spielt den Fehl-Ton - die Übung bleibt aber offen und normal lösbar, nichts wird automatisch abgeschickt; nach dem Prüfen pausiert der Ring | | |
| TC-0202 | Prüfungsmodus und Auf-Zeit-Modus | Weder Herzen noch Ring erscheinen (der Auf-Zeit-Modus behält seinen eigenen Zeitbalken) | | |
| TC-0203 | Bewertung unverändert | Punktzahl, Sterne und Fortschritt sind mit und ohne Spannungssysteme identisch | | |

#### TS-0030 Serien-Bonus-XP (#2893, Standard an, nur im Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0204 | Einstellungen > Lernen > Spielmodus > Details (Block „XP und Maskottchen", Vorbereitungsschritt #2959): der Schalter „Serien-Bonus-XP" ist standardmäßig AN; das Zahlenfeld „Bonus-XP-Obergrenze pro Lektion" ist bedienbar, klemmt auf 5-20 (Standard 10) und wird beim Ausschalten des Schalters gesperrt | | | |
| TC-0205 | Spielmodus an, Lektion mit einer Serie von mindestens 3 richtigen Antworten in Folge spielen | In der Zusammenfassung steht neben „Beste Serie: N" ein grünes „+N XP"; die angezeigten Lektions-XP enthalten den Bonus, und das Erreichen der Zusammenfassung schreibt exakt denselben Wert gut (Dashboard-XP steigen um die angezeigte Summe) | | |
| TC-0206 | Der Bonus zählt ab der DRITTEN Serienantwort (+1 pro weiterer richtiger Antwort in Folge) | Eine falsche Antwort stoppt das Wachstum, eine neue Serie ab 3 zählt weiter | | |
| TC-0207 | Obergrenze | Mit Deckel 5 und einer langen Serie zeigt die Zusammenfassung höchstens „+5 XP" | | |
| TC-0208 | Schalter aus ODER Spielmodus aus | Kein „+N XP" in der Zusammenfassung, die XP sind identisch zum normalen Modus | | |
| TC-0209 | Prüfungsmodus | Kein Serien-Bonus (der Prüfungs-Multiplikator bleibt unverändert) | | |

#### TS-0031 Arcade-Minispiele (#2887, Standard an, nur im Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0210 | Einstellungen > Lernen > Spielmodus > Details (Block „Arcade und Belohnungen", Vorbereitungsschritt #2959): der Schalter „Arcade" ist standardmäßig AN; die Zahlenfelder „Snake-Rundenlänge" (30-120, Standard 60) und „Memory-Paare" (4-12, Standard 8) klemmen und sind bei ausgeschaltetem Schalter gesperrt | | | |
| TC-0211 | Spielmodus an | Auf dem Dashboard erscheint die Arcade-Karte; „Zur Arcade" öffnet die Spieleliste. Spielmodus an und Arcade-Schalter aus: die Karte bleibt, ohne Knopf, mit einem Hinweis, der den Arcade-Schalter nennt, und Link in die Einstellungen (#3216 Punkt 2). Spielmodus aus: keine Arcade-Karte. Ein direkter Aufruf von /arcade zeigt einen Hinweis, der den ausgeschalteten Schalter nennt (Spielmodus aus, oder Spielmodus an und Arcade-Schalter aus), mit Link in die Einstellungen (#3216) | | |
| TC-0212 | Lern-Memory (frei) | Set-Auswahl zeigt nur heruntergeladene Sets und ist mit dem zuletzt gelernten Set vorbelegt (#2899), nicht mit dem ersten der Liste; ohne Lernfortschritt bleibt das erste Set vorbelegt; das Brett hat zwei Karten pro Paar (Begriff und Übersetzung aus echten Lektionskarten); ein Paar bleibt offen liegen, ein Fehlversuch zählt hoch und klappt beim nächsten Aufdecken zu; alle Paare gefunden zeigt die Gewinn-Meldung mit Versuchszahl | | |
| TC-0213 | Snake (gesperrt) | Auf der Spielkarte steht „Für 200 XP freischalten"; mit zu wenig XP ist der Knopf gesperrt (Tooltip); der Kauf braucht ZWEI Klicks (Bestätigungstext), zieht 200 XP ab (Kopfzeilen-XP sinken) und Snake wird dauerhaft spielbar (bleibt nach Reload freigeschaltet und reist im Backup mit) | | |
| TC-0214 | Snake spielen | Steuerung mit Pfeiltasten/WASD UND Wischgesten; Pause hält Uhr und Schlange an; Futter macht die Schlange länger (+1 Punkt); Wand oder eigener Körper beendet die Runde; Ablauf der Rundenzeit zeigt das Ergebnis (gewonnen ab 5 Punkten); der lokale Bestwert erscheint als reine Anzeige | | |
| TC-0215 | Spiele vergeben KEINE XP | Kopfzeilen-XP unverändert nach einer gewonnenen Runde | | |
| TC-0216 | Reduzierte Bewegung im System | Keine Flip-/Blinkeffekte in beiden Spielen | | |

#### TS-0032 Arcade: TicTacToe (#2906, 100-XP-Freischaltung)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0217 | Arcade-Spieleliste | Tic-Tac-Toe erscheint zwischen Lern-Memory und Snake, gesperrt mit „Für 100 XP freischalten" (zweistufige Bestätigung wie bei Snake); ein Ticket spielt eine Runde ohne Kauf | | |
| TC-0218 | Runde | Klick setzt X, kurze „Die App überlegt"-Pause, dann setzt die App O; belegte Felder und die Denk-Pause sind gesperrt | | |
| TC-0219 | Die KI ist schlagbar | Sie blockt nicht jede Gewinnchance - über mehrere Runden lässt sich gewinnen (drei in einer Reihe hervorgehoben, freundliche Gewinn-Meldung) | | |
| TC-0220 | Verlieren und Unentschieden | Enden freundlich mit „Neu starten"; keine XP-Vergabe durch das Spiel | | |

#### TS-0033 Arcade: Simon (#2907, 300-XP-Freischaltung)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0221 | Arcade-Spieleliste | Simon erscheint nach Snake, gesperrt mit „Für 300 XP freischalten" (zweistufige Bestätigung); ein Ticket spielt eine Runde ohne Kauf | | |
| TC-0222 | Runde | Die App zeigt die Farbfolge Feld für Feld (Status „Schau dir die Folge an"), danach sind die vier Felder aktiv („Du bist dran"); während der Wiedergabe sind sie gesperrt | | |
| TC-0223 | Richtige Eingabe | Verlängert die Folge um ein Feld und spielt sie erneut ab; das Runden-Label zählt „Folge {n} von {m}" hoch | | |
| TC-0224 | Falsche Eingabe | Endet freundlich mit der erreichten Länge und „Neu starten"; das Erreichen der Ziellänge gewinnt die Runde; keine XP-Vergabe durch das Spiel | | |
| TC-0225 | Töne | Mit aktiviertem Töne- oder Spielmodus-Sounds-Schalter klingt jedes Feld mit eigenem Ton (Wiedergabe und Eingabe); ohne Opt-in bleibt das Spiel stumm und voll spielbar | | |
| TC-0226 | Einstellungen > Lernen > Spielmodus > Details (Block „Arcade und Belohnungen", Vorbereitungsschritt #2959) | Das Zahlenfeld „Simon-Ziellänge" klemmt auf 5-15 (Standard 8) und ist bei ausgeschalteter Arcade gesperrt | | |
| TC-0227 | Reduzierte Bewegung im System | Felder wechseln nur den Zustand (Ring/Helligkeit), kein Aufblink-/Skalier-Effekt | | |

#### TS-0034 Blitzrunden (#2888, Standard an, nur im Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0228 | Einstellungen > Lernen > Spielmodus > Details (Block „Arcade und Belohnungen", Vorbereitungsschritt #2959): der Schalter „Sonderrunden" ist standardmäßig AN; das Zahlenfeld „Blitzrunden-Karten" klemmt auf 5-20 (Standard 10) und ist bei ausgeschaltetem Schalter gesperrt | | | |
| TC-0229 | Set-Übersicht (/content/set/...) bei aktivem Spielmodus | Die Blitzrunden-Karte erscheint; solange nicht jede Lektion des Sets mit mindestens einem Stern abgeschlossen ist, ist der Start-Knopf gesperrt mit Tooltip (Freischalt-Bedingung) | | |
| TC-0230 | Set komplett (jede Lektion mit mindestens einem Stern) und Fehlerkarten vorhanden | Der Start öffnet die Blitzrunde - Titel „Blitzrunde: {Set}", pro Übung läuft der Countdown-Ring (Ablauf reißt die Serie, nichts wird automatisch abgeschickt), die Übungen stammen aus den fehlerträchtigsten Karten des Sets | | |
| TC-0231 | Der Zurück-Knopf der Blitzrunde | Führte zur Set-Übersicht zurück (nicht zu einer Lektion) | | |
| TC-0232 | Perfektes Set (keine Fehlerkarten) | Der Start-Knopf bleibt gesperrt mit dem Perfekt-Tooltip | | |
| TC-0233 | Sonderrunden-Schalter aus ODER Spielmodus aus | Die Blitzrunden-Karte verschwindet komplett | | |
| TC-0234 | Gewöhnliches „Fehler wiederholen" aus der Zusammenfassung | Unverändert, KEIN Countdown-Ring | | |
| TC-0235 | Scoring/SRS | Die Blitzrunde schreibt keine Lektions-Fortschritte; korrigierte Fehlerkarten verbessern wie beim Fehler-Wiederholen nur den SRS-Stand | | |

#### TS-0035 Spiel-Tickets (#2889, Standard an, nur im Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0236 | Einstellungen > Lernen > Spielmodus > Details (Block „Arcade und Belohnungen", Vorbereitungsschritt #2959): der Schalter „Spiel-Tickets" ist standardmäßig AN; das Zahlenfeld „Maximale Tickets" klemmt auf 1-10 (Standard 5) und ist bei ausgeschaltetem Schalter gesperrt | | | |
| TC-0237 | Lektion mit voller Punktzahl abschließen | Die Zusammenfassung zeigt das Ticket-Banner („Belohnung freigeschaltet ...") mit dem Knopf „Jetzt spielen", der zur Arcade führt | | |
| TC-0238 | Arcade-Schalter aus (#3029) | Dieselbe Lektion mit voller Punktzahl zeigt in der Zusammenfassung WEDER Banner noch „Jetzt spielen", und es wird kein Ticket gutgeschrieben; Arcade-Schalter wieder an und eine weitere neue Lektion perfekt abgeschlossen: Banner und Knopf sind wieder da | | |
| TC-0239 | Herzen aktiv (#2878) und Durchlauf ohne Herzverlust beendet | Ein weiteres Ticket (volle Punktzahl + alle Herzen = 2 Tickets) | | |
| TC-0240 | Streak-Meilensteine (3/7/14/30 Tage) | Beim Erreichen gibt es je ein Bonus-Ticket, jeder Meilenstein nur einmal | | |
| TC-0241 | Obergrenze | Mehr Tickets als das Maximum lassen sich nicht ansparen; ein durch die Obergrenze blockierter Meilenstein wird nachgereicht, sobald wieder Platz ist | | |
| TC-0242 | Wiederbesuch der Zusammenfassung einer bereits abgeschlossenen Lektion | KEIN neues Ticket (kein Farmen); „Nochmal üben" mit neuem perfekten Durchlauf verdient regulär | | |
| TC-0913 | Ticket- und Arcade-Schalter an, Lektion mit einem Fehler | Statt des Banners steht in der Zusammenfassung die Zeile „Diesmal kein Ticket" mit der Regel (ohne Fehler oder alle Herzen); der Wiederbesuch einer abgeschlossenen Lektion nennt „schon abgeschlossen", ein volles Guthaben nennt das Maximum; mit ausgeschaltetem Ticket- oder Arcade-Schalter erscheint keine solche Zeile (#3216) | | |
| TC-0243 | Korrektur-Runde und Fehler-Wiederholen vergeben keine Tickets | Eine nachträglich korrigierte Lektion wird dadurch nicht „voll bepunktet" | | |
| TC-0244 | Prüfungsmodus | Volle Punktzahl verdient das Ticket nach derselben Regel | | |
| TC-0245 | Arcade-Seite und Dashboard-Arcade-Karte zeigen den Ticket-Stand („Tickets: N") | Die Anzeige verschwindet bei ausgeschaltetem Ticket-Schalter | | |
| TC-0246 | Gesperrtes Spiel (Snake ohne XP-Kauf) mit Ticket-Guthaben | Der Knopf „Eine Runde mit Ticket spielen" startet eine Runde und zieht genau ein Ticket ab; ohne Guthaben fehlt der Knopf | | |
| TC-0247 | Ticket-Schalter aus | Die Arcade bietet nur den XP-Kauf bzw. bestehende Freischaltungen an | | |
| TC-0248 | Backup-Export > Wipe > Import | Der Ticket-Stand übersteht die Runde (localStorage-Snapshot) | | |

#### TS-0036 Bonus-Lektionen (#2890, Standard an, nur im Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0249 | Einstellungen > Lernen > Spielmodus > Details (Block „Arcade und Belohnungen", Vorbereitungsschritt #2959): der Schalter „Bonus-Lektionen" ist standardmäßig AN | | | |
| TC-0250 | Set mit einer bonus--Lektionsdatei (Dateiname beginnt mit „bonus-") | Auf der Set-Seite erscheint die Bonus-Lektion am ENDE der Liste mit „Bonus"-Abzeichen, auch wenn die Datei alphabetisch zuerst käme | | |
| TC-0251 | Spielmodus an, Set unfertig | Die Bonus-Zeile ist gesperrt (Schloss, kein Link); der Tooltip nennt die Bedingung (jede reguläre Lektion mit mindestens einem Stern) | | |
| TC-0252 | Jede reguläre Lektion mit mindestens einem Stern abgeschlossen | Die Bonus-Zeile wird ein normaler Link und öffnet die Lektion | | |
| TC-0253 | Bonus-Schalter aus ODER Spielmodus aus | Die Bonus-Lektion ist ein normaler Link (nur das Abzeichen bleibt) - kein Inhalt wird vorenthalten | | |
| TC-0254 | „Lernen starten" auf der Set-Seite | Öffnet die erste REGULÄRE Lektion, nie die Bonus-Datei | | |
| TC-0255 | Blitzrunde (#2888): eine noch gesperrte Bonus-Lektion blockiert die Blitzrunden-Freischaltung NICHT | Nur reguläre Lektionen zählen | | |

#### TS-0037 Spielerische Übungs-Renderer (#2876, nur bei aktivem Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0256 | Multiple-Choice-Übung | Die Antworten erscheinen als große Kacheln (ab Tablet-Breite zweispaltig); die gewählte Kachel ploppt kurz und bekommt einen Akzentrahmen; nach dem Prüfen hüpft die richtig gewählte Kachel, eine falsch gewählte schüttelt sich | | |
| TC-0257 | Lückentext mit Wortauswahl | Das angetippte Wort „springt" mit einem kleinen Hüpfer in die Lücke im Satz; ein Wechsel der Wahl wiederholt den Hüpfer mit dem neuen Wort | | |
| TC-0258 | Zuordnungsübung | Ein frisch gebildetes Paar „schnappt" mit einem Pop auf beiden Kacheln zusammen; nach dem Prüfen hüpfen die richtigen Paare kurz; das Antippen eines Paars wählt es zum Neupaaren aus (#3237), genau wie im normalen Modus | | |
| TC-0259 | Verhalten unverändert | Auswahl, Prüfen, Punktzahl und Auflösung sind in allen drei Übungstypen identisch zum normalen Modus | | |
| TC-0260 | Spielmodus aus | Klassische Listen/Chips/Kacheln ohne die Spiel-Optik; reduzierte Bewegung im System: die Formen bleiben, alle Hüpf-/Pop-Animationen entfallen | | |

#### TS-0038 Juice-Paket (#2874, nur bei aktivem Spielmodus)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0261 | Lektion spielen, zwei richtige Antworten in Folge | Neben der Fortschrittsleiste erscheint der Serien-Chip (Flamme + „x2") und hüpft bei jeder weiteren richtigen Antwort („x3", „x4", ...) | | |
| TC-0262 | Falsche Antwort | Der Chip verschwindet (Serie gerissen); die nächsten zwei richtigen bauen ihn neu auf | | |
| TC-0263 | Richtige Antwort | Ein „+1" steigt vom Häkchen auf und verblasst; das Häkchen hüpft kurz; bei falscher Antwort schüttelt das X | | |
| TC-0264 | Lektion mit mindestens 3 Schritten | Zwei Checkpoint-Punkte bei 1/3 und 2/3 auf der Fortschrittsleiste; beim Überschreiten leuchtet der Punkt in Akzentfarbe auf (kleiner Pop) | | |
| TC-0265 | Zusammenfassung | Statt des Live-Chips steht „Beste Serie: N" (ab Serie 2; ohne echte Serie kein Chip) | | |
| TC-0266 | Prüfungsmodus + Spielmodus | Kein Chip, kein „+1", keine Checkpoint-Feier pro Antwort (kein Sofort-Feedback) | | |
| TC-0267 | Spielmodus aus | Nichts davon erscheint; reduzierte Bewegung im System: Chip/Punkte erscheinen ohne Animation, das „+1" bleibt unsichtbar (reine Bewegungs-Dekoration) | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 1: Übungstypen, Testmodus, Lern-Modi, Spielmodus).*
