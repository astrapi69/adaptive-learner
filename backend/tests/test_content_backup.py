"""Content-set cache backup (issue #130).

Pins the dump -> restore round-trip of the filesystem content cache:
a downloaded set (manifest + lessons + a binary asset) is serialised
into the backup wire model and materialised back into a fresh cache,
byte-for-byte, so a restore onto a fresh install makes lessons openable
again — and user-generated sets (cache-only) are not lost.
"""

from __future__ import annotations

import base64

import pytest
from adaptive_learner_content_loader.cache import is_set_cached, store_set

from app.paths import get_cache_dir
from app.services.content_backup import (
    CONTENT_LOADER_DIR,
    dump_content_sets,
    restore_content_sets,
)

_MANIFEST = "schema_version: '1.0'\ntitle: Test Set\nlessons:\n  - 01.json\n"
_LESSON = '{"id": "01", "title": "Lesson One"}'
_ASSET = b"\x89PNG\r\n\x1a\n binary-bytes"


def _cache_root():
    return get_cache_dir() / CONTENT_LOADER_DIR


def _seed_cached_set(source: str, set_id: str, version: str) -> None:
    store_set(
        _cache_root(),
        source,
        set_id,
        version,
        manifest_yaml=_MANIFEST,
        lessons={"01.json": _LESSON},
        assets={"img/pic.png": _ASSET},
    )


def test_dump_includes_manifest_lessons_and_assets():
    _seed_cached_set("user-generated", "analysis-xyz", "1.0.0")
    entries = dump_content_sets()
    assert len(entries) == 1
    entry = entries[0]
    assert entry["source"] == "user-generated"
    assert entry["set_id"] == "analysis-xyz"
    assert entry["version"] == "1.0.0"
    by_name = {f["filename"]: f for f in entry["files"]}
    assert by_name["manifest.yaml"]["encoding"] == "text"
    assert by_name["lessons/01.json"]["body"] == _LESSON
    asset = by_name["assets/img/pic.png"]
    assert asset["encoding"] == "base64"
    assert base64.b64decode(asset["body"]) == _ASSET


def test_dump_handles_github_source_slug_roundtrip():
    _seed_cached_set("astrapi69/adaptive-learner-content", "fr-a1", "1.3.0")
    entries = dump_content_sets()
    sources = {e["source"] for e in entries}
    # The owner/name source survives the filesystem slug round-trip.
    assert "astrapi69/adaptive-learner-content" in sources


def test_restore_materialises_set_into_empty_cache():
    _seed_cached_set("user-generated", "analysis-xyz", "1.0.0")
    payload = dump_content_sets()
    # Wipe the cache to mimic a fresh install.
    import shutil

    shutil.rmtree(_cache_root(), ignore_errors=True)
    assert not is_set_cached(_cache_root(), "user-generated", "analysis-xyz", "1.0.0")

    summary = restore_content_sets(payload)
    assert summary == {"restored": 1, "skipped": 0, "errors": []}
    assert is_set_cached(_cache_root(), "user-generated", "analysis-xyz", "1.0.0")
    # Files came back byte-identical.
    version_dir = _cache_root() / "user-generated" / "analysis-xyz" / "v1.0.0"
    assert (version_dir / "lessons" / "01.json").read_text() == _LESSON
    assert (version_dir / "assets" / "img" / "pic.png").read_bytes() == _ASSET


def test_restore_skips_already_cached_set():
    _seed_cached_set("user-generated", "analysis-xyz", "1.0.0")
    payload = dump_content_sets()
    # Set is still present -> restore is a no-op skip, not a duplicate write.
    summary = restore_content_sets(payload)
    assert summary["restored"] == 0
    assert summary["skipped"] == 1
    assert summary["errors"] == []


def test_restore_rejects_path_traversal_filename():
    payload = [
        {
            "source": "user-generated",
            "set_id": "evil",
            "version": "1.0.0",
            "files": [{"filename": "../escape.txt", "body": "x", "encoding": "text"}],
        }
    ]
    summary = restore_content_sets(payload)
    assert summary["restored"] == 0
    assert len(summary["errors"]) == 1
    assert "escapes" in summary["errors"][0]


def test_restore_rejects_a_sibling_dir_sharing_the_tmp_prefix():
    """#3428 - ``v1.0.0.tmp-x`` starts with the tmp dir's name, so a string
    prefix check let ``../v1.0.0.tmp-x/...`` write next to the set."""
    payload = [
        {
            "source": "user-generated",
            "set_id": "evil",
            "version": "1.0.0",
            "files": [{"filename": "../v1.0.0.tmp-x/escape.txt", "body": "x", "encoding": "text"}],
        }
    ]
    summary = restore_content_sets(payload)
    assert summary["restored"] == 0
    assert len(summary["errors"]) == 1
    assert "escapes" in summary["errors"][0]
    assert not (_cache_root() / "user-generated" / "evil" / "v1.0.0.tmp-x").exists()


def test_restore_reports_a_set_whose_name_is_not_one_directory_and_restores_the_rest():
    """source, set_id and version each name one directory below the cache;
    an entry that does not is an error of that set, the others still land."""
    good = {
        "source": "user-generated",
        "set_id": "kept",
        "version": "1.0.0",
        "files": [{"filename": "manifest.yaml", "body": _MANIFEST, "encoding": "text"}],
    }
    refused = {
        "source": "..",
        "set_id": "beside-the-cache",
        "version": "1.0.0",
        "files": [{"filename": "manifest.yaml", "body": _MANIFEST, "encoding": "text"}],
    }
    summary = restore_content_sets([refused, good])
    assert summary["restored"] == 1
    assert len(summary["errors"]) == 1
    assert "beside-the-cache" in summary["errors"][0]
    assert is_set_cached(_cache_root(), "user-generated", "kept", "1.0.0")
    assert not (_cache_root().parent / "beside-the-cache").exists()


def test_dump_skips_a_cache_directory_no_valid_set_can_name():
    """A directory such as ``a:b`` (legal on Linux) cannot be a set id; the
    backup leaves it out instead of failing as a whole."""
    _seed_cached_set("user-generated", "kept", "1.0.0")
    stray = _cache_root() / "user-generated" / "a:b" / "v1.0.0"
    stray.mkdir(parents=True)
    (stray / "manifest.yaml").write_text(_MANIFEST, encoding="utf-8")

    entries = dump_content_sets()

    assert [(e["set_id"], e["version"]) for e in entries] == [("kept", "1.0.0")]


def test_restore_tolerates_non_list():
    assert restore_content_sets(None) == {"restored": 0, "skipped": 0, "errors": []}


def test_restore_synthesizes_manifest_for_dexie_user_set():
    """A Dexie-origin user-generated set carries its title in ``meta`` and
    ships NO manifest.yaml (#134). Restore must synthesise a manifest so
    the API cache resolves the real title (not the raw set_id) and the
    lesson is loadable — otherwise the Dashboard shows the set_id and the
    step-progress count collapses to a bare "resume".
    """
    from adaptive_learner_content_loader.cache import read_manifest
    from adaptive_learner_content_loader.service import USER_GENERATED_SOURCE

    set_id = "analysis-ed08d0f5"
    lesson = (
        '{"id": "analysis-ed08d0f5", "title": "Deutsche Grammatik", '
        '"estimated_minutes": 10, "steps": []}'
    )
    payload = [
        {
            "source": USER_GENERATED_SOURCE,
            "set_id": set_id,
            "version": "1.0.0",
            # meta = the Dexie contentSets row; title lives here, not in a file.
            "meta": {
                "title": "Deutsche Grammatik (Analyse)",
                "target_language": "de",
                "source_language": "de",
                "level": "A1",
                "domain": "knowledge",
                "lesson_count": 1,
                "tags": "[]",
                "manifest_yaml": "",
            },
            # No manifest.yaml — only the lesson file.
            "files": [
                {"filename": f"lessons/{set_id}.json", "body": lesson, "encoding": "text"},
            ],
        }
    ]

    summary = restore_content_sets(payload)
    assert summary == {"restored": 1, "skipped": 0, "errors": []}

    # A manifest now exists and carries the real title from meta.
    assert is_set_cached(_cache_root(), USER_GENERATED_SOURCE, set_id, "1.0.0")
    manifest = read_manifest(_cache_root(), USER_GENERATED_SOURCE, set_id, "1.0.0")
    assert manifest.sets[0].title == "Deutsche Grammatik (Analyse)"
    assert manifest.sets[0].id == set_id
    # The lesson file is preserved so the step-total resolves.
    version_dir = _cache_root() / USER_GENERATED_SOURCE / set_id / "v1.0.0"
    assert (version_dir / "lessons" / f"{set_id}.json").is_file()


def test_restore_synthesized_manifest_keeps_visibility_review_and_evaluation():
    """#3395 - a Dexie row now carries the manifest entry's visibility,
    review_status and evaluation. A synthesised manifest dropped them, so a
    restored hidden set reappeared and a generated set read as authored."""
    from adaptive_learner_content_loader.cache import read_manifest

    set_id = "ja-a1-from-de"
    payload = [
        {
            "source": "astrapi69/adaptive-learner-content",
            "set_id": set_id,
            "version": "1.0.0",
            "meta": {
                "title": "Japanisch A1",
                "target_language": "ja",
                "source_language": "de",
                "level": "A1",
                "lesson_count": 1,
                "tags": "[]",
                "manifest_yaml": "",
                "visibility": "hidden",
                "review_status": "generated",
                "evaluation": {"pass_percent": 80},
            },
            "files": [
                {"filename": "lessons/01.json", "body": _LESSON, "encoding": "text"},
            ],
        }
    ]

    summary = restore_content_sets(payload)
    assert summary["errors"] == []
    restored = read_manifest(
        _cache_root(), "astrapi69/adaptive-learner-content", set_id, "1.0.0"
    ).sets[0]
    assert restored.visibility.value == "hidden"
    assert restored.review_status is not None
    assert restored.review_status.value == "generated"
    assert restored.evaluation is not None
    assert restored.evaluation.pass_percent == 80


def test_restore_replaces_incomplete_manifestless_version_dir():
    """A prior restore that landed manifest-less (the #134 bug) must be
    replaced, not nested into, when re-importing a backup with meta."""
    from adaptive_learner_content_loader.service import USER_GENERATED_SOURCE

    set_id = "analysis-broken"
    # Pre-existing manifest-LESS dir (the broken state).
    broken = _cache_root() / USER_GENERATED_SOURCE / set_id / "v1.0.0" / "lessons"
    broken.mkdir(parents=True, exist_ok=True)
    (broken / f"{set_id}.json").write_text("{}", encoding="utf-8")

    payload = [
        {
            "source": USER_GENERATED_SOURCE,
            "set_id": set_id,
            "version": "1.0.0",
            "meta": {
                "title": "Recovered",
                "target_language": "de",
                "level": "A1",
                "lesson_count": 1,
            },
            "files": [
                {
                    "filename": f"lessons/{set_id}.json",
                    "body": '{"id": "x", "title": "Recovered", "estimated_minutes": 5, "steps": []}',
                    "encoding": "text",
                },
            ],
        }
    ]
    summary = restore_content_sets(payload)
    assert summary["errors"] == []
    assert summary["restored"] == 1
    assert is_set_cached(_cache_root(), USER_GENERATED_SOURCE, set_id, "1.0.0")


@pytest.fixture(autouse=True)
def _clean_cache():
    """Each test starts and ends with an empty content cache."""
    import shutil

    shutil.rmtree(_cache_root(), ignore_errors=True)
    yield
    shutil.rmtree(_cache_root(), ignore_errors=True)


def test_restore_synthesized_manifest_leaves_a_missing_target_language_empty():
    """#3395 - meta without a target language yields an empty manifest target.

    ``"en"`` claimed a language nobody chose; the engine's
    ``resolveLanguagePair`` reads a missing target as ``""``, and the schema
    allows it (no minLength). The source keeps ``"en"``, the engine's
    default there too.
    """
    from adaptive_learner_content_loader.cache import read_manifest

    set_id = "no-pair"
    payload = [
        {
            "source": "user-generated",
            "set_id": set_id,
            "version": "1.0.0",
            "meta": {"title": "Without a pair", "lesson_count": 1, "tags": "[]"},
            "files": [
                {"filename": "lessons/01.json", "body": _LESSON, "encoding": "text"},
            ],
        }
    ]

    summary = restore_content_sets(payload)
    assert summary["errors"] == []
    restored = read_manifest(_cache_root(), "user-generated", set_id, "1.0.0").sets[0]
    assert restored.target_language == ""
    assert restored.source_language == "en"


def test_restore_of_an_older_version_leaves_the_newer_one_active():
    """#3788: an older backed-up version never becomes the latest one.

    Dexie half: ``frontend/src/storage/backup/backup-content-sets.test.ts``.
    """
    from adaptive_learner_content_loader.cache import latest_cached_version

    source = "astrapi69/adaptive-learner-content"
    _seed_cached_set(source, "fr-a1", "1.10.0")
    older = {
        "source": source,
        "set_id": "fr-a1",
        "version": "1.9.3",
        "files": [
            {"filename": "manifest.yaml", "body": _MANIFEST, "encoding": "text"},
            {"filename": "lessons/01.json", "body": _LESSON, "encoding": "text"},
        ],
    }
    summary = restore_content_sets([older])
    assert summary["errors"] == []
    assert latest_cached_version(_cache_root(), source, "fr-a1") == "1.10.0"
