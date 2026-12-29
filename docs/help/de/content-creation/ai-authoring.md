# Lektionen mit einer KI erstellen

Eine Chat-KI kann eine Lektion für dich schreiben, aber nur, wenn sie das Lektionsformat kennt. Die meisten Chat-KIs können nur öffentliche Webadressen lesen, ein Dateipfad in diesem Repository hilft ihnen nicht. Diese Seite nennt die öffentlichen Adressen, die du weitergibst, einen Prompt zum Kopieren und wie du das Ergebnis prüfst, bevor du es verwendest.

---

## Welche öffentlichen Links du der KI gibst

Füge diese Adressen in den Chat ein:

- **Formatleitfaden** (Zusammenfassung der Lektionsdatei Feld für Feld): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON-Schema** (die maschinenlesbare Definition, maßgeblich für Feldnamen und Typen): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Beispiellektion** (eine kleine, gültige Lektion als Vorlage für die Form): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Kann die KI keine Links öffnen, füge stattdessen den Inhalt der drei Dateien in den Chat ein.

## Prompt zum Erzeugen

Kopiere den Prompt, ersetze die Wörter in eckigen Klammern und sende ihn ab:

```text
Du schreibst eine Lektion für die Lern-App Adaptive Learner.
Lies zuerst diese drei öffentlichen Dateien und halte dich genau daran:
1. Formatleitfaden: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON-Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Beispiellektion: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Aufgabe: Schreibe eine Lektion zum Thema [THEMA] für Lernende, die [SPRACHE DER ERKLÄRUNGEN] sprechen. Niveau: [NIVEAU]. Domäne: [language oder das Fachgebiet]. Bei einer Sprachlektion ist die gelernte Sprache [ZIELSPRACHE].

Regeln:
- Antworte nur mit einer JSON-Datei, in einem einzigen Codeblock, ohne Text drumherum.
- Die Datei muss gegen das JSON-Schema gültig sein. Verwende keinen Schlüssel, den das Schema nicht kennt.
- Pflichtfelder auf oberster Ebene sind `id`, `title` und `steps`. Ergänze `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` und `cards`, wie es der Formatleitfaden beschreibt.
- Alle IDs sind kurze Kebab-Case-Slugs und innerhalb ihrer Art eindeutig. Die `id` der Lektion entspricht dem Dateinamen ohne `.json`.
- Mindestens ein Theorie-Schritt mit einem Markdown-`body` und mindestens fünf Aufgaben von mindestens zwei verschiedenen Typen.
- Jeder Eintrag in `card_ids` nennt eine Karte, die in `cards` existiert.
- `free_text` hat mindestens zwei akzeptierte Antworten, `matching` mindestens drei Paare, `multiple_choice` mindestens zwei Optionen mit genau einer richtigen.
- Füge keine `stable_id`-Felder und keinen `$schema`-Schlüssel hinzu.
- Schreibe echte Zeichen (ä, é, ñ, ß), niemals ASCII-Ersatz.
- Bei einer Sprachlektion müssen gelernte Sprache und Erklärsprache verschieden sein.
- Nenne nur Fakten, deren du sicher bist. Wenn du unsicher bist, lass den Punkt weg.
```

## Das Ergebnis vor der Verwendung prüfen

- Lies die Lektion selbst. Eine KI kann Fakten erfinden oder nur eine von mehreren richtigen Antworten zulassen; du verantwortest den Inhalt.
- Die App prüft das Format beim Import der Lektion (siehe unten). Bevor du Lektionen als Set veröffentlichst, kopiere außerdem die [Inhaltsvorlage](https://github.com/astrapi69/adaptive-learner-content-template), lege die Datei in ein Set und führe `make validate` (Struktur und Schema) und `make lint` (die Regeln der Engine und die Qualitäts-Mindestmaße) aus. Beides steht in der [Einstiegsanleitung](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md) der Vorlage. <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Lass optional eine zweite KI die Lektion mit dem [Review-Prompt](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) der Vorlage prüfen; er prüft Inhalt und Wortlaut, nicht nur die Struktur.

## Die Lektion in der App verwenden

1. Kopiere den Inhalt des Codeblocks aus der Antwort der KI, ohne die drei Backticks davor und danach, und speichere ihn als Datei, deren Name auf `.json` endet, zum Beispiel `lektion.json`.
2. Öffne in der App **Import** (`/import`) und klicke auf **Lektion importieren**. Wähle die Datei aus.
3. Die App prüft die Datei gegen das Lektionsformat, bevor sie etwas speichert. Passt die Datei, zeigt eine Vorschau Titel, Sprache und die Zahl der Aufgaben; klicke auf **Importieren**. Die Lektion erscheint auf derselben Seite unter **Meine Lektionen**, bereit zum Spielen und zum Bearbeiten im Lektions-Creator.

Passt die Datei nicht zum Format, zeigt die App **Ungültige Datei** mit einer technischen Beschreibung des ersten gefundenen Problems, zum Beispiel ein fehlendes Feld oder eine Aufgabe, die eine Karte nennt, die es in der Lektion nicht gibt. Füge diese Meldung in den Chat ein und bitte die KI, die Datei zu korrigieren. Importierst du die korrigierte Datei, erkennt die App, dass es eine Lektion mit diesem Titel schon gibt, und fragt, ob du sie **Überschreiben** oder **Als Kopie importieren** willst.

Eine `.json`-Datei enthält eine Lektion. Unter **Meine Lektionen** kannst du mehrere deiner Lektionen zu einem Set zusammenfassen, siehe [Meine Lektionen](../user-guide/my-lessons.md). Um Lektionen anderen als Set zum Herunterladen anzubieten, lege sie in dein eigenes Content-Repository, siehe [Mehrere Content-Repositories](../features/content-repos.md).

## Verwandte Seiten

- [Lektionen importieren](importing.md) - der Weg von der KI in die App Schritt für Schritt, mit vollständigem Beispiel
- [Meine Lektionen](../user-guide/my-lessons.md) - eigene Lektionen importieren, spielen, bearbeiten und zusammenfassen
- [Lektionen erstellen - Überblick](overview.md)
- [Lektionsinhalte erstellen (Entwickler)](../developer/authoring-content.md) - Schemadetails, Assets, Code-/Formel-Karten
- [Mehrere Content-Repositories](../features/content-repos.md) - eigenes Repo verbinden
