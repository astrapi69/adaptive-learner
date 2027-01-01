# Manueller Testplan - Adaptive Learner

Hier steht, wie man die App von Hand prüft. Der Plan besteht aus sieben
Modulen, jedes ist eine eigene Datei mit nummerierten Testfällen. Beginne mit
PRIO 1 und geh ein Modul von oben nach unten durch, denn viele ältere Testfälle
bauen auf dem vorigen auf.

Zum ersten Mal hier? Lies zuerst den nächsten Abschnitt. Vorwissen über die App
brauchst du nicht.

## Vor dem ersten Testfall

### 1. Die App öffnen

| Was du prüfst | Adresse |
|---------------|---------|
| Den Stand vor der nächsten Version (der Normalfall) | [Vorschau](https://astrapi69.github.io/adaptive-learner-content-test/) |
| Die veröffentlichte App | [Live-App](https://astrapi69.github.io/adaptive-learner/) |
| Die App mit eigenem Server | Der [Launcher](../help/de/install/launcher.md) öffnet sie, sonst `http://localhost:8501` |

Vorschau und Live-App laufen ganz im Browser. Die Testfälle nennen das
„Browser-Modus“ oder „Dexie“. Mit eigenem Server liegen die Daten in einer
Datenbank auf dem Rechner, das heißt „Server-Modus“ oder „API“. Verlangt ein
Testfall beide, führe ihn zweimal aus. Nennt er keinen, genügt die Vorschau.

> **Öffne Vorschau und Live-App zum Testen nur in einem privaten Fenster** (in
> Chrome heißt es Inkognito). Beide benutzen im Browser denselben Speicher: Was
> du in der Vorschau änderst oder löschst, ist auch in der Live-App geändert
> oder gelöscht. Lösche im normalen Fenster deshalb nie die Websitedaten von
> `astrapi69.github.io`, sonst ist dein eigener Lernstand weg.

- Alles aus einem privaten Fenster ist weg, sobald du alle privaten Fenster
  schließt. Bring einen Testfall zu Ende, bevor du schließt.
- Verlangt ein Testfall, die Browserdaten zu löschen („Clear site data“),
  schließe stattdessen alle privaten Fenster und öffne ein neues.
- Speichert die App im privaten Fenster nichts, nimm ein eigenes Browserprofil
  oder ein anderes Gerät.
- Manche Testfälle brauchen die App auf dem Home-Bildschirm des Handys. Das geht
  nicht aus einem privaten Fenster. Erstelle vorher in der App, mit der du
  selbst lernst, eine Sicherung: „Einstellungen“ > „Daten“ > „Sicherung
  erstellen“.

### 2. Einmal einrichten

In jedem neuen privaten Fenster ist die App leer. So richtest du sie ein:

1. „Deutsch“ wählen und „Lernreise beginnen“ drücken.
2. Bei „Dein Name“ und bei „Thema“ `Test` eintragen, dann „Projekt anlegen und
   Assessment starten“ drücken.
3. „Direkt loslegen“ drücken. Das „Dashboard“ erscheint.

Hinweise, die zwischendurch aufgehen, etwa zum Spielmodus oder zu einem
KI-Anbieter, gehören nicht zum Testfall. Schließe sie mit dem X oder mit
„Später“.

### 3. Sich zurechtfinden

- „Inhalte“ > „Importieren“ heißt: erst „Inhalte“ drücken, dann „Importieren“.
- Das Menü mit „Dashboard“, „Inhalte“, „Fortschritt“ und „Einstellungen“ steht
  am Computer in der oberen Leiste. In einem schmalen Fenster und am Handy
  öffnet es der Knopf mit den drei Strichen links oben.
- „Inhalte“ hat vier Bereiche: „Entdecken“, „Meine Inhalte“, „Importieren“ und
  „Erstellen“.
- Eigene Lektionen stehen unter „Inhalte“ > „Importieren“ in der Liste „Meine
  Lektionen“. Die Liste erscheint erst, wenn es eine eigene Lektion gibt.
- Am Handy zeigen die Knöpfe unter „Importieren“ nur Bilder: Pfeil nach oben für
  „Lektion importieren“, Tabelle für „Tabelle importieren“, offenes Paket für
  „Anki-Stapel importieren“, Sprechblase für „Chat importieren“, Stapel für
  „Anki-Export“, Landkarte für „Lernpfad“. In der Liste „Meine Lektionen“ haben
  die Knöpfe auch am Handy Namen.
- In den „Einstellungen“ steht die Liste der Bereiche links. Am Handy öffnet sie
  der Knopf „Einstellungs-Navigation“. Sicherungen und verbundene
  Content-Repositories liegen unter „Daten“, die KI-Anbieter unter „KI“.
- Auch die beiden Knöpfe unter „Sichern und Exportieren“ zeigen am Handy nur
  Bilder: Pfeil nach unten für „Sicherung erstellen“, Pfeil nach oben für „Aus
  Sicherung wiederherstellen“.

### 4. Testdateien holen

Braucht ein Testfall eine Datei, ist sie dort verlinkt. Der Link öffnet sie auf
GitHub, ein Konto brauchst du dafür nicht.

- Am Computer: rechts über dem Inhalt auf den Knopf mit dem Pfeil nach unten
  drücken („Download raw file“).
- Am Handy: rechts über dem Inhalt auf die drei Punkte drücken, dann auf
  „Download“. Siehst du nur Text, scrolle erst nach oben.

Danach liegt die Datei im Ordner „Downloads“, auf dem iPhone in der App
„Dateien“. Der gelbe Hinweis über einer CSV-Datei („No commas found“) ist
harmlos.

### 5. Einen Testfall lesen und das Ergebnis melden

- „Du brauchst“ nennt, was du vorher bereitlegst. Danach kommen nummerierte
  Schritte. Unter „Erwartetes Ergebnis“ gehört „zu 3“ zu Schritt 3.
- Ist alles wie beschrieben, ist der Testfall OK. Sonst ist er ein BUG: Notiere
  die Nummer des Testfalls und des Schritts, was du stattdessen siehst, dein
  Gerät und deinen Browser, und mach einen Screenshot.
- Drück auf die Nummer in Klammern hinter dem Titel: Sie öffnet das Issue auf
  GitHub. Schreib das Ergebnis dort als Kommentar, bei mehreren Nummern in das
  erste. Dafür brauchst du ein kostenloses Konto. Bei älteren Testfällen ist die
  Nummer kein Link: Öffne die [Liste aller
  Issues](https://github.com/astrapi69/adaptive-learner/issues?q=is%3Aissue) und
  such dort nach ihr.
- Hat ein Testfall keine Nummer in Klammern, meldest du nur einen BUG: Öffne
  dafür ein [neues
  Issue](https://github.com/astrapi69/adaptive-learner/issues/new) und nenne die
  Nummer des Testfalls.
- „Automatisiert“ nennt den Test, der dasselbe schon ohne Menschen prüft. „Nur
  von Hand“ nennt, was nur ein Mensch prüfen kann. Ist die Zeit knapp, beginne
  damit.
- Ältere Testfälle sind noch kürzer beschrieben und nennen ihren Test nicht.
  Führe sie ganz aus.

## Die Module

| PRIO | Modul | Inhalt |
|------|-------|--------|
| 1 | [Backup-Akzeptanztest](backup/testplan-backup-acceptance.md) | Launch-Gate, Restore, Zusammenführen/Zurücksetzen, Versionenprüfung |
| 2 | [Launcher (Desktop)](launcher/testplan-launcher-desktop.md) | Grundfunktion, Port, Portwechsel, Zustände, Deinstallation, Cleanup, Windows |
| 3 | [Content-Qualität](content/testplan-content-quality.md) | Native-Speaker-Stichprobe: Übersetzungen, Fachbegriffe, KI-Fehlerkorrektur |
| 4 | [Übungstypen und Spielmodus](ux/testplan-ux-learning-exercises-games.md) | Übungstypen, Testmodus, Lern-Modi, Spielmodus (Maskottchen, Sounds, Spannung, Arcade, Tickets, Bonus-Lektionen, Juice) |
| 4 | [Einstellungen und Lektionen erstellen](ux/testplan-ux-learning-settings-create.md) | Settings-Tabs, Bereichsleiste und Deep-Link, Zusammenfassung, Korrekturrunde, Create-Lesson-Wizard, Übungseditor mit Vorschau, Karten-Bild-Upload, Lesson-Player, Diagnose-Sonde, KI-Prüfung, Plugins |
| 4 | [Inhalte und Dashboard](ux/testplan-ux-learning-content-hub.md) | Content Hub, Discover, Dashboard, Diagnose & Support, Update-Schutz, Ausmusterung, Wiederherstellung, Download-Sichtbarkeit, Löschen, Social Sharing, Tabellen-Import, Senden, Statistik |
| 4 | [Geräte, Server und KI](devices/testplan-ux-learning-devices-server.md) | iPhone, Android, Desktop-PWA, Themes, Server-Modus, Landeseite, Rechtstexte, Docs-Site, Selektiver Datenexport, Avatar-Galerie, Runner-Hülle (Wiederholung/Zufall/Endlos/Adaptiv/Fehler wiederholen), AI Features |

Die zugehörigen Issues stehen am Anfang jedes Moduls.

## Nummern der Testfälle

Jeder Testfall hat eine feste Nummer (`TC-XXXX`), jede Gruppe von Testfällen
auch (`TS-XXXX`). Eine Nummer ändert sich nie und wird nie neu vergeben, deshalb
kannst du sie in Issues und Kommentaren nennen. Die Nummern stehen in den
Modulen, nicht hier. Neue vergibt `python3 scripts/testplan_ids.py --assign`,
nie von Hand.

Wie ein Testfall geschrieben wird, steht in der
[Vorlage](templates/testplan-template.md).

## Automatisch geprüfte Fälle

Fehlt in einem Modul eine Nummer, prüft diesen Fall schon ein Test. Welcher das
ist, steht unter [Automatisch geprüfte
Fälle](automated/testplan-automated-cases.md). Du musst dort nichts tun.

## Automatisierte Tests

Sie laufen in der CI und mit `make test`. Was sie abdecken und wie man sie
startet, steht unter [Testing](../developer/testing.md).
