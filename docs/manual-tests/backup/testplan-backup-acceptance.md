# Testplan: Backup-Akzeptanztest (Launch-Gate)

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 1
- **Issues**: #1087, #2050, #2171, #2064, #3787, #3827
- **Stand**: offen (noch nie vollständig durchgeführt)
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät A | iPhone (iOS PWA / Standalone vom Home-Bildschirm) |
| Gerät B | Ubuntu (Launcher-Binary v2.8.2) |
| Version | develop-Stand bzw. aktuelle v2.8.2-Release-Binaries |
| Netzwerk | WLAN für Gerät A, Internet für Docker-Pull auf Gerät B |
| Daten | Mindestens ein importiertes Set, Lernfortschritt in mehreren Lektionen, ein „zurückgestelltes“ (deferred) Set, ein abgeschlossenes Set, eine eigene Übung |
| Backup-Speicher | Dateien-App / AirDrop (iPhone) oder lokales Dateisystem (Ubuntu) |

> **Wichtig**: Vor jeder Session ein Backup-Export der aktuellen App-Daten anfertigen und sicher außerhalb der App verwahren.

> **Vorsicht beim Löschen**: Im Browser teilen sich Vorschau und Live-App einen Speicher. TC-0066 und TC-1050 löschen dort die Daten beider. Führe sie nur in einem privaten Fenster oder in einem eigenen Browserprofil aus, nie in dem Fenster, in dem du selbst lernst. TC-0003 löscht die echten Daten der App auf dem Handy: Beginne erst, wenn die Datei aus TC-0002 außerhalb der App liegt.

## 2. Setup vor dem ersten Testfall

1. App im Standalone-Modus (iPhone) bzw. Launcher v2.8.2 (Ubuntu) öffnen.
2. Sicherstellen, dass Daten vorhanden sind (Sets, Fortschritt, Einstellungen).
3. Einen Backup-Export durchführen (Settings → Daten → Backup erstellen → `.alb` herunterladen).
4. Die `.alb`-Datei außerhalb der App sichern (Dateien-App / AirDrop / lokaler Ordner).

## 3. Testfälle

### TS-0001 A1. BACKUP-AKZEPTANZTEST (Launch-Gate, seit frühen Sessions offen)

> Echter Round-Trip, keine Simulation.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0001 | App im Standalone-Modus mit realen Daten: mindestens ein importiertes Set, Lernfortschritt in mehreren Lektionen, ein Set auf "zurückgestellt" (deferred), ein Set abgeschlossen, eigene Übung angelegt. | | | |
| TC-0002 | Backup exportieren (.alb), Datei nachweislich außerhalb der App sichern (Dateien-App/AirDrop). | | | |
| TC-0003 | Harter Wipe: App-Daten vollständig löschen (Safari-Websitedaten für die Domain entfernen, App neu installieren/öffnen - das ist die echte WKWebView-Eviction, nicht `localStorage.clear()`). | | | |
| TC-0004 | Frischen Zustand verifizieren: App leer. | | | |
| TC-0005 | Backup importieren. | | | |
| TC-0006 | Prüfen: Lernfortschritt vorhanden, Deferred-Markierung vorhanden (der #2050-Pfad!), abgeschlossenes Set korrekt, eigene Übung vorhanden, Einstellungen plausibel. | | | |
| TC-0007 | Danach eine Lektion normal weiterlernen - kein Folgefehler. | | | |
| TC-0953 | Verbundene Repos und Einladungen (#3412): vor dem Export ein eigenes Content-Repository verbunden und eine Einladung eingelöst, Learning Repository eingeschaltet. Nach Wipe und Import stehen Repository und Einladung wieder in Einstellungen > Inhalte, Updates laden wieder, und das Learning Repository ist eingeschaltet. Ein privates Repo fragt nach seinem Token, der Learning-Repository-Ordner ist der Standardordner dieses Geräts | | | |
| TC-0954 | KI-Prüfberichte (#3412, Browser-Modus): vor dem Export für ein Set die KI-Inhaltsprüfung laufen lassen, das Set trägt die Plakette „KI-geprüft". Nach Wipe und Import trägt es die Plakette wieder, ohne neue Prüfung und ohne API-Aufruf | | | |

> Ergebnis dokumentieren (auch Teilfehler einzeln). Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.

### TS-0127 A1b. Recovery-Round-Trip (#2171, geschuldete Vorbedingung, nachzuholen)

> Dieser Punkt war als Vorbedingung des Merges von #2171 formuliert und wurde übergangen. Er wird hier nachgeholt, nicht weggelassen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0899 | Prüfen, ob der Wiederherstellungs-Hinweis von selbst erscheint. Erscheint er, liegen echte betroffene Daten vor: dann hier prüfen und **vorher sichern**. | | | |
| TC-0900 | Erscheint er nicht, wandert die Prüfung auf den Desktop, wo der Zustand mit Entwicklerwerkzeugen herstellbar ist (Anleitung: "Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur"). Im iOS-Standalone-Modus ist das nicht möglich, weil dafür ein Mac nötig wäre. | | | |
| TC-0901 | Wiederherstellen wählen, danach prüfen: Fortschritt zugeordnet, keine verwaisten Zeilen, Zahlen in der Rückmeldung plausibel. | | | |
| TC-0902 | Danach das vor der Wiederherstellung erstellte Backup importieren: der alte Zustand kommt zurück und der Hinweis erscheint wieder. Das ist erwartetes Verhalten. | | | |

> **Konsequenz bei einem Fund:** Patch in einem Folgerelease, kein Rollback. Der Hinweis ist zustandsgetrieben und erreicht niemanden, der nicht betroffen ist. Nicht improvisieren, Fund melden.

> **A4. Lektion löschen (#2064)** gehört in denselben Durchgang wie A1. Seine Fälle stehen als TS-0005 (TC-0015 bis TC-0019) im Gerätemodul `docs/manual-tests/devices/testplan-ux-learning-devices-server.md`.

### TS-0012 PRIO 1: BACKUP-AKZEPTANZTEST (Launch-Gate!)

> Dieser Test ist seit Session 2 als Launch-Gate definiert. Noch nie durchgeführt. JETZT machen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0060 | GitHub Pages: Backup erstellen | | | |
| TC-0061 | Lokal installieren (Launcher) | | | |
| TC-0062 | .alb von GH Pages importieren → alles übernommen | | | |
| TC-0063 | Daten erzeugen: mindestens 2 Sets herunterladen, 3 Lektionen starten, Theme wechseln | | | |
| TC-0064 | Export: Settings → Daten → Backup erstellen → .alb Datei herunterladen | | | |
| TC-0065 | Dateigröße prüfen: mit "Heruntergeladene Inhalte einschließen" >1MB, wenn Sets geladen sind; ohne (die Voreinstellung) sind die heruntergeladenen Sets nur genannt und die Datei bleibt klein (#4145) | | | |
| TC-0066 | Browser-Daten KOMPLETT löschen: DevTools → Application → Storage → "Clear site data" UND: IndexedDB "adaptive-learner" löschen UND: `localStorage.clear()` | | | |
| TC-0067 | App öffnen → Onboarding → "Backup wiederherstellen" | | | |
| TC-0068 | .alb Datei auswählen → Import startet | | | |
| TC-0069 | KEIN HTTP 413 Fehler (nginx 50MB Limit gefixt) | | | |
| TC-0070 | Sets vorhanden (Meine Inhalte → alle zuvor geladenen Sets; Sets, die die Sicherung nur nennt, werden gleich nach dem Wiederherstellen neu heruntergeladen, #4145) | | | |
| TC-0071 | Fortschritt erhalten (gestartete Lektionen, Scores) | | | |
| TC-0072 | Settings korrekt (Theme, Sprache, Voice-Einstellungen) | | | |
| TC-0073 | Lern-Modi Einstellungen erhalten | | | |
| TC-0074 | XP + Level korrekt | | | |
| TC-0075 | Legacy .json Import: altes Backup-Format → funktioniert | | | |
| TC-0076 | API-Keys NICHT im Backup (Sicherheits-Check) | | | |
| TC-0077 | Nach Restore: Provider-Übersicht (Settings → KI) zeigt wiederhergestellte Einstellungen OHNE Reload (settings-refresh-bus, #1769) | | | |
| TC-0972 | Geräte-Wechsel über Einstellungen (#3785): auf Gerät B eine Lektion spielen und ein Backup exportieren; auf Gerät A ein EIGENES Profil anlegen, eine andere Lektion anfangen und pausieren, dann B's Backup über Einstellungen → Daten importieren. Der Bestätigungsdialog sagt vorher, dass das Backup zu einem anderen Profil gehört. Danach: Profil A bleibt aktiv, B's Lektion zeigt ihren Fortschritt im Lernpfad, A's pausierte Lektion steht weiter unter "Weitermachen", keine Fehlermeldung. | | | |
| TC-1003 | Backup aus einer neueren Version (#3827): ein `.alb` exportieren, die `data.json` daraus entpacken, darin `version` auf `1.99.0` setzen und einen Block `"zukunft": {"x": 1}` ergänzen, die Datei als `.json` über Einstellungen → Daten importieren. Der Import läuft durch, danach nennt ein Hinweis das Backup-Format 1.99.0 und "übersprungen: zukunft". Ohne den Zusatzblock sagt der Hinweis "Alles darin wurde wiederhergestellt." Ein unverändertes Backup zeigt keinen Hinweis. Einmal im Server- und einmal im Browser-Modus. | | | |
| TC-1004 | Unlesbares oder zu neues Backup (#3827): dieselbe `data.json` mit `version` `2.0.0` importieren → abgelehnt, die Meldung nennt 2.0.0 und 1.x, nichts wird übernommen. Mit `version` `abc` → "Die Formatversion dieses Backups ist nicht lesbar". Beides auch im Onboarding über "Aus bestehendem Backup wiederherstellen". | | | |
| TC-1014 | Zusammenführen oder zurücksetzen (#3787): nach der Auswahl einer Sicherungsdatei unter Einstellungen → Daten bietet "Wie soll die Sicherung eingespielt werden?" die Wahl "Zusammenführen" und "Auf die Sicherung zurücksetzen", gewählt ist "Zusammenführen". Unverändert führt die Schaltfläche zum Wiederherstellen sofort zusammen wie bisher: nichts wird gelöscht, eine nach der Sicherung begonnene Lektion ist noch da. | | | |
| TC-1015 | Auf die Sicherung zurücksetzen (#3787): eine Sicherung exportieren; danach eine neue Lektion beginnen, eine eigene Lektion löschen und ein weiteres Set herunterladen. Die Sicherung importieren, "Auf die Sicherung zurücksetzen" wählen: die Schaltfläche heißt jetzt "Auf die Sicherung zurücksetzen" und öffnet einen Dialog, der sagt, was entfernt wird, dass die KI-Schlüssel bleiben und dass sich alle Profile die Sets teilen. Er bietet "Zuerst ein Backup erstellen?" mit "Backup erstellen" an: der jetzige Stand wird gespeichert, die Zurücksetzen-Schaltfläche wartet, bis die Datei geschrieben ist, und der Dialog bleibt offen. "Abbrechen" ändert nichts. Nach dem Bestätigen: "Zurücksetzen abgeschlossen. Dieses Gerät entspricht jetzt der Sicherung."; der Stand der neuen Lektion ist weg, die gelöschte eigene Lektion ist wieder da, das später geladene Set ist weg, der KI-Schlüssel funktioniert weiter. Einmal im Servermodus und einmal im Browsermodus. | | | |
| TC-1016 | Zurücksetzen mit der Sicherung eines anderen Profils (#3787): eine Sicherung importieren, die unter einem anderen Lernprofil entstand. "Auf die Sicherung zurücksetzen" lässt sich nicht wählen, und der Text darunter nennt den Grund (ein Zurücksetzen würde alles im aktiven Profil durch die Daten des anderen ersetzen). "Zusammenführen" geht weiterhin. | | | |
| TC-1050 | Heruntergeladene Sets als Verweis (#4145): ein Set aus einem Repository herunterladen, dann unter Einstellungen → Daten "Heruntergeladene Inhalte einschließen" aus lassen (die Voreinstellung) und eine Sicherung erstellen. Die Datei ist klein und enthält das Set nicht. Sie online in einen frischen Browser (oder nach "Clear site data") importieren: gleich nach dem Wiederherstellen sagt ein Hinweis, dass das Set aus der Sicherung heruntergeladen wird, danach, dass es heruntergeladen ist; das Set steht mit seinem Fortschritt unter Meine Inhalte. Einmal im Servermodus und einmal im Browsermodus. | | | |
| TC-1051 | Heruntergeladene Inhalte einschließen (#4145): dasselbe mit eingeschaltetem "Heruntergeladene Inhalte einschließen": die Datei ist größer, und das Wiederherstellen braucht kein Netz: mit dem Gerät offline (DevTools → Network → Offline) ist das Set nach dem Wiederherstellen da, nichts wird heruntergeladen. | | | |
| TC-1052 | Offline wiederherstellen (#4145): eine Sicherung, die ohne die Option entstand, bei offline geschaltetem Gerät importieren. Das Wiederherstellen läuft durch; ein Hinweis nennt die Sets, die nicht heruntergeladen werden konnten. Sie erscheinen im Lernpfad als nicht heruntergeladen und lassen sich dort herunterladen, sobald das Gerät online ist. | | | |
| TC-1053 | Eigene Sets gehen immer vollständig hinein (#4145): ein eigenes Set anlegen (einen Import als Lektion speichern), die Option aus lassen und eine Sicherung erstellen. Sie offline in einen frischen Browser einspielen: das eigene Set ist mit seinen Lektionen da. | | | |
| TC-1054 | Zurücksetzen behält ein genanntes Set (#4145): eine Sicherung ohne die Option erstellen, ein weiteres Set herunterladen, dann auf die Sicherung zurücksetzen. Das Set, das die Sicherung nennt, bleibt auf dem Gerät und wird nicht neu heruntergeladen; das nach der Sicherung geladene Set ist weg. Einmal im Servermodus und einmal im Browsermodus. | | | |
| TC-1055 | Ein zurückgehaltenes Set (#4145, #2128): in einem Set lernen, eine Sicherung ohne die Option erstellen, dann die Quelle des Sets eine Version veröffentlichen lassen, die eine Übung mit Fortschritt entfernt (ein Test-Repository). Online in einen frischen Browser wiederherstellen: Das Set wird nicht heruntergeladen, und ein Hinweis sagt, dass seine aktuelle Version Übungen mit Fortschritt ändert. Unter „Meine Inhalte“ steht das Set als nicht heruntergeladen; der Download öffnet die Update-Warnung mit der Anzahl und dem Angebot, zu übernehmen, was noch passt. | | | |
| TC-1056 | Eine nicht verbundene Quelle (#4145): eine Sicherung ohne die Option erstellen, die ein Set eines verbundenen Repositorys nennt, dieses Repository aus den verbundenen Repositorys der Sicherung entfernen (oder über einen Weg wiederherstellen, der sie auslässt) und online wiederherstellen. Ein Hinweis nennt das Set und seine Quelle und sagt, die Quelle unter Einstellungen, Inhalts-Repositories zu verbinden; danach lässt sich das Set unter „Meine Inhalte“ herunterladen. | | | |

## 4. Reihenfolge-Empfehlung

Session A (iPhone) zuerst und in einem Durchgang: A1 (TS-0001), A1b (TS-0127) und A4 (TS-0005 im Gerätemodul) teilen sich den Backup-Round-Trip, TS-0012 wiederholt ihn über GitHub Pages und den Launcher. Damit fällt das älteste Launch-Gate mit den Prüfungen TC-1003, TC-1004 und TC-1014 bis TC-1016 zusammen.

Session B (Ubuntu) erst, wenn die neuen Binaries vorliegen.

## 5. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 1).*
