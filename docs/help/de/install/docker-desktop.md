# Docker Desktop installieren

Adaptive Learner läuft in einem Docker-Container auf deinem
eigenen Rechner. Der Desktop-Launcher startet und stoppt ihn
für dich, aber dafür muss zuerst **Docker** installiert sein
und laufen. Diese Anleitung führt dich durch die Installation von
Docker Desktop.

## Was du brauchst

- Etwa 800 MB Download für Docker Desktop selbst.
- Etwa 110-120 MB Download plus rund 500 MB Speicher für das
  Adaptive-Learner-Image beim ersten Start (das passiert einmalig;
  spätere Starts sind schnell und funktionieren offline).

## Installation

1. Öffne die offizielle Docker-Desktop-Downloadseite:
   [docs.docker.com/desktop](https://docs.docker.com/desktop/).
2. Lade das Installationsprogramm für dein Betriebssystem herunter
   (Windows, macOS oder Linux).
3. Starte das Installationsprogramm und folge den Anweisungen.
   Übernimm die Voreinstellungen, sofern du keinen Grund hast, sie zu
   ändern.
4. Starte Docker Desktop und warte, bis das Wal-Symbol
   "Docker Desktop is running" anzeigt.

## Den Launcher starten

Sobald Docker Desktop läuft, starte den Adaptive-Learner-Launcher
erneut. Er prüft zuerst Docker, lädt dann das Image herunter und
startet die App und bietet zum Schluss einen Knopf
"Im Browser öffnen" an. Auf deinem Rechner wird nichts gebaut - der
Launcher bezieht ein fertig gebautes, geprüftes Image.

Falls Docker beim Start des Launchers noch nicht läuft, zeigt er einen
Hinweis mit einem Knopf "Docker starten", damit du Docker hochfahren
kannst, ohne den Launcher zu verlassen.

Die laufende App ist standardmäßig nur von diesem Rechner aus erreichbar
(`127.0.0.1`). Sie hat keine Anmeldung, darum gibt der Launcher sie
nicht für andere Geräte frei - siehe [Desktop-Launcher
starten](launcher.md).

## Ist Docker sicher zu installieren?

Ja. Docker Desktop stammt von Docker, Inc., einem bekannten
Unternehmen, und wird weltweit von Millionen Entwicklerinnen und
Entwicklern genutzt. Es ist der übliche Weg, containerisierte
Anwendungen auf einem privaten Rechner auszuführen.

Adaptive Learner nutzt Docker ausschließlich, um die eigenen Container
auf deinem Rechner zu betreiben. Deine Lerndaten bleiben lokal; durch
die Installation von Docker werden keine deiner Daten an Docker, Inc.
gesendet. Du kannst Docker Desktop jederzeit über dein Betriebssystem
deinstallieren, wie jede andere Anwendung auch.

## Fehlerbehebung

- **Der Launcher meldet, dass Docker nicht läuft.** Starte Docker
  Desktop, warte auf den Zustand "running" und klicke dann auf
  "Erneut prüfen".
- **Der Port ist bereits belegt.** Der Launcher meldet „Port 8501 ist
  belegt.“ und startet die App nicht. Gib einen anderen Port ein (1024
  oder höher), klicke auf **Port übernehmen** und versuche es erneut.
- **Etwas anderes ist schiefgegangen.** Starte den Launcher erneut mit
  dem Flag `--debug` (unter Windows `adaptive-learner-launcher.exe
  --debug`). Er schreibt die Datei `launcher-debug.log` in den Ordner
  `.adaptive-learner` in deinem Benutzerverzeichnis; hänge sie an deine
  Meldung an:

  ```bash
  ./adaptive-learner-launcher --debug
  ```
