"""Generate the ER diagrams of the data model, per area (#3828).

Writes ``docs/help/<lang>/developer/data-model.md`` for every help locale
from three sources, never by hand:

* the server database: the SQLAlchemy metadata of ``backend/app/models``
  (``Base.metadata`` and the mappers), so tables, columns, foreign keys and
  ``relationship()`` are introspected, not parsed as text;
* the browser database: the final schema of the last ``version()`` in
  ``frontend/src/storage/dexie/db.ts`` (every version is read, later
  declarations replace earlier ones, ``null`` drops a store) with the row
  shapes of ``db-rows.ts``;
* ``scripts/data_model_areas.yaml``, the one human decision: which area each
  table and store belongs to, which table a store stands for, and what every
  ``*_id`` field without a foreign key points to.

The page opens with an area map of each database (#3876): the areas as
nodes and the relationships between two areas as one counted edge, so a
reader sees how the areas connect before opening one.

A hand-drawn diagram is wrong after the next migration PR and still looks
like a measurement. So ``--check`` regenerates in memory and exits 1 when a
page differs, when a table or store has no area (or two), when a ``*_id``
field resolves to nothing, or when the mapping names something that is gone;
the write mode refuses to write while any of that holds. It exits 2 when a
source is missing or cannot be read: "could not check" never reads as clean.

The readers are ``data_model_dexie`` and ``data_model_server``, the mapping
and its findings ``data_model_mapping``, the translated frame text
``data_model_text``; this module renders the pages and is their only writer.

Usage (from ``backend/``, the models need the backend environment)::

    poetry run python ../scripts/generate_er_diagrams.py          # write
    poetry run python ../scripts/generate_er_diagrams.py --check  # drift gate
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from collections import Counter
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from data_model_dexie import browser_database
from data_model_mapping import MAPPING_REL, assemble, load_mapping
from data_model_server import load_server, relationship_findings, server_database
from data_model_text import TEXT
from data_model_types import (
    BROWSER,
    SERVER,
    Area,
    Column,
    Database,
    DataModel,
    Edge,
    MappingError,
    SchemaReadError,
)
from generate_api_reference import MARKED_LOCALES, TRANSLATION_MARKER

EXIT_OK = 0
EXIT_FINDINGS = 1
EXIT_FAIL_CLOSED = 2

DEXIE_DB_REL = "frontend/src/storage/dexie/db.ts"
DEXIE_ROWS_REL = "frontend/src/storage/dexie/db-rows.ts"
MAP_AREA = "map"
# #3875: the block around each area diagram that
# docs/help/assets/javascripts/diagram-viewer.js turns into a zoom and pan
# view. md_in_html keeps the fenced block inside it a Mermaid block.
VIEWER_OPEN = '<div class="diagram-viewer" markdown>'
VIEWER_CLOSE = "</div>"


@dataclass(frozen=True)
class Diagram:
    """One rendered ``erDiagram`` block: an area of one database."""

    area: str
    database: str
    code: str


def build_model(root: Path) -> tuple[DataModel, list[str]]:
    """Read every source under ``root`` and resolve the model.

    Raises:
        MappingError: the mapping cannot be used.
        SchemaReadError: a schema source is missing or cannot be read.
    """
    mapping = load_mapping(root / MAPPING_REL, tuple(TEXT))
    try:
        db_source = (root / DEXIE_DB_REL).read_text(encoding="utf-8")
        rows_source = (root / DEXIE_ROWS_REL).read_text(encoding="utf-8")
    except OSError as exc:
        raise SchemaReadError(f"cannot read the Dexie schema: {exc}") from exc
    browser = browser_database(db_source, rows_source)
    metadata, mappers = load_server(root)
    server = server_database(metadata, mappers)
    model, findings = assemble(server, browser, mapping)
    return model, relationship_findings(mappers) + findings


# --- rendering -----------------------------------------------------------------


def _attribute(column: Column) -> str:
    keys = [
        label
        for label, on in (("PK", column.primary), ("FK", column.foreign), ("UK", column.unique))
        if on
    ]
    line = f"        {column.type} {column.name}"
    if keys:
        line += " " + ", ".join(keys)
    if column.note:
        line += f' "{column.note}"'
    return line


def _relation(edge: Edge) -> str:
    parent_end = "|o" if edge.optional else "||"
    child_end = "o|" if edge.one_to_one else "o{"
    line = "--" if edge.declared else ".."
    return f'    {edge.parent} {parent_end}{line}{child_end} {edge.child} : "{edge.field}"'


def _diagram(lang: str, area: Area, database: Database) -> Diagram:
    text = TEXT[lang]
    members = list(area.tables) if database.kind == SERVER else list(area.stores)
    owned = [name for name in members if name in database.entities]
    edges = [edge for edge in database.edges if edge.child in owned or edge.parent in owned]
    title = text["acc_title"].format(area=area.title[lang], database=text[f"{database.kind}_name"])
    relations = ", ".join(f"{e.child}.{e.field} → {e.parent}" for e in edges)
    descr = text[f"acc_{database.kind}"].format(area=area.title[lang], names=", ".join(owned))
    descr += " " + (
        text["acc_relations"].format(edges=relations) if edges else text["acc_no_relations"]
    )
    # #3828: Mermaid's default useMaxWidth fits a diagram to the content column,
    # which shrank 15 of 16 to an unreadable 1.8 to 8 px font. Off, the diagram
    # keeps its size, and the zoom and pan viewer fits it on load (#3875).
    lines = ["---", "config:", "  er:", "    useMaxWidth: false", "---"]
    lines += ["erDiagram", f"    accTitle: {title}", f"    accDescr: {descr}"]
    for name in owned:
        lines.append(f"    {name} {{")
        lines.extend(_attribute(column) for column in database.entities[name].columns)
        lines.append("    }")
    lines.extend(_relation(edge) for edge in edges)
    return Diagram(area.key, database.kind, "\n".join(lines))


def diagrams(lang: str, model: DataModel) -> list[Diagram]:
    """Every ``erDiagram`` of the page in ``lang``: per area, server then browser."""
    return [
        _diagram(lang, area, database)
        for area in model.mapping.areas
        for database in (model.server, model.browser)
    ]


def _node(area_key: str) -> str:
    """The Mermaid node id of an area; the prefix keeps keys like ``end`` legal."""
    return f"area_{area_key}"


def _label(title: str) -> str:
    """An area title as a quoted node label; Mermaid writes a quote as ``#quot;``."""
    return title.replace('"', "#quot;")


def _crossings(model: DataModel, database: Database) -> list[tuple[tuple[str, str], int]]:
    """``((referencing area, referenced area), count)`` in the mapping's area order."""
    areas = model.areas_of(database.kind)
    counts = Counter(
        (areas[edge.child], areas[edge.parent])
        for edge in database.edges
        if areas[edge.child] != areas[edge.parent]
    )
    order = {area.key: index for index, area in enumerate(model.mapping.areas)}
    return sorted(counts.items(), key=lambda item: (order[item[0][0]], order[item[0][1]]))


def area_map(lang: str, model: DataModel, database: Database) -> Diagram:
    """The overview of one database (#3876): its areas and how they connect.

    Each area is a node; each pair of areas with relationships between them is
    one edge, from the referencing area to the referenced one, labelled with
    the number of relationships. A relationship inside one area stays in that
    area's diagram. Unlike the area diagrams the map keeps Mermaid's default
    ``useMaxWidth``: its eight nodes fit the content column, so it never
    scrolls sideways.
    """
    text = TEXT[lang]
    titles = {area.key: area.title[lang] for area in model.mapping.areas}
    pairs = _crossings(model, database)
    database_name = text[f"{database.kind}_name"]
    edges = ", ".join(f"{titles[child]} → {titles[parent]} ({n})" for (child, parent), n in pairs)
    descr = text["acc_map"].format(areas=", ".join(titles.values())) + " "
    descr += text["acc_relations"].format(edges=edges) if pairs else text["acc_no_relations"]
    lines = [
        "flowchart TB",
        f"    accTitle: {text['acc_map_title'].format(database=database_name)}",
        f"    accDescr: {descr}",
    ]
    lines += [f'    {_node(key)}["{_label(title)}"]' for key, title in titles.items()]
    lines += [f"    {_node(child)} -->|{n}| {_node(parent)}" for (child, parent), n in pairs]
    return Diagram(MAP_AREA, database.kind, "\n".join(lines))


def _cell(text: str) -> str:
    return " ".join(text.split()).replace("|", "\\|")


def _area_section(lang: str, area: Area, blocks: dict[tuple[str, str], Diagram]) -> list[str]:
    text = TEXT[lang]
    lines = [f"## {area.title[lang]} {{#area-{area.key}}}", "", area.summary[lang], ""]
    for kind in (SERVER, BROWSER):
        lines += [
            f"### {text[f'{kind}_heading']}",
            "",
            VIEWER_OPEN,
            "",
            "```mermaid",
            blocks[(kind, area.key)].code,
            "```",
            "",
            VIEWER_CLOSE,
            "",
        ]
    lines += [text["pairs_header"], "|---|---|"]
    paired = {table: store for store, table in area.stores.items() if table}
    for table in area.tables:
        lines.append(f"| `{table}` | {f'`{paired[table]}`' if table in paired else '-'} |")
    lines += [f"| - | `{store}` |" for store, table in area.stores.items() if table is None]
    return [*lines, ""]


def _rule_rows(lang: str, model: DataModel) -> list[str]:
    text = TEXT[lang]
    rows = []
    for kind in (SERVER, BROWSER):
        for key, rule in sorted(model.rules(kind).items()):
            if not rule.reason:
                continue
            label = (
                text["kind_reference"].format(target=rule.target)
                if rule.kind == "reference"
                else text[f"kind_{rule.kind}"]
            )
            rows.append(f"| {text[f'{kind}_label']} | `{key}` | {label} | {_cell(rule.reason)} |")
    return rows


def render_page(lang: str, model: DataModel) -> str:
    """The complete data-model page for one help locale.

    Returns:
        Markdown ending in a newline; locales in ``MARKED_LOCALES`` open with
        the translation marker their other help pages carry.
    """
    text = TEXT[lang]
    blocks = {(d.database, d.area): d for d in diagrams(lang, model)}
    lines = _page_head(lang, model)
    for area in model.mapping.areas:
        lines += _area_section(lang, area, blocks)
    lines += [f"## {text['rules_heading']}", "", text["rules_intro"], ""]
    lines += [text["rules_header"], "|---|---|---|---|", *_rule_rows(lang, model)]
    page = "\n".join(lines).rstrip() + "\n"
    return f"{TRANSLATION_MARKER}\n\n{page}" if lang in MARKED_LOCALES else page


def _page_head(lang: str, model: DataModel) -> list[str]:
    """Title, generated note, counts, legend and the areas overview."""
    text = TEXT[lang]
    counts = text["counts"].format(
        tables=len(model.server.entities),
        foreign_keys=sum(1 for edge in model.server.edges if edge.declared),
        stores=len(model.browser.entities),
        version=model.browser.version,
    )
    lines = [f"# {text['title']}", "", text["generated"], "", text["intro"], "", counts, ""]
    lines += [f"## {text['legend_heading']}", "", *[f"- {item}" for item in text["legend"]], ""]
    return [*lines, *_areas_overview(lang, model)]


def _areas_overview(lang: str, model: DataModel) -> list[str]:
    """The area map of each database, then the areas, each linked to its section (#3876)."""
    text = TEXT[lang]
    lines = [f"## {text['areas_heading']}", "", text["map_intro"], ""]
    for database in (model.server, model.browser):
        code = area_map(lang, model, database).code
        lines += [f"### {text[f'{database.kind}_heading']}", "", "```mermaid", code, "```", ""]
    lines += [text["areas_header"], "|---|---|---|"]
    lines += [
        f"| [{a.title[lang]}](#area-{a.key}) | {len(a.tables)} | {len(a.stores)} |"
        for a in model.mapping.areas
    ]
    return [*lines, ""]


def page_rel(lang: str) -> str:
    """The repo-relative path of the generated page for ``lang``."""
    return f"docs/help/{lang}/developer/data-model.md"


def build_pages(model: DataModel) -> dict[str, str]:
    """``{repo-relative path: page}`` for every help locale."""
    return {page_rel(lang): render_page(lang, model) for lang in TEXT}


def stale_pages(root: Path, pages: dict[str, str]) -> list[str]:
    """The pages under ``root`` that are missing or differ from ``pages``."""
    stale = []
    for rel, page in pages.items():
        path = root / rel
        if not path.is_file() or path.read_text(encoding="utf-8") != page:
            stale.append(rel)
    return stale


# --- command line -------------------------------------------------------------


def _git_root() -> Path | None:
    """The repo root from the working directory, never from ``__file__`` (worktrees)."""
    out = subprocess.run(
        ["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=False
    )
    return Path(out.stdout.strip()) if out.returncode == 0 else None


def _measured(model: DataModel) -> str:
    """One line naming what the run read, so an empty basis never reads as clean."""
    declared = sum(1 for edge in model.server.edges if edge.declared)
    return (
        f"data-model: server: {len(model.server.entities)} tables, {declared} foreign keys, "
        f"{len(model.mapping.server_fields)} columns resolved by the mapping; "
        f"browser: {len(model.browser.entities)} stores from {model.browser.versions} Dexie versions "
        f"(schema version {model.browser.version}), {len(model.mapping.browser_fields)} fields resolved "
        f"by the mapping; {len(model.mapping.areas)} areas"
    )


def main(argv: Sequence[str] | None = None) -> int:
    """Write the pages, or with ``--check`` report drift and gaps."""
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument(
        "--check", action="store_true", help="exit 1 on a stale page or a gap in the mapping"
    )
    parser.add_argument(
        "--root", type=Path, help="repository root (default: git top level of the cwd)"
    )
    opts = parser.parse_args(argv)
    root = opts.root or _git_root()
    if root is None:
        print("data-model: FAIL-CLOSED: not inside a git checkout and no --root given")
        return EXIT_FAIL_CLOSED
    try:
        model, findings = build_model(root)
    except (MappingError, SchemaReadError) as exc:
        print(f"data-model: FAIL-CLOSED: {exc}")
        return EXIT_FAIL_CLOSED
    print(_measured(model))
    if findings:
        for finding in findings:
            print(f"data-model: GAP - {finding}")
        print(
            f"data-model: {len(findings)} finding(s); resolve them in the source or in {MAPPING_REL}"
        )
        return EXIT_FINDINGS
    pages = build_pages(model)
    stale = stale_pages(root, pages)
    return _report_drift(pages, stale) if opts.check else _write(root, pages, stale)


def _report_drift(pages: dict[str, str], stale: list[str]) -> int:
    """``--check``: name every stale page; exit 1 when there is one."""
    for rel in stale:
        print(f"data-model: DRIFT - {rel} differs from the sources (run `make sync-data-model`)")
    if stale:
        return EXIT_FINDINGS
    print(f"data-model: check OK - {len(pages)} pages match the sources")
    return EXIT_OK


def _write(root: Path, pages: dict[str, str], stale: list[str]) -> int:
    """Write the stale pages; the generator is their only writer."""
    for rel in stale:
        (root / rel).parent.mkdir(parents=True, exist_ok=True)
        (root / rel).write_text(pages[rel], encoding="utf-8")
        print(f"data-model: wrote {rel}")
    print(f"data-model: {len(pages)} pages, {len(stale)} rewritten")
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(main())
