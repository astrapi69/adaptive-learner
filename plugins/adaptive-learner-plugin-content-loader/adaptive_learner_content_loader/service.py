"""Orchestrator that composes the GitHub adapter + cache layer
(Phase 43 / EXP-002 / 2C-wire).

The route layer (commit 6) thin-shells over this service.
Tests run against this module directly; the routes get a
TestClient round-trip pin for the HTTP shape.

This is the only module in the plugin that knows about both
the upstream (GitHub adapter) and the local cache. Everything
below it is single-purpose; everything above (routes,
storage namespace) is thin glue.
"""

from __future__ import annotations

import logging
import shutil
from dataclasses import dataclass, replace
from pathlib import Path

import httpx
import yaml

from .cache import (
    cache_path_for_set,
    cached_downloaded_at,
    cleanup_tmp_dirs,
    is_set_cached,
    latest_cached_version,
    list_cached_versions,
    prune_old_versions,
    read_lesson,
    read_manifest,
    reconcile_set_version,
    slugify_source,
    store_set,
    unslugify_source,
)
from .content_engine import parse_manifest
from .exceptions import (
    ContentLoaderError,
    ContentNotFoundError,
    ContentSchemaError,
)
from .github_adapter import GitHubRawAdapter
from .manifest_generated import Attribution
from .models import (
    MANIFEST_SCHEMA_VERSION,
    ContentManifest,
    ContentSet,
    ContentSetBook,
    check_set_assets_size,
)
from .schema import Lesson
from .set_entry_resolution import resolve_cached_manifest
from .sources import SourceRef

logger = logging.getLogger(__name__)

MANIFEST_FILENAME = "manifest.yaml"

# Phase 59B / v1.42.0 — user-generated sets ("My Lessons") live in
# the same cache as downloaded sets, under this synthetic source.
USER_GENERATED_SOURCE = "user-generated"
# Single fixed (semver-valid) version: re-saving an edited lesson
# overwrites in place rather than accumulating cache versions.
USER_SET_VERSION = "1.0.0"


@dataclass(frozen=True)
class SetEntry:
    """One row in the Set Browser.

    Merges upstream + cache state so the UI can render the
    correct download / update / open label without making a
    second API call.
    """

    source: str
    branch: str
    set: ContentSet
    cached_version: str | None
    update_available: bool
    # #3418: when the cached version was downloaded (ISO-8601 UTC), None
    # when the set is not cached.
    downloaded_at: str | None = None
    # #4148: the set is cached, and its source answered without listing it.
    # A flag beside the lifecycle status; the set stays listed and playable.
    retired: bool = False
    # #4145: the set's source answered and its manifest lists the set,
    # cached or not. The backup references only such a set and carries
    # every other one in full.
    offered: bool = False


BUNDLED_SOURCE_PREFIX = "bundled:"


def _compare_versions(a: str, b: str) -> int:
    """Numeric semver compare: >0 if a>b, <0 if a<b, 0 if equal."""
    parts_a = [int(p) if p.isdigit() else 0 for p in str(a or "").split(".")]
    parts_b = [int(p) if p.isdigit() else 0 for p in str(b or "").split(".")]
    length = max(len(parts_a), len(parts_b))
    parts_a += [0] * (length - len(parts_a))
    parts_b += [0] * (length - len(parts_b))
    for left, right in zip(parts_a, parts_b, strict=False):
        if left != right:
            return 1 if left > right else -1
    return 0


def _dedupe_content_entries(entries: list[SetEntry]) -> list[SetEntry]:
    """Collapse same-``set.id`` rows advertised by multiple sources.

    Keeps the higher version; on a version tie prefers a
    non-bundled (external) source over a bundled one, then the
    first source consulted. When the external source is offline
    only its cached / the bundled entry survives, so the offline
    fallback stays intact.
    """
    winners: dict[str, SetEntry] = {}
    for entry in entries:
        current = winners.get(entry.set.id)
        if current is None:
            winners[entry.set.id] = entry
            continue
        comparison = _compare_versions(entry.set.version, current.set.version)
        if comparison > 0:
            winners[entry.set.id] = entry
        elif (
            comparison == 0
            and current.source.startswith(BUNDLED_SOURCE_PREFIX)
            and not entry.source.startswith(BUNDLED_SOURCE_PREFIX)
        ):
            winners[entry.set.id] = entry
    return list(winners.values())


def _mark_retired(entry: SetEntry, listed_by_source: dict[str, set[str]]) -> SetEntry:
    """``entry`` flagged retired when its source answered without listing it (#4148).

    Owner decision of 2026-12-23: only a source that answered counts. A
    source missing from ``listed_by_source`` was offline, answered with
    an error or was not asked at all (a learner's own set, a set
    downloaded from a source that is not configured), and retires
    nothing.

    Args:
        entry: A cached set from the cache sweep of ``list_sets``.
        listed_by_source: For each source whose manifest was read, the
            set ids it lists.

    Returns:
        ``entry`` itself, or a copy with ``retired`` set.
    """
    listed = listed_by_source.get(entry.source)
    if listed is None or entry.set.id in listed:
        return entry
    return replace(entry, retired=True)


def _validate_asset_size(
    path: str,
    declared_size_kb: int,
    actual_bytes: int,
) -> None:
    """Reject assets whose actual size exceeds the declared
    ``size_kb`` by more than 10% (Phase 54G / v1.37.0).

    Keeps content authors honest: a 50 KiB declaration that
    ships a 500 KiB image is rejected at download time, so
    the asset never reaches the cache or the client. The 10%
    tolerance covers rounding (declared KiB → actual bytes is
    a sub-KiB approximation) without letting wildly stale
    manifests through.

    Raises ``ContentSchemaError`` rather than a generic
    exception so the global handler maps it to HTTP 400 —
    same shape the manifest validator uses.
    """
    declared_bytes = declared_size_kb * 1024
    limit = int(declared_bytes * 1.10)
    if actual_bytes > limit:
        raise ContentSchemaError(
            (
                f"Asset {path!r} actual size {actual_bytes} bytes "
                f"exceeds declared {declared_size_kb} KiB + 10% "
                f"tolerance ({limit} bytes). Update the manifest "
                f"size_kb or shrink the asset."
            ),
        )


def _lesson_filenames_for_set(
    set_manifest: ContentManifest,
    set_id: str,
) -> list[str]:
    """Pull the lesson filename list from a set-level manifest.

    The set manifest's metadata MAY include a ``lessons`` list
    of filenames; when absent, the orchestrator falls back to
    a conventional ``lessons/01.json``..``lessons/{n}.json``
    scan based on ``lesson_count``.
    """
    matched: ContentSet | None = None
    for s in set_manifest.sets:
        if s.id == set_id:
            matched = s
            break
    if matched is None:
        raise ContentNotFoundError(
            f"Set {set_id!r} not advertised in its own manifest",
        )
    metadata_lessons = set_manifest.metadata.get("lessons")
    if isinstance(metadata_lessons, list) and all(isinstance(x, str) for x in metadata_lessons):
        return list(metadata_lessons)
    # Conventional fallback: zero-padded indices.
    return [f"{i:02d}.json" for i in range(1, matched.lesson_count + 1)]


class ContentLoaderService:
    """High-level orchestrator. Stateless aside from the cache
    root + adapter token; safe to instantiate per request OR
    per app lifetime.
    """

    def __init__(
        self,
        *,
        cache_root: Path,
        sources: list[SourceRef] | None = None,
        token: str | None = None,
        timeout_seconds: float = 20.0,
    ) -> None:
        self.cache_root = cache_root
        self.sources = sources or []
        self._adapter = GitHubRawAdapter(
            token=token,
            timeout_seconds=timeout_seconds,
        )
        self.cache_root.mkdir(parents=True, exist_ok=True)

    async def fetch_repo_manifest(
        self,
        source_ref: SourceRef,
        *,
        client: httpx.AsyncClient | None = None,
    ) -> ContentManifest:
        """Pull + parse + validate the top-level repo manifest."""
        text = await self._adapter.fetch_text(
            source_ref.source,
            source_ref.branch,
            MANIFEST_FILENAME,
            client=client,
        )
        return parse_manifest(text)

    async def list_sets(self) -> list[SetEntry]:
        """Return one ``SetEntry`` per (source, set) pair.

        Calls each upstream source once for its repo
        manifest. A source that's offline / 404 is logged and
        skipped — the Set Browser falls back to whatever the
        loader has already cached for that source. This
        keeps the page usable when the user is offline.

        A cached set its source answered without listing comes back with
        ``retired`` set (#4148); a source that did not answer, or that was
        not asked, retires nothing. A set an answering source lists comes
        back with ``offered`` set (#4145), cached or not; no other set does.
        """
        entries, listed_by_source = await self._upstream_entries()
        # Collapse same-id sets advertised by more than one source
        # before the user-generated lessons (unique ids) are added.
        deduped = _dedupe_content_entries(entries)
        # A downloaded set lives in the cache and must ALWAYS appear in "My
        # Content", even if its source is not in self.sources (or the source
        # list is empty / unreachable). Without this, a set downloaded from a
        # source the download endpoint accepted by slug but that is not in the
        # configured sources is cached on disk yet never listed -> GET /sets
        # returns [] right after a successful download. This is the cache
        # directory-listing the slugify/unslugify round-trip was designed for.
        seen = {(entry.source, entry.set.id) for entry in deduped}
        for entry in self._all_cached_entries():
            key = (entry.source, entry.set.id)
            if key not in seen:
                deduped.append(_mark_retired(entry, listed_by_source))
                seen.add(key)
        return [self._with_download_time(entry) for entry in deduped]

    async def _upstream_entries(self) -> tuple[list[SetEntry], dict[str, set[str]]]:
        """Ask every configured source for its repo manifest.

        Returns:
            The entries of every source, and, for each source that
            answered, the ids its manifest lists. A source whose manifest
            could not be fetched or read contributes its cached sets and no
            ids, so nothing of it counts as retired (#4148).
        """
        entries: list[SetEntry] = []
        listed_by_source: dict[str, set[str]] = {}
        async with httpx.AsyncClient(timeout=20.0) as client:
            for source_ref in self.sources:
                try:
                    manifest = await self.fetch_repo_manifest(
                        source_ref,
                        client=client,
                    )
                except ContentLoaderError as err:
                    logger.warning(
                        "Could not fetch manifest for %s: %s",
                        source_ref,
                        err,
                    )
                    # Surface cached sets only, with no
                    # update info.
                    entries.extend(
                        self._cached_entries_for_source(source_ref),
                    )
                    continue
                listed_by_source.setdefault(source_ref.source, set()).update(
                    content_set.id for content_set in manifest.sets
                )
                entries.extend(
                    self._upstream_entry(source_ref, content_set) for content_set in manifest.sets
                )
        return entries, listed_by_source

    def _upstream_entry(self, source_ref: SourceRef, content_set: ContentSet) -> SetEntry:
        """The entry of one set a source's manifest lists, with its cache state."""
        cached = latest_cached_version(
            self.cache_root,
            source_ref.source,
            content_set.id,
        )
        return SetEntry(
            source=source_ref.source,
            branch=source_ref.branch,
            set=content_set,
            cached_version=cached,
            update_available=cached is not None and cached != content_set.version,
            offered=True,
        )

    def _with_download_time(self, entry: SetEntry) -> SetEntry:
        """``entry`` with ``downloaded_at`` read from its cached version (#3418)."""
        if entry.cached_version is None:
            return entry
        stamp = cached_downloaded_at(
            self.cache_root, entry.source, entry.set.id, entry.cached_version
        )
        return replace(entry, downloaded_at=stamp)

    def _all_cached_entries(self) -> list[SetEntry]:
        """Surface every downloaded (cached) set on disk.

        Reads the cache directory listing and inverts each source slug back
        to its ``owner/name`` form (the round-trip ``slugify_source`` /
        ``unslugify_source`` was built for), independent of ``self.sources``.
        This includes user-generated sets ("My Lessons"), whose source dir is
        cached the same way.
        """
        entries: list[SetEntry] = []
        if not self.cache_root.is_dir():
            return entries
        for source_dir in sorted(self.cache_root.iterdir()):
            if not source_dir.is_dir():
                continue
            source = unslugify_source(source_dir.name)
            entries.extend(
                self._cached_entries_for_source(
                    SourceRef(source=source, branch=""),
                ),
            )
        return entries

    def _cached_entries_for_source(
        self,
        source_ref: SourceRef,
    ) -> list[SetEntry]:
        """Offline fallback: surface every cached set for the source.

        Used when the upstream manifest fetch fails (no
        network, 502, etc.). The user can still open lessons
        they downloaded earlier.
        """
        entries: list[SetEntry] = []
        base = self.cache_root / slugify_source(source_ref.source)
        if not base.is_dir():
            return entries
        for set_dir in base.iterdir():
            if not set_dir.is_dir():
                continue
            try:
                # A directory whose name is not a valid set id raises
                # ContentSchemaError here and is skipped like an unreadable set.
                versions = list_cached_versions(
                    self.cache_root,
                    source_ref.source,
                    set_dir.name,
                )
                if not versions:
                    continue
                latest = versions[-1]
                manifest = read_manifest(
                    self.cache_root,
                    source_ref.source,
                    set_dir.name,
                    latest,
                )
            except ContentLoaderError as err:
                logger.warning(
                    "Skipping cached set %s/%s: %s",
                    source_ref.source,
                    set_dir.name,
                    err,
                )
                continue
            for s in manifest.sets:
                if s.id != set_dir.name:
                    continue
                entries.append(
                    SetEntry(
                        source=source_ref.source,
                        branch=source_ref.branch,
                        set=s,
                        cached_version=latest,
                        update_available=False,
                    ),
                )
        return entries

    async def download_set(
        self,
        source: str,
        branch: str,
        set_id: str,
    ) -> SetEntry:
        """Fetch + cache one set end-to-end.

        Idempotent: a no-op when the cached version matches
        the upstream. Atomic via ``store_set`` (partial
        downloads never appear as cached).
        """
        async with httpx.AsyncClient(timeout=30.0) as client:
            repo_manifest = await self.fetch_repo_manifest(
                SourceRef(source=source, branch=branch),
                client=client,
            )
            target_set: ContentSet | None = None
            for s in repo_manifest.sets:
                if s.id == set_id:
                    target_set = s
                    break
            if target_set is None:
                raise ContentNotFoundError(
                    f"Set {set_id!r} not advertised by {source}",
                )

            # Reconcile cache vs upstream version.
            needs, cached = reconcile_set_version(
                self.cache_root,
                source,
                set_id,
                target_set.version,
            )
            if not needs:
                # Already up to date — surface a SetEntry
                # without making any further network calls.
                return self._with_download_time(
                    SetEntry(
                        source=source,
                        branch=branch,
                        set=target_set,
                        cached_version=cached,
                        update_available=False,
                    )
                )

            # Clean any leftover tmp dir from a prior crash.
            cleanup_tmp_dirs(self.cache_root, source, set_id)

            # Repo-relative base dir for this set's files. Honours
            # the source-language tree (``sets/de/fr-a1``) via the
            # set's ``path`` field; falls back to ``sets/{id}``.
            base_path = target_set.base_path

            # Fetch the set's own manifest (lesson list).
            set_manifest_text = await self._adapter.fetch_text(
                source,
                branch,
                f"{base_path}/manifest.yaml",
                client=client,
            )
            # #3722: cache the set entry resolved against the root entry, so
            # the offline listing keeps the fields the root owns.
            set_manifest_text = resolve_cached_manifest(
                set_manifest_text,
                target_set.model_dump(mode="json", exclude_unset=True),
            )
            set_manifest = parse_manifest(set_manifest_text)
            lesson_filenames = _lesson_filenames_for_set(
                set_manifest,
                set_id,
            )

            # Fetch every lesson file.
            lessons: dict[str, str] = {}
            for filename in lesson_filenames:
                text = await self._adapter.fetch_text(
                    source,
                    branch,
                    f"{base_path}/lessons/{filename}",
                    client=client,
                )
                lessons[filename] = text

            # Phase 54 / v1.37.0: fetch declared assets
            # alongside lessons. Assets that 404 on the
            # upstream are logged + skipped so a stale
            # manifest entry doesn't fail the whole
            # download — the frontend falls back to text-
            # only display for missing images.
            # Pre-download advisory: log per-set soft-limit
            # warnings so authors get a single clean signal
            # without surfacing a noisy per-asset log line.
            for warning in check_set_assets_size(target_set):
                logger.warning(
                    "Asset advisory for %s/%s: %s",
                    source,
                    set_id,
                    warning,
                )
            assets: dict[str, bytes] = {}
            for asset_entry in target_set.assets:
                upstream_path = f"{base_path}/assets/{asset_entry.path}"
                try:
                    payload = await self._adapter.fetch_bytes(
                        source,
                        branch,
                        upstream_path,
                        client=client,
                    )
                except ContentNotFoundError:
                    logger.warning(
                        "Asset %s declared by %s/%s manifest missing "
                        "upstream - skipping (frontend will text-fallback)",
                        asset_entry.path,
                        source,
                        set_id,
                    )
                    continue
                _validate_asset_size(
                    asset_entry.path,
                    asset_entry.size_kb,
                    len(payload),
                )
                assets[asset_entry.path] = payload

            # Materialise atomically.
            store_set(
                self.cache_root,
                source,
                set_id,
                target_set.version,
                manifest_yaml=set_manifest_text,
                lessons=lessons,
                assets=assets if assets else None,
            )
            prune_old_versions(self.cache_root, source, set_id)
            return self._with_download_time(
                SetEntry(
                    source=source,
                    branch=branch,
                    set=target_set,
                    cached_version=target_set.version,
                    update_available=False,
                )
            )

    def get_lesson(
        self,
        source: str,
        set_id: str,
        lesson_filename: str,
        *,
        version: str | None = None,
    ) -> Lesson:
        """Return a cached lesson by source / set / filename.

        ``version`` defaults to the latest cached version. The
        viewer (Phase 44) typically passes the latest; deep
        links may pin a specific version.
        """
        if version is None:
            version = latest_cached_version(self.cache_root, source, set_id)
            if version is None:
                raise ContentNotFoundError(
                    f"Set {source}/{set_id} is not cached",
                )
        return read_lesson(
            self.cache_root,
            source,
            set_id,
            version,
            lesson_filename,
        )

    def list_cached_lesson_filenames(
        self,
        source: str,
        set_id: str,
        *,
        version: str | None = None,
    ) -> list[str]:
        """Return the cached lesson filenames in display order.

        The cached set manifest's ``metadata.lessons`` is the
        authoritative order (#2367): lexicographic filename sorting
        breaks mixed 2-digit/3-digit prefixes (``100-`` sorts between
        ``10-`` and ``11-``). Files the manifest does not declare
        append sorted; a manifest without the field keeps the sorted
        fallback unchanged.
        """
        if version is None:
            version = latest_cached_version(self.cache_root, source, set_id)
            if version is None:
                return []
        lessons_dir = cache_path_for_set(self.cache_root, source, set_id, version) / "lessons"
        if not lessons_dir.is_dir():
            return []
        files = sorted(p.name for p in lessons_dir.iterdir() if p.is_file())
        declared = self._declared_lesson_order(source, set_id, version)
        if not declared:
            return files
        present = set(files)
        declared_set = set(declared)
        ordered = [name for name in declared if name in present]
        leftovers = [name for name in files if name not in declared_set]
        return ordered + leftovers

    def _declared_lesson_order(
        self,
        source: str,
        set_id: str,
        version: str,
    ) -> list[str]:
        """``metadata.lessons`` from the cached set manifest, or ``[]``.

        Missing manifest, missing field, or a non-string-list shape all
        mean "no declared order" - the caller keeps its sorted fallback.
        """
        try:
            manifest = read_manifest(self.cache_root, source, set_id, version)
        except ContentNotFoundError:
            return []
        declared = (manifest.metadata or {}).get("lessons")
        if isinstance(declared, list) and all(isinstance(name, str) for name in declared):
            return declared
        return []

    def has_cached_set(
        self,
        source: str,
        set_id: str,
        version: str | None = None,
    ) -> bool:
        if version is None:
            return latest_cached_version(self.cache_root, source, set_id) is not None
        return is_set_cached(self.cache_root, source, set_id, version)

    def save_user_set(
        self,
        *,
        set_id: str,
        title: str,
        target_language: str,
        level: str,
        origin: str,
        lessons: list[Lesson],
        source_language: str = "en",
        title_native: str | None = None,
        description: str | None = None,
        book: ContentSetBook | None = None,
        attribution: Attribution | None = None,
    ) -> SetEntry:
        """Persist a user-generated set into the cache (Phase 59B).

        Stored under the ``user-generated`` source with a single
        fixed version so re-saving an edited lesson overwrites in
        place. The cached ``manifest.yaml`` is a one-entry
        ``ContentManifest`` so ``list_sets`` / ``read_manifest``
        render it exactly like a downloaded set. Returns the stored
        ``SetEntry``.
        """
        content_set = ContentSet(
            id=set_id,
            title=title,
            title_native=title_native,
            target_language=target_language,
            source_language=source_language,
            level=level,
            version=USER_SET_VERSION,
            lesson_count=len(lessons),
            domain=origin,
            description=description,
            tags=[],
            assets=[],
            book=book,
            attribution=attribution,
        )
        manifest = ContentManifest(
            schema_version=MANIFEST_SCHEMA_VERSION,
            name=title,
            description=description,
            sets=[content_set],
            metadata={"author": "user", "origin": origin},
        )
        manifest_yaml = yaml.safe_dump(
            manifest.model_dump(mode="json", exclude_none=True),
            allow_unicode=True,
            sort_keys=False,
        )
        lesson_files = {f"{lesson.id}.json": lesson.model_dump_json() for lesson in lessons}
        # Overwrite: store_set is idempotent, so drop the existing
        # set dir first or a re-save would keep the stale lesson.
        self._remove_set_dir(USER_GENERATED_SOURCE, set_id)
        store_set(
            self.cache_root,
            USER_GENERATED_SOURCE,
            set_id,
            USER_SET_VERSION,
            manifest_yaml=manifest_yaml,
            lessons=lesson_files,
        )
        return self._with_download_time(
            SetEntry(
                source=USER_GENERATED_SOURCE,
                branch="",
                set=content_set,
                cached_version=USER_SET_VERSION,
                update_available=False,
            )
        )

    def delete_set(self, source: str, set_id: str) -> None:
        """Remove a cached set (all versions). Idempotent (Phase 59C)."""
        self._remove_set_dir(source, set_id)

    def _remove_set_dir(self, source: str, set_id: str) -> None:
        # The set-id dir is the parent of any version dir; derive it
        # via cache_path_for_set so the path scheme stays in one place.
        set_root = cache_path_for_set(self.cache_root, source, set_id, "0").parent
        if set_root.exists():
            shutil.rmtree(set_root)
