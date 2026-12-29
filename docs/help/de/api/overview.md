# API-Übersicht

Das Backend von AdaptiveLearner exponiert eine FastAPI-REST-
API. Im Server-Modus spricht das Frontend mit ihr; im Lokal-
(Dexie-)Modus ist die API nicht erreichbar - die gleichen
Operationen laufen im Browser.

Jeden Endpoint listet [Alle Endpoints](endpoints.md), erzeugt
aus dem eingecheckten OpenAPI-Snapshot.

## Basis-URL

- **Lokal-Dev**: `http://localhost:18001/api`
- **Docker-Prod**: pro Deployment konfiguriert (z.B.
  `https://deinedomain.de/api`)
- **GH Pages**: nicht anwendbar (Dexie-Modus)

Das Frontend löst die Basis-URL aus `VITE_API_BASE` zur
Build-Zeit auf; Standard ist `/api`, sodass der Vite-Dev-
Server-Proxy transparent weiterleitet.

## Authentifizierung

Die API hat keine Pro-Request-Authentifizierung. Das System
ist Single-User-pro-Browser: eine `user_id` liegt im
`localStorage` und wird in URL-Pfaden mitgegeben
(`/users/{user_id}/...`).

KI-Anbieter-Keys werden über eine Drei-Schichten-Kette
aufgelöst (`services.settings.resolve_api_key`):

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`-Umgebungsvariable.
2. `~/.config/adaptive_learner/secrets.yaml`: das
   Fernet-verschlüsselte `ai.<provider>.api_key_encrypted`,
   das die Einstellungs-UI schreibt, oder ein von Hand
   eingetragenes `ai.<provider>.api_key` im Klartext. Nie im
   Klartext ans Frontend zurückgegeben.
3. Alte Fernet-verschlüsselte Spalte
   `UserSettings.api_key_<provider>`: nur lesbarer Fallback
   für Schlüssel, die vor dem Umzug nach `secrets.yaml`
   gespeichert wurden; beim Start in die Datei migriert und
   nicht mehr geschrieben.
4. `None` - der KI-Aufruf zeigt einen Fehler in der UI.

`UserSettingsOut.key_source_*` (Enum
`env | secrets_yaml | settings | none`) meldet pro
Anbieter, aus welcher Schicht der aktive Schlüssel kam, für
das Quellen-Badge der Einstellungs-UI.

Eine zukünftige Multi-User/Multi-Tenant-Phase wird
Authentifizierung hinzufügen. Aktuell sollten Deployments
hinter einer eigenen Auth-Schicht stehen (Reverse Proxy mit
HTTP-Basic-Auth, Tailscale, VPN etc.), wenn ans Netzwerk
exponiert.

## Response-Format

Erfolgreiche Antworten liefern das Daten-Objekt direkt, ohne
Envelope:

```json
{
  "id": "abc-123",
  "topic": "Spanische Grammatik",
  "active": true
}
```

Listen kommen als JSON-Arrays:

```json
[
  {"id": "p1", "topic": "Spanisch"},
  {"id": "p2", "topic": "Analysis"}
]
```

HTTP-Status-Codes:

| Code | Bedeutung |
|---|---|
| 200 | OK (Read) |
| 201 | Created (POST) |
| 204 | No Content (DELETE) |
| 400 | Validierungsfehler (Pydantic) |
| 404 | Nicht gefunden |
| 409 | Konflikt (selten) |
| 422 | Pydantic-Validierungsfehler (FastAPI-Standard) |
| 500 | Serverfehler |
| 502 | Externer Dienst nicht erreichbar (KI-Anbieter) |

## Fehler-Format

Fehler liefern ein einzelnes `detail`-Feld:

```json
{"detail": "Project abc-123 not found"}
```

Pydantic-Validierungsfehler kommen als strukturierte Liste:

```json
{
  "detail": [
    {"loc": ["body", "daily_minutes"], "msg": "value is not a valid integer", "type": "type_error.integer"}
  ]
}
```

Im Debug-Modus (`ADAPTIVE_LEARNER_DEBUG=true`) enthält die
Response zusätzlich ein `traceback`-Feld. Produktions-
Deployments sollten Debug ausgeschaltet lassen.

Die `ApiError`-Klasse des Frontends konsumiert beide Formen -
siehe `frontend/src/api/client.ts` für den exakten Parser.

## Endpoint-Gruppen

| Gruppe | Präfix | Zweck |
|---|---|---|
| Health + i18n | `/health`, `/i18n/{lang}` | App-Health + UI-Strings |
| Users | `/users` | User-CRUD + verschachtelte Projekte |
| Projects | `/projects` | Projekt-scoped Reads / Updates |
| Settings | `/settings/{user_id}` | UserSettings + API-Keys + key_source + verfügbare Modelle |
| System | `/system/info` | Version, Pfade, Abhängigkeits-Versionen |
| Backup | `/backup/export`, `/backup/import`, `/backup/stats` | JSON-Snapshot + Wiederherstellung |
| Export | `/export/{progress,session,curriculum}` | MD- + PDF-Berichte |
| Sync | `/sync/...` | Push, Pull, Resolve, Pair |
| Imports | `/users/{user_id}/imports` | Chat-Verlauf-Import + Analyse |
| Subjects + Tags | `/subjects`, `/users/{id}/tags`, `/projects/{id}/{subjects,tags}` | Globale Taxonomie + Tags pro Nutzer |
| Assessment-Plugin | `/plugins/assessment/...` | Fragen, Auswerten, Profil |
| Session-Plugin | `/plugins/session/...` | Start, Message + Stream, Rate, End, Switch, Aussprache |
| Tracking-Plugin | `/plugins/tracking/...` | Fortschritt + Commits |
| Tools-Plugin | `/plugins/tools/...` | Empfehlungen + Spaced |
| Gamification-Plugin | `/plugins/gamification/...` | XP, Abzeichen, Serien, Reset |
| Anki-Plugin | `/plugins/anki/...` | Karten-CRUD + KI-Extraktion + mark-exported |
| NotebookLM-Plugin | `/plugins/notebooklm/...` | Lernfragen + Lernhilfe |
| Curriculum | `/users/{user_id}/curricula`, `/curricula/{id}` | Curriculum + Topics + Lessons CRUD |
| Plugin-Discovery | `/plugins/manifests`, `/plugins/health`, `/plugins/errors` | Was ist registriert |

Ausgearbeitete Request/Response-Beispiele stehen unter
[Core-Endpoints](core-endpoints.md) und
[Plugin-Endpoints](plugin-endpoints.md); die vollständige Liste aller
Endpoints steht unter [Alle Endpoints](endpoints.md).

## OpenAPI / Swagger

FastAPI generiert automatisch eine OpenAPI-3.1-Spec aus den
Pydantic-Schemas.

- **Rohes OpenAPI-JSON**: `http://localhost:18001/openapi.json` -
  in jedem Modus ausgeliefert, bewusst: die maschinenlesbare Spec
  ist die Integrationsschnittstelle, etwa für Client-Generatoren.
- **Swagger-UI**: `http://localhost:18001/api/docs` (nur Debug-Modus)
- **Redoc**: `http://localhost:18001/api/redoc` (nur Debug-Modus)

Diese sind die autoritative Referenz für jede exakte
Endpoint-Form. Die Markdown-Seiten hier sind eine kuratierte
Untermenge für Lesbarkeit.

## Paginierung

Endpunkte paginieren nicht. Der Datensatz ist
Single-User und klein; die größte Liste (Sessions pro
Projekt) liegt im niedrigen dreistelligen Bereich, nicht im
vierstelligen. Eine spätere Phase wird Cursor-basierte
Paginierung einführen, falls der Datenumfang wächst.

## Versionierung

Die API hat kein Versions-Präfix in der URL. Breaking
Changes landen an SemVer-Major-Grenzen; der CHANGELOG
dokumentiert, was sich verschoben hat.
