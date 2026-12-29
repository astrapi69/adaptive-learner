# Capa de almacenamiento

La capa de almacenamiento (`frontend/src/storage/`) le da
al frontend dos backends intercambiables detrás de un único
contrato. El contrato está en
`frontend/src/storage/types/core/service.ts`; su lista de espacios de
nombres allí es la referencia.

## Estructura de directorios

`storage/` contiene en su raíz las dos implementaciones de
`IStorageService` y la factoría, y agrupa la lógica portada en diez
subdirectorios por ámbito:

- Raíz: `api-storage.ts` (ApiStorage), `dexie-storage.ts`
  (DexieStorage), `index.ts` (la factoría `getStorage()`).
- Subdirectorios: `ai/`, `anki/`, `backup/`, `content/`, `dexie/`,
  `gamification/`, `lessons/`, `services/`, `sync/`, `types/`
  (y el propio `types/` se divide en `content/`, `core/`,
  `integrations/`, `learning/`).

## IStorageService

`frontend/src/storage/types/core/service.ts` define la interfaz que satisface
cada implementación de almacenamiento. Refleja los espacios de
nombres `api.*` de `api/client.ts` en una correspondencia 1:1:

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Núcleo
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
  // Copia de seguridad + exportación
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taxonomía
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Gamificación + exportaciones
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // Contenido + aprendizaje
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

Cada página consume `IStorageService` mediante la factoría
`getStorage()`. Las páginas nunca importan `api/client.ts` ni la
base de datos Dexie directamente.

## ApiStorage

`storage/api-storage.ts` es un paso directo ligero hacia `api.*`.
Cada método delega en una correspondencia 1:1.

## DexieStorage

`storage/dexie-storage.ts` persiste todo en IndexedDB mediante
Dexie 4. El esquema en `storage/dexie/db.ts` refleja los
modelos SQLAlchemy y añade almacenes que solo existen en el
navegador; qué almacén corresponde a qué tabla, por área, lo
muestra la página [Modelo de datos](data-model.md).

`DexieStorage` NO es un archivo gigante. Está dividido en módulos de
espacio de nombres por dominio, agrupados por ámbito. El motor Dexie, los
espacios de nombres CRUD genéricos y las migraciones de esquema están en
`storage/dexie/`:

| Módulo | Responsabilidad |
|---|---|
| `dexie/db.ts` | motor de base de datos Dexie + versiones del esquema |
| `dexie/db-migrations.ts` | migraciones aditivas hacia delante |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | formas de fila + CRUD genérico |
| `dexie/dexie-users.ts` | espacios de nombres users + projects |
| `dexie/dexie-settings.ts` | espacio de nombres settings |
| `dexie/dexie-session.ts` | orquestación de la sesión |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | espacio de nombres imports |
| `dexie/dexie-user-data.ts` | contribuciones, rutas de aprendizaje propias, estado de redundancia de idioma |
| `dexie/badges-data.ts` | catálogo inicial de insignias incluido |

Los espacios de nombres Dexie propios de un dominio están junto a su
lógica de dominio y no en `dexie/`:

| Módulo | Responsabilidad |
|---|---|
| `gamification/dexie-gamification.ts` | XP / insignias / racha |
| `gamification/lesson-xp-dexie.ts` | regla de XP por lección |
| `gamification/missions-dexie.ts` | misiones diarias |
| `lessons/lesson-progress-dexie.ts` | progreso de las lecciones |
| `lessons/element-errors-dexie.ts` | seguimiento de errores por elemento (SRS) |
| `content/content-loader-dexie.ts` | sets de contenido |

La lógica portada de IA + sesión está en `storage/ai/`:

| Módulo | Responsabilidad |
|---|---|
| `ai/prompts.ts` | matriz de prompts de sistema de 42 celdas |
| `ai/step-evaluator.ts` | puerto del evaluador de pasos de doble prompt |
| `ai/session-flow.ts` | orquestación de inicio + mensaje |
| `ai/ai-providers.ts` | clientes HTTP Anthropic/OpenAI/Gemini |

La lógica de evaluación / seguimiento / herramientas está en
`storage/services/`:

| Módulo | Responsabilidad |
|---|---|
| `services/assessment.ts` | paquete de 12 preguntas + calculadora del perfil |
| `services/tracking.ts` | agregador + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

Los datos incluidos viven en `frontend/src/data/`:

- `assessment-questions.json` - exportado literalmente de la
  lista `QUESTIONS` del backend (12 preguntas, multilingüe).
- `session-prompts.json` - exportado literalmente del diccionario
  `_PROMPTS` del backend (6 métodos × 7 pasos).

## Integridad de los datos en Dexie

IndexedDB es asíncrona y la comparten varias pestañas, así que un simple
get-spread-put pierde actualizaciones concurrentes. DexieStorage usa:

- **Mutación atómica, nunca leer-modificar-escribir sin protección.**
  `table.modify(...)` para actualizar campos en el sitio y
  `db.transaction("rw", ...)` para envolver un `update` que reemplaza la
  fila completa.
- **Índices únicos como red de seguridad en la base de datos** (p. ej.
  `&user_id` en los singletons, `&key` en badges, el compuesto
  `&[user_id+badge_id]` en `userBadges`).
- **Migraciones aditivas hacia delante.** Un índice o una tabla nuevos
  suben la versión del esquema Dexie; la actualización rellena /
  deduplica las filas existentes. Los almacenes de una versión existente
  nunca se modifican en el sitio: en su lugar se añade una nueva
  `version(n)`.

## Formato de copia de seguridad

La copia de seguridad es un archivo `.alb`: un ZIP, no un único volcado
JSON. Junto a los datos de las tablas lleva bloques que el propio frontend
captura y aplica en ambos modos de almacenamiento (la lista está en
`frontend/src/lib/backup/portableBackup.ts`), por ejemplo la instantánea
de localStorage, `plugin_settings` (como los repositorios de contenido
conectados, las invitaciones canjeadas o el interruptor del repositorio de
aprendizaje; un token de repositorio y la carpeta del repositorio no
viajan) y `ai_validation_results` (informes de comprobación de contenido
con IA en caché, vacío en modo API). Toda ruta de copia de seguridad
completa pasa por `exportPortableBackup` / `restoreClientSnapshots`; la
lógica de tablas está en `storage/backup/`. Un set descargado que su
fuente todavía ofrece viaja en `content_set_refs` (fuente, id del set,
versión) en lugar de `content_sets`, y la restauración lo descarga de
nuevo; los sets propios y los que nada más podría recuperar se quedan en
`content_sets`
(`frontend/src/lib/backup/references/contentReferences.ts`).

## Añadir un tercer backend de almacenamiento

Implementa `IStorageService` con la capa de persistencia que
quieras (Supabase, Firestore, una API REST personalizada).
Regístralo en la factoría de `storage/index.ts`:

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

Añade el modo al tipo `StorageMode` en
`storage/types/core/service.ts`:

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Conéctalo a la sección de modo de almacenamiento de la interfaz
de Ajustes. No se necesitan otros cambios de archivo - las páginas
siguen usando `getStorage()`.

## Llamadas a la IA directas desde el navegador

`storage/ai/ai-providers.ts` implementa tres clientes de proveedor:

- **Anthropic** - POST a `https://api.anthropic.com/v1/messages`
  con el encabezado `anthropic-dangerous-direct-browser-access: true`.
  Este es el opt-in explícito de Anthropic para llamadores desde
  el navegador; sin él CORS rechaza.
- **OpenAI** - POST a `https://api.openai.com/v1/chat/completions`
  con `Authorization: Bearer ${apiKey}`. CORS abierto por defecto.
- **Gemini** - POST a
  `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`.
  Autenticación por parámetro de consulta, sin campo system; los
  mensajes del sistema se pliegan en el primer turno del usuario.

Los tres normalizan los errores en `ApiError(status, "Provider: detail")`
para que la interfaz de toast / Issue de GitHub existente los
renderice sin bifurcaciones.

## ¿Por qué claves API en texto claro en el modo Dexie?

En el modo Dexie la clave API del usuario se guarda en texto
claro en IndexedDB (`UserSettings.api_key_{provider}`). Modelo
de amenaza aceptable:

- Los datos nunca salen del propio dispositivo del usuario.
- El proveedor de IA es el ÚNICO endpoint de red que ve la clave.
- Cifrar en IndexedDB requeriría una contraseña por sesión (hostil
  para la UX) o una clave fija incluida en la aplicación (teatro
  de seguridad - el atacante tiene el paquete).

El comportamiento en modo Servidor es diferente: las claves API
pasan por el cifrado Fernet en reposo (`ADAPTIVE_LEARNER_SECRET_KEY`).
ApiStorage nunca ve el texto claro.

Ambos modos también muestran una
atribución de origen por proveedor
(`UserSettings.key_source_anthropic | openai | gemini`) para que
la interfaz pueda mostrar «Clave de: secrets.yaml» / «entorno» /
«Ajustes». En el modo Dexie el origen se reduce a `settings` o
`none` porque el sandbox del navegador no tiene acceso al sistema
de archivos - `secrets.yaml` es un concepto de escritorio /
modo servidor.

## Resolución de modo

`storage/index.ts` resuelve el modo en este orden:

1. `VITE_STORAGE_MODE === "dexie"` en tiempo de compilación - un
   despliegue solo Dexie (GH Pages / PWA instalada) no tiene backend, así
   que esto manda y prevalece sobre cualquier preferencia guardada. Una
   elección `"api"` antigua que siguiera guardada nunca se podría cumplir
   allí y cada petición daría 404.
2. `localStorage["adaptive-learner.storage_mode"]` - elección del
   usuario desde Ajustes; solo se consulta cuando la compilación NO es
   solo Dexie.
3. `VITE_STORAGE_MODE` (cualquier otro valor) - valor por defecto en
   tiempo de compilación.
4. Fallback: `"api"` (valor por defecto en desarrollo local).

El resultado se almacena en caché durante la vida de la página.
El código de prueba puede reiniciarlo mediante
`_resetStorageCacheForTests()`.
