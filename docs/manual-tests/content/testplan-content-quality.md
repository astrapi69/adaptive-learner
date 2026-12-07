# Testplan: Content-Qualität (Native-Speaker Stichprobe) — PRIO 3

- **PRIO**: 3
- **Issues**: #2355, #2364
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | Beliebig (Desktop, iPhone, Ubuntu) – Domaenenwissen erforderlich |
| Version | Aktueller develop-Stand bzw. aktuelle Release |
| Inhalt | Offizielle Content-Sets (DE-EN A1/B1, KI-Einsteiger DE, Ansible QE, Japanisch A1, Koreanisch A1, Chinesisch A1, Italienisch A1, Portugiesisch-BR A1) |
| Hinweis | Erfordert Domaenenwissen. Nicht automatisierbar. |

## 2. Setup vor dem ersten Testfall

1. App öffnen.
2. Die betreffenden Content-Sets herunterladen (falls noch nicht vorhanden).
3. Keine weiteren Vorbereitungen nötig.

## 3. Testfälle

### TS-0020 Content-Qualität (Native-Speaker Stichprobe)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0108 | Deutsch-Englisch A1/B1: Übersetzungen prüfen | Übersetzungen korrekt | | |
| TC-0109 | KI-Einsteiger (DE): Fachbegriffe und Erklärungen prüfen | Fachbegriffe korrekt, Erklärungen verständlich | | |
| TC-0110 | Ansible QE: Kommandos und Syntax prüfen | Kommandos korrekt, Syntax stimmt | | |
| TC-0111 | Japanisch A1: Hiragana/Katakana und Romanisierung prüfen | Hiragana/Katakana korrekt, Romanisierung stimmt | | |
| TC-0112 | Koreanisch A1: Hangul und Romanisierung prüfen | Hangul korrekt, Romanisierung stimmt | | |
| TC-0113 | Chinesisch A1: Pinyin und Zeichen prüfen | Pinyin korrekt, Zeichen stimmen | | |
| TC-0114 | Italienisch A1: Stichprobe Grammatik/Vokabeln | Stichprobe korrekt | | |
| TC-0115 | Portugiesisch-BR A1: Stichprobe | Stichprobe korrekt | | |
| TC-0116 | KI-generierte Fehlerkorrektur (#2355/#2364): bei einer generierten `ext:al-error-correction`-Aufgabe prüfen, ob der markierte Token wirklich der falsche ist und die akzeptierte Korrektur ihn sinnvoll ersetzt | Markierter Token ist wirklich falsch, Korrektur sinnvoll. Schemakonform ist nicht gleich sinnvoll: ein bereits richtiger markierter Token ist gültig, aber keine echte Aufgabe. Gilt sinngemäß für benotetes Quiz und Leseverständnis – lösbar, eindeutig, Bewertung wie erwartet | | |

> **Hinweis:** Sinngemäß gilt dasselbe für das benotete Quiz und das Leseverständnis – lösbar, eindeutig, Bewertung wie erwartet.

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 3).*
