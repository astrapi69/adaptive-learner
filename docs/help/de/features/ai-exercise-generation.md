# KI-Übungsgenerierung

Eine Lektion, die nur aus Theorie besteht (ohne Übungen), lässt sich in
eine übbare Lektion verwandeln, indem die KI aus ihrem Text **Übungen
generiert**. Das ist die EXP-036-Pipeline. Sie braucht einen
konfigurierten KI-Schlüssel (Einstellungen → KI); fehlt er, sagt dir das
ein Klick auf den Knopf.

<!-- TODO: Screenshot - der „Übungen generieren"-Knopf an einer reinen Theorie-Lektion -->

---

## Die Pipeline

Die Generierung ist kein einzelner KI-Aufruf - sie ist eine
**Generieren → Qualitäts-Gate → Balancieren → Feedback**-Pipeline:

1. **Generieren.** Ein Generierungs-Prompt fordert vom Modell
   Übungen über die unterstützten Typen an; ein defensiver
   JSON-Parser verträgt die üblichen Formatierungs-Macken.
2. **Qualitäts-Gate.** Ein deterministisches Gate verwirft Übungen,
   die fehlerhaft, trivial oder Duplikate bestehender sind - bevor
   du sie überhaupt siehst.
3. **Balancieren.** Die erzeugten Übungen werden über die
   Übungstypen balanciert, damit eine Lektion nicht nur aus einer
   Form besteht.
4. **Regenerieren mit Feedback.** Stimmt das Ergebnis nicht, kannst du
   bis zu dreimal neu generieren. Unter **Warum neu generieren?** sagst
   du, was der nächste Versuch besser machen soll.

---

## Pro Lektion und pro Set

- **Einzelne Lektion:** der Knopf **Übungen generieren** erscheint auf
  der Seite eines analysierten importierten Chats, solange die Lektion
  Theorie, aber keine Übungen hat.
- **Ganzes Set:** der Knopf **Übungen für alle Lektionen generieren**
  unter **Meine Lektionen** füllt in einem Durchlauf jede reine
  Theorie-Lektion eines eigenen Sets auf. Er zeigt vorher eine Schätzung
  der Tokens und startet erst, wenn du bestätigst.

---

## Qualität und Vertrauen

Weil das Qualitäts-Gate deterministisch ist, erfüllen generierte
Übungen dieselbe Mindesthürde wie handgeschriebene (genug Übungen,
mehr als ein Typ, keine leeren Karten). Die Generierung ergänzt
handgeschriebene Inhalte - sie überschreibt deine bestehenden
Übungen nie stillschweigend.

Zum Prüfen *bestehender* Inhaltsqualität (handgeschrieben oder
generiert) siehe [KI-Inhaltsprüfung](../user-guide/ai-validation.md).

---

## Verwandte Seiten

- [KI-Inhaltsprüfung](../user-guide/ai-validation.md) - set-weite Qualitätschecks
- [Lektionen erstellen](../content-creation/overview.md) - Lektionen selbst bauen
- [Lektionen und Wiederholungen](../user-guide/lessons.md) - die Übungstypen
