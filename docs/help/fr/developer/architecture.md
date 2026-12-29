# Architecture

Adaptive Learner est une application en 4 couches, pilotée par des plugins.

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

Les nouvelles fonctionnalités vont TOUJOURS dans un plugin, sauf si elles
touchent au cœur (users / projects / settings / curriculum / topics /
lessons / backup / sync / system / import).

## Stockage dual (v0.7.0)

Le frontend a un seul point où l'on choisit le support de stockage :
`getStorage(): IStorageService`. Deux implémentations satisfont un même
contrat :

- **`apiStorage`** (par défaut) : une fine surcouche de `api/client.ts`
  qui parle au backend FastAPI.
- **`dexieStorage`** (local-first) : une pile IndexedDB complète qui
  reflète les modèles SQLAlchemy. Les appels IA partent directement du
  navigateur via l'espace de noms `storage/ai/`.

`IStorageService` (`storage/types/core/service.ts`) expose ses espaces de
noms (users, projects, settings, assessment, session avec streaming,
tracking, tools, curricula, topics, lessons, plugins, imports, system,
backup, export, subjects, tags, projectTaxonomy, gamification, anki,
pronunciation, notebooklm, contentLoader, lessonProgress, elementErrors,
pluginSettings, learningRepo, missions, github). Les deux supports
implémentent chaque méthode. `DexieStorage` est divisé en modules
d'espaces de noms par domaine sous `storage/dexie/`,
`storage/gamification/`, `storage/lessons/`, `storage/content/`, etc. -
pas un seul fichier fourre-tout.

La fabrique lit `localStorage["adaptive-learner.storage_mode"]`, puis
`VITE_STORAGE_MODE` (défini par le build GH Pages), et retient sinon
`api`. Le changement de mode ne se fait pas à chaud : la page Paramètres
enregistre le choix et affiche un toast indiquant qu'un rechargement est
nécessaire.

## Secrets à trois niveaux (v1.20.0 / phase 34)

```
env vars            > secrets.yaml         > Fernet DB column
ADAPTIVE_LEARNER_*    ~/.config/...yaml      api_key_<provider>
```

Chaque appel IA parcourt la chaîne via
`services/settings.resolve_api_key` :

1. La variable d'environnement `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` dans
   `~/.config/adaptive_learner/secrets.yaml`.
3. La colonne de base déchiffrée avec Fernet.
4. `None` - l'appel IA remonte une erreur à l'interface.

L'origine est indiquée dans `UserSettingsOut.key_source_*` (enum : `env` /
`secrets_yaml` / `settings` / `none`). Les paramètres désactivent
Enregistrer / Supprimer quand l'origine est env ou secrets_yaml.

La même chaîne s'applique au `default_model` choisi par fournisseur ;
`secrets.yaml` l'emporte sur le choix fait dans l'interface, selon la
conception de la phase 34 (pour les utilisateurs avancés, le fichier de
configuration passe avant l'interface).

## Structure d'un plugin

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

- La classe du plugin hérite de `BasePlugin` (pluginforge).
- La logique métier se trouve dans ses propres modules, PAS dans
  routes.py.
- routes.py ne contient que des points d'accès FastAPI qui délèguent.
- Les spécifications des hooks se trouvent dans
  `backend/app/hookspecs.py`.
- Les dépendances entre plugins sont un attribut de classe : `depends_on =
  ["session"]`.
- Tous les plugins sont gratuits (MIT). Il n'y a pas de couche de licence.

## Hooks (10 specs dans `backend/app/hookspecs.py`)

| Hook | Quand | First-result ? |
|---|---|---|
| `get_assessment_questions(lang)` | Chargement de la page Évaluation | liste |
| `calculate_profile(answers)` | Envoi de l'évaluation | liste |
| `create_session_prompt(...)` | Chaque tour de chat | oui |
| `ai_complete(messages, model, api_key, max_tokens)` | Appel IA standard | oui (le fournisseur est choisi selon le préfixe du modèle) |
| `ai_complete_async(...)` | Évaluation parallèle à la frontière du cycle (v1.5.0) | oui |
| `ai_complete_stream(...)` | Réponse de session en streaming (v1.6.0) | oui |
| `recommend_method_switch(...)` | Tableau de bord + session | liste |
| `on_session_complete(session, rating)` | Fin de session | diffusé à tous |
| `get_progress_summary(project_id)` | Widgets du tableau de bord | diffusé à tous |
| `get_tool_recommendations(profile, lang)` | Outils du tableau de bord | diffusé à tous |

## Flux de données

```
UI (React) → IStorageService
            → (API mode) FastAPI router → service → SQLAlchemy → SQLite
            → (Dexie mode) Dexie table → IndexedDB
            ↓
            AI orchestrator → resolve_api_key (env > yaml > DB)
                            → pluginforge → provider plugin's ai_complete*
                            → Anthropic / OpenAI / Gemini / Perplexity SDK
```

Unidirectionnel. Aucun accès direct à la base depuis les routers. Les
services de requête du cœur n'atteignent la base que par une interface de
**repository** (`backend/app/repositories/`, composée dans `deps.py`) ; le
paquet des repositories ignore HTTP et renvoie des entités du domaine. Les
plugins utilisent encore directement la `Session` SQLAlchemy (la phase 2 de
la migration vers les repositories est en attente). Aucun code frontend
dans le backend.

## Gestion des erreurs

```
Frontend       ApiError (status + detail) → toast for the user
API client     HTTP error → converted to ApiError
Router         Thin, catches nothing. Global exception handler maps.
Service        Throws AdaptiveLearnerError subclasses
Plugin         Throws PluginError(plugin_name, message)
External       ExternalServiceError(service, message) for provider SDKs
```

Les services ne lèvent JAMAIS `HTTPException` ; les routers n'attrapent
RIEN. Le gestionnaire d'exceptions global dans `main.py` associe les
erreurs du domaine aux codes de statut HTTP. Voir
`.claude/rules/code-hygiene.md` pour le modèle complet.

## Persistance

- Backend : SQLAlchemy + SQLite. Migrations Alembic dans
  `backend/migrations/versions/`.
- Surface de synchronisation : chaque table de
  `sync_service.ALL_SYNC_TABLES` ; c'est `TableSpec.append_only` dans
  `backend/app/services/sync_tables.py` qui indique si une table se
  synchronise en ajout seul ou en modifiable. Les tables elles-mêmes, par
  domaine : [Modèle de données](data-model.md).
- Aucune clé API sur la voie de synchronisation (#3854) : les tables de
  `SYNC_SECRET_TABLES` (le cache de retour arrière `api_key_backups`) et
  les champs `api_key_*` de `user_settings`
  (`EXCLUDED_USER_SETTINGS_FIELDS`, la même liste que la sauvegarde) ne
  passent la synchronisation dans aucun sens ; côté navigateur, le filtre
  se trouve dans `frontend/src/storage/sync/sync-secrets.ts`.
- Format de sauvegarde : JSON ; les clés API sont retirées à l'export ; la
  restauration est une fusion.
- Isolation des tests : les répertoires de données de production portent
  un marqueur `.adaptive-learner-production` ; si un test le voit,
  l'exécution s'arrête avec `pytest.exit(returncode=2)`.

## Structure du frontend (après la division des dossiers fourre-tout)

Les dossiers sont regroupés par responsabilité ou domaine, chacun avec un
barrel (`index.ts`) + une réexportation par le parent :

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

La navigation principale est une seule liste typée
(`components/nav/nav-targets.ts`), affichée en entrées groupées par un
composant réutilisable `NavGroup` : **Apprendre** (Tableau de bord,
Parcours d'apprentissage, Session), **Contenu** (`/content`), **Progrès**
(`/progress`), puis Paramètres et Aide. Sur ordinateur, elle apparaît comme
une barre supérieure, sur les largeurs étroites comme un tiroir hamburger -
un seul moteur de rendu, deux présentations. Une `BottomTabBar` mobile
(Apprendre, Contenu, Parcours d'apprentissage, Progrès, Plus, avec une
feuille inférieure « Plus » pour Paramètres et Aide) s'active en option
avec le réglage de la position du menu (`useNavPosition`, `"top"` par
défaut) et se masque pendant les leçons et dans le parcours d'accueil.
Plusieurs pages sont des hubs à onglets :

- **Dashboard** - onglets Aperçu / Activité / Missions
  (`DashboardOverviewTab` / `DashboardActivityTab` /
  `DashboardMissionsTab` ; seul l'onglet actif est monté).
- **ProgressHub** (`/progress`) - Aperçu / Statistiques / Mes parcours.
- **ContentHub** (`/content`) - Découvrir / Mon contenu / Importer /
  Créer, dans un ordre que l'utilisateur peut configurer
  (`contentTabOrderPref.ts`).

Les anciens liens restent valides grâce à des redirections
(`/statistics` → `/progress?tab=stats`, `/curriculum` →
`/progress?tab=paths`, `/discover` → `/content?tab=discover`, `/import` →
`/content?tab=import`).

## Thèmes

Des design tokens en variables CSS pilotent chaque propriété visuelle - 12
fichiers de thème (`light`, `dark`, `ocean`, `forest`, `high-contrast`,
`sepia` + les préréglages recommandés WCAG AA `catppuccin-latte/-mocha`,
`supabase`, `graphite`, `soft-pop`, `amethyst-haze`), plus un mode `auto`
qui suit le système d'exploitation. L'ensemble canonique de tokens se
trouve une fois par thème dans `frontend/src/styles/themes/theme-*.css` ;
les tokens indépendants du thème se trouvent dans `global.css`. **Tailwind
CSS v4 + shadcn/ui** sont adoptés (v1.54.0+, migration progressive) : les
utilitaires consomment les variables CSS via un pont `@theme`, si bien que
chaque thème change les couleurs automatiquement. La nouvelle interface
utilise des utilitaires Tailwind (adossés aux tokens) ; aucune couleur
codée en dur, ce que garantit `no-hardcoded-colors.test.ts`.

## Mobile / PWA

`@media (max-width: 768px)` est le seuil mobile canonique (tiroir
hamburger, cibles tactiles de 44×44, mises en page empilées).
`@media (max-width: 360px)` est le filet de sécurité pour les largeurs
extrêmement étroites. Les styles pour ordinateur ≥769px restent inchangés.

Service worker (Workbox via vite-plugin-pwa) : NetworkFirst sur les GET
`/api/` avec un délai de 4 s, un LRU de 24 h et un plafond de 60 entrées.
Les requêtes `/api/` qui modifient des données sont en NetworkOnly.
