# Testplan: [TITEL] - [PRIO]

- **PRIO**: [1|2|3|4]
- **Issues**: #[NNN], #[NNN]
- **Stand**: [offen / abgeschlossen]
- **Zuletzt geprüft**: –

---

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | [iPhone / Android / Desktop / Ubuntu / beliebig] |
| Version | [aktueller develop-Stand / vX.Y.Z / Launcher v2.8.2] |
| Netzwerk | [WLAN / Internet für Docker-Pull / offline] |
| Inhalt | [welche Sets, Lektionen, Repos, KI-Key nötig] |
| Speichermodi | [BEIDE prüfen (API + Dexie) / nur eines] |

---

## 2. Setup vor dem ersten Testfall

1. [Schritt 1]
2. [Schritt 2]
3. [Schritt 3]

> Notizen, Warnungen oder Abhängigkeiten hier einfügen.

---

## 3. Testfälle

### TS-XXXX Suite-Name

> Optional: Ort, Vorbedingung oder Hinweis zur ganzen Suite.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-XXXX | Was zu tun ist, in einem Satz. | Was danach zu sehen ist. | | |
| TC-XXXX | … | … | | |

> Jeder Testfall ist genau eine Tabellenzeile, und nur diese Zeile definiert seine TC-ID. Überschriften und Fließtext nennen IDs höchstens als Verweis. Die deutsche und die englische Datei tragen dieselben IDs. Ein neuer Fall oder eine neue Suite steht zuerst als `TC-XXXX` bzw. `TS-XXXX` in beiden Dateien, in derselben Reihenfolge; `python3 scripts/testplan_ids.py --assign` gibt beiden die nächste freie Nummer aus `docs/manual-tests/testplan-ids.json`, nie von Hand. IDs werden nie wiederverwendet und nie umnummeriert (#4056).

---

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---

*Hinweis: Diese Datei folgt der modularen Struktur des Testplans. Siehe `docs/manual-tests/templates/testplan-template.md` als Vorlage für neue Dateien.*
