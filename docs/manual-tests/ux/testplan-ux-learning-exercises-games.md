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

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0117 | Matching: Paare GLEICHE Höhe | Kein visueller Versatz | | |
| TC-0118 | Matching: "Auflösen" Animation sieht gut aus (4 Effekte testen) | | | |
| TC-0119 | Matching: linke Spalte IMMER in Lektions-Reihenfolge (#2882), nur die rechte Spalte ist gemischt; beim "Auflösen" behält die linke Spalte ihre Reihenfolge (kein Springen, #2872), rechts steht zeilenweise der korrekte Partner, Nummern-Badges laufen 1..n | | | |
| TC-0120 | Word Tiles: Korrektur LESBAR | Leerzeichen, kein „DasGehirnvergisst..." | | |
| TC-0121 | Word Tiles: bei RICHTIGER Lösung bleibt der gebaute Satz sichtbar (#2494): einen Satz korrekt zusammensetzen und prüfen. Der zusammengesetzte Satz wird danach weiterhin (grün) angezeigt und verschwindet NICHT; darunter erscheinen die Erfolgsmeldung ("Richtig!") und der Weiter-Knopf. iOS PWA/ Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0122 | Free Text: Korrektur LESBAR | Token-Diff verständlich | | |
| TC-0912 | Toast während eines Durchlaufs liegt ÜBER der Fußzeile, nicht darauf (#3235): auf dem Telefon (375 px) eine Lektion starten und im Hinweis "Spielmodus ausprobieren" auf Einschalten tippen. Erwartung: der Erfolgs-Toast erscheint OBERHALB der Fußzeile mit Prüfen/Weiter, die Knöpfe bleiben frei und tippbar; ein Tipp auf den Toast (nicht nur auf sein X) schließt ihn. Gegenprobe außerhalb eines Durchlaufs (z. B. Dashboard): Toasts erscheinen wie bisher am unteren Rand. | | | |
| TC-0123 | Lückentext, Modus Auswahl (#3167): Distraktor wählen -> als falsch gewertet. Eine Lückentext-Übung mit Wortauswahl öffnen, deren Distraktoren der Lösung sehr ähnlich sind (z. B. alc-programming, react-grundlagen, Lektion 02 "JSX", Frage "Wie bettet man in JSX den Wert einer Variablen name in den Text ein?"). Die falsche Option `<p>Hallo $name</p>` wählen und prüfen: Ergebnis "0 von 1 richtig", die gewählte Option rot, die richtige Option `<p>Hallo {name}</p>` grün. Dann die richtige Option wählen: "Alles richtig!". Gegenprobe Tippen-Modus: bei einem Lückentext zum Tippen bleibt EIN Tippfehler weiterhin als richtig gewertet (Toleranz nur für getippte Antworten). Wiederholung: dieselbe Übung in der Wiederholungssitzung, falsche Option wählen -> falsch; die Übung gilt danach NICHT als gemeistert. | | | |
| TC-1067 | **Lückentext mit Wortbank spielen ([#3927](https://github.com/astrapi69/adaptive-learner/issues/3927))**<br>Bei einer Wortbank stehen die Wörter unter dem Satz, und du tippst sie in die Lücken.<br>Du brauchst: die Datei [`cloze-tiles.lesson.json`](../../../e2e/fixtures/cloze-tiles.lesson.json), einmal am Computer, einmal am Handy.<br>1. „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken.<br>2. Unter „Meine Lektionen“ bei „Wohin gehst du?“ auf „Spielen“ drücken.<br>3. Erst „geht“, dann „ins“ antippen.<br>4. Die erste Lücke antippen.<br>5. „gehen“ antippen und „Prüfen“ drücken.<br>6. „Weiter“ drücken. Beim zweiten Satz erst „die“, dann „der“ (klein geschrieben) antippen und „Prüfen“ drücken. | zu 1: Vor dem Importieren steht im Fenster „Wohin gehst du? · DE · 1 Lektionen · 2 Übungen“.<br>zu 2: Unter zwei Beispielen steht der Satz „Wir … am Samstag … Kino.“ mit zwei leeren Lücken, darunter in gemischter Reihenfolge fünf Wörter: gehen, geht, gehst, ins, in die. „Prüfen“ ist ausgegraut.<br>zu 3: Jedes Wort springt in die nächste leere Lücke und wird unten blass. „Prüfen“ lässt sich jetzt drücken.<br>zu 4: „geht“ ist wieder frei, die Lücke leer und „Prüfen“ ausgegraut.<br>zu 5: „Alles richtig!“ Beide Lücken sind grün.<br>zu 6: Der zweite Satz ist „… Mann und … Sohn lesen.“ Die erste Lücke wird rot, die zweite grün.<br>Automatisiert: `e2e/dexie/cloze-tiles.spec.ts` (Schritt 3 bis 6 in drei Fensterbreiten), `e2e/dexie/lesson-import-export.spec.ts` (das Importieren).<br>Nur von Hand: ob Wörter und Lücken auf einem echten Handy gut zu treffen sind und nichts über den Rand ragt. | | |
| TC-0925 | Freitext mit Groß-/Kleinschreibung (learn-content-engine#242): Nur Übungen, die es ausdrücklich verlangen, werten Groß/Klein. Im Set Englisch A1 (für Deutschsprachige) Lektion 03 "Artikel und Pronomen" die Übung "Übersetze 'Ich bin Anna.' (Achte auf das große 'I'!)" öffnen und `i am Anna` tippen -> falsch, mit "Fast! Achte auf:"-Hinweis und der Lösung `I am Anna`. `I am Ana` (ein Tippfehler, richtige Großschreibung) -> richtig. `I am Anna` -> richtig. Gegenprobe: eine andere Freitext-Übung ohne diese Vorgabe komplett kleingeschrieben beantworten -> weiterhin richtig. | | | |
| TC-0124 | Picture Choice: Kacheln GLEICHE Höhe | | | |
| TC-0125 | Antwort-Reihenfolge gemischt (#2317): eine Bildauswahl (picture_choice) mehrfach in verschiedenen Lektionen öffnen - die richtige Kachel steht NICHT immer an derselben Stelle (früher durchgängig die erste). Innerhalb EINER Sitzung bleibt die Reihenfolge stabil (kein Springen beim erneuten Ansehen derselben Übung). Ein richtiger Fingertipp wird weiterhin als richtig, ein falscher als falsch gewertet (Bewertung + Wiederholungsfortschritt inhaltsbasiert, nicht positionsbasiert). Gleiches gilt für die Optionen in ext:al-graded-quiz und ext:al-reading-comprehension. iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0126 | Zuordnung + Wort-Kacheln gemischt (#2371, #2372): eine Zuordnungsübung mehrfach öffnen (verschiedene Übungen/Besuche) - das erste Element links gehört NICHT durchgängig zum letzten rechts (früher praktisch immer umgekehrte Reihenfolge); beide Spalten erscheinen unabhängig gemischt. Bei Wort-Kacheln steht das erste Lösungswort NICHT durchgängig hinten in der Kachelleiste. Innerhalb EINER Übungsansicht bleibt die Reihenfolge stabil. Richtige Paare/Sätze werden weiterhin richtig gewertet (Bewertung inhaltsbasiert, nicht positionsbasiert). iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0127 | Zuordnung: KEIN Tipp-Knopf (#2443, ersetzt #2390): eine Zuordnungsübung öffnen. Über den Spalten erscheint KEIN "Tipp anzeigen"-Knopf, und es wird dafür KEIN XP abgezogen. Grund: bei Zuordnung stehen alle Wörter beider Spalten vollständig auf dem Bildschirm, ein Anfangsbuchstaben-Hinweis verrät nichts. Bei Freitext/Cloze/Wort-Kacheln bleibt der Tipp-Knopf wie bisher erhalten. iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0128 | Ein Tipp-Aufruf je Übung (#3168): eine Cloze-, eine Freitext- und eine Wort-Kacheln-Übung öffnen, deren Inhalt einen Autoren-Hinweis trägt (Feld `hint`, z. B. Französisch A1, Lektion 1: Freitext "It starts with M.", Wort-Kacheln "Literally 'until the re-seeing' ...", Cloze "Daytime greeting, starts with B."). Vor dem Prüfen gibt es GENAU EINE Tipp-Fläche: den Knopf "Tipp anzeigen −5 XP" über der Eingabe. Unter den Optionen bzw. unter der Eingabe erscheint KEIN Link "Tipp anzeigen?" mehr. Der erste Tipp-Klick zeigt den Autoren-Hinweis wörtlich und zieht XP ab (Kopfzeilen-Abzeichen blinkt rot); weitere Klicks zeigen die erzeugten Stufen (Länge, Anfangsbuchstabe bzw. erste Kachel), jeder erneut gegen XP. Ohne Autoren-Hinweis bleibt der Knopf mit den erzeugten Stufen wie bisher. Nach "Prüfen" ist keine Tipp-Fläche mehr sichtbar. Im Prüfungsmodus erscheint auch der Autoren-Hinweis nicht (kein Tipp im Prüfungsmodus). Dieselbe Prüfung in der Wiederholungssitzung und in der Audio-Kacheln-Übung (Erweiterungstyp). iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0129 | Erklärung nach der Antwort (#2991): eine Übung öffnen, deren Inhalt eine Erklärung trägt (Feld `explanation`, z. B. das Fixture `e2e/fixtures/explanation-post-answer.lesson.json` über ein verbundenes Test-Repository). Vor dem Prüfen ist KEINE Erklärung sichtbar. Falsch antworten und prüfen: unter der Übung erscheint der Kasten „Erklärung" AUFGEKLAPPT mit gerendertem Markdown (fette „Regel", die Wort-für-Wort-Liste, die Beispiele). Nächste Übung richtig beantworten: der Kasten erscheint EINGEKLAPPT mit dem Knopf „Warum?"; ein Klick öffnet ihn, „Erklärung ausblenden" schließt ihn wieder. Eine Übung OHNE Erklärung zeigt keinen Kasten. Einstellungen > Lernen > Wiederholung > „Erklärungen anzeigen" ausschalten: der Kasten verschwindet sofort, auch in der laufenden Lektion; einschalten bringt ihn zurück. Im Prüfungsmodus erscheint er nie. Kein XP-Abzug. iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0130 | Zuordnung: kein falscher Untertitel/Spaltentitel bei Wissens-Sets (#2392): eine Zuordnungsübung eines WISSENS-Sets öffnen (nicht-sprachliche Domäne oder Quell- = Zielsprache, z. B. Sinne zu Organen). Es erscheint KEIN Untertitel „Ordne jeden Begriff seiner Definition zu"; die Spalten tragen KEINE Beschriftung „Begriff"/„Definition" mehr, nur noch die Badges „A"/ „B" und ihren Inhalt. Bei einer echten SPRACH-Übung bleibt alles wie zuvor (Sprachnamen bzw. Term/Übersetzung + Richtungshinweis sichtbar). iOS PWA/ Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0131 | Zuordnung: Vorspann frisst den Bildschirm nicht mehr (#2391/#2444/#2453): eine Zuordnungsübung auf einem KLEINEN Gerät (iPhone) öffnen. Der Knopf „Wie funktioniert das?" sitzt OBEN in der Knopfzeile unter dem Titel, direkt neben „Theorie nochmal lesen" (#2453) — sofern diesem Schritt eine Theorie vorangeht. Ohne vorangehende Theorie fehlt „Theorie nochmal lesen", und „Wie funktioniert das?" steht allein in derselben Zeile (gleiche Position). Er sitzt NICHT mehr auf der Anweisungszeile („Paare verbinden …", #2453 korrigiert #2444). Auf 375px passt er ohne hässlichen Umbruch. Die Bedienanleitung („Wähle links …") und der „A → B"-Hinweis liegen HINTER diesem Knopf (zugeklappt beim Öffnen; antippen klappt auf/zu); beim Aufklappen bricht der Inhalt sauber auf die nächste Zeile in voller Breite um. Der Fortschrittszähler („2 / 5 zugeordnet") steht OBEN bei der Aufgabenstellung und wird während des Zuordnens im Sticky-Footer direkt links von „Prüfen" gespiegelt (#3237), damit er während des Zuordnens sichtbar ist; nach dem Prüfen verschwindet er und die Punktzahl erscheint unten (#2445). Die zweite Spalte ist ohne langes Scrollen erreichbar. Barrierefreiheit: der Knopf ist per Tastatur bedienbar und der Inhalt für Screenreader auch zugeklappt erreichbar (natives <details>). iOS PWA/ Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0915 | Zuordnung, Zähler-Spiegel im Footer (#3237): auf einem Telefon zwei Kacheln zuordnen, sodass die Spalten den oberen Zähler aus dem Bild schieben; der Sticky-Footer zeigt „2 / 5 zugeordnet" direkt links von „Prüfen" und zählt bei jedem Paar mit; auf Theorie-Schritten, nach „Prüfen" und auf der Zusammenfassung fehlt er; dasselbe in den Läufen Wiederholung / Zufall / Endlos | | | |
| TC-0949 | Zuordnung, Neupaaren statt Lösen (#3237): ein Antippen einer gepaarten Kachel wählt sie nur aus (Auswahlrahmen), der Zähler bleibt gleich; danach eine Kachel der anderen Spalte antippen: ist sie frei, wandert das Paar dorthin; ist sie gepaart, tauschen die beiden Paare ihre Partner. Der Zähler fällt dabei nie, ein volles Brett bleibt voll. Dasselbe, wenn man in der rechten Spalte beginnt; Strg/Cmd+Z macht weiterhin das letzte Paar rückgängig | | | |
| TC-0132 | Zuordnung: lange Wörter brechen in der Kachel um (#3174): eine Zuordnungsübung mit einem Wort, das breiter als die Kachel ist, auf einem SCHMALEN Gerät (iPhone, 375px) öffnen, z. B. alc-psychology „Sprachebenen zuordnen" mit „kleinste bedeutungsunterscheidende Lauteinheit". Das lange Wort wird mit Trennstrich getrennt oder notfalls ohne Trennstrich umgebrochen und bleibt VOLLSTÄNDIG innerhalb des Kachelrahmens; kein Text läuft über den rechten Rand hinaus, die Seite scrollt nicht horizontal. Nach dem Prüfen gilt dasselbe für die Zeilen „Deine Antwort"/„Richtige Antwort" und für die Auflösen-Ansicht. Die Silbentrennung folgt der Sprache des INHALTS (Set-Sprache), nicht der UI-Sprache: die Kachelspalten tragen ein `lang`-Attribut mit der Ziel- bzw. Quellsprache (UI-Sprache umstellen ändert die Trennstellen nicht). Gleiches gilt für Mehrfachauswahl-Optionen, Wort-Kacheln und Bildauswahl-Beschriftungen. iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon durchführen. | | | |
| TC-0133 | Schwierigkeits-Indikator (#1693): eine Übung, deren Karte(n) eine authored `difficulty` (1-5) tragen, zeigt über der Übung ein kleines Badge mit Stufenwort (Leicht/Mittel/Schwer) + 5-Punkt-Anzeige. Karten OHNE `difficulty` (der gesamte Alt-Bestand) zeigen KEIN Badge (die Übung sieht aus wie vorher). Gilt für alle Übungstypen (Matching/Cloze/Free-Text/Word-Tiles/Picture-Choice/Multiple-Choice + ext-Typen). Badge liest in allen 6 Themes sauber (Token-basiert). Nur Transparenz - beeinflusst weder Reihenfolge noch Bewertung. | | | |

### TS-0022 Testmodus (Vorschau-Build, #2319)

> Nur relevant, wenn der Build mit `VITE_TEST_MODE=true` gebaut wurde (Vorschau-Auslieferung). Im regulären Build ist der Modus nicht vorhanden.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0134 | Aktivieren per versteckter Geste: sechs schnelle Tipps auf die Fortschrittsanzeige oben in einer laufenden Lektion. Danach erscheint das Testmodus-Banner ("Antworten werden nicht bewertet, kein Fortschritt wird gespeichert"). | | | |
| TC-0135 | Nicht versehentlich auslösbar: einzelne oder langsame Tipps auf die Fortschrittsanzeige aktivieren den Modus NICHT. | | | |
| TC-0136 | Jede Antwort gilt als richtig: eine bewusst FALSCHE Wahl/Eingabe (Auswahl, Freitext, Zuordnung) wird als richtig angezeigt, die Lektion lässt sich komplett durchklicken, ohne die Inhalte zu kennen. | | | |
| TC-0137 | Kein Fortschritt: nach dem Durchklicken im Testmodus zeigt die Lektion KEINEN Fortschritt, es entstehen keine Wiederholungskarten und keine Fehlerzähler (Dashboard/Wiederholung prüfen). | | | |
| TC-0138 | Beenden: "Testmodus beenden" im Banner schaltet zurück; das Verlassen der Lektion setzt den Modus zurück (erneutes Betreten startet ohne Testmodus). | | | |
| TC-0139 | iOS PWA/Standalone: dieselbe Prüfung auf dem zum Home-Bildschirm hinzugefügten Web-App-Icon (Geste per Fingertipp, Banner sichtbar, Durchklicken möglich). | | | |

### TS-0023 Lern-Modi (jeden einmal durchspielen)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0140 | Modus-Toggle im aufklappbaren Options-Panel erreichbar (seit #1628 hinter dem Panel, nicht mehr direkt sichtbar) | | | |
| TC-0141 | Options-Panel einer EIGENEN Lektion (erstellt, importiert oder "Als Kopie bearbeiten"-Fork): Eintrag "Diese Lektion im Editor bearbeiten" sichtbar; Klick landet im Editor mit genau diesem Set und dieser Lektion vorgeladen (#2766) | | | |
| TC-0142 | Options-Panel einer HERUNTERGELADENEN Lektion und einer Analyse-Lektion | KEIN Editor-Eintrag (#2766) | | |
| TC-0143 | Mentor-Notiz (eigene Lektion): unter jedem Schritt der Button "Mentor-Notiz"; Kategorie + Text speichern, erneutes Öffnen zeigt die Notiz vorausgefüllt, Entfernen löscht sie (#2768) | | | |
| TC-0144 | Mentor-Notizen überleben Reload und erneutes Betreten der Lektion (LocalStorage-Store, in beiden Speicher-Modi identisch) (#2768) | | | |
| TC-0145 | Zusammenfassung einer eigenen Lektion mit Notizen: Block "Mentor-Notizen (n)" mit Kategorie, Text, Entfernen je Zeile und dem Editor-Link; ohne Notizen und bei fremden Lektionen erscheint der Block nicht (#2768) | | | |
| TC-0146 | Heruntergeladene/Analyse-Lektion | Nirgends Mentor-Notiz-UI (#2768) | | |
| TC-0147 | Editor einer eigenen Lektion mit Mentor-Notizen | Panel „Mentor-Notizen zu dieser Lektion (n)" über dem Wizard; Entfernen einer Notiz aktualisiert Panel, Runner und Zusammenfassung (#2769) | | |
| TC-0148 | "KI-Vorschlag" je Notiz: mit hinterlegtem Schlüssel erscheint ein kurzer Textvorschlag; ohne Schlüssel der BYOK-Hinweis; leere Antwort zeigt die "nichts Brauchbares"-Meldung (#2769) | | | |
| TC-0149 | "Optionen"-Button steht in DERSELBEN Zeile wie die Fortschrittsanzeige ("Schritt n von m"), nicht darunter (Desktop: Balken links, Button rechts daneben; Mobile: eng gepackt bzw. sauberer Umbruch, kein Überlappen) (#1942) | | | |
| TC-0150 | Prüfungsmodus: keine Hilfen, Ergebnis am Ende, 1.5x XP | | | |
| TC-0955 | Prüfungsmodus mit Bewertungsblock des Sets (#3736, #3740): Repo `astrapi69/adaptive-learner-content-test` verbinden, Standard-Modus Prüfung, eigene Bestehensgrenze 80 %. Pilot-Lektion (`evaluation-pilot-from-de`) mit 7 von 10 richtig: **Bestanden**, Überschrift "Hauptstadt-Prüfung", Hinweis "Bewertet nach den Vorgaben dieses Sets, nicht nach deiner eigenen Bestehensgrenze", Schwelle "(bestanden ab 60%)"; **keine Sterne** und kein Sterne-Lobtext (etwa "Guter Anfang - bleib dran!"), der Punktebalken bleibt. Kontroll-Lektion (`evaluation-pilot-control-from-de`) mit 7 von 10: **Nicht bestanden** gegen die eigenen 80 %, kein Hinweis, Sterne und Lobtext wie bisher. Dieselbe Pilot-Lektion im Übungsmodus: keine Prüfungskarte, Sterne und Zusammenfassung wie bisher. Fortsetzen-Fall (#3742): Pilot-Lektion im Übungsmodus anfangen (einige Antworten), verlassen, Standard-Modus Prüfung, Lektion wieder öffnen: der Dialog sagt "Diese Runde wurde in einem anderen Modus begonnen ...", **kein "Weiter"**, nur "Neu starten"; nach Neu starten steht über der ersten Frage "Prüfung: Ob eine Antwort richtig war, siehst du erst am Ende ...", und 7 von 10 richtig ergibt **Bestanden**. Umgekehrt (Prüfung angefangen, im Übungsmodus geöffnet) ebenfalls kein "Weiter". Eine Prüfung ist eine Sitzung (#3750): Prüfung anfangen, eine Frage beantworten, verlassen, im Prüfungsmodus wieder öffnen: der Dialog sagt "Eine angefangene Prüfung lässt sich nicht fortsetzen ...", kein "Weiter"; nach Neu starten zählen nur die Antworten dieser Sitzung (alle richtig ergibt 10 von 10). Nach "Neu starten" oder "Prüfung wiederholen" lässt sich der Modus wieder wählen, bis die erste Frage beantwortet ist (#3746). In den Einstellungen steht unter der Bestehens-Grenze "Sets mit eigener Bestehensgrenze verwenden stattdessen diese." | | | |
| TC-0151 | Zeitmodus: Countdown-Balken sichtbar, Farb-Übergang | | | |
| TC-0152 | Fehler-Modus: nur Fehlerkarten (nach min. 1 Fehler) | | | |
| TC-0153 | Rückwärts: Matching-Spalten getauscht | | | |
| TC-0154 | Zufall: Karten aus verschiedenen Lektionen gemischt | | | |
| TC-0155 | Endlos: kein Session-Ende, Statistik läuft | | | |
| TC-0156 | Endlos-Abschluss („Übung beendet") | Enter (ohne Klick) löst „Zurück zum Dashboard" aus (#1864, Button auto-fokussiert) | | |
| TC-0157 | Fehler-wiederholen-Abschluss („Alle Fehler korrigiert!") | Enter (ohne Klick) löst „Zurück zur Lektion" aus (#1864); Klick auf den Button funktioniert weiterhin | | |
| TC-0158 | Lektions-Zusammenfassung ("Geschafft: ..."): mit verfügbarer nächster Lektion löst Enter (ohne Klick) die primäre Karte "Nächste Lektion -> Starten" aus - nicht eine sekundäre Karte (z. B. "Wiederholung"); Klick auf die Buttons funktioniert weiterhin (#1943) | | | |
| TC-0963 | Zeit in der Zusammenfassung (#3747): eine Lektion einige Minuten spielen, verlassen, wieder öffnen, "Neu starten" wählen und zügig zu Ende spielen: die Zusammenfassung nennt nur die Minuten dieser Runde, nicht die Summe aller Besuche. Die Statistik zählt weiter die gesamte Lernzeit | | | |
| TC-0159 | Letzte Lektion eines Sets (keine „Nächste Lektion") | Auf der Zusammenfassung passiert bei Enter nichts Falsches - kein Fehler, keine Navigation zu einer nicht vorhandenen Lektion (#1943) | | |
| TC-0160 | Fehler wiederholen bei Zuordnung (#1874): Zuordnungs-Übung mit gemischt richtigen/falschen Paaren spielen, "Fehler wiederholen" öffnen -> nur die falschen Paare erscheinen (nicht alle). Bei nur einem falschen Paar werden korrekte Paare als Distraktoren aufgefüllt (mind. 2 Paare, damit überhaupt zugeordnet werden kann) | | | |
| TC-0161 | Einstellung „Fehler wiederholen" (Settings -> Lernen) | Umschalten auf „Ganzes Set wiederholen" -> beim nächsten „Fehler wiederholen" erscheinen tatsächlich ALLE Paare; zurück auf „Nur Fehler zeigen" (Standard) -> wieder nur die falschen | | |
| TC-0162 | Regression andere Typen | Freitext/Lückentext bei „Fehler wiederholen" weiterhin nur die falschen Elemente | | |

### TS-0024 Spielmodus (#2844)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0163 | Settings -> Lernen: Sektion „Spielmodus" mit Schalter „Spielerische Lektionen" vorhanden, Standard: aus | | | |
| TC-0164 | Vorbereitung für alle Detail-Schritte in diesem Abschnitt (#2959): Einstellungen > Lernen > Spielmodus > "Details zum Spielmodus" aufklappen (Standard: eingeklappt); die Detail-Schalter sind nur bei eingeschaltetem Spielmodus bedienbar, also vorher "Spielerische Lektionen" einschalten | | | |
| TC-0165 | Lektionsstart (erster Schritt, Spielmodus aus, Hinweis nie ausgeblendet) | Banner „Spielmodus ausprobieren" mit „Einschalten" und Schließen-Knopf sichtbar | | |
| TC-0166 | "Einschalten" im Banner: Erfolgs-Toast, Banner verschwindet, der Schalter in den Einstellungen steht danach auf an | | | |
| TC-0167 | Banner schließen („Nicht mehr anzeigen") | Banner verschwindet und erscheint auch bei der nächsten Lektion nicht wieder; Spielmodus bleibt aus | | |
| TC-0168 | Spielmodus an | Lob-Phrase bei JEDER richtigen Antwort (nicht nur periodisch), Konfetti/Meilenstein-Overlays erlaubt, unabhängig von der eingestellten Feedback-Intensität | | |
| TC-0169 | Spielmodus an + reduzierte Bewegung im System | Feedback bleibt dezent (reduced motion gewinnt) | | |
| TC-0170 | Spielmodus aus | Verhalten wie bisher (Feedback-Intensität greift unverändert) | | |
| TC-0171 | Umschalten wirkt ohne Reload (Change-Event) und verhält sich in beiden Speicher-Modi identisch (localStorage) | | | |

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
| TC-0180 | Settings -> Lernen -> Spielmodus -> Details (aufgeklappt, siehe Vorbereitungsschritt #2959), Block "XP und Maskottchen": die Zeile "Maskottchen-Variante" mit fünf Mini-Figuren (Funke, Ozean, Wald, Geist, Gold) samt Hinweistext | | | |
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
| TC-0231 | Der Zurück-Knopf der Blitzrunde führt zur Set-Übersicht zurück (nicht zu einer Lektion) | | | |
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
