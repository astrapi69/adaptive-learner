# Testplan: Launcher (Desktop) — PRIO 2

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 2
- **Issues**: #2069, #2167, #31, #3270, #3169
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | Ubuntu (Launcher-Binary v2.8.2) |
| Version | v2.8.2-Release-Binaries (Launcher ist seit v2.8.0 im IMAGE-Modus, #2167; Engine-Pin docker-app-launcher ^0.25.1) |
| Netzwerk | Internet für Docker-Pull (ghcr.io/astrapi69/adaptive-learner:2.8.2) |
| Benutzer | Testnutzer OHNE docker-Gruppe (`qatest`) |
| Docker | Muss laufen (oder pkexec-Fix verfügbar) |
| Vorab | **Daten sichern**: Backup-Export aus der App + Kopie des Volumes. Sicherung zurücklesen, nicht nur Datei-Existenz prüfen. |

> Nur die v2.8.2-Binaries verwenden, alle älteren sind obsolet.

## 2. Setup vor dem ersten Testfall

1. `--doctor` ausführen: ein Durchgang meldet Konfiguration, Daemon, Werkzeuge, Bereitschaftsblocker, Port und Zustand. Ergebnis notieren.
2. Einen `~/.docker/config.json` mit defektem Credential-Helfer anlegen (bleibt nach Start und Installation unverändert, im Log steht keine Credential-Zeile).
3. App-Daten sichern (Backup-Export + Volume-Kopie).

## 3. Testfälle

### TS-0013 Grundfunktion (Ubuntu)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0078 | `python3 -m adaptive_learner_launcher --debug` → EIN Fenster öffnet | | | |
| TC-0079 | Fenster verschwindet NIE von selbst | | | |
| TC-0080 | Docker-Check als erster Schritt | Hinweis wenn Docker nicht läuft | | |
| TC-0081 | Live-Fortschritt bei Install im Log-Bereich (Zeile für Zeile) | | | |
| TC-0082 | „Image bauen..." sichtbar | Nicht stiller Hintergrund | | |
| TC-0083 | Am Ende | „App ist bereit." in grün | | |

### TS-0014 Port

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0084 | Port-Feld sichtbar | Default 8501 | | |
| TC-0085 | Port editierbar | Wenn gestoppt/nicht installiert | | |
| TC-0086 | Port read-only | Wenn läuft | | |
| TC-0087 | Port WECHSELN: 8501 → 9000 | App erreichbar auf 9000 | | |
| TC-0088 | Port-Indikator | Grün wenn läuft (nicht rot) | | |

### TS-0015 Portwechsel: Datenmitnahme (#2069)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0089 | Servermodus (Default): Daten anlegen, Port wechseln, neu öffnen → Sets + Fortschritt weiter da (Backend-Daten überleben; auf der Landing-Seite via identity.yaml automatisch wiederhergestellt) | | | |
| TC-0090 | Browser-Speichermodus (Einstellungen > Daten > Speichermodus): Daten anlegen, Port wechseln, neu öffnen → leere App mit Hinweis "Hast du Adaptive Learner schon einmal unter einem anderen Port genutzt?" auf dem Willkommensbildschirm (Daten NICHT gelöscht, nur an den alten Origin gebunden) | | | |
| TC-0091 | Der Hinweis verlinkt auf die Hilfeseite "Den Port ändern" | | | |
| TC-0092 | Wiederherstellung (Browser-Modus): zurück zum alten Port → Einstellungen > Daten > Backup exportieren (`.alb`) → neuer Port → "Aus Backup wiederherstellen" → Sets, Fortschritt, Übungen, Einstellungen wieder da | | | |
| TC-0093 | Kanonische Web-Version (astrapi69.github.io, Browser-Modus, kein expliziter Port) | Der Hinweis erscheint NICHT | | |

### TS-0016 Zustände

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0094 | Nicht installiert | [Installieren] sichtbar | | |
| TC-0095 | Läuft | [Im Browser öffnen] [Stoppen] [Deinstallieren] | | |
| TC-0096 | Gestoppt | [Starten] [Deinstallieren] | | |
| TC-0097 | Alle Buttons komplett sichtbar | 620px breit, kein Abschneiden | | |

### TS-0017 Deinstallieren

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0098 | Verbose Output: jeden Container/Image einzeln mit ✓/✗ | | | |
| TC-0099 | Image-Größen | Angezeigt | | |
| TC-0100 | Summary | „X Artefakte entfernt, Y MB freigegeben" | | |
| TC-0101 | Zustand | Wechselt zu „Nicht installiert" | | |

### TS-0018 Cleanup beim Start

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0102 | Findet verwaiste Artefakte | Falls vorhanden | | |
| TC-0103 | User kann auswählen | Lerndaten default AUS | | |
| TC-0104 | Verbose Fortschritt | | | |

### TS-0019 Windows

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0105 | .exe startet | Aus GitHub Release | | |
| TC-0106 | Persistentes Fenster | KEINE Dialog-Kette! | | |
| TC-0107 | Alle Funktionen wie auf Linux | | | |

### TS-0011 Session B: Ubuntu (Launcher-Binary, nach der Launcher-Session)

> Voraussetzung: die v2.8.2-Release-Binaries (der Launcher ist seit v2.8.0 im IMAGE-Modus, #2167; Engine-Pin docker-app-launcher ^0.25.1). Nur diese Binaries verwenden, alle aelteren sind obsolet. **Vorher Daten sichern.** Der Launcher mountet das präfixierte Volume mit der echten Datenbank, der Lauf arbeitet also auf realen Daten: Backup-Export aus der App, zusätzlich eine Kopie des Volumes, erst dann anfangen. Die Sicherung einmal zurücklesen, nicht nur prüfen, dass die Datei existiert.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0052 | Daemon läuft + Testnutzer OHNE docker-Gruppe (qatest): Permission-Meldung + pkexec-Fix-Angebot, NICHT "Docker starten". [seit dem 0.16.0-Fehlschlag ohne realen Beweis] | | | |
| TC-0053 | pkexec-Fix ausführen, echte Neuanmeldung: Zustand wechselt zu "Docker läuft". | | | |
| TC-0054 | Konsole sichtbar, Detection-Zeilen streamen, Text-Wrap korrekt, Fenster resizable. | | | |
| TC-0055 | Branding "Adaptive Learner", About: App 2.8.2 mit Quellen-Label; die angezeigte Launcher-Version notieren (Ist-Wert aus dem v2.8.2-Binary). | | | |
| TC-0056 | Setup läuft durch bis zum erreichbaren App-Frontend im Browser. Beweisziel (Image-Modus): anonymer Pull von ghcr.io/astrapi69/adaptive-learner:2.8.2 und Start - KEIN Build, kein buildx, kein Compose; Pull-Fortschritt sichtbar in der Konsole. | | | |
| TC-0057 | Zweitstart bei laufendem Launcher: fokussiert das bestehende Fenster (#31). | | | |
| TC-0058 | Stoppen, erneut starten, deinstallieren: keine Fehler, Konsole meldet nachvollziehbar. | | | |
| TC-0059 | Portwechsel: nach den drei #2069-Faellen unter "PRIO 2 -> Portwechsel: Datenmitnahme" testen (der fruehere Vorbehalt ist geliefert). | | | |

### Zusätzliche TC-09xx (aus alter Datei)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0903 | Vor dem ersten Klick `--doctor` ausführen: ein Durchgang meldet Konfiguration, Daemon, Werkzeuge, Bereitschaftsblocker, Port und Zustand. Ergebnis notieren. | | | |
| TC-0904 | Eine `~/.docker/config.json` mit defektem Credential-Helfer bleibt nach dem Start und der Installation **unverändert**; im Log steht keine Credential-Zeile. | | | |
| TC-0905 | Fortschrittsbalken | Verschwindet nach Erfolg UND nach Fehlschlag. Ein stehenbleibender Balken ist ein Befund. | | |
| TC-0906 | Bezug abbrechen: Balken weg, die Meldung nennt die behaltenen Schichten, Installation sofort erneut möglich, der zweite Versuch spürbar schneller. | | | |
| TC-0907 | Aktualisierung früh abbrechen: die Meldung sagt, dass die App gestoppt ist und dass Start die vorherige Version zurückbringt. Start drücken und prüfen, dass sie zurückkommt. | | | |
| TC-0908 | Beim Stoppen und Deinstallieren erscheint **kein** Abbrechen-Bedienelement. | | | |
| TC-0909 | Nebenläufigkeitsschutz | Die Notiz, dass er nicht wirken kann, erscheint beim Erststart NICHT. Erscheint sie, zeigt die Konfiguration auf ein unschreibbares Verzeichnis, und das ist ein Befund. | | |
| TC-0910 | Nach einem Abbruch `--doctor` erneut | Die Zeile zum letzten Vorgang zeigt den Abbruch. | | |
| TC-0911 | Deinstallieren | Container und Volume weg, keine Reste unter `~/.config` und `~/.local/share`. | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 2).*
