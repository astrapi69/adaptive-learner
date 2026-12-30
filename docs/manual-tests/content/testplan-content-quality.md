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

> Hier zählt Fachwissen: Wer die Sprache oder das Fach nicht kann, lässt den Fall aus.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0108 | **Englisch B1: stimmt der Inhalt?**<br>Du brauchst: jemanden, der Deutsch und Englisch sicher spricht. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Englisch B1` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Übersetzungen stimmen, und die englischen Sätze klingen natürlich. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0109 | **KI für Einsteiger: stimmt der Inhalt?**<br>Du brauchst: jemanden, der sich mit KI auskennt. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, bei „Ich möchte“ das „Fachgebiet“ wählen und nach `KI für Einsteiger` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Fachbegriffe stimmen, und ein Anfänger versteht die Erklärungen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0110 | **Ansible-Grundlagen: stimmt der Inhalt?**<br>Du brauchst: jemanden, der mit Ansible arbeitet. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, bei „Ich möchte“ das „Fachgebiet“ wählen und nach `Ansible-Grundlagen` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Befehle und Schreibweise laufen so auch in Wirklichkeit. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0111 | **Japanisch A1: stimmt der Inhalt?**<br>Du brauchst: jemanden, der Japanisch und Deutsch kann. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Japanisch A1` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Schriftzeichen, die Umschrift in lateinischen Buchstaben und die Übersetzungen stimmen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0112 | **Koreanisch A1: stimmt der Inhalt?**<br>Du brauchst: jemanden, der Koreanisch und Deutsch kann. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Koreanisch A1` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Schriftzeichen, die Umschrift in lateinischen Buchstaben und die Übersetzungen stimmen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0113 | **Chinesisch A1: stimmt der Inhalt?**<br>Du brauchst: jemanden, der Chinesisch und Deutsch kann. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Chinesisch A1` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Schriftzeichen, die Umschrift mit den Tonzeichen und die Übersetzungen stimmen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0114 | **Italienisch A1: stimmt der Inhalt?**<br>Du brauchst: jemanden, der Italienisch und Deutsch kann. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Italienisch A1` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Grammatik und die Übersetzungen stimmen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0115 | **Portugiesisch: stimmt der Inhalt?**<br>Du brauchst: jemanden, der brasilianisches Portugiesisch und Deutsch kann. Stell die Sprache der App auf Deutsch.<br>1. „Inhalte“ > „Entdecken“ öffnen, nach `Portugiesisch` suchen und das Set herunterladen.<br>2. „Lernpfad“ öffnen, „Alle Sets“ und das Set drücken und drei Lektionen spielen: eine vom Anfang, eine aus der Mitte, eine vom Ende.<br>3. Jede Aufgabe mit deinem eigenen Wissen beantworten, bevor du „Prüfen“ drückst. | zu 3: Die Sätze sind so, wie man sie in Brasilien sagt, und die Übersetzungen stimmen. Als Fehler zählt auch eine richtige Antwort, die die App als falsch wertet.<br>Notiere bei einem Fehler Lektion und Schritt.<br>Automatisiert: den Aufbau der Dateien prüft das Content-Repository, nicht den Inhalt.<br>Nur von Hand: ob es stimmt. | | |
| TC-0116 | **Übungen aus einem Buchtext sind sinnvoll ([#2355](https://github.com/astrapi69/adaptive-learner/issues/2355))**<br>Du brauchst: einen eigenen KI-Schlüssel, gespeichert unter „Einstellungen“ > „KI“, und die Datei [`six-methods.md`](../../help/de/concept/six-methods.md). Der Aufruf kostet beim KI-Anbieter ein paar Cent.<br>1. „Inhalte“ > „Erstellen“ öffnen, unter „Titel“ `Methoden` eintragen, „Mit Vorlage starten“ öffnen und „Wissens-Lektion aus Text“ wählen.<br>2. „Aus Datei laden“ drücken und die Datei wählen.<br>3. „9 Lektionen generieren“ drücken, warten und die Lektionen speichern.<br>4. Drei der Lektionen durchspielen. | zu 2: „Erkannte Abschnitte“ zeigt neun Abschnitte.<br>zu 4: Jede Lektion öffnet sich ohne Fehlermeldung. Jede Frage lässt sich aus dem Text beantworten und hat nur eine sinnvolle Lösung. Bei einer Fehlerkorrektur ist das markierte Wort wirklich falsch.<br>zu 4: Über die Lektionen verteilt kommen mehr als vier Arten von Übungen vor, eine Bildauswahl ist nicht dabei.<br>Automatisiert: `frontend/src/lib/ai/generation/generate-book-lessons.test.ts` und `frontend/src/lib/ai/generation/extension-cards.test.ts` (der Weg vom Text zur Lektion mit einer nachgestellten KI).<br>Nur von Hand: ob die Übungen einer echten KI Sinn ergeben. | | |


## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 3).*
