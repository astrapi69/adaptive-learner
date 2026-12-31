# Tests

`make test` impose la discipline de test d'AdaptiveLearner à chaque
modification. La stratégie est une pyramide : les tests unitaires à la
base, l'intégration au milieu, les smoke tests E2E au sommet.

## Nombres de tests

| Niveau | Outil |
|---|---|
| Backend, unitaires + intégration | pytest ^9 |
| Tests des plugins (tous les plugins) | pytest ^9 |
| Frontend, unitaires + intégration | Vitest 4 |
| Smoke E2E | Playwright |
| Gate de release en mode Dexie | Playwright |

Les nombres augmentent à chaque release. Pour éviter des chiffres
dupliqués qui finissent par diverger, cette page ne code PAS de total en
dur. `docs/audits/current-coverage.md` est la seule source canonique et
toujours à jour pour les nombres de tests et la couverture. Les plugins
sont assessment, les fournisseurs d'IA (anthropic / openai / gemini /
perplexity), session, tracking, tools, gamification, anki, notebooklm,
learning-repo, content-loader et missions.

## Développement piloté par les tests : le déroulement

Tout ce qui suit cette section décrit l'infrastructure : quel lanceur
appeler, comment simuler, ce que la CI exécute et où. Cette section décrit
l'ordre du travail. La norme contraignante se trouve dans le catalogue de
règles du dépôt (`.claude/rules/tdd.md` et la section Tests de
`.claude/rules/coding-standards.md`) ; cette page explique le déroulement
et parcourt un vrai cycle. En cas de différence, le catalogue de règles
l'emporte.

Le cycle est Red-Green-Refactor :

1. **RED** - écris un test qui décrit le comportement voulu et lance-le.
   Il doit échouer, et il doit échouer pour la raison attendue.
2. **GREEN** - écris le code minimal qui le fait passer. Rien « pour plus
   tard ».
3. **REFACTOR** - nettoie les noms, les doublons, le formatage. Les tests
   restent verts et ne sont pas touchés.

### Quand l'obligation s'applique

À chaque modification qui a un comportement : un nouveau chemin de code,
une condition, un calcul, une validation, une correspondance. Les
corrections de bugs sont le cas le plus strict : une correction sans test
qui a d'abord échoué n'est pas une correction prouvée. Le test de
reproduction s'écrit avant la correction et reste ensuite dans le dépôt
comme verrou contre la régression.

Elle ne s'applique pas aux simples renommages, aux refactorings mécaniques
déjà couverts par des tests existants (la suite qui reste verte en est la
preuve), au formatage, à la configuration sans logique ni à la
documentation.

### Un vrai cycle de ce dépôt

L'exemple est l'outil de release `scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
avec sa suite `backend/tests/test_bump_roadmap_header.py`. Il a été <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
choisi parce que son état rouge est sans ambiguïté et ne demande aucune
connaissance du domaine : le module testé n'existait pas encore, et le cas
d'erreur décisif est un fichier manquant.

L'outil et sa suite ont été supprimés le 2026-12-15, quand `STATUS.md` est
devenu l'unique endroit pour l'état du projet et que les en-têtes datés de
la feuille de route ont disparu. Le cycle ci-dessous reste tel qu'il
était : il montre les étapes, qui ne dépendent pas de l'existence de
l'outil.

**Ce qu'il fallait construire**, en deux phrases : `docs/ROADMAP.md` et
`docs/backlog.md` s'ouvrent sur une entrée datée « Current state » qui
était restée périmée pendant cinq releases d'affilée. L'outil place la
version publiée en tête comme nouvelle entrée (avec un résumé tiré des
notes de version), relègue l'entrée précédente dans la chaîne des
antérieures et doit refuser bruyamment quand le fichier des notes de
version ou l'ancre d'en-tête manque.

**Le test d'abord.** La fixture construit la vraie forme du dépôt dans
`tmp_path` (un `backend/pyproject.toml` avec la version canonique, les deux
fichiers à en-tête, un fichier de notes de version), et les tests passent
par le point d'entrée de la CLI, pas par des fonctions internes :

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

Le cas d'erreur pour lequel l'outil existe : le fichier des notes de
version manque ; l'exécution doit donc échouer au lieu d'écrire une
demi-vérité dans les en-têtes.

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

Le fichier compte six tests au total ; les quatre autres couvrent
l'idempotence à la version canonique, une ancre d'en-tête manquante,
l'extraction du résumé et `--dry-run`, qui n'écrit rien. Lis le fichier
lui-même pour avoir le tableau complet.

**L'exécution rouge.** Avant qu'une seule ligne d'implémentation existe :

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

(La ligne tronquée est la sortie `-q` de pytest elle-même, non retouchée.)

**Pourquoi c'est l'étape la plus importante.** Un test qui n'a jamais été
rouge ne prouve rien sur ce qu'il vérifie. Il peut être vert parce qu'il
pose la mauvaise question, parce qu'il n'atteint jamais le code ou parce
que sa fixture ne contient rien. Ce dépôt a payé cette leçon plus d'une
fois :

- Cinq releases de sauvegarde « corrigées »
  d'affilée (#49, #57, #64, #115, #117) sont sorties avec des tests unitaires au vert, et aucune n'a
  produit un aller-retour export/import qui fonctionne dans la vraie
  application. Vert, et faux : les tests posaient une question que les
  vraies données ne posaient jamais. C'est à cause de cette histoire
  qu'existe le gate de l'aller-retour manuel de sauvegarde
  (BACKUP-AKZEPTANZTEST dans `.claude/rules/quality-checks.md`).
- L'oracle de disponibilité des contenus (#1816 / #1818) était vert face à
  des fixtures `{source, id}` écrites à la main, qui encodaient l'hypothèse
  de l'auteur sur ce que renvoie `listSets`. Face à la vraie forme
  `ContentSetEntry`, l'hypothèse était fausse en mode API ; module et tests
  étaient verts et faux ensemble. C'est le piège le plus courant :
  construire la fixture pour convenir au test au lieu de copier la vraie
  forme des données dans la fixture.

Une remarque sur la qualité d'un rouge : l'erreur de collecte ci-dessus
n'est acceptable que parce que le module testé n'existait pas du tout. Pour
un fichier tout neuf, « impossible à importer » est la raison attendue. Dès
que le module existe, chaque test doit échouer pour sa propre raison : le
test du changelog manquant ci-dessus devient rouge par `exit_code == 1`,
pas par une erreur d'import. Un test rouge à cause d'une faute de frappe
dans un import n'a rien prouvé.

**Le code qui le rend vert**, dans sa première version. Le cœur est un
remplacement ancré plus une garde bruyante dans le point d'entrée :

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

**L'exécution verte :**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**Le nettoyage ensuite.** Dans ce cycle, il était purement mécanique :
`ruff format` a reformaté le nouveau fichier de test avant le commit
(« 1 file reformatted »), sans changement de logique, et la suite est
restée verte. Quand un vrai refactoring est nécessaire (nommage,
extraction, dédoublonnage), le même contrat vaut : les tests ne sont pas
touchés et sont verts avant et après.

### Exécuter le cycle dans ce projet

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # the tight loop
make test                                                     # the full gate before commit
```

L'équivalent frontend de la boucle serrée est
`cd frontend && bunx vitest run src/path/to/file.test.tsx`. Les hooks
pre-commit n'exécutent aucun test ; lance donc `make test` toi-même : il
doit être vert après chaque modification.

## pytest du backend

```bash
make test-backend
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

Les tests se trouvent dans `backend/tests/`. Les fixtures de `conftest.py`
fournissent une base SQLite en mémoire toute neuve par test, le
`TestClient` et un gestionnaire de plugins simulé. L'isolation des tests
est stricte - `ADAPTIVE_LEARNER_TEST=1` est défini avant tout import
`app.*`.

## Tests des plugins

Chaque plugin a son propre répertoire `tests/` :

```bash
make test-plugins              # every plugin
make test-plugin-session       # just one
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

Les tests des plugins ne chargent pas l'application FastAPI - ils exercent
les modules du plugin isolément. Simule le `pluggy.PluginManager` pour
tester le déclenchement des hooks.

## Vitest du frontend

```bash
make test-frontend                # runs Vitest from frontend/
cd frontend && bunx vitest         # watch mode
cd frontend && bunx vitest run src/storage/  # one directory
```

Lance Vitest depuis `frontend/` (sa configuration se trouve dans
`frontend/vite.config.ts`) ou via `make test-frontend`. Depuis la racine du
dépôt, la configuration n'est pas trouvée, l'environnement `node` est
utilisé et les tests qui touchent au DOM échouent avec
`ReferenceError: document is not defined`.

Les tests se trouvent à côté des sources : `Component.test.tsx` à côté de
`Component.tsx`. happy-dom est l'environnement ; React 19 + RTL. La garde
de parité i18n (11 langues), la garde de parité des tokens de thème et la
garde des design tokens « aucune couleur codée en dur » s'exécutent comme
tests Vitest dans cette même suite.

## Modèles de simulation

**Fournisseurs d'IA** : simule `global.fetch` et vérifie l'URL, les
en-têtes et le corps :

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb** : en tête de chaque fichier de test Dexie :

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

Chaque test reçoit une IndexedDB en mémoire toute neuve - aucune fuite.

**Simulations d'api/client.ts** (anciennes pages) :

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

La page importe `getStorage()`, qui délègue à ApiStorage, qui délègue à
`api.*`. La simulation intervient au niveau `api.*` et traverse tout de
même la pile de stockage.

## E2E avec Playwright

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # interactive
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

Les specs smoke couvrent les parcours utilisateur critiques :

- Sélecteur de langue de la page d'accueil + formulaire d'intégration
- Évaluation, 12 questions + affichage du radar
- Démarrage + fin + évaluation d'une session
- Langue + clé API dans les paramètres
- Création d'un programme
- Viewports mobiles (iPhone SE, iPhone 14, Pixel 7, iPad)

Les specs n'utilisent que des sélecteurs `data-testid` - aucun sélecteur
CSS fragile. Les specs smoke ne sont PAS sur le chemin de `make test` ;
elles démarrent leurs propres serveurs sur leurs propres ports et n'ont
besoin d'aucune application lancée. Un `make dev` en cours reste intact.

Outre `e2e/smoke/`, l'arborescence `e2e/` contient trois autres familles de
specs :

- `e2e/dexie/` - le gate de release en mode Dexie. Construit le frontend
  avec `VITE_STORAGE_MODE=dexie` (la forme GitHub Pages, sans backend) et
  parcourt chaque route accessible par la navigation ; tout toast d'erreur
  ou plantage de page le fait échouer, de même que plus de tests ignorés
  que n'en autorise `e2e/.runtime-skip-budget.json` pour la suite (une spec
  qui n'atteint pas sa surface est ignorée à l'exécution). À lancer avec
  `make test-dexie-smoke`.
- `e2e/visual/` - specs de régression des images de référence.
- `e2e/manual-automation/` - automatisation Playwright du plan de test
  manuel.

## Couverture

```bash
make test-coverage   # opt-in; slow + thermally heavy
```

La couverture est un rapport, pas un gate de merge ; elle ne s'exécute donc
pas sur les PR. Le workflow `coverage.yml` s'exécute chaque nuit (et à la
demande) ; télécharge les artefacts :

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

Chaque plugin a son propre artefact `<plugin-dir>-coverage`, par exemple
`gh run download --name adaptive-learner-plugin-session-coverage` ; un
nouveau plugin est couvert sans modifier le workflow.

Objectifs selon `.claude/rules/quality-checks.md` :

- Services + logique métier : 95% min
- Points d'accès de l'API : 90% min
- Composants frontend avec logique : 85% min
- Hooks + utilitaires : 95% min

Global : 85-95% sur tout le projet.

## Pre-commit

```bash
cd backend && poetry run pre-commit install
```

Les hooks sont listés dans `.pre-commit-config.yaml`, par exemple ruff
check (correction automatique) et ruff format, les contrôles d'espaces, de
YAML, de JSON et de conflits de merge, ESLint pour le frontend, les
contrôles de documentation (cliquet des umlauts, références de docs) et
`plugin-lock-paired-with-pyproject` (bloquant) : il exécute
`poetry check --lock` pour chaque plugin dont `pyproject.toml` ou
`poetry.lock` est concerné et échoue quand les dépendances ont changé
depuis l'écriture du lock ; il s'exécute aussi dans le job pre-commit de la
CI sur tous les fichiers. Là, le hook `eslint` est sauté (le job Frontend
Tests exécute ESLint avec les dépendances installées). Prettier n'est pas
un hook : `bun run format:check` s'exécute dans le job Frontend Tests et
bloque depuis le reformatage unique de #3270.

## CI

La CI se divise en deux niveaux : les gates de correction s'exécutent sur
chaque PR (ils doivent passer pour merger), et les suites coûteuses ou
seulement indicatives s'exécutent de nuit et au moment de la release.

`.github/workflows/ci.yml` s'exécute à chaque push sur `develop` / `main`
et sur chaque PR (Python 3.12) :

1. Tests du backend (pytest)
2. Tests des plugins (`make test-plugins`, chaque plugin via le venv du backend)
3. Frontend : `tsc --noEmit`, ESLint (`--max-warnings 0`), contrôle des
   dépendances circulaires, Stylelint, Vitest, `vite build`,
   `bun audit --audit-level=high` (bloque sur les résultats high et
   critical). Un avis de sécurité sans version corrigée qui n'atteint
   qu'une dépendance de développement est exempté par son ID dans
   `frontend/audit-ignore.txt` : un ID par ligne, avec au-dessus un
   commentaire qui donne la raison et le moment où l'entrée disparaît.
   `make check-security` lit la même liste ; `security-scan.yml` reste non
   filtré.
4. Hooks pre-commit sur tous les fichiers
5. ruff + mypy + pip-audit du backend
6. Vérificateur d'écart de la documentation (`verify_docs.py` + synchronisation de la nav mkdocs)

**Test Impact Analysis (#615) :** sur une PR, seuls les tests concernés
s'exécutent - `vitest run --changed origin/<base>` et `pytest --testmon`.
Les push sur `develop` / `main`, les exécutions de nuit et celles de
release exécutent toujours la suite COMPLÈTE. Le repli sur la suite
complète est automatique (ref de base introuvable ou cache testmon absent).
La première exécution d'une PR est elle aussi sélective : elle restaure les données testmon que le job `testmon-seed` écrit à chaque push sur `develop` (#3901).

D'autres gates de PR ont leur propre workflow :

- `complexity-check.yml` - le gate à cliquet de la complexité
  (`make check-complexity-gate`, radon pour Python + la complexité ESLint
  pour TS). C'est un cliquet sur une base de référence : il n'échoue que
  sur des cas NOUVEAUX ou aggravés par rapport à `.complexity-baseline` ;
  il bloque donc la nouvelle complexité sans imposer de résorber la dette
  existante. Le rapport complet de complexité, seulement indicatif,
  s'exécute chaque nuit. Le même job exécute la garde de taille des
  dossiers (`scripts/check-folder-size.sh` face à `.dirsize-baseline`) ; en
  local, `make check-folder-size` ou dans `make ci`.
- `cohesion-check.yml` - la garde de taille des fichiers (gate face à
  `.filesize-whitelist`) plus deux gates sur les noms de classes : les noms
  de classes CSS morts (`check-dead-classnames.py` face à
  `.dead-classnames-baseline`) et le **gate des className sans style**
  (`--unstyled`, un cliquet face à `.unstyled-classnames-baseline`) - un
  `className` dont tous les tokens sont morts bloque la PR.
- `visual-baseline-gate.yml` - une PR qui modifie des chemins critiques
  pour l'affichage (composants de leçon, moteurs de rendu d'exercices,
  fichiers de thème/CSS) doit porter les captures de référence concernées
  dans la même PR ; label d'échappement `visual-baselines-unaffected` pour
  les modifications dont l'absence d'effet est prouvée.
- `testid-reference-gate.yml` - si une PR supprime ou renomme un
  `data-testid` qu'une spec E2E référence statiquement (sur une surface très
  visible pour l'utilisateur) sans toucher à la spec, le gate échoue
  (`make check-testid-refs`) ; label d'échappement
  `testid-refs-unaffected`.

**De nuit / à la release (pas sur les PR) :**

- `docker-build-smoke.yml` - smoke de build seul des images compose de
  production (la voie du lanceur / d'install.sh), sur `release/**`, chaque
  semaine et par dispatch, pas sur les PR (#4048) ; en local
  `make docker-build-smoke`.
- `dexie-smoke.yml` - le gate E2E en mode Dexie : chaque jour, sur
  `release/**`, par dispatch et dans `make release-test`, pas sur les PR
  (#4048). Une modification qui touche à ce qu'il mesure reçoit une
  exécution par dispatch sur sa branche avant le merge
  (`gh workflow run dexie-smoke.yml --ref
  <branch>`) ; `scripts/dexie_smoke_affected.py --base origin/develop`
  indique s'il concerne la modification. En local
  `make test-dexie-smoke`.
- `backup-e2e.yml` - par dispatch seulement (#4048) ; exécute chaque
  `e2e/dexie/backup-*.spec.ts`, y compris l'aller-retour sur toutes les
  tables de sauvegarde. Les mêmes specs s'exécutent aussi dans le smoke
  Dexie de nuit et de release. Pour une modification qui touche un chemin
  de sauvegarde, déclenche-le sur la branche de la PR
  (`gh workflow run backup-e2e.yml --ref <branch>`).
- `coverage.yml` - rapport de couverture (quotidien + dispatch)
- `security-scan.yml` - pip-audit / bun audit / bandit
  (hebdomadaire + sur `release/**` + dispatch ; seulement indicatif)
- `content-stats.yml` - écart des statistiques de contenu par rapport à un
  checkout récent des contenus (quotidien + dispatch)
- `mutation-frontend.yml` - tests de mutation Stryker (de nuit, derrière la
  variable de dépôt `ENABLE_NIGHTLY_MUTATION`, + dispatch ; chaque
  exécution mute une tranche des fichiers pour tenir dans le délai du
  job) ; les tests de mutation du backend utilisent mutmut
- `webkit-gate.yml` - le gate de mise en page avec le vrai moteur WebKit
  (les classes de bugs iOS/Safari que les gates Chromium ne peuvent pas
  voir par construction), quotidien derrière la variable de dépôt
  `ENABLE_NIGHTLY_WEBKIT`, toujours sur `release/**` et par dispatch
- `visual-regression.yml` - la matrice des images de référence (quotidien +
  dispatch ; `update_baselines=true` les régénère dans la CI et les dépose
  comme artefact)
- `visual-baseline-sync.yml` - workflow de service : génère les images de
  référence dans la CI et les pousse sous forme de commit sur la branche de
  la PR (label `refresh-visual-baselines`, ou dispatch avec un numéro de
  PR) - la revue des images avant le merge reste obligatoire
- `smoke-nightly.yml` - exécution de nuit du smoke des viewports mobiles ;
  les résultats vont dans un seul ticket de suivi
- `unused-catalog-keys.yml` - rapport de nuit des clés de catalogue sans
  consommateur, plus anciennes que la fenêtre de préparation (`AGE_DAYS`
  dans `frontend/src/i18n/unused-catalog-keys.ts`), dans un seul ticket de
  suivi ; chaque clé y est une candidate, vérifiée une par une avant
  suppression
- `unknown-reads.yml` - rapport de nuit des fichiers du dépôt qu'un
  test backend ouvre alors qu'une pull request qui les modifie
  n'exécuterait pas ce test (`scripts/report_unknown_reads.py`), dans
  un seul ticket de suivi

`.github/workflows/release-gate.yml` s'exécute au push d'un tag : il
vérifie que les versions épinglées sont synchronisées dans tous les
fichiers qui portent une version (aucun écart), que les lockfiles des
plugins correspondent et que les artefacts régénérés sont à jour.

## Plan de test manuel

Ce que l'automatisation ne peut pas couvrir (mise en page, lisibilité,
interaction tactile, contraste des thèmes) est vérifié avant chaque release
importante à l'aide d'une liste de contrôle manuelle :
[MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md).
