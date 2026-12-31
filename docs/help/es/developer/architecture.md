# Arquitectura

Adaptive Learner es una aplicación de 4 capas impulsada por
plugins.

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
│ PluginForge        ^0.10.0 (PyPI externo; acceso por        │
│                    identidad via target_application)        │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ entry_points
┌─────────────────────────────────────────────────────────────┐
│ Plugins            un paquete Poetry por plugin en plugins/;│
│                    el catálogo y los niveles están en       │
│                    CLAUDE.md                                │
└─────────────────────────────────────────────────────────────┘
```

Las nuevas funcionalidades SIEMPRE pertenecen a un plugin, a
menos que toquen el núcleo (usuarios / proyectos / ajustes /
plan de estudios / temas / lecciones / copia de seguridad /
sincronización / sistema / importación).

## Almacenamiento dual (v0.7.0)

El frontend tiene un único punto de entrada donde se elige el
almacenamiento: `getStorage(): IStorageService`. Dos
implementaciones satisfacen un mismo contrato:

- **`apiStorage`** (por defecto): envoltorio ligero sobre
  `api/client.ts` que habla con el backend FastAPI.
- **`dexieStorage`** (local primero): pila completa de IndexedDB
  que refleja los modelos SQLAlchemy. Las llamadas a la IA se
  disparan directamente desde el navegador mediante el espacio de
  nombres `storage/ai/`.

`IStorageService` (`storage/types/core/service.ts`) expone sus
espacios de nombres (users, projects, settings, assessment, session
con streaming, tracking, tools, curricula, topics, lessons, plugins,
imports, system, backup, export, subjects, tags, projectTaxonomy,
gamification, anki, pronunciation, notebooklm, contentLoader,
lessonProgress, elementErrors, pluginSettings, learningRepo, missions,
github). Ambas implementaciones implementan cada método.
`DexieStorage` está dividido en módulos de espacio de nombres por
dominio en `storage/dexie/`, `storage/gamification/`,
`storage/lessons/`, `storage/content/`, etc., no es un único archivo
gigante.

La factoría lee `localStorage["adaptive-learner.storage_mode"]`,
luego `VITE_STORAGE_MODE` (configurado por la compilación de GH
Pages) y luego toma `api` por defecto. Cambiar de modo no es un
intercambio en vivo: la página de Ajustes persiste la elección y
muestra un aviso de recarga requerida.

## Secretos en tres capas (v1.20.0 / Fase 34)

```
variables de entorno  > secrets.yaml         > columna BD Fernet
ADAPTIVE_LEARNER_*      ~/.config/...yaml      api_key_<provider>
```

Cada llamada a la IA recorre la cadena mediante
`services/settings.resolve_api_key`:

1. Variable de entorno `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` en
   `~/.config/adaptive_learner/secrets.yaml`.
3. Columna BD descifrada con Fernet.
4. `None` - la llamada a la IA muestra un error en la interfaz.

La atribución del origen vive en `UserSettingsOut.key_source_*`
(enumeración: `env` / `secrets_yaml` / `settings` / `none`).
La interfaz de Ajustes deshabilita Guardar / Eliminar cuando el
origen es env o secrets_yaml.

La misma cadena se aplica a las sobrescrituras de `default_model`
por proveedor; `secrets.yaml` supera a la sobrescritura de la
interfaz según el diseño de la Fase 34 (la configuración en
archivo prevalece sobre la interfaz para usuarios avanzados).

## Estructura del plugin

```
plugins/adaptive-learner-plugin-<nombre>/
  adaptive_learner_<nombre>/
    plugin.py     # <Nombre>Plugin(BasePlugin), implementaciones de hooks
    routes.py     # router FastAPI (delega en funciones de servicio)
    <módulo>.py   # lógica de negocio
  tests/
    test_*.py     # pruebas pytest
  pyproject.toml  # punto de entrada: [project.entry-points."adaptive_learner.plugins"]
```

- La clase del plugin hereda de `BasePlugin` (pluginforge).
- La lógica de negocio vive en sus propios módulos, NO en routes.py.
- routes.py contiene solo los endpoints FastAPI que delegan.
- Las especificaciones de hooks viven en `backend/app/hookspecs.py`.
- Dependencias del plugin como atributo de clase: `depends_on =
  ["session"]`.
- Todos los plugins son gratuitos (MIT). No existe una capa de licencias.

## Hooks (10 especificaciones en `backend/app/hookspecs.py`)

| Hook | Cuándo | ¿Primer resultado? |
|---|---|---|
| `get_assessment_questions(lang)` | Carga de la página de Evaluación | lista |
| `calculate_profile(answers)` | Envío de la Evaluación | lista |
| `create_session_prompt(...)` | Cada turno del chat | sí |
| `ai_complete(messages, model, api_key, max_tokens)` | Llamada estándar a la IA | sí (enruta por prefijo de modelo) |
| `ai_complete_async(...)` | Evaluación paralela en límite de ciclo (v1.5.0) | sí |
| `ai_complete_stream(...)` | Respuesta de sesión en streaming (v1.6.0) | sí |
| `recommend_method_switch(...)` | Panel principal + Sesión | lista |
| `on_session_complete(session, rating)` | Fin de sesión | broadcast |
| `get_progress_summary(project_id)` | Widgets del Panel principal | broadcast |
| `get_tool_recommendations(profile, lang)` | Herramientas del Panel principal | broadcast |

## Flujo de datos

```
UI (React) → IStorageService
            → (modo API) router FastAPI → servicio → SQLAlchemy → SQLite
            → (modo Dexie) tabla Dexie → IndexedDB
            ↓
            orquestador IA → resolve_api_key (env > yaml > BD)
                           → pluginforge → plugin proveedor ai_complete*
                           → SDK Anthropic / OpenAI / Gemini / Perplexity
```

Unidireccional. Sin acceso directo a la BD desde los routers. Los
servicios de petición del núcleo llegan a la BD solo a través de una
interfaz de **repositorio** (`backend/app/repositories/`, compuesta en
`deps.py`); el paquete de repositorios no contiene nada de HTTP y
devuelve entidades de dominio. Los plugins todavía usan la `Session` de
SQLAlchemy directamente (la fase 2 de la migración a repositorios está
pendiente). Sin código frontend en el backend.

## Gestión de errores

```
Frontend       ApiError (estado + detalle) → toast para el usuario
Cliente API    Error HTTP → convertido a ApiError
Router         Ligero, no captura nada. El manejador global de excepciones mapea.
Servicio       Lanza subclases de AdaptiveLearnerError
Plugin         Lanza PluginError(nombre_plugin, mensaje)
Externo        ExternalServiceError(servicio, mensaje) para SDK de proveedores
```

Los servicios NUNCA lanzan `HTTPException`; los routers no
capturan NADA. El manejador global de excepciones en `main.py`
mapea los errores de dominio a códigos de estado HTTP. Consulta
`.claude/rules/code-hygiene.md` para el patrón completo.

## Persistencia

- Backend: SQLAlchemy + SQLite. Migraciones Alembic en
  `backend/migrations/versions/`.
- Superficie de sincronización: cada tabla de `sync_service.ALL_SYNC_TABLES`;
  si una tabla se sincroniza como solo-adición o como mutable lo
  fija su `TableSpec.append_only` en
  `backend/app/services/sync_tables.py`. Las tablas en sí, por
  área: [Modelo de datos](data-model.md).
- Ninguna clave API en la sincronización (#3854): las tablas de
  `SYNC_SECRET_TABLES` (la caché de reversión `api_key_backups`) y los
  campos `api_key_*` de `user_settings` (`EXCLUDED_USER_SETTINGS_FIELDS`,
  la misma lista que usa la copia de seguridad) no pasan por la
  sincronización en ninguna dirección; en el navegador filtra
  `frontend/src/storage/sync/sync-secrets.ts`.
- Formato de copia de seguridad: JSON; claves API eliminadas en
  la exportación; la restauración es una fusión.
- Aislamiento de pruebas: los directorios de datos de producción
  llevan un marcador `.adaptive-learner-production`; si una
  prueba lo detecta, la ejecución aborta con
  `pytest.exit(returncode=2)`.

## Estructura del frontend (tras dividir las carpetas gigantes)

Las carpetas se agrupan por ámbito/dominio, cada una con un barrel
(`index.ts`) + reexportación desde la carpeta superior:

```
frontend/src/
  api/          cliente FastAPI (el único lugar donde vive fetch())
  components/   UI, agrupada por ámbito: dashboard/ lesson/ exercises/
                content/ settings/ nav/ progress/ session/ import/ ...
  features/     control de funciones (useFeatureAvailable, featureConfig)
  hooks/        hooks de React
  lib/          lógica de negocio, agrupada por dominio: lesson/ srs/ ai/
                adaptive/ review/ gamification/ content/ learning-path/ ...
  pages/        componentes de ruta + subcarpetas content/ dashboard/
                lesson/ learning-path/ onboarding/ system/
  shared/       componentes reutilizables independientes de la app
  storage/      almacenamiento dual; ver la página Capa de almacenamiento.
                Subcarpetas: dexie/ backup/ content/ gamification/ lessons/
                ai/ anki/ sync/ services/ types/
  styles/       tokens de diseño + CSS por tema
```

## Navegación

La navegación principal es una única lista tipada
(`components/nav/nav-targets.ts`) que se muestra como entradas agrupadas
mediante un `NavGroup` reutilizable: **Aprender** (Panel, Ruta de
aprendizaje, Sesión), **Contenido** (`/content`), **Progreso**
(`/progress`), y después Ajustes y Ayuda. En escritorio aparece como
barra superior; en anchos estrechos, como cajón hamburguesa: un solo
renderizador, dos presentaciones. Una `BottomTabBar` móvil (Aprender,
Contenido, Ruta de aprendizaje, Progreso, Más, con una hoja inferior
"Más" para Ajustes y Ayuda) se activa de forma opcional con el ajuste de
posición del menú (`useNavPosition`, por defecto `"top"`) y se oculta
durante las lecciones y en el flujo de entrada. Varias páginas son hubs
con pestañas:

- **Panel** - pestañas Resumen / Actividad / Misiones
  (`DashboardOverviewTab` / `DashboardActivityTab` /
  `DashboardMissionsTab`; solo se monta la pestaña activa).
- **ProgressHub** (`/progress`) - Resumen / Estadísticas / Mis rutas.
- **ContentHub** (`/content`) - Descubrir / Mi contenido / Importar /
  Crear, en un orden que el usuario puede configurar
  (`contentTabOrderPref.ts`).

Los enlaces antiguos siguen funcionando mediante redirecciones
(`/statistics` → `/progress?tab=stats`, `/curriculum` →
`/progress?tab=paths`, `/discover` → `/content?tab=discover`, `/import` →
`/content?tab=import`).

## Temas

Los tokens de diseño en variables CSS controlan cada propiedad visual:
12 archivos de tema (`light`, `dark`, `ocean`, `forest`,
`high-contrast`, `sepia` + los presets WCAG-AA recomendados
`catppuccin-latte/-mocha`, `supabase`, `graphite`,
`soft-pop`, `amethyst-haze`) más un modo `auto` que sigue al sistema
operativo. El conjunto canónico de tokens existe una vez por tema en
`frontend/src/styles/themes/theme-*.css`; los tokens independientes del
tema están en `global.css`. **Tailwind CSS v4 + shadcn/ui** están
adoptados (v1.54.0+, migración incremental): las utilidades consumen las
variables CSS mediante un puente `@theme`, así que cada tema cambia los
colores automáticamente. La UI nueva usa utilidades de Tailwind
(respaldadas por tokens); no hay colores fijos en el código, lo impone
`no-hardcoded-colors.test.ts`.

## Móvil / PWA

`@media (max-width: 768px)` es el punto de corte canónico para
móvil (cajón hamburguesa, objetivos táctiles de 44×44, diseños
apilados). `@media (max-width: 360px)` es la red de seguridad
para pantallas muy estrechas. Los estilos de escritorio ≥769px
no se modifican.

Service worker (Workbox mediante vite-plugin-pwa): NetworkFirst
en GET `/api/` con tiempo de espera de 4s, LRU de 24h, límite de
60 entradas. Las escrituras en `/api/` usan NetworkOnly.
