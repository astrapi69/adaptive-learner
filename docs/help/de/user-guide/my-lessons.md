# Meine Lektionen: erstellen, speichern, teilen

**Meine Lektionen** sind Lektionen, die *du* erstellst - im selben
offline-spielbaren Format wie heruntergeladene Inhaltssets. Du kannst
aus einem analysierten Chat eine Lektion erzeugen, eine gute adaptive
Lektion zum Wiederholen speichern, eine Lektion zum Teilen
exportieren und von anderen geteilte Lektionen importieren. Diese
Schritte funktionieren offline, und deine Lektionen bleiben auf
deinem Gerät, bis du eine Funktion nutzt, die sie weitergibt, zum
Beispiel einen Beitrag zur Community (Pull Request) oder
„Als Repository teilen", die die Lektion zu GitHub hochladen, oder
eine KI-Prüfung, die ihren Inhalt an deinen KI-Anbieter schickt.

Du findest **Meine Lektionen** auf der Seite **Import** (`/import`),
unter den Knöpfen zum Importieren und Erstellen von Lektionen. Manche
deiner Lektionen erscheinen außerdem unter **Inhalte > Meine Inhalte**
(`/content`) in der Kachelansicht, innerhalb der passenden
heruntergeladenen Inhalte.

---

## Eine Lektion aus einer Chat-Analyse erstellen

1. Importiere einen Chat und **analysiere** ihn (siehe *Import*).
2. Klicke im Analyse-Ergebnis auf **Als Offline-Lektion speichern**.
3. Eine Vorschau zeigt den Aufbau der Lektion - wie viele Übungen und
   Theorie-Schritte, die geschätzte Dauer. Passe bei Bedarf den Titel
   an.
4. Klicke auf **Speichern**. Die Lektion erscheint unter **Meine
   Lektionen**.

Die Lektion entsteht aus dem, was die Analyse gefunden hat:

- **Theorie** aus Thema, Zusammenfassung, Unterthemen, deinen Stärken
  und Schwächen, häufigen Fehlermustern und einem vorgeschlagenen
  Lernplan.
- **Übungen** aus dem extrahierten Vokabular - Zuordnung und
  Übersetzung-eintippen pro Wort, dazu Lückentext und Satz-Ordnen aus
  vorhandenen Beispielsätzen.

Je reichhaltiger die Analyse (besonders Vokabeln mit Beispielsätzen),
desto reichhaltiger die Lektion. Gibt es zu wenige Vokabeln, erhältst
du einen **reinen Theorie-Leitfaden** und einen Hinweis, einen
längeren Chat für mehr Übungsmaterial zu importieren.

Erzeugte Lektionen laufen im normalen Lektions-Viewer mit voller
Bewertung - genau wie eine heruntergeladene Lektion.

---

## Spielen, bearbeiten, löschen

Jede eigene Lektion bietet:

- **Spielen** - im Lektions-Viewer öffnen.
- **Bearbeiten** - öffnet den **Lektions-Creator vorbefüllt** mit den
  Metadaten, Karten und Übungen der Lektion. Enthält ein eigenes Set
  **mehrere Lektionen**, hat jede Lektion in der Liste ihr eigenes
  **Bearbeiten**; im Editor wechselst du über **Lektion in diesem Set**
  zu einer anderen. Buchtext-Lektionen öffnen direkt den Übungs-Editor;
  hinterlegte Buchangaben bleiben erhalten. Beim Speichern wählst du:
  **Änderungen speichern** (überschreibt dieselbe Lektion - dein
  Lernfortschritt bleibt für unveränderte Karten erhalten, geänderte
  starten neu) oder **Als Kopie speichern** (legt eine neue Lektion an,
  das Original bleibt unangetastet). Analyse-basierte Lektionen öffnen
  weiterhin die zugrunde liegende Chat-Analyse. Fremde
  (heruntergeladene) Lektionen bleiben schreibgeschützt.
- **Löschen** - entfernen (mit Bestätigung).

---

## Mehrere Lektionen zu einem Set kombinieren

Über **„Zu einem Set kombinieren"** in „Meine Lektionen" wählst du
mehrere eigene Lektionen per Häkchen aus und fasst sie zusammen -
entweder in ein **neues Set** (Titel, optionale Beschreibung,
Niveau) oder in ein **bestehendes eigenes Set**. Mischt die Auswahl
Sprachen oder Niveaus, weist ein Hinweis darauf hin (das Set
übernimmt die häufigste Kombination - nichts wird blockiert).
Kollidierende Lektionsdateien bekommen automatisch ein
Nummern-Suffix statt sich zu überschreiben. Das kombinierte Set ist
ein normales eigenes Set und lässt sich wie gewohnt spielen,
exportieren und teilen.

---

## Eine adaptive Lektion speichern

Wenn du eine **adaptive Lektion** beendest, erscheint in der
Zusammenfassung die Schaltfläche **Diese Lektion speichern?**. Beim
Speichern wird eine Momentaufnahme abgelegt, die du später aus „Meine
Lektionen" wiederholen kannst - praktisch, wenn eine adaptive Sitzung
besonders nützlich war. Die Momentaufnahme bleibt spielbar, auch wenn
sich der adaptive Generator in einer späteren Version ändert.

---

## Exportieren und teilen

Jede eigene Lektion lässt sich teilen. Exportieren geht ohne Konto; für
den Pull Request an die Community brauchst du ein GitHub-Konto. Ein
GitHub-Token beschleunigt den Pull Request und ist nötig, um ein ganzes
Set als eigenes Repository zu teilen:

- **Exportieren** - die Lektion als einzelne `.json`-Datei
  herunterladen.
- **Als Content-Set exportieren** - ein Content-Set als `.zip`
  herunterladen (Manifest + Lektionen).
- **Senden** - öffnet das Teilen-Menü des Systems. Dort wählst du, wer
  das Set bekommt, zum Beispiel per Messenger oder E-Mail. Die andere
  Person liest es über **Lektion
  importieren** ein. Kann der Browser keine `.zip` teilen, wird es eine
  `.txt`; der Import liest beides. In einem Browser ohne Teilen-Menü für
  Dateien ist der Knopf gesperrt und nennt den Grund; nutze dort
  **Exportieren**.
- **Für die Community bereitstellen** - führt zu einem **Pull Request**
  im offiziellen Inhalts-Repository. Die Lektions-JSON landet am
  richtigen Pfad im Inhaltsbaum, und die Validierung des Repositorys
  läuft automatisch. Der Pull Request ist auf GitHub öffentlich
  sichtbar, sobald er entsteht. Ein Maintainer prüft ihn; übernimmt er
  ihn, können alle die Lektion herunterladen. Der Pull Request entsteht
  auf einem von zwei Wegen:
    - **Ohne Token** - für eine einzelne Lektion öffnet die App den
      Datei-Editor von GitHub am richtigen Pfad, PR-Titel und
      -Beschreibung sind vorausgefüllt. Pfad, Titel und Beschreibung
      stehen in der Adresse, mit der die App den Editor öffnet; GitHub
      erhält sie schon beim Öffnen, bevor du etwas bestätigst. Der
      Inhalt der Lektion steht nicht in dieser Adresse: die App lädt
      die Datei herunter, und du fügst ihren Inhalt im Editor ein. So
      erreicht der Inhalt GitHub erst, wenn du dort bestätigst. Bei
      einem Set mit mehreren Lektionen lädt die App
      die Dateien herunter und öffnet die Upload-Seite von GitHub,
      auf die du sie ziehst. In all diesen Fällen erstellt GitHub den
      Fork und den Pull Request erst, wenn du auf GitHub bestätigst.
    - **Mit GitHub-Token** (Einstellungen > Integrationen, siehe
      [Einstellungen](settings.md#integrationen)) - eine einzelne
      Lektion teilst du, ohne die App zu verlassen: die App forkt das
      Repository, committet die Lektion, öffnet den Pull Request und
      zeigt dir dann den Link. Ein Set mit mehreren Lektionen nimmt
      weiterhin den Weg ohne Token. Lehnt GitHub den Token ab, verweist
      die Meldung auf Einstellungen > Integrationen.
- **Als Repository teilen** - überträgt das ganze Set im
  Content-Repo-Format in einem Commit in ein GitHub-Repository von dir
  (das angelegt wird, falls es noch nicht existiert). Du wählst das
  Repository (`owner/name`) und den Branch und, wenn das Repository neu
  angelegt wird, ob es privat oder öffentlich ist; ein bestehendes behält
  seine Sichtbarkeit.
  Vorher läuft eine Qualitätsprüfung: findet sie Probleme, die die
  Prüfungen eines Content-Repositorys ablehnen würden, listet sie sie
  auf, und der Knopf wird zu **Trotzdem exportieren**. Als Repository
  teilen braucht einen GitHub-Token und geht nur in der Browser-Version
  der App; sonst bleibt der Knopf sichtbar, aber deaktiviert, mit dem
  Grund als Tooltip. Das übertragene Repository kannst du danach als
  Inhaltsquelle verbinden (siehe
  [Content-Repositories](../features/content-repos.md)).

Was du teilst oder exportierst, enthält den Lektionsinhalt, aber
keinen Lernfortschritt und keine Fehlerhistorie aus der App. Was in
der Lektion steht, geht mit, auch Persönliches: zum Beispiel dein
Name, wenn du ihn beim Teilen angibst und anzeigen lässt (er steht
dann in der Lektion und im Pull Request), und bei einer Lektion aus
einer Chat-Analyse alles, was die Analyse gefunden hat, darunter
Vokabeln und Beispielsätze aus deinem Chat, deine Stärken und
Schwächen und deine häufigen Fehlermuster.

---

## Eine Lektion importieren

Jeden Import-Weg mit Beispielen zum Kopieren, auch für Lektionen und
Vokabellisten von einer Chat-KI, zeigt
[Lektionen importieren](../content-creation/importing.md). Kurz gesagt:

Klicke auf der Seite **Import** auf **Lektion importieren**. Füge die
Lektion ein oder wähle eine `.json`-Lektion oder ein Set als `.zip`
oder `.txt`. Die App validiert sie und zeigt eine Vorschau. Bestätige,
um sie zu „Meine Lektionen" hinzuzufügen. Ist sie ungültig, siehst du
einen konkreten Grund statt eines kaputten Imports.

So schließt sich der Kreis: Eine lernende Person exportiert eine
Lektion, eine andere importiert und spielt sie - vollständig offline.

Eine Lektion, die eine Chat-KI geschrieben hat, importierst du genauso:
Kopiere die ganze Antwort und füge sie ein. [Lektionen mit einer KI erstellen](../content-creation/ai-authoring.md)
enthält den Prompt zum Kopieren und die Schritte von der Antwort der
KI bis zur importierten Lektion. Fügst du stattdessen eine Tabelle ein,
bietet die App an, mit **Tabelle importieren** weiterzumachen.
