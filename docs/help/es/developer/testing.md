# Pruebas

La disciplina de pruebas de AdaptiveLearner se aplica mediante
`make test` en cada cambio. La estrategia es una pirámide:
unitarias en la base, integración en el medio, humo E2E en la
cima.

## Recuentos de pruebas

| Capa | Herramienta |
|---|---|
| Backend unit + integración | pytest ^9 |
| Pruebas de plugins (todos los plugins) | pytest ^9 |
| Frontend unit + integración | Vitest 4 |
| Humo E2E | Playwright |
| Puerta de publicación en modo Dexie | Playwright |

Los recuentos crecen con cada versión. Para evitar números
duplicados que se desincronizan, esta página NO fija ningún total.
`docs/audits/current-coverage.md` es la única fuente canónica y
siempre actual de recuentos de pruebas y cobertura. Los plugins son
assessment, los proveedores de IA (anthropic / openai / gemini /
perplexity), session, tracking, tools, gamification, anki,
notebooklm, learning-repo, content-loader y missions.

## Desarrollo guiado por pruebas: el flujo de trabajo

Todo lo que viene después de esta sección describe la infraestructura:
qué ejecutor usar, cómo simular, qué ejecuta la CI y dónde. Esta sección
describe el orden del trabajo. La norma vinculante está en el catálogo de
reglas del repositorio (`.claude/rules/tdd.md` y la sección Tests de
`.claude/rules/coding-standards.md`); esta página explica el flujo y
recorre un ciclo real. Donde las dos difieran, manda el catálogo de
reglas.

El ciclo es Red-Green-Refactor:

1. **RED** - escribe una prueba que describa el comportamiento deseado y
   ejecútala. Debe fallar, y debe fallar por el motivo esperado.
2. **GREEN** - escribe el código mínimo que la hace pasar. Nada "para más
   adelante".
3. **REFACTOR** - limpia nombres, duplicación y formato. Las pruebas
   siguen en verde y no se tocan.

### Cuándo se aplica la obligación

A todo cambio con comportamiento: una ruta de código nueva, una condición,
un cálculo, una validación, un mapeo. Las correcciones de errores son el
caso más estricto: una corrección sin una prueba que falle primero no es
una corrección demostrada. La prueba de reproducción se escribe antes de
la corrección y después se queda en el repositorio como protección contra
regresiones.

No se aplica a simples cambios de nombre, refactorizaciones mecánicas que
ya cubren pruebas existentes (que la suite siga en verde es la prueba),
formato, configuración sin lógica o documentación.

### Un ciclo real de este repositorio

El ejemplo es el script auxiliar de lanzamiento `scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
con su suite `backend/tests/test_bump_roadmap_header.py`. Se <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
eligió porque su estado rojo es inequívoco y no exige conocer el dominio:
el módulo bajo prueba todavía no existía, y el caso de error decisivo es
un archivo que falta.

El script y su suite se eliminaron el 2026-12-15, cuando `STATUS.md` pasó
a ser el único lugar para el estado del proyecto y desaparecieron las
cabeceras con fecha de la hoja de ruta. El ciclo de abajo se queda como
estaba: muestra los pasos, que no dependen de que la herramienta siga
existiendo.

**Qué había que construir**, en dos frases: `docs/ROADMAP.md` y
`docs/backlog.md` empiezan con una entrada en prosa "Current state" con
fecha, que llevaba cinco versiones seguidas desactualizada. El script
antepone la versión publicada como entrada nueva (con el resumen tomado de
las notas de la versión), pasa la entrada anterior a la cadena de
anteriores y debe negarse de forma visible cuando falta el archivo de
notas de la versión o el ancla de la cabecera.

**Primero la prueba.** El fixture construye la forma real del repositorio
en `tmp_path` (un `backend/pyproject.toml` con la versión canónica, los
dos archivos con cabecera, un archivo de notas de la versión), y las
pruebas usan el punto de entrada de la CLI, no funciones internas:

```python
@pytest.fixture()
def fake_repo(tmp_path: Path) -> Path:
    """Build a minimal repo layout the script operates on."""
    (tmp_path / "backend").mkdir()
    (tmp_path / "backend" / "pyproject.toml").write_text(
        '[tool.poetry]\nname = "adaptive_learner"\nversion = "2.7.0"\n',
        encoding="utf-8",
    )
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "ROADMAP.md").write_text(ROADMAP_TEMPLATE, encoding="utf-8")
    (docs / "backlog.md").write_text(BACKLOG_TEMPLATE, encoding="utf-8")
    releases = tmp_path / "changelog" / "releases"
    releases.mkdir(parents=True)
    (releases / "v2.7.0.md").write_text(CHANGELOG_BODY, encoding="utf-8")
    return tmp_path


def test_bump_prepends_current_state_and_demotes_prior_when_stale(
    fake_repo: Path,
) -> None:
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 0

    roadmap = (fake_repo / "docs" / "ROADMAP.md").read_text(encoding="utf-8")
    assert roadmap.count("Current state:") == 1
    assert "Current state: **v2.7.0 (released 2026-07-30 - " in roadmap
    assert (
        "see changelog/releases/v2.7.0.md).** Recent prior: **v2.6.1 (released 2026-07-24"
        in roadmap
    )
    assert "Recent prior: **v2.6.0" in roadmap
```

El caso de error por el que existe el script: falta el archivo de notas de
la versión, así que la ejecución debe fallar en lugar de escribir una
verdad a medias en las cabeceras.

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

El archivo contiene seis pruebas en total; las otras cuatro cubren la
idempotencia en la versión canónica, un ancla de cabecera ausente, la
extracción del resumen inicial y que `--dry-run` no escriba nada. Lee el
propio archivo para ver el cuadro completo.

**La ejecución en rojo.** Antes de que existiera una sola línea de
implementación:

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

(La línea cortada es la propia salida `-q` de pytest, sin editar.)

**Por qué este es el paso más importante.** Una prueba que nunca estuvo en
rojo no demuestra nada sobre lo que comprueba. Puede estar en verde porque
hace la pregunta equivocada, porque nunca llega al código o porque su
fixture no contiene nada. Este repositorio ha pagado esa lección más de
una vez:

- Cinco versiones consecutivas con la copia de seguridad "corregida"
  (#49, #57, #64, #115, #117) salieron con las pruebas unitarias en verde, y
  ninguna logró un viaje de ida y vuelta de exportación/importación que
  funcionara en la app real. Verde y equivocado: las pruebas hacían una
  pregunta que los datos reales nunca hacían. Por esa historia existe el
  gate del viaje de ida y vuelta manual de la copia de seguridad
  (BACKUP-AKZEPTANZTEST en `.claude/rules/quality-checks.md`).
- El oráculo de disponibilidad de contenido (#1816 / #1818) estaba en verde
  frente a fixtures `{source, id}` hechos a mano que codificaban la propia
  suposición del autor sobre lo que devuelve `listSets`. Frente a la forma
  real de `ContentSetEntry` la suposición era falsa en modo API; módulo y
  pruebas estaban en verde y equivocados a la vez. Es la trampa más común:
  construir el fixture para que encaje con la prueba en lugar de copiar en
  él la forma real de los datos.

Una nota sobre la calidad de un rojo: el error de recolección de arriba
solo es aceptable porque el módulo bajo prueba no existía en absoluto. En
un archivo totalmente nuevo, "no se puede importar" es el motivo esperado.
En cuanto el módulo existe, cada prueba debe fallar por su propio motivo:
la prueba del changelog ausente de arriba se pone en rojo por
`exit_code == 1`, no por un error de importación. Una prueba en rojo por
una errata en un import no ha demostrado nada.

**El código que la pone en verde**, en su primera versión. El núcleo es un
reemplazo anclado más una protección que falla de forma visible en el
punto de entrada:

```python
ROADMAP_ANCHOR = re.compile(r"Current state: \*\*v(\d+\.\d+\.\d+) \(released ")


def bump_roadmap(text: str, version: str, date: str, summary: str) -> str | None:
    """Prepend the new Current-state entry; None when already current."""
    match = ROADMAP_ANCHOR.search(text)
    if match is None:
        raise ValueError("ROADMAP.md: 'Current state: **vX.Y.Z (released' anchor not found")
    if match.group(1) == version:
        return None
    new_entry = (
        f"Current state: **v{version} (released {date} - {summary} "
        f"see changelog/releases/v{version}.md).** "
        f"Recent prior: **v{match.group(1)} (released "
    )
    return text.replace(match.group(0), new_entry, 1)
```

```python
    changelog_path = repo_root / "changelog" / "releases" / f"v{version}.md"
    if not changelog_path.exists():
        print(f"ERROR: {changelog_path} not found - draft the release notes first")
        return 1
```

**La ejecución en verde:**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**La limpieza posterior.** En este ciclo fue puramente mecánica: `ruff format`
reformateó el nuevo archivo de pruebas antes del commit ("1 file
reformatted"), sin cambios de lógica, y la suite siguió en verde. Cuando
hace falta una refactorización de verdad (nombres, extracción,
deduplicación), rige el mismo contrato: las pruebas no se tocan y están en
verde antes y después.

### Ejecutar el ciclo en este proyecto

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # el bucle corto
make test                                                     # el gate completo antes del commit
```

El equivalente del bucle corto en el frontend es
`cd frontend && bunx vitest run src/path/to/file.test.tsx`. Los hooks
de pre-commit no ejecutan pruebas, así que ejecuta `make test` tú mismo:
debe estar en verde después de cada cambio.

## pytest del backend

```bash
make test-backend
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

Las pruebas viven en `backend/tests/`. Los fixtures en
`conftest.py` proporcionan una base de datos SQLite en memoria
nueva por prueba, el `TestClient` y un gestor de plugins simulado.
El aislamiento de pruebas es estricto - `ADAPTIVE_LEARNER_TEST=1`
se establece antes de cualquier importación de `app.*`.

## Pruebas de plugins

Cada plugin tiene su propio directorio `tests/`:

```bash
make test-plugins              # todos los plugins
make test-plugin-session       # solo uno
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

Las pruebas de plugins no cargan la aplicación FastAPI - ejercitan
los módulos del plugin de forma aislada. Simula el `pluggy.PluginManager`
al probar la activación de hooks.

## Vitest del frontend

```bash
make test-frontend                # ejecuta Vitest desde frontend/
cd frontend && bunx vitest         # modo vigilancia
cd frontend && bunx vitest run src/storage/  # un directorio
```

Ejecuta Vitest desde `frontend/` (su configuración está en
`frontend/vite.config.ts`) o con `make test-frontend`. Desde la raíz del
repositorio no se encuentra la configuración, se usa el entorno `node` y
las pruebas que tocan el DOM fallan con
`ReferenceError: document is not defined`.

Las pruebas viven junto al código fuente: `Component.test.tsx`
junto a `Component.tsx`. happy-dom es el entorno; React 19 + RTL.
El guard de paridad de i18n (11 idiomas), el guard de paridad de tokens
de tema y el guard de tokens de diseño "sin colores fijos" se ejecutan
como pruebas de Vitest dentro de esta misma suite.

## Patrones de simulación

**Proveedores de IA**: simula `global.fetch` y verifica la URL,
los encabezados y el cuerpo:

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb**: al principio de cada archivo de prueba Dexie:

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

Cada prueba obtiene un IndexedDB en memoria nuevo - sin filtraciones.

**Simulaciones de api/client.ts** (páginas heredadas):

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

La página importa `getStorage()`, que delega en ApiStorage, que
delega en `api.*`. La simulación intercepta en la capa `api.*` y
sigue disparando a través de la pila de almacenamiento.

## E2E con Playwright

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # interactivo
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

Las especificaciones de humo cubren las rutas críticas del usuario:

- Selector de idioma de la página de inicio + formulario de
  incorporación
- Evaluación con 12 preguntas + renderizado del radar
- Inicio de sesión + finalización + calificación
- Ajustes de idioma + clave API
- Creación de un currículo
- Ventanas gráficas móviles (iPhone SE, iPhone 14, Pixel 7, iPad)

Las especificaciones usan solo selectores `data-testid` - sin
selectores CSS frágiles. Las especificaciones de humo NO están en
la ruta de `make test`; arrancan sus propios servidores en sus
propios puertos y no necesitan una aplicación en ejecución. Un
`make dev` en marcha no se toca.

Además de `e2e/smoke/`, el árbol `e2e/` contiene tres familias más de
specs:

- `e2e/dexie/` - el gate de release del modo Dexie. Compila el frontend
  con `VITE_STORAGE_MODE=dexie` (la forma de GitHub Pages, sin backend) y
  recorre cada ruta accesible desde la navegación; cualquier toast de
  error o caída de página lo hace fallar, y también más pruebas omitidas
  de las que `e2e/.runtime-skip-budget.json` permite para la suite (una
  spec que no puede llegar a su superficie se omite en tiempo de
  ejecución). Ejecútalo con `make test-dexie-smoke`.
- `e2e/visual/` - specs de regresión con baselines visuales.
- `e2e/manual-automation/` - automatización con Playwright del plan de
  pruebas manual.

## Cobertura

```bash
make test-coverage   # opcional; lento y consume recursos
```

La cobertura es un informe, no un gate de fusión, así que no se
ejecuta en los PRs. El flujo `coverage.yml` se ejecuta cada noche (y
bajo demanda); descarga los artefactos:

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

Cada plugin tiene su propio artefacto `<plugin-dir>-coverage`,
por ejemplo
`gh run download --name adaptive-learner-plugin-session-coverage`; un
plugin nuevo queda cubierto sin editar el flujo de trabajo.

Objetivos según `.claude/rules/quality-checks.md`:

- Servicios + lógica de negocio: mínimo 95%
- Endpoints de API: mínimo 90%
- Componentes del frontend con lógica: mínimo 85%
- Hooks + utilidades: mínimo 95%

Global: 85-95% en todo el proyecto.

## Pre-commit

```bash
cd backend && poetry run pre-commit install
```

Los hooks están en `.pre-commit-config.yaml`, por ejemplo ruff check
(auto-reparación) y ruff format, comprobaciones de espacios, YAML,
JSON y conflictos de fusión, ESLint del frontend, las comprobaciones
de la documentación (trinquete de sustitutos de diéresis, referencias
de la documentación) y `plugin-lock-paired-with-pyproject`
(bloqueante): ejecuta `poetry check --lock` para cada plugin cuyo
`pyproject.toml` o `poetry.lock` esté implicado y falla cuando las
dependencias cambiaron desde que se escribió el lock; también se
ejecuta en el job de pre-commit de la CI sobre todos los archivos.
En ese job se omite el hook `eslint` (el job de pruebas del frontend
ejecuta ESLint con las dependencias instaladas). Prettier no es un
hook: `bun run format:check` se ejecuta en el job de pruebas del
frontend y bloquea desde el reformateo único de #3270.

## CI

La CI se divide en dos niveles: los gates de corrección se ejecutan
en cada PR (deben pasar para poder fusionar), y las suites caras o
solo de aviso se ejecutan en el turno de noche y en el momento del
release.

`.github/workflows/ci.yml` se ejecuta en cada push a `develop` /
`main` y en cada PR (Python 3.12):

1. Pruebas del backend (pytest)
2. Pruebas de plugins (`make test-plugins`, todos mediante el venv
   del backend)
3. Frontend: `tsc --noEmit`, ESLint (`--max-warnings 0`),
   comprobación de dependencias circulares, Stylelint, Vitest,
   `vite build`, `bun audit --audit-level=high` (bloquea ante
   hallazgos altos y críticos). Un aviso sin versión corregida que
   solo alcanza una dependencia de desarrollo se exime por ID en
   `frontend/audit-ignore.txt`: un ID por línea, con un comentario
   encima que da el motivo y cuándo se retira la entrada.
   `make check-security` lee la misma lista; `security-scan.yml`
   sigue sin filtrar.
4. Hooks de pre-commit sobre todos los archivos
5. ruff + mypy + pip-audit del backend
6. Verificador de deriva de la documentación (`verify_docs.py` +
   sincronización de la navegación de mkdocs)

**Test Impact Analysis (#615):** en un PR solo se ejecutan las
pruebas afectadas - `vitest run --changed origin/<base>` y
`pytest --testmon`. Los push a `develop` / `main`, las ejecuciones
nocturnas y las de release ejecutan siempre la suite COMPLETA. El
retorno a la suite completa es automático (una referencia base no
resoluble o un fallo de la caché de testmon).
También la primera ejecución de un PR es selectiva: restaura los datos de testmon que el job `testmon-seed` escribe en cada push a `develop` (#3901).

Otros gates de PR viven en flujos de trabajo propios:

- `complexity-check.yml` - el gate de trinquete de complejidad
  (`make check-complexity-gate`, radon para Python + complejidad de
  ESLint para TS). Es un trinquete de línea base: solo falla ante
  infractores NUEVOS o que empeoran frente a `.complexity-baseline`,
  de modo que bloquea la complejidad nueva sin forzar una limpieza
  de la deuda preexistente. El informe completo de complejidad, solo
  de aviso, se ejecuta cada noche. En el mismo job se ejecuta la
  comprobación de tamaño de carpeta (`scripts/check-folder-size.sh`
  contra `.dirsize-baseline`); localmente `make check-folder-size` o
  como parte de `make ci`.
- `cohesion-check.yml` - la comprobación de tamaño de archivo
  (gate contra `.filesize-whitelist`) más dos gates de nombres de
  clase: nombres de clase CSS muertos (`check-dead-classnames.py`
  contra `.dead-classnames-baseline`) y el **gate de className sin
  estilos** (`--unstyled`, un trinquete contra
  `.unstyled-classnames-baseline`) - un `className` cuyos tokens
  están todos muertos bloquea el PR.
- `visual-baseline-gate.yml` - un PR que cambia rutas visualmente
  críticas (componentes de lección, renderizadores de ejercicios,
  archivos de tema/CSS) debe incluir en el mismo PR las capturas
  de referencia (baselines) afectadas; etiqueta de escape
  `visual-baselines-unaffected` para cambios demostrablemente
  inertes.
- `testid-reference-gate.yml` - si un PR elimina o renombra un
  `data-testid` que una spec E2E referencia estáticamente (en una
  superficie muy visible para el usuario) sin tocar la spec, el
  gate falla (`make check-testid-refs`); etiqueta de escape
  `testid-refs-unaffected`.

**Turno de noche / release (no en PRs):**

- `docker-build-smoke.yml` - smoke de solo build de las imágenes
  de Compose de producción (la ruta del launcher / install.sh), en
  `release/**`, semanalmente y bajo demanda, no en PRs (#4048);
  localmente `make docker-build-smoke`.
- `dexie-smoke.yml` - el gate E2E del modo Dexie: a diario, en
  `release/**`, bajo demanda y dentro de `make release-test`, no en
  PRs (#4048). Un cambio que toca lo que mide recibe una ejecución
  lanzada en su rama antes del merge (`gh workflow run
  dexie-smoke.yml --ref <branch>`); `scripts/dexie_smoke_affected.py
  --base origin/develop` indica si afecta al cambio. Localmente
  `make test-dexie-smoke`.
- `backup-e2e.yml` - solo bajo demanda (#4048); ejecuta cada
  `e2e/dexie/backup-*.spec.ts`, incluido el viaje de ida y vuelta por
  todas las tablas de la copia de seguridad. Las mismas specs también
  se ejecutan en el smoke Dexie nocturno y en el de release. En un
  cambio que toca una ruta de copias de seguridad, lánzalo en la rama
  del PR (`gh workflow run backup-e2e.yml --ref <branch>`).
- `coverage.yml` - informe de cobertura (diario + bajo demanda)
- `security-scan.yml` - pip-audit / bun audit / bandit (semanal +
  en `release/**` + bajo demanda; solo de aviso)
- `content-stats.yml` - deriva de las estadísticas de contenido
  frente a un checkout fresco del contenido (diaria + bajo demanda)
- `mutation-frontend.yml` - mutation testing con Stryker
  (nocturno tras la variable de repo `ENABLE_NIGHTLY_MUTATION` +
  bajo demanda; cada ejecución muta una porción de los archivos
  para que la ejecución quepa en el límite de tiempo del job); el
  mutation testing del backend usa mutmut
- `webkit-gate.yml` - el gate de layout con el motor WebKit real
  (clases de bugs de iOS/Safari que los gates de Chromium no
  pueden ver estructuralmente), diario tras la variable de repo
  `ENABLE_NIGHTLY_WEBKIT`, siempre en `release/**` y bajo demanda
- `visual-regression.yml` - la matriz de baselines visuales
  (diaria + bajo demanda; `update_baselines=true` vuelve a
  renderizar los baselines en CI y los sube como artefacto)
- `visual-baseline-sync.yml` - flujo de trabajo de servicio:
  renderiza los baselines en CI y los empuja como commit a la
  rama del PR (etiqueta `refresh-visual-baselines`, o bajo demanda
  con un número de PR) - la revisión de las imágenes antes del
  merge sigue siendo obligatoria
- `smoke-nightly.yml` - ejecución nocturna del smoke de viewports
  móviles; los hallazgos van a un único issue de seguimiento
- `unused-catalog-keys.yml` - informe nocturno de las claves de
  catálogo sin consumidor más antiguas que la ventana previa
  (`AGE_DAYS` en `frontend/src/i18n/unused-catalog-keys.ts`), en un
  único issue de seguimiento; cada clave es una candidata y se revisa
  una a una antes de eliminarla
- `unknown-reads.yml` - informe nocturno de los archivos del
  repositorio que abre un test del backend aunque un pull request que
  los cambia no ejecutaría ese test (`scripts/report_unknown_reads.py`),
  en un único issue de seguimiento

`.github/workflows/release-gate.yml` se ejecuta en pushes de
etiquetas: verifica que los pins de versión estén sincronizados en
todos los archivos que llevan versión (sin deriva), que los
lockfiles de plugins coincidan y que los artefactos regenerados
estén actualizados.

## Plan de pruebas manual

Lo que la automatización no puede cubrir (diseño, legibilidad,
interacción táctil, contraste de los temas) se comprueba con una lista
manual antes de cada versión importante:
[MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md).
