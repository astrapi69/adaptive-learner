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
| TC-0494 | iPhone (Safari oder PWA): eine Lektion mit einem langen Theorie-Schritt öffnen, bis ganz nach unten scrollen, dann „Weiter" auf einen kurzen Schritt (z. B. eine Zuordnungsübung) | | | |
| TC-0495 | Ohne Wischen: der Schritt beginnt oben (Fortschrittsbalken und Aufgabe sichtbar), die Fusszeile mit Zurück/Pause/Prüfen sitzt am unteren Rand, keine leere (schwarze) untere Hälfte | | | |
| TC-0496 | Dasselbe von einem kurzen auf einen langen Schritt: der Anker liegt oben, der Inhalt scrollt normal | | | |
| TC-0497 | Mit „Bewegung reduzieren" im System: der Sprung erfolgt ohne Animation, Ergebnis gleich | | | |
| TC-0498 | Gerät während eines Schritts drehen (#1422): der Schritt wird weiterhin neu verankert | | | |

### TS-0066 Einstellungen > Daten: Aufräum-Karten (#2955)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0499 | Einstellungen > Daten: die Karte „Maximale Lektionsgröße" steht direkt unter „Offline-Cache"; die Karte „Pausierte Lektionen auf dem Dashboard" steht direkt über „Nicht verbundene Inhalte" (gibt es keine nicht verbundenen Inhalte, direkt über der Gefahrenzone) | | | |
| TC-0500 | Einstellungen > Lernen endet mit „Erinnerungen"; beide Karten sind dort nicht mehr | | | |
| TC-0501 | „Schritte pro Teil" auf 15 setzen, Seite neu laden: der Wert bleibt 15; „Pausierte Lektionen ausblenden, wenn älter als" auf „60 Tage" stellen, neu laden: die Auswahl bleibt „60 Tage" | | | |
| TC-0502 | Beides im Browser-Modus wiederholen (Einstellungen > Daten > Speichermodus): gleiches Verhalten | | | |
| TC-0916 | Den Zeitraum auf „7 Tage" stellen: eine vor mehr als 7 Tagen pausierte Lektion fehlt auf der Dashboard-Karte der pausierten Lektionen, ist aber nicht aufgegeben: geöffnet, setzt sie an ihrer Position mit ihren Antworten fort (#3360; die Pause-Zeit per Gerätedatum oder Backup-Datei zurückdatieren) | | | |

### TS-0067 Position + Navigation im Set (#2793)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0503 | In einer Lektion aus einem Set steht oben „Lektion N von M" mit der richtigen Nummer | | | |
| TC-0504 | Der Pfeil nach links öffnet die VORIGE Lektion des Sets; der Pfeil nach rechts die nächste | | | |
| TC-0505 | In der ersten Lektion fehlt der Links-Pfeil (kein toter Knopf), die Anzeige bleibt; in der letzten fehlt der Rechts-Pfeil | | | |
| TC-0506 | Nach dem Sprung zeigt die Anzeige die neue Position | | | |
| TC-0507 | Bei einer Einzel-Lektion ohne Set (z. B. eigene Lektion) fehlt die Positionszeile vollständig | | | |

### TS-0068 Erstanzeige: keine Sprachmischung (#2796)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0508 | App bei deutscher Oberfläche neu laden (Cache leeren): Startseite, Navigation, Installations-Hinweis, Update-Banner und Offline-Meldung sind sofort deutsch - kein englischer Text, kein roher Schlüssel wie `landing.intro` | | | |
| TC-0509 | Dasselbe im Flugmodus/offline: die Texte bleiben deutsch (die Erstanzeige braucht kein Netz) | | | |
| TC-0510 | Update-Banner: „Was ist neu?", „Release-Seite", „Später" sind lesbar beschriftet (nicht leer, ausreichender Kontrast) | | | |

### TS-0069 Auswertung am Set-Ende (#2792)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0511 | Letzte Lektion eines Sets abschließen: auf der Abschluss-Karte steht „Auswertung ansehen" als erste Aktion, „Set ansehen" daneben | | | |
| TC-0512 | Die Auswertung zeigt vier Kennzahlen (Fehler insgesamt, gemeistert in Prozent, noch offen, Lernzeit) und darunter Fehler nach Lektion, nach Aufgabentyp und die größten Schwachstellen mit eigener falscher Antwort neben der richtigen | | | |
| TC-0513 | Die zwei mittleren Kennzahlen folgen den Fehlern, nicht der Wiederholungs-Marke (#3166): „Noch offen" zählt die Elemente mit mindestens einem Fehler, die die Wiederholung noch nicht als gemeistert führt; „Gemeistert" ist der Anteil aller gespielten Elemente, die nie falsch waren oder ihren Fehler seither abgetragen haben. Ein Set mit 12 gespielten Elementen, 3 davon einmal falsch: „3 Fehler insgesamt", „75 % Gemeistert", „3 Noch offen" - nicht „0 %" und „12" | | | |
| TC-0514 | „Fehler trainieren" führt in die Wiederholung des Sets, „Zurück zum Set" auf die Set-Seite | | | |
| TC-0515 | **Set ohne Fehler (#4332):** alle Lektionen eines Sets ohne Fehler beenden (kurzes Set wählen), dann auf der Abschluss-Karte „Auswertung ansehen" drücken. „Fehler insgesamt" und „Noch offen" stehen auf 0. „Fehler trainieren" ist sichtbar, aber ausgegraut und lässt sich nicht drücken; daneben steht „Zurzeit sind keine Fehler offen.". „Zurück zum Set" funktioniert. Automatisiert: `e2e/dexie/practice-action.spec.ts`; das Vorlesen des Grundes durch einen Screenreader nur von Hand | | | |
| TC-0516 | Beides im Browser-Modus (ohne Server) prüfen - die Zahlen kommen dort aus der lokalen Datenbank | | | |

### TS-0070 Lernpfad-Set: „Alles wiederholen" setzt die Ergebnisse zurück (#3170)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0517 | Lernpfad öffnen, ein Set mit Ergebnissen aufklappen: in der Aktionsleiste steht „Alles wiederholen" (`set-reset-results-<id>`) neben „Fehler trainieren"; ein nie begonnenes Set zeigt den Knopf nicht | | | |
| TC-0518 | Knopf drücken: die Bestätigung „Alle Ergebnisse zurücksetzen?" nennt den Set-Titel, die Zahl der Lektionen mit Ergebnis, dass Punktzahl, Sterne und Lernzeit zurückgesetzt werden, dass die Fehler des bisherigen Durchgangs als Verlauf bleiben und dass XP und Abzeichen unverändert sind; darunter „Bisheriger Schnitt: N %" (bei einem Set ohne bewertete Lektion „Noch kein Schnitt vorhanden.") | | | |
| TC-0519 | „Abbrechen" (auch Escape): nichts ändert sich, Sterne und Fortschritt des Sets sind wie vorher | | | |
| TC-0520 | „Zurücksetzen und neu starten": Erfolgs-Toast, Lektion 1 des Sets öffnet sich; zurück im Lernpfad steht das Set ohne Sterne und ohne Fortschritt, „Fehler trainieren" ist verschwunden (neuer Durchgang, wie bei „Erneut durcharbeiten") | | | |
| TC-0521 | Ein Set, das in „Meine Inhalte" als „Abgeschlossen" oder „Zurückgestellt" markiert war, steht nach dem Reset wieder unter „Aktiv" (Statusfilter in „Meine Inhalte"); das Dashboard führt es unter „Weitermachen" wieder als begonnenes Set, nicht als erledigt | | | |
| TC-0522 | Dashboard: XP-Stand und Abzeichen sind nach dem Reset unverändert | | | |
| TC-0523 | Beides prüfen: Desktop-App (API-Modus) und Browser-Modus ohne Server (Dexie) - der Reset schreibt in beide Speicher | | | |

### TS-0071 Set-Seite: Lektionsliste + Fortschritt (#2793 Stufen 2-3)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0524 | Eine Set-Seite öffnen (/content/set/<id> oder über einen geteilten Link): unter den Set-Angaben steht die Liste ALLER Lektionen mit Nummer | | | |
| TC-0525 | Rechts oben an der Liste steht „{x} von {y} Lektionen abgeschlossen" | | | |
| TC-0526 | Abgeschlossene Lektionen zeigen ein grünes Häkchen plus ihre Punktzahl; die erste unfertige trägt die Marke „Hier weitermachen" (#2935) | | | |
| TC-0527 | Ein Klick auf eine beliebige Zeile öffnet genau diese Lektion - auch eine weit zurückliegende | | | |
| TC-0528 | In einer laufenden Lektion ist der Set-Name in der Kopfzeile anklickbar und führt auf ebendiese Liste | | | |
| TC-0529 | Ohne angemeldeten Lernfortschritt erscheint die Liste trotzdem, nur ohne Markierungen | | | |
| TC-0530 | Ein paar Lektionen eines Sets abschließen, verlassen, die Set-Seite erneut öffnen, „Lernen starten" drücken: es öffnet die erste UNFERTIGE Lektion, nicht wieder Lektion 1 (#2935) | | | |
| TC-0531 | Jede Lektion eines Sets abschließen, dann erneut „Lernen starten" drücken: es öffnet Lektion 1 (nichts mehr zum Fortsetzen) | | | |

### TS-0072 Zusammenfassung: Alle Antworten mit Frage (#2807)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0532 | Lektion beenden, „Alle Antworten ansehen" öffnen (Abschnitt „Antworten-Übersicht" in den Einstellungen eingeschaltet oder „Ausführliche Auswertung" gedrückt, #3124): jede Zeile mit etwas zu zeigen ist aufklappbar (Titel + Punktzahl bleibt sichtbar) | | | |
| TC-0533 | Aufgeklappt steht die FRAGE über den Antworten - auch bei einer teilrichtigen Zeile wie „2 / 3", die vorher gar nichts zeigte | | | |
| TC-0534 | Bei Auswahl-/Zuordnungsaufgaben (ohne Textantwort) erscheinen Frage und richtige Antwort | | | |
| TC-0535 | Bei Textantworten bleibt der farbige Wort-Vergleich, ergänzt um die eigene Antwort im Klartext | | | |
| TC-0536 | Eine vollständig richtige Zeile zeigt ihre Frage, aber keinen Fehler-Vergleich | | | |

### TS-0073 Zusammenfassung: Ausführliche Auswertung auf Knopfdruck (#3031)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0537 | Lektion beenden: direkt unter der Überschrift steht der Knopf „Ausführliche Auswertung" | | | |
| TC-0538 | In Einstellungen > Lernen > „Zusammenfassung nach Lektionen" einen eingeschalteten Abschnitt abschalten (z. B. „XP-Belohnung"), dann eine Lektion beenden: der Abschnitt fehlt - nach Druck auf „Ausführliche Auswertung" ist er da | | | |
| TC-0539 | Im ausführlichen Zustand ist „Alle Antworten ansehen" schon aufgeklappt | | | |
| TC-0540 | „Warum du diese verpasst hast" erscheint auch dann, wenn sein eigener Schalter aus ist, und zeigt mehr als fünf Fehler, sofern der Durchgang mehr hatte | | | |
| TC-0541 | Erneut drücken („Kompakte Auswertung"): alles ist wieder wie vorher, der abgeschaltete Abschnitt ist wieder verschwunden | | | |
| TC-0542 | Zurück in die Einstellungen: die abgeschalteten Abschnitte sind unverändert abgeschaltet - der Knopf speichert nichts | | | |
| TC-0543 | Die Korrektur-Runde bleibt auch ausführlich zugeklappt (auf dem Telefon springt keine Tastatur auf) | | | |
| TC-0544 | Beim Umschalten bleibt der Knopf an seiner Stelle, die Seite springt nicht weg | | | |

### TS-0074 Zusammenfassung: ausführliche Auswertung wie am Set-Ende (#3124)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0545 | Lektion mit mindestens zwei Fehlern beenden, „Ausführliche Auswertung" drücken: direkt unter dem Knopf steht „Auswertung: <Lektionstitel>" mit „Alle Fehler dieser Lektion auf einen Blick" | | | |
| TC-0546 | Darunter vier Kennzahlen (Fehler insgesamt, Gemeistert, Noch offen, Lernzeit), „Fehler nach Aufgabentyp" und „Größte Schwachstellen" mit der eigenen falschen Antwort durchgestrichen neben der richtigen; „Fehler nach Lektion" gibt es hier NICHT (es ist nur eine Lektion) | | | |
| TC-0547 | Erster Durchlauf einer Lektion, z. B. 12 Elemente, 9 richtig, 3 falsch: „3 Fehler insgesamt", „75 % Gemeistert", „3 Noch offen" - dieselben 75 % wie die Punktzahl des Durchlaufs (#3166). „Gemeistert" zählt die Elemente, die nie falsch waren oder deren Fehler die Wiederholung seither abgetragen hat, „Noch offen" die mit Fehler und ohne Meisterung; nicht „0 %" und „12" bei 3 Fehlern | | | |
| TC-0548 | Die Zahlen stimmen mit der Set-Auswertung (Inhalte > Set > „Auswertung ansehen") für dieselbe Lektion überein | | | |
| TC-0549 | „Fehler trainieren" führt in die Wiederholungs-Sitzung des Sets | | | |
| TC-0550 | **Lektion ohne Fehler (#4332):** eine Lektion beenden, in der noch nie ein Fehler gemacht wurde, und alles richtig beantworten; dann „Ausführliche Auswertung" drücken. „Fehler insgesamt" und „Noch offen" stehen auf 0. „Fehler trainieren" ist sichtbar, aber ausgegraut und lässt sich nicht drücken; daneben steht „Zurzeit sind keine Fehler offen.". Gegenprobe: dieselbe Lektion wiederholen und eine Aufgabe falsch beantworten, der Knopf ist wieder aktiv. Automatisiert: `e2e/dexie/practice-action.spec.ts` (fehlerfrei), `LessonSummary.detailed.test.tsx` (offener Fehler) | | | |
| TC-0551 | „Kompakte Auswertung": die Auswertung verschwindet wieder; die #3031-Punkte (Abschnitte, Antworten, Erklärungen) gelten weiterhin | | | |
| TC-0552 | Tooltip des Knopfs nennt Kennzahlen, Aufgabentypen und Schwachstellen | | | |

### TS-0075 Zusammenfassung: kompakte Voreinstellung, ein Bildschirm (#3124)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0553 | Frische Installation (oder in Einstellungen > Lernen > „Zusammenfassung nach Lektionen" nur „Ergebnis und Statistik" und „XP-Belohnung" angehakt): Lektion beenden - die Zusammenfassung zeigt Sterne, Punktzahl, Zeit, „+N XP" und direkt darunter „Nächste Lektion", „Nochmal üben" und „Zurück"; kein Favoriten-Hinweis, kein Teilen, keine Antworten-Übersicht, kein Export, kein „Warum du diese verpasst hast", keine Korrekturrunde, keine Nächste-Schritte-Karten (hatte der Lauf Fehler, steht zusätzlich nur der Knopf „Fehler korrigieren (N)" darüber, #3575) | | | |
| TC-0554 | Am Telefon (Hochformat): alles bis zu den Weiter-Knöpfen ohne Wischen sichtbar | | | |
| TC-0555 | „Ausführliche Auswertung": die Auswertung wie am Set-Ende und alle abgeschalteten Abschnitte erscheinen (Favorit, Teilen, Alle Antworten aufgeklappt, Export, „Warum du diese verpasst hast", Fehler ausbessern, Nächste Schritte); „Kompakte Auswertung" nimmt sie wieder weg | | | |
| TC-0556 | Einstellungen > Lernen > „Zusammenfassung nach Lektionen": neun Zeilen, „Warum du diese verpasst hast" steht direkt über der Zeile der Korrekturrunde; nur Ergebnis und XP sind angehakt; eine Zeile anhaken (z. B. Nächste-Schritte-Vorschläge), Lektion beenden: der Abschnitt ist dauerhaft in der kompakten Fassung | | | |
| TC-0557 | Bestehende Wahl bleibt: wer die Abschnitte vor diesem Stand schon einmal eingestellt hatte, sieht seine Auswahl unverändert; „Warum du diese verpasst hast" ist dort angehakt und steht direkt über der Korrekturrunde | | | |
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
| TC-0563 | In Facebook auswählen: es entsteht ein Bild-Beitrag mit der Karte (nicht das allgemeine App-Bild) | | | |
| TC-0564 | WhatsApp funktioniert weiterhin über den normalen „Teilen"-Knopf (Karte plus Text) | | | |
| TC-0565 | Am Desktop (ohne Teilen-Auswahl): das Bild wird heruntergeladen, Meldung „Bild gespeichert" | | | |
| TC-0566 | Teilen-Auswahl abbrechen: keine Datei landet still im Download-Ordner | | | |

### TS-0078 Neuer Tab „Diagnose & Support" vereint Fehlerbericht + Sonde (#2789)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0567 | Einstellungen > Info: zwischen „Hilfe" und „Über" steht jetzt „Diagnose & Support" | | | |
| TC-0568 | Dort zuerst der Support-Abschnitt mit „Fehlerbericht erstellen" (früher unter „Über"), darunter die Diagnose-Sektion mit Entwicklermodus (früher unter „Allgemein > Oberfläche") und der Tipp-/Viewport-Sonde (früher unter „Allgemein > Diagnose") | | | |
| TC-0569 | „Über" zeigt weiterhin Version, Strang und Links, aber keinen Support-Knopf mehr | | | |
| TC-0570 | „Allgemein" zeigt weiterhin Menüposition, aber keinen Entwicklermodus-Schalter und keine Diagnose-Sektion mehr | | | |
| TC-0571 | Direkter Link `?tab=diagnostics` öffnet den Tab unmittelbar | | | |

### TS-0136 Fehlerbericht: Umgebung und Aktionsverlauf nur auf Wunsch (#3804)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0979 | Einstellungen > Diagnose & Support > „Fehlerbericht erstellen": „Fehlermeldung und Stacktrace" ist angekreuzt und gesperrt, „Umgebungsinformationen" und „Aktionsverlauf" sind NICHT angekreuzt; ebenso nach „Problem melden" in einem Fehler-Toast | | | |
| TC-0980 | Ohne etwas anzukreuzen: „Vorschau anzeigen" zeigt weder „## Environment" noch „## Action history", und das Issue-Formular, das „Auf GitHub öffnen" öffnet, enthält keinen der beiden Abschnitte | | | |
| TC-0981 | „Ansehen" neben dem Aktionsverlauf zeigt die aufgezeichneten Aktionen, ohne das Kästchen anzukreuzen; der Bericht bleibt ohne Aktionsverlauf | | | |
| TC-0982 | „Aktionsverlauf" angekreuzt: Vorschau und GitHub-Formular enthalten „## Action history"; „Umgebungsinformationen" angekreuzt: beide enthalten „## Environment" (Version, Browser, Betriebssystem, Route) | | | |
| TC-0983 | „JSON herunterladen" ohne Häkchen beim Aktionsverlauf: die Datei enthält keine Ereignisse (`"events": []`); mit Häkchen enthält sie sie | | | |

### TS-0079 Discover + Registry (seit v2.2.0)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0572 | Source-Language-Filter als sichtbarer Chip auf erster Ansicht (nicht mehr hinter „Filter" versteckt), „Alle Sprachen" persistiert über Reload (#1699/#1701) | | | |
| TC-0573 | Referenz-/Demo-Sets (graded-quiz-demo) erscheinen NICHT in Discover/Meine Inhalte (#1702/#1706) | | | |
| TC-0574 | Per-Set Share-Link öffnet direkt die Set-Detailseite (#1572) | | | |
| TC-1005 | Kurzer Set-Link für ein Set aus einem empfohlenen Repository, das noch nicht hinzugefügt ist (#3819): `/content/set/ki-einsteiger-from-de` in einem frischen Profil öffnen - die Karte zeigt Titel, Niveau, Lektionsanzahl und „Aus dem Repository KI" sowie den Hinweis, dass Starten das Repository hinzufügt; „Hinzufügen & starten" verbindet das Repository, lädt das Set und öffnet die erste Lektion; danach steht das Repository unter Einstellungen → Daten | | | |
| TC-1006 | Kurzer Set-Link offline (#3819): mit dem Gerät offline einen Set-Link eines nicht hinzugefügten Repositorys öffnen, dessen Register noch nie geladen wurde - „Set nicht gefunden" erscheint mit dem Hinweis, offline zu sein; online mit einer unbekannten Kennung erscheint der Hinweis nicht | | | |
| TC-1009 | Kurzer Set-Link in einer veralteten App (#3819): in der installierten App (Browser-Modus) mit einem älteren Stand, während ein neuerer ausgeliefert ist, einen Set-Link öffnen, den dieser Stand nicht auflöst - unter „Set nicht gefunden" erscheint „Eine neue Version ist verfügbar" mit „Aktualisieren", auch wenn das Update-Banner zuvor mit „Später" geschlossen wurde; „Aktualisieren" lädt dieselbe Adresse neu und das Set erscheint; ist die App aktuell oder das Gerät offline, erscheint der Hinweis nicht | | | |
| TC-1007 | Teilen gibt den kurzen Link, wo der Empfänger ihn auflösen kann (#3819): ein offizielles Set und ein Set eines hinzugefügten empfohlenen Repositorys teilen - der Dialog zeigt `…/content/set/<id>` und den Hinweis, dass der Link gültig bleibt, solange das Set seine Kennung behält; ein Set eines eigenen, nicht empfohlenen Repositorys zeigt `…/add-repo?repo=<owner>/<repo>&set=<id>` (ohne `branch=main`) und den Hinweis zu öffentlichen Repositorys | | | |
| TC-1008 | Ein vor #3819 geteilter Link mit `url=` (`/add-repo?url=<owner>%2F<repo>&branch=main`) öffnet weiterhin den Dialog „Repository hinzufügen" mit dem richtigen Repository | | | |
| TC-0575 | Registrierten Content-Repo hinzufügen (register-a-repo #1511) | | | |
| TC-0576 | Manifest-Fallback für eigene Repos ohne search-index.json (#2562): eigenes Repo über Settings → Daten → „Repository hinzufügen" verbinden, das NIE mit dem Engine-Generator gebaut wurde (kein search-index.json an der Wurzel) - Sets erscheinen trotzdem in Entdecken; sobald mehr als eine Quelle beiträgt, erscheint der Filter „Quelle" (vorher fehlte er bei nur einer beitragenden Quelle) | | | |
| TC-0577 | „Als Repository teilen" (#2376): ein Set mit Qualitätsmängeln (z. B. Zuordnungsübung mit doppeltem linkem Wert) wird beim ersten Klick NICHT gepusht - die Mängelliste erscheint, der Button wechselt auf „Trotzdem exportieren"; erst der zweite Klick exportiert | | | |
| TC-0914 | „Als Repository teilen" (#3222): ein Set, dessen Lektion eine Engine-Regel ohne eigene App-Formulierung verletzt (z. B. eine Multiple-Choice-Übung mit ZWEI als richtig markierten Optionen), listet den Befund mit Regel-ID (E-MC-ONE-CORRECT), JSON-Pfad und Engine-Meldung; ein Hinweis (z. B. eine ungenutzte Karte, W-CARD-UNUSED) erscheint gelb und blockiert das Teilen nicht | | | |
| TC-0578 | „Als Repository teilen" (#2376): bei Lektionsdateien, deren Namen nicht in Quellreihenfolge sortieren (kapitel-1..kapitel-10), meldet der Erfolgs-Screen die Umbenennung mit NN-Präfixen; das exportierte Repo listet die Lektionen in Quellreihenfolge | | | |
| TC-0929 | **„Als Repository teilen" ergibt ein ladbares Repo (#3403):** Nach dem Export enthält das GitHub-Repo eine `manifest.yaml` mit einer `sets`-Liste (Eintrag mit `path: sets/<set-id>`), unter `sets/<set-id>/` eine eigene `manifest.yaml` mit `metadata.lessons` und die Lektionen in `sets/<set-id>/lessons/`. Dieses Repo unter Einstellungen > Daten > Quellen als Repository hinzufügen: das Set erscheint im Content-Browser, lässt sich herunterladen, und alle Lektionen öffnen sich | | | |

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
| TC-1057 | **Eigenes Set vom iPhone senden ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: ein iPhone (Safari oder die installierte App), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Liegt am Mac danach nur ein Ordner da, hat Safari sie ausgepackt: Nimm dort Chrome oder Firefox. Dann in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken.<br>4. Auf dem iPhone noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen. | zu 1: Das Teilen-Menü des iPhones öffnet sich mit einer Datei, deren Name auf `-set.zip` endet.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (welche Datei das Teilen-Menü bekommt), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü und die Ankunft auf dem zweiten Gerät. Der Testbrowser hat kein Teilen-Menü. | | |
| TC-1066 | **Eigenes Set von Android senden ([#4276](https://github.com/astrapi69/adaptive-learner/issues/4276))**<br>Du brauchst: ein Android-Handy mit Chrome und Brave (oder Edge), ein zweites Gerät und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. In Chrome „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ beim eigenen Set auf „Senden“ tippen.<br>2. Im Teilen-Menü eine Mail oder einen Messenger wählen und die Datei an dich selbst schicken.<br>3. Die Datei auf dem zweiten Gerät speichern. Dort in der App „Inhalte“ > „Importieren“ > „Lektion importieren“ öffnen, die Datei wählen und „Importieren“ drücken.<br>4. Auf dem Handy noch einmal auf „Senden“ tippen und das Teilen-Menü schließen, ohne etwas zu wählen.<br>5. Die App in Brave öffnen, dort ein eigenes Set anlegen und Schritt 1 wiederholen. | zu 1: Das Teilen-Menü von Android öffnet sich mit einer Datei, deren Name auf `-set.txt` endet. Chrome gibt keine ZIP-Dateien weiter, darum die Endung `.txt`.<br>zu 3: Das Set steht unter „Meine Lektionen“, mit gleichem Titel, gleicher Sprache (dem Kürzel vor der Zahl der Lektionen) und allen Lektionen.<br>zu 4: Es passiert nichts: kein Download, keine Meldung.<br>zu 5: Dasselbe Ergebnis wie bei Schritt 1.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (Datei und Wiedereinlesen), `frontend/src/lib/share/share-file.test.ts` (Schließen ohne Auswahl).<br>Nur von Hand: das echte Teilen-Menü in beiden Browsern und die Ankunft auf dem zweiten Gerät. | | |
| TC-1058 | **„Senden“ in einem Browser ohne Teilen-Menü ([#4249](https://github.com/astrapi69/adaptive-learner/issues/4249))**<br>Du brauchst: Firefox am Computer und ein eigenes Set unter „Meine Lektionen“. Keins da? Lege mit TC-1071 eins an (Schritt 1 und 2).<br>1. „Inhalte“ > „Importieren“ öffnen und unter „Meine Lektionen“ den Knopf „Senden“ ansehen.<br>2. Mit der Maus auf „Senden“ zeigen und zwei Sekunden warten.<br>3. „Senden“ anklicken. | zu 1: „Senden“ ist da, aber ausgegraut.<br>zu 2: Ein Hinweis erscheint: „Dieser Browser bietet kein Teilen-Menü für Dateien. Nutze stattdessen Exportieren.“<br>zu 3: Es passiert nichts.<br>Automatisiert: `e2e/dexie/send-set.spec.ts` (der Knopf ist ausgegraut, und der Mauszeiger trifft den Knopf mit dem Hinweistext).<br>Nur von Hand: ob der Hinweis beim Zeigen wirklich erscheint. Den Hinweis zeichnet der Browser, der Test sieht ihn nicht. | | |

### TS-0149 Statistik: Behalten bei fälliger Wiederholung (#4255)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-1059 | **Behaltensquote, solange noch nichts fällig war ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: ein frisches privates Fenster und ein eigenes Set, zum Beispiel aus TC-1062.<br>1. „Fortschritt“ > „Statistik“ öffnen und die Karte „Behalten bei fälliger Wiederholung“ suchen.<br>2. Unter „Inhalte“ > „Importieren“ beim eigenen Set auf „Spielen“ drücken und bis zum Ende spielen. Dann wie in Schritt 1 nachsehen.<br>3. Unter „Inhalte“ > „Importieren“ beim selben Set noch einmal auf „Spielen“ drücken. Es öffnet sich die Auswertung vom letzten Mal: Dort auf „Erneut üben“ drücken und sofort wieder bis zum Ende spielen. Dann wieder nachsehen. | zu 1, 2 und 3: In der Karte steht jedes Mal „Noch keine Antwort auf eine fällige Wiederholung.“, darunter ein Hinweis, der mit „Näherung:“ beginnt. Ein Prozentwert steht nicht da, denn was du gerade erst geübt hast, ist noch nicht fällig.<br>Automatisiert: `e2e/dexie/retention.spec.ts` (Schritt 2), `frontend/src/pages/dashboard/RetentionCard.test.tsx` (Texte der Karte).<br>Nur von Hand: nichts, eine Stichprobe genügt. | | |
| TC-1060 | **Fällige Wiederholung beantworten: die Quote wird gemessen ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: ein Gerät, dessen Datum du verstellen darfst, ein frisches privates Fenster und das Set „Wohnen“ (TC-1062, Schritt 1 bis 5).<br>1. „Wohnen“ spielen. Bei den zwei Aufgaben „Übersetze: …“ absichtlich `x` eintippen, alles andere richtig beantworten. Die Lösungen stehen in `wohnen.csv`. Am Ende die angebotene Fehlerkorrektur auslassen.<br>2. Das private Fenster offen lassen. In den Einstellungen des Geräts die automatische Uhrzeit ausschalten und das Datum 4 Tage vorstellen. Geht das nicht: 24 Stunden warten.<br>3. In der App „Dashboard“ öffnen und die Seite neu laden. In der Karte „Zur Wiederholung“ auf „Wiederholungssitzung öffnen“ drücken.<br>4. Die erste Aufgabe richtig beantworten, „Prüfen“, „Weiter“.<br>5. Bei der zweiten zuerst auf „Tipp anzeigen“ drücken, dann richtig antworten, „Prüfen“, „Lektion abschließen“.<br>6. „Fortschritt“ > „Statistik“ öffnen.<br>7. Die Uhrzeit des Geräts wieder auf automatisch stellen. | zu 3: In der oberen Leiste steht ein oranges Zeichen mit einer 2, in der Karte „2 Element(e) zur Wiederholung“. Nur die falsch beantworteten Aufgaben kommen wieder, die richtigen nicht.<br>zu 5: „2 von 2 korrigiert (100%)“.<br>zu 6: In der Karte „Behalten bei fälliger Wiederholung“ stehen „50%“, „1 von 2 fälligen Antworten richtig, ohne Tipp“ und „… behaltene Antworten je Lernstunde“. Der Hinweis darunter beginnt jetzt mit „Gemessen:“. Die Antwort mit Tipp zählt als fällig, aber nicht als behalten.<br>Hattest du in Schritt 1 mehr Fehler, sind es mehr Aufgaben und andere Zahlen: Die zweite Zahl ist immer die Anzahl der beantworteten Aufgaben.<br>Automatisiert: `e2e/dexie/retention.spec.ts` (fällige Antworten beim Spielen einer Lektion), `frontend/src/lib/statistics/retention-log.test.ts` (Antwort mit Tipp, Wert je Lernstunde).<br>Nur von Hand: der Weg über „Wiederholungssitzung öffnen“. Dafür gibt es noch keinen Browsertest. | | |
| TC-1061 | **Lernzeit und Sicherung der gemessenen Quote ([#4255](https://github.com/astrapi69/adaptive-learner/issues/4255))**<br>Du brauchst: dasselbe wie für TC-1060.<br>1. TC-1060 bis Schritt 6 ausführen, in Schritt 4 aber vor „Prüfen“ eine Minute warten. Aus der Karte „Behalten bei fälliger Wiederholung“ alle drei Zahlen notieren. Die Uhr erst ganz am Ende wieder auf automatisch stellen.<br>2. „Einstellungen“ > „Daten“ öffnen und unter „Datensicherung“ auf „Sicherung erstellen“ drücken. Chrome und Edge fragen, wohin die Datei soll. Andere Browser legen sie in „Downloads“ ab.<br>3. Alle privaten Fenster schließen, ein neues öffnen und die App laden.<br>4. „Lernreise beginnen“ > „Aus bestehendem Backup wiederherstellen“ drücken und die Datei wählen. Ihr Name endet auf `.alb`.<br>5. „Fortschritt“ > „Statistik“ öffnen. | zu 1: Je Lernstunde stehen dort höchstens 60. Eine behaltene Antwort in einer Minute ergibt 60 je Stunde, ohne das Warten wären es mehrere Hundert.<br>zu 3: Die App ist leer und zeigt die Startseite.<br>zu 4: Das Dashboard öffnet sich mit der Meldung „Backup wiederhergestellt. Willkommen zurück!“<br>zu 5: Dieselben drei Zahlen wie in Schritt 1.<br>Automatisiert: `frontend/src/lib/statistics/retention-log.test.ts` (Lernzeit), `e2e/dexie/backup-every-table-roundtrip.spec.ts` (Sicherung im Browser), `backend/tests/test_retention_log.py` (Sicherung im Server-Modus).<br>Nur von Hand: ob die Karte nach dem Wiederherstellen dieselben Zahlen zeigt. | | |

### TS-0080 Discover Stufe 1: Facetten, Marken, Leerzustand (EXP-048, #2320-#2324)

> Ort: Entdecken (`/content?tab=discover`). In BEIDEN Speichermodi prüfen
> (API + Dexie); die Facetten lesen den Suchindex und sind modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0579 | Zielsprache-Facette neben der Quellsprache sichtbar; Marken tragen ihre Trefferzahl, nur belegte Ziele der aktiven Quellsprache, nach Menge sortiert; Auswahl filtert die Liste (#2322) | | | |
| TC-0580 | Durchsichtsstand: maschinell erzeugte Sets (z. B. ja-a1-from-de, ko-a1-from-de, zh-a1-from-de) tragen ein neutrales Abzeichen („Maschinell erstellt"), handgeschriebene Sets KEIN Abzeichen; die Facette „Durchsicht" erscheint nur, wenn solche Sets im Katalog sind (#2321) | | | |
| TC-0581 | „KI-geprüft"-Facette ist verschwunden; das KI-Abzeichen am Eintrag bleibt (#2321) | | | |
| TC-0582 | Aktive Einschränkungen (Niveau, Bereich, Vertrauen, Durchsicht, Suche) stehen als entfernbare Marken über der Liste; ein Klick auf das X einer Marke löst genau diese Einschränkung (#2323) | | | |
| TC-0583 | Bereichs-Namen sind übersetzt (Hundetraining, Technik, Software, Philosophie, Verkehrskunde statt roher Bezeichner) (#2320) | | | |
| TC-0584 | Leerzustand: bei null Treffern erscheinen berechnete Auswege („Ohne <Facette>: N Sets") und „Alle Filter zurücksetzen"; ein Klick stellt Treffer wieder her; die Quellsprache bleibt erhalten (#2324) | | | |
| TC-0585 | Leere Bibliothek (kein Set): Hinweis auf „Eigene Quelle hinzufügen" (/add-repo) bzw. „eine Lektion anlegen" (/create-lesson) (#2324) | | | |
| TC-0586 | Telefon (schmale Breite): die Markenzeile bleibt EINE waagerecht scrollbare Zeile, bricht nicht um und frisst nicht die halbe Höhe | | | |
| TC-0587 | **iOS-Standalone (zum Home-Bildschirm hinzugefügt, Dexie-Modus):** gleicher Ablauf auf dem iPhone-PWA - die Facetten-Menüs öffnen über der Liste (Portal/Fixed, #1349), die Markenzeile scrollt waagerecht, und die Leerzustand-Auswege sind tippbar (>=44px Touch-Ziel) | | | |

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
| TC-0595 | **iOS-Standalone (zum Home-Bildschirm hinzugefügt, Dexie-Modus):** gleicher Ablauf auf dem iPhone-PWA - das Einstieg-Menü öffnet über der Liste (Portal/Fixed, #1349), die Vorbelegung bleibt nach dem Beenden der PWA gemerkt, und die Suche nach Sprachnamen funktioniert | | | |

### TS-0082 Discover Stufe 3: schubweises Rendern (EXP-048, #2333)

> Ort: Entdecken (`/content?tab=discover`). Um über 24 Treffer zu kommen, den
> Einstieg auf "Alles" und die Quellsprache auf "Alle Sprachen" stellen. In
> BEIDEN Speichermodi prüfbar; die Logik ist modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0596 | Bei mehr als 24 Treffern werden zunächst 24 gezeigt; „Weitere anzeigen" lädt den nächsten Schub; die Trefferzahl über der Liste bleibt die volle Zahl (#2333) | | | |
| TC-0597 | Kein Endlos-Scrollen; nach dem letzten Schub verschwindet der Knopf | | | |
| TC-0598 | Eine Filter-, Such- oder Sortieränderung setzt auf den ersten Schub zurück | | | |
| TC-0599 | Gilt in Karten- und Listenansicht | | | |
| TC-0600 | **iOS-Standalone (zum Home-Bildschirm hinzugefügt, Dexie-Modus):** „Weitere anzeigen" ist tippbar (>=44px), und der Zurück-Weg (Geste / Navigation) bleibt nach dem Nachladen erhalten | | | |

### TS-0083 Discover Stufe 3: Tippfehler-Toleranz + Rangfolge in der Suche (EXP-048, #2336)

> Ort: Entdecken (`/content?tab=discover`), Suchfeld. Schwelle bewusst
> überschritten: das Merkmal war laut Exploration erst ab etwa 200 Sets
> vorgesehen (aktuell rund 46) und wird auf ausdrückliche Nutzer-Entscheidung
> schon jetzt gebaut. In BEIDEN Speichermodi prüfbar; die Logik ist
> modusunabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0601 | Ein Suchwort mit EINEM Tippfehler (z. B. „spanissch" statt „Spanisch") findet dieselben Sets wie die korrekte Schreibweise | | | |
| TC-0602 | Zwei oder mehr Tippfehler im selben Wort finden das Set NICHT (die Toleranz bleibt eng) | | | |
| TC-0603 | Sehr kurze Suchwörter (unter 4 Zeichen) bleiben exakt; ein 3-Zeichen-Tippfehler findet nichts Falsches | | | |
| TC-0604 | Bei einer Mehrwort-Suche muss weiterhin JEDES Wort passen; ein unpassendes zweites Wort schließt das Set aus | | | |
| TC-0605 | Exakte Treffer stehen über reinen Tippfehler-Treffern, wenn nach „Relevanz" sortiert wird | | | |
| TC-0606 | **iOS-Standalone (zum Home-Bildschirm hinzugefügt, Dexie-Modus):** die Tippfehler-Suche funktioniert ohne Netz genauso wie im Server-Modus | | | |

### TS-0084 Discover Stufe 3: Sprachpaar-Auswahl (alternativer Einstieg, aufklappbar) (EXP-048, #2337, #2359)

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
| TC-0610 | Nach der Wahl fasst der eingeklappte Knopf sie zusammen, z. B. „Deutsch → Spanisch"; das gewählte Ziel ist im aufgeklappten Zustand hervorgehoben (aktiv markiert) (#2359) | | | |
| TC-0611 | Ein Paar in einer ANDEREN Erklärsprache (z. B. Gruppe „Englisch", Ziel „Spanisch") springt auch dorthin; die Quellsprache bleibt danach frei änderbar (#2337) | | | |
| TC-0612 | Im Einstieg „Fachgebiet" erscheint die Sprachpaar-Auswahl nicht (#2337) | | | |
| TC-0613 | Fahnen-Icons: vor jedem Sprachnamen steht ein Flaggen-Emoji - in den Gruppen-Überschriften und Ziel-Knöpfen der Paar-Auswahl UND in den Quell-/Zielsprache-Menüs; der Sprachname bleibt daneben stehen, sodass auf Plattformen ohne Flaggen-Emoji (z. B. Windows) weiter der Name lesbar ist (#2359). Hinweis: eine Sprache ist kein Land, die Zuordnung ist eine bewusste Konvention (Englisch -> UK, Portugiesisch -> Portugal) | | | |
| TC-0614 | Tastatur: der Knopf ist mit Tab erreichbar und mit Enter/Leertaste auf- und zuklappbar; im aufgeklappten Zustand sind die Ziel-Knöpfe per Tab erreichbar (#2359) | | | |
| TC-0615 | Telefon (schmale Breite): eingeklappt kostet die Auswahl EINE Zeile; aufgeklappt bleibt der Inhalt scrollbar und frisst nicht die halbe Höhe (#2359) | | | |
| TC-0616 | **iOS-Standalone (zum Home-Bildschirm hinzugefügt, Dexie-Modus):** der Aufklapp-Knopf und die Ziel-Knöpfe sind tippbar (>=44px), das Auf- und Zuklappen funktioniert, und die Auswahl wirkt ohne Netz genauso wie im Server-Modus (#2359) | | | |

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
| TC-0621 | iPhone-PWA: gleicher Ablauf (dort ursprünglich beobachtet) | | | |

### TS-0086 Weitermachen-Vorschlag: Rangfolge und sichtbarer Set-Abschluss (#2123, #3020)

> Ort: Dashboard → Übersicht, oberster Block "Weitermachen" / "Continue
> Learning". In BEIDEN Speichermodi prüfen (API + Dexie), die Logik ist
> modus-unabhängig.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0622 | Ein Set komplett durchspielen (alle Lektionen abschliessen) ODER über das Set-Aktionen-Menü auf „Abgeschlossen" setzen, KEINE fälligen Wiederholungskarten → die Zeile trägt sichtbar das Abschluss-Tag „Set abgeschlossen" (Häkchen-Symbol, Sterne der letzten Lektion) und verschwindet NICHT stillschweigend | | | |
| TC-0623 | Klick auf die abgeschlossene Zeile → führt zurück in die zuletzt bearbeitete Lektion des Sets (Nachschlagen bleibt möglich) | | | |
| TC-0624 | Gleichzeitig ein angefangenes Set vorhanden → das angefangene Set steht OBEN, das abgeschlossene darunter; der Abschluss ist nie der oberste Vorschlag | | | |
| TC-0625 | Mehrere abgeschlossene Sets → höchstens EINES wird getaggt angezeigt (das zuletzt abgeschlossene), der Block wird kein Abschluss-Archiv | | | |
| TC-0626 | Weder ein offenes noch ein abgeschlossenes Set und keine fälligen Karten → ehrlicher Leerzustand („Starte deine erste Lektion", Link zu Meine Inhalte) statt irgendein Set als Lückenfüller | | | |
| TC-0627 | Abgeschlossenes Set MIT fälligen Wiederholungen → erscheint als Wiederholungs-Zeile („N Elemente fällig") und führt in die Wiederholungs-Session (`/review/{setId}`), nicht als Abschluss-Tag | | | |
| TC-0628 | Zurückgestelltes Set ohne faellige Karten → wird NICHT angezeigt (bewusst weggelegt, es gibt keinen Abschluss zu melden) | | | |
| TC-0629 | Angefangenes (aktives) Set → wird weiterhin zum Fortsetzen vorgeschlagen | | | |
| TC-0630 | Reihenfolge: faellige Wiederholungen zuerst, dann angefangene Sets, zuletzt das abgeschlossene Set (innerhalb jeder Stufe zuletzt-bearbeitet zuerst) | | | |

### TS-0087 Weitermachen: jede Zeile per X ausblendbar (#3023)

> Ort: Dashboard → Übersicht, Block "Weitermachen". In BEIDEN Speichermodi
> prüfen (API + Dexie), die Ablage ist modus-unabhängig (localStorage +
> Dexie-userData-Spiegel).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0631 | Jede Zeile trägt rechts ein X - unabhängig vom Modus: Fortsetzen, Nächste Lektion, fällige Wiederholung, abgeschlossenes Set | | | |
| TC-0632 | Klick auf das X: die Zeile verschwindet sofort, eine kurze Meldung sagt, dass sie wiederkommt, sobald weitergelernt wird | | | |
| TC-0633 | Neu laden: die Zeile bleibt weg (die Entscheidung ist gespeichert) | | | |
| TC-0634 | Nichts wurde gelöscht: das Set steht unverändert in „Meine Inhalte", der Lernfortschritt der Lektion ist erhalten, die Wiederholungskarten sind unverändert (Anzahl in der Wiederholungs-Kachel prüfen) | | | |
| TC-0635 | Selbstheilung: die ausgeblendete Lektion erneut öffnen und bearbeiten → die Zeile taucht im Dashboard wieder auf | | | |
| TC-0636 | Alle Zeilen ausblenden → ehrlicher Leerzustand („Starte deine erste Lektion"), kein leerer Block ohne Erklärung | | | |
| TC-0637 | Backup-Runde: Export → Daten löschen → Import → die ausgeblendeten Zeilen sind weiterhin ausgeblendet (der Zustand reist im .alb mit) | | | |
| TC-0638 | Telefon: das X ist ohne Zielverfehlung antippbar und löst NICHT den Zeilen-Link aus (44 px Trefferfläche) | | | |

### TS-0088 Weitermachen: Schrittzähler nennt den Wiedereinstieg (#3076)

> Ort: Dashboard → Übersicht, Block "Weitermachen", Zeile "Fortsetzen". Vorher
> zählte "Aufgabe 1/8" die bewerteten Übungen; die Wiederaufnahme landete auf
> einem anderen Schritt.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0639 | Eine Lektion mit acht Schritten öffnen, die erste Übung beantworten, dann zwei Theorieschritte weiter (Schritt 4), über das Menü verlassen | | | |
| TC-0640 | Dashboard: die Zeile zeigt „Fortsetzen · Schritt 4/8" (nicht „1/8") | | | |
| TC-0641 | Klick auf „Fortsetzen" → Resume-Dialog → „Fortsetzen" landet auf genau dem Schritt, den die Zeile nennt | | | |

### TS-0135 Lektion abschließen ohne Knopf (#3792)

> Ort: Lektion, Zusammenfassung; danach Set-Ansicht und Dashboard. Vorher schloss
> nur der Knopf "Als abgeschlossen markieren" eine Lektion ab; wer mit "Nächste
> Lektion" weiterging, behielt sie als offen, ohne Lektions-XP.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0973 | Eine Lektion bis zur Zusammenfassung spielen: es gibt keinen Knopf „Als abgeschlossen markieren", neben der Überschrift erscheint der Haken | | | |
| TC-0974 | Mit „Nächste Lektion" weitergehen, dann die Set-Ansicht öffnen: die gespielte Lektion ist als erledigt markiert | | | |
| TC-0975 | Dashboard: die XP sind um die in der Zusammenfassung angezeigten Lektions-XP gestiegen | | | |
| TC-0976 | Bis zur Zusammenfassung spielen und über das Logo weggehen: die Lektion steht nicht unter „Weitermachen" und nicht unter den pausierten Lektionen, sie ist abgeschlossen | | | |
| TC-0977 | Eine abgeschlossene Lektion erneut öffnen: die XP steigen nicht ein zweites Mal | | | |
| TC-0978 | Ohne Lernprofil (z. B. über einen Teilen-Link) bis zur Zusammenfassung spielen: der Hinweis sagt, dass ohne Lernprofil nichts gespeichert wird | | | |

### TS-0089 Update-Schutz: kein stiller Fortschrittsverlust beim Set-Update (#2128)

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
| TC-0646 | „Trotzdem aktualisieren" -> Update wird angewendet. | | | |
| TC-0647 | Harmloses Update (nur neue Lektion/Übung ergänzt, keine bestehende Kennung geändert) -> KEINE Nachfrage, läuft direkt durch. | | | |
| TC-0648 | Auto-Sync (nur bei verbundenem Nutzer-Repo, 24h): ein identitaets-aenderndes Update wird im Hintergrund NICHT still angewendet; das Set bleibt auf der bisherigen Fassung und zeigt „Update verfügbar" (kein Hintergrund-Dialog, kein Datenverlust). | | | |
| TC-0649 | iOS-Standalone (PWA): gleicher manueller Ablauf, Bestätigung erscheint. | | | |
| TC-0650 | Übernahme-Vorschlag (#2308): Im Bestätigungsdialog erscheint zusätzlich eine Liste „alt -> neu" der Wiederholungen, die übernommen werden könnten, plus ein Haken „Gelernten Fortschritt übernehmen" (standardmäßig gesetzt, WEIL die Paare darüber sichtbar sind). | | | |
| TC-0651 | Mit gesetztem Haken bestätigen: Nach dem Update sind Fehlerzähler, Serie und Beherrschungs-Status an der KORRIGIERTEN Antwort vorhanden (die Wiederholung startet nicht bei null). Toast nennt die Anzahl. | | | |
| TC-0652 | Haken ENTFERNEN und bestätigen: Update läuft, es wird NICHTS übernommen (Verhalten wie vor #2308). Der Haken ist die Entscheidung, nicht Deko. | | | |
| TC-0653 | Nicht zuordenbare Fälle: Wurde in einer Übung die REIHENFOLGE geändert oder ein Element eingefügt/entfernt, nennt der Dialog diese getrennt („N lassen sich nicht sicher zuordnen und werden zurückgesetzt"). Prüfen, dass für diese NICHTS übernommen wurde - eine falsche Zuordnung wäre schlimmer als ein Verlust, weil sie unsichtbar ist. | | | |
| TC-0654 | AUTH-05: Übungskennung selbst geändert (nicht nur die Antwort) - z. B. eine Übung ohne `stable_id` wird beim Update umbenannt (Slug-Wechsel). Die Zählung im Haken „Gelernten Fortschritt übernehmen" schließt diesen Fall mit ein (kombinierte Zahl aus Übungs- und Element-Ebene); die lesbare Vorschauliste zeigt weiterhin nur Antworttext-Paare, keine rohen Übungs-Slugs. Nach Bestätigen mit Haken: die Wiederholkarte bleibt unter der NEUEN Übungskennung erhalten, kein Neustart bei null. | | | |
| TC-0655 | Auto-Sync (24h, verbundenes Nutzer-Repo): Es wird WEDER aktualisiert NOCH etwas übernommen. Die Zuordnung darf nur im manuellen Dialog entstehen. | | | |
| TC-0656 | Zweimal hintereinander bestätigen (Update erneut anstossen): keine doppelte Übernahme, keine Fehlermeldung (idempotent). | | | |
| TC-0657 | Sicherung vorher: Der Hinweis auf eine Sicherung ist ein Angebot, kein Zwang - das Update lässt sich auch ohne Sicherung bestätigen. | | | |
| TC-0658 | iOS-Standalone (PWA): Dialog samt Paar-Liste und Haken ist vollständig lesbar und bedienbar (Liste läuft nicht aus dem Dialog, der Haken ist antippbar), Übernahme funktioniert im Dexie-Modus genauso. | | | |
| TC-0659 | Sprache prüfen (#2160): der Bestätigungstext erscheint in der App-Sprache (nicht englisch), in mehreren Sprachen stichprobenartig (de/ja/ko/el/hi). | | | |
| TC-0660 | Erst-Prägung (engine#91, Element-Ebene): Set, dessen Paare/Lücken/Optionen erstmals eine stable_id erhalten, Inhalt sonst unverändert oder im selben Update mitkorrigiert. Der Übergang wird wie eine normale, sicher zuordenbare Korrektur behandelt, nicht als „nicht zuordenbar" gemeldet. Fortschritt bleibt bei bestätigter Übernahme erhalten. | | | |

### TS-0090 Ausmusterung: archivierter Fortschritt bei retired_ids (#2188)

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
| TC-0665 | Sprache prüfen: der Hinweis erscheint in der App-Sprache (de/ja/ko stichprobenartig). | | | |

### TS-0146 Set, das seine Quelle nicht mehr anbietet (#4148)

> Ort: Inhalte-Seite, ein heruntergeladenes Set mit Lernfortschritt, das seine
> Quelle aus ihrem Manifest entfernt hat (zum Beispiel ein eigenes Test-Repo,
> aus dessen `manifest.yaml` ein Set gestrichen wurde). In BEIDEN Speichermodi
> prüfen. Hintergrund: Entscheidung des Owners vom 2026-12-23 - das Set bleibt
> spielbar, wo es ist, nichts wird archiviert, der Nutzer erfährt es einmal.
> Es zählt nur eine Quelle, die geantwortet hat.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1044 | Inhalte-Seite öffnen, während die Quelle erreichbar ist: EIN Hinweis-Toast nennt das Set mit Titel („"…" wird von seiner Quelle nicht mehr angeboten. …"); bei mehreren Sets nennt er die Anzahl. | | | |
| TC-1045 | Das Set steht weiter in der Liste, lässt sich öffnen und spielen; sein Lernfortschritt und seine Wiederholungskarten sind unverändert da. | | | |
| TC-1046 | Seite neu laden und „Aktualisieren" drücken: kein zweiter Hinweis. | | | |
| TC-1047 | Offline oder mit nicht erreichbarer Quelle (Netz aus): kein Hinweis, das Set bleibt unverändert in der Liste. | | | |
| TC-1048 | Datensicherung exportieren, Daten löschen, Sicherung importieren: das Set ist wieder da, mit Lektionen und Fortschritt; der Hinweis kommt nicht erneut. | | | |
| TC-1049 | Sprache prüfen: der Hinweis erscheint in der App-Sprache (de/ja/el stichprobenartig). | | | |

### TS-0091 Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur (#2161)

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
| TC-0671 | Idempotenz: erneut auslösen (bzw. Seite neu laden) ändert nichts mehr; der Hinweis kommt für dieses Set nicht zurück. | | | |
| TC-0672 | Teil-Wiederherstellung: falls ein Set nach der Korrektur erneut geändert wurde, werden nicht zuordenbare Karten als Anzahl gemeldet und unverändert gelassen (nicht still verworfen). | | | |
| TC-0673 | „Set neu beginnen" -> Inline-Rückfrage, erst nach Bestätigung werden Fortschritt + Wiederholungskarten dieses Sets entfernt; danach ist der Hinweis für das Set weg. | | | |
| TC-0674 | Kein Doppel-Mapping / keine verwaisten Zeilen: nach dem Neu-Verknuepfen keine Wiederholung auf einer falschen Karte, keine doppelten Karten. | | | |
| TC-0675 | Backup-Verhalten: eine VOR der Wiederherstellung erstellte Sicherung importieren -> die alten (verwaisten) Keys sind wieder da, der Hinweis erscheint erneut und lässt sich erneut anwenden. | | | |
| TC-0676 | iOS-Standalone (PWA): gleicher Ablauf, Hinweis + beide Aktionen funktionieren. | | | |
| TC-0677 | Sprache prüfen: Hinweis- und Ergebnistexte erscheinen in der App-Sprache (nicht englisch), stichprobenartig in mehreren Sprachen (de/ja/ko/el/hi). | | | |

#### TS-0092 Zustand herstellen (Voraussetzung für den Test)

> Der Hinweis erscheint nur, wenn betroffene Wiederholungskarten in den eigenen Daten liegen. Der Herstell-Weg braucht Zugriff auf die Speicherinhalte (Entwicklerwerkzeuge), und der ist im iOS-Standalone-Modus NICHT gangbar: dafuer braucht es den Safari-Web-Inspector auf einem Mac, der QA-Rechner läuft unter Ubuntu. Daher die Plattformregel:
>
> - Der erzeugte Zustand wird auf dem DESKTOP hergestellt und geprüft (App im Browser, Entwicklerwerkzeuge verfügbar).
> - Auf dem TELEFON (iOS-Standalone) wird NUR geprüft, wenn echte betroffene Daten vorliegen.

**Zuerst-prüfen (zweistufig):**

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0678 | Auf dem Telefon das Dashboard öffnen. Erscheint der Hinweis von selbst, liegen ECHTE betroffene Daten vor -> dort testen. Dann gilt die Produktbedingung: VORHER „Sicherung erstellen" (Knopf im Hinweis). | | | |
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

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0686 | Gelöschtes Set bleibt gelöscht: Set in Meine Inhalte löschen → Aktualisieren → Set kommt NICHT zurück (#1719) | | | |
| TC-0687 | Set aus einer nicht mehr konfigurierten Quelle bleibt in Meine Inhalte sichtbar (nicht still versteckt) (#1731/#1734) | | | |
| TC-0688 | Buch-Empfehlungen kommen aus der foederierten Registry, nicht aus der entfernten offiziellen `books.yaml` (#1717) | | | |

### TS-0094 Einzelne Lektion löschen (#2064)

> Ort: Meine Inhalte (`/content?tab=my`) → Meine Lektionen → ein Set mit
> MEHREREN Lektionen (z. B. nach einem Buch-Import) → "Lektionen verwalten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0689 | Vorbereitung: Buch importieren/erzeugen (mehrere Lektionen in einem Set) ODER ein mehrlektioniges eigenes Set; 1-2 Lektionen spielen (Fortschritt + Wiederholungskarten erzeugen) | | | |
| TC-0690 | „Lektionen verwalten" klappt die Einzel-Lektionsliste auf; jede Lektion hat Abspielen + Löschen | | | |
| TC-0691 | Löschen öffnet einen Bestätigungsdialog, der die Lektion benennt und sagt, dass es NICHT rueckgaengig gemacht werden kann | | | |
| TC-0692 | Häkchen „Auch meinen Lernfortschritt löschen" zeigt die ECHTE Karten-Anzahl der Lektion (nicht rueckgaengig) | | | |
| TC-0693 | Löschen OHNE Häkchen: Lektion verschwindet aus der Liste, lesson_count sinkt, Geschwister-Lektionen bleiben unverändert; Fortschritt der gelöschten Lektion bleibt (verwaist, später aufraeumbar) | | | |
| TC-0694 | Löschen MIT Häkchen: Fortschritt + Wiederholungskarten NUR dieser Lektion sind weg, Geschwister-Fortschritt bleibt | | | |
| TC-0695 | Keine Umnummerierung: die verbleibenden Lektionen behalten ihre Titel/Reihenfolge, Deep-Links auf sie funktionieren weiter | | | |
| TC-0696 | Letzte Lektion eines Sets löschen entfernt das GANZE Set aus Meine Inhalte | | | |
| TC-0697 | Dialog per Tastatur bedienbar: Löschen-Button ist fokussiert, Escape/Abbrechen schliesst | | | |
| TC-0698 | BEIDE Modi prüfen: Desktop/Server (API) UND GitHub Pages (Dexie) | | | |
| TC-0699 | Backup-Zeitpunkt: VOR dem Löschen ein Backup (.alb) erstellen → Lektion löschen → Backup importieren → die Lektion ist wieder da (korrekt: ein Backup ist eine Momentaufnahme, KEIN Bug) | | | |

### TS-0095 Mehrere Lektionen auf einmal löschen (#2065)

> Ort: Meine Inhalte (`/content?tab=my`) → Meine Lektionen → ein Set mit
> MEHREREN Lektionen → "Lektionen verwalten".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0700 | Vorbereitung: mehrlektioniges eigenes Set (z. B. Buch-Import); bei 2-3 Lektionen Fortschritt + Wiederholungskarten erzeugen | | | |
| TC-0701 | „Lektionen auswählen" schaltet einen Auswahlmodus ein: je Zeile erscheint ein Kontrollkaestchen, die Zeilenaktionen (Verschieben, Abspielen, Bearbeiten, Löschen) sind in diesem Modus ausgeblendet | | | |
| TC-0702 | „Alle auswählen" setzt alle Häkchen, nochmal geklickt hebt sie auf; „N ausgewählt" zählt korrekt mit | | | |
| TC-0703 | „N löschen" ist deaktiviert, solange nichts ausgewählt ist | | | |
| TC-0704 | Löschen öffnet EINEN Bestätigungsdialog, der die ANZAHL benennt und sagt, dass es NICHT rueckgaengig gemacht werden kann; der Dialog empfiehlt sichtbar (ohne Zwang) vorher ein Backup | | | |
| TC-0705 | Häkchen „Auch meinen Lernfortschritt löschen" zeigt die AGGREGIERTE ECHTE Karten-Anzahl über alle ausgewählten Lektionen | | | |
| TC-0706 | Löschen OHNE Häkchen: genau die ausgewählten Lektionen verschwinden in EINEM Schritt, lesson_count sinkt entsprechend, NICHT ausgewählte Geschwister-Lektionen bleiben unverändert | | | |
| TC-0707 | Reihenfolge: die verbleibenden Lektionen behalten ihre Reihenfolge (keine Umnummerierung), Deep-Links auf sie funktionieren weiter | | | |
| TC-0708 | Löschen MIT Häkchen: Fortschritt + Wiederholungskarten NUR der ausgewählten Lektionen sind weg, Geschwister-Fortschritt bleibt | | | |
| TC-0709 | ALLE Lektionen auswählen und löschen: der Dialog sagt VORHER, dass das GANZE Set gelöscht wird; danach ist das Set aus Meine Inhalte weg | | | |
| TC-0710 | Dialog per Tastatur bedienbar: Löschen-Button ist fokussiert, Escape/Abbrechen schliesst; Kontrollkaestchen haben ein aria-label | | | |
| TC-0711 | BEIDE Modi prüfen: Desktop/Server (API) UND GitHub Pages (Dexie) | | | |
| TC-0712 | Backup-Zeitpunkt: VOR dem Löschen ein Backup (.alb) erstellen → mehrere Lektionen löschen → Backup importieren → die Lektionen sind wieder da (korrekt: ein Backup ist eine Momentaufnahme, KEIN Bug) | | | |
| TC-0713 | iOS-Standalone (zum Homescreen hinzugefuegte PWA, Dexie-Modus): Auswahlmodus, Kontrollkaestchen und der Bestätigungsdialog sind mit dem Finger bedienbar; die Aktionsleiste bricht auf schmalem Display sauber um (kein Ueberlauf) | | | |

### TS-0096 Content-Repo trennen vs. Fortschritt löschen (#1651 / #1652)

> Ort: Settings → Daten → Content-Repo-Liste → "Entfernen".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0714 | Standard (Häkchen NICHT gesetzt): beruhigender Hinweis, dass der Lernfortschritt ERHALTEN bleibt und beim Wiederverbinden zurückkommt | | | |
| TC-0715 | „Fortschritt löschen"-Häkchen gesetzt: Warnung mit ECHTEN Zahlen (N Lektionen + M Wiederholungskarten, nicht rueckgaengig) | | | |
| TC-0716 | Nur trennen → dasselbe Repo wieder verbinden → Fortschritt wieder da | | | |
| TC-0717 | Trennen + löschen → wieder verbinden → Fortschritt leer | | | |
| TC-0718 | Häkchen erscheint nur wenn es Fortschritt zu löschen gibt (Dexie-Modus) | | | |

### TS-0097 Empfohlene Repositories: Buttons pro Zeile (#2558)

> Ort: Settings → Daten → Empfohlene Repositories.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0719 | Mehrere Empfehlungen sichtbar → „Repository hinzufügen" bei EINER klicken → NUR dieser Button wird deaktiviert, die anderen bleiben klickbar | | | |
| TC-0720 | Während des Hinzufügens erscheint ein Fortschrittsanzeige (Label + Balken sobald die Sync-Phase Zahlen liefert) direkt bei der geklickten Zeile, nicht global | | | |
| TC-0721 | Zweite Empfehlung während des Ladens der ersten klicken → beide laufen unabhängig durch, keine Fehlermeldung | | | |
| TC-0722 | Nach Abschluss: Zeile verschwindet aus „Empfohlen" (jetzt in „Meine Content-Repositories"), Button-Zustand der übrigen Zeilen unverändert | | | |

### TS-0098 Social Sharing (visuell + nativ)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0723 | Share-Button nach Lektion sichtbar | | | |
| TC-0724 | Mobile: native Share-Sheet (WhatsApp/Telegram) | | | |
| TC-0725 | Desktop: kopiert in Zwischenablage + Toast | | | |
| TC-0726 | PNG Share-Card: sieht gut aus (1200x630, Theme-Tokens) | | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 3: Content Hub, Discover, Dashboard, Diagnose & Support, Update-Schutz, Löschen, Social Sharing).*
