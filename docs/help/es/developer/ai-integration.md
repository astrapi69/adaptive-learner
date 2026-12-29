# Integración de IA

Adaptive Learner ejecuta cada conversación de aprendizaje a
través de hasta **tres** llamadas a la IA por viaje de ida y
vuelta - la respuesta en streaming, el evaluador de pasos y (en
el paso 7) el evaluador de transición de tema. Cuatro proveedores
se incluyen por defecto (uno, Perplexity, funciona solo en el
backend); los nuevos proveedores se conectan mediante la familia de
hooks `ai_complete*`.

## El hook ai_complete

```python
# backend/app/hookspecs.py
@hookspec(firstresult=True)
def ai_complete(
    messages: list[dict[str, Any]],
    model: str,
    api_key: str,
    max_tokens: int = 1024,
) -> str | None:
    """Devuelve el texto del asistente, o None si este plugin no maneja ``model``."""
```

`firstresult=True` significa que pluggy se detiene en el primer
retorno distinto de None. Cada plugin de proveedor comprueba el
prefijo del `model` y devuelve el texto del asistente si es
propietario del modelo:

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... llamar a la API de Anthropic, devolver el texto ...
```

Se incluyen cuatro plugins: `ai-anthropic` (claude-*), `ai-openai`
(gpt-*), `ai-gemini` (gemini-*) y `ai-perplexity` (sonar-*). El plugin
de Perplexity funciona solo en el backend (no tiene cliente directo
desde el navegador), así que sirve al modo API, pero no a la
compilación en modo Dexie.

## Variantes asíncrona y en streaming

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """Awaitable; misma forma que ai_complete. v1.5.0+."""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """Devuelve un iterador asíncrono de deltas de texto. v1.6.0+."""
```

`ai_complete_async` lo usa la ruta de sesión en el límite de
ciclo paso 6→7 para que la evaluación de pasos y la transición
de tema se disparen de forma concurrente mediante `asyncio.gather`
(`async_evaluation: true` en `session.yaml`).

`ai_complete_stream` alimenta el endpoint SSE en streaming
`POST /api/plugins/session/{id}/message/stream` que emite eventos
`start` / `chunk` / `done`.

## Lógica de selección de proveedor (v1.20.0)

`_resolve_active_key()` de la ruta de sesión llama a
`services/settings.resolve_api_key(db, user_id, provider)`
que recorre la cadena de tres capas:

1. Variable de entorno `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` en
   `~/.config/adaptive_learner/secrets.yaml`.
3. `UserSettings.api_key_<provider>` descifrado con Fernet.
4. `None` - la llamada muestra `ai_error` en la interfaz.

`resolve_default_model(db, user_id, provider)` recorre la misma
cadena para la sobrescritura del modelo (env > yaml > sobrescritura
de interfaz > `DEFAULT_MODELS[provider]`).

Luego se dispara `ai_complete*` con los valores resueltos. El
plugin del proveedor correspondiente devuelve el texto; los demás
devuelven None (firstresult se detiene en el primer resultado).

## Arquitectura de doble prompt (v0.5.0) + auto-bucle (v1.4.0)

Cada `POST /api/plugins/session/{id}/message` para un rol `user`
realiza hasta tres llamadas a la IA:

1. **Respuesta de aprendizaje** - en streaming mediante
   `ai_complete_stream`. Prompt del sistema compuesto por
   `build_prompt(project, profile, method, cycle_step, lang)`
   desde la matriz de 42 celdas, con una instrucción explícita de
   "responde en el idioma de quien aprende" añadida al final
   (`build_language_directive(lang)`, #827 - ver más abajo).
   `max_tokens=1024`. SSE emite eventos `start` / `chunk` / `done`.
2. **Evaluador de pasos** - prompt del sistema separado
   (`EVALUATION_SYSTEM_PROMPT`) que pide a la IA leer el
   intercambio y emitir un veredicto JSON (`advance`,
   `confidence`, `reason`, `suggested_step`). `max_tokens=256`.
   El veredicto del evaluador dirige el avance de `cycle_step`
   (condicionado a `confidence ≥ 0.7`).
3. **Transición de tema** - solo en el paso 7. Una tercera
   llamada a la IA juzga si el tema fue integrado y si se debe
   iniciar un nuevo ciclo en un nuevo subtema. Límite de
   `max_cycles=5` por sesión.

Si el evaluador devuelve JSON no analizable, se activa el
fallback determinista de +1 (limitado a 7) y se registra
`fallback_used=True`.

El límite de ciclo (paso 6 → 7) dispara la evaluación de pasos
y la transición de tema de forma concurrente mediante
`asyncio.gather` (ahorra ~T₂ de latencia). Devuelto en el bloque
`timings` de la respuesta del mensaje (`learning_ms`,
`evaluation_ms`, `topic_transition_ms`, `total_ms`,
`parallel_saved_ms`).

## La matriz de prompts de 42 celdas

`plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`
contiene un `dict[method, dict[step, dict[lang, str]]]` - seis
métodos, siete pasos, dos idiomas, 84 celdas. Cada celda es 1-2
oraciones que establecen el rol de la IA + la tarea del paso. Un
bloque de contexto («Proyecto de aprendizaje: 'X' | Objetivo: 'Y'.
Pista del perfil: …») se adjunta en el momento de la composición.

Para el modo Dexie, los prompts se exportan literalmente a
`frontend/src/data/session-prompts.json` y los carga
`frontend/src/storage/ai/prompts.ts`. El mismo texto, el mismo
formato de bloque de contexto - sin deriva posible.

## Instrucción de idioma de salida (#827)

La matriz de 42 celdas está escrita solo en dos idiomas (de / en), así
que quien use otro de los idiomas de la interfaz recibiría un prompt en
inglés y una respuesta en inglés. Para evitarlo, al prompt de sistema
compuesto se le añade una instrucción explícita de "responde en el idioma
de quien aprende". Nombra ese idioma (nombre en inglés + endónimo) para
que la IA responda en él, sea cual sea el idioma en que está escrito el
propio prompt, y cubre los **11** idiomas de la interfaz.

El backend la construye en
`plugins/adaptive-learner-plugin-session/.../prompts.py`
(`LANGUAGE_NAMES` + `build_language_directive(lang)`); el puerto Dexie
es idéntico byte a byte en
`frontend/src/storage/ai/prompts.ts`
(`buildLanguageDirective(lang)`), así que los dos modos nunca divergen.

## Añadir un nuevo proveedor

1. Crea `plugins/adaptive-learner-plugin-ai-newprovider/`. <!-- doc-ref-exempt: the directory the reader creates -->
2. Implementa el hookimpl `ai_complete`: comprueba el prefijo del
   modelo, llama a la API HTTP del proveedor, devuelve el texto.
3. Añade el proveedor con un modelo por defecto económico a
   `DEFAULT_MODELS` en `backend/app/services/ai_caller.py`; es la única
   tabla (la leen el plugin de sesión, las importaciones y la
   validación de lecciones, y una prueba rechaza una segunda copia).
4. Añade el nombre del proveedor al enum `AIProvider` en
   `app/schemas/__init__.py`.
5. Añádelo a `AI_PROVIDERS` en
   `frontend/src/lib/constants.ts`.
6. Para paridad en modo Dexie: añade un cliente a
   `frontend/src/storage/ai/ai-providers.ts` y enrútalo desde
   `aiComplete()`.

Cada plugin de proveedor prueba su hookimpl + la llamada al
proveedor de forma aislada - consulta
`plugins/adaptive-learner-plugin-ai-anthropic/tests/` como
plantilla (la llamada HTTP al proveedor está simulada).

## Llamadas directas desde el navegador (modo Dexie)

En el modo Dexie la llamada a la IA no pasa por el sistema de
plugins. `storage/ai/ai-providers.ts` realiza la solicitud HTTP
directamente. Anthropic requiere el encabezado
`anthropic-dangerous-direct-browser-access: true` para superar
la verificación previa CORS; OpenAI y Gemini aceptan llamadas
directas desde el navegador por defecto.

La lógica de doble prompt es la misma en ambos modos -
`storage/ai/session-flow.ts` llama a `aiComplete()` dos veces y
analiza el JSON del evaluador de la misma manera que lo hace el
backend. Todas las funciones de IA directas desde el navegador están en
`frontend/src/lib/ai/` (los motores puros) y
`frontend/src/storage/ai/` (los clientes de los proveedores), así que
el despliegue en GitHub Pages ejecuta toda la superficie de IA sin
backend.

## Umbral de confianza

`step_evaluation.confidence_threshold` en
`backend/config/plugins/session.yaml` (por defecto 0.7) determina si un
veredicto real del evaluador (sin fallback) realmente mueve el
paso del ciclo. Ponlo más alto para ser más conservador, más bajo
para ser más agresivo. Los veredictos de fallback (fallos de
análisis) siempre aplican el avance de +1 independientemente.

El puerto Dexie refleja esto con un 0.7 fijo en
`storage/ai/session-flow.ts`; `session-flow.test.ts` lee el valor de
`session.yaml` y falla si ambos divergen. A propósito no hay ningún
ajuste en la interfaz: las claves son `# INTERNAL` y solo se editan
en el YAML (#3436).

## Pipeline de generación de ejercicios con IA (EXP-036 / AIX-01..06)

La IA puede redactar ejercicios para una lección que solo tiene teoría.
El pipeline es `generate -> quality-gate -> balance -> feedback`, todo
en `frontend/src/lib/ai/`. Los motores tienen calidad de biblioteca (sin
importar estado de la app) y reciben un SEAM de proveedor, de modo que
las rutas Dexie (directa desde el navegador) y API inyectan su propia
función de completado:

1. **Generar (AIX-01)** -
   `exercise-generation-prompt.ts` construye el prompt a partir de los
   pasos de teoría de la lección; `generate-exercises.ts` llama a la IA
   y `exercise-generation-parser.ts` analiza la respuesta de forma
   defensiva y la convierte en tarjetas de estructura válida (tolera la
   salida entre vallas de código y la prosa de preámbulo).
2. **Control de calidad (AIX-03)** -
   `exercise-quality-gate.ts` es un filtro determinista (sin IA):
   rechaza duplicados, respuestas de un solo carácter, un distractor
   igual a la respuesta correcta, una tarjeta de emparejamiento con
   menos de tres parejas, etc., y marca los problemas leves como avisos.
3. **Equilibrio (AIX-04)** -
   `exercise-distribution.ts` reordena (nunca borra) las tarjetas para
   que ningún tipo de ejercicio esté sobrerrepresentado al principio y
   el mismo tipo no se repita tres veces seguidas mientras haya otro
   disponible. `distributionGaps()` informa de los tipos ausentes para
   que un prompt de regeneración pueda mencionarlos.
4. **Regenerar con comentarios (AIX-05)** - los comentarios del usuario
   se incorporan al prompt para otra pasada.

En las lecciones solo de teoría aparece un **botón "Generar ejercicios"**
(AIX-02), y la **generación por lotes (AIX-06)** ejecuta el pipeline por
lección de forma secuencial en todas las lecciones solo de teoría de un
set (`generate-exercises-for-set.ts` + `set-batch-deps.ts`): secuencial
por el presupuesto de tokens y los límites de frecuencia, informa del
progreso, salta una lección que falla y respeta un `AbortSignal` (las
lecciones ya generadas se conservan).

## Validación de contenido con IA (EXP-033)

Comprobaciones de calidad con IA para todo un set de contenido propio.
El usuario elige proveedor + modelo y ejecuta un informe **"Comprobar con
IA"**:

- `content-validator.ts` construye un prompt **por lotes**
  (`VALIDATION_BATCH_SIZE` tarjetas por llamada) y analiza la respuesta
  JSON; `validation-runner.ts` orquesta los lotes y agrega los
  resultados por tarjeta detrás del mismo seam de proveedor. Los
  controles de coste limitan las tarjetas por ejecución y el punto de
  llamada aplica un límite de frecuencia.
- El informe se guarda en caché en IndexedDB y se puede exportar a
  Markdown (`validation-markdown.ts`), con una línea de procedencia
  "Verificado con: <provider> <model>" (`validation-provenance.ts`).
- Un **hash de contenido + firma** (`content-hash.ts`,
  `validation-signature.ts`) respalda una **insignia "Revisado por
  IA"**, de modo que un set cuyo contenido cambió después de la
  comprobación deja de mostrarse como validado.

## Resumen de proveedores configurados + prueba por proveedor (#810)

La pestaña IA de Ajustes muestra una `ConfiguredProvidersTable`: una fila
por proveedor con su modelo, una **vista previa enmascarada de la clave**
(primeros 4 + puntos suspensivos + últimos 4 mediante
`lib/providers/maskSecret.ts`), el botón de opción del proveedor activo y
un **botón Probar por proveedor**. La prueba consulta el endpoint de la
**lista de modelos** del proveedor (OpenAI `/v1/models`, Gemini
`/v1beta/models`, Anthropic `/v1/models`), **no** una llamada de
generación, así que una prueba con éxito no cuesta nada (#800).

La vista previa enmascarada llega en la carga de ajustes
(`key_preview_<provider>`): se calcula en el servidor en modo API y en el
cliente en modo Dexie, así que el resumen funciona en ambos modos.

La elección de modelo agrupa la lista de modelos en vivo en
**Recomendado** + **Todos los modelos**
(`lib/ai/model-recommendations.ts`): una pequeña lista estática de
FAMILIAS de modelos recomendadas (se comparan como prefijos de id, gana
la variante con la fecha más reciente) sube los mismos 2-3 buenos modelos
al principio en cada proveedor. La lista en vivo se obtiene mediante el
mismo endpoint de lista de modelos (`storage/ai/model-discovery.ts` en
modo Dexie; `backend/app/services/model_discovery.py` en modo API), con
una caché de sessionStorage por pestaña.

## Control de funciones (activa / desactivada / oculta)

Las funciones de IA se controlan mediante un registro central
(`frontend/src/features/featureConfig.ts`) y el hook
`useFeatureAvailable` (`features/useFeatureAvailable.ts`), que se resuelve
a partir de un contexto memoizado `{mode, hasAiKey}`. Cada función basada
en IA (iniciar/reanudar sesión, análisis de conversaciones, extracción
Anki, preguntas/guía de NotebookLM, generación de lecciones con IA,
pronunciación) está en `NEEDS_AI_KEY`: se muestra **activa** con una clave
utilizable, **desactivada** (motivo `api_key_required`) sin ella, y nunca
se **oculta** en silencio, conforme a la política de estados de función
visible pero desactivada (#335).

## Otras superficies de IA (resumen de solo lectura)

Varias funciones fuera de sesión usan los mismos plugins de
proveedor de IA mediante `ai_complete*`:

- **Analizador de conversaciones** (Fase 12 / v0.9.0+) -
  `frontend/src/chat_import/analysis.ts` divide los
  transcripts importados en fragmentos de 16K caracteres con
  superposición de 2 mensajes, dispara `ai_complete` por
  fragmento y fusiona los resultados. Extrae tema / puntos
  débiles / patrones de errores / método recomendado /
  vocabulario (desde v1.20.0). El analizador JSON tolerante
  maneja el comportamiento defectuoso de modelos de clase Haiku
  (salida entre vallas de código, prosa de preámbulo).
- **Extracción Anki** (Fase 30 / v1.17.0) - `plugins/.../anki/card_extraction.py`
  extrae candidatos a tarjetas de memoria de una sesión o
  conversación; la ruta de vocabulario se ejecuta del lado del
  cliente sin IA cuando `analysis_result.vocabulary` está
  relleno.
- **Preguntas de estudio NotebookLM + guía** (Fase 32 / v1.19.0) -
  `plugins/.../notebooklm/question_generator.py` + `study_guide.py`;
  analizador JSON tolerante; las preguntas editadas por el usuario
  omiten la regeneración.
- **Juez de pronunciación** (Fase 31 / v1.18.0) -
  `plugins/.../pronunciation.py` genera frases objetivo y juzga la
  similitud del audio del aprendiz (habilitación condicionada a
  la taxonomía de materias de Idiomas).
