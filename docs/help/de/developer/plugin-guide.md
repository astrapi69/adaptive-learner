# Plugin schreiben

Plugins erweitern AdaptiveLearner, ohne den Core anzufassen.
Das Plugin-System nutzt
[PluginForge](https://github.com/astrapi69/pluginforge)
(eine Hülle um [pluggy](https://pluggy.readthedocs.io/)).
Jedes Plugin ist ein eigenständiges Poetry-Paket, registriert
über einen Entry-Point.

Dieses Tutorial baut ein "Hello-World"-Plugin, das eine Route
und einen Hook-Listener hinzufügt.

## 1. Verzeichnis anlegen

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

Der Entry-Point-Name (`hello`) ist der Schlüssel, unter dem
die Plugin-Registry das Plugin trackt. Der Klassenpfad
(`adaptive_learner_hello.plugin:HelloPlugin`) ist der
Python-Importpfad.

## 3. plugin.py

```python
from pluginforge import BasePlugin, hookimpl
from typing import Any

class HelloPlugin(BasePlugin):
    name = "hello"
    version = "1.0.0"
    # pluginforge ^0.10.0 Identitäts-Gating. Setze auf
    # "adaptive_learner", damit der ``PluginManager`` des Hosts
    # (der ``app_id="adaptive_learner"`` übergibt) das Plugin
    # als für diese App vorgesehen erkennt. Der v0.9.0-Übergang
    # hat dies zu einem HARTEN Filter gemacht - Plugins ohne
    # das Attribut werden bei Discovery abgewiesen.
    target_application = "adaptive_learner"
    depends_on: list[str] = []

    @hookimpl
    def on_session_complete(
        self, session: dict[str, Any], rating: dict[str, Any]
    ) -> None:
        print(f"Hello! Session {session['id']} beendet.")
```

`BasePlugin` ist die Basisklasse von PluginForge. Der
`@hookimpl`-Dekorator markiert eine Methode als
Implementierung eines Hooks aus `backend/app/hookspecs.py`.

## 4. routes.py

```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/plugins/hello", tags=["hello"])

@router.get("/greet")
def greet() -> dict:
    return {"message": "Hallo vom Hello-Plugin!"}
```

## 5. Routen in plugin.py registrieren

```python
from fastapi import FastAPI
from .routes import router

class HelloPlugin(BasePlugin):
    ...

    def mount_routes(self, app: FastAPI) -> None:
        app.include_router(router)
```

Der Plugin-Manager ruft `mount_routes()` für jedes Plugin auf,
das diese Methode definiert - nach Core-App-Init.

## 6. Tests

```python
# tests/test_plugin.py
from adaptive_learner_hello.plugin import HelloPlugin

def test_hello_plugin_has_name():
    plugin = HelloPlugin()
    assert plugin.name == "hello"
```

## 7. Installieren + aktivieren

Plugin als Path-Dep in `backend/pyproject.toml` eintragen:

```toml
[tool.poetry.dependencies]
...
adaptive-learner-plugin-hello = {path = "../plugins/adaptive-learner-plugin-hello", develop = true}
```

Dann:

```bash
cd backend && poetry lock && poetry install
make dev
curl http://localhost:18001/api/plugins/hello/greet
```

## Die 10 Hookspecs

Alle Hookspecs leben in `backend/app/hookspecs.py`:

1. `get_assessment_questions(lang: str)` - Fragepack zurückgeben.
2. `calculate_profile(answers: list)` - Methodengewichte
   berechnen.
3. `create_session_prompt(...)` - System-Prompt
   zusammensetzen (firstresult).
4. `ai_complete(messages, model, api_key, max_tokens)` - KI
   synchron aufrufen (firstresult, Anbieter routet nach
   Modell-Präfix).
5. `ai_complete_async(...)` - async-Variante für parallele
   Zyklus-Grenz-Bewertung (v1.5.0+, firstresult).
6. `ai_complete_stream(...)` - Streaming-Variante mit
   Text-Deltas über SSE (v1.6.0+, firstresult).
7. `recommend_method_switch(project_id, current_method, recent_ratings, profile)` -
   Switch-Empfehlung oder None.
8. `on_session_complete(session, rating)` -
   Broadcast-Seiteneffekt; Gamification + Tracking hören mit.
9. `get_progress_summary(project_id, db)` - Namespace-Slice
   der Dashboard-Summary zurück.
10. `get_tool_recommendations(profile, lang)` - gerankte
    Tools zurück.

[Vollständige Hookspec-Referenz](../api/hooks.md)

## firstresult-Semantik

Hooks mit `firstresult=True` halten beim ersten Plugin, das
einen Nicht-None-Wert liefert. Sinnvoll für "genau ein Plugin
sollte das übernehmen" - z.B. `ai_complete`, wo das Plugin des
passenden Anbieters den Text liefert und alle anderen None.

Hooks ohne `firstresult=True` laufen über jedes Plugin
(List-Modus). Der Aufrufer bekommt eine Liste der Ergebnisse
und entscheidet, was tun (merge, präferieren etc.).
