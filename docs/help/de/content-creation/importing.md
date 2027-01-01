# Lektionen importieren

Du musst Lektionen nicht Karte für Karte bauen. Unter **Inhalte > Importieren** holst du fertige Lektionen in die App: von einer Chat-KI geschrieben, von anderen erhalten oder aus einer Vokabelliste. Diese Seite zeigt jeden Weg mit einem Beispiel, das du sofort ausprobieren kannst.

---

## Welcher Weg passt?

| Du hast | Nimm | KI-Schlüssel nötig? |
|---|---|---|
| Eine Lektion von einer Chat-KI (ChatGPT, Claude, Gemini ...) | [Lektion importieren](#ai-lesson) | Nein |
| Eine Vokabelliste, auch eine von einer Chat-KI | [Tabelle importieren](#ai-table) | Nein |
| Eine Lektion oder ein Set, das du von anderen erhalten hast | [Lektion importieren](#received-lesson) | Nein |
| Einen Stapel aus Anki (`.apkg`) | [Anki-Stapel importieren](overview.md#import-anki) | Nein |
| Ein Gespräch mit einer Chat-KI | [Schnellanalyse](#conversation) | Ja |
| Einen längeren Text, etwa ein Buchkapitel | [Wissens-Lektion aus Text](overview.md#book-mode) | Ja |
| Einen Einladungscode deiner Lehrkraft | **Einladungscode einlösen** auf derselben Seite | Nein |

„KI-Schlüssel" meint einen Schlüssel, der in der App hinterlegt ist. Für die ersten drei Wege nutzt du die Chat-KI auf ihrer eigenen Webseite oder in ihrer eigenen App, und der Import selbst läuft ohne KI.

**Unsicher?** Für Vokabeln nimm die Tabelle: Sie ist kurz, leicht zu prüfen, und die App baut die Übungen. Nimm die ganze Lektion, wenn du Erklärungen und selbst bestimmte Übungen willst.

---

## Beispiel 1: eine Lektion von einer Chat-KI {#ai-lesson}

### Schritt 1: die KI fragen

Kopiere diesen Prompt in den Chat und ersetze die Wörter in eckigen Klammern. Füge darunter die Beispiellektion ein, damit die KI das Format sieht:

```text
Schreibe eine Lektion für die Lern-App Adaptive Learner.
Thema: [IM CAFÉ BESTELLEN]
Ich spreche: [DEUTSCH]. Ich lerne: [SPANISCH]. Niveau: [A1].

Nutze genau das Format der Beispiellektion unten: dieselben Feldnamen, keine anderen.
- 8 Karten, ein Theorie-Schritt und mindestens fünf Übungen verschiedener Typen.
- Jeder Eintrag in card_ids nennt eine Karte, die unter cards steht.
- Eine matching-Übung hat mindestens drei Paare, eine free_text-Übung mindestens zwei akzeptierte Antworten.
- Schreibe die Erklärungen in der Sprache, die ich spreche.
- Antworte mit dem vollständigen JSON in einem Codeblock.

Beispiellektion:
```

Die Beispiellektion. Du kannst sie auch unverändert importieren, um die Schritte auszuprobieren:

```json
{
  "id": "im-cafe",
  "title": "Im Café",
  "description": "Auf Spanisch etwas bestellen und die Rechnung verlangen.",
  "domain": "language",
  "source_language": "de",
  "target_language": "es",
  "estimated_minutes": 8,
  "cards": [
    { "id": "cafe", "front": "el café", "back": "der Kaffee" },
    { "id": "agua", "front": "el agua", "back": "das Wasser" },
    { "id": "cuenta", "front": "la cuenta", "back": "die Rechnung" },
    { "id": "quisiera", "front": "quisiera", "back": "ich hätte gern" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Höflich bestellen",
      "body": "**Quisiera** heißt *ich hätte gern* und ist höflicher als *quiero* (ich will).\n\n- Quisiera un café. = Ich hätte gern einen Kaffee.\n- La cuenta, por favor. = Die Rechnung, bitte."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Wörter zuordnen",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Ordne jedem spanischen Wort seine Bedeutung zu.",
        "card_ids": ["cafe", "agua", "cuenta"],
        "pairs": [
          { "left": "el café", "right": "der Kaffee" },
          { "left": "el agua", "right": "das Wasser" },
          { "left": "la cuenta", "right": "die Rechnung" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Lücke füllen",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Verlange die Rechnung.",
        "sentence": "La ___, por favor.",
        "blanks": [{ "accept": ["cuenta"] }],
        "card_ids": ["cuenta"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Übersetzen",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "Übersetze: Ich hätte gern einen Kaffee.",
        "accept": ["Quisiera un café.", "Quisiera un café"],
        "card_ids": ["quisiera", "cafe"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Auswählen",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "Welches Wort heißt \"das Wasser\"?",
        "options": [
          { "text": "el agua", "correct": true },
          { "text": "el café" },
          { "text": "la cuenta" }
        ],
        "card_ids": ["agua"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Satz bauen",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Baue den Satz: Ich hätte gern die Rechnung.",
        "tiles": ["Quisiera", "la", "cuenta"],
        "card_ids": ["quisiera", "cuenta"]
      }
    }
  ]
}
```

Einen ausführlicheren Prompt mit Links zur vollständigen Formatbeschreibung findest du unter [Lektionen mit einer KI erstellen](ai-authoring.md).

### Schritt 2: die Antwort kopieren

Kopiere die ganze Antwort der KI. Text vor und nach dem Codeblock stört nicht.

### Schritt 3: importieren

1. Öffne **Inhalte > Importieren** und klicke auf **Lektion importieren**.
2. Klicke auf **Aus der Zwischenablage einfügen**, die App prüft den Text dann sofort. Gibt der Browser die Zwischenablage nicht frei, tippe in das Feld, füge den Text dort ein und klicke auf **Prüfen**. Stattdessen kannst du auch eine gespeicherte `.json`- oder `.txt`-Datei wählen.
3. Die App prüft den Text, bevor sie etwas speichert. Beim Beispiel zeigt sie: `Im Café · ES · Lektionen: 1 · Übungen: 5`.
4. Klicke auf **Importieren**. **Lektion öffnen** startet die Lektion. Die Lektion steht jetzt auf derselben Seite unter **Meine Lektionen**. **Spielen** startet sie, **Bearbeiten** öffnet sie im Lektions-Creator.

Lies die Lektion einmal durch, bevor du damit lernst. Eine KI kann Fehler machen, und die App prüft nur das Format, nicht, ob der Inhalt stimmt.

### Wenn die App „Import nicht möglich" meldet

Die Meldung nennt das erste Problem, auf Englisch. Klicke auf **Meldung für die KI kopieren**, füge sie in denselben Chat ein und setze die korrigierte Antwort wieder in das Feld der App.

| Die Meldung sagt | Was du tust |
|---|---|
| Die Antwort ist unvollständig. | Die Antwort ist abgebrochen. Bitte die KI um die vollständige Lektion oder um eine kürzere. |
| Das sieht nach einer Tabelle aus, nicht nach einer fertigen Lektion. | Du hast eine Tabelle eingefügt. Klicke auf **Weiter mit Tabelle importieren**. |
| Das ist Fließtext, keine fertige Lektion. | Du hast Fließtext eingefügt. Mit **Weiter mit Lektion erstellen** macht die KI in der App daraus eine Lektion, dafür brauchst du einen KI-Schlüssel. Oder bitte die Chat-KI um das JSON. |
| `invalid JSON: ...` | Der Text verletzt das Format an einer Stelle, zum Beispiel fehlt ein Komma. Gib der KI die Meldung. |
| `exercise references unknown card 'cuentas'` | Eine Übung nennt eine Karte, die nicht unter `cards` steht. Gib der KI die Meldung. |
| Einen anderen Feldnamen oder Pfad, etwa `/steps/1/exercise/...` | An dieser Stelle fehlt ein Feld oder ist falsch. `/steps/1` ist der zweite Schritt, gezählt wird ab 0. Gib der KI die Meldung. |

Importierst du eine korrigierte Lektion mit demselben Titel, fragt die App: **Überschreiben** ersetzt die erste Fassung, **Als Kopie importieren** behält beide. Die Kopie beginnt ohne Lernfortschritt.

---

## Beispiel 2: eine Vokabelliste von einer Chat-KI {#ai-table}

Das ist der schnellste Weg, und er braucht keine Datei: Die Tabelle wird direkt eingefügt.

### Schritt 1: die KI fragen

```text
Gib mir 12 spanische Wörter zum Thema Café für Niveau A1 als Tabelle zum Kopieren.
- Erste Zeile: Vorderseite;Rückseite;Beispielsatz
- Ein Wort pro Zeile, Spalten mit Semikolon getrennt, kein anderes Tabellenformat.
- Vorderseite: das spanische Wort mit Artikel. Rückseite: die deutsche Bedeutung.
- Der Beispielsatz enthält genau das Wort aus der ersten Spalte.
- Keine Semikolons in den Texten, keine Nummern, keine Leerzeilen.
```

Die Antwort sieht dann so aus. Du kannst diese Zeilen zum Ausprobieren kopieren:

```text
Vorderseite;Rückseite;Beispielsatz
el café;der Kaffee;Quisiera un café.
el agua;das Wasser;El agua está fría.
la cuenta;die Rechnung;La cuenta, por favor.
la mesa;der Tisch;La mesa está libre.
la leche;die Milch;La leche es para el café.
```

### Schritt 2: einfügen

1. Öffne **Inhalte > Importieren** und klicke auf **Tabelle importieren**.
2. Füge die Zeilen unter **Tabelle einfügen** ein, ohne die Backticks des Codeblocks.
3. Unter **Was steht in den Spalten?** ordnet die App die Spalten selbst zu, weil die erste Zeile sie benennt. Prüfe das. Du kannst jede Zuordnung ändern.
4. Darunter steht, was daraus wird, hier `Karten: 5 · Lektionen: 1`.
5. Gib einen Titel ein, wähle **Gelernte Sprache**, **Deine Sprache** und **Niveau**, und klicke auf **Importieren**.

Die App baut die Übungen aus den Karten. Aus den Beispielsätzen werden Lückentexte und Übungen zur Wortstellung.

### Wenn es nicht passt

- **Der ganze Text steht in einer Spalte.** Die KI hat ihre Tabelle mit senkrechten Strichen geschrieben (`| café | Kaffee |`). Das liest die App nicht. Bitte sie: „Dieselbe Tabelle noch einmal, mit Semikolon getrennt."
- **„Eine Lektion braucht mindestens 4 Karten."** Bitte um mehr Wörter oder prüfe die Spalten.
- **„Ausgelassene Zeilen"** - in diesen Zeilen fehlt die Vorder- oder die Rückseite.

Tabellen aus Excel, LibreOffice und Google Sheets gehen genauso: Zellen markieren, kopieren, einfügen. Wie die App mit Bildern, wiederholten Wörtern und langen Listen umgeht, steht unter [Eine Tabelle importieren](overview.md#import-table).

---

## Beispiel 3: eine Lektion, die du erhalten hast {#received-lesson}

Andere Lernende geben eine Lektion mit **Exportieren**, **Als Content-Set exportieren** oder **Senden** weiter (siehe [Meine Lektionen](../user-guide/my-lessons.md)). Du bekommst eine Datei mit der Endung `.json`, `.zip` oder `.txt`.

1. Speichere die Datei. Entpacke eine `.zip` nicht.
2. Öffne **Inhalte > Importieren**, klicke auf **Lektion importieren** und wähle die Datei. Hast du die Lektion als Text bekommen, füge sie ein.
3. Prüfe die Vorschau und klicke auf **Importieren**.

Passen einzelne Lektionen eines Sets nicht zum Format, sagt die App, wie viele sie übersprungen hat, und importiert die anderen.

---

## Ein Gespräch mit einer Chat-KI {#conversation}

Hast du in einem Chat schon etwas gelernt, kann die App aus dem Gespräch eine Lektion machen. Dafür brauchst du einen KI-Schlüssel.

1. Öffne **Inhalte > Importieren**. Füge das Gespräch unter **Schnellanalyse** ein und klicke auf **Analysieren**, oder lade einen exportierten Chat unter **Datei hochladen** hoch und analysiere ihn auf der Seite, die sich öffnet.
2. Die Analyse schickt das Gespräch an deinen KI-Anbieter. Sieh dir das Ergebnis an und klicke auf **Als Offline-Lektion speichern**.

Mehr dazu unter [Meine Lektionen](../user-guide/my-lessons.md).

---

## Verwandte Seiten

- [Lektionen mit einer KI erstellen](ai-authoring.md) - der ausführliche Prompt und wie du das Ergebnis prüfst
- [Lektionen erstellen - Überblick](overview.md) - der Lektions-Creator und der Tabellen-Import im Einzelnen
- [Meine Lektionen](../user-guide/my-lessons.md) - spielen, bearbeiten, zusammenfassen und exportieren
