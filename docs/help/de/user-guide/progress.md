# Fortschritt

Die Fortschritts-Seite ist die Detailansicht deiner Lerndaten, aufgeteilt
in drei Tabs:

- **Übersicht** - deine Sitzungen mit der KI: Diagramme und die
  Sitzungshistorie.
- **Statistik** - deine Lektionen und Wiederholungen: Zeit, Genauigkeit,
  Schwachstellen.
- **Meine Pfade** - deine Lehrpläne, siehe [Curriculum](curriculum.md).

## Übersicht: deine Sitzungen

Dieser Tab zeigt Lernsitzungen mit der KI, nicht Lektionen. Solange du
keine Sitzung abgeschlossen hast, sind seine Abschnitte leer.

1. **Verstehen und Stress über Zeit** - ein Liniendiagramm der beiden
   Bewertungen, die du am Ende jeder Sitzung abgibst.
2. **Methodenverteilung** - ein Balkendiagramm mit der Anzahl der
   Sitzungen pro Methode.
3. **KI-Schritt-Bewertung** - siehe den nächsten Abschnitt.
4. **Sitzungshistorie** - eine Zeile pro abgeschlossener Sitzung, die
   neueste oben: Datum, Methode, Verstehen, Stress und Dauer. Deine
   Sitzungsnotiz steht unter der Zeile, so formatiert, wie du sie
   geschrieben hast.

Darunter erstellt **Lernmaterialien (NotebookLM-ready)** aus deinen
Sitzungen Lernfragen und einen Lernleitfaden und packt sie für NotebookLM.

### KI-Schritt-Bewertung

Während einer Sitzung beurteilt die KI nach deinen Antworten, ob du für
den nächsten Schritt bereit bist. Dieser Abschnitt fasst das zusammen:

- **Ø KI-Konfidenz** - wie sicher sich die KI bei ihrem Urteil war.
- **Mal sagte die KI 'noch nicht bereit'** - wie oft du auf demselben
  Schritt geblieben bist. Bei dichtem Stoff ist das normal.
- **Schritt-Vorwärts** - wie oft du weitergegangen bist.
- **Schritt-Rückwärts** - wie oft die KI dich einen Schritt zurückgeführt
  hat. Das steht nur da, wenn es vorgekommen ist.
- **Meiste Zeit bei** - der Schritt, auf dem du die meiste Zeit verbracht
  hast. Viel Zeit auf Schritt 3 (Fehler) kann heißen, dass der Stoff viele
  Fallen hat; viel Zeit auf Schritt 1 (Input), dass du dichten Stoff
  langsam liest.

## Statistik: deine Lektionen und Wiederholungen

Oben stehen **Lernzeit**, **Abgeschlossene Lektionen**,
**Durchschnittliche Genauigkeit** und **Aktuelle Serie**. Darunter:

- **Behalten bei fälliger Wiederholung** - siehe den nächsten Abschnitt.
- **Bereiche zum Verbessern** - was du am häufigsten falsch machst, mit
  deiner letzten Antwort. **Üben** öffnet eine Wiederholung dieses Sets.
- **Aktivität (letzte 90 Tage)** - wie viele Lektionen du an jedem Tag
  abgeschlossen hast.
- **Fortschritt pro Sprachpaar** - wie viel deiner heruntergeladenen Sets
  du abgeschlossen hast, pro Sprachpaar und Niveau.

### Behalten bei fälliger Wiederholung

Diese Karte zeigt, ob du etwas noch weißt, wenn seine
Wiederholung fällig wird:

- **Behalten bei fälliger Wiederholung** - der Anteil der fälligen
  Antworten, die ohne Tipp richtig waren, zum Beispiel „18 von 24
  fälligen Antworten richtig".
- **Behaltene Antworten je Lernstunde** - dieselben Antworten, geteilt
  durch die Zeit in Lektionen und Wiederholungen. Das zeigt, was deine
  Lernzeit bringt, nicht nur, wie lang sie war.

Jede Antwort auf eine fällige Wiederholung zählt, auch die nach einem
Fehler. Bis zur ersten beantworteten fälligen Wiederholung zeigt die
Karte eine Näherung aus deinen früheren Antworten oder sagt, dass es noch
keine gibt. Welche der beiden Zahlen du siehst, steht unter dem Wert.

## Exporte

Drei Export-Typen über Einstellungen > Daten > Sichern und
Exportieren > Export, alle in
identischer Shape über beide Speichermodi:

- **Lernfortschritt (vollständige Übersicht)** - dein Methodenprofil,
  deine Projekte mit Durchschnittswerten, Methodenverteilung und
  Methodenwechseln sowie die letzten Sitzungen, als Markdown oder PDF.
- **Sitzungsdetail** - Transkript einer einzelnen Sitzung
  + Bewertung + Schritt-Evaluationen.
- **Curriculum-Übersicht** - der Themenbaum + Lektions-
  Zusammenfassungen eines einzelnen Curriculums.

Die Berichte erscheinen in deiner UI-Sprache, in jeder Sprache, die
die App anbietet.

PDF öffnet den Druckdialog deines Browsers; wähle dort „Als PDF
speichern".

## Datenschutz-Erinnerung

Im Lokal-Modus liest die Fortschritts-Seite aus IndexedDB und
zeigt dir, was du in diesem Browser persistiert hast. Im
Server-Modus liest sie aus der SQLite-Datenbank des FastAPI-
Backends. In beiden Fällen wird nichts hier jemals an einen
Drittanbieter-Analytics-Dienst geschickt.
