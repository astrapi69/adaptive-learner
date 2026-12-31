# Écrire un plugin

Les plugins étendent AdaptiveLearner sans toucher au cœur. Le système de
plugins utilise [PluginForge](https://github.com/astrapi69/pluginforge)
(une surcouche de [pluggy](https://pluggy.readthedocs.io/)). Chaque plugin
est un paquet Poetry autonome, enregistré via un point d'entrée.

Ce tutoriel montre comment créer un plugin « hello-world » qui ajoute une
route et écoute un hook.

## 1. Créer l'arborescence

```bash
mkdir -p plugins/adaptive-learner-plugin-hello/adaptive_learner_hello
mkdir -p plugins/adaptive-learner-plugin-hello/tests
cd plugins/adaptive-learner-plugin-hello
```

## 2. pyproject.toml

```toml
[tool.poetry]
name = "adaptive-learner-plugin-hello"
version = "1.0.0"
description = "Adaptive Learner: hello-world plugin"
authors = ["Your Name"]
license = "MIT"

[tool.poetry.dependencies]
python = "^3.11"
pluginforge = "^0.10.0"
fastapi = "^0.136.0"

[project.entry-points."adaptive_learner.plugins"]
hello = "adaptive_learner_hello.plugin:HelloPlugin"

[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"
```

Le nom du point d'entrée (`hello` ici) est celui sous lequel le registre
des plugins suit le plugin. Le chemin de classe
(`adaptive_learner_hello.plugin:HelloPlugin`) est le chemin d'import
Python de la classe du plugin.

## 3. plugin.py

```python
from pluginforge import BasePlugin, hookimpl
from typing import Any

class HelloPlugin(BasePlugin):
    name = "hello"
    version = "1.0.0"
    # pluginforge ^0.10.0 identity gating. Set this to
    # "adaptive_learner" so the host's PluginManager (which
    # passes ``app_id="adaptive_learner"``) recognises the
    # plugin as targeted at this app. The v0.9.0 transition
    # made this a HARD filter - plugins without it are
    # rejected at discovery time.
    target_application = "adaptive_learner"
    depends_on: list[str] = []

    @hookimpl
    def on_session_complete(
        self, session: dict[str, Any], rating: dict[str, Any]
    ) -> None:
        print(f"Hello! Session {session['id']} ended.")
```

`BasePlugin` est la classe de base de PluginForge. Le décorateur
`@hookimpl` indique qu'une méthode implémente un hook spécifié dans
`backend/app/hookspecs.py`.

## 4. routes.py

```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/plugins/hello", tags=["hello"])

@router.get("/greet")
def greet() -> dict:
    return {"message": "Hello from the hello plugin!"}
```

## 5. Enregistrer les routes dans plugin.py

```python
from fastapi import FastAPI
from .routes import router

class HelloPlugin(BasePlugin):
    ...

    def mount_routes(self, app: FastAPI) -> None:
        app.include_router(router)
```

Le gestionnaire de plugins appelle `mount_routes()` pour chaque plugin qui
la définit, une fois l'application centrale initialisée.

## 6. Tests

```python
# tests/test_plugin.py
from adaptive_learner_hello.plugin import HelloPlugin

def test_hello_plugin_has_name():
    plugin = HelloPlugin()
    assert plugin.name == "hello"
```

## 7. Installer + activer

Ajoute le plugin comme dépendance de chemin dans `backend/pyproject.toml` :

```toml
[tool.poetry.dependencies]
...
adaptive-learner-plugin-hello = {path = "../plugins/adaptive-learner-plugin-hello", develop = true}
```

Ensuite :

```bash
cd backend && poetry lock && poetry install
make dev
curl http://localhost:18001/api/plugins/hello/greet
```

## Les 10 hookspecs

Toutes les spécifications de hooks se trouvent dans
`backend/app/hookspecs.py` :

1. `get_assessment_questions(lang: str)` - renvoie le lot de questions.
2. `calculate_profile(answers: list)` - calcule les poids des méthodes.
3. `create_session_prompt(...)` - compose le prompt système
   (firstresult).
4. `ai_complete(messages, model, api_key, max_tokens)` - appelle l'IA de
   façon synchrone (firstresult, le fournisseur est choisi selon le
   préfixe du modèle).
5. `ai_complete_async(...)` - variante asynchrone pour l'évaluation
   parallèle à la frontière du cycle (v1.5.0+, firstresult).
6. `ai_complete_stream(...)` - variante en streaming qui livre des deltas
   de texte via SSE (v1.6.0+, firstresult).
7. `recommend_method_switch(project_id, current_method, recent_ratings, profile)` - renvoie une
   recommandation de changement ou None.
8. `on_session_complete(session, rating)` - effet de bord diffusé à tous ;
   gamification + tracking l'écoutent.
9. `get_progress_summary(project_id, db)` - renvoie une tranche du résumé
   du tableau de bord, sous un seul espace de noms.
10. `get_tool_recommendations(profile, lang)` - renvoie les outils
    classés.

[Référence complète des hookspecs](../api/hooks.md)

## Sémantique de firstresult

Les hooks marqués `firstresult=True` s'arrêtent au premier plugin qui
renvoie une valeur autre que None. Utile pour les cas où « exactement un
plugin doit s'en charger » - comme `ai_complete`, où le plugin du
fournisseur concerné renvoie le texte et les autres renvoient None.

Les hooks sans `firstresult=True` s'exécutent sur chaque plugin (mode
liste). L'appelant reçoit une liste de résultats et décide quoi en faire
(fusionner, préférer, etc.).
