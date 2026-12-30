# Couche de stockage

La couche de stockage (`frontend/src/storage/`) donne au frontend deux
backends interchangeables derrière un seul contrat. Le contrat est
`frontend/src/storage/types/core/service.ts` ; la liste des espaces de
noms qui s'y trouve fait référence.

## Organisation des répertoires

`storage/` contient à sa racine les deux implémentations de
`IStorageService` et la fabrique ; la logique portée est regroupée en dix
sous-répertoires par domaine :

- Racine : `api-storage.ts` (ApiStorage), `dexie-storage.ts`
  (DexieStorage), `index.ts` (la fabrique `getStorage()`).
- Sous-répertoires : `ai/`, `anki/`, `backup/`, `content/`, `dexie/`,
  `gamification/`, `lessons/`, `services/`, `sync/`, `types/`
  (et `types/` se divise lui-même en `content/`, `core/`,
  `integrations/`, `learning/`).

## IStorageService

`frontend/src/storage/types/core/service.ts` définit l'interface que
satisfait chaque implémentation de stockage. Elle reflète un pour un les
espaces de noms `api.*` de `api/client.ts` :

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Core
  i18n: II18nNamespace;
  users: IUsersNamespace;
  projects: IProjectsNamespace;
  settings: ISettingsNamespace;   // get/set including key_source_*
  assessment: IAssessmentNamespace;
  session: ISessionNamespace;     // includes streamMessage()
  tracking: ITrackingNamespace;
  tools: IToolsNamespace;
  curricula: ICurriculaNamespace;
  topics: ITopicsNamespace;
  lessons: ILessonsNamespace;
  plugins: IPluginsNamespace;
  imports: IImportsNamespace;
  system: ISystemNamespace;
  // Backup + export
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taxonomy
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Gamification + exports
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // Content + learning
  contentLoader: IContentLoaderNamespace;
  lessonProgress: ILessonProgressNamespace;
  elementErrors: IElementErrorsNamespace;
  pluginSettings: IPluginSettingsNamespace;
  learningRepo: ILearningRepoNamespace;
  missions: IMissionsNamespace;
  github: IGitHubNamespace;
  reset(confirmation: string): Promise<{ reset: true; tables_cleared: number }>;
}
```

Chaque page consomme `IStorageService` via la fabrique `getStorage()`. Les
pages n'importent jamais directement `api/client.ts` ni la base Dexie.

## ApiStorage

`storage/api-storage.ts` est un simple passe-plat vers `api.*`. Chaque
méthode délègue un pour un.

## DexieStorage

`storage/dexie-storage.ts` persiste tout dans IndexedDB via Dexie 4. Le
schéma dans `storage/dexie/db.ts` reflète les modèles SQLAlchemy et ajoute
des stores qui n'existent que dans le navigateur ; quel store correspond à
quelle table, par domaine, est décrit sur la page
[Modèle de données](data-model.md).

`DexieStorage` n'est PAS un fichier fourre-tout. Il est divisé en modules
d'espaces de noms par domaine, regroupés par responsabilité. Le moteur
Dexie, les espaces de noms CRUD génériques et les migrations de schéma se
trouvent sous `storage/dexie/` :

| Module | Responsabilité |
|---|---|
| `dexie/db.ts` | moteur de base de données Dexie + versions du schéma |
| `dexie/db-migrations.ts` | migrations additives vers l'avant |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | formes des lignes + CRUD générique |
| `dexie/dexie-users.ts` | espaces de noms users + projects |
| `dexie/dexie-settings.ts` | espace de noms settings |
| `dexie/dexie-session.ts` | orchestration des sessions |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | espace de noms imports |
| `dexie/dexie-user-data.ts` | contributions, parcours d'apprentissage personnalisés, état de la redondance des langues |
| `dexie/badges-data.ts` | catalogue de badges livré |

Les espaces de noms Dexie propres à un domaine se trouvent à côté de la
logique de ce domaine, et non dans `dexie/` :

| Module | Responsabilité |
|---|---|
| `gamification/dexie-gamification.ts` | XP / badges / série |
| `gamification/lesson-xp-dexie.ts` | règle des XP de leçon |
| `gamification/missions-dexie.ts` | missions quotidiennes |
| `lessons/lesson-progress-dexie.ts` | progression des leçons |
| `lessons/element-errors-dexie.ts` | suivi des erreurs par élément (SRS) |
| `content/content-loader-dexie.ts` | ensembles de contenu |

La logique portée pour l'IA et les sessions se trouve sous `storage/ai/` :

| Module | Responsabilité |
|---|---|
| `ai/prompts.ts` | matrice de prompts système à 42 cellules |
| `ai/step-evaluator.ts` | portage de l'évaluation d'étape à double prompt |
| `ai/session-flow.ts` | orchestration du démarrage et des messages |
| `ai/ai-providers.ts` | clients HTTP Anthropic/OpenAI/Gemini |

La logique d'évaluation, de suivi et d'outils se trouve sous
`storage/services/` :

| Module | Responsabilité |
|---|---|
| `services/assessment.ts` | lot de 12 questions + calcul du profil |
| `services/tracking.ts` | agrégateur + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

Les données livrées se trouvent dans `frontend/src/data/` :

- `assessment-questions.json` - exporté tel quel depuis la liste
  `QUESTIONS` du backend (12 questions, multilingue).
- `session-prompts.json` - exporté tel quel depuis le dictionnaire
  `_PROMPTS` du backend (6 méthodes × 7 étapes).

## Intégrité des données Dexie

IndexedDB est multi-onglet et asynchrone : un simple
lire-étaler-réécrire perd donc des mises à jour concurrentes. DexieStorage
utilise :

- **Des mutations atomiques, jamais de lecture-modification-écriture sans
  garde.** `table.modify(...)` pour les mises à jour de champs sur place
  et `db.transaction("rw", ...)` autour d'un `update` qui remplace tout.
- **Des index uniques comme filet au niveau de la base** (p. ex. `&user_id`
  sur les singletons, `&key` sur les badges, l'index composé
  `&[user_id+badge_id]` sur `userBadges`).
- **Des migrations additives vers l'avant.** Un nouvel index ou une
  nouvelle table augmente la version du schéma Dexie ; la mise à niveau
  complète et dédoublonne les lignes existantes. Les stores d'une version
  existante ne sont jamais modifiés sur place - on ajoute une nouvelle
  `version(n)`.

## Format de sauvegarde

La sauvegarde est un fichier `.alb` - un ZIP, pas un unique dump JSON. À
côté des données des tables, il porte des blocs que le frontend capture et
applique lui-même dans les deux modes de stockage (la liste se trouve dans
`frontend/src/lib/backup/portableBackup.ts`), par exemple l'instantané de
localStorage, `plugin_settings` (comme les dépôts de contenu connectés, les
invitations utilisées, l'interrupteur du Learning Repository ; un token de
dépôt et le dossier du dépôt ne voyagent pas) et `ai_validation_results`
(les rapports mis en cache de la vérification du contenu par IA, vide en
mode API). Chaque chemin de sauvegarde complète passe par
`exportPortableBackup` / `restoreClientSnapshots` ; la logique des tables
se trouve sous `storage/backup/`. Un ensemble téléchargé que sa source
propose encore voyage dans `content_set_refs` (source, id de l'ensemble,
version) au lieu de `content_sets`, et la restauration le télécharge de
nouveau ; les ensembles personnels et ceux que rien d'autre ne pourrait
ramener restent dans `content_sets`
(`frontend/src/lib/backup/references/contentReferences.ts`).

## Ajouter un troisième backend de stockage

Implémente `IStorageService` avec la couche de persistance de ton choix
(Supabase, Firestore, une API REST personnelle). Enregistre-la dans la
fabrique de `storage/index.ts` :

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

Ajoute le mode au type `StorageMode` dans
`storage/types/core/service.ts` :

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Raccorde-le à la section du mode de stockage dans les paramètres. Aucun
autre fichier ne change - les pages passent toujours par `getStorage()`.

## Appels IA directs depuis le navigateur

`storage/ai/ai-providers.ts` implémente trois clients de fournisseurs :

- **Anthropic** - POST vers `https://api.anthropic.com/v1/messages` avec
  l'en-tête `anthropic-dangerous-direct-browser-access: true`. C'est
  l'accord explicite qu'Anthropic exige des appelants navigateur ; sans
  lui, CORS refuse.
- **OpenAI** - POST vers `https://api.openai.com/v1/chat/completions`
  avec `Authorization: Bearer ${apiKey}`. CORS ouvert par défaut.
- **Gemini** - POST vers
  `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`.
  Authentification par paramètre de requête, pas de champ system ; les
  messages système sont intégrés au premier tour de l'utilisateur.

Tous trois normalisent les erreurs en
`ApiError(status, "Provider: detail")`, si bien que les toasts et le lien
vers un ticket GitHub déjà présents dans le frontend les affichent sans
cas particulier.

## Pourquoi des clés API en clair en mode Dexie ?

En mode Dexie, la clé API de l'utilisateur se trouve en clair dans
IndexedDB (`UserSettings.api_key_{provider}`). Le modèle de menace est
acceptable :

- Les données ne quittent jamais l'appareil de l'utilisateur.
- Le fournisseur d'IA EST le seul point réseau qui voie jamais la clé.
- Chiffrer dans IndexedDB demanderait soit une saisie de mot de passe à
  chaque session (pénible à l'usage), soit une clé fixe livrée dans
  l'application (une sécurité de façade - l'attaquant a le bundle).

Le mode serveur se comporte autrement : les clés API y sont chiffrées au
repos avec Fernet (`ADAPTIVE_LEARNER_SECRET_KEY`). ApiStorage ne voit
jamais le texte en clair.

Les deux modes indiquent aussi l'origine de la clé par fournisseur
(`UserSettings.key_source_anthropic | openai | gemini`), pour que
l'interface puisse afficher « Clé depuis: secrets.yaml » /
« variable d'environnement » / « Paramètres ». En mode Dexie, l'origine se réduit à
`settings` ou `none`, parce que le bac à sable du navigateur n'a pas accès
au système de fichiers - `secrets.yaml` est une notion propre au bureau et
au mode serveur.

## Résolution du mode

`storage/index.ts` résout le mode dans cet ordre :

1. `VITE_STORAGE_MODE === "dexie"` au moment du build - un déploiement
   purement Dexie (GH Pages / PWA installée) n'a pas de backend ; cette
   valeur fait donc autorité et l'emporte sur toute préférence
   enregistrée. Un ancien choix `"api"` enregistré ne pourrait jamais y
   être satisfait et ferait échouer chaque requête en 404.
2. `localStorage["adaptive-learner.storage_mode"]` - le choix de
   l'utilisateur dans les paramètres, consulté seulement quand le build
   n'est PAS purement Dexie.
3. `VITE_STORAGE_MODE` (toute autre valeur) - valeur par défaut du build.
4. Repli : `"api"` (valeur par défaut en développement local).

Le résultat est mis en cache pour la durée de vie de la page. Le code de
test peut le réinitialiser via `_resetStorageCacheForTests()`.
