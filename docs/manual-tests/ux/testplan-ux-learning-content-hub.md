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

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0494 | **[MOBILE] Nach einem langen Text beginnt die Aufgabe oben ([#3126](https://github.com/astrapi69/adaptive-learner/issues/3126))**<br>Du brauchst: ein iPhone und das Set „Französisch B1 - Mittelstufe“ („Inhalte“ > „Entdecken“ > „Herunterladen“).<br>1. „Lernpfad“ öffnen, „Alle Sets“ und das Set antippen, dann die Lektion „Nachrichten und Medien“.<br>2. Jeden Text bis ganz nach unten scrollen und „Weiter“ antippen, bis „Medienbegriffe zuordnen“ kommt. Nicht wischen.<br>3. Das iPhone quer halten und wieder hochkant. | zu 2: Die Überschrift „Medienbegriffe zuordnen“ steht oben, „Prüfen“ am unteren Rand. Dazwischen ist keine leere Fläche.<br>zu 3: Nach jedem Drehen siehst du wieder den Anfang der Aufgabe und unten „Prüfen“.<br>Automatisiert: `e2e/dexie/lesson-step-reanchor.spec.ts` und `e2e/dexie/lesson-rotation.spec.ts` (beides in einem Browser am Computer).<br>Nur von Hand: Safari auf einem echten iPhone, wo der Fehler auftrat. | | |
| TC-0496 | Dasselbe von einem kurzen auf einen langen Schritt: der Anker liegt oben, der Inhalt scrollt normal | | | |
| TC-0497 | Mit „Bewegung reduzieren" im System: der Sprung erfolgt ohne Animation, Ergebnis gleich | | | |

### TS-0066 Einstellungen > Daten: Aufräum-Karten (#2955)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0499 | Einstellungen > Daten: die Karte „Maximale Lektionsgröße" steht direkt unter „Offline-Cache"; die Karte „Pausierte Lektionen auf dem Dashboard" steht direkt über „Nicht verbundene Inhalte" (gibt es keine nicht verbundenen Inhalte, direkt über der Gefahrenzone) | | | |
| TC-0500 | Einstellungen > Lernen endet mit „Gamification"; beide Karten sind dort nicht mehr | | | |
| TC-0501 | „Schritte pro Teil" auf 15 setzen, Seite neu laden: der Wert bleibt 15; „Pausierte Lektionen ausblenden, wenn älter als" auf „60 Tage" stellen, neu laden: die Auswahl bleibt „60 Tage" | | | |
| TC-0502 | Beides im Browser-Modus wiederholen (Einstellungen > Daten > Speichermodus): gleiches Verhalten | | | |
| TC-0916 | Den Zeitraum auf „7 Tage" stellen: eine vor mehr als 7 Tagen pausierte Lektion fehlt auf der Dashboard-Karte der pausierten Lektionen, ist aber nicht aufgegeben: geöffnet, setzt sie an ihrer Position mit ihren Antworten fort (#3360; die Pause-Zeit per Gerätedatum oder Backup-Datei zurückdatieren) | | | |

### TS-0067 Position + Navigation im Set (#2793)

> TC-0505 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0503 | In einer Lektion aus einem Set steht oben „Lektion N von M" mit der richtigen Nummer | | | |
| TC-0504 | Der Pfeil nach links öffnet die VORIGE Lektion des Sets; der Pfeil nach rechts die nächste | | | |
| TC-0506 | Nach dem Sprung zeigt die Anzeige die neue Position | | | |
| TC-0507 | Bei einer Einzel-Lektion ohne Set (z. B. eigene Lektion) fehlt die Positionszeile vollständig | | | |

### TS-0068 Erstanzeige: keine Sprachmischung (#2796)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0508 | App bei deutscher Oberfläche neu laden (Cache leeren): Startseite, Navigation, Installations-Hinweis, Update-Banner und Offline-Meldung sind sofort deutsch - kein englischer Text, kein roher Schlüssel wie `landing.intro` | | | |
| TC-0509 | Dasselbe im Flugmodus/offline: die Texte bleiben deutsch (die Erstanzeige braucht kein Netz) | | | |
| TC-0510 | Update-Banner: „Was ist neu?", „Release-Seite", „Später" sind lesbar beschriftet (nicht leer, ausreichender Kontrast) | | | |

### TS-0069 Auswertung am Set-Ende (#2792)

> TC-0513 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0511 | Letzte Lektion eines Sets abschließen: auf der Abschluss-Karte steht „Auswertung ansehen" als erste Aktion, „Set ansehen" daneben | | | |
| TC-0512 | Die Auswertung zeigt vier Kennzahlen (Fehler insgesamt, gemeistert in Prozent, noch offen, Lernzeit) und darunter Fehler nach Lektion, nach Aufgabentyp und die größten Schwachstellen mit eigener falscher Antwort neben der richtigen | | | |
| TC-0514 | „Fehler trainieren" führt in die Wiederholung des Sets, „Zurück zum Set" auf die Set-Seite | | | |
| TC-0515 | **Set ohne Fehler (#4332):** alle Lektionen eines Sets ohne Fehler beenden (kurzes Set wählen), dann auf der Abschluss-Karte „Auswertung ansehen" drücken. „Fehler insgesamt" und „Noch offen" stehen auf 0. „Fehler trainieren" ist sichtbar, aber ausgegraut und lässt sich nicht drücken; daneben steht „Zurzeit sind keine Fehler offen.". „Zurück zum Set" funktioniert. Automatisiert: `e2e/dexie/practice-action.spec.ts`; das Vorlesen des Grundes durch einen Screenreader nur von Hand | | | |
| TC-0516 | Beides im Browser-Modus (ohne Server) prüfen - die Zahlen kommen dort aus der lokalen Datenbank | | | |

### TS-0070 Lernpfad-Set: „Alles wiederholen" setzt die Ergebnisse zurück (#3170)

> TC-0519 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0517 | Lernpfad öffnen, ein Set mit Ergebnissen aufklappen: in der Aktionsleiste steht „Alles wiederholen" (`set-reset-results-<id>`) neben „Fehler trainieren"; ein nie begonnenes Set zeigt den Knopf nicht | | | |
| TC-0518 | Knopf drücken: die Bestätigung „Alle Ergebnisse zurücksetzen?" nennt den Set-Titel, die Zahl der Lektionen mit Ergebnis, dass Punktzahl, Sterne und Lernzeit zurückgesetzt werden, dass die Fehler des bisherigen Durchgangs als Verlauf bleiben und dass XP und Abzeichen unverändert sind; darunter „Bisheriger Schnitt: N %" (bei einem Set ohne bewertete Lektion „Noch kein Schnitt vorhanden.") | | | |
| TC-0520 | „Zurücksetzen und neu starten": Erfolgs-Toast, Lektion 1 des Sets öffnet sich; zurück im Lernpfad steht das Set ohne Sterne und ohne Fortschritt, „Fehler trainieren" ist verschwunden (neuer Durchgang, wie bei „Erneut durcharbeiten") | | | |
| TC-0521 | Ein Set, das in „Meine Inhalte" als „Abgeschlossen" oder „Zurückgestellt" markiert war, steht nach dem Reset wieder unter „Aktiv" (Statusfilter in „Meine Inhalte"); das Dashboard führt es unter „Weitermachen" wieder als begonnenes Set, nicht als erledigt | | | |
| TC-0522 | Dashboard: XP-Stand und Abzeichen sind nach dem Reset unverändert | | | |
| TC-0523 | Beides prüfen: Desktop-App (API-Modus) und Browser-Modus ohne Server (Dexie) - der Reset schreibt in beide Speicher | | | |

### TS-0071 Set-Seite: Lektionsliste + Fortschritt (#2793 Stufen 2-3)

> TC-0530, TC-0531 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0524 | Eine Set-Seite öffnen (/content/set/<id> oder über einen geteilten Link): unter den Set-Angaben steht die Liste ALLER Lektionen mit Nummer | | | |
| TC-0525 | Rechts oben an der Liste steht „{x} von {y} Lektionen abgeschlossen" | | | |
| TC-0526 | Abgeschlossene Lektionen zeigen ein grünes Häkchen plus ihre Punktzahl; die erste unfertige trägt die Marke „Hier weitermachen" (#2935) | | | |
| TC-0527 | Ein Klick auf eine beliebige Zeile öffnet genau diese Lektion - auch eine weit zurückliegende | | | |
| TC-0528 | In einer laufenden Lektion ist der Set-Name in der Kopfzeile anklickbar und führt auf ebendiese Liste | | | |
| TC-0529 | Ohne angemeldeten Lernfortschritt erscheint die Liste trotzdem, nur ohne Markierungen | | | |

### TS-0072 Zusammenfassung: Alle Antworten mit Frage (#2807)

> TC-0535, TC-0536 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0532 | Lektion beenden, „Alle Antworten ansehen" öffnen (Abschnitt „Antworten-Übersicht" in den Einstellungen eingeschaltet oder „Ausführliche Auswertung" gedrückt, #3124): jede Zeile mit etwas zu zeigen ist aufklappbar (Titel + Punktzahl bleibt sichtbar) | | | |
| TC-0533 | Aufgeklappt steht die FRAGE über den Antworten - auch bei einer teilrichtigen Zeile wie „2 / 3", die vorher gar nichts zeigte | | | |
| TC-0534 | Bei Auswahl-/Zuordnungsaufgaben (ohne Textantwort) erscheinen Frage und richtige Antwort | | | |

### TS-0073 Zusammenfassung: Ausführliche Auswertung auf Knopfdruck (#3031)

> TC-0538, TC-0539, TC-0540, TC-0541, TC-0542 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0537 | Lektion beenden: direkt unter der Überschrift steht der Knopf „Ausführliche Auswertung" | | | |
| TC-0543 | Die Korrektur-Runde bleibt auch ausführlich zugeklappt (auf dem Telefon springt keine Tastatur auf) | | | |
| TC-0544 | Beim Umschalten bleibt der Knopf an seiner Stelle, die Seite springt nicht weg | | | |

### TS-0074 Zusammenfassung: ausführliche Auswertung wie am Set-Ende (#3124)

> TC-0545, TC-0547, TC-0549, TC-0551 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0546 | Darunter vier Kennzahlen (Fehler insgesamt, Gemeistert, Noch offen, Lernzeit), „Fehler nach Aufgabentyp" und „Größte Schwachstellen" mit der eigenen falschen Antwort durchgestrichen neben der richtigen; „Fehler nach Lektion" gibt es hier NICHT (es ist nur eine Lektion) | | | |
| TC-0548 | Die Zahlen stimmen mit der Set-Auswertung (Inhalte > Set > „Auswertung ansehen") für dieselbe Lektion überein | | | |
| TC-0550 | **Lektion ohne Fehler (#4332):** eine Lektion beenden, in der noch nie ein Fehler gemacht wurde, und alles richtig beantworten; dann „Ausführliche Auswertung" drücken. „Fehler insgesamt" und „Noch offen" stehen auf 0. „Fehler trainieren" ist sichtbar, aber ausgegraut und lässt sich nicht drücken; daneben steht „Zurzeit sind keine Fehler offen.". Gegenprobe: dieselbe Lektion wiederholen und eine Aufgabe falsch beantworten, der Knopf ist wieder aktiv. Automatisiert: `e2e/dexie/practice-action.spec.ts` (fehlerfrei), `LessonSummary.detailed.test.tsx` (offener Fehler) | | | |
| TC-0552 | Tooltip des Knopfs nennt Kennzahlen, Aufgabentypen und Schwachstellen | | | |

### TS-0075 Zusammenfassung: kompakte Voreinstellung, ein Bildschirm (#3124)

> TC-0557 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0553 | Frische Installation (oder in Einstellungen > Lernen > „Zusammenfassung nach Lektionen" nur „Ergebnis und Statistik" und „XP-Belohnung" angehakt): Lektion beenden - die Zusammenfassung zeigt Sterne, Punktzahl, Zeit, „+N XP" und direkt darunter „Nächste Lektion", „Nochmal üben" und „Zurück"; kein Favoriten-Hinweis, kein Teilen, keine Antworten-Übersicht, kein Export, kein „Warum du diese verpasst hast", keine Korrekturrunde, keine Nächste-Schritte-Karten (hatte der Lauf Fehler, steht zusätzlich nur der Knopf „Fehler korrigieren (N)" darüber, #3575) | | | |
| TC-0554 | Am Telefon (Hochformat): alles bis zu den Weiter-Knöpfen ohne Wischen sichtbar | | | |
| TC-0555 | „Ausführliche Auswertung": die Auswertung wie am Set-Ende und alle abgeschalteten Abschnitte erscheinen (Favorit, Teilen, Alle Antworten aufgeklappt, Export, „Warum du diese verpasst hast", Fehler ausbessern, Nächste Schritte); „Kompakte Auswertung" nimmt sie wieder weg | | | |
| TC-0556 | Einstellungen > Lernen > „Zusammenfassung nach Lektionen": neun Zeilen, „Warum du diese verpasst hast" steht direkt über der Zeile der Korrekturrunde; nur Ergebnis und XP sind angehakt; eine Zeile anhaken (z. B. Nächste-Schritte-Vorschläge), Lektion beenden: der Abschnitt ist dauerhaft in der kompakten Fassung | | | |
| TC-0558 | „Warum du diese verpasst hast" angehakt, aber „Erklärungen nach der Antwort" (Wiederholung) aus: der Block fehlt in der kompakten Fassung und erscheint erst in der ausführlichen Auswertung | | | |
| TC-0931 | **Fehler korrigieren aus der kompakten Fassung (#3575):** Kompakte Voreinstellung, eine Lektion mit zwei falsch beantworteten Übungen beenden: über den Weiter-Knöpfen steht „Fehler korrigieren (2)", ohne dass ein Abschnitt in den Einstellungen angehakt ist. Antippen: die Korrekturrunde öffnet sich direkt mit der ersten Übung (kein zweiter Klick auf „Jetzt ausbessern"), der Knopf verschwindet. Eine Übung richtig lösen, Seite neu laden oder die Lektion erneut abschließen: „1 von 2 korrigiert" und „Fehler korrigieren (1)". Alle korrigiert: nur noch „2 von 2 korrigiert", kein Knopf. Lektion ohne Fehler: weder Knopf noch Zeile. Am Telefon (375 px) ohne seitliches Scrollen | | | |
| TC-0932 | **Korrektur-Zusammenfassung nach der Korrektur (#3575):** Lektion mit zwei Fehlern (eine Freitext-Übung mit eigener Erklärung) beenden, „Fehler korrigieren" antippen und die Korrekturrunde abschließen, eine Übung richtig, eine falsch: unter der Runde erscheint „Deine Korrekturen" mit „Erster Versuch: x von y richtig", „1 von 2 korrigiert" und beiden Fehlern; der korrigierte trägt „Korrigiert", der offene „Noch offen" mit der eigenen falschen Antwort, der richtigen Antwort und der Erklärung der Übung. Danach „Alle Übungen erneut" bis zum Ende: unter „Zurück zur Lektion" steht dieselbe Zusammenfassung mit dem neuen Stand. Eine Blitzrunde eines Sets zeigt am Ende nur die Punktzahl. Beides in API- und Browser-Modus, am Telefon (375 px) ohne seitliches Scrollen | | | |
| TC-0933 | **Markierungen in der ausführlichen Auswertung (#3575):** Lektion mit zwei Fehlern beenden, einen davon korrigieren (Korrekturrunde oder „Fehler wiederholen"), dann „Ausführliche Auswertung" öffnen: in der Antwortübersicht trägt jede falsch beantwortete Übung „Korrigiert" oder „Noch offen", richtig beantwortete Übungen tragen keine Markierung. In „Warum du diese verpasst hast" steht der offene Fehler mit „Noch offen", der korrigierte bleibt in der Liste mit Frage, erster Antwort, richtiger Antwort und „Korrigiert". Die kompakte Ansicht zeigt keine dieser Markierungen. Beides in API- und Browser-Modus, am Telefon (375 px) ohne seitliches Scrollen | | | |

> Hinweis zu allen Schritten dieses Plans, die Export, Teilen, Favorit, Alle Antworten, „Warum du diese verpasst hast", Fehler ausbessern oder die Nächste-Schritte-Karten nutzen: den Abschnitt vorher in den Einstellungen einschalten oder „Ausführliche Auswertung" drücken (#3124).

### TS-0076 Lektion verlassen führt zum Set (#2811)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0559 | In einer Set-Lektion pausieren und verlassen: die App landet auf der SET-Seite mit der Lektionsliste, nicht auf „Meine Inhalte" | | | |
| TC-0560 | Nach der Zusammenfassung „Verlassen": ebenfalls die Set-Seite - die gerade beendete Lektion ist dort als abgeschlossen markiert | | | |
| TC-0561 | Eine Lektion ohne Set (eigene Lektion, Einzelimport) landet weiterhin auf „Meine Inhalte" | | | |

### TS-0077 Ergebnis als Bild teilen (#2813)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0562 | Nach einer Lektion neben „Teilen" den Knopf „Nur Bild teilen" drücken: die Teilen-Auswahl öffnet sich MIT der Ergebniskarte und OHNE Text/Link | | | |
| TC-0563 | **[MOBILE] Das Ergebnis als Bild auf Facebook teilen ([#2813](https://github.com/astrapi69/adaptive-learner/issues/2813))**<br>Du brauchst: ein Handy mit der Facebook-App und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. Unter „Einstellungen“ > „Lernen“ > „Zusammenfassung nach Lektionen“ den Eintrag „Ergebnis teilen“ einschalten. Er ist ab Werk aus.<br>2. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, die Datei importieren und bei dem Set „Spielen“ antippen und die Lektion beenden.<br>3. „Nur Bild teilen“ antippen und die Auswahl des Handys schließen, ohne etwas zu wählen.<br>4. Noch einmal „Nur Bild teilen“ antippen, Facebook wählen und den Beitrag ansehen, bevor du ihn sendest oder verwirfst. | zu 3: Es passiert nichts weiter. Im Ordner für Downloads liegt kein neues Bild.<br>zu 4: Der Beitrag enthält ein Bild mit dem Namen der Lektion, den Sternen und der Prozentzahl, nicht das allgemeine Bild der App. Alles darauf ist gut zu lesen, nichts ist abgeschnitten.<br>Automatisiert: `frontend/src/lib/share/share-image.test.ts` (nur das Bild geht an das Handy, ein Abbruch speichert nichts).<br>Nur von Hand: was Facebook daraus macht und ob das Bild gut aussieht. | | |
| TC-0565 | Am Desktop (ohne Teilen-Auswahl): das Bild wird heruntergeladen, Meldung „Bild gespeichert" | | | |

### TS-0078 Neuer Tab „Diagnose & Support" vereint Fehlerbericht + Sonde (#2789)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0567 | Einstellungen > Info: zwischen „Hilfe" und „Über" steht jetzt „Diagnose & Support" | | | |
| TC-0568 | Dort zuerst der Support-Abschnitt mit „Fehlerbericht erstellen" (früher unter „Über"), darunter die Diagnose-Sektion mit Entwicklermodus (früher unter „Allgemein > Oberfläche") und der Tipp-/Viewport-Sonde (früher unter „Allgemein > Diagnose") | | | |
| TC-0569 | „Über" zeigt weiterhin Version, Strang und Links, aber keinen Support-Knopf mehr | | | |
| TC-0570 | „Allgemein" zeigt weiterhin Menüposition, aber keinen Entwicklermodus-Schalter und keine Diagnose-Sektion mehr | | | |
| TC-0571 | Direkter Link `?tab=diagnostics` öffnet den Tab unmittelbar | | | |

### TS-0136 Fehlerbericht: Umgebung und Aktionsverlauf nur auf Wunsch (#3804)

> TC-0981, TC-0983 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0979 | Einstellungen > Diagnose & Support > „Fehlerbericht erstellen": „Fehlermeldung und Stacktrace" ist angekreuzt und gesperrt, „Umgebungsinformationen" und „Aktionsverlauf" sind NICHT angekreuzt; ebenso nach „Problem melden" in einem Fehler-Toast | | | |
| TC-0980 | Ohne etwas anzukreuzen: „Vorschau anzeigen" zeigt weder „## Environment" noch „## Action history", und das Issue-Formular, das „Auf GitHub öffnen" öffnet, enthält keinen der beiden Abschnitte | | | |
| TC-0982 | „Aktionsverlauf" angekreuzt: Vorschau und GitHub-Formular enthalten „## Action history"; „Umgebungsinformationen" angekreuzt: beide enthalten „## Environment" (Version, Browser, Betriebssystem, Route) | | | |

### TS-0079 Discover + Registry (seit v2.2.0)

> TC-0573, TC-0574, TC-1006, TC-1007, TC-1008, TC-0575, TC-0578 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0572 | Source-Language-Filter als sichtbarer Chip auf erster Ansicht (nicht mehr hinter „Filter" versteckt), „Alle Sprachen" persistiert über Reload (#1699/#1701) | | | |
| TC-1005 | Kurzer Set-Link für ein Set aus einem empfohlenen Repository, das noch nicht hinzugefügt ist (#3819): `/content/set/ki-einsteiger-from-de` in einem frischen Profil öffnen - die Karte zeigt Titel, Niveau, Lektionsanzahl und „Aus dem Repository KI" sowie den Hinweis, dass Starten das Repository hinzufügt; „Hinzufügen & starten" verbindet das Repository, lädt das Set und öffnet die erste Lektion; danach steht das Repository unter Einstellungen → Daten | | | |
| TC-1009 | Kurzer Set-Link in einer veralteten App (#3819): in der installierten App (Browser-Modus) mit einem älteren Stand, während ein neuerer ausgeliefert ist, einen Set-Link öffnen, den dieser Stand nicht auflöst - unter „Set nicht gefunden" erscheint „Eine neue Version ist verfügbar" mit „Aktualisieren", auch wenn das Update-Banner zuvor mit „Später" geschlossen wurde; „Aktualisieren" lädt dieselbe Adresse neu und das Set erscheint; ist die App aktuell oder das Gerät offline, erscheint der Hinweis nicht | | | |
| TC-0576 | Manifest-Fallback für eigene Repos ohne search-index.json (#2562): eigenes Repo über Settings → Daten → „Repository hinzufügen" verbinden, das NIE mit dem Engine-Generator gebaut wurde (kein search-index.json an der Wurzel) - Sets erscheinen trotzdem in Entdecken; sobald mehr als eine Quelle beiträgt, erscheint der Filter „Quelle" (vorher fehlte er bei nur einer beitragenden Quelle) | | | |
| TC-0577 | „Als Repository teilen" (#2376): ein Set mit Qualitätsmängeln (z. B. Zuordnungsübung mit doppeltem linkem Wert) wird beim ersten Klick NICHT gepusht - die Mängelliste erscheint, der Button wechselt auf „Trotzdem exportieren"; erst der zweite Klick exportiert | | | |
| TC-0914 | „Als Repository teilen" (#3222): ein Set, dessen Lektion eine Engine-Regel ohne eigene App-Formulierung verletzt (z. B. eine Multiple-Choice-Übung mit ZWEI als richtig markierten Optionen), listet den Befund mit Regel-ID (E-MC-ONE-CORRECT), JSON-Pfad und Engine-Meldung; ein Hinweis (z. B. eine ungenutzte Karte, W-CARD-UNUSED) erscheint gelb und blockiert das Teilen nicht | | | |
| TC-0929 | **Ein Set als eigenes GitHub-Repository teilen ([#3403](https://github.com/astrapi69/adaptive-learner/issues/3403))**<br>Du brauchst: ein GitHub-Konto, einen GitHub-Token mit der Berechtigung `repo` und die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv). Das Repository wird bei GitHub neu angelegt, lösche es danach dort wieder.<br>1. Unter „Einstellungen“ > „Integrationen“ den Token eintragen, „Testen“ und „Speichern“ drücken.<br>2. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und die Datei importieren.<br>3. Bei dem Set „Als Repository teilen“ drücken, `DEIN-NAME/test-zahlen` eintragen, „Öffentlich“ wählen und „Exportieren“ drücken.<br>4. In einem neuen privaten Fenster die App einrichten, unter „Einstellungen“ > „Daten“ > „Quellen“ die Adresse `https://github.com/DEIN-NAME/test-zahlen` eintragen und „Repository hinzufügen“ drücken.<br>5. „Inhalte“ > „Entdecken“ öffnen, bei „Ich möchte“ „Alles“ wählen, das Set suchen und herunterladen und jede Lektion öffnen. | zu 3: „Dein Set wurde ins Repository gepusht.“<br>zu 5: Das Set ist da, und jede Lektion öffnet sich ohne Fehlermeldung.<br>Automatisiert: `frontend/src/lib/content/repo-export.test.ts` (der Aufbau des Repositorys).<br>Nur von Hand: der ganze Weg über das echte GitHub. | | |

### TS-0147 Tabelle importieren (#4251)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1062 | **Tabelle aus Excel, LibreOffice oder Google Sheets einfügen ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: ein Tabellenprogramm und die Dateien [`wohnen.csv`](../../../e2e/fixtures/import-table/wohnen.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) und [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png).<br>1. `wohnen.csv` im Tabellenprogramm öffnen. LibreOffice fragt nach dem Trennzeichen: „Semikolon“ ankreuzen. In Google Sheets: „Datei“ > „Importieren“ > „Hochladen“.<br>2. Alle gefüllten Zellen samt der ersten Zeile markieren und kopieren (Strg+C, am Mac Cmd+C).<br>3. In der App „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen, in das Feld „Tabelle einfügen“ klicken und einfügen (Strg+V, am Mac Cmd+V).<br>4. Bei „Wähle die Bilddateien, die in der Tabelle stehen“ beide Bilder wählen.<br>5. Bei „Titel der Lektion“ `Wohnen` eintragen. „Gelernte Sprache“ steht auf „English“, „Deine Sprache“ auf „German“. „Importieren“ drücken.<br>6. Unter „Meine Lektionen“ bei „Wohnen“ auf „Spielen“ drücken und bis zum Ende spielen. Falsche Antworten sind erlaubt. | zu 3: Der Haken bei „Die erste Zeile enthält die Spaltennamen“ sitzt. Jede Spalte ist richtig zugeordnet: Bild zu „Bild (Dateiname)“, Rückseite zu „Rückseite (deine Sprache)“, Vorderseite zu „Vorderseite (gelernt)“, dazu „Beispielsatz“ und „Notizen“. Darunter stehen „Karten: 5 · Lektionen: 1“ und „Bilder ohne Datei: 2“.<br>zu 4: Der Hinweis „Bilder ohne Datei“ ist weg.<br>zu 5: Die Meldung „Tabelle importiert. Die Lektionen findest du unter Meine Lektionen.“ erscheint, und „Wohnen“ steht in der Liste.<br>zu 6: Nach dem Titel kommen 10 Aufgaben: 1 Zuordnung, 2 mal Übersetzen, 2 Lückentexte, 2 mal Wörter ordnen, 2 mal Bild wählen (Haus und Fenster sind zu sehen), 1 Multiple Choice. Am Ende steht „Geschafft: Wohnen“.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (der ganze Weg mit derselben Tabelle), `frontend/src/lib/content/lesson/table/table-import.test.ts` (Zuordnung der Spalten).<br>Nur von Hand: das Kopieren aus einem echten Tabellenprogramm. Der Test legt die Zellen selbst in das Feld. | | |
| TC-1063 | **CSV-Datei aus Excel unter Windows ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: die Dateien [`wohnen-windows.csv`](../../../e2e/fixtures/import-table/wohnen-windows.csv), [`haus.png`](../../../e2e/fixtures/import-table/haus.png) und [`fenster.png`](../../../e2e/fixtures/import-table/fenster.png). Für Schritt 4 außerdem Excel unter Windows.<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und bei „Oder eine CSV- oder TSV-Datei wählen“ `wohnen-windows.csv` wählen.<br>2. Beide Bilder wählen wie in TC-1062 und „Importieren“ drücken.<br>3. Unter „Meine Lektionen“ bei „wohnen-windows“ auf „Spielen“ drücken, dann einmal „Weiter“.<br>4. Wer Excel unter Windows hat: eine Tabelle mit den Spalten „Vorderseite“ und „Rückseite“ und mindestens 4 Zeilen mit Umlauten als „CSV (Trennzeichen-getrennt)“ speichern und Schritt 1 bis 3 damit wiederholen, ohne Bilder. | zu 1: Die zweite Spalte heißt „Rückseite“, mit richtigem ü. Als „Titel der Lektion“ steht schon der Dateiname da: „wohnen-windows“.<br>zu 3: Die Zuordnung zeigt „Tür“, „Küche“ und „Stühle“, ohne Fragezeichen oder falsche Zeichen.<br>zu 4: Auch hier stimmen alle Umlaute.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (Schritt 1 bis 3 mit derselben Datei).<br>Nur von Hand: Schritt 4. Die Beispieldatei ist nachgebaut, kein Excel hat sie gespeichert. | | |
| TC-1070 | **Tabelle mit zu wenigen, unvollständigen und doppelten Zeilen ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: die Dateien [`drei-karten.csv`](../../../e2e/fixtures/import-table/drei-karten.csv) und [`grenzen.csv`](../../../e2e/fixtures/import-table/grenzen.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und bei „Oder eine CSV- oder TSV-Datei wählen“ `drei-karten.csv` wählen.<br>2. Das Fenster mit dem X oben rechts schließen, wieder öffnen und `grenzen.csv` wählen.<br>3. „Importieren“ drücken. Unter „Meine Lektionen“ bei „grenzen“ auf „Spielen“ drücken und weiter bis „Übersetze: house“ (Schritt 3 von 10). Dort `Gebäude` eintippen und „Prüfen“ drücken. | zu 1: „Eine Lektion braucht mindestens 4 Karten.“ steht da, und „Importieren“ lässt sich nicht drücken.<br>zu 2: Darunter stehen „Karten: 4 · Lektionen: 1“, „Ausgelassene Zeilen: 1“ (bei window fehlt die Übersetzung) und „Zeilen mit wiederholter Vorderseite: 1“ (house steht zweimal in der Tabelle).<br>zu 3: „Richtig!“ Für house gelten beide Übersetzungen, Haus und Gebäude.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (mit denselben Dateien), `frontend/src/lib/content/lesson/table/table-import.test.ts` (die Zählung).<br>Nur von Hand: nichts, eine Stichprobe genügt. | | |
| TC-1071 | **Lange Tabelle wird zu mehreren Lektionen ([#4251](https://github.com/astrapi69/adaptive-learner/issues/4251))**<br>Du brauchst: die Datei [`zahlen-1-bis-25.csv`](../../../e2e/fixtures/import-table/zahlen-1-bis-25.csv).<br>1. „Inhalte“ > „Importieren“ > „Tabelle importieren“ öffnen und bei „Oder eine CSV- oder TSV-Datei wählen“ die Datei wählen.<br>2. „Importieren“ drücken.<br>3. Unter „Meine Lektionen“ bei „zahlen-1-bis-25“ auf „Lektionen verwalten“ drücken.<br>4. Die Seite neu laden und noch einmal nachsehen.<br>5. Schritt 1 und 2 wiederholen. | zu 1: „Karten: 25 · Lektionen: 3“.<br>zu 2: „zahlen-1-bis-25“ steht unter „Meine Lektionen“, mit „3 Lektionen“.<br>zu 3 und 4: Drei Lektionen in dieser Reihenfolge: „zahlen-1-bis-25 - Teil 1“, „zahlen-1-bis-25 - Teil 2“, „zahlen-1-bis-25 - Teil 3“.<br>zu 5: Ein zweiter Eintrag „zahlen-1-bis-25“ kommt dazu, der erste ist noch da.<br>Automatisiert: `e2e/dexie/import-table.spec.ts` (mit derselben Datei).<br>Nur von Hand: nichts, eine Stichprobe genügt. | | |

### TS-0148 Eigenes Set senden (#4249, #4276)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1057 | **Eigenes Set vom iPhone senden ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: ein iPhone (Safari oder die installierte App), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Liegt am Mac danach nur ein Ordner da, hat Safari sie ausgepackt: Nimm dort Chrome oder Firefox. Dann in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken, dann „Schließen“.<br>4. Auf dem iPhone noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen. | zu 1: Das Teilen-Menü des iPhones öffnet sich mit einer Datei, deren Name auf `-set.zip` endet.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (welche Datei das Teilen-Menü bekommt), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü und die Ankunft auf dem zweiten Gerät. Der Testbrowser hat kein Teilen-Menü. | | |
| TC-1066 | **Eigenes Set von Android senden ([#4276](https://github.com/astrapi69/adaptive-learner/issues/4276))**<br>Du brauchst: ein Android-Handy mit Chrome und Brave (oder Edge), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. In Chrome „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Dort in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken, dann „Schließen“.<br>4. Auf dem Handy noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen.<br>5. Die App in Brave öffnen, dort ein eigenes Set anlegen und Schritt 1 wiederholen. | zu 1: Das Teilen-Menü von Android öffnet sich mit einer Datei, deren Name auf `-set.txt` endet. Chrome gibt keine ZIP-Dateien weiter, darum die Endung `.txt`.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel, gleicher Sprache (dem Kürzel vor der Zahl der Lektionen) und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>zu 5: Dasselbe Ergebnis wie bei Schritt 1.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (Datei und Wiedereinlesen), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü in beiden Browsern und die Ankunft auf dem zweiten Gerät. | | |
| TC-1058 | **„Senden“ in einem Browser ohne Teilen-Menü ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: Firefox am Computer und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ den Knopf „Senden“ ansehen.<br>2. Mit der Maus auf „Senden“ zeigen und zwei Sekunden warten.<br>3. „Senden“ anklicken. | zu 1: „Senden“ ist da, aber ausgegraut.<br>zu 2: Ein Hinweis erscheint: „Dieser Browser bietet kein Teilen-Menü für Dateien. Nutze stattdessen Exportieren.“<br>zu 3: Es passiert nichts.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (der Knopf ist ausgegraut, und der Mauszeiger trifft den Knopf mit dem Hinweistext).<br>Nur von Hand: ob der Hinweis beim Zeigen wirklich erscheint. Den Hinweis zeichnet der Browser, der Test sieht ihn nicht. | | |

### TS-0149 Statistik: Behalten bei fälliger Wiederholung (#4255)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1059 | **Behaltensquote, solange noch nichts fällig war ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: ein frisches privates Fenster und ein eigenes Set, zum Beispiel aus TC-1062.<br>1. „Fortschritt“ > „Statistik“ öffnen und die Karte „Behalten bei fälliger Wiederholung“ suchen.<br>2. Unter „Inhalte“ > „Importieren“ beim eigenen Set auf „Spielen“ drücken und bis zum Ende spielen. Dann wie in Schritt 1 nachsehen.<br>3. Unter „Inhalte“ > „Importieren“ beim selben Set noch einmal auf „Spielen“ drücken. Es öffnet sich die Auswertung vom letzten Mal: Dort auf „Erneut üben“ drücken und sofort wieder bis zum Ende spielen. Dann wieder nachsehen. | zu 1, 2 und 3: In der Karte steht jedes Mal „Noch keine Antwort auf eine fällige Wiederholung.“, darunter ein Hinweis, der mit „Näherung:“ beginnt. Ein Prozentwert steht nicht da, denn was du gerade erst geübt hast, ist noch nicht fällig.<br>Automatisiert: `e2e/dexie/retention.spec.ts` (Schritt 2), `frontend/src/pages/dashboard/RetentionCard.test.tsx` (Texte der Karte).<br>Nur von Hand: nichts, eine Stichprobe genügt. | | |
| TC-1060 | **Fällige Wiederholung beantworten: die Quote wird gemessen ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: ein Gerät, dessen Datum du verstellen darfst, ein frisches privates Fenster und das Set „Wohnen“ (TC-1062, Schritt 1 bis 5).<br>1. „Wohnen“ spielen. Bei den zwei Aufgaben „Übersetze: …“ absichtlich `x` eintippen, alles andere richtig beantworten. Die Lösungen stehen in `wohnen.csv`. Am Ende die angebotene Fehlerkorrektur auslassen.<br>2. Das private Fenster offen lassen. In den Einstellungen des Geräts die automatische Uhrzeit ausschalten und das Datum 4 Tage vorstellen. Geht das nicht: 24 Stunden warten.<br>3. In der App „Dashboard“ öffnen und die Seite neu laden. In der Karte „Zur Wiederholung“ auf „Wiederholungssitzung öffnen“ drücken.<br>4. Die erste Aufgabe richtig beantworten, „Prüfen“, „Weiter“.<br>5. Bei der zweiten zuerst auf „Tipp anzeigen“ drücken, dann richtig antworten, „Prüfen“, „Lektion abschließen“.<br>6. „Fortschritt“ > „Statistik“ öffnen.<br>7. Die Uhrzeit des Geräts wieder auf automatisch stellen. | zu 3: In der oberen Leiste steht ein oranges Zeichen mit einer 2, in der Karte „2 Element(e) zur Wiederholung“. Nur die falsch beantworteten Aufgaben kommen wieder, die richtigen nicht.<br>zu 5: „2 von 2 korrigiert (100%)“.<br>zu 6: In der Karte „Behalten bei fälliger Wiederholung“ stehen „50%“, „1 von 2 fälligen Antworten richtig, ohne Tipp“ und „… behaltene Antworten je Lernstunde“. Der Hinweis darunter beginnt jetzt mit „Gemessen:“. Die Antwort mit Tipp zählt als fällig, aber nicht als behalten.<br>Hattest du in Schritt 1 mehr Fehler, sind es mehr Aufgaben und andere Zahlen: Die zweite Zahl ist immer die Anzahl der beantworteten Aufgaben.<br>Automatisiert: `e2e/dexie/retention.spec.ts` (fällige Antworten beim Spielen einer Lektion), `frontend/src/lib/statistics/retention-log.test.ts` (Antwort mit Tipp, Wert je Lernstunde).<br>Nur von Hand: der Weg über „Wiederholungssitzung öffnen“. Dafür gibt es noch keinen Browsertest. | | |
| TC-1061 | **Lernzeit und Sicherung der gemessenen Quote ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: dasselbe wie für TC-1060.<br>1. TC-1060 bis Schritt 6 ausführen, in Schritt 4 aber vor „Prüfen“ eine Minute warten. Aus der Karte „Behalten bei fälliger Wiederholung“ alle drei Zahlen notieren. Die Uhr erst ganz am Ende wieder auf automatisch stellen.<br>2. „Einstellungen“ > „Daten“ öffnen und unter „Datensicherung“ auf „Sicherung erstellen“ drücken. Chrome und Edge fragen, wohin die Datei soll. Andere Browser legen sie in „Downloads“ ab.<br>3. Alle privaten Fenster schließen, ein neues öffnen und die App laden.<br>4. „Lernreise beginnen“ > „Aus bestehendem Backup wiederherstellen“ drücken und die Datei wählen. Ihr Name endet auf `.alb`.<br>5. „Fortschritt“ > „Statistik“ öffnen. | zu 1: Je Lernstunde stehen dort höchstens 60. Eine behaltene Antwort in einer Minute ergibt 60 je Stunde, ohne das Warten wären es mehrere Hundert.<br>zu 3: Die App ist leer und zeigt die Startseite.<br>zu 4: Das Dashboard öffnet sich mit der Meldung „Backup wiederhergestellt. Willkommen zurück!“<br>zu 5: Dieselben drei Zahlen wie in Schritt 1.<br>Automatisiert: `frontend/src/lib/statistics/retention-log.test.ts` (Lernzeit), `e2e/dexie/backup-every-table-roundtrip.spec.ts` (Sicherung im Browser), `backend/tests/test_retention_log.py` (Sicherung im Server-Modus).<br>Nur von Hand: ob die Karte nach dem Wiederherstellen dieselben Zahlen zeigt. | | |

### TS-0080 Discover Stufe 1: Facetten, Marken, Leerzustand (EXP-048, #2320-#2324)

> TC-0579, TC-0580, TC-0584, TC-0585 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`). In BEIDEN Speichermodi prüfen
> (API + Dexie); die Facetten lesen den Suchindex und sind modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0581 | „KI-geprüft"-Facette ist verschwunden; das KI-Abzeichen am Eintrag bleibt (#2321) | | | |
| TC-0582 | Aktive Einschränkungen (Niveau, Bereich, Vertrauen, Durchsicht, Suche) stehen als entfernbare Marken über der Liste; ein Klick auf das X einer Marke löst genau diese Einschränkung (#2323) | | | |
| TC-0583 | Bereichs-Namen sind übersetzt (Hundetraining, Technik, Software, Philosophie, Verkehrskunde statt roher Bezeichner) (#2320) | | | |
| TC-0586 | Telefon (schmale Breite): die Markenzeile bleibt EINE waagerecht scrollbare Zeile, bricht nicht um und frisst nicht die halbe Höhe | | | |
| TC-0587 | **[MOBILE] „Entdecken“ in der App auf dem Home-Bildschirm ([#2322](https://github.com/astrapi69/adaptive-learner/issues/2322))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762).<br>1. In der App „Inhalte“ > „Entdecken“ öffnen, „Ich möchte“ antippen und „Alles“ wählen.<br>2. „Sprache“ antippen, dann „Zielsprache“ und dort „Französisch“ wählen.<br>3. Den Knopf „Deutsch → Französisch“ darunter antippen und bei „Deutsch“ ein anderes Paar wählen.<br>4. „Zielsprache“ auf „Alle Zielsprachen“ stellen, ganz nach unten scrollen und „Weitere anzeigen“ antippen, falls es da ist.<br>5. Den Flugmodus einschalten und nach `Französich` suchen, mit diesem Tippfehler.<br>6. Die App ganz schließen und wieder öffnen. | zu 1 bis 3: Jede Auswahl öffnet sich über der Liste, und durch Scrollen erreichst du ihren letzten Eintrag. Jeder Knopf lässt sich beim ersten Versuch antippen.<br>zu 4: Es kommen weitere Sets dazu, und du bleibst an derselben Stelle.<br>zu 5: Die Sets für Französisch erscheinen auch ohne Netz.<br>zu 6: Bei „Ich möchte“ steht noch deine letzte Wahl.<br>Automatisiert: `frontend/src/lib/content/repos/discover-index.test.ts` (Suche, Tippfehler und Filter).<br>Nur von Hand: die installierte App auf einem echten iPhone. | | |

### TS-0081 Discover Stufe 2: Einstiege, Quellen-Facette, Sprachnamen-Suche (EXP-048, #2329-#2331)

> Ort: Entdecken (`/content?tab=discover`). In BEIDEN Speichermodi prüfen
> (API + Dexie); die Facetten lesen den Suchindex und sind modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0588 | Einstieg-Steuerung („Ich möchte") als erste dauerhaft sichtbare Marke; drei Vorbelegungen mit Trefferzahl: Sprache lernen / Fachgebiet / Alles (#2331) | | | |
| TC-0589 | Vorbelegung „Sprache lernen" (Standard beim ersten Besuch): nur Sprachsets; Zielsprache- und Niveau-Facette sichtbar, Bereichs-Facette ausgeblendet (#2331) | | | |
| TC-0590 | Umschalten auf „Fachgebiet": nur Wissenssets; Bereichs-Facette sichtbar, Niveau- und Zielsprache-Facette ausgeblendet; die Wahl bleibt nach einem Reload gemerkt (#2331) | | | |
| TC-0591 | „Alles" zeigt beide Populationen; Umschalten löscht die vom neuen Einstieg ausgeblendeten Einschränkungen, sodass die Liste nicht still auf null fällt (#2331) | | | |
| TC-0592 | Quellen-Facette: erscheint, sobald mehr als eine Quelle vorhanden ist; Auswahl schränkt auf diese Quelle ein, mit Trefferzahl je Quelle (#2330) | | | |
| TC-0593 | Sprachnamen-Suche: die Oberfläche auf Englisch stellen und „Spanish" eingeben findet die deutschsprachigen Spanisch-Sets (Sprachnamen der UI-Sprache sind durchsuchbar) (#2329) | | | |
| TC-0594 | Telefon (schmale Breite): die Einstieg-Marke reiht sich in die EINE waagerecht scrollbare Markenzeile ein, bricht nicht um | | | |

### TS-0082 Discover Stufe 3: schubweises Rendern (EXP-048, #2333)

> TC-0596 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`). Um über 24 Treffer zu kommen, den
> Einstieg auf "Alles" und die Quellsprache auf "Alle Sprachen" stellen. In
> BEIDEN Speichermodi prüfbar; die Logik ist modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0597 | Kein Endlos-Scrollen; nach dem letzten Schub verschwindet der Knopf | | | |
| TC-0598 | Eine Filter-, Such- oder Sortieränderung setzt auf den ersten Schub zurück | | | |
| TC-0599 | Gilt in Karten- und Listenansicht | | | |

### TS-0083 Discover Stufe 3: Tippfehler-Toleranz + Rangfolge in der Suche (EXP-048, #2336)

> TC-0601, TC-0604 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`), Suchfeld. Schwelle bewusst
> überschritten: das Merkmal war laut Exploration erst ab etwa 200 Sets
> vorgesehen (aktuell rund 46) und wird auf ausdrückliche Nutzer-Entscheidung
> schon jetzt gebaut. In BEIDEN Speichermodi prüfbar; die Logik ist
> modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0602 | Zwei oder mehr Tippfehler im selben Wort finden das Set NICHT (die Toleranz bleibt eng) | | | |
| TC-0603 | Sehr kurze Suchwörter (unter 4 Zeichen) bleiben exakt; ein 3-Zeichen-Tippfehler findet nichts Falsches | | | |
| TC-0605 | Exakte Treffer stehen über reinen Tippfehler-Treffern, wenn nach „Relevanz" sortiert wird | | | |

### TS-0084 Discover Stufe 3: Sprachpaar-Auswahl (alternativer Einstieg, aufklappbar) (EXP-048, #2337, #2359)

> TC-0610, TC-0612 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Entdecken (`/content?tab=discover`), Bereich "Sprachpaare" über der
> Trefferliste. Schwelle bewusst überschritten: laut Exploration erst ab etwa 30
> belegten Paaren vorgesehen (aktuell 14) und auf ausdrückliche
> Nutzer-Entscheidung schon jetzt gebaut. Sichtbar im Einstieg "Sprache lernen"
> und "Alles", sobald mehr als ein Sprachpaar belegt ist. In BEIDEN
> Speichermodi prüfbar; die Logik ist modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0607 | Über der Liste steht EIN aufklappbarer Knopf, standardmäßig ZU; ohne Auswahl trägt er „Sprachpaar wählen (N)" mit der Paarzahl (#2359) | | | |
| TC-0608 | Aufklappen (Klick/Tippen auf den Knopf) zeigt die belegten Paare, nach QUELLSPRACHE gruppiert (Überschrift je Quellsprache, darunter die Ziele mit Trefferzahl, das meistbelegte zuerst); erneutes Tippen klappt zu (#2359) | | | |
| TC-0609 | Ein Tippen auf ein Ziel setzt Quell- UND Zielsprache zugleich und schaltet auf den Einstieg „Sprache lernen"; die Liste zeigt danach nur noch die Sets dieses Paars (#2337) | | | |
| TC-0611 | Ein Paar in einer ANDEREN Erklärsprache (z. B. Gruppe „Englisch", Ziel „Spanisch") springt auch dorthin; die Quellsprache bleibt danach frei änderbar (#2337) | | | |
| TC-0613 | Fahnen-Icons: vor jedem Sprachnamen steht ein Flaggen-Emoji - in den Gruppen-Überschriften und Ziel-Knöpfen der Paar-Auswahl UND in den Quell-/Zielsprache-Menüs; der Sprachname bleibt daneben stehen, sodass auf Plattformen ohne Flaggen-Emoji (z. B. Windows) weiter der Name lesbar ist (#2359). Hinweis: eine Sprache ist kein Land, die Zuordnung ist eine bewusste Konvention (Englisch -> UK, Portugiesisch -> Portugal) | | | |
| TC-0614 | Tastatur: der Knopf ist mit Tab erreichbar und mit Enter/Leertaste auf- und zuklappbar; im aufgeklappten Zustand sind die Ziel-Knöpfe per Tab erreichbar (#2359) | | | |
| TC-0615 | Telefon (schmale Breite): eingeklappt kostet die Auswahl EINE Zeile; aufgeklappt bleibt der Inhalt scrollbar und frisst nicht die halbe Höhe (#2359) | | | |

### TS-0085 Set-Status bleibt erhalten (aktiv/zurückgestellt/abgeschlossen, beide Modi)

> Ort: Meine Inhalte (`/content?tab=my`) → Set-Aktionen-Menü (Drei-Punkte)
> eines heruntergeladenen Sets. In BEIDEN Speichermodi prüfen (Desktop/
> Server = API-Modus; GitHub-Pages-PWA = Dexie-Modus), da der Bug früher nur
> im API-Modus auftrat.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0617 | Set auf **Zurückgestellt** setzen → in eine andere Maske wechseln (z. B. Dashboard) → zurück zu Meine Inhalte → Status ist WEITERHIN „Zurückgestellt" (nicht wieder „Aktiv") | | | |
| TC-0618 | Rueckweg prüfen: einmal über das Menü/Navigation, einmal über den Browser-Zurück-Button | | | |
| TC-0619 | Alle Übergänge testen: aktiv → zurückgestellt → abgeschlossen → wieder aktiv; jeder bleibt nach einem Maskenwechsel erhalten | | | |
| TC-0620 | Zweite Stufe (echter Persistenz-Beweis): App komplett schliessen und neu öffnen → zurückgestellter Status ist noch da | | | |
| TC-0621 | **[MOBILE] Ein zurückgestelltes Set bleibt zurückgestellt ([#2038](https://github.com/astrapi69/adaptive-learner/issues/2038))**<br>Du brauchst: ein iPhone mit der App auf dem Home-Bildschirm (TC-0762) und ein heruntergeladenes Set.<br>1. „Inhalte“ > „Meine Inhalte“ öffnen, bei dem Set das Menü mit den drei Punkten antippen und „Zurückstellen“ wählen.<br>2. Zum „Dashboard“ und wieder zurück zu „Meine Inhalte“ gehen.<br>3. Die App ganz schließen, wieder öffnen und „Meine Inhalte“ ansehen.<br>4. Bei „Status“ statt „Aktiv“ den Eintrag „Zurückgestellt“ wählen. | zu 1 bis 3: Das Set ist aus der Liste verschwunden und kommt nicht von selbst wieder.<br>zu 4: Das Set steht da.<br>Automatisiert: `frontend/src/storage/content/set-status.test.ts` (der Status bleibt nach dem Neuladen).<br>Nur von Hand: das Schließen der App auf einem echten iPhone, wo der Fehler auftrat. | | |

### TS-0086 Weitermachen-Vorschlag: Rangfolge und sichtbarer Set-Abschluss (#2123, #3020)

> TC-0624, TC-0625, TC-0626, TC-0627, TC-0628, TC-0629, TC-0630 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Dashboard → Übersicht, oberster Block "Weitermachen" / "Continue
> Learning". In BEIDEN Speichermodi prüfen (API + Dexie), die Logik ist
> modus-unabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0622 | Ein Set komplett durchspielen (alle Lektionen abschliessen) ODER über das Set-Aktionen-Menü auf „Abgeschlossen" setzen, KEINE fälligen Wiederholungskarten → die Zeile trägt sichtbar das Abschluss-Tag „Set abgeschlossen" (Häkchen-Symbol, Sterne der letzten Lektion) und verschwindet NICHT stillschweigend | | | |
| TC-0623 | Klick auf die abgeschlossene Zeile → führt zurück in die zuletzt bearbeitete Lektion des Sets (Nachschlagen bleibt möglich) | | | |

### TS-0087 Weitermachen: jede Zeile per X ausblendbar (#3023)

> TC-0635 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Dashboard → Übersicht, Block "Weitermachen". In BEIDEN Speichermodi
> prüfen (API + Dexie), die Ablage ist modus-unabhängig (localStorage +
> Dexie-userData-Spiegel).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0631 | Jede Zeile trägt rechts ein X - unabhängig vom Modus: Fortsetzen, Nächste Lektion, fällige Wiederholung, abgeschlossenes Set | | | |
| TC-0632 | Klick auf das X: die Zeile verschwindet sofort, eine kurze Meldung sagt, dass sie wiederkommt, sobald weitergelernt wird | | | |
| TC-0633 | Neu laden: die Zeile bleibt weg (die Entscheidung ist gespeichert) | | | |
| TC-0634 | Nichts wurde gelöscht: das Set steht unverändert in „Meine Inhalte", der Lernfortschritt der Lektion ist erhalten, die Wiederholungskarten sind unverändert (Anzahl in der Wiederholungs-Kachel prüfen) | | | |
| TC-0636 | Alle Zeilen ausblenden → ehrlicher Leerzustand („Starte deine erste Lektion"), kein leerer Block ohne Erklärung | | | |
| TC-0637 | Backup-Runde: Export → Daten löschen → Import → die ausgeblendeten Zeilen sind weiterhin ausgeblendet (der Zustand reist im .alb mit) | | | |
| TC-0638 | Telefon: das X ist ohne Zielverfehlung antippbar und löst NICHT den Zeilen-Link aus (44 px Trefferfläche) | | | |

### TS-0088 Weitermachen: Schrittzähler nennt den Wiedereinstieg (#3076)

> TC-0640 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Dashboard → Übersicht, Block "Weitermachen", Zeile "Fortsetzen". Vorher
> zählte "Aufgabe 1/8" die bewerteten Übungen; die Wiederaufnahme landete auf
> einem anderen Schritt.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0639 | Eine Lektion mit acht Schritten öffnen, die erste Übung beantworten, dann zwei Theorieschritte weiter (Schritt 4), über das Menü verlassen | | | |
| TC-0641 | Klick auf „Fortsetzen" → Resume-Dialog → „Fortsetzen" landet auf genau dem Schritt, den die Zeile nennt | | | |

### TS-0135 Lektion abschließen ohne Knopf (#3792)

> TC-0973, TC-0974, TC-0977 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Lektion, Zusammenfassung; danach Set-Ansicht und Dashboard. Vorher schloss
> nur der Knopf "Als abgeschlossen markieren" eine Lektion ab; wer mit "Nächste
> Lektion" weiterging, behielt sie als offen, ohne Lektions-XP.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0975 | Dashboard: die XP sind um die in der Zusammenfassung angezeigten Lektions-XP gestiegen | | | |
| TC-0976 | Bis zur Zusammenfassung spielen und über das Logo weggehen: die Lektion steht nicht unter „Weitermachen" und nicht unter den pausierten Lektionen, sie ist abgeschlossen | | | |
| TC-0978 | Ohne Lernprofil (z. B. über einen Teilen-Link) bis zur Zusammenfassung spielen: der Hinweis sagt, dass ohne Lernprofil nichts gespeichert wird | | | |

### TS-0089 Update-Schutz: kein stiller Fortschrittsverlust beim Set-Update (#2128)

> TC-0646, TC-0647, TC-0653, TC-0659 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte, ein bereits GELERNTES Set (Fortschritt + Wiederholungskarten
> vorhanden), für das ein Update verfügbar ist. In BEIDEN Speichermodi prüfen.
> Hintergrund: ein Update, das Übungs-/Karten-Identitäten ändert (z. B. eine
> Antwort-Korrektur), würde Wiederholungskarten verwaisen. Der Schutz hängt an
> einem echten Alt-gegen-neu-Vergleich, nicht an einem pauschalen Abschalten.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0643 | Vorbereitung: ein Set lernen (mind. eine Lektion, ein paar Fehler erzeugen -> Wiederholungskarten), für das eine geänderte Fassung mit GEAENDERTER Antwort/Kartenfront bereitsteht. | | | |
| TC-0644 | Manuelles Update anstossen (Button „Update" am Set): Es erscheint eine Bestätigung mit bezifferter Angabe („N Wiederholungskarten / N Lektionen würden zurückgesetzt"), NICHT ein stilles Überschreiben. | | | |
| TC-0645 | „Aktuelle Version behalten" -> nichts wird aktualisiert, Fortschritt bleibt, Set zeigt weiterhin „Update verfügbar" (sichtbar + erneut entscheidbar). | | | |
| TC-0648 | Auto-Sync (nur bei verbundenem Nutzer-Repo, 24h): ein identitaets-aenderndes Update wird im Hintergrund NICHT still angewendet; das Set bleibt auf der bisherigen Fassung und zeigt „Update verfügbar" (kein Hintergrund-Dialog, kein Datenverlust). | | | |
| TC-0649 | iOS-Standalone (PWA): gleicher manueller Ablauf, Bestätigung erscheint. | | | |
| TC-0650 | Übernahme-Vorschlag (#2308): Im Bestätigungsdialog erscheint zusätzlich eine Liste „alt -> neu" der Wiederholungen, die übernommen werden könnten, plus ein Haken „Gelernten Fortschritt übernehmen" (standardmäßig gesetzt, WEIL die Paare darüber sichtbar sind). | | | |
| TC-0651 | Mit gesetztem Haken bestätigen: Nach dem Update sind Fehlerzähler, Serie und Beherrschungs-Status an der KORRIGIERTEN Antwort vorhanden (die Wiederholung startet nicht bei null). Toast nennt die Anzahl. | | | |
| TC-0652 | Haken ENTFERNEN und bestätigen: Update läuft, es wird NICHTS übernommen (Verhalten wie vor #2308). Der Haken ist die Entscheidung, nicht Deko. | | | |
| TC-0654 | AUTH-05: Übungskennung selbst geändert (nicht nur die Antwort) - z. B. eine Übung ohne `stable_id` wird beim Update umbenannt (Slug-Wechsel). Die Zählung im Haken „Gelernten Fortschritt übernehmen" schließt diesen Fall mit ein (kombinierte Zahl aus Übungs- und Element-Ebene); die lesbare Vorschauliste zeigt weiterhin nur Antworttext-Paare, keine rohen Übungs-Slugs. Nach Bestätigen mit Haken: die Wiederholkarte bleibt unter der NEUEN Übungskennung erhalten, kein Neustart bei null. | | | |
| TC-0655 | Auto-Sync (24h, verbundenes Nutzer-Repo): Es wird WEDER aktualisiert NOCH etwas übernommen. Die Zuordnung darf nur im manuellen Dialog entstehen. | | | |
| TC-0656 | Zweimal hintereinander bestätigen (Update erneut anstossen): keine doppelte Übernahme, keine Fehlermeldung (idempotent). | | | |
| TC-0658 | iOS-Standalone (PWA): Dialog samt Paar-Liste und Haken ist vollständig lesbar und bedienbar (Liste läuft nicht aus dem Dialog, der Haken ist antippbar), Übernahme funktioniert im Dexie-Modus genauso. | | | |
| TC-0660 | Erst-Prägung (engine#91, Element-Ebene): Set, dessen Paare/Lücken/Optionen erstmals eine stable_id erhalten, Inhalt sonst unverändert oder im selben Update mitkorrigiert. Der Übergang wird wie eine normale, sicher zuordenbare Korrektur behandelt, nicht als „nicht zuordenbar" gemeldet. Fortschritt bleibt bei bestätigter Übernahme erhalten. | | | |

### TS-0090 Ausmusterung: archivierter Fortschritt bei retired_ids (#2188)

> TC-0665 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Inhalte-Seite, Set mit Lernfortschritt, dessen Update im Set-Manifest
> `retired_ids` deklariert (Autor hat Übungen bewusst ausgemustert). In BEIDEN
> Speichermodi prüfen. Hintergrund: eine erklärte Ausmusterung ist kein
> Versehen - der zugehörige Fortschritt wird ARCHIVIERT (nicht gelöscht, nicht
> verwaist), verlässt Wiederholungsplanung und Fälligkeitszahlen, und der
> Nutzer erfährt es einmal, mit Zahl.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0661 | Update eines Sets mit deklarierten Ausmusterungen anwenden (manuell oder Sync): Es erscheint EIN Hinweis-Toast mit der Anzahl („N Übungen wurden vom Autor ausgemustert; der zugehörige Lernfortschritt ist archiviert."). | | | |
| TC-0662 | Nur-Ausmusterungs-Update (keine sonstigen Identitäts-Änderungen): KEIN Warndialog (#2128) - die Ausmusterung ist erklärt, nicht brechend; das Update läuft durch, nur der Hinweis-Toast erscheint. | | | |
| TC-0663 | Nach dem Update: die ausgemusterten Elemente erscheinen NICHT mehr in der Wiederholungs-Warteschlange und zählen NICHT mehr in die „N fällig"-Zahl. | | | |
| TC-0664 | Update erneut anstoßen: kein zweiter Toast, keine Doppel-Archivierung (idempotent; Zahl wäre 0, kein Hinweis). | | | |

### TS-0146 Set, das seine Quelle nicht mehr anbietet (#4148)

> TC-1044, TC-1046, TC-1047 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Inhalte-Seite, ein heruntergeladenes Set mit Lernfortschritt, das seine
> Quelle aus ihrem Manifest entfernt hat (zum Beispiel ein eigenes Test-Repo,
> aus dessen `manifest.yaml` ein Set gestrichen wurde). In BEIDEN Speichermodi
> prüfen. Hintergrund: Entscheidung des Owners vom 2026-12-23 - das Set bleibt
> spielbar, wo es ist, nichts wird archiviert, der Nutzer erfährt es einmal.
> Es zählt nur eine Quelle, die geantwortet hat.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1045 | Das Set steht weiter in der Liste, lässt sich öffnen und spielen; sein Lernfortschritt und seine Wiederholungskarten sind unverändert da. | | | |
| TC-1048 | Datensicherung exportieren, Daten löschen, Sicherung importieren: das Set ist wieder da, mit Lektionen und Fortschritt; der Hinweis kommt nicht erneut. | | | |
| TC-1049 | Sprache prüfen: der Hinweis erscheint in der App-Sprache (de/ja/el stichprobenartig). | | | |

### TS-0091 Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur (#2161)

> TC-0671, TC-0677 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Dashboard (Übersicht). Hintergrund: die drei A1-Sets Japanisch, Koreanisch
> und Chinesisch wurden im Juli 2026 mit einer Umschrift-Korrektur neu
> veröffentlicht, die die Antworttexte von 172 Wiederholungs-Elementen änderte
> (66 ja / 58 ko / 48 zh). Wiederholungskarten hängen am Antworttext, also fielen
> bereits angelegte Karten für die geänderten Elemente still aus der Planung.
> In BEIDEN Speichermodi prüfen. Nur diese drei Sets sind betroffen; alle anderen
> Sets bleiben unberührt.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0666 | Vorbereitung: eines der Sets (ja/ko/zh A1) in der ALTEN Fassung lernen und ein paar Wiederholungskarten erzeugen, dann auf die korrigierte Fassung bringen (bzw. Testdaten mit den alten Antwort-Keys). | | | |
| TC-0667 | Der Hinweis erscheint auf dem Dashboard NUR, wenn tatsächlich betroffene Karten in den eigenen Daten liegen. Kein Hinweis, wenn nichts betroffen ist. | | | |
| TC-0668 | Der Hinweis nennt je betroffenem Set die Anzahl betroffener Karten und bietet „Sicherung erstellen" an (empfohlen, nicht erzwungen). | | | |
| TC-0669 | „Sicherung erstellen" -> es wird dieselbe .alb-Datei wie unter Settings → Daten erzeugt (Toast mit Dateiname). | | | |
| TC-0670 | „Wiederholungskarten neu verknuepfen" -> beziffertes Ergebnis („N neu verknuepft, N bereits korrekt"). Danach verschwindet der Hinweis für dieses Set (kein erneutes Nachfragen). | | | |
| TC-0672 | Teil-Wiederherstellung: falls ein Set nach der Korrektur erneut geändert wurde, werden nicht zuordenbare Karten als Anzahl gemeldet und unverändert gelassen (nicht still verworfen). | | | |
| TC-1076 | Nach der Korrektur wurde die Lektion erneut geändert, KEINE Karte des Sets passt noch: Der Hinweis „Wiederholungskarten passen nicht mehr …" erscheint und nennt die Anzahl. „Verstanden" antippen und die App neu laden. | Der Hinweis bleibt weg; er kommt erst wieder, wenn weitere Karten betroffen sind. „Set neu beginnen" bleibt möglich. | | |
| TC-0673 | „Set neu beginnen" -> Inline-Rückfrage, erst nach Bestätigung werden Fortschritt + Wiederholungskarten dieses Sets entfernt; danach ist der Hinweis für das Set weg. | | | |
| TC-0674 | Kein Doppel-Mapping / keine verwaisten Zeilen: nach dem Neu-Verknuepfen keine Wiederholung auf einer falschen Karte, keine doppelten Karten. | | | |
| TC-0675 | Backup-Verhalten: eine VOR der Wiederherstellung erstellte Sicherung importieren -> die alten (verwaisten) Keys sind wieder da, der Hinweis erscheint erneut und lässt sich erneut anwenden. | | | |
| TC-0676 | iOS-Standalone (PWA): gleicher Ablauf, Hinweis + beide Aktionen funktionieren. | | | |

#### TS-0092 Zustand herstellen (Voraussetzung für den Test)

> Der Hinweis erscheint nur, wenn betroffene Wiederholungskarten in den eigenen Daten liegen. Der Herstell-Weg braucht Zugriff auf die Speicherinhalte (Entwicklerwerkzeuge), und der ist im iOS-Standalone-Modus NICHT gangbar: dafuer braucht es den Safari-Web-Inspector auf einem Mac, der QA-Rechner läuft unter Ubuntu. Daher die Plattformregel:
>
> - Der erzeugte Zustand wird auf dem DESKTOP hergestellt und geprüft (App im Browser, Entwicklerwerkzeuge verfügbar).
> - Auf dem TELEFON (iOS-Standalone) wird NUR geprüft, wenn echte betroffene Daten vorliegen.

**Zuerst-prüfen (zweistufig):**

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0678 | **[MOBILE] Alte Wiederholungskarten für Japanisch, Koreanisch oder Chinesisch**<br>Dieser Fall geht nur mit alten, echten Lerndaten. Hast du auf deinem Handy keine davon, lass ihn aus.<br>Du brauchst: ein Handy, auf dem du mit einem dieser drei Sets (A1) gelernt hast, bevor es korrigiert wurde.<br>1. Das „Dashboard“ öffnen. Steht dort kein Hinweis „Wiederholungsfortschritt für korrigierte Lektionen wiederherstellen“, ist der Fall zu Ende.<br>2. Im Hinweis „Sicherung erstellen“ antippen.<br>3. „Wiederholungskarten neu verknüpfen“ antippen. | zu 1: Der Hinweis nennt, wie viele Karten betroffen sind.<br>zu 2: „Sicherung gespeichert“ und der Name der Datei.<br>zu 3: Die App sagt, wie viele Karten neu verknüpft sind. Beim nächsten Öffnen ist der Hinweis weg.<br>Automatisiert: `frontend/src/lib/content/recovery/jkz-recovery.test.ts` (die Zuordnung alter Karten).<br>Nur von Hand: echte alte Daten auf einem Handy. | | |
| TC-0679 | Erscheint auf dem Telefon kein Hinweis, wandert die Prüfung auf den DESKTOP; dort den Zustand herstellen. Ein verwaister Eintrag entsteht nicht mehr über die normale Bedienung (die korrigierte Fassung erzeugt bereits den neuen Key), daher braucht dieser Schritt Entwicklerwerkzeuge (so gekennzeichnet): | | | |
| TC-0680 | Sicherung ziehen (Settings -> Daten -> Sicherung erstellen), damit der Ausgangszustand wiederherstellbar ist. | | | |
| TC-0681 | Japanisch A1, Lektion „01-begruessungen", die Zuordnungs-Übung (ex-match-begruessung) einmal lernen und bei „こんにちは" absichtlich falsch antworten -> es entsteht eine Wiederholungskarte auf dem NEUEN Key „こんにちは (konnichiwa)". | | | |
| TC-0682 | [Entwicklerwerkzeuge] Den Key dieser Karte auf die alte Form „こんにちは" zuruecksetzen (macht sie verwaist): - Server-Modus (SQLite unter ~/.local/share/adaptive_learner/adaptive_learner.db), eine Zeile: `UPDATE element_errors SET element_key='こんにちは' WHERE set_id='ja-a1-from-de' AND lesson_id='01-begruessungen.json' AND exercise_id='ex-match-begruessung' AND element_key='こんにちは (konnichiwa)';` - Dexie-Modus (Browser-DevTools -> Application -> IndexedDB -> elementErrors): die neue Zeile löschen und neu anlegen; im Feld `element_key` und im Schlüssel `id` jeweils nur das Key-Segment „こんにちは (konnichiwa)" durch „こんにちは" ersetzen (alle anderen Segmente inkl. direction unverändert lassen). | | | |
| TC-0683 | Dashboard neu laden -> der Hinweis erscheint (1 betroffene Karte, Japanisch A1). | | | |

**Weg zurück (Test wiederholbar, keine Spuren):**

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0684 | Nach dem Test die in Schritt 1 gezogene Sicherung importieren (Settings -> Daten -> Import) -> exakter Ausgangszustand, keine Spuren. | | | |
| TC-0685 | [Entwicklerwerkzeuge] Alternativ das UPDATE umkehren (Server) bzw. die Testzeile wieder auf den neuen Key setzen (Dexie). | | | |

> Nicht abgedeckt: Wird der Zustand nur auf dem Desktop erzeugt und geprüft, bleibt das Verhalten des Hinweises im iOS-Standalone-Modus UNBELEGT (die Herstellung ist dort ohne Mac-Web-Inspector nicht möglich). Das ist ein zulässiges Ergebnis, aber ausdrücklich als offen zu vermerken, nicht stillschweigend mit dem Desktop-Ergebnis gleichzusetzen.

### TS-0093 Download-Sichtbarkeit (Dexie-Modus, #1709 / #1719 / #1731)

> TC-0686, TC-0688 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0687 | Set aus einer nicht mehr konfigurierten Quelle bleibt in Meine Inhalte sichtbar (nicht still versteckt) (#1731/#1734) | | | |

### TS-0094 Einzelne Lektion löschen (#2064)

> TC-0691, TC-0692, TC-0694 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content?tab=my`) → Meine Lektionen → ein Set mit
> MEHREREN Lektionen (z. B. nach einem Buch-Import) → "Lektionen verwalten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0689 | Vorbereitung: Buch importieren/erzeugen (mehrere Lektionen in einem Set) ODER ein mehrlektioniges eigenes Set; 1-2 Lektionen spielen (Fortschritt + Wiederholungskarten erzeugen) | | | |
| TC-0690 | „Lektionen verwalten" klappt die Einzel-Lektionsliste auf; jede Lektion hat Abspielen + Löschen | | | |
| TC-0693 | Löschen OHNE Häkchen: Lektion verschwindet aus der Liste, lesson_count sinkt, Geschwister-Lektionen bleiben unverändert; Fortschritt der gelöschten Lektion bleibt (verwaist, später aufraeumbar) | | | |
| TC-0695 | Keine Umnummerierung: die verbleibenden Lektionen behalten ihre Titel/Reihenfolge, Deep-Links auf sie funktionieren weiter | | | |
| TC-0696 | Letzte Lektion eines Sets löschen entfernt das GANZE Set aus Meine Inhalte | | | |
| TC-0697 | Dialog per Tastatur bedienbar: Löschen-Button ist fokussiert, Escape/Abbrechen schliesst | | | |
| TC-0698 | BEIDE Modi prüfen: Desktop/Server (API) UND GitHub Pages (Dexie) | | | |
| TC-0699 | Backup-Zeitpunkt: VOR dem Löschen ein Backup (.alb) erstellen → Lektion löschen → Backup importieren → die Lektion ist wieder da (korrekt: ein Backup ist eine Momentaufnahme, KEIN Bug) | | | |

### TS-0095 Mehrere Lektionen auf einmal löschen (#2065)

> TC-0703, TC-0704, TC-0705, TC-0708 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Meine Inhalte (`/content?tab=my`) → Meine Lektionen → ein Set mit
> MEHREREN Lektionen → "Lektionen verwalten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0700 | Vorbereitung: mehrlektioniges eigenes Set (z. B. Buch-Import); bei 2-3 Lektionen Fortschritt + Wiederholungskarten erzeugen | | | |
| TC-0701 | „Lektionen auswählen" schaltet einen Auswahlmodus ein: je Zeile erscheint ein Kontrollkaestchen, die Zeilenaktionen (Verschieben, Abspielen, Bearbeiten, Löschen) sind in diesem Modus ausgeblendet | | | |
| TC-0702 | „Alle auswählen" setzt alle Häkchen, nochmal geklickt hebt sie auf; „N ausgewählt" zählt korrekt mit | | | |
| TC-0706 | Löschen OHNE Häkchen: genau die ausgewählten Lektionen verschwinden in EINEM Schritt, lesson_count sinkt entsprechend, NICHT ausgewählte Geschwister-Lektionen bleiben unverändert | | | |
| TC-0707 | Reihenfolge: die verbleibenden Lektionen behalten ihre Reihenfolge (keine Umnummerierung), Deep-Links auf sie funktionieren weiter | | | |
| TC-0709 | ALLE Lektionen auswählen und löschen: der Dialog sagt VORHER, dass das GANZE Set gelöscht wird; danach ist das Set aus Meine Inhalte weg | | | |
| TC-0710 | Dialog per Tastatur bedienbar: Löschen-Button ist fokussiert, Escape/Abbrechen schliesst; Kontrollkaestchen haben ein aria-label | | | |
| TC-0711 | BEIDE Modi prüfen: Desktop/Server (API) UND GitHub Pages (Dexie) | | | |
| TC-0712 | Backup-Zeitpunkt: VOR dem Löschen ein Backup (.alb) erstellen → mehrere Lektionen löschen → Backup importieren → die Lektionen sind wieder da (korrekt: ein Backup ist eine Momentaufnahme, KEIN Bug) | | | |
| TC-0713 | iOS-Standalone (zum Homescreen hinzugefuegte PWA, Dexie-Modus): Auswahlmodus, Kontrollkaestchen und der Bestätigungsdialog sind mit dem Finger bedienbar; die Aktionsleiste bricht auf schmalem Display sauber um (kein Ueberlauf) | | | |

### TS-0096 Content-Repo trennen vs. Fortschritt löschen (#1651 / #1652)

> TC-0714, TC-0715, TC-0718 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Settings → Daten → Content-Repo-Liste → "Entfernen".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0716 | Nur trennen → dasselbe Repo wieder verbinden → Fortschritt wieder da | | | |
| TC-0717 | Trennen + löschen → wieder verbinden → Fortschritt leer | | | |

### TS-0097 Empfohlene Repositories: Buttons pro Zeile (#2558)

> TC-0719 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

> Ort: Settings → Daten → Empfohlene Repositories.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0720 | Während des Hinzufügens erscheint ein Fortschrittsanzeige (Label + Balken sobald die Sync-Phase Zahlen liefert) direkt bei der geklickten Zeile, nicht global | | | |
| TC-0721 | Zweite Empfehlung während des Ladens der ersten klicken → beide laufen unabhängig durch, keine Fehlermeldung | | | |
| TC-0722 | Nach Abschluss: Zeile verschwindet aus „Empfohlen" (jetzt in „Meine Content-Repositories"), Button-Zustand der übrigen Zeilen unverändert | | | |

### TS-0098 Social Sharing (visuell + nativ)

> TC-0723 prüft ein Test: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0724 | **[MOBILE] Das Ergebnis mit Text in WhatsApp teilen ([#1073](https://github.com/astrapi69/adaptive-learner/issues/1073))**<br>Du brauchst: ein Handy mit WhatsApp oder Telegram und eine beendete Lektion wie bei TC-0563, Schritt 1 und 2.<br>1. In der Zusammenfassung „Ergebnis teilen“ antippen. Bei einem guten Ergebnis heißt der Knopf „Teile dein tolles Ergebnis!“.<br>2. In der Auswahl des Handys WhatsApp oder Telegram wählen und an dich selbst senden. | zu 1: Die Auswahl des Handys öffnet sich.<br>zu 2: Das Bild mit dem Ergebnis kommt an, dazu ein Text mit dem Namen der Lektion, der Prozentzahl und der Adresse der App. Dein Name steht nirgends.<br>Automatisiert: `frontend/src/components/share/ShareResultButton.test.tsx` (was die App an das Handy übergibt).<br>Nur von Hand: was in WhatsApp oder Telegram ankommt. | | |
| TC-0725 | Desktop: kopiert in Zwischenablage + Toast | | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 3: Content Hub, Discover, Dashboard, Diagnose & Support, Update-Schutz, Löschen, Social Sharing).*
