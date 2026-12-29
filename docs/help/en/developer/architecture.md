# Architecture

Adaptive Learner is a 4-layer plugin-driven application.

```
┌─────────────────────────────────────────────────────────────┐
│ Frontend           React 19 + TypeScript 6 + Vite 8 +       │
│                    Vitest 4 + Dexie 4 (IndexedDB) + TipTap  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ /api/*
┌─────────────────────────────────────────────────────────────┐
│ Backend            FastAPI ^0.136 + SQLAlchemy ^2.0 +       │
│                    Pydantic v2 + Alembic + Fernet           │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ hookspecs
┌─────────────────────────────────────────────────────────────┐
│ PluginForge        ^0.10.0 (external PyPI; identity-gated   │
│                    via target_application)                  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ entry_points
┌─────────────────────────────────────────────────────────────┐
│ Plugins            one Poetry package each under plugins/;  │
│                    the catalogue and tiers live in CLAUDE.md│
└─────────────────────────────────────────────────────────────┘
```

New features ALWAYS belong in a plugin, unless they touch the
core (users / projects / settings / curriculum / topics /
lessons / backup / sync / system / import).

## Dual storage (v0.7.0)

The frontend has a single seam where the backing store is
chosen: `getStorage(): IStorageService`. Two implementations
satisfy one contract:

- **`apiStorage`** (default): thin wrapper around
  `api/client.ts` that talks to the FastAPI backend.
- **`dexieStorage`** (local-first): full IndexedDB stack
  mirroring the SQLAlchemy models. AI calls fire direct
  from the browser via the `storage/ai/` namespace.

`IStorageService` (`storage/types/core/service.ts`) exposes its
namespaces (users, projects, settings, assessment, session
with streaming, tracking, tools, curricula, topics, lessons,
plugins, imports, system, backup, export, subjects, tags,
projectTaxonomy, gamification, anki, pronunciation,
notebooklm, contentLoader, lessonProgress, elementErrors,
pluginSettings, learningRepo, missions, github). Both
backings implement every method. `DexieStorage` is split into
per-domain namespace modules under `storage/dexie/`,
`storage/gamification/`, `storage/lessons/`,
`storage/content/`, etc. - not one god-file.

The factory reads
`localStorage["adaptive-learner.storage_mode"]` then
`VITE_STORAGE_MODE` (set by the GH Pages build) then
defaults to `api`. Switching modes is not a live-swap: the
Settings page persists the choice and toasts a reload-
required notice.

## Three-layer secrets (v1.20.0 / Phase 34)

```
env vars            > secrets.yaml         > Fernet DB column
ADAPTIVE_LEARNER_*    ~/.config/...yaml      api_key_<provider>
```

Every AI call walks the chain via
`services/settings.resolve_api_key`:

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY` env var.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` in
   `~/.config/adaptive_learner/secrets.yaml`.
3. Fernet-decrypted DB column.
4. `None` - the AI call surfaces an error to the UI.

Source attribution lives on `UserSettingsOut.key_source_*`
(enum: `env` / `secrets_yaml` / `settings` / `none`).
Settings UI disables Save / Remove when source is env or
secrets_yaml.

Same chain applies to `default_model` overrides per
provider; `secrets.yaml` beats the UI override per the
Phase 34 design (file-config wins over UI for power users).

## Plugin structure

```
plugins/adaptive-learner-plugin-<name>/
  adaptive_learner_<name>/
    plugin.py     # <Name>Plugin(BasePlugin), hook implementations
    routes.py     # FastAPI router (delegates to service functions)
    <module>.py   # business logic
  tests/
    test_*.py     # pytest tests
  pyproject.toml  # entry point: [project.entry-points."adaptive_learner.plugins"]
```

- Plugin class inherits from `BasePlugin` (pluginforge).
- Business logic lives in its own modules, NOT in routes.py.
- routes.py contains only FastAPI endpoints that delegate.
- Hook specs live in `backend/app/hookspecs.py`.
- Plugin dependencies as a class attribute: `depends_on =
  ["session"]`.
- All plugins are free (MIT). There is no licensing layer.

## Hooks (10 specs in `backend/app/hookspecs.py`)

| Hook | When | First-result? |
|---|---|---|
| `get_assessment_questions(lang)` | Assessment page load | list |
| `calculate_profile(answers)` | Assessment submit | list |
| `create_session_prompt(...)` | Each chat turn | yes |
| `ai_complete(messages, model, api_key, max_tokens)` | Standard AI call | yes (provider routes by model prefix) |
| `ai_complete_async(...)` | Parallel cycle-boundary eval (v1.5.0) | yes |
| `ai_complete_stream(...)` | Streaming session reply (v1.6.0) | yes |
| `recommend_method_switch(...)` | Dashboard + Session | list |
| `on_session_complete(session, rating)` | Session end | broadcast |
| `get_progress_summary(project_id)` | Dashboard widgets | broadcast |
| `get_tool_recommendations(profile, lang)` | Dashboard tools | broadcast |

## Data flow

```
UI (React) → IStorageService
            → (API mode) FastAPI router → service → SQLAlchemy → SQLite
            → (Dexie mode) Dexie table → IndexedDB
            ↓
            AI orchestrator → resolve_api_key (env > yaml > DB)
                            → pluginforge → provider plugin's ai_complete*
                            → Anthropic / OpenAI / Gemini / Perplexity SDK
```

Unidirectional. No direct DB access from routers. Core
request services reach the DB only through a **repository**
interface (`backend/app/repositories/`, composed in
`deps.py`); the repository package is HTTP-free and returns
domain entities. Plugins still use SQLAlchemy `Session`
directly (repository migration Phase 2 is pending). No
frontend code in the backend.

## Error handling

```
Frontend       ApiError (status + detail) → toast for the user
API client     HTTP error → converted to ApiError
Router         Thin, catches nothing. Global exception handler maps.
Service        Throws AdaptiveLearnerError subclasses
Plugin         Throws PluginError(plugin_name, message)
External       ExternalServiceError(service, message) for provider SDKs
```

Services NEVER throw `HTTPException`; routers catch
NOTHING. The global exception handler in `main.py` maps
domain errors to HTTP status codes. See
`.claude/rules/code-hygiene.md` for the full pattern.

## Persistence

- Backend: SQLAlchemy + SQLite. Alembic migrations in
  `backend/migrations/versions/`.
- Sync surface: every table in `sync_service.ALL_SYNC_TABLES`;
  whether a table syncs append-only or mutable is its
  `TableSpec.append_only` in `backend/app/services/sync_tables.py`.
  The tables themselves, by area: [Data model](data-model.md).
- No API key on the sync wire (#3854): the tables in
  `SYNC_SECRET_TABLES` (the `api_key_backups` rollback cache) and the
  `api_key_*` fields of `user_settings` (`EXCLUDED_USER_SETTINGS_FIELDS`,
  the same list backup uses) cross sync in neither direction; the
  browser side filters in `frontend/src/storage/sync/sync-secrets.ts`.
- Backup format: JSON; API keys stripped on export; restore
  is a merge.
- Test isolation: production data dirs carry a
  `.adaptive-learner-production` marker; if a test ever
  sees it, the run aborts with `pytest.exit(returncode=2)`.

## Frontend structure (post god-folder splits)

Folders are grouped by concern/domain, each with a barrel
(`index.ts`) + parent re-export:

```
frontend/src/
  api/          FastAPI client (the only place fetch() lives)
  components/   UI, grouped by concern: dashboard/ lesson/ exercises/
                content/ settings/ nav/ progress/ session/ import/ ...
  features/     feature-strategy gating (useFeatureAvailable, featureConfig)
  hooks/        React hooks
  lib/          business logic, grouped by domain: lesson/ srs/ ai/
                adaptive/ review/ gamification/ content/ learning-path/ ...
  pages/        route components + content/ dashboard/ lesson/
                learning-path/ onboarding/ system/ subdirs
  shared/       app-independent reusable components
  storage/      dual storage; see the Storage layer page. Subdirs:
                dexie/ backup/ content/ gamification/ lessons/ ai/
                anki/ sync/ services/ types/
  styles/       design tokens + per-theme CSS
```

## Navigation

The primary nav is one typed list (`components/nav/nav-targets.ts`)
rendered as grouped entries via a reusable `NavGroup`: **Learn**
(Dashboard, Learning Path, Session), **Content** (`/content`),
**Progress** (`/progress`), then Settings and Help. Desktop shows it
as a top bar, narrow widths as a hamburger drawer - one renderer,
two presentations. A mobile `BottomTabBar` (Learn, Content, Learning
Path, Progress, More, with a More bottom sheet for Settings and Help)
is opt-in via the menu-position setting (`useNavPosition`, default
`"top"`) and hides during lessons and on the funnel. Several pages
are tabbed hubs:

- **Dashboard** - Overview / Activity / Missions tabs
  (`DashboardOverviewTab` / `DashboardActivityTab` /
  `DashboardMissionsTab`; only the active tab mounts).
- **ProgressHub** (`/progress`) - Overview / Statistics / My paths.
- **ContentHub** (`/content`) - Discover / My content / Import /
  Create, in a user-configurable order (`contentTabOrderPref.ts`).

Old links stay alive via redirects (`/statistics` →
`/progress?tab=stats`, `/curriculum` → `/progress?tab=paths`,
`/discover` → `/content?tab=discover`, `/import` →
`/content?tab=import`).

## Theming

CSS-variable design tokens drive every visual property -
12 theme files (`light`, `dark`, `ocean`, `forest`,
`high-contrast`, `sepia` + the recommended WCAG-AA presets
`catppuccin-latte/-mocha`, `supabase`, `graphite`,
`soft-pop`, `amethyst-haze`) plus an `auto` mode following
the OS. The canonical token set lives once per theme in
`frontend/src/styles/themes/theme-*.css`; theme-agnostic
tokens live in `global.css`. **Tailwind CSS v4 + shadcn/ui**
are adopted (v1.54.0+, incremental migration): utilities
consume the CSS variables via an `@theme` bridge, so every
theme recolors automatically. New UI uses Tailwind utilities
(token-backed); no hardcoded colors, enforced by
`no-hardcoded-colors.test.ts`.

## Mobile / PWA

`@media (max-width: 768px)` is the canonical mobile cut-over
(hamburger drawer, 44×44 touch targets, stacked layouts).
`@media (max-width: 360px)` is the extreme-narrow safety
net. Desktop styles ≥769px unchanged.

Service worker (Workbox via vite-plugin-pwa): NetworkFirst
on GET `/api/` with 4s timeout, 24h LRU, 60-entry cap.
Mutating `/api/` is NetworkOnly.
