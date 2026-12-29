# Dev-Umgebung aufsetzen

## Voraussetzungen

- **Python 3.12** (die Backend-Vorgabe ist `~3.12`; die einzelnen
  Plugin-Pakete deklarieren weiterhin `^3.11`).
- **Node 24+** (von Vite 8 gefordert). Ältere Node-Versionen
  scheitern beim Build mit `crypto.hash is not a function`.
- **Poetry** für Python-Dependencies. Installation:
  `curl -sSL https://install.python-poetry.org | python3 -`.
- **Bun** 1.4+ (Paketmanager des Frontends, #1492; `frontend/bun.lock`
  hat Lockfile-Version 3, die Bun 1.3 nicht lesen kann).
- **GNU Make** für die Orchestrierungs-Targets. Das Makefile
  ist die Source of Truth - jeder CI-Befehl steht dort.

## Klonen + installieren

```bash
git clone git@github.com:astrapi69/adaptive-learner.git
cd adaptive-learner
make install
```

`make install` führt aus:

1. `cd backend && poetry install` - Backend +
   Plugin-Path-Deps.
2. `cd frontend && bun install` - Frontend-Dependencies (Node 24).
3. Installiert jedes Plugin aus `plugins/` als Path-Dep ins
   Backend-Venv (`develop = true` - Änderungen wirken sofort).

Wenn `make install` scheitert, ist die häufigste Ursache, dass
Poetry das falsche Python wählt. In `backend/` (und jedem
Plugin, falls nötig) `poetry env use python3.12` ausführen und
neu installieren.

## Konfiguration

Das Backend liest seine Konfig aus einer 3-Schichten-Kette
(die höchste Priorität gewinnt):

1. **Umgebungsvariablen** mit Präfix `ADAPTIVE_LEARNER_*`.
2. **User-Secrets** unter
   `~/.config/adaptive_learner/secrets.yaml` - beim ersten
   Start automatisch als auskommentierte Vorlage erzeugt
   (`chmod 0600` auf POSIX); nie in Git eingecheckt.
3. **Defaults** in `backend/config/app.yaml`.

Darüber liegt die Auflösung der KI-Schlüssel pro Anbieter:
**env > secrets.yaml > alte Fernet-verschlüsselte DB-Spalte**. Die
Einstellungs-UI schreibt in `secrets.yaml`; die Spalte wird nur noch
für ältere Schlüssel gelesen. Für die UI sichtbar ist die Quelle als Feld
`key_source_*` auf `UserSettingsOut`.

Das eine Pflicht-Secret ist `ADAPTIVE_LEARNER_SECRET_KEY` -
wird genutzt, um gespeicherte User-API-Keys mit Fernet zu
verschlüsseln.
Erzeugen mit `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`.
Drei Orte, an denen er stehen kann (die höchste Priorität
gewinnt): die Umgebungsvariable `ADAPTIVE_LEARNER_SECRET_KEY`,
`secret_key:` in `secrets.yaml` oder `make dev-secret` für einen
einmaligen Dev-Key. Die App bricht beim Start hart ab, wenn der
Key nicht gesetzt ist (kein still erzeugter Default als
Stolperfalle - siehe
[docs/configuration.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/configuration.md)).

## Starten

```bash
make dev
```

Startet Backend auf Port 18001 und Frontend auf Port 15174,
parallel. Backend mit Hot-Reload via uvicorns `--reload`;
Frontend nutzt Vites Dev-Server. Ctrl-C einmal stoppt beide.

Hintergrund-Modus:

```bash
make dev-bg   # Backend + Frontend im Hintergrund starten
make dev-down # beide stoppen
```

## Tests

```bash
make test                 # Backend + Plugins + Frontend Vitest
make test-backend         # nur Backend pytest
make test-frontend        # nur Frontend Vitest
make test-coverage        # opt-in Coverage-Run (langsam)
```

E2E-Tests:

```bash
cd e2e && npx playwright test
```

Die Smoke-Spec-Dateien decken ab: Landing, Onboarding +
Lerntyp-Test, Session (SSE in 3 Chunks), Curriculum, Settings,
mobile Viewports, Sync-Kopplung, Backup-Roundtrip,
Mehr-Zyklen-Auto-Loop, Import + Analyse, MD-Export,
Fachgebiets- / Tag-Filter, Rich-Text-Notizen, Modell-Auswahl.

## Linting + Formatieren

```bash
cd backend && poetry run ruff check app/ ../plugins/   # Python-Lint, wie die CI
cd backend && poetry run ruff format app/ ../plugins/  # Python-Formatter
cd frontend && bunx tsc --noEmit             # TypeScript-Check
cd frontend && bun run lint                 # ESLint
cd frontend && bun run format               # Prettier
```

Rufe `bun run format` vor dem Pushen auf: Die CI blockiert bei
Prettier-Abweichungen, und kein Pre-Commit-Hook ruft Prettier auf.

Die Pre-Commit-Hooks führen bei jedem Commit ruff (Lint und Format)
und ESLint aus:

```bash
cd backend && poetry run pre-commit install
```

## Docs

```bash
make docs-install   # einmalig, installiert das MkDocs-Venv in docs/
make docs-serve     # lokal auf localhost:8000 mit Hot-Reload
make docs-build     # statische Seite nach site/ bauen
```

Das Docs-Venv ist getrennt vom Backend-Venv - MkDocs hat ein
eigenes `docs/pyproject.toml` mit mkdocs-material +
mkdocs-static-i18n.

## Häufige Stolperfallen

- **`make dev` crasht mit "port already in use"**: Eine
  andere AdaptiveLearner-Instanz läuft noch. `make dev-down`
  oder `pkill -f uvicorn`.
- **`bun run build` scheitert auf Node 18**: Auf Node 24
  hochziehen. Vite 8 verlangt es.
