# Testplan: Backup-Akzeptanztest (Launch-Gate)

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

## 2. Setup vor dem ersten Testfall

1. App im Standalone-Modus (iPhone) bzw. Launcher v2.8.2 (Ubuntu) öffnen.
2. Sicherstellen, dass Daten vorhanden sind (Sets, Fortschritt, Einstellungen).
3. Einen Backup-Export durchführen (Settings → Daten → Backup erstellen → `.alb` herunterladen).
4. Die `.alb`-Datei außerhalb der App sichern (Dateien-App / AirDrop / lokaler Ordner).

## 3. Testfälle

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|

### TC-0001 — App mit realen Daten vorbereiten

1. App im Standalone-Modus öffnen.
2. Mindestens ein importiertes Set vorhanden.
3. Lernfortschritt in mehreren Lektionen vorhanden.
4. Ein Set auf „zurückgestellt“ (deferred) setzen.
5. Ein Set abschließen.
6. Eine eigene Übung anlegen.

**Erwartet**: Alle Daten sind in der App sichtbar und nutzbar.

---

### TC-0002 — Backup exportieren

1. Settings → Daten → Backup erstellen.
2. `.alb`-Datei herunterladen.
3. Datei außerhalb der App sichern (Dateien-App / AirDrop).

**Erwartet**: `.alb`-Datei existiert und ist außerhalb der App zugänglich.

---

### TC-0003 — Harter Wipe

1. App-Daten vollständig löschen (Safari-Websitedaten für die Domain entfernen, App neu installieren/öffnen — echte WKWebView-Eviction, nicht `localStorage.clear()`).

**Erwartet**: App ist leer, keine Daten mehr vorhanden.

---

### TC-0004 — Frischen Zustand verifizieren

1. App öffnen.
2. Dashboard / Inhalte prüfen.

**Erwartet**: App ist leer, kein Lernfortschritt, keine Sets.

---

### TC-0005 — Backup importieren

1. Gesicherte `.alb`-Datei auswählen.
2. Import starten.

**Erwartet**: Import läuft durch, kein HTTP 413-Fehler.

---

### TC-0006 — Wiederherstellung prüfen

1. Lernfortschritt vorhanden?
2. Deferred-Markierung vorhanden (der #2050-Pfad)?
3. Abgeschlossenes Set korrekt?
4. Eigene Übung vorhanden?
5. Einstellungen plausibel?

**Erwartet**: Alle Daten aus TC-0001 sind wiederhergestellt.

---

### TC-0007 — Danach eine Lektion weiterlernen

1. Eine Lektion normal starten und durchspielen.

**Erwartet**: Kein Folgefehler nach dem Restore.

---

### TC-0953 — Verbundene Repos und Einladungen (#3412)

1. Vor dem Export ein eigenes Content-Repository verbinden und eine Einladung einlösen.
2. Learning Repository einschalten.
3. Nach Wipe und Import prüfen: Repository und Einladung stehen wieder in Einstellungen > Inhalte.
4. Updates laden wieder.
5. Learning Repository ist eingeschaltet.
6. Ein privates Repo fragt nach seinem Token.
7. Learning-Repository-Ordner ist der Standardordner dieses Geräts.

**Erwartet**: Repo-Konfiguration und Einladung sind nach Restore erhalten.

---

### TC-0954 — KI-Prüfberichte (#3412, Browser-Modus)

1. Vor dem Export für ein Set die KI-Inhaltsprüfung laufen lassen.
2. Set trägt die Plakette „KI-geprüft".
3. Nach Wipe und Import trägt es die Plakette wieder.
4. Keine neue Prüfung und kein API-Aufruf nötig.

**Erwartet**: KI-Prüfplakette ist nach Restore ohne erneuten API-Call vorhanden.

---

### TC-0127 / TC-0899 bis TC-0902 — Recovery-Round-Trip (#2171)

1. Prüfen, ob der Wiederherstellungs-Hinweis von selbst erscheint.
2. Erscheint er mit echten betroffenen Daten: vorher sichern, dann hier prüfen.
3. Erscheint er nicht: Prüfung auf dem Desktop mit Entwicklerwerkzeugen nachholen (iOS-Standalone nicht möglich, braucht Mac).
4. „Wiederherstellen" wählen.
5. Prüfen: Fortschritt zugeordnet, keine verwaisten Zeilen, Zahlen in der Rückmeldung plausibel.
6. Den vor der Wiederherstellung erstellten Backup importieren.
7. Alter Zustand kommt zurück und Hinweis erscheint wieder. Das ist erwartetes Verhalten.

**Erwartet**: Wiederherstellung funktioniert zustandsgesteuert, kein Rollback nötig bei Fund.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0900 | Erscheint er nicht, wandert die Prüfung auf den Desktop, wo der Zustand mit Entwicklerwerkzeugen herstellbar ist (Anleitung: "Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur"). Im iOS-Standalone-Modus ist das nicht möglich, weil dafür ein Mac nötig wäre. | | | |
| TC-0901 | Wiederherstellen wählen, danach prüfen: Fortschritt zugeordnet, keine verwaisten Zeilen, Zahlen in der Rückmeldung plausibel. | | | |

---

### TC-0005 (A5) — Lektion löschen (#2064)

1. In „Meine Inhalte" eine Lektion mit vorhandenem Lernfortschritt löschen.
2. Bestätigungsdialog prüfen: Nennt er den Lernfortschritt (gelernte Karten), nicht nur die Übungszahl?
3. Nach dem Löschen: Lektion weg, keine verwaisten Karten in der Wiederholung, Favorit entfernt, Nummerierung mit Lücke.
4. Backup von VOR dem Löschen importieren: Lektion kommt zurück (Backup ist ein Zeitpunkt).
5. Beide Speichermodi (API + Dexie).

**Erwartet**: Löschung und Restore funktionieren in beiden Speichermodi.

---

### TC-0060 bis TC-0069 — GitHub Pages Backup Round-Trip

1. **TC-0060**: GitHub Pages: Backup erstellen.
2. **TC-0061**: Lokal installieren (Launcher).
3. **TC-0062**: `.alb` von GH Pages importieren → alles übernommen.
4. **TC-0063**: Daten erzeugen: mindestens 2 Sets herunterladen, 3 Lektionen starten, Theme wechseln.
5. **TC-0064**: Export: Settings → Daten → Backup erstellen → `.alb` Datei herunterladen.
6. **TC-0065**: Dateigröße prüfen (sollte >1MB sein wenn Sets geladen).
7. **TC-0066**: Browser-Daten KOMPLETT löschen: DevTools → Application → Storage → „Clear site data", IndexedDB „adaptive-learner" löschen, `localStorage.clear()`.
8. **TC-0067**: App öffnen → Onboarding → „Backup wiederherstellen".
9. **TC-0068**: `.alb` Datei auswählen → Import startet.
10. **TC-0069**: KEIN HTTP 413 Fehler (nginx 50MB Limit gefixt).
11. **TC-0070**: Sets vorhanden (Meine Inhalte → alle zuvor geladenen Sets).
12. **TC-0071**: Fortschritt erhalten (gestartete Lektionen, Scores).
13. **TC-0072**: Settings korrekt (Theme, Sprache, Voice-Einstellungen).
14. **TC-0073**: Lern-Modi Einstellungen erhalten.
15. **TC-0074**: XP + Level korrekt.
16. **TC-0075**: Legacy `.json` Import: altes Backup-Format → funktioniert.
17. **TC-0076**: API-Keys NICHT im Backup (Sicherheits-Check).
18. **TC-0077**: Nach Restore: Provider-Übersicht (Settings → KI) zeigt wiederhergestellte Einstellungen OHNE Reload (settings-refresh-bus, #1769).

**Erwartet**: Vollständiger Backup-Round-Trip über GitHub Pages funktioniert.

---

### TC-0972 — Geräte-Wechsel über Einstellungen (#3785)

1. Auf Gerät B eine Lektion spielen und ein Backup exportieren.
2. Auf Gerät A ein EIGENES Profil anlegen, eine andere Lektion anfangen und pausieren.
3. B's Backup über Einstellungen → Daten importieren.
4. Der Bestätigungsdialog sagt vorher, dass das Backup zu einem anderen Profil gehört.
5. Danach: Profil A bleibt aktiv, B's Lektion zeigt ihren Fortschritt im Lernpfad, A's pausierte Lektion steht weiter unter „Weitermachen", keine Fehlermeldung.

**Erwartet**: Geräte-Wechsel mit fremdem Profil-Backup funktioniert sicher.

---

### TC-1003 / TC-1004 — Versionsprüfung (#3827)

1. **TC-1003**: Ein `.alb` exportieren, die `data.json` daraus entpacken, darin `version` auf `1.99.0` setzen und einen Block `"zukunft": {"x": 1}` ergänzen. Die Datei als `.json` über Einstellungen → Daten importieren. Der Import läuft durch, danach nennt ein Hinweis das Backup-Format 1.99.0 und „übersprungen: zukunft". Ohne den Zusatzblock sagt der Hinweis „Alles darin wurde wiederhergestellt." Ein unverändertes Backup zeigt keinen Hinweis. Einmal im Server- und einmal im Browser-Modus.
2. **TC-1004**: Dieselbe `data.json` mit `version` `2.0.0` importieren → abgelehnt, die Meldung nennt 2.0.0 und 1.x, nichts wird übernommen. Mit `version` `abc` → „Die Formatversion dieses Backups ist nicht lesbar". Beides auch im Onboarding über „Aus bestehendem Backup wiederherstellen".

**Erwartet**: Versionsprüfung erkennt zu neue und unlesbare Backups korrekt.

---

### TC-1014 / TC-1015 / TC-1016 — Zusammenführen oder zurücksetzen (#3787)

1. **TC-1014**: Nach der Auswahl einer Sicherungsdatei unter Einstellungen → Daten bietet „Wie soll die Sicherung eingespielt werden?" die Wahl „Zusammenführen" und „Auf die Sicherung zurücksetzen", gewählt ist „Zusammenführen". Unverändert führt die Schaltfläche zum Wiederherstellen sofort zusammen wie bisher: nichts wird gelöscht, eine nach der Sicherung begonnene Lektion ist noch da.
2. **TC-1015**: Eine Sicherung exportieren; danach eine neue Lektion beginnen, eine eigene Lektion löschen und ein weiteres Set herunterladen. Die Sicherung importieren, „Auf die Sicherung zurücksetzen" wählen: die Schaltfläche heißt jetzt „Auf die Sicherung zurücksetzen" und öffnet einen Dialog, der sagt, was entfernt wird, dass die KI-Schlüssel bleiben und dass sich alle Profile die Sets teilen. Er bietet „Zuerst ein Backup erstellen?" mit „Backup erstellen" an: der jetzige Stand wird gespeichert, die Zurücksetzen-Schaltfläche wartet, bis die Datei geschrieben ist, und der Dialog bleibt offen. „Abbrechen" ändert nichts. Nach dem Bestätigen: „Zurücksetzen abgeschlossen. Dieses Gerät entspricht jetzt der Sicherung."; der Stand der neuen Lektion ist weg, die gelöschte eigene Lektion ist wieder da, das später geladene Set ist weg, der KI-Schlüssel funktioniert weiter. Einmal im Servermodus und einmal im Browsermodus.
3. **TC-1016**: Zurücksetzen mit der Sicherung eines anderen Profils: Eine Sicherung importieren, die unter einem anderen Lernprofil entstand. „Auf die Sicherung zurücksetzen" lässt sich nicht wählen, und der Text darunter nennt den Grund. „Zusammenführen" geht weiterhin.

**Erwartet**: Zusammenführen und Zurücksetzen funktionieren mit korrekten Dialogen und Profil-Checks.

---

## 4. Reihenfolge-Empfehlung

Session A (iPhone) zuerst und in einem Durchgang: A1 (TC-0001 bis TC-0007), A1b (TC-0899 bis TC-0902) und A4 (TC-0060 bis TC-0077) teilen sich den Backup-Round-Trip. Damit fällt das älteste Launch-Gate zusammen mit den TC-1003/TC-1004/TC-1014/TC-1015/TC-1016 Prüfungen.

Session B (Ubuntu) erst, wenn die neuen Binaries vorliegen.

## 5. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 1).*
