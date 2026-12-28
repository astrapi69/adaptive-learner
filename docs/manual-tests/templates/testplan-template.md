# Vorlage für den manuellen Testplan

Erst steht hier, wie ein Testfall geschrieben ist, darunter das Gerüst für eine
neue Moduldatei.

## So ist ein Testfall geschrieben

Der Maßstab: Jemand, der die App noch nie gesehen hat, führt den Testfall allein
aus und weiß danach, ob das Ergebnis stimmt. Was für alle Fälle gilt (App
öffnen, einrichten, Dateien holen), steht einmal unter
[Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall)
und wird im Testfall nicht wiederholt.

Ein Testfall ist genau eine Tabellenzeile. Innerhalb einer Zelle trennt `<br>`
die Zeilen.

Die Spalte „Schritt“:

1. Der Titel in Fettschrift, dahinter in Klammern das Issue als Link. Gilt der
   Fall nur am Handy, steht `[MOBILE]` davor.
2. „Du brauchst:“ nennt Gerät, Dateien und Vorbedingungen. Eine Datei liegt
   unter `e2e/fixtures/` und ist verlinkt, nie nur beschrieben. Ohne Angabe gilt
   die Vorschau im Browser: Braucht der Fall den eigenen Server oder beides,
   steht es hier. Braucht der Fall nichts, fällt die Zeile weg.
3. Die Schritte, nummeriert, je Schritt eine Handlung mit ihrem Ziel. Knöpfe und
   Felder heißen wie in der App und stehen in „Anführungszeichen“. Was
   einzutippen ist, steht wörtlich als `Code`. Wörter aus dem Quelltext wie
   `cloze_mode` kommen nicht vor.

Die Spalte „Erwartetes Ergebnis“:

1. „zu 3:“ sagt, was nach Schritt 3 zu sehen ist, Meldungen im Wortlaut. „Wie
   gewohnt“ oder „richtig“ hilft niemandem, der die App nicht kennt. Soll etwas
   gleich bleiben, lässt ein Schritt davor den alten Wert notieren. Ein Schritt,
   nach dem nichts zu prüfen ist, fällt weg.
2. „Automatisiert:“ nennt den Pfad des Tests und in Klammern, was er abdeckt. Der
   Test trägt umgekehrt die Nummer des Falls im Titel, zum Beispiel
   `TC-1067: the word bank fills the blanks`. Gibt es keinen, steht da „noch
   kein Test“.
3. „Nur von Hand:“ sagt, was allein ein Mensch prüfen kann, etwa ein echtes
   Gerät, ein eigenes Urteil oder ein fremdes Programm. Deckt der Test alles ab,
   steht da „nichts, eine Stichprobe genügt“.

Braucht ein Fall mehr als etwa zehn Schritte oder prüft er zwei verschiedene
Dinge, wird er geteilt. Führe jeden neuen Fall in beiden Sprachen einmal genau so
aus, wie er dasteht, bevor du ihn einträgst.

Beispiel:

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-XXXX | **Farbschema wählen ([#4320](https://github.com/astrapi69/adaptive-learner/issues/4320))**<br>Du brauchst: ein Handy.<br>1. „Einstellungen“ öffnen und bis „Farbschema“ scrollen.<br>2. „Graphite“ antippen. | zu 2: Die Farben der App ändern sich sofort, und die Seite springt nicht.<br>Automatisiert: `e2e/dexie/document-scroll.spec.ts` (die Seite bleibt an ihrer Stelle).<br>Nur von Hand: das Wischen auf einem echten Handy. | | |

## Nummern

Nur die Tabellenzeile legt die Nummer eines Falls fest. Überschriften und
Fließtext nennen Nummern höchstens als Verweis. Die deutsche und die englische
Datei tragen dieselben Nummern.

Ein neuer Fall oder eine neue Suite steht zuerst als `TC-XXXX` oder `TS-XXXX` in
beiden Dateien, in derselben Reihenfolge. `python3 scripts/testplan_ids.py
--assign` gibt beiden die nächste freie Nummer aus
`docs/manual-tests/testplan-ids.json`, nie von Hand. Nummern werden nie
wiederverwendet und nie geändert (#4056).

## Gerüst für eine neue Moduldatei

Die englische Fassung liegt als `<name>-en.md` daneben. Beide kommen in die
Tabelle „Die Module“ der Übersicht.

```markdown
# Testplan: [TITEL] - [PRIO]

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: [1|2|3|4]
- **Issues**: #[NNN], #[NNN]
- **Stand**: [offen / abgeschlossen]
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | [iPhone / Android / Desktop / Ubuntu / beliebig] |
| Version | [aktueller develop-Stand / vX.Y.Z / Launcher vX.Y.Z] |
| Netzwerk | [WLAN / Internet für Docker-Pull / offline] |
| Inhalt | [welche Sets, Lektionen, Repos, KI-Key nötig] |
| Speichermodi | [BEIDE prüfen (API + Dexie) / nur eines] |

## 2. Setup vor dem ersten Testfall

1. [Schritt 1]
2. [Schritt 2]

> Notizen, Warnungen oder Abhängigkeiten.

## 3. Testfälle

### TS-XXXX Suite-Name

> Optional: Ort, Vorbedingung oder Hinweis zur ganzen Suite.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-XXXX | … | … | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.
```
