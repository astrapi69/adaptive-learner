# Testplan: Content-Qualität (Native-Speaker Stichprobe) — PRIO 3

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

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

> Erfordert Domänenwissen. Nicht automatisierbar.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0108 | Deutsch-Englisch A1/B1: Übersetzungen korrekt? | | | |
| TC-0109 | KI-Einsteiger (DE): Fachbegriffe korrekt? Erklärungen verständlich? | | | |
| TC-0110 | Ansible QE: Kommandos korrekt? Syntax stimmt? | | | |
| TC-0111 | Japanisch A1: Hiragana/Katakana korrekt? Romanisierung stimmt? | | | |
| TC-0112 | Koreanisch A1: Hangul korrekt? Romanisierung stimmt? | | | |
| TC-0113 | Chinesisch A1: Pinyin korrekt? Zeichen stimmt? | | | |
| TC-0114 | Italienisch A1: Stichprobe Grammatik/Vokabeln | | | |
| TC-0115 | Portugiesisch-BR A1: Stichprobe | | | |
| TC-0116 | KI-generierte Fehlerkorrektur (#2355/#2364): bei einer generierten `ext:al-error-correction`-Aufgabe prüfen, ob der markierte Token wirklich der falsche ist und die akzeptierte Korrektur ihn sinnvoll ersetzt. Schemakonform ist nicht gleich sinnvoll: ein bereits richtiger markierter Token ist gültig, aber keine echte Aufgabe, und keine Automatik kann das erkennen (nur diese Stichprobe). Sinngemäß gilt dasselbe fürs benotete Quiz und das Leseverständnis - lösbar, eindeutig, Bewertung wie erwartet | | | |

> **Hinweis:** Sinngemäß gilt dasselbe für das benotete Quiz und das Leseverständnis – lösbar, eindeutig, Bewertung wie erwartet.

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 3).*
