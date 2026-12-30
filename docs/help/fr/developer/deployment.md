# Déploiement

Quatre modes de déploiement sont livrés :

| Mode | Où | Backend | Appels IA | Origine de la clé |
|---|---|---|---|---|
| Développement local | `make dev` | FastAPI sur :18001 | Côté serveur | env / secrets.yaml / base |
| GitHub Pages | `astrapi69.github.io/adaptive-learner/` | Aucun (Dexie) | Directs depuis le navigateur | Base (IndexedDB) |
| Lanceur de bureau | Binaire PyInstaller (basé sur Docker) | FastAPI dans un conteneur Docker | Côté serveur | `.env` (généré automatiquement) / Paramètres |
| Docker | Auto-hébergement avec Docker Compose | FastAPI dans un conteneur | Côté serveur | env / Paramètres |

## Développement local

```bash
make dev
```

Démarre en parallèle le backend (FastAPI + uvicorn `--reload`) sur le port
18001 et le frontend (serveur de développement de Vite) sur le port 15174.
Appuie une fois sur Ctrl-C pour arrêter les deux.

Les deux ports sont configurables : redéfinis `ADAPTIVE_LEARNER_PORT`
(backend) et `ADAPTIVE_LEARNER_FRONTEND_PORT` (frontend) dans
l'environnement, ou passe `make BACKEND_PORT=… FRONTEND_PORT=… dev`. Les
valeurs par défaut (18001 / 15174) sont volontairement inhabituelles, pour
qu'Adaptive Learner cohabite avec d'autres projets déjà liés à 8000 / 5173.

Le proxy Vite du frontend transmet `/api/*` au backend ; le frontend
utilise donc toujours `/api` comme URL de base - aucune configuration CORS
nécessaire en développement local.

En arrière-plan :

```bash
make dev-bg     # detached
make dev-down   # stop
```

## GitHub Pages (Dexie seul)

`.github/workflows/deploy-gh-pages.yml` construit le frontend avec :

- `VITE_BASE="/adaptive-learner/"` - préfixe chaque URL d'asset pour le
  chemin Pages propre au dépôt.
- `VITE_STORAGE_MODE="dexie"` - fixe DexieStorage comme mode par défaut.
- `VITE_API_BASE=""` - aucun backend vers lequel pointer.

Le workflow s'exécute à chaque push sur `main` (la branche de release dans
gitflow) et par déclenchement manuel. Après le build, il copie
`dist/index.html` vers `dist/404.html` comme repli du routeur SPA, puis
publie avec `actions/upload-pages-artifact@v5` +
`actions/deploy-pages@v5`.

Le résultat est un build entièrement statique et sans backend :
DexieStorage garde les données canoniques dans IndexedDB, les appels IA
vont directement du navigateur au fournisseur, et le contenu des leçons est
livré dans le build, si bien que le site fonctionne hors ligne.

GitHub Pages ne permet pas à un site de définir ses propres en-têtes HTTP ;
le build Pages apporte donc sa propre politique :
`frontend/index.html` définit via `<meta>` une Content-Security-Policy qui
limite les images et les médias à quelques sources, par exemple l'origine
propre et `https://raw.githubusercontent.com` (la valeur exacte est dans le
fichier), ainsi que la politique de référent `no-referrer`. Le mode API
envoie les mêmes `img-src`/`media-src` sous forme d'en-têtes
(`backend/app/frontend_static.py`). Si une fonctionnalité charge des images
ou des médias depuis un hôte que la politique ne nomme pas, le navigateur
les bloque, dans le build Pages comme en mode API. Avant l'envoi,
`scripts/check_external_hosts.py` cherche des ressources tierces dans le
site de documentation construit.

L'URL du site est `https://astrapi69.github.io/adaptive-learner/`. Avec un
domaine personnalisé, on ajoute un fichier `CNAME` à `frontend/public/`
avec le nom de domaine ; le routage Pages de GitHub, qui tient compte du
domaine, s'occupe du reste.

## Docker Compose (pile complète)

Il y a deux fichiers compose :

- `docker-compose.yml` (développement) : monte l'arborescence des sources,
  lance uvicorn `--reload` et le serveur de développement de Vite, et
  publie les ports de développement (backend
  `${ADAPTIVE_LEARNER_PORT:-18001}`, frontend
  `${ADAPTIVE_LEARNER_FRONTEND_PORT:-15174}`).
- `docker-compose.prod.yml` (production), utilisé par `make prod` :

```bash
make prod        # docker compose up -d
make prod-down   # docker compose down
```

`docker-compose.prod.yml` livre **un seul service, `app`** (conteneur
unique depuis #2058 - il n'y a ni nginx ni conteneur frontend séparé) :

- **FastAPI (image Python 3.12-slim)** sert À LA FOIS les fichiers
  statiques du frontend construit (repli SPA, limite de corps de 50M et
  gzip existent sous forme de middleware - les fonctions de l'ancien
  service nginx) et `/api/*`, avec `--workers 2` sur le port interne
  `${ADAPTIVE_LEARNER_BACKEND_PORT:-8000}`. Le port interne est un détail
  d'implémentation, découplé de celui publié sur l'hôte.
- Le port publié sur l'hôte est
  `${ADAPTIVE_LEARNER_BIND_ADDRESS:-127.0.0.1}:${ADAPTIVE_LEARNER_PUBLIC_PORT:-8501}`,
  relié directement au port du backend - c'est l'adresse que l'utilisateur
  ouvre dans le navigateur. Loopback par défaut ; voir
  `ADAPTIVE_LEARNER_BIND_ADDRESS` ci-dessous avant de l'exposer.
- **Un volume nommé `adaptive-learner-data`** monté sur `/app/data`
  (défini via `ADAPTIVE_LEARNER_DATA_DIR`), qui survit aux
  reconstructions du conteneur. La base se trouve dans
  `$DATA_DIR/adaptive_learner.db` et les fichiers téléversés dans
  `$DATA_DIR/uploads/`.

L'image s'exécute avec un **utilisateur non root** (`adaptive_learner`,
créé dans `backend/Dockerfile`).

`install.sh` et `install.ps1` sont les installateurs curl-pipe pour les
utilisateurs finaux - ils clonent la release taguée (avec le téléchargement
d'une archive tar comme repli sans git), configurent
`ADAPTIVE_LEARNER_SECRET_KEY` et lancent `docker compose up`. `start.sh`
est le point d'entrée local équivalent : il vérifie Docker, génère un
secret aléatoire dans `.env` à partir de `.env.example` quand aucun `.env`
n'existe, puis démarre la pile de production.

Les installateurs sont régénérés au moment de la release à partir de
`install.sh.template` / `install.ps1.template` et de la version de
`backend/pyproject.toml` (voir `scripts/sync_versions.py`). Ne modifie pas
directement les fichiers générés.

## Configuration pour la production

Quatre choses comptent en production :

1. **`ADAPTIVE_LEARNER_SECRET_KEY`** : doit être une clé Fernet stable.
   Génère-la une fois et garde-la en lieu sûr (HashiCorp Vault, AWS
   Secrets Manager, un `.env` scellé). La perdre rend illisibles toutes
   les clés API chiffrées. L'application s'arrête net au démarrage si elle
   n'est pas définie (pas de valeur par défaut silencieuse). Pour la pile
   Docker, `start.sh` / le lanceur génèrent automatiquement une clé
   aléatoire dans `.env` au premier démarrage quand il n'en existe pas.
2. **`ADAPTIVE_LEARNER_CORS_ORIGINS`** : liste des origines autorisées,
   séparées par des virgules. La valeur par défaut est permissive ;
   resserre-la en production.
3. **`ADAPTIVE_LEARNER_DEBUG`** : laisse-la non définie / false en
   production. Le mode débogage expose des traces d'appels dans les
   réponses d'erreur.
4. **`ADAPTIVE_LEARNER_BIND_ADDRESS`** : `127.0.0.1` par défaut, si bien
   que le port publié n'est joignable que depuis l'hôte lui-même.
   L'application n'a pas d'authentification - ne lie à `0.0.0.0` que
   délibérément, et seulement dans un réseau de confiance ou derrière ta
   propre couche d'authentification (reverse proxy avec basic auth, VPN).

Pour les conteneurs, les variables d'environnement sont la voie
d'injection habituelle. La surcouche
`~/.config/adaptive_learner/secrets.yaml` est prévue pour l'usage de bureau
ou avec le lanceur ; tu peux aussi la monter dans un conteneur si tu
préfères un seul fichier de configuration à plusieurs variables.

## Lanceur de bureau (multi-OS, basé sur Docker)

`launcher/` est un lanceur de bureau en un seul binaire, basé sur
PyInstaller. Ce n'est **pas** un serveur embarqué - c'est une fine
surcouche du moteur publié `docker-app-launcher`, configurée par
`launcher/launcher.json`. La configuration livrée fonctionne en **mode
image** (`deployment_mode: "image"`) : le lanceur récupère l'image de
release prête à l'emploi et vérifiée
(`ghcr.io/astrapi69/adaptive-learner:<version>`, épinglée à la version de
l'application embarquée) et la démarre comme conteneur Docker - rien n'est
construit, téléchargé sous forme de sources ni extrait localement. Le
déroulement est volontairement linéaire :

1. Vérifier que Docker est installé et lancé (sinon, des fenêtres d'erreur
   claires guident l'utilisateur pour installer/démarrer Docker).
2. Récupérer l'image de release épinglée depuis GHCR si elle n'est pas
   déjà présente.
3. Démarrer le conteneur avec le volume nommé `adaptive-learner-data`
   monté sur `/app/data`, pour que les données survivent aux mises à jour.
4. Attendre le contrôle de santé du backend, puis ouvrir le navigateur par
   défaut de l'utilisateur sur le port publié.
5. À l'arrêt demandé par l'utilisateur, arrêter le conteneur.

Le lanceur embarque la version cible (littéral `__version__` +
`_build_info.py` écrit par le fichier spec au moment du build ; la source
de vérité est `backend/pyproject.toml`). Le moteur effectue aussi une
**vérification des mises à jour en arrière-plan** auprès de l'API GitHub
Releases (activée par `update_check_enabled` dans `launcher.json`) : il
interroge `/repos/.../releases/latest` et n'avertit l'utilisateur que s'il
existe une release strictement plus récente. La vérification échoue en
silence sur toute erreur (pas de réseau, GitHub en panne, limite de
requêtes, réponse mal formée), si bien qu'elle ne bloque ni n'interrompt
jamais le lanceur.

GitHub Actions construit trois binaires par release :

- `launcher-linux.yml` → `adaptive-learner-launcher` (Linux)
- `launcher-macos.yml` → `adaptive-learner-launcher` (macOS)
- `launcher-windows.yml` → `adaptive-learner-launcher.exe`

Le lanceur n'est volontairement pas le canal de distribution principal
(c'est Docker). Il existe pour les utilisateurs qui veulent une
installation « par double-clic » sans taper de commandes compose.

La chaîne de configuration complète à trois niveaux (YAML du projet <
surcouche utilisateur < variables d'environnement) est documentée dans
`docs/configuration.md`.

## Architecture CI/CD

Chaque workflow s'exécute isolément ; aucun état n'est partagé entre eux :

| Workflow | Déclencheur | Ce qu'il fait |
|---|---|---|
| `ci.yml` | push / PR vers `develop`, `main` | Tests + lint + tsc |
| `coverage.yml` | planification quotidienne, dispatch | Couverture HTML + xml (backend, frontend, par plugin) |
| `release-gate.yml` | push d'un tag `v*.*.*`, dispatch | Contrôle d'écart des versions épinglées |
| `deploy-gh-pages.yml` | push sur `main`, dispatch | Build + déploiement GH Pages |
| `launcher-{linux,macos,windows}.yml` | push sur `main` (chemins `launcher/**`), dispatch | Construit le binaire du lanceur + `.sha256` (artefact du workflow ; le responsable de la release l'attache à la release à la main) |
| `dexie-smoke.yml` | planification quotidienne, `release/**`, dispatch (pas sur les PR) | Gate smoke des routes en mode Dexie |
