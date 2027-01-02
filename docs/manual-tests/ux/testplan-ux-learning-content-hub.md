# Testplan: Lernen — Content Hub, Discover, Dashboard, Diagnose & Support — PRIO 4

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 4
- **Issues**: #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4148, #4249, #4276, #4255, #4251
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

> Dieser und der nächste Abschnitt gelten für die älteren Testfälle. Beginnt ein Testfall mit „Du brauchst“,
> nennt er alles selbst, und einmal in der Vorschau genügt.

| Was | Details |
|-----|---------|
| Gerät | iPhone (iOS PWA/Standalone) + Desktop/Ubuntu |
| Version | Aktueller develop-Stand bzw. aktuelle Release |
| Inhalt | Heruntergeladene Sets mit Fortschritt, eigene Lektionen, Content-Repos |
| Speichermodi | BEIDE prüfen (API + Dexie), da die Logik modus-unabhängig ist |

## 2. Setup vor dem ersten Testfall

1. App öffnen.
2. Mindestens ein heruntergeladenes Set mit Lernfortschritt vorhanden haben.
3. Ein eigenes Content-Repo verbunden haben (falls zutreffend).

## 3. Testfälle

### TS-0065 Schrittwechsel am Telefon: Anker oben, Fusszeile unten (#3126)

> TC-0496, TC-0497 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0494 | **[MOBILE] Nach einem langen Text beginnt die Aufgabe oben ([#3126](https://github.com/astrapi69/adaptive-learner/issues/3126))**<br>Du brauchst: ein iPhone und das Set „Französisch B1 - Mittelstufe“ („Inhalte“ > „Entdecken“ > „Herunterladen“).<br>1. „Lernpfad“ öffnen, „Alle Sets“ und das Set antippen, dann die Lektion „Nachrichten und Medien“.<br>2. Jeden Text bis ganz nach unten scrollen und „Weiter“ antippen, bis „Medienbegriffe zuordnen“ kommt. Nicht wischen.<br>3. Das iPhone quer halten und wieder hochkant. | zu 2: Die Überschrift „Medienbegriffe zuordnen“ steht oben, „Prüfen“ am unteren Rand. Dazwischen ist keine leere Fläche.<br>zu 3: Nach jedem Drehen siehst du wieder den Anfang der Aufgabe und unten „Prüfen“.<br>Automatisiert: `e2e/dexie/lesson-step-reanchor.spec.ts` und `e2e/dexie/lesson-rotation.spec.ts` (beides in einem Browser am Computer).<br>Nur von Hand: Safari auf einem echten iPhone, wo der Fehler auftrat. | | |

### TS-0068 Erstanzeige: keine Sprachmischung (#2796)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0508 | App bei deutscher Oberfläche neu laden (Cache leeren): Startseite, Navigation, Installations-Hinweis, Update-Banner und Offline-Meldung sind sofort deutsch - kein englischer Text, kein roher Schlüssel wie `landing.intro` | | | |
| TC-0509 | Dasselbe im Flugmodus/offline: die Texte bleiben deutsch (die Erstanzeige braucht kein Netz) | | | |
| TC-0510 | Update-Banner: „Was ist neu?", „Release-Seite", „Später" sind lesbar beschriftet (nicht leer, ausreichender Kontrast) | | | |

### TS-0069 Auswertung am Set-Ende (#2792)

> TC-0511, TC-0512, TC-0513, TC-0514, TC-0516 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0515 | **Set ohne Fehler (#4332):** alle Lektionen eines Sets ohne Fehler beenden (kurzes Set wählen), dann auf der Abschluss-Karte „Auswertung ansehen" drücken. „Fehler insgesamt" und „Noch offen" stehen auf 0. „Fehler trainieren" ist sichtbar, aber ausgegraut und lässt sich nicht drücken; daneben steht „Zurzeit sind keine Fehler offen.". „Zurück zum Set" funktioniert. Automatisiert: `e2e/dexie/practice-action.spec.ts`; das Vorlesen des Grundes durch einen Screenreader nur von Hand | | | |

### TS-0075 Zusammenfassung: kompakte Voreinstellung, ein Bildschirm (#3124)

> TC-0553, TC-0555 bis TC-0558, TC-0931 bis TC-0933 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0554 | Am Telefon (Hochformat): alles bis zu den Weiter-Knöpfen ohne Wischen sichtbar | | | |

> Hinweis zu allen Schritten dieses Plans, die Export, Teilen, Favorit, Alle Antworten, „Warum du diese verpasst hast", Fehler ausbessern oder die Nächste-Schritte-Karten nutzen: den Abschnitt vorher in den Einstellungen einschalten oder „Ausführliche Auswertung" drücken (#3124).

### TS-0077 Ergebnis als Bild teilen (#2813)

> TC-0562, TC-0565 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0563 | **[MOBILE] Das Ergebnis als Bild auf Facebook teilen ([#2813](https://github.com/astrapi69/adaptive-learner/issues/2813))**<br>Du brauchst: ein Handy mit der Facebook-App und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Unter „Einstellungen“ > „Lernen“ > „Zusammenfassung nach Lektionen“ den Eintrag „Ergebnis teilen“ einschalten. Er ist ab Werk aus.<br>2. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ antippen und die Lektion beenden.<br>3. „Nur Bild teilen“ antippen und die Auswahl des Handys schließen, ohne etwas zu wählen.<br>4. Noch einmal „Nur Bild teilen“ antippen, Facebook wählen und den Beitrag ansehen, bevor du ihn sendest oder verwirfst. | zu 3: Es passiert nichts weiter. Im Ordner für Downloads liegt kein neues Bild.<br>zu 4: Der Beitrag enthält ein Bild mit dem Namen der Lektion, den Sternen und der Prozentzahl, nicht das allgemeine Bild der App. Alles darauf ist gut zu lesen, nichts ist abgeschnitten.<br>Automatisiert: `frontend/src/lib/share/share-image.test.ts` (nur das Bild geht an das Handy, ein Abbruch speichert nichts).<br>Nur von Hand: was Facebook daraus macht und ob das Bild gut aussieht. | | |

### TS-0079 Discover + Registry (seit v2.2.0)

> TC-0572, TC-0573, TC-0574, TC-0575, TC-0576, TC-0577, TC-0578, TC-0914, TC-1005, TC-1006, TC-1007, TC-1008 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1009 | Kurzer Set-Link in einer veralteten App (#3819): in der installierten App (Browser-Modus) mit einem älteren Stand, während ein neuerer ausgeliefert ist, einen Set-Link öffnen, den dieser Stand nicht auflöst - unter „Set nicht gefunden" erscheint „Eine neue Version ist verfügbar" mit „Aktualisieren", auch wenn das Update-Banner zuvor mit „Später" geschlossen wurde; „Aktualisieren" lädt dieselbe Adresse neu und das Set erscheint; ist die App aktuell oder das Gerät offline, erscheint der Hinweis nicht | | | |
| TC-0929 | **Ein Set als eigenes GitHub-Repository teilen ([#3403](https://github.com/astrapi69/adaptive-learner/issues/3403))**<br>Du brauchst: ein GitHub-Konto, einen GitHub-Token mit der Berechtigung `repo` und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv). Das Repository wird bei GitHub neu angelegt, lösche es danach dort wieder.<br>1. Unter „Einstellungen“ > „Integrationen“ den Token eintragen, „Testen“ und „Speichern“ drücken.<br>2. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und die Datei importieren.<br>3. Bei dem Set „Als Repository teilen“ drücken, `DEIN-NAME/test-zahlen` eintragen, „Öffentlich“ wählen und „Exportieren“ drücken.<br>4. In einem neuen privaten Fenster die App einrichten, unter „Einstellungen“ > „Daten“ > „Quellen“ die Adresse `https://github.com/DEIN-NAME/test-zahlen` eintragen und „Repository hinzufügen“ drücken.<br>5. „Inhalte“ > „Entdecken“ öffnen, bei „Ich möchte“ „Alles“ wählen, das Set suchen und herunterladen und jede Lektion öffnen. | zu 3: „Dein Set wurde ins Repository gepusht.“<br>zu 5: Das Set ist da, und jede Lektion öffnet sich ohne Fehlermeldung.<br>Automatisiert: `frontend/src/lib/content/repo-export.test.ts` (der Aufbau des Repositorys).<br>Nur von Hand: der ganze Weg über das echte GitHub. | | |

### TS-0147 Tabelle importieren (#4251)

> TC-1070, TC-1071 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1062 | **Tabelle aus Excel, LibreOffice oder Google Sheets einfügen ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: ein Tabellenprogramm und die Dateien [`wohnen.csv`](../../../e2e/fixtures/import-table/wohnen.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) und [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png).<br>1. `wohnen.csv` im Tabellenprogramm öffnen. LibreOffice fragt nach dem Trennzeichen: „Semikolon“ ankreuzen. In Google Sheets: „Datei“ > „Importieren“ > „Hochladen“.<br>2. Alle gefüllten Zellen samt der ersten Zeile markieren und kopieren (Strg+C, am Mac Cmd+C).<br>3. In der App „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, in das Feld „Tabelle einfügen“ klicken und einfügen (Strg+V, am Mac Cmd+V).<br>4. Bei „Wähle die Bilddateien, die in der Tabelle stehen“ beide Bilder wählen.<br>5. Bei „Titel der Lektion“ `Wohnen` eintragen. „Gelernte Sprache“ steht auf „English“, „Deine Sprache“ auf „German“. „Importieren“ drücken.<br>6. Unter „Meine Lektionen“ bei „Wohnen“ auf „Spielen“ drücken und bis zum Ende spielen. Falsche Antworten sind erlaubt. | zu 3: Der Haken bei „Die erste Zeile enthält die Spaltennamen“ sitzt. Jede Spalte ist richtig zugeordnet: Bild zu „Bild (Dateiname)“, Rückseite zu „Rückseite (deine Sprache)“, Vorderseite zu „Vorderseite (gelernt)“, dazu „Beispielsatz“ und „Notizen“. Darunter stehen „Karten: 5 · Lektionen: 1“ und „Bilder ohne Datei: 2“.<br>zu 4: Der Hinweis „Bilder ohne Datei“ ist weg.<br>zu 5: Die Meldung „Tabelle importiert. Die Lektionen findest du unter Meine Lektionen.“ erscheint, und „Wohnen“ steht in der Liste.<br>zu 6: Nach dem Titel kommen 10 Aufgaben: 1 Zuordnung, 2 mal Übersetzen, 2 Lückentexte, 2 mal Wörter ordnen, 2 mal Bild wählen (Haus und Fenster sind zu sehen), 1 Multiple Choice. Am Ende steht „Geschafft: Wohnen“.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (der ganze Weg mit derselben Tabelle), `frontend/src/lib/content/lesson/table/table-import.test.ts` (Zuordnung der Spalten).<br>Nur von Hand: das Kopieren aus einem echten Tabellenprogramm. Der Test legt die Zellen selbst in das Feld. | | |
| TC-1063 | **CSV-Datei aus Excel unter Windows ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: die Dateien [`wohnen-windows.csv`](../../../e2e/fixtures/import-table/wohnen-windows.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) und [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png). Für Schritt 4 außerdem Excel unter Windows.<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und bei „Oder eine CSV- oder TSV-Datei wählen“ `wohnen-windows.csv` wählen.<br>2. Beide Bilder wählen wie in TC-1062 und „Importieren“ drücken.<br>3. Unter „Meine Lektionen“ bei „wohnen-windows“ auf „Spielen“ drücken, dann einmal „Weiter“.<br>4. Wer Excel unter Windows hat: eine Tabelle mit den Spalten „Vorderseite“ und „Rückseite“ und mindestens 4 Zeilen mit Umlauten als „CSV (Trennzeichen-getrennt)“ speichern und Schritt 1 bis 3 damit wiederholen, ohne Bilder. | zu 1: Die zweite Spalte heißt „Rückseite“, mit richtigem ü. Als „Titel der Lektion“ steht schon der Dateiname da: „wohnen-windows“.<br>zu 3: Die Zuordnung zeigt „Tür“, „Küche“ und „Stühle“, ohne Fragezeichen oder falsche Zeichen.<br>zu 4: Auch hier stimmen alle Umlaute.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (Schritt 1 bis 3 mit derselben Datei).<br>Nur von Hand: Schritt 4. Die Beispieldatei ist nachgebaut, kein Excel hat sie gespeichert. | | |

### TS-0156 Anki-Stapel importieren (#4253)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1082 | **Einen Stapel aus dem eigenen Anki importieren ([#4253](https://github.com/astrapi69/adaptive-learner/issues/4253))**<br>Du brauchst: Anki auf dem Computer mit einem eigenen Stapel, dessen Karten eine Vorder- und eine Rückseite haben. Kein Anki da? Nimm das Beispielpaket [`legacy.apkg`](../../../e2e/fixtures/import-anki/legacy.apkg) und beginne bei Schritt 2.<br>1. In Anki „Datei“ > „Exportieren“ öffnen, als Format das Stapelpaket mit der Endung `.apkg` und deinen Stapel wählen, den Haken bei „Unterstütze ältere Anki-Versionen“ setzen und exportieren.<br>2. In der App „Inhalte“ > „Importieren“ > „Anki-Stapel importieren“ öffnen und die Datei wählen.<br>3. „Gelernte Sprache“ und „Deine Sprache“ passend einstellen und „Importieren“ drücken.<br>4. Unter „Meine Lektionen“ bei dem Set auf „Lektionen verwalten“ drücken und eine Lektion spielen.<br>5. Am Computer mit der Maus auf „Für die Community bereitstellen“ zeigen. | zu 2: Als „Titel der Lektion“ steht der Name des Stapels da. Darunter steht, wie viele Karten und Lektionen entstehen und was ausgelassen wird: Notizen mit einer leeren Seite, Ton, Bilder, die nicht übernommen werden konnten. Mit dem Beispielpaket: „Karten: 14 · Lektionen: 2“ und „Notizen mit Ton: 1.“<br>zu 3: „Stapel importiert. Die Lektionen findest du unter Meine Lektionen.“ Das Set steht dort mit dem Zusatz „aus Anki“.<br>zu 4: Die Übungen fragen die Karten deines Stapels ab. Lückentext-Notizen stehen in eigenen Lektionen und werden als Lückentext gefragt.<br>zu 5: Der Knopf ist grau. Der Hinweis sagt: „Ein aus Anki importiertes Set lässt sich nicht für die Community bereitstellen: Ein Stapel ist oft das Werk von jemand anderem.“<br>Automatisiert: `e2e/dexie/import-anki.spec.ts` (Schritt 2 bis 5 mit dem Beispielpaket).<br>Nur von Hand: Schritt 1. Ob die App liest, was dein Anki aus deinem Stapel schreibt, zeigt nur ein eigener Export. | | |

### TS-0148 Eigenes Set senden (#4249, #4276)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1057 | **Eigenes Set vom iPhone senden ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: ein iPhone (Safari oder die installierte App), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Importiere unter „Inhalte“ > „Importieren“ > „Tabelle importieren“ die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Liegt am Mac danach nur ein Ordner da, hat Safari sie ausgepackt: Nimm dort Chrome oder Firefox. Dann in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken, dann „Schließen“.<br>4. Auf dem iPhone noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen. | zu 1: Das Teilen-Menü des iPhones öffnet sich mit einer Datei, deren Name auf `-set.zip` endet.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (welche Datei das Teilen-Menü bekommt), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü und die Ankunft auf dem zweiten Gerät. Der Testbrowser hat kein Teilen-Menü. | | |
| TC-1066 | **Eigenes Set von Android senden ([#4276](https://github.com/astrapi69/adaptive-learner/issues/4276))**<br>Du brauchst: ein Android-Handy mit Chrome und Brave (oder Edge), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Importiere unter „Inhalte“ > „Importieren“ > „Tabelle importieren“ die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. In Chrome „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Dort in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken, dann „Schließen“.<br>4. Auf dem Handy noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen.<br>5. Die App in Brave öffnen, dort ein eigenes Set anlegen und Schritt 1 wiederholen. | zu 1: Das Teilen-Menü von Android öffnet sich mit einer Datei, deren Name auf `-set.txt` endet. Chrome gibt keine ZIP-Dateien weiter, darum die Endung `.txt`.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel, gleicher Sprache (dem Kürzel vor der Zahl der Lektionen) und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>zu 5: Dasselbe Ergebnis wie bei Schritt 1.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (Datei und Wiedereinlesen), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü in beiden Browsern und die Ankunft auf dem zweiten Gerät. | | |
| TC-1058 | **„Senden“ in einem Browser ohne Teilen-Menü ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: Firefox am Computer und ein eigenes Set unter „Meine Lektionen“. Keins da? Importiere unter „Inhalte“ > „Importieren“ > „Tabelle importieren“ die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ den Knopf „Senden“ ansehen.<br>2. Mit der Maus auf „Senden“ zeigen und zwei Sekunden warten.<br>3. „Senden“ anklicken. | zu 1: „Senden“ ist da, aber ausgegraut.<br>zu 2: Ein Hinweis erscheint: „Dieser Browser bietet kein Teilen-Menü für Dateien. Nutze stattdessen Exportieren.“<br>zu 3: Es passiert nichts.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (der Knopf ist ausgegraut, und der Mauszeiger trifft den Knopf mit dem Hinweistext).<br>Nur von Hand: ob der Hinweis beim Zeigen wirklich erscheint. Den Hinweis zeichnet der Browser, der Test sieht ihn nicht. | | |

### TS-0080 Discover Stufe 1: Facetten, Marken, Leerzustand (EXP-048, #2320-#2324)

> TC-0579, TC-0580, TC-0581, TC-0582, TC-0583, TC-0584, TC-0585, TC-0586 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`). In BEIDEN Speichermodi prüfen
> (API + Dexie); die Facetten lesen den Suchindex und sind modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0587 | **[MOBILE] „Entdecken“ in der App auf dem Home-Bildschirm ([#2322](https://github.com/astrapi69/adaptive-learner/issues/2322))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762).<br>1. In der App „Inhalte“ > „Entdecken“ öffnen, „Ich möchte“ antippen und „Alles“ wählen.<br>2. „Sprache“ antippen, dann „Zielsprache“ und dort „Französisch“ wählen.<br>3. Den Knopf „Deutsch → Französisch“ darunter antippen und bei „Deutsch“ ein anderes Paar wählen.<br>4. „Zielsprache“ auf „Alle Zielsprachen“ stellen, ganz nach unten scrollen und „Weitere anzeigen“ antippen, falls es da ist.<br>5. Den Flugmodus einschalten und nach `Französich` suchen, mit diesem Tippfehler.<br>6. Die App ganz schließen und wieder öffnen. | zu 1 bis 3: Jede Auswahl öffnet sich über der Liste, und durch Scrollen erreichst du ihren letzten Eintrag. Jeder Knopf lässt sich beim ersten Versuch antippen.<br>zu 4: Es kommen weitere Sets dazu, und du bleibst an derselben Stelle.<br>zu 5: Die Sets für Französisch erscheinen auch ohne Netz.<br>zu 6: Bei „Ich möchte“ steht noch deine letzte Wahl.<br>Automatisiert: `frontend/src/lib/content/repos/discover-index.test.ts` (Suche, Tippfehler und Filter).<br>Nur von Hand: die installierte App auf einem echten iPhone. | | |

### TS-0081 Discover Stufe 2: Einstiege, Quellen-Facette, Sprachnamen-Suche (EXP-048, #2329-#2331)

> TC-0588, TC-0589, TC-0590, TC-0591, TC-0592, TC-0593 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`). In BEIDEN Speichermodi prüfen
> (API + Dexie); die Facetten lesen den Suchindex und sind modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0594 | Telefon (schmale Breite): die Einstieg-Marke reiht sich in die EINE waagerecht scrollbare Markenzeile ein, bricht nicht um | | | |

### TS-0085 Set-Status bleibt erhalten (aktiv/zurückgestellt/abgeschlossen, beide Modi)

> TC-0617, TC-0618, TC-0619, TC-0620 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content?tab=my`) → Set-Aktionen-Menü (Drei-Punkte)
> eines heruntergeladenen Sets. In BEIDEN Speichermodi prüfen (Desktop/
> Server = API-Modus; GitHub-Pages-PWA = Dexie-Modus), da der Bug früher nur
> im API-Modus auftrat.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0621 | **[MOBILE] Ein zurückgestelltes Set bleibt zurückgestellt ([#2038](https://github.com/astrapi69/adaptive-learner/issues/2038))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762) und ein heruntergeladenes Set.<br>1. „Inhalte“ > „Meine Inhalte“ öffnen, bei dem Set das Menü mit den drei Punkten antippen und „Zurückstellen“ wählen.<br>2. Zum „Dashboard“ und wieder zurück zu „Meine Inhalte“ gehen.<br>3. Die App ganz schließen, wieder öffnen und „Meine Inhalte“ ansehen.<br>4. Bei „Status“ statt „Aktiv“ den Eintrag „Zurückgestellt“ wählen. | zu 1 bis 3: Das Set ist aus der Liste verschwunden und kommt nicht von selbst wieder.<br>zu 4: Das Set steht da.<br>Automatisiert: `frontend/src/storage/content/set-status.test.ts` (der Status bleibt nach dem Neuladen).<br>Nur von Hand: das Schließen der App auf einem echten iPhone, wo der Fehler auftrat. | | |

> Aufräum-Karten (TS-0066), „Alles wiederholen“ (TS-0070), „Weitermachen“ (TS-0086 bis
> TS-0088), Update-Schutz (TS-0089), ausgemusterte Übungen (TS-0090), Lektion
> abschließen (TS-0135) und Sets, die ihre Quelle nicht mehr anbietet (TS-0146), prüfen
> Tests vollständig: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

### TS-0091 Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur (#2161)

> TC-0667 bis TC-0675, TC-0677, TC-1076 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Dashboard (Übersicht). Hintergrund: die drei A1-Sets Japanisch, Koreanisch
> und Chinesisch wurden im Juli 2026 mit einer Umschrift-Korrektur neu
> veröffentlicht, die die Antworttexte von 172 Wiederholungs-Elementen änderte
> (66 ja / 58 ko / 48 zh). Wiederholungskarten hängen am Antworttext, also fielen
> bereits angelegte Karten für die geänderten Elemente still aus der Planung.
> Nur diese drei Sets sind betroffen; alle anderen Sets bleiben unberührt.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0676 | iOS-Standalone (PWA): gleicher Ablauf, Hinweis + beide Aktionen funktionieren. | | | |

#### TS-0092 Alte, echte Lerndaten auf dem Handy

> Alte Karten entstehen durch die normale Bedienung nicht mehr, und auf dem iPhone lassen sie sich nicht nachstellen. Dort wird darum nur geprüft, wenn echte alte Daten da sind; sonst bleibt der Fall offen und wird so vermerkt.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0678 | **[MOBILE] Alte Wiederholungskarten für Japanisch, Koreanisch oder Chinesisch**<br>Dieser Fall geht nur mit alten, echten Lerndaten. Hast du auf deinem Handy keine davon, lass ihn aus.<br>Du brauchst: ein Handy, auf dem du mit einem dieser drei Sets (A1) gelernt hast, bevor es korrigiert wurde.<br>1. Das „Dashboard“ öffnen. Steht dort kein Hinweis „Wiederholungsfortschritt für korrigierte Lektionen wiederherstellen“, ist der Fall zu Ende.<br>2. Im Hinweis „Sicherung erstellen“ antippen.<br>3. „Wiederholungskarten neu verknüpfen“ antippen. | zu 1: Der Hinweis nennt, wie viele Karten betroffen sind.<br>zu 2: „Sicherung gespeichert“ und der Name der Datei.<br>zu 3: Die App sagt, wie viele Karten neu verknüpft sind. Beim nächsten Öffnen ist der Hinweis weg.<br>Automatisiert: `frontend/src/lib/content/recovery/jkz-recovery.test.ts` (die Zuordnung alter Karten).<br>Nur von Hand: echte alte Daten auf einem Handy. | | |

### TS-0098 Social Sharing (visuell + nativ)

> TC-0723, TC-0725 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0724 | **[MOBILE] Das Ergebnis mit Text in WhatsApp teilen ([#1073](https://github.com/astrapi69/adaptive-learner/issues/1073))**<br>Du brauchst: ein Handy mit WhatsApp oder Telegram und eine beendete Lektion wie bei TC-0563, Schritt 1 und 2.<br>1. In der Zusammenfassung „Ergebnis teilen“ antippen. Bei einem guten Ergebnis heißt der Knopf „Teile dein tolles Ergebnis!“.<br>2. In der Auswahl des Handys WhatsApp oder Telegram wählen und an dich selbst senden. | zu 1: Die Auswahl des Handys öffnet sich.<br>zu 2: Das Bild mit dem Ergebnis kommt an, dazu ein Text mit dem Namen der Lektion, der Prozentzahl und der Adresse der App. Dein Name steht nirgends.<br>Automatisiert: `frontend/src/components/share/ShareResultButton.test.tsx` (was die App an das Handy übergibt).<br>Nur von Hand: was in WhatsApp oder Telegram ankommt. | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 3: Content Hub, Discover, Dashboard, Diagnose & Support, Update-Schutz, Löschen, Social Sharing).*
