# Despliegue

Se incluyen cuatro modos de despliegue:

| Modo | Dónde | Backend | Llamadas a la IA | Fuente de clave |
|---|---|---|---|---|
| Desarrollo local | `make dev` | FastAPI en :18001 | Del lado del servidor | env / secrets.yaml / BD |
| GitHub Pages | `astrapi69.github.io/adaptive-learner/` | Ninguno (Dexie) | Directo desde el navegador | BD (IndexedDB) |
| Lanzador de escritorio | Binario PyInstaller (basado en Docker) | FastAPI en un contenedor Docker | Del lado del servidor | `.env` (auto-generado) / interfaz de Ajustes |
| Docker | Docker Compose autoalojado | FastAPI en contenedor | Del lado del servidor | env / interfaz de Ajustes |

## Desarrollo local

```bash
make dev
```

Inicia el backend (FastAPI + uvicorn `--reload`) en el puerto
18001 y el frontend (servidor de desarrollo Vite) en el puerto
15174 en paralelo. Presiona Ctrl-C una vez para detener ambos.

Ambos puertos se pueden configurar: cambia `ADAPTIVE_LEARNER_PORT`
(backend) y `ADAPTIVE_LEARNER_FRONTEND_PORT` (frontend) en el entorno, o
usa `make BACKEND_PORT=… FRONTEND_PORT=… dev`. Los valores por defecto
(18001 / 15174) no son estándar a propósito, para que Adaptive Learner
conviva con otros proyectos que ya ocupan 8000 / 5173.

El proxy Vite del frontend reenvía `/api/*` al backend, por lo
que el frontend siempre usa `/api` como URL base - no se necesita
configuración de CORS para el desarrollo local.

Para el modo en segundo plano:

```bash
make dev-bg     # separado
make dev-down   # detener
```

## GitHub Pages (solo Dexie)

`.github/workflows/deploy-gh-pages.yml` compila el frontend con:

- `VITE_BASE="/adaptive-learner/"` - añade el prefijo de la ruta
  de Pages del repositorio a cada URL de recurso.
- `VITE_STORAGE_MODE="dexie"` - fija DexieStorage como modo por
  defecto.
- `VITE_API_BASE=""` - no hay backend al que apuntar.

El flujo de trabajo se ejecuta en cada push a `main` (la rama de
lanzamientos en gitflow) y en despacho manual. Después de la compilación copia
`dist/index.html` a `dist/404.html` para el fallback del router
SPA, luego usa `actions/upload-pages-artifact@v5` +
`actions/deploy-pages@v5` para publicar.

El resultado es una compilación totalmente estática y sin backend:
DexieStorage guarda los datos canónicos en IndexedDB, las llamadas a la IA
van directamente del navegador al proveedor, y el contenido de las
lecciones está incluido en la compilación, así que el sitio funciona sin
conexión.

GitHub Pages no permite que un sitio defina sus propias cabeceras
HTTP, así que la compilación de Pages trae su propia política:
`frontend/index.html` define mediante `<meta>` una
Content-Security-Policy que limita las imágenes y los medios a pocas
fuentes, por ejemplo el propio origen y
`https://raw.githubusercontent.com` (el valor exacto está en el
archivo), además de la política de referer `no-referrer`. El modo
API envía los mismos `img-src`/`media-src` como cabeceras
(`backend/app/frontend_static.py`). Si una función carga imágenes o
medios de un host que la política no nombra, el navegador lo
bloquea, tanto en la compilación de Pages como en el modo API. Antes
de la subida, `scripts/check_external_hosts.py` revisa el sitio de
documentación compilado en busca de recursos de terceros.

La URL del sitio es `https://astrapi69.github.io/adaptive-learner/`.
Los usuarios con dominio personalizado añaden un archivo `CNAME`
en `frontend/public/` con el nombre de dominio; el enrutamiento
de Pages de GitHub se encarga del resto.

## Docker Compose (pila completa)

Hay dos archivos compose:

- `docker-compose.yml` (desarrollo): monta el árbol de fuentes, ejecuta
  uvicorn `--reload` y el servidor de desarrollo de Vite, y publica los
  puertos de desarrollo (backend `${ADAPTIVE_LEARNER_PORT:-18001}`,
  frontend `${ADAPTIVE_LEARNER_FRONTEND_PORT:-15174}`).
- `docker-compose.prod.yml` (producción), que usa `make prod`:

```bash
make prod        # docker compose up -d
make prod-down   # docker compose down
```

`docker-compose.prod.yml` incluye **un único servicio, `app`**
(un solo contenedor desde #2058 - no hay nginx ni contenedor de
frontend separado):

- **FastAPI (imagen Python 3.12-slim)** sirve TANTO los archivos
  estáticos del frontend compilado (el fallback de la SPA, el límite de
  cuerpo de 50M y gzip funcionan como middleware: las funciones del
  antiguo servicio nginx) COMO `/api/*`, con `--workers 2` en el puerto
  interno `${ADAPTIVE_LEARNER_BACKEND_PORT:-8000}`. El puerto interno es
  un detalle de implementación, independiente del que se publica en el
  host.
- El puerto publicado en el host es
  `${ADAPTIVE_LEARNER_BIND_ADDRESS:-127.0.0.1}:${ADAPTIVE_LEARNER_PUBLIC_PORT:-8501}`,
  asignado directamente al puerto del backend: es la dirección a la que
  llega el usuario en el navegador. Loopback por defecto; consulta
  `ADAPTIVE_LEARNER_BIND_ADDRESS` más abajo antes de exponerlo.
- **Un volumen con nombre `adaptive-learner-data`** montado en
  `/app/data` (definido con `ADAPTIVE_LEARNER_DATA_DIR`) que sobrevive a
  las reconstrucciones del contenedor. La BD está en
  `$DATA_DIR/adaptive_learner.db` y las subidas en
  `$DATA_DIR/uploads/`.

La imagen se ejecuta con un **usuario sin privilegios de root**
(`adaptive_learner`, creado en `backend/Dockerfile`).

`install.sh` e `install.ps1` son los instaladores de curl-pipe
para usuarios finales - clonan la versión etiquetada (sin git, con la
descarga del tarball como alternativa), configuran
`ADAPTIVE_LEARNER_SECRET_KEY` y ejecutan `docker compose up`.
`start.sh` es el punto de entrada local equivalente: comprueba Docker,
genera un secreto aleatorio en `.env` a partir de `.env.example` cuando no
existe ningún `.env` y después levanta la pila de producción.

Los instaladores se regeneran en el momento del lanzamiento a
partir de `install.sh.template` / `install.ps1.template` más la
versión de `backend/pyproject.toml` (ver `scripts/sync_versions.py`).
No edites los archivos generados directamente.

## Configuración para producción

Cuatro cosas importan para prod:

1. **`ADAPTIVE_LEARNER_SECRET_KEY`**: debe ser una clave Fernet
   estable. Genérala una vez, guárdala en un lugar seguro
   (HashiCorp Vault, AWS Secrets Manager, un `.env` protegido).
   Perderla significa que todas las claves API cifradas dejan de
   ser legibles. La aplicación falla de forma contundente al
   inicio si no está configurada (sin valor por defecto silencioso).
   En la pila Docker, `start.sh` / el lanzador generan automáticamente
   una clave aleatoria en `.env` en el primer arranque si no existe
   ninguna.
2. **`ADAPTIVE_LEARNER_CORS_ORIGINS`**: lista separada por comas
   de orígenes permitidos. El valor por defecto es permisivo;
   restríngelo para producción.
3. **`ADAPTIVE_LEARNER_DEBUG`**: déjalo sin configurar / false en
   producción. El modo de depuración expone trazas de pila en las
   respuestas de error.
4. **`ADAPTIVE_LEARNER_BIND_ADDRESS`**: por defecto `127.0.0.1`,
   así que el puerto publicado solo es accesible desde el propio
   host. La app no tiene autenticación - vincula `0.0.0.0` solo
   deliberadamente, y solo en una red de confianza o detrás de tu
   propia capa de auth (reverse proxy con basic auth, VPN).

Para contenedores, las variables de entorno son el canal de
inyección idiomático. La capa de `~/.config/adaptive_learner/secrets.yaml`
está pensada para uso en escritorio / lanzador; también puedes
montarla como bind en un contenedor si prefieres un archivo de
configuración en lugar de varias variables de entorno.

## Lanzador de escritorio (multiplataforma, basado en Docker)

`launcher/` es un lanzador de escritorio de un solo binario
basado en PyInstaller. **No** es un servidor embebido: es un
envoltorio fino sobre el motor publicado `docker-app-launcher`,
configurado mediante `launcher/launcher.json`. La configuración
distribuida funciona en **modo imagen** (`deployment_mode: "image"`):
el lanzador descarga la imagen de lanzamiento ya compilada y verificada
(`ghcr.io/astrapi69/adaptive-learner:<version>`, fijada a la versión de
la app embebida) y la inicia como contenedor Docker; nada se compila,
se descarga como código fuente ni se extrae localmente. El flujo es
lineal a propósito:

1. Comprobar que Docker está instalado y en marcha (si no, diálogos de
   error claros guían al usuario para instalar o iniciar Docker).
2. Descargar de GHCR la imagen de lanzamiento fijada si todavía no está.
3. Iniciar el contenedor con el volumen con nombre
   `adaptive-learner-data` montado en `/app/data`, para que los datos
   sobrevivan a las actualizaciones.
4. Esperar la comprobación de estado del backend y abrir después el
   navegador por defecto del usuario en el puerto publicado.
5. Cuando el usuario lo detiene, detener el contenedor.

El lanzador incrusta la versión de destino (`__version__` literal +
`_build_info.py` escrito por el archivo spec en tiempo de compilación; la
fuente de verdad es `backend/pyproject.toml`). El motor además ejecuta una
**comprobación de actualizaciones en segundo plano** contra la API de
GitHub Releases (activada con `update_check_enabled` en `launcher.json`):
consulta `/repos/.../releases/latest` y solo avisa al usuario cuando
existe una versión estrictamente más nueva. La comprobación falla en
silencio ante cualquier error (sin red, GitHub caído, límite de
frecuencia, respuesta mal formada), así que nunca bloquea ni interrumpe
el lanzador.

GitHub Actions compila tres binarios por lanzamiento:

- `launcher-linux.yml` → `adaptive-learner-launcher` (Linux)
- `launcher-macos.yml` → `adaptive-learner-launcher` (macOS)
- `launcher-windows.yml` → `adaptive-learner-launcher.exe`

A propósito, el lanzador no es el canal de distribución principal (lo es
Docker). Existe para los usuarios que quieren una experiencia de «doble
clic para instalar» sin escribir comandos de compose.

La cadena de configuración completa de tres capas (YAML del
proyecto < capa de usuario < variables de entorno) está
documentada en `docs/configuration.md`.

## Arquitectura de CI/CD

Cada flujo de trabajo se ejecuta de forma aislada; sin estado
compartido entre ellos:

| Flujo de trabajo | Disparador | Qué hace |
|---|---|---|
| `ci.yml` | push / PR a `develop`, `main` | Pruebas + lint + tsc |
| `coverage.yml` | programación diaria, despacho | Cobertura HTML + xml (backend, frontend, por plugin) |
| `release-gate.yml` | push de etiqueta `v*.*.*`, despacho | Comprobación de deriva de versiones |
| `deploy-gh-pages.yml` | push a `main`, despacho | Compilación + despliegue en GH Pages |
| `launcher-{linux,macos,windows}.yml` | push a `main` (rutas `launcher/**`), despacho | Compilar binario del lanzador + `.sha256` (artefacto del workflow; el responsable de la release lo adjunta a mano) |
| `dexie-smoke.yml` | programación diaria, `release/**`, despacho (no en PR) | Gate de humo de rutas en modo Dexie |
