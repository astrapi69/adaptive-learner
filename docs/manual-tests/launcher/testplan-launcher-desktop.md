# Testplan: Launcher (Desktop) — PRIO 2

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 2
- **Issues**: #2069, #2154, #2167, #4375
- **Stand**: offen
- **Zuletzt geprüft**: 2026-12-29 mit dem Linux-Launcher 2.20.0 in einem Container ([Protokoll](../../audits/manual-testplan-wave4-launcher-2026-12-29.md)). Noch nie von Hand: TC-0052, TC-0053 und Windows.

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | Ubuntu mit Arbeitsoberfläche, für TS-0019 Windows |
| Launcher | die Datei für das eigene System von der [Release-Seite](https://github.com/astrapi69/adaptive-learner/releases/latest), immer aus dem neuesten Release |
| Docker | installiert und gestartet, außer in TC-0080 |
| Internet | für den ersten Download, etwa 120 MB |

## 2. Vor dem ersten Testfall

1. **Eigene Daten sichern.** Benutzt du den Launcher schon selbst, arbeiten die
   Testfälle auf deinem echten Lernstand: In der App „Einstellungen“ > „Daten“ >
   „Sicherung erstellen“ drücken.
2. Unter Linux die Datei ausführbar machen: `chmod +x` und der Name der Datei.
3. Der Launcher ist auf Deutsch eingestellt (Auswahlfeld mit der Weltkugel).

Die untere Knopfreihe passt nicht in das Fenster, wenn es aufgeht (TC-0097).
Deshalb beginnen viele Fälle mit „Das Fenster breit ziehen“.

## 3. Testfälle

### TS-0013 Grundfunktion (Ubuntu)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0078 | **Launcher öffnen**<br>Du brauchst: die App ist nicht installiert (sonst TC-0911 zuerst).<br>1. Den Launcher starten.<br>2. Das Fenster zwei Minuten stehen lassen.<br>3. Das Fenster breit ziehen und „Details anzeigen“ drücken.<br>4. „Über…“ drücken und die Frage verneinen. | zu 1: Genau ein Fenster geht auf. Darin steht „Adaptive Learner ist nicht installiert.“, und der Port ist `8501`.<br>zu 2: Das Fenster ist noch da.<br>zu 3: Im Protokoll steht nur die Zeile „Launcher: docker-app-launcher v…“, kein Hinweis und kein Fehler.<br>zu 4: Die Zeile „App: Adaptive Learner …“ nennt die Version des heruntergeladenen Release.<br>Automatisiert: `launcher/tests/test_launcher.py` (Start der Kommandozeile, Version, Vorgabe-Port); das Fenster selbst öffnet kein Test.<br>Nur von Hand: dass ein Fenster aufgeht und offen bleibt. | | |
| TC-0903 | **System prüfen**<br>Du brauchst: Docker läuft.<br>1. Das Fenster breit ziehen, „Details anzeigen“ und dann „System prüfen“ drücken.<br>2. „Diagnose kopieren“ drücken und in einen Texteditor einfügen. | zu 1: Im Protokoll stehen Zeilen zu Image, Docker, Werkzeugen, Bereitschaft, Port und Zustand. Die letzte Zeile ist grün: „Systemprüfung bestanden - keine Probleme gefunden.“<br>zu 2: Im Texteditor steht derselbe Befund als Text.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_doctor.py`).<br>Nur von Hand: der Lauf gegen das eigene Docker. | | |
| TC-0080 | **Docker läuft nicht**<br>Du brauchst: Linux mit gestopptem Docker: `sudo systemctl stop docker docker.socket`.<br>1. Den Launcher starten.<br>2. „Docker starten“ drücken und das Passwort eingeben.<br>3. Falls sich nichts ändert, „Erneut prüfen“ drücken. | zu 1: Oben steht „Docker läuft nicht. Geprüfter Kontext …“ und darunter `sudo systemctl start docker`. „Installieren“ ist grau, „Erneut prüfen“ und „Docker starten“ sind da.<br>zu 3: Die Meldung ist weg, und „Installieren“ oder „Starten“ lässt sich drücken.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_gui_window.py`).<br>Nur von Hand: das Starten von Docker mit Passwortabfrage. | | |
| TC-0056 | **App installieren ([#2167](https://github.com/astrapi69/adaptive-learner/issues/2167))**<br>Du brauchst: Internet; die App ist nicht installiert (sonst TC-0911 zuerst).<br>1. Das Fenster breit ziehen und „Details anzeigen“ drücken.<br>2. „Installieren“ drücken und das Protokoll beobachten.<br>3. „Im Browser öffnen“ drücken. | zu 2: Während des Downloads kommen laufend Zeilen dazu, und ein Balken bewegt sich. Am Ende steht in Grün „Installation abgeschlossen. Adaptive Learner ist bereit.“, der Balken ist weg, und oben steht „Adaptive Learner läuft auf Port 8501.“ Nirgends steht, dass etwas gebaut wird.<br>zu 3: Der Browser öffnet die App unter `http://localhost:8501`.<br>Automatisiert: `launcher/tests/test_launcher.py` (die Einstellung lädt das fertige Image, statt zu bauen); den Lauf selbst prüft kein Test.<br>Nur von Hand: der ganze Weg vom Download bis zur App im Browser. | | |
| TC-0904 | **Defekte Docker-Anmeldung stört nicht**<br>Du brauchst: die App ist nicht installiert (sonst TC-0911 zuerst), und eine Kopie der eigenen `~/.docker/config.json`, falls es sie gibt.<br>1. In `~/.docker/config.json` nur `{"credsStore": "gibt-es-nicht"}` schreiben.<br>2. Den Launcher neu starten und „Installieren“ drücken.<br>3. Die Datei wieder ansehen.<br>4. Die eigene Datei zurücklegen. | zu 2: Die Installation endet mit „Installation abgeschlossen. Adaptive Learner ist bereit.“, ohne Meldung zu Zugangsdaten.<br>zu 3: Der Inhalt ist unverändert.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/docker/test_credential_error_identity.py`).<br>Nur von Hand: der echte Download mit dieser Datei. | | |
| TC-0906 | **Download abbrechen**<br>Du brauchst: Internet, und das Image ist noch nicht auf dem Rechner. Sonst erst deinstallieren (TC-0911), dann `docker rmi` mit dem Namen aus `docker images` aufrufen.<br>1. Das Fenster breit ziehen und „Details anzeigen“ drücken.<br>2. „Installieren“ und, sobald der Download läuft, „Abbrechen“ drücken.<br>3. „System prüfen“ drücken.<br>4. Noch einmal „Installieren“ drücken. | zu 2: In Rot steht „Abgebrochen. Es läuft jetzt nichts; …“, der Balken ist weg, und „Installieren“ lässt sich wieder drücken.<br>zu 3: Eine Zeile beginnt mit „last operation: install ended cancelled“.<br>zu 4: Die Installation läuft durch bis „Adaptive Learner ist bereit.“<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_operation_end_states.py`).<br>Nur von Hand: der Abbruch eines echten Downloads. | | |
| TC-0907 | **Aktualisierung abbrechen**<br>Du brauchst: die laufende App in der vorherigen Version, installiert mit dem Launcher des vorherigen Release, dazu den neuen Launcher.<br>1. Den neuen Launcher starten, das Fenster breit ziehen und „Details anzeigen“ drücken.<br>2. „Aktualisieren“ und, sobald „Pulling“ erscheint, „Abbrechen“ drücken.<br>3. „Starten“ drücken, danach „Über…“.<br>4. „Aktualisieren“ drücken, danach „Über…“. | zu 2: In Rot steht „Aktualisierung abgebrochen - die App ist jetzt GESTOPPT, …“, und oben steht „Adaptive Learner ist installiert, aber gestoppt.“<br>zu 3: Die App läuft, und „Über…“ nennt die vorherige Version.<br>zu 4: Die App läuft, und „Über…“ nennt die neue Version. Der Lernstand ist noch da.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_operation_end_states.py`).<br>Nur von Hand: der Wechsel zwischen zwei echten Versionen. | | |

### TS-0014 Port

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0088 | **Port-Zeichen und ungültiger Port**<br>Du brauchst: die installierte, laufende App (TC-0056).<br>1. Das Zeichen neben dem Port ansehen.<br>2. Als Port `80` eintragen und „Port übernehmen“ drücken. | zu 1: Das Zeichen ist grün.<br>zu 2: In der Sprache des Launchers steht „Port muss zwischen 1024 und 65535 liegen.“ Die App läuft auf dem alten Port weiter.<br>Automatisiert: noch kein Test.<br>Nur von Hand: die Farbe des Zeichens. | | |

### TS-0015 Portwechsel: Datenmitnahme (#2069)

> TC-0091 und TC-0093 prüfen Tests: [Automatisch geprüfte Fälle](../automated/testplan-automated-cases.md).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0087 | **Port ändern, Lernstand bleibt ([#2069](https://github.com/astrapi69/adaptive-learner/issues/2069))**<br>Du brauchst: die installierte, laufende App und Port `9000` frei.<br>1. „Im Browser öffnen“ drücken und in der App ein Projekt anlegen.<br>2. Im Launcher als Port `9000` eintragen und „Port übernehmen“ drücken.<br>3. „Im Browser öffnen“ drücken.<br>4. Im Browser `http://localhost:8501` öffnen. | zu 2: Nach dem Neustart steht oben „Adaptive Learner läuft auf Port 9000.“<br>zu 3: Die Adresse ist `http://localhost:9000`, und das Projekt ist da.<br>zu 4: Hier ist keine App mehr.<br>Automatisiert: `frontend/src/pages/onboarding/Landing.test.tsx` (die App erkennt den Lernstand auf dem Server wieder); den Portwechsel im Launcher prüft hier kein Test.<br>Nur von Hand: der Portwechsel mit echten Daten. | | |
| TC-0090 | Browser-Speichermodus (Einstellungen > Daten > Speichermodus): Daten anlegen, Port wechseln, neu öffnen | leere App mit Hinweis "Hast du Adaptive Learner schon einmal unter einem anderen Port genutzt?" auf dem Willkommensbildschirm (Daten NICHT gelöscht, nur an den alten Origin gebunden) | | |
| TC-0092 | Wiederherstellung (Browser-Modus): zurück zum alten Port → Einstellungen > Daten > Backup exportieren (`.alb`) → neuer Port → "Aus Backup wiederherstellen" | Sets, Fortschritt, Übungen, Einstellungen wieder da | | |

### TS-0016 Zustände und Fenster

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0058 | **Stoppen und wieder starten**<br>Du brauchst: die installierte, laufende App (TC-0056).<br>1. „Stoppen“ drücken und warten (etwa 10 Sekunden).<br>2. „Starten“ drücken.<br>3. „Im Browser öffnen“ drücken. | zu 1: Während des Stoppens gibt es keinen Knopf „Abbrechen“. Danach steht oben „Adaptive Learner ist installiert, aber gestoppt.“; „Starten“ und „Deinstallieren“ lassen sich drücken, „Stoppen“ und „Im Browser öffnen“ sind grau.<br>zu 2: Oben steht „Adaptive Learner läuft auf Port …“; jetzt sind „Installieren“ und „Starten“ grau.<br>zu 3: Die App öffnet sich mit dem alten Lernstand.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_gui_window.py`, `tests/docker/test_lifecycle.py`).<br>Nur von Hand: der Ablauf mit der echten App. | | |
| TC-0057 | **Launcher ein zweites Mal starten**<br>Du brauchst: der Launcher ist offen.<br>1. Ein anderes Fenster davorlegen.<br>2. Den Launcher noch einmal starten. | zu 2: Kein zweites Fenster geht auf. Das vorhandene kommt nach vorn.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_gui_window.py`).<br>Nur von Hand: ob die eigene Arbeitsumgebung das Fenster nach vorn holt. | | |
| TC-0097 | **Alle Knöpfe sind sichtbar**<br>Du brauchst: das Fenster in seiner Startgröße. Falls es schon verändert wurde: Launcher schließen, in `~/.adaptive-learner` die Datei mit `window_geometry` öffnen und diese Zeile löschen.<br>1. Den Launcher starten und die untere Knopfreihe lesen. | zu 1: Ohne das Fenster zu vergrößern sind alle neun Knöpfe ganz zu lesen: „Aufräumen“, „App-Logs“, „Im Hintergrund“, „Über…“, „System prüfen“, „Diagnose kopieren“, „Supportpaket kopieren“, „Details anzeigen“, „Aktualisieren“.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_gui_window.py`, mit anderer Einstellung).<br>Nur von Hand: die Schrift des eigenen Systems. | | |
| TC-0054 | **Protokoll lesen, Fenster vergrößern und verkleinern**<br>Du brauchst: die installierte, laufende App (TC-0056).<br>1. Das Fenster breit ziehen, „Details anzeigen“ und „System prüfen“ drücken.<br>2. Das Fenster schmaler und wieder breiter ziehen.<br>3. „Details ausblenden“ drücken. | zu 1: Die Zeilen der Prüfung erscheinen im Protokoll.<br>zu 2: Lange Zeilen brechen um, nichts wird abgeschnitten.<br>zu 3: Das Protokoll ist weg, der Knopf heißt wieder „Details anzeigen“.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/test_gui_window.py`).<br>Nur von Hand: die Lesbarkeit. | | |

### TS-0017 Deinstallieren

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0911 | **Deinstallieren, Lernstand bleibt ([#2154](https://github.com/astrapi69/adaptive-learner/issues/2154))**<br>Du brauchst: die installierte, laufende App mit einem Projekt darin.<br>1. Das Fenster breit ziehen, „Details anzeigen“ und dann „Deinstallieren“ drücken.<br>2. Die Frage bejahen.<br>3. Im Terminal `docker ps -a` und `docker volume ls` aufrufen.<br>4. „Installieren“ und danach „Im Browser öffnen“ drücken. | zu 1: Die Frage lautet „Möchtest du Adaptive Learner deinstallieren? Deine Daten bleiben erhalten.“<br>zu 2: Das Protokoll nennt jeden Schritt einzeln mit ✓. Zuletzt steht dort „Deinstallation abgeschlossen. Deine Daten bleiben erhalten.“, und oben „Adaptive Learner ist nicht installiert.“ Einen Knopf „Abbrechen“ gibt es dabei nicht.<br>zu 3: Der Container `adaptive-learner` ist weg, das Volume `adaptive-learner_adaptive-learner-data` ist noch da.<br>zu 4: Das Projekt ist wieder da.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (`tests/docker/test_lifecycle.py`).<br>Nur von Hand: dass echte Daten das Deinstallieren überstehen. | | |

### TS-0018 Aufräumen

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0102 | **Aufräumen löscht keinen Lernstand ([#4375](https://github.com/astrapi69/adaptive-learner/issues/4375))**<br>Du brauchst: Linux, die installierte App und einen Launcher, der neuer ist als 2.20.0. **Mit 2.20.0 und älter nicht ausführen**: Dort löscht das Aufräumen die Daten einer Installation aus dem Quellcode.<br>1. Im Terminal `mkdir -p ~/.local/share/adaptive_learner && touch ~/.local/share/adaptive_learner/probe` aufrufen.<br>2. Mit `docker images` den Namen des App-Images nachsehen und `docker tag <dieser Name> adaptive_learner_old:1` aufrufen.<br>3. Den Launcher neu starten, das Fenster breit ziehen und „Details anzeigen“ drücken.<br>4. „Jetzt aufräumen“ drücken.<br>5. Im Terminal `ls ~/.local/share/adaptive_learner` und `docker images` aufrufen.<br>6. `rm ~/.local/share/adaptive_learner/probe` aufrufen. | zu 3: Der Launcher bietet das Aufräumen von selbst an. Das Protokoll nennt nur `adaptive_learner_old:1`, keinen Ordner.<br>zu 4: Jeder Schritt steht einzeln im Protokoll, zuletzt „Aufräumen abgeschlossen: 1 Artefakt(e) entfernt, …“.<br>zu 5: `probe` ist noch da, `adaptive_learner_old` ist weg, und das Image der App ist noch da.<br>Automatisiert: `launcher/tests/test_launcher.py` (die echte Suche und Löschung lassen die Ordner stehen).<br>Nur von Hand: der Ablauf mit echten Images. | | |

### TS-0011 Zugriff auf Docker (Ubuntu)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0052 | **Docker ohne Berechtigung**<br>Du brauchst: Ubuntu mit laufendem Docker und einem Benutzer, der nicht in der Gruppe `docker` ist: `sudo adduser qatest`, dann als `qatest` anmelden.<br>1. Den Launcher starten. | zu 1: Oben steht „Docker läuft, aber dein Benutzer hat keine Berechtigung …“, und der Knopf „Docker-Zugriff einrichten…“ ist da. „Docker starten“ wird nicht angeboten.<br>Automatisiert: `launcher/tests/test_launcher.py` (der gesperrte Zugang wird als fehlende Berechtigung erkannt).<br>Nur von Hand: das Fenster unter einem echten zweiten Benutzer. | | |
| TC-0053 | **Docker-Zugriff einrichten**<br>Du brauchst: TC-0052 ist ausgeführt, der Launcher ist als `qatest` offen.<br>1. „Docker-Zugriff einrichten…“ drücken, die Frage bejahen und das Passwort eines Administrators eingeben.<br>2. Abmelden, wieder als `qatest` anmelden und den Launcher starten. | zu 1: Vorher warnt die Frage vor Root-Rechten. Danach steht dort „Gruppe 'docker' hinzugefügt. Melde dich jetzt ab und wieder an …“<br>zu 2: Oben steht „Adaptive Learner ist nicht installiert.“, und „Installieren“ lässt sich drücken.<br>Automatisiert: noch kein Test hier; das Paket `docker-app-launcher` prüft es ohne echtes Docker (ein Skript im Container, ohne Fenster).<br>Nur von Hand: die Passwortabfrage und die neue Anmeldung. | | |

### TS-0019 Windows

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0105 | **Launcher unter Windows öffnen**<br>Du brauchst: Windows 10 oder 11.<br>1. Die `.exe` von der Release-Seite laden und doppelklicken. Warnt Windows, „Weitere Informationen“ und „Trotzdem ausführen“ wählen.<br>2. Das Fenster zwei Minuten stehen lassen. | zu 1: Ein einziges Fenster „Adaptive Learner“ geht auf, keine Folge von Dialogen.<br>zu 2: Das Fenster ist noch da.<br>Automatisiert: der Windows-Build startet die `.exe` mit `--version` und prüft ihren Inhalt; das Fenster öffnet kein Test.<br>Nur von Hand: das Fenster und die Warnung von Windows. | | |
| TC-0107 | **Installieren und bedienen unter Windows**<br>Du brauchst: Windows 10 oder 11 mit laufendem Docker Desktop.<br>1. TC-0056 ausführen.<br>2. TC-0087 ausführen.<br>3. TC-0058 ausführen.<br>4. TC-0911 ausführen. | zu 1 bis 4: Alles ist so wie dort beschrieben.<br>Automatisiert: noch kein Test.<br>Nur von Hand: Docker Desktop läuft nur auf einem echten Windows. | | |

## 4. Bekannte Abweichungen in 2.20.0

Diese Punkte weichen im Launcher 2.20.0 vom erwarteten Ergebnis ab. Neu melden
ist nicht nötig, solange sie hier stehen:

- **TC-0097**: Beim Öffnen passen nur drei der neun Knöpfe ganz ins Fenster.
- **TC-0088**: Das Zeichen neben dem Port ist rot, solange die App läuft, und die
  Meldung zum ungültigen Port ist immer englisch.
- **TC-0907**: „Starten“ lädt nach dem Abbruch doch die neue Version, obwohl die
  Meldung die vorherige verspricht.
- **TC-0102**: Das Aufräumen löscht die Daten einer Installation aus dem
  Quellcode (#4375, behoben ab dem nächsten Release).
- Auch beim Stoppen, Ändern des Ports und Deinstallieren beginnt das Protokoll
  mit „Adaptive Learner wird eingerichtet...“.

## 5. Ergebnisse melden

- Jeder Testfall: OK oder BUG, bei BUG mit Bild, System und dem Schritt.
- „Diagnose kopieren“ gehört in jede Fehlermeldung.
