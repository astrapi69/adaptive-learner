# Configuration de développement

## Prérequis

- **Python 3.12** (la contrainte du backend est `~3.12` ; les paquets de
  plugins individuels déclarent encore `^3.11`).
- **Node 24+** (exigé par Vite 8). Les versions plus anciennes de Node
  échouent à l'étape de build avec `crypto.hash is not a function`.
- **Poetry** pour la gestion des dépendances Python. Installation :
  `curl -sSL https://install.python-poetry.org | python3 -`.
- **Bun** 1.4+ (le gestionnaire de paquets du frontend, #1492 ;
  `frontend/bun.lock` est un lockfile en version 3, que Bun 1.3 ne sait
  pas lire).
- **GNU Make** pour les cibles d'orchestration. Le Makefile est la source
  de vérité - chaque commande de la CI s'y trouve.

## Cloner + installer

```bash
git clone git@github.com:astrapi69/adaptive-learner.git
cd adaptive-learner
make install
```

`make install` exécute :

1. `cd backend && poetry install` - backend + dépendances de chemin des
   plugins.
2. `cd frontend && bun install` - dépendances du frontend (Node 24).
3. Installe chaque plugin de `plugins/` comme dépendance de chemin dans le
   venv du backend (`develop = true`, les modifications prennent donc
   effet immédiatement).

Si `make install` échoue, la cause la plus fréquente est que Poetry a
choisi le mauvais Python. Lance `poetry env use python3.12` dans
`backend/` (et dans chaque plugin si tu y es allé en détail), puis
réinstalle.

## Configuration

Le backend lit sa configuration dans une chaîne à trois niveaux (la
priorité la plus haute l'emporte) :

1. **Variables d'environnement** préfixées par `ADAPTIVE_LEARNER_*`.
2. **Secrets de l'utilisateur** dans
   `~/.config/adaptive_learner/secrets.yaml` - généré automatiquement au
   premier démarrage sous forme de modèle commenté (`chmod 0600` sur
   POSIX) ; jamais commité dans git.
3. **Valeurs par défaut** dans `backend/config/app.yaml`.

S'y ajoute la résolution des clés IA par fournisseur :
**env > secrets.yaml > ancienne colonne de base chiffrée avec Fernet**. Les
paramètres écrivent dans `secrets.yaml` ; la colonne n'est lue que pour
d'anciennes clés. L'origine est transmise à l'interface dans le champ
`key_source_*` de `UserSettingsOut`.

Le seul secret obligatoire est `ADAPTIVE_LEARNER_SECRET_KEY` - il sert à
chiffrer au repos les clés API des utilisateurs avec Fernet. Génères-en un
avec `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`.
Trois endroits où le mettre (la priorité la plus haute l'emporte) : la
variable d'environnement `ADAPTIVE_LEARNER_SECRET_KEY`, `secret_key:` dans
`secrets.yaml`, ou `make dev-secret` pour une clé de développement en une
fois. L'application s'arrête net au démarrage si la clé n'est pas définie
(pas de piège d'une valeur générée en silence - voir
[docs/configuration.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/configuration.md)).

## Lancer

```bash
make dev
```

Démarre en parallèle le backend sur le port 18001 et le frontend sur le
port 15174. Le backend se recharge à chaud grâce à l'option `--reload`
d'uvicorn ; le frontend est le serveur de développement de Vite. Appuie une
fois sur Ctrl-C pour arrêter les deux.

En arrière-plan :

```bash
make dev-bg   # start backend + frontend in the background
make dev-down # stop them
```

## Tests

```bash
make test                 # backend + plugins + frontend Vitest
make test-backend         # backend pytest only
make test-frontend        # frontend Vitest only
make test-coverage        # opt-in coverage run (slow)
```

Tests E2E :

```bash
cd e2e && npx playwright test
```

Les fichiers de specs smoke couvrent : page d'accueil, intégration +
évaluation, session (SSE en 3 morceaux), programme, paramètres, viewports
mobiles, association pour la synchronisation, aller-retour de sauvegarde,
boucle automatique sur plusieurs cycles, import + analyse, export MD,
filtre par sujets/tags, notes en texte enrichi, sélecteur de modèle.

## Lint + formatage

```bash
cd backend && poetry run ruff check app/ ../plugins/   # Python lint, as CI runs it
cd backend && poetry run ruff format app/ ../plugins/  # Python format
cd frontend && bunx tsc --noEmit             # TypeScript check
cd frontend && bun run lint                 # ESLint
cd frontend && bun run format               # Prettier
```

Lance `bun run format` avant de pousser : la CI bloque en cas d'écart
avec Prettier, et aucun hook pre-commit n'exécute Prettier.

Les hooks pre-commit exécutent ruff (lint et format) et ESLint à chaque
commit :

```bash
cd backend && poetry run pre-commit install
```

## Documentation

```bash
make docs-install   # one-time, installs MkDocs venv in docs/
make docs-serve     # serve docs on localhost:8000 with hot-reload
make docs-build     # build static site to site/
```

Le venv de la documentation est séparé de celui du backend - MkDocs a son
propre `docs/pyproject.toml` avec mkdocs-material + mkdocs-static-i18n.

## Pièges courants

- **`make dev` plante avec « port already in use »** : une autre instance
  d'AdaptiveLearner tourne encore. `make dev-down` ou
  `pkill -f uvicorn`.
- **`bun run build` échoue sous Node 18** : passe à Node 24. Vite 8
  l'exige.
