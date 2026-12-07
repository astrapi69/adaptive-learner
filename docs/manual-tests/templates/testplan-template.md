# Testplan: [TITEL] — [PRIO]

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

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|

#### TC-0001 …

1. Schritt
2. Schritt
3. Schritt

**Erwartet**: …

---

#### TC-0002 …

1. Schritt
2. Schritt

**Erwartet**: …

> Wiederholen Sie das Muster für jeden Testfall. Jede Checkbox trägt eine permanente TC-ID (z. B. `TC-0001`). Neue IDs werden mit `python3 scripts/testplan_ids.py --assign` vergeben, nie von Hand gewählt.

---

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---

*Hinweis: Diese Datei folgt der modularen Struktur des Testplans. Siehe `docs/manual-tests/templates/testplan-template.md` als Vorlage für neue Dateien.*
