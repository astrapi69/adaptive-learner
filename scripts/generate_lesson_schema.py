#!/usr/bin/env python3
"""Generate the app's lesson-format artefacts from the canonical engine
schema mirror (EXP-039 / D3b #1528; schema authority in the engine).

Source-of-truth chain: the `learn-content-engine
<https://github.com/astrapi69/learn-content-engine>`_ npm package is the
CANONICAL home of the lesson schema (immutable per published release);
``schema/lesson.schema.json`` + ``schema/content-manifest.schema.json``
in this repo are a BYTE MIRROR of the pinned engine release; the
structural Pydantic layer is REGENERATED from that mirror
(``scripts/generate_pydantic_models.py``) and only the semantic
cross-field validators are hand-written. This generator reads the mirror
(via ``adaptive_learner_content_loader.schema_export``) and emits the
derived artefacts. Everything it writes is a DERIVED artefact; never
hand-edit the outputs. A format change starts in the engine (or is
ratified there), then the pin is bumped and ``make sync-schema`` refreshes
the mirror and regenerates.

Outputs (all under ``<repo>/schema/``):

* ``content-set.schema.json``  -- the set schema (used by the content repo's CI)
* ``card.schema.json`` / ``exercise.schema.json`` / ``lesson-step.schema.json``

The three MIRROR-owned files (``lesson.schema.json``,
``content-manifest.schema.json``, ``quality-rules.json``) are NOT written
here. The engine ships them and ``sync_schema_mirror_from_engine`` copies
their bytes; a second writer would make the byte-parity gates compare two
producers instead of the mirror (#2265). The frontend reads the quality
minimums from the engine package itself (``QUALITY_MINIMUMS``, #3399), so no
frontend quality artefact is generated any more.

The JSON is emitted with ``sort_keys=True`` so re-generation is byte-stable;
``--check`` re-generates into memory and diffs against the committed files,
failing (exit 1) on drift. This is the App-internal drift gate (analogous to
``make sync-versions-check``).

The byte-parity gates prove the app's ``schema/*.json`` equal the pinned
engine release: ``scripts/check_engine_schema_parity.py`` plus the
offline parity pin
``frontend/src/lib/content/validation/engine-schema-parity.test.ts``.
Red there means the mirror was hand-edited or the pin bump is stale. The
``$id`` points at the engine's schema URL; together with ``$schema`` +
``x-schema-version`` it makes the artefact self-describing for an editor
that binds it (never a ``$schema`` key inside a lesson .json: the root is
``additionalProperties: false`` and the import refuses it, #4196) and for
``jsonschema``/``ajv`` validation.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from adaptive_learner_content_loader.schema_export import (
    card_schema,
    exercise_schema,
    lesson_schema,
    lesson_step_schema,
    set_schema,
)

REPO_ROOT = Path(__file__).resolve().parents[1]
SCHEMA_DIR = REPO_ROOT / "schema"
SCHEMA_REL = "schema"
DOC_LOCALES = ("en", "de", "es", "fr", "el", "pt", "tr", "ja")
DOC_REL = {lang: f"docs/help/{lang}/developer/lesson-format-reference.md" for lang in DOC_LOCALES}
# The help pages of these locales are machine translations awaiting native
# review; their pages open with this marker, and the generated one follows suit.
TRANSLATION_MARKER = "<!-- Translation: AI-generated, pending native review -->"
MARKED_LOCALES = frozenset({"pt", "tr", "ja"})

DRAFT_2020_12 = "https://json-schema.org/draft/2020-12/schema"
SCHEMA_ID_BASE = "https://astrapi69.github.io/learn-content-engine/schema"


def mirror_version(name: str) -> str:
    """Return the ``x-schema-version`` the engine mirror ``schema/<name>`` carries.

    The derived schemas and the developer pages take their version from the
    mirror they are cut from (#3835), never from a constant of the app's own.

    Args:
        name: A mirror file name, e.g. ``lesson.schema.json``.

    Returns:
        The mirror's version string, e.g. ``"1.20"``.
    """
    mirror = json.loads((SCHEMA_DIR / name).read_text(encoding="utf-8"))
    return str(mirror["x-schema-version"])


def _decorate(schema: dict[str, Any], slug: str, version: str) -> dict[str, Any]:
    """Add the 2020-12 ``$schema`` / ``$id`` / version header to a schema.

    The defaults come first and the mirror ``schema`` is spread LAST, so any
    ``$schema`` / ``$id`` / ``x-schema-version`` the mirror already carries
    WINS, so the emitted lesson/manifest schema stays byte-identical to the
    pinned engine release (``engine-parity-check``).

    Args:
        schema: The exported JSON Schema.
        slug: The file name the schema is published under.
        version: The ``x-schema-version`` of the mirror the schema derives from.
    """
    return {
        "$schema": DRAFT_2020_12,
        "$id": f"{SCHEMA_ID_BASE}/{slug}",
        "x-schema-version": version,
        **schema,
    }


def _json(payload: Any) -> str:
    return json.dumps(payload, indent=2, sort_keys=True) + "\n"


def _ts_type(prop: dict[str, Any]) -> str:
    """Render a compact TS-ish type hint for a JSON-Schema property node."""
    if "$ref" in prop:
        return prop["$ref"].rsplit("/", 1)[-1]
    if "anyOf" in prop:
        return " | ".join(_ts_type(p) for p in prop["anyOf"])
    if "enum" in prop:
        return " | ".join(json.dumps(v) for v in prop["enum"])
    kind = prop.get("type")
    if kind == "array":
        return f"{_ts_type(prop.get('items', {}))}[]"
    if kind == "object":
        addl = prop.get("additionalProperties")
        if isinstance(addl, dict):
            return f"{{ [k: string]: {_ts_type(addl)} }}"
        return "object"
    if kind == "null":
        return "null"
    if isinstance(kind, str):
        return {"integer": "number", "boolean": "boolean", "number": "number"}.get(kind, kind)
    return "unknown"


def _constraints(prop: dict[str, Any]) -> str:
    bits = []
    for key, label in (
        ("minLength", "minLen"),
        ("maxLength", "maxLen"),
        ("minimum", "min"),
        ("maximum", "max"),
        ("minItems", "minItems"),
        ("maxItems", "maxItems"),
    ):
        if key in prop:
            bits.append(f"{label}={prop[key]}")
    return ", ".join(bits)


def _model_section(name: str, node: dict[str, Any], required: list[str]) -> str:
    lines = [f"### `{name}`", ""]
    desc = (node.get("description") or "").strip()
    if desc:
        lines.append(desc.split("\n\n")[0].replace("\n", " "))
        lines.append("")
    props = node.get("properties", {})
    if not props:
        return "\n".join(lines) + "\n"
    lines.append("| Field | Type | Required | Constraints |")
    lines.append("|-------|------|----------|-------------|")
    for field in sorted(props):
        prop = props[field]
        req = "yes" if field in required else "no"
        lines.append(f"| `{field}` | `{_ts_type(prop)}` | {req} | {_constraints(prop) or '-'} |")
    lines.append("")
    return "\n".join(lines) + "\n"


# Per-locale intro (#3647). Only the intro and the models heading are
# translated; the model descriptions and field tables below come verbatim
# from the schema and stay English in every locale. ``{version}`` is filled
# with the lesson mirror's ``x-schema-version`` (#3835).
_INTROS = {
    "en": (
        "# Lesson format reference\n\n"
        "> **Generated** from the canonical `learn-content-engine` schema "
        "mirror (`schema/lesson.schema.json`, a byte mirror of the pinned "
        "engine release) via `make sync-schema` (EXP-039). The app's "
        "structural Pydantic layer is regenerated from that mirror; only "
        "the semantic validators are hand-written. Do not edit by hand; a "
        "format change starts in the engine, then the pin is bumped and the "
        "generator re-runs.\n\n"
        "Schema version: **{version}** "
        "(JSON Schema 2020-12). The machine-readable schema lives at "
        "`schema/lesson.schema.json`. For autocomplete and validation while "
        "you type, bind it in your editor (in VS Code through `json.schemas`). "
        'Do not put a `"$schema"` key into a lesson `.json`: the schema allows '
        "no key it does not define (`additionalProperties: false`), so the "
        "validator and the app's lesson import refuse such a file.\n\n"
        "Field descriptions below come verbatim from the model definitions.\n"
    ),
    "de": (
        "# Lektionsformat-Referenz\n\n"
        "> **Generiert** aus dem kanonischen `learn-content-engine`-"
        "Schemaspiegel (`schema/lesson.schema.json`, ein Byte-Spiegel des "
        "gepinnten Engine-Release) via `make sync-schema` (EXP-039). Die "
        "strukturelle Pydantic-Schicht der App wird aus diesem Spiegel "
        "regeneriert; nur die semantischen Validatoren sind handgeschrieben. "
        "Nicht von Hand editieren; eine Formatänderung beginnt in der "
        "Engine, dann wird der Pin erhöht und der Generator läuft erneut.\n\n"
        "Schema-Version: **{version}** "
        "(JSON Schema 2020-12). Das maschinenlesbare Schema liegt unter "
        "`schema/lesson.schema.json`. Für Autovervollständigung und Prüfung "
        "beim Tippen bindest du es in deinem Editor ein (in VS Code über "
        '`json.schemas`). Schreibe keinen Schlüssel `"$schema"` in eine '
        "Lektions-`.json`: Das Schema erlaubt keinen Schlüssel, den es nicht "
        "definiert (`additionalProperties: false`), deshalb lehnen der "
        "Validator und der Lektionsimport der App eine solche Datei ab.\n\n"
        "Die Feldbeschreibungen stammen wörtlich aus den Modelldefinitionen "
        "(englisch).\n"
    ),
    "es": (
        "# Referencia del formato de lección\n\n"
        "> **Generado** a partir del espejo canónico del esquema de "
        "`learn-content-engine` (`schema/lesson.schema.json`, un espejo de bytes "
        "de la release fijada del engine) mediante `make sync-schema` (EXP-039). "
        "La capa Pydantic estructural de la app se regenera a partir de ese "
        "espejo; solo los validadores semánticos se escriben a mano. No editar "
        "a mano; un cambio de formato empieza en el engine, después se sube el "
        "pin y el generador se vuelve a ejecutar.\n\n"
        "Versión del esquema: **{version}** (JSON Schema 2020-12). El esquema "
        "legible por máquina está en `schema/lesson.schema.json`. Para tener "
        "autocompletado y validación mientras escribes, vincúlalo en tu editor "
        '(en VS Code mediante `json.schemas`). No pongas una clave `"$schema"` '
        "en un `.json` de lección: el esquema no admite ninguna clave que no "
        "defina (`additionalProperties: false`), así que el validador y la "
        "importación de lecciones de la app rechazan ese archivo.\n\n"
        "Las descripciones de campos de abajo proceden literalmente de las "
        "definiciones de los modelos (en inglés).\n"
    ),
    "fr": (
        "# Référence du format de leçon\n\n"
        "> **Généré** à partir du miroir canonique du schéma "
        "`learn-content-engine` (`schema/lesson.schema.json`, un miroir octet "
        "par octet de la version épinglée du moteur) via `make sync-schema` "
        "(EXP-039). La couche structurelle Pydantic de l'application est "
        "régénérée depuis ce miroir ; seuls les validateurs sémantiques sont "
        "écrits à la main. Ne pas modifier à la main ; un changement de format "
        "commence dans le moteur, puis l'épinglage est relevé et le générateur "
        "est relancé.\n\n"
        "Version du schéma : **{version}** (JSON Schema 2020-12). Le schéma "
        "lisible par machine se trouve dans `schema/lesson.schema.json`. Pour "
        "l'autocomplétion et la validation pendant la saisie, associez-le dans "
        "votre éditeur (dans VS Code via `json.schemas`). N'ajoutez pas de clé "
        '`"$schema"` dans un `.json` de leçon : le schéma n\'accepte aucune clé '
        "qu'il ne définit pas (`additionalProperties: false`), donc le "
        "validateur et l'import de leçons de l'application refusent un tel "
        "fichier.\n\n"
        "Les descriptions de champs ci-dessous proviennent mot pour mot des "
        "définitions des modèles (en anglais).\n"
    ),
    "el": (
        "# Αναφορά μορφής μαθήματος\n\n"
        "> **Παράγεται** από τον κανονικό καθρέφτη σχήματος του "
        "`learn-content-engine` (`schema/lesson.schema.json`, καθρέφτης byte του "
        "καρφιτσωμένου release του engine) μέσω `make sync-schema` (EXP-039). "
        "Το δομικό στρώμα Pydantic της εφαρμογής αναγεννάται από αυτόν τον "
        "καθρέφτη· μόνο οι σημασιολογικοί validators γράφονται στο χέρι. Μην το "
        "επεξεργάζεσαι με το χέρι· μια αλλαγή μορφής ξεκινά στο engine, μετά "
        "ανεβαίνει το pin και ο generator τρέχει ξανά.\n\n"
        "Έκδοση σχήματος: **{version}** (JSON Schema 2020-12). Το μηχανικά "
        "αναγνώσιμο σχήμα βρίσκεται στο `schema/lesson.schema.json`. Για "
        "αυτόματη συμπλήρωση και επικύρωση κατά την πληκτρολόγηση, σύνδεσέ το "
        "στον editor σου (στο VS Code μέσω `json.schemas`). Μην προσθέτεις "
        'κλειδί `"$schema"` σε ένα `.json` μαθήματος: το σχήμα δεν δέχεται '
        "κανένα κλειδί που δεν ορίζει (`additionalProperties: false`), οπότε ο "
        "validator και η εισαγωγή μαθημάτων της εφαρμογής απορρίπτουν ένα "
        "τέτοιο αρχείο.\n\n"
        "Οι περιγραφές πεδίων παρακάτω προέρχονται αυτούσιες από τους "
        "ορισμούς των μοντέλων (στα αγγλικά).\n"
    ),
    "pt": (
        "# Referência do formato de lição\n\n"
        "> **Gerado** a partir do espelho canónico do esquema "
        "`learn-content-engine` (`schema/lesson.schema.json`, um espelho byte a "
        "byte da release fixada do motor) através de `make sync-schema` "
        "(EXP-039). A camada Pydantic estrutural da app é regenerada a partir "
        "desse espelho; apenas os validadores semânticos são escritos à mão. "
        "Não editar à mão; uma alteração de formato começa no motor, depois a "
        "fixação é subida e o gerador volta a correr.\n\n"
        "Versão do esquema: **{version}** (JSON Schema 2020-12). O esquema "
        "legível por máquina está em `schema/lesson.schema.json`. Para "
        "autocompletar e validar enquanto escreve, associe-o no seu editor "
        '(no VS Code através de `json.schemas`). Não coloque uma chave `"$schema"` '
        "num `.json` de lição: o esquema não aceita nenhuma chave que não "
        "defina (`additionalProperties: false`), por isso o validador e a "
        "importação de lições da app recusam esse ficheiro.\n\n"
        "As descrições de campos abaixo vêm literalmente das definições dos "
        "modelos (em inglês).\n"
    ),
    "tr": (
        "# Ders formatı referansı\n\n"
        "> Kanonik `learn-content-engine` şema aynasından "
        "(`schema/lesson.schema.json`, sabitlenmiş engine release'inin byte "
        "aynası) `make sync-schema` üzerinden **üretilmiştir** (EXP-039). "
        "Uygulamanın yapısal Pydantic katmanı bu aynadan yeniden üretilir; "
        "yalnızca anlamsal doğrulayıcılar elle yazılır. Elle düzenleme; bir "
        "format değişikliği engine'de başlar, ardından pin yükseltilir ve "
        "üreteç yeniden çalışır.\n\n"
        "Şema sürümü: **{version}** (JSON Schema 2020-12). Makine tarafından "
        "okunabilir şema `schema/lesson.schema.json` konumundadır. Yazarken "
        "otomatik tamamlama ve doğrulama için onu editörüne bağla (VS Code'da "
        "`json.schemas` üzerinden). Bir ders `.json`'ına `\"$schema\"` anahtarı "
        "ekleme: şema tanımlamadığı hiçbir anahtara izin vermez "
        "(`additionalProperties: false`), bu yüzden doğrulayıcı ve uygulamanın "
        "ders içe aktarması böyle bir dosyayı reddeder.\n\n"
        "Aşağıdaki alan açıklamaları, model tanımlarından olduğu gibi "
        "(İngilizce) alınmıştır.\n"
    ),
    "ja": (
        "# レッスン形式リファレンス\n\n"
        "> 正準の`learn-content-engine`スキーマミラー（`schema/lesson.schema.json`、"
        "固定されたエンジンリリースのバイトミラー）から`make sync-schema`"
        "（EXP-039）によって**生成**されています。アプリの構造的なPydantic"
        "レイヤーはこのミラーから再生成され、手書きなのはセマンティック"
        "バリデーターのみです。手動で編集しないでください。形式の変更は"
        "エンジンから始まり、その後ピンが引き上げられ、ジェネレーターが"
        "再実行されます。\n\n"
        "スキーマバージョン: **{version}**（JSON Schema 2020-12）。機械可読な"
        "スキーマは`schema/lesson.schema.json`にあります。入力中の自動補完と"
        "検証には、エディターでスキーマを関連付けてください（VS Codeでは"
        '`json.schemas`）。レッスンの`.json`に`"$schema"`キーを書かないで'
        "ください。スキーマは定義していないキーを許可しない"
        "（`additionalProperties: false`）ため、バリデーターとアプリの"
        "レッスンインポートはそのようなファイルを拒否します。\n\n"
        "以下のフィールド説明は、モデル定義から原文（英語）のまま引用しています。\n"
    ),
}
_MODELS_HEADING = {
    "en": "## Models",
    "de": "## Modelle",
    "es": "## Modelos",
    "fr": "## Modèles",
    "el": "## Μοντέλα",
    "pt": "## Modelos",
    "tr": "## Modeller",
    "ja": "## モデル",
}


def build_doc(lang: str) -> str:
    """Render the human-readable lesson-format reference for one help locale.

    Args:
        lang: A help locale in ``DOC_LOCALES``.

    Returns:
        The page text; locales in ``MARKED_LOCALES`` open with the
        translation marker their other help pages carry.
    """
    version = mirror_version("lesson.schema.json")
    schema = _decorate(lesson_schema(), "lesson.schema.json", version)
    intro = _INTROS[lang].replace("{version}", version)
    sections = [intro, "", _MODELS_HEADING[lang], ""]
    sections.append(_model_section("Lesson", schema, schema.get("required", [])))
    for def_name in sorted(schema.get("$defs", {})):
        node = schema["$defs"][def_name]
        if node.get("type") == "object":
            sections.append(_model_section(def_name, node, node.get("required", [])))
        elif "enum" in node:
            values = " · ".join(f"`{v}`" for v in node["enum"])
            sections.append(f"### `{def_name}` (enum)\n\n{values}\n")
    page = "\n".join(sections).rstrip() + "\n"
    return f"{TRANSLATION_MARKER}\n\n{page}" if lang in MARKED_LOCALES else page


def build_artefacts() -> dict[str, str]:
    """Return ``{repo-relative path: text}`` for every generated artefact."""
    # NOT emitted here: lesson.schema.json, content-manifest.schema.json and
    # quality-rules.json. Those are MIRROR-owned (see
    # ``sync_schema_mirror_from_engine.MIRRORED``) - the engine ships them and
    # the mirror copies its bytes. This generator used to re-emit them from its
    # own serializer, which made the byte-parity gates compare two producers
    # rather than the mirror; that only ever passed because the engine happened
    # to serialize the same way up to 0.14.0 (#2265). Pinned by
    # ``backend/tests/test_schema_single_writer.py``.
    lesson = mirror_version("lesson.schema.json")
    manifest = mirror_version("content-manifest.schema.json")
    schemas = {
        "content-set.schema.json": _decorate(set_schema(), "content-set.schema.json", manifest),
        "card.schema.json": _decorate(card_schema(), "card.schema.json", lesson),
        "exercise.schema.json": _decorate(exercise_schema(), "exercise.schema.json", lesson),
        "lesson-step.schema.json": _decorate(
            lesson_step_schema(), "lesson-step.schema.json", lesson
        ),
    }
    artefacts: dict[str, str] = {
        f"{SCHEMA_REL}/{name}": _json(schema) for name, schema in schemas.items()
    }
    for lang, rel in DOC_REL.items():
        artefacts[rel] = build_doc(lang)
    return artefacts


def write(artefacts: dict[str, str]) -> None:
    for rel, text in artefacts.items():
        path = REPO_ROOT / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")


def check(artefacts: dict[str, str]) -> int:
    """Diff the freshly-built artefacts against the committed files."""
    drift: list[str] = []
    for rel, text in artefacts.items():
        path = REPO_ROOT / rel
        if not path.is_file():
            drift.append(f"{rel}: missing (run `make sync-schema`)")
            continue
        if path.read_text(encoding="utf-8") != text:
            drift.append(f"{rel}: out of date (run `make sync-schema`)")
    if drift:
        print("Schema drift detected:", file=sys.stderr)
        for item in drift:
            print(f"  - {item}", file=sys.stderr)
        return 1
    print(f"Schema artefacts up to date ({len(artefacts)} files).")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify committed artefacts match the models; non-zero on drift.",
    )
    args = parser.parse_args()
    artefacts = build_artefacts()
    if args.check:
        return check(artefacts)
    write(artefacts)
    print(f"Wrote {len(artefacts)} generated artefact(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
