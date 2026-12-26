# Adaptive Learner

**Lerne, wie du wirklich lernst.**

Adaptive Learner ist ein Open-Source-Lernbegleiter, der auf
einem forschungsgestützten Sechs-Methoden-Modell aufbaut. Du
machst einen 12-Fragen-Test, die App findet heraus, welche
Methoden zu dir passen, dann führen KI-gestützte Sitzungen
dich durch einen Sieben-Schritt-Lernzyklus. Die App passt an,
wie sie unterrichtet, basierend darauf, wie du tatsächlich
lernst. Kontinuierlich weiterentwickelt - die aktuelle
Version findest du auf der [Releases-Seite](https://github.com/astrapi69/adaptive-learner/releases).

[Jetzt ausprobieren](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }
[GitHub](https://github.com/astrapi69/adaptive-learner){ .md-button }
[Feature-Übersicht](../features/overview.md){ .md-button }

---

## Was es anders macht

### Sechs Methoden, nicht eine

Die meisten Lern-Apps wählen einen Ansatz - Karteikarten,
Video, gamifizierte Serien - und unterstellen, dass alle
gleich lernen. Adaptive Learner liefert sechs Methoden
(deduktiv, induktiv, fehlerbasiert, dialogisch, kontextuell,
KI-adaptiv) und hilft dir, zwischen ihnen zu wechseln, wenn
du wächst.

[Die sechs Methoden →](concept/six-methods.md)

### Ein Sieben-Schritt-Lernzyklus

Jede Sitzung läuft durch Input → Versuch → Fehler →
Feedback → Anpassen → Wiederholen → Integrieren. Eine
Dual-Prompt-KI bewertet pro Zug, ob du bereit bist
vorzurücken, zu bleiben oder zurückzugehen. Kein Förderband -
echtes kognitives Pacing.

[Der Sieben-Schritt-Zyklus →](concept/seven-steps.md)

### Local-first, KI-betrieben

Wechsle zwischen **Lokal-Modus** (alles im Browser, KI-
Aufrufe direkt an Anthropic / OpenAI / Gemini) und
**Server-Modus** (FastAPI-Backend). Bring deinen eigenen
KI-Schlüssel mit. Als PWA installierbar - funktioniert
offline für vergangene Sitzungen und das Dashboard.

[Erste Schritte →](user-guide/getting-started.md)

### Git fürs Lernen

Sitzungen sind Commits. Trends zeigen sich über Wochen.
Serien zählen, sind aber nicht der Punkt. Der Punkt sind
Muster: welche Methode für welches Thema, wo du kognitive
Zeit verbringst, welcher Methodenwechsel Fortschritt
freigeschaltet hat.

[Tracking →](concept/tracking.md)

---

## Schnellstart

1. **Live-App öffnen** unter
   [astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/).
2. **Sprache wählen** + **Lernprojekt anlegen** (Thema,
   Ziel, Zeitrahmen).
3. **12-Fragen-Test machen** (~2 Minuten).
4. **KI-API-Schlüssel hinzufügen** (Anthropic, OpenAI oder
   Gemini - kostenlose Tiers reichen; die Desktop-App bietet
   zusätzlich Perplexity).
5. **Erste Sitzung starten** vom Dashboard aus.

[Voller Erste-Schritte-Guide →](user-guide/getting-started.md)

---

## Dokumentation

- [**Benutzerhandbuch**](user-guide/getting-started.md) -
  für Lernende, die die App nutzen.
- [**Konzept**](concept/philosophy.md) - das pädagogische
  Denken dahinter.
- [**Entwickler-Doku**](developer/architecture.md) - für
  Contributors und Plugin-Autoren.
- [**API-Referenz**](api/overview.md) - für Integratoren.

---

## Status

Aktive Entwicklung. Die jeweils aktuelle Version und ihre
Highlights stehen auf der [GitHub-Releases-Seite](https://github.com/astrapi69/adaptive-learner/releases);
die vollständige Historie liegt in
[changelog/releases](https://github.com/astrapi69/adaptive-learner/tree/main/changelog/releases).

- **Tausende automatisierte Tests** über Backend, Plugins
  und Frontend (Vitest), plus einer Playwright-Smoke- und
  Dexie-Modus-Release-Gate-Suite
- **11 UI-Sprachen, alle voll übersetzt** (DE / EL / EN / ES /
  FR / HI / ID / JA / KO / PT / TR)
- **Plugins** für Assessment, Sitzungen, Tracking, Tools,
  Gamification, Anki, NotebookLM, Learning-Repo, Content-Loader und
  Missions, dazu eines pro KI-Anbieter (Anthropic, OpenAI, Gemini,
  Perplexity)
- **Gebündelte Content-Sets** über mehrere Content-Sprachen
  und Domänen - den aktuellen Bestand zeigt der Set-Browser in der App
- **Ein SQLAlchemy-Domänenmodell** (`backend/app/models/__init__.py`),
  Tabelle für Tabelle synchronisiert (`sync_service.ALL_SYNC_TABLES`)
- **2 Speichermodi** (Lokal IndexedDB / FastAPI-Backend),
  plus dem `secrets.yaml`-Overlay des Desktop-Launchers
- **MIT-lizenziert**

Quellcode, Issues und Beiträge:
[github.com/astrapi69/adaptive-learner](https://github.com/astrapi69/adaptive-learner).
Eine Zeile für die Messung.
