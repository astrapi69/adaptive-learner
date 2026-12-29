# Inhaltslektionen und Wiederholungen

Eine **Inhaltslektion** ist eine kleine, handgefertigte
Lerneinheit (meist 5–10 Minuten), die aus einem öffentlichen
Lektionssatz heruntergeladen wird. Sie läuft in einem
eigenen Viewer, nicht in der KI-Chat-Sitzung. Nach der
Lektion merkt sich die App genau, welche Wörter, Paare oder
Phrasen du falsch beantwortet hast, und plant sie für eine
gezielte Wiederholungssitzung später ein.

Lektionen sind ein **alternativer Lernweg**, der keinen
KI-API-Schlüssel benötigt - ideal zum Ausprobieren der App
oder für Inhalte, bei denen kuratiertes Material besser
funktioniert als freier Chat.

---

## Woher Lektionen kommen

Lektionen leben in **Inhaltssätzen** - kleinen Bündeln, die
in öffentlichen GitHub-Repos veröffentlicht sind. Der
**Set-Browser** unter `/content` listet jeden verfügbaren
Satz auf; klicke einen an, um ihn herunterzuladen. Der Satz
wird lokal zwischengespeichert (im Dateisystem bei Backend-
Betrieb, in IndexedDB im reinen Browser-Modus), sodass du
nach dem ersten Download offline lernen kannst.

Bietet eine Quelle einen Satz, den du heruntergeladen hast, nicht
mehr an, bleibt er mit deinem Fortschritt in deinen Inhalten, und du
kannst weiter damit lernen; die App weist dich einmal darauf hin. Es
zählt nur eine Quelle, die geantwortet hat: Solange eine Quelle
offline oder nicht erreichbar ist, ändert sich nichts. Eine
Datensicherung enthält einen solchen Satz vollständig, weil er sich
nicht mehr herunterladen lässt.

Lädst du eine neue Version eines Satzes herunter, kann der Autor Übungen
geändert haben, die du schon lernst. Würde dich das Fortschritt kosten,
fragt die App vorher: Sie nennt, wie viele Wiederholungskarten und
gespeicherte Lektionen nicht mehr passen. **Gelernten Fortschritt
übernehmen** behält, was sich sicher zuordnen lässt, **Aktuelle Version
behalten** lässt alles, wie es ist, und **Trotzdem aktualisieren** lädt
die neue Version. Automatische Aktualisierungen halten einen solchen Satz
zurück, bis du ihn über seinen Knopf **Aktualisieren** bestätigst.

Die gebündelte Bibliothek wächst über mehrere Content-Sprachen
und Domänen; den aktuellen Bestand zeigt der Set-Browser.
Jedes Release bringt neue Sets hinzu - siehe
das
[Set-Repo](https://github.com/astrapi69/adaptive-learner-content)
für den aktuellen Katalog.

---

## Lernmodi

Du kannst eine einzelne Lektion - oder einen ganzen Satz -
in verschiedenen **Modi** spielen. Ein Modus, den du in einer
Lektion wählst, gilt für diese Lektion; deinen Standardmodus
legst du in den Einstellungen fest (siehe unten). Der Modus wird
am Versuch gespeichert, sodass Fortschritt und Statistik wissen,
wie du geübt hast:

- **Üben** - der entspannte Standardmodus. Alle
  Lernhilfen bleiben an: Hinweise, die Theorie-Wiederholung,
  das Vorlesen und das Aufdecken der Lösung.
- **Prüfen** - Abruf unter realistischen Bedingungen. Hinweise,
  Theorie-Wiederholung, Vorlesen und das Aufdecken der Lösung sind
  ausgeblendet; das Feedback kommt gebündelt am Ende, mit einer
  eigenen **Ergebnisansicht**, einem
  **Bestanden/Nicht-bestanden-Urteil** gegen eine konfigurierbare
  **Bestehensschwelle** und **50 % mehr XP** als beim Üben, ob du
  bestehst oder nicht. Bringt das Set eigene Bewertungsregeln mit,
  gelten in der Prüfung diese statt deiner Bestehensschwelle: ein
  Bestanden/Nicht-bestanden mit der Grenze des Sets, eine Note oder
  ein Prozentwert mit empfohlener Grenze. Die Ergebnisansicht sagt
  dann, dass die Regeln des Sets angewendet wurden. Vor der ersten
  Antwort erinnert ein Hinweis daran, dass du erst am Ende siehst,
  ob eine Antwort richtig war, und nicht zurückblättern kannst.
- **Auf Zeit** - ein Countdown pro Übung. Die
  Schwierigkeit ist wählbar: **Entspannt** (2× Zeit),
  **Normal** oder **Schnell** (0,7× Zeit). Läuft die Zeit
  ab, wird die Antwort gesperrt; am Ende erhältst du
  Zeit-Statistiken (in der Zeit beantwortet, Durchschnitt /
  schnellste / langsamste).
- **Fehler trainieren** - wiederholt nur die Übungen, die
  du zuvor falsch hattest. Der Einstieg ist gesperrt und
  erscheint, sobald du Fehler zum Trainieren hast.
- **Rückwärts** - dreht die Übungsrichtung um
  (z. B. produzieren statt erkennen). Übungstypen, die sich
  nicht umkehren lassen, werden in ihrem Originalformat
  gezeigt.
- **Zufall** - mischt und verschachtelt die
  Reihenfolge, damit du dich nicht auf reines
  Muskelgedächtnis verlassen kannst.
- **Endlos** - liefert fortlaufend Übungen für
  einen offenen Übungslauf.

Unter **Einstellungen > Lernen > Lektionsmodus** legst du den
**Standardmodus** (Üben, Prüfen oder Auf Zeit), die
Bestehens-Grenze der Prüfung und die Zeitmodus-Schwierigkeit
fest.

---

## Der Lektionsablauf

Öffne einen Satz, wähle eine Lektion, und der
**Lektions-Viewer** führt dich Schritt für Schritt durch
jede Karte und Übung:

1. **Karten** präsentieren Material zum Lesen. Klick auf
   "Weiter", wenn du bereit bist.
2. **Übungen** prüfen, was du dir gemerkt hast. Die
   Kern-Typen:
   - **Zuordnen** - tippe eine Kachel an und dann ihr
     Gegenstück in der anderen Spalte (Wort ↔ Übersetzung);
     du kannst auf beiden Seiten beginnen. Beide
     Kacheln eines gefundenen Paares teilen sich eine
     **eigene Farbe** und ein **Nummern-Badge**, sodass die
     Zuordnung farbenblind-sicher erkennbar ist (nicht nur
     über Farbe), und das Auflösen eines Paares spielt eine
     kurze **Animation**, damit die Verbindung leicht zu
     verfolgen ist. Um ein Paar zu ändern, tippe eine
     gepaarte Kachel an und dann ihren neuen Partner: Das
     Paar wird umgehängt. Ist der neue Partner schon
     gepaart, tauschen die beiden Paare ihre Partner, die
     Zahl der Paare sinkt also nie. Ein Antippen allein
     trennt kein Paar; **Strg/Cmd+Z** macht das zuletzt
     gebildete Paar rückgängig.
   - **Bildauswahl** - wähle das Bild, das zum Hinweis
     passt.
   - **Freitext** - tippe die Antwort.
   - **Wort-Kacheln** - setze einen Satz aus Kacheln
     zusammen.
   - **Lückentext** - fülle die Lücken in einem Satz (auch
     gezielt aus deinen Fehlern erzeugt, siehe unten).
   - **Multiple Choice** - wähle eine oder (je nach Aufgabe)
     mehrere richtige Antworten.

   Dazu kommen **Erweiterungs-Typen**, die ein Set mitbringen
   kann: Kategorisierung, Fehlerkorrektur, Leseverständnis,
   benoteter Quiz und **Audio-Diktat** (hören, dann
   transkribieren).

Trägt eine Übung eine vom Autor vergebene **Schwierigkeit**,
zeigt ein kleines Badge die Stufe (**Leicht / Mittel /
Schwer**). Es ist reine Transparenz: Du siehst, warum der
adaptive Generator eine Karte früher oder häufiger
vorschlagen kann - an Bewertung oder Reihenfolge ändert das
Badge nichts.

Eine **Lückentext**-Lücke gibt es in vier Spielarten: Antwort
*eintippen*, eine Option aus einer Liste *auswählen*, die Lücken
aus einer [Wortbank](#word-bank) füllen, oder - wenn
mehrere Antworten richtig sind - **„Alle zutreffenden
auswählen"** (eine Mehrfachauswahl-/Checkbox-Lücke, die nur dann
als richtig gewertet wird, wenn du genau die korrekte Menge
ankreuzt - nicht mehr und nicht weniger). Mit der
Mehrfach-Antwort-Variante können Autoren Fragen wie *„Welche davon
sind Primzahlen? 2, 4, 5, 9"* schreiben, ohne einen eigenen
„Multiple-Choice"-Übungstyp.
Wenn du selbst eine Lektion baust, wählst du im Übungs-Editor zwischen
Eintippen, Option auswählen und Wortbank und trägst dort auch die
falschen Antworten ein.

Eine Fortschrittsanzeige oben verfolgt, wie weit du in der
Lektion bist. Du kannst jederzeit aufhören - dein
Fortschritt wird pro Schritt gespeichert und setzt dort
fort, wo du aufgehört hast. Ausnahme ist die Prüfung: Eine
angefangene Prüfung zählt nur in einem Zug, deshalb beginnt
sie beim erneuten Öffnen von vorn. Auch eine Runde, die in
einem anderen Modus begonnen wurde, setzt nicht als Prüfung
fort, und eine Prüfungsrunde nicht als Übung; die Lektion
beginnt dann neu. Den Modus kannst du bis zur ersten Antwort
einer Runde noch wechseln.

### Lückentext mit Wortbank {#word-bank}

Eine **Wortbank** ist eine Auswahl fertiger Wörter unter einem Satz mit
Lücken. Statt die Antwort zu tippen, setzt du in jede Lücke das passende
Wort. Oft stehen mehr Wörter da, als der Satz Lücken hat: Die übrigen
sind falsch und bleiben liegen.

| Teil | Beispiel |
|---|---|
| Satz | `Wir ___ am Samstag ___ Kino.` |
| Wortbank | `geht`, `ins`, `gehen`, `in die` |
| Richtig | Wir **gehen** am Samstag **ins** Kino. |

So löst du die Übung:

1. Tippe ein Wort an. Es füllt die nächste leere Lücke und wird in der
   Wortbank blass.
2. Passt es nicht, tippe die gefüllte Lücke an: Das Wort geht zurück in
   die Wortbank.
3. Sind alle Lücken gefüllt, tippe auf **Prüfen**. Richtige Lücken
   werden grün, falsche rot.

Mit der Tastatur gehst du mit **Tab** zu einem Wort und setzt es mit
**Enter** ein.

Bei den **Wort-Kacheln** baust du den ganzen Satz aus Kacheln. Bei der
Wortbank steht der Satz schon da, nur die Lücken sind offen.

Wie du selbst eine solche Übung baust, steht unter
[Einen Lückentext mit Wortbank anlegen](../content-creation/overview.md#word-bank-exercise).

### Enter-Shortcut

Du kannst die ganze Lektion über die Tastatur bedienen:
**Enter** prüft eine beantwortete Übung und geht dann zum
nächsten Schritt; Freitext- und Lückentext-Felder senden auf
Enter ab (kein Zeilenumbruch). Steuerelemente, die Enter
selbst brauchen, behalten Vorrang. Der Shortcut ist in
**Einstellungen → Lernen** umschaltbar (standardmäßig an) und
gilt auch im Fehler-Replay („Fehler wiederholen").

### Beispiel- und Theorie-Links

- **Beispiel ansehen:** Ein Theorieschritt kann einen
  optionalen Link zu einem ausführlichen Beispiel tragen, der
  als „Beispiel ansehen"-Schaltfläche erscheint.
- **Theorie nochmal lesen:** Eine Übung zeigt einen dezenten
  Link zur nächstgelegenen vorangehenden Theorie; von dort
  bringt dich „Zurück zur Übung" wieder an die Aufgabe. So
  schlägst du eine Regel nach, ohne den Faden zu verlieren.

### Vorlesen in der Lektion

Theorie-Schritte lassen sich vorlesen: über den Vorlesen-Knopf des
Schritts, über **„Alle vorlesen"** oder, mit **„Automatisch vorlesen"**
in den Lektionsoptionen, bei jedem Schritt von selbst. Solange
vorgelesen wird, zeigt ein kleiner Player Pause/Weiter sowie den
vorherigen und den nächsten Schritt. Das **X** beendet das Vorlesen für
diese Lektion; ist „Automatisch vorlesen" an, liest die App in der
nächsten Lektion wieder vor. Dauerhaft schaltest du es mit dem Schalter
**„Automatisch vorlesen"** aus.

Haben dein Gerät und dein Browser keine Stimme für die Sprache der
Lektion, sind die Vorlesen-Knöpfe gesperrt und melden **„Keine Stimme
für ... verfügbar"**. Installiere in den Einstellungen deines
Betriebssystems eine Stimme für diese Sprache und lade die App neu.

### Die Zusammenfassung

Wenn die letzte Übung abgeschlossen ist, erscheint die
**Lektions-Zusammenfassung**:

- Eine **Sterne-Bewertung von 0–3** basierend auf deinem
  Ergebnis:
  - **3 Sterne** ≥ 90 % richtig
  - **2 Sterne** ≥ 75 %
  - **1 Stern** ≥ 50 %
  - **0 Sterne** unter 50 %

  In einer Prüfung mit eigenen Bewertungsregeln des Sets
  entfällt die Sterne-Bewertung; dort gilt das Urteil des
  Sets.
- Eine **Übungs-für-Übung-Aufschlüsselung** (die Antworten-Übersicht
  in der ausführlichen Auswertung), die zeigt, welche Übungen du
  bestanden hast und welche Fehler enthielten (mit der richtigen Antwort
  für die falschen).
- **„Fehler korrigieren (N)"**, solange Fehler dieses Durchgangs offen
  sind (siehe Korrektur-Runde unten).
- **Nächste Lektion**, **Erneut üben** und **Zurück zur
  Inhaltsübersicht** als Schaltflächen, damit die nächste Aktion einen
  Klick entfernt ist.

Schaffst du 3 Sterne beim ersten Versuch, spielt eine
kleine Feieranimation. (Wenn du die OS-Einstellung
"Bewegungen reduzieren" aktiviert hast, respektiert die
Animation das.)

### Die Zusammenfassung anpassen

Wähle, welche Bereiche die Abschluss-Zusammenfassung zeigt und in
welcher Reihenfolge, unter **Einstellungen → Lernen**. Die Bereiche
sind: Ergebnis und Statistik, XP-Belohnung, Favoriten-Hinweis,
Ergebnis teilen, Antwort-Übersicht, Ergebnis-Export, „Warum du diese
verpasst hast", die Korrekturrunde und Nächste-Schritte-Vorschläge.
Voreingestellt sind nur Ergebnis und XP-Belohnung: die kompakte
Fassung, die am Telefon auf einen Bildschirm passt. Alles Weitere
öffnet der Knopf **„Ausführliche Auswertung"** direkt unter der
Überschrift, ohne die Einstellung zu ändern. Die „Weiter"-Aktionen
bleiben stets sichtbar.

### Ergebnis exportieren

In der **Ausführlichen Auswertung** bietet die Zusammenfassung
**„Ergebnis kopieren"** und **„Als Datei speichern"**. Beide
erzeugen einen **Markdown-Report** mit deinem Punktestand, einer
Fehler-für-Fehler-Aufschlüsselung (deine Antwort + die richtige
Antwort) und den noch schwachen Bereichen. Der Report eignet sich
zum Einfügen in einen KI-Assistenten, der dir gezielt weiterhelfen
soll. Der Export ist ein reiner Erzeuger ohne Backend und
funktioniert in beiden Speichermodi.

---

## Element-genaue Fehlerverfolgung

Jede falsche Antwort in jedem Übungstyp schreibt eine Zeile,
die auf das **konkrete Element, das du verfehlt hast**,
verweist - das einzelne Wort, Paar oder die Phrase. Die App
merkt sich NICHT nur "du hast 6/10 in Lektion 3 erreicht";
sie merkt sich "du hattest besonders mit *bonjour* und
*merci* zu kämpfen".

Wenn du dasselbe Element **3 Mal hintereinander** richtig
beantwortest, wird es als **gemeistert** markiert - und aus
der Wiederholungs-Warteschlange entfernt. Wenn du ein
gemeistertes Element später falsch beantwortest, **rutscht
es zurück** in die Warteschlange. Eine verfehlte Meisterung
ist eine vergessene Meisterung.

---

## Die Wiederholungs-Warteschlange

Wenn du eines oder mehrere Elemente hast, die eine
Wiederholung brauchen, erscheint die **Wiederholungs-Karte**
auf dem Dashboard. Sie zeigt:

- Wie viele Elemente fällig sind
- Wie viele **überfällig** sind (nach dem geplanten
  Wiederholungsdatum)
- **Wiederholungssitzung öffnen** für eine fokussierte Mini-Sitzung und
  **Schnell-Review** für dasselbe mit höchstens 5 Elementen

Die Planung verwendet drei Stufen, basierend darauf, wie
oft du das Element hintereinander richtig beantwortet hast:

| Korrekte Serie | Nächste Wiederholung |
|---|---|
| 0 | 1 Tag später |
| 1 | 3 Tage später |
| 2 | 7 Tage später |
| 3 (gemeistert) | aus der Warteschlange entfernt |

Innerhalb der Warteschlange sortieren die Einträge sich:
**überfällige zuerst**, dann nach **Fehleranzahl absteigend**,
dann nach **jüngstem Fehler zuerst**. So steigen die
Elemente, mit denen du am meisten kämpfst, nach oben.

### Prüfungsmodus-Bonus

Ein Element im **Prüfungsmodus** richtig zu beantworten ist ein
stärkerer Beleg für Behalten als ein Treffer in entspanntem Üben -
du hast es unter Druck und ohne sofortiges Feedback abgerufen.
Daher verdient ein im Prüfungsmodus bestandenes Element ein
**längeres nächstes Wiederholungs-Intervall** als dieselbe richtige
Antwort im Übungsmodus. (Das ist das Spiegelbild zur Hinweis-
Nutzung, die das Intervall *verkürzt*.) Der Bonus greift in beiden
Speichermodi, sodass auch reine Browser-Lernende dieselbe Planung
bekommen.

---

## Wiederholungssitzungen

Eine Wiederholungssitzung unter `/review/:setId`
synthetisiert eine **Mini-Lektion im Flug** aus den
obersten Einträgen deiner Warteschlange. Gemischte
Strategie:

- Hast du ein Wort ursprünglich in einer **Zuordnungs**-
  oder **Bild-Auswahl**-Übung verfehlt, machst du genau
  diese Übung erneut (mit frischer Mischung - kein reines
  Muskelgedächtnis).
- Hast du etwas in **Freitext** oder **Wortkacheln**
  verfehlt, versucht die Wiederholung, eine **Lückentext**-
  Übung zu erzeugen, die exakt das verfehlte Wort
  anvisiert. Dasselbe Wissen in anderer Form -
  Flexibilität wird trainiert, nicht nur das Wiederholen
  eines speziellen Übungsformats.
- Falls für ein Element kein sauberer Lückentext gebaut
  werden kann (z. B. wenn der Original-Prompt die Antwort
  nicht im Satz enthielt), spielt die Wiederholung
  geräuschlos die Originalübung ab. Du bekommst nie einen
  kaputten oder leeren Schritt.

Jeder Schritt einer Wiederholung kommt aus einer deiner Lektionen.
Hat diese Lektion vor der Aufgabe einen Theorieteil, zeigt der
Schritt **„Theorie nochmal lesen"**: Der Knopf öffnet die Theorie
dieser Lektion samt ihrem Titel in einem Fenster. Schließt du es,
bist du wieder am selben Schritt, deine Eingabe und dein
Fortschritt bleiben erhalten.

Wenn du eine Wiederholungssitzung abschließt, läuft
dieselbe Bewertungs- + Sterne- + Element-Verfolgungs-
Maschinerie. Meistere 50 Elemente durch Wiederholungen und
du verdienst das Abzeichen **Wiederholungsmeister**.

## Korrektur-Runde am Lektionsende

Wenn du eine Lektion mit Fehlern abschließt, zeigt die kompakte
Zusammenfassung direkt über den Weiter-Aktionen **„Fehler korrigieren
(N)"**; N ist die Zahl der Fehler dieses Durchgangs, die noch offen
sind. Der Knopf öffnet die **Korrektur-Runde** gleich mit der ersten
Übung und ändert keine Einstellung. In der **ausführlichen Auswertung**,
oder wenn du den Abschnitt unter **Einstellungen → Lernen →
Zusammenfassung nach Lektionen** anhakst, steht die Runde als Abschnitt
**„Fehler ausbessern"** in der Zusammenfassung und öffnet sich mit
**„Jetzt ausbessern"**. Sie nimmt bis zu fünf konkrete Fehler aus
dieser Lektion und bietet jeden als frischen Lückentext an, der genau
das verfehlte Wort / den verfehlten Artikel anvisiert.

- **Jederzeit überspringbar.** Die Weiter-Aktionen bleiben sichtbar -
  die Korrektur-Runde ist freiwillige Übung, kein Gate.
- **Erscheint nur, wenn es etwas zu korrigieren gibt.** Lektionen mit
  perfektem Punktestand überspringen sie vollständig. Lassen sich die
  Fehler nicht zu einem sauberen Lückentext umformen (selten), heißt
  der Abschnitt **„Wiederhole deine Fehler"**, und du machst dort die
  verfehlten Übungen noch einmal.
- **Jeder abgeschlossene Lückentext zählt zur
  Beherrschung.** Die Korrektur-Runde schreibt dieselben
  Element-Verfolgungs-Datensätze wie die Hauptlektion;
  deine Serie auf diesen Elementen rückt Richtung
  3-richtig-Beherrschungsschwelle.

Am Ende erscheint eine kurze "{n} Elemente verbessert"-
Zeile, damit du den Effekt deiner zusätzlichen Übung
siehst.

Nach der Runde, oder sobald ein Fehler dieses Durchgangs korrigiert ist,
erscheint darunter **„Deine Korrekturen"**: „Erster Versuch: X von Y
richtig", „N von M korrigiert" und jeder Fehler mit seinem Stand
(**Korrigiert** / **Noch offen**), deiner ersten Antwort neben der
richtigen und, solange er offen ist, der Erklärung der Übung. Dieselbe
Übersicht zeigt das Ende von **„Fehler wiederholen"**, wenn du es aus
der Zusammenfassung geöffnet hast. In der kompakten Zusammenfassung
steht „N von M korrigiert", sobald etwas korrigiert ist; sind alle
Fehler korrigiert, verschwindet der Knopf „Fehler korrigieren (N)". In
der **ausführlichen Auswertung** tragen die Antworten-Übersicht und
„Warum du diese verpasst hast" bei jedem Fehler die Marke
**Korrigiert** oder **Noch offen**; ein korrigierter Fehler bleibt dort
stehen.

## Visuelles Diff-Feedback

Falsche Freitext- und
Wortkachel-Antworten zeigen jetzt eine **Token-genaue
Diff** zwischen deiner Eingabe und der kanonischen
Antwort. Drei Farben, nie nur Farbe allein:

- **Rot durchgestrichen** - was du geschrieben hast und
  nicht hingehört (mit einem ×-Marker für farbenblinde
  Nutzer:innen).
- **Grün** - was die kanonische Antwort enthält und du
  übersehen hast (mit einem +-Marker).
- **Gelb** mit Pfeil → - ein leicht falsches Wort,
  dargestellt als `dein-wort` → `erwartet`.

Screenreader lesen jede Markierung als Satz in deiner UI-Sprache vor,
etwa „Zu viel: …", „Fehlt: …" oder „Geschrieben: …, erwartet: …"; die
sichtbaren Zeichen überspringen sie.

Dieselbe Diff erscheint in der Zusammenfassung der
Lektion in der Aufschlüsselung jeder Übung - für jede
Freitext- oder Wortkachel-Antwort, deren Nutzer-Eingabe
der Speicher kennt.

---

## XP und Abzeichen

Jede abgeschlossene Lektion verdient XP nach einer
Sterne-Formel:

- **30 XP** Basis
- **+10 XP pro Stern** erreicht (0 → 0, 1 → +10, 2 → +20,
  3 → +30)
- **+20 XP Bonus**, wenn du 3 Sterne beim ersten Versuch
  erreichst (jeder Schritt mit Versuche = 1, keine
  Wiederholungen)
- Derselbe **tägliche Serien-Multiplikator** wie bei
  Chat-Sitzungen (+25 % pro Tag in Folge, bei 7 Tagen
  gedeckelt)

Vier neue Abzeichen schalten sich rund um Lektionen frei:

- **Erste Lektion** - schließe deine erste Inhaltslektion
  ab.
- **10 Lektionen abgeschlossen** - schließe 10
  Inhaltslektionen ab.
- **3-Sterne-Serie** - erreiche drei Lektionen in Folge mit
  3 Sternen.
- **Wiederholungsmeister** - beherrsche 50 Elemente durch
  verteilte Wiederholung.

Lektionsabschlüsse zählen auch für deine **tägliche Serie**,
sodass das Lernen mit Inhaltslektionen die Heatmap auf
dieselbe Weise füllt wie Chat-Sitzungen.

---

## Speichermodi

Lektionen funktionieren in **beiden** Speichermodi - API
(Backend) und Dexie (nur Browser / GitHub Pages).
Element-genaue Fehlerverfolgung und SRS-Planung laufen
identisch gegen IndexedDB im reinen Browser-Modus, sodass
Nutzer:innen, die die öffentliche GitHub-Pages-Seite
besuchen, die volle Wiederholungsschleife ohne Backend
bekommen.

Auch die Gamification ist angeglichen: Im
reinen Browser-Modus verdienst du für abgeschlossene
Lektionen **dieselben XP und Lektions-Abzeichen** wie im
Server-Modus - die Stern-, Serien- und Abzeichen-Logik ist
in TypeScript portiert und gegen identische Goldwerte
abgesichert. Es gibt keinen Funktionsunterschied mehr
zwischen den Modi beim Lektionsabschluss.

---

## Datenschutz

Alle Lektionsfortschritte, Element-Fehler-Zeilen,
Wiederholungs-Warteschlangen-Zustände und Planungsdaten
werden gespeichert: im Lokal-Modus in deinem Browser (IndexedDB),
im API-Modus in der Datenbank des Backends, mit dem die App
verbunden ist; wer dieses Backend betreibt, hat Zugriff darauf.
Lektionsfortschritt und Sprachaufnahmen, die im API-Modus offline
entstehen, warten bis zur Übertragung in deinem Browser (siehe
[Backup](../features/backup.md)).
Teile davon erhalten andere nur, wenn eine Funktion sie braucht.
Ein Beispiel ist die KI-Chat-Sitzung: Lektionen selbst nutzen
keine KI, aber eine KI-Chat-Sitzung schickt deinem KI-Anbieter
unter anderem deine abgeschlossenen Lektionen mit ihren
Ergebnissen sowie deine letzten Fehler, jeder mit deiner Antwort,
der richtigen Antwort und der Zahl, wie oft du ihn gemacht hast.
Eine Sitzung aus einem importierten Chat schickt statt deines
Fortschritts die Analyse und den Verlauf dieses Chats. Wann
welche Daten an andere gehen, beschreibt die
[Datenschutzerklärung](../legal/privacy.md).
