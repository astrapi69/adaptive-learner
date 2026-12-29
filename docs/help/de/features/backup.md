# Backup und Wiederherstellung

Adaptive Learner kann deinen gesamten Lernzustand in eine einzige
Datei sichern und ihn auf einem anderen Gerät, in einer frischen
Installation oder nach einem Browser-Wechsel wiederherstellen. Du
findest alles unter **Einstellungen → Daten**.

<!-- TODO: Screenshot - Einstellungen → Daten mit den Knöpfen „Sicherung erstellen" und „Aus Sicherung wiederherstellen" -->

---

## Was im Backup steckt

Ein Backup ist ein **vollständiger Snapshot**: alle
Datentabellen (Lernprojekte, Sitzungen, Lektionsfortschritt,
element-genaue Fehler, Gamification mit XP/Serie/Badges,
Missionen, Anki-Karten, Notizen und mehr), **deine eigenen und
deine heruntergeladenen Content-Sets** und ein
**localStorage-Snapshot** (deine Beiträge, eigene Lernpfade und
lokale Einstellungen).

### Heruntergeladene Sets: vollständig oder als Verweis

Deine eigenen Sets kommen immer vollständig ins Backup. Ein Set, das
du heruntergeladen hast, kommt als **Verweis** hinein (seine Quelle,
sein Name und seine Version), wenn seine Quelle beim Erstellen des
Backups antwortet und das Set noch anbietet; beim Wiederherstellen
wird es erneut heruntergeladen. Jedes andere heruntergeladene Set
kommt vollständig hinein: eines, das seine Quelle nicht mehr anbietet,
und eines, dessen Quelle nicht antwortet, etwa weil du offline bist.
So bleibt die Datei klein, und nichts geht verloren, das sich nicht
erneut herunterladen ließe.

Sollen alle heruntergeladenen Sets vollständig ins Backup, etwa vor
dem Umzug auf ein Gerät ohne Internetverbindung, schalte vor dem
Erstellen **Heruntergeladene Inhalte einschließen** ein.

**Auch enthalten:** verbundene Content-Repositories, eingelöste
Einladungen und ob das Learning Repository eingeschaltet ist.
Im Browser-Modus kommen auch die Ergebnisse deiner KI-Inhaltsprüfungen
mit, die Plakette „KI-geprüft" bleibt also erhalten.

**Nicht enthalten** sind zum Beispiel:

- das Zugriffstoken eines privaten Repositorys (gib es nach der
  Wiederherstellung erneut ein);
- der Ordner des Learning Repository, der zum Gerät gehört;
- im Server-Modus Lektionsfortschritt und Sprachaufnahmen, die offline
  entstanden und noch nicht beim Server angekommen sind;
- zwischengespeicherte Suchindizes und Medienlisten, die Zählung des
  Auto-Backups und der Stand der LAN-Synchronisierung.

Die Einstellung, ob Auto-Backup eingeschaltet ist, kommt dagegen mit.
Im Server-Modus merkt sich die App, was offline entsteht, in diesem
Browser: bis zu 50 Änderungen an Lektionsfortschritt und
Sprachaufnahmen; kommen mehr zusammen, fallen die ältesten weg. Sie
überträgt sie von selbst, wenn die Verbindung zurückkommt, während die
App offen ist, oder beim nächsten Start mit Verbindung. Von dem, was offline entsteht, kommt nur ins Backup, was schon beim Server
angekommen ist; erstelle ein Backup im Server-Modus deshalb erst, wenn die
App nach dem Offline-Lernen wieder mit Verbindung lief und die Änderungen
übertragen konnte.

Vor dem Export zeigt die App eine Vorschau **„Dein Backup
enthält …"** mit Datensatz-Zählungen pro Bereich, damit du vor dem
Speichern siehst, was gesichert wird.

---

## Backup erstellen

1. Öffne **Einstellungen → Daten**.
2. Schalte **Heruntergeladene Inhalte einschließen** ein, wenn das
   Backup alle heruntergeladenen Sets vollständig tragen soll
   (vorgegeben ist aus, siehe oben).
3. Drücke **Sicherung erstellen**.
4. Im reinen Browser-Modus kannst du über die
   File-System-Access-API direkt einen Speicherort wählen
   („Auf Datenträger speichern"); unterstützt der Browser das
   nicht, lädt die App die Datei stattdessen herunter.

**Auto-Backup:** Im Lokal-Modus legt die App von selbst Snapshots an:
alle 10 Sitzungen oder alle 7 Tage, je nachdem, was zuerst eintritt. Sie
hält die drei neuesten vor. Das ist von Anfang an eingeschaltet, und du
kannst es ausschalten. Ein heruntergeladenes Backup ersetzt es nicht.

---

## Wiederherstellen

1. **Einstellungen → Daten → Wiederherstellen**.
2. Wähle die Backup-Datei.
3. Die App importiert jede Tabelle und scrollt nach oben zu einer
   **Zusammenfassung pro Tabelle** (hinzugefügt / aktualisiert /
   übersprungen), damit du genau siehst, was eingespielt wurde.

Geht beim Import etwas schief, erscheint ein **dauerhafter
Fehler-Hinweis** (Toast), der nicht von selbst verschwindet - so
übersiehst du keinen Fehler. Im Entwicklermodus (Einstellungen >
Diagnose & Support) enthält die Meldung die technischen Details für einen
GitHub-Issue.

Enthält das Backup heruntergeladene Sets als Verweis, wird zuerst
alles andere wiederhergestellt; danach lädt die App diese Sets herunter,
solange das Gerät online ist. Ein Set, das dieses Gerät schon hat, wird
nicht erneut heruntergeladen. Ein Hinweis nennt die Sets, die sich
nicht herunterladen ließen; lade sie später herunter, wenn du online
bist. Ein Verweis bringt die aktuelle Version des Sets, nicht die
gesicherte, und dein Lernstand geht mit wie nach einer Aktualisierung
des Sets.

Ändert die aktuelle Version eines Sets Übungen, in denen du Fortschritt
hast, wird es nicht heruntergeladen: Lade es unter „Meine Inhalte“
herunter; dort zeigt die App, was sich ändern würde, und bietet an, zu
übernehmen, was noch passt. Ein Set, dessen Quelle auf diesem Gerät
nicht verbunden ist, nennt der Hinweis mit seiner Quelle; verbinde die
Quelle unter **Einstellungen > Daten > Inhalts-Repositories**.

Ist dieselbe Lektion auf diesem Gerät und im Backup, werden beide
zusammengeführt: Eine abgeschlossene Lektion bleibt abgeschlossen,
außer sie wurde nach diesem Abschluss neu gestartet. Von zwei
laufenden Lektionen bleibt die, die weiter gekommen ist. Die
Versuche, das beste Ergebnis und der Verlauf beider Seiten bleiben
erhalten.

### Zusammenführen oder zurücksetzen

Nach der Auswahl der Datei fragt die App, wie das Backup eingespielt wird:

- **Zusammenführen** ist vorausgewählt. Es ergänzt, was diesem Gerät fehlt,
  und löscht nichts. Was du nach dem Backup gelöscht hast, kommt zurück.
- **Auf die Sicherung zurücksetzen** bringt dieses Gerät genau auf den
  Stand des Backups: deinen Lernstand, deine eigenen Lektionen und deine
  heruntergeladenen Sets. Alles, was seit dem Backup dazukam oder geändert
  wurde, wird entfernt und lässt sich nicht zurückholen. Ein Dialog fragt
  vorher nach, bevor etwas geschieht.

Der Bestätigungsdialog bietet zuerst an, ein Backup des jetzigen Stands
zu erstellen. Nimm es, wenn du etwas zurückhaben könntest, das das
Zurücksetzen entfernt.

Ein Zurücksetzen lässt unberührt: deine KI-Schlüssel, die anderen
Lernprofile auf diesem Gerät und die Listen, die sich alle Profile teilen
(Fächer, Abzeichen-Katalog).

Die Sets teilen sich alle Profile eines Geräts. Ein Zurücksetzen ändert sie
deshalb für jedes Profil. Ein Zurücksetzen löscht ein heruntergeladenes Set,
auf das das Backup verweist, nicht, wenn das Gerät es schon hat; es muss
dann nicht erneut heruntergeladen werden.

Ein Zurücksetzen geschieht ganz oder gar nicht. Lässt sich das Backup nicht
vollständig einspielen, wird nichts geändert, und die App sagt es dir.

Ein Backup, das zu einem anderen Profil gehört, lässt sich nur
zusammenführen: Ein Zurücksetzen würde alles in deinem aktiven Profil durch
die Daten des anderen ersetzen.

Werte, die nur in diesem Browser liegen, etwa Anzeige-Einstellungen, werden
wie beim Zusammenführen eingespielt: Was das Backup enthält, ersetzt deinen
Wert, was es nicht enthält, bleibt.

Eine Einstellung, die du nach dem Backup geändert hast, kehrt auf den Wert
des Backups zurück: Das Zurückspielen holt den gesicherten Stand zurück.
Zwei Dinge werden nie überschrieben: das Profil, mit dem dieses Gerät
angemeldet ist, sowie das eigene Diagnose-Protokoll und der Diagnose-Schalter
des Geräts. Ein Backup trägt das Diagnose-Protokoll mit, damit es aus der
Datei gelesen werden kann, aber das Zurückspielen lässt das Protokoll des
wiederherstellenden Geräts unberührt. Das Ein-Klick-Vollbackup unter
**Einstellungen → Daten → Daten-Export** enthält dasselbe wie das Backup unter
**Backup erstellen** mit ausgeschaltetem **Heruntergeladene Inhalte
einschließen**.

---

## Cross-Identity-Import

Du musst **nicht** derselbe Nutzer auf demselben Gerät sein.

- **Auf einem leeren Gerät** spielst du das Backup am besten gleich beim
  Start ein (siehe "Backup beim ersten Login"). Die App übernimmt dann das
  Profil aus dem Backup.
- **Auf einem Gerät, auf dem du schon ein Profil angelegt hast**, kannst du
  das Backup über Einstellungen > Daten importieren. Gehört es zu einem
  anderen Profil, sagt dir der Bestätigungsdialog das vor dem Import. Der
  Lernstand aus dem Backup wird dann deinem **aktiven Profil** zugeordnet
  und mit deinem zusammengeführt: Lektionsfortschritt, Fehler,
  Durchgänge, Aufnahmen, Projekte und Verlauf kommen hinzu, dein eigener
  Fortschritt bleibt erhalten. XP, Serie und Einstellungen übernimmt der
  Import aus dem Backup. Dein aktives Profil bleibt aktiv, es wird kein
  zweites Profil angelegt.

---

## Backup beim ersten Login

Solange die App leer ist, etwa beim ersten Start auf einem Gerät, bietet
die Willkommensseite **Aus bestehendem Backup wiederherstellen** an. So
findest du nach einem Geräte- oder Browser-Wechsel sofort zurück in
deinen Lernfluss.

---

## Beide Speichermodi

Backup und Wiederherstellung funktionieren in **beiden** Speichermodi -
Server (API) und reiner Browser (Dexie/IndexedDB). Das Backup ist eine
**`.alb`-Datei** - ein ZIP-Archiv, das die Datentabellen, den
localStorage-Snapshot, die vollständig getragenen Content-Sets und die
Verweise auf die übrigen bündelt. `.alb`-Dateien nimmt die App unter
Einstellungen → Daten und auf der Willkommensseite einer leeren App an.
Ältere reine JSON-Backups lassen sich weiterhin sauber importieren,
ebenso ältere Backups, die alle heruntergeladenen Sets vollständig
tragen.

Ein Backup aus einer neueren Version der App wird mit allem
wiederhergestellt, was diese Version kennt; ein Hinweis nennt
danach, was übersprungen wurde. Ein Backup, das diese Version
nicht lesen kann, weil sein Format zu neu oder seine Version
unlesbar ist, wird nicht importiert, und eine Meldung sagt, warum.

!!! note "Datenschutz"
    Das Backup bleibt vollständig in deiner Hand. Es wird nur dort
    gespeichert, wohin du es legst - nichts wird an einen Server
    gesendet.

---

## Verwandte Seiten

- [Einstellungen](../user-guide/settings.md) - alle Daten-Aktionen im Überblick
- [Mehrere Content-Repositories](content-repos.md) - verbundene Repos und eingelöste Einladungen reisen mit dem Backup
